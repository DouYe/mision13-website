import {test} from "node:test";
import assert from "node:assert/strict";
import {disposableDB} from "./preview-sqlite.mjs";
import {initialPool,inventory,step,labStore} from "../../_preview_src/reservation-state.mjs";

function snapshot(n=1){
  const available=[n,...Array(18).fill(5)];
  return {available,onHand:available.map(n=>n+3),occupied:available.map(()=>3)};
}
const bag={units:[1,...Array(18).fill(0)],quote:"US:single"};
const multi={units:[1,2,...Array(17).fill(0)],quote:"US:trio"};
const claim=(id="A",plan=bag,at=1)=>({id,action:"claim",bag:plan,at});
const paid=(payment="P",overrides={})=>({action:"pay",id:"A",payment,at:3,bag,...overrides});

test("Independent writers race a shared component with no partial loser, then retry against a durable result",async()=>{
  for(const swap of [false,true]){
    const db=disposableDB();
    try{
      const store=labStore(db,0),second=labStore(db,0),g=await store.begin(snapshot());
      const bids=[claim("A"),claim("B",multi)];
      if(swap)bids.reverse();
      // Both connections must read the initial revision before either resumes.
      const race=await Promise.all([store.apply(g,p=>step(p,bids[0])),second.apply(g,p=>step(p,bids[1]))]);
      assert.deepEqual(race.map(r=>r.answer),["dispatch","unavailable"]);
      assert.deepEqual(race.map(r=>r.attempts),[1,2]);
      const again=await labStore(db,0).apply(g,p=>step(p,bids[0]));
      assert.equal(again.answer,"in-flight");
      const result=await store.apply(g,p=>inventory(p));
      assert.deepEqual(result.answer.held,bids[0].bag.units);
      assert.equal(result.answer.free[0],0);
      const next=await second.begin(snapshot());
      assert.notEqual(next,g);
      await assert.rejects(store.apply(g,p=>step(p,claim())),/superseded/);
      assert.deepEqual((await second.apply(next,p=>inventory(p))).answer.free,snapshot().available);
    }finally{db.close()}
  }
});

test("One dispatch under rapid retries, one debt under repeated callbacks, no double release",async()=>{
  const db=disposableDB();
  try{
    const s=labStore(db,1),gen=await s.begin(snapshot());
    const compete=async event=>Promise.all(Array.from({length:6},async()=>{
      const {answer}=await labStore(db,1).apply(gen,p=>step(p,event));
      return answer;
    }));
    assert.deepEqual(await compete(claim()),["dispatch",...Array(5).fill("in-flight")]);
    assert.deepEqual(await compete(paid()),["paid",...Array(5).fill("duplicate")]);
    assert.deepEqual(await compete({action:"void",payment:"P",verified:true,warehouseCancelled:true,asOf:6,at:6}),["voided",...Array(5).fill("duplicate")]);
    assert.equal((await s.apply(gen,p=>step(p,paid()))).answer,"duplicate");
    assert.equal((await s.apply(gen,p=>step(p,claim()))).answer,"paid");
    assert.deepEqual((await s.apply(gen,p=>inventory(p))).answer.free,snapshot().available);
  }finally{db.close()}
});

test("Only a committed write can grant dispatch, including ambiguous failures and stale competing resets",async()=>{
  const db=disposableDB();
  try{
    const gen=await labStore(db,0).begin(snapshot());
    const fail=run=>({prepare(sql){return sql.startsWith("UPDATE")?{bind:()=>({run})}:db.prepare(sql)}});
    let retries=0;
    await assert.rejects(labStore(fail(()=>{retries++;return {success:true,meta:{changes:0}}}),0)
      .apply(gen,p=>step(p,claim())),/busy/);
    assert.equal(retries,8);
    for(const result of [null,{success:false,meta:{changes:1}},{success:true,meta:{changes:2}},{success:true}]){
      await assert.rejects(labStore(fail(()=>result),0).apply(gen,p=>step(p,claim())),/write/);
    }
    const s=labStore(db,0);
    await assert.rejects(s.apply(gen,p=>{step(p,claim());throw Error("lost")}),/lost/);
    await assert.rejects(s.apply(gen,async p=>step(p,claim())),/synchronous-only/);
    assert.deepEqual((await s.apply(gen,p=>inventory(p))).answer.free,snapshot().available);
    const lost={prepare(sql){return sql.startsWith("UPDATE")?{bind:(...values)=>({run(){
      db.prepare(sql).bind(...values).run();
      throw Error("lost-ack");
    }})}:db.prepare(sql)}};
    await assert.rejects(labStore(lost,0).apply(gen,p=>step(p,claim())),/lost-ack/);
    assert.equal((await s.apply(gen,p=>step(p,claim()))).answer,"in-flight");
    const pending=s.apply(gen,p=>step(p,claim("B",{...bag,units:[0,1,...Array(17).fill(0)]})));
    // Force replacement between decision and conditional write.
    db.prepare("UPDATE rehearsal_v1 SET generation=generation+1 WHERE slot=0").run();
    await assert.rejects(pending,/superseded/);
  }finally{db.close()}
});

test("Cancellation vs payment in either order never reissues a potentially payable link",()=>{
  for(const cancelFirst of [true,false]){
    const p=initialPool(snapshot());
    assert.equal(step(p,claim()),"dispatch");
    const cancel={id:"A",action:"cancel",at:2,invalidated:true};
    assert.equal(step(p,{...cancel,invalidated:false}),"must-confirm-invalid");
    if(cancelFirst){
      assert.equal(step(p,cancel),"verifying");
      assert.equal(step(p,claim("B")),"unavailable");
      assert.equal(step(p,{action:"unpaid",id:"A",at:3,asOf:2,verified:true}),"confirmation-required");
      assert.equal(step(p,paid()),"paid");
      assert.equal(step(p,{action:"unpaid",id:"A",at:4,asOf:4,verified:true}),"paid");
      assert.equal(step(p,claim("B")),"unavailable");
    }else{
      assert.equal(step(p,paid()),"paid");
      assert.equal(step(p,cancel),"paid");
      assert.equal(step(p,claim("B")),"unavailable");
    }
    assert.equal(inventory(p).free[0],0);
    assert.equal(step(p,{action:"ack",id:"A",at:4}),"paid");
    assert.equal(step(p,paid()),"duplicate");
    assert.equal(step(p,paid("P",{bag:multi})),"payment-conflict");
    assert.equal(step(p,claim("C")),"review");
  }
});

test("A partial allocation cannot be inferred from shelf movement, rolled back, or applied with a stale snapshot",()=>{
  const p=initialPool(snapshot(3));
  const bundle={...multi,units:[2,3,...Array(17).fill(0)]};
  step(p,claim("A",bundle));
  step(p,paid("P",{bag:bundle}));
  const change=(n0,n1,version,at,moves=[])=>{
    const stock=snapshot(3);
    for(const [part,amount] of [n0,n1].entries()){
      stock.available[part]-=amount;
      stock.occupied[part]+=amount;
    }
    return step(p,{action:"snapshot",stock,at,observed:at,version,moves});
  };
  const x={payment:"P",part:0,covered:1},y={payment:"P",part:1,covered:2};
  assert.equal(change(0,1,2,4),"applied");
  assert.deepEqual(inventory(p).owed.slice(0,2),[2,3]);
  assert.equal(change(1,2,3,5,[x,y]),"mismatch");
  assert.equal(change(1,3,3,6,[x,x,y]),"mismatch");
  assert.deepEqual(p.paid.P.covered.slice(0,2),[0,0]);
  assert.equal(change(1,3,3,7,[x,y]),"applied");
  assert.deepEqual(inventory(p).owed.slice(0,2),[1,1]);
  assert.deepEqual(inventory(p).free.slice(0,2),[1,1]);
  assert.equal(change(1,3,4,5),"stale");
  assert.equal(change(1,3,4,8,[{...x,covered:0}]),"mismatch");
  assert.equal(change(1,3,4,9,[{...x,returned:1}]),"mismatch");
  assert.equal(change(1,3,4,10,[{...x,payment:"Q"}]),"mismatch");
  assert.equal(step(p,{action:"void",payment:"P",verified:true,warehouseCancelled:true,asOf:11,at:11}),"voided");
  assert.deepEqual(inventory(p).free.slice(0,2),[2,2]);
  assert.equal(change(2,3,4,12,[{...x,covered:2}]),"mismatch");
  assert.equal(change(0,1,4,13,[{...x,returned:1},{...y,returned:2}]),"applied");
  assert.deepEqual(inventory(p).free.slice(0,2),[3,4]);
  assert.equal(change(0,0,5,14),"mismatch");
  assert.equal(change(0,1,5,15,[{...x,returned:1},{...y,returned:2}]),"applied");
  assert.deepEqual(inventory(p).free.slice(0,2),[3,4]);
});

test("Stale stock, unsupported quantities, invalid snapshots and unmatched obligations fail closed",()=>{
  for(const bad of [[],null,{...snapshot(),onHand:[]},{...snapshot(),occupied:Array(19).fill(2)}]){
    assert.throws(()=>initialPool(bad),/snapshot/);
  }
  const p=initialPool(snapshot());
  for(const bad of [Array(19).fill(0),Array(19).fill(-1),[1],Array(19).fill(0.25),[...bag.units,1]]){
    assert.throws(()=>step(p,claim("A",{...bag,units:bad})),/bag/);
  }
  assert.equal(step(p,claim("A",bag,599)),"dispatch");
  assert.equal(step(p,{action:"ack",id:"A",at:599}),"issued");
  assert.equal(step(p,claim("A",bag,600)),"refresh");
  assert.equal(step(p,claim("A",bag,1)),"refresh");
  assert.equal(step(p,paid("P",{id:"B",at:601})),"unmatched-payment");
  assert.deepEqual(p.flags,["unmatched-payment","shortage"]);
  assert.equal(inventory(p).free[0],-1);
  assert.equal(step(p,claim("C",multi,602)),"review");
});

test("a contradictory or skipped update fences all new dispatches through the last missing version",async()=>{
  const db=disposableDB();
  try{
    const store=labStore(db,2),g=await store.begin(snapshot(3));
    const call=async e=>(await store.apply(g,p=>step(p,e))).answer;
    const update=(version,at,stock=snapshot(3),moves=[])=>call({action:"snapshot",stock,at,observed:at,version,moves});
    assert.equal(await call({...claim(),send:false}),"held");
    const bad=snapshot(3);bad.available[0]=1;
    assert.equal(await update(2,2,bad),"mismatch");
    assert.equal(await call(claim("A",bag,3)),"refresh");
    assert.equal(await call(claim("B",multi,4)),"refresh");
    assert.equal(await update(4,5),"stale");
    assert.equal(await update(2,6),"applied");
    assert.equal(await update(3,7),"applied");
    assert.equal(await call(claim("A",bag,8)),"refresh");
    assert.equal(await update(4,9,snapshot(3),[null]),"mismatch");
    assert.equal(await update(4,10,snapshot(1)),"applied");
    assert.equal(await call(claim("B",multi,11)),"unavailable");
    assert.equal(await call(claim("A",bag,12)),"dispatch");
    assert.equal(await update(2,13),"stale");
    assert.equal(await call(claim("B",multi,14)),"unavailable");
  }finally{db.close()}
});

test("a payment reversal alone never frees an unpaid warehouse obligation",()=>{
  const p=initialPool(snapshot());
  assert.equal(step(p,claim()),"dispatch");
  assert.equal(step(p,paid()),"paid");
  const cancel={action:"void",payment:"P",at:8,asOf:8,verified:true,warehouseCancelled:true};
  for(const extra of [{verified:"no"},{warehouseCancelled:1},{warehouseCancelled:false},{asOf:7},{at:7,asOf:7}]){
    assert.equal(step(p,{...cancel,...extra}),"confirmation-required");
    assert.equal(inventory(p).free[0],0);
    assert.equal(step(p,claim("B",multi,8)),"unavailable");
  }
  assert.equal(step(p,cancel),"voided");
  assert.equal(step(p,claim("B",multi,9)),"dispatch");
  assert.equal(step(p,cancel),"duplicate");
  assert.equal(inventory(p).free[0],0);
});
