import {test} from "node:test";
import assert from "node:assert/strict";
import {disposableDB} from "./preview-sqlite.mjs";
import {openingPage,receiveOpening,readDelta,openingSummary,renderReport,bits as b,fields} from "../../_preview_src/opening-counts.mjs";
import {recordOpening,openingOptIn} from "../../_preview_src/opening-client.mjs";
import {withShopPages} from "../../_preview_src/preview-pages.mjs";

const origin="https://preview.mision13.com",service="https://m13-storefront.internal";
const time=Date.UTC(2026,11,29,18,0,0),slot=Math.floor(time/600000),cohort=Math.floor(time/86400000);
const body=(mask=b.sessions,other={})=>({v:1,cohort,slot,mask,nonce:crypto.randomUUID(),...other});
function post(packet=body(),overrides={},lane="lab",query=""){
  const data=JSON.stringify(packet);
  const base=lane==="lab"?origin:service;
  const headers={"User-Agent":"Mozilla/5.0","Content-Type":"application/json","Content-Length":String(Buffer.byteLength(data)),
    Origin:base,"Sec-Fetch-Site":"same-origin","X-M13-Opening":"opt-in-v1",...overrides};
  if(lane!=="lab")headers["X-M13-Shop-Edition"]="orbit-1";
  return new Request(base+"/api/opening-counts"+query,{method:"POST",headers,body:data});
}
function play(){
  let mask=0,ms=0;
  const writes=[];
  const record=recordOpening(b,next=>{if((mask&next)!==next)writes.push(next&~mask);mask|=next},flag=>!!(mask&flag),()=>ms);
  record("start");
  return {record,advance:n=>ms+=n,writes,has:flag=>(mask&flag)===flag,get mask(){return mask}};
}
test("opening milestones, render completion and subsequent actions count once in strict order",()=>{
  const f=play(),r=f.record;
  r("detail");r("added");r("frame",0,0,false);
  assert.equal(f.mask,b.sessions);
  r("frame",0,0,true);r("frame",.1,.1);r("frame",.3,.29);r("frame",.27,.28);
  assert.ok(!f.has(b.backscroll));
  r("frame",.55,.7);r("frame",.22,.2);
  assert.ok(f.has(b.backscroll));
  f.advance(5700);r("frame",.87,1);
  assert.ok(f.has(b.assembled|b.finish10|b.animated|b.engaged|b.quarter|b.half|b.thirdQuarter));
  assert.ok(!f.has(b.endTrack));
  r("frame",1,0,false);r("shelf");r("detail");r("added");
  assert.ok(f.has(b.endTrack|b.productVisible|b.assemblyToShelf|b.detailAdd|b.shelfDetail|b.shelfAdd|b.completedAdd));
  assert.ok(!f.has(b.replay));
  r("frame",0,0);r("frame",.36,.4);r("frame",1,0,false);
  assert.ok(f.has(b.replay));
  const count=f.writes.length;
  for(let i=0;i<2000;i++){r("added");r("frame",.44,.3);r("frame",1,0,false)}
  assert.equal(count,f.writes.length);
  for(const value of f.writes)assert.ok(readDelta(body(value),time));
});
test("jump, late entry, static fallback, quick flick and reduced motion cannot counterfeit an animation",()=>{
  for(const mode of ["jump","late","static","fling","reduced"]){
    const f=play(),r=f.record;
    if(mode==="reduced"){r("reduced");assert.equal(f.mask,b.sessions|b.reduced);continue}
    if(mode==="late"){r("frame",.4,.5);assert.equal(f.mask,b.sessions|b.lateStart);continue}
    r("frame",0,0);
    if(mode==="jump"){r("skip");r("shelf");r("added");assert.ok(f.has(b.shopJump|b.jumpAdd|b.skippedToShelf));assert.ok(!f.has(b.endTrack))}
    if(mode==="static"){r("frame",.3,-1);r("frame",1,-1);assert.ok(f.has(b.fallback|b.endTrack))}
    if(mode==="fling"){r("frame",.9,1);r("frame",1,0);assert.ok(f.has(b.endTrack))}
    assert.ok(!f.has(b.assembled));
  }
});
test("only one bounded completion duration is present and no touch metrics exist",()=>{
  for(const [timeMs,field] of [[0,"finish2"],[1999,"finish2"],[2000,"finish5"],[5000,"finish10"],[10000,"finish30"],[30000,"finishLater"]]){
    const f=play();
    f.record("frame",0,0);f.record("frame",.3,.45);f.advance(timeMs);f.record("frame",.9,1);
    assert.ok(f.has(b[field]));
    assert.ok(readDelta(body(f.mask),time));
  }
  assert.equal(new Set(fields).size,30);
  assert.doesNotMatch(openingOptIn.toString()+recordOpening.toString(),/pressure|touchstart|pointerdown|mousemove|innerWidth|clientX|devicePixelRatio|fingerprint|sendBeacon\s*\(|localStorage|cookie|\.value\b/i);
});
test("only explicit QA enrollment in preview, internal edition switch in production, no candidate body in ordinary previews",()=>{
  const env={OPENING_DB:disposableDB()},catalog=[];
  const page=pub=>withShopPages({setup:{canonical:true,publicStore:pub,catalog},client:"api=>({})",styles:""},{},pub);
  const prev=page(false),main=page(true);
  const build=(q,headers={},view=prev,config=env)=>openingPage(view,new Request((view===main?service:origin)+"/"+q,{headers:{"User-Agent":"Mozilla/5.0",...headers}}),config,view!==main,"/test");
  const qa="?qa=1&introQA=1",live={"X-M13-Opening":"v1"};
  for(const suffix of ["","?qa=1","?introQA=1","?qa=0&introQA=1"])assert.strictEqual(build(suffix),prev);
  for(const signal of [{DNT:"1"},{"Sec-GPC":"1"},{"User-Agent":"ExampleBot"}])assert.strictEqual(build(qa,signal),prev);
  assert.strictEqual(build("",{},main),main);
  assert.strictEqual(build(qa,{},prev,{}),prev);
  assert.strictEqual(build(qa,{},prev,{...env,DB:env.OPENING_DB}),prev);
  assert.strictEqual(build("?qa=1",live,main),main);
  for(const [v,lane,path] of [[build(qa),"lab","/test/try/opening-counts"],[build(qa,live,main),"qa","/api/opening-counts-qa"],[build("",live,main),"shop","/api/opening-counts"]]){
    assert.ok(v.client.includes(JSON.stringify(path)));
    assert.ok(v.client.includes(JSON.stringify(lane)));
    assert.doesNotThrow(()=>new Function("return ("+v.client+")"));
    assert.strictEqual(v.setup.catalog,catalog);
    assert.equal(v.client.match(/api\.openingStats\?\./g).length,3);
    const controller=v.adaptCatalog('shopEvent("shop_product",p.id);shopEvent(a.add?"shop_add":"shop_remove",slug);');
    assert.match(controller,/q<=limit/);assert.match(controller,/openingStats\?\.\("detail"\)/);
  }
  env.OPENING_DB.close();
});
test("unknown keys, raw payloads, unsupported bins, old packets, cookies, bots and preferences fail closed",async()=>{
  const env={OPENING_DB:disposableDB()};
  for(const invalid of [{v:2},{mask:0},{mask:2**30},{mask:-1},{mask:b.finish5},{mask:b.assembled},
    {mask:b.assembled|b.finish10|b.finish30},{slot:slot-2},{slot:slot+1},{cohort:cohort-1},
    {nonce:"x"},{email:"x"},{url:"/"},{id:123},{contactWidth:6},{pressure:.5}])
    assert.equal((await receiveOpening(post(body(b.sessions,invalid)),env,"lab",time)).status,400);
  for(const extra of [{"Content-Type":"text/plain"},{"Sec-Fetch-Site":"cross-site"},{Origin:"https://example.org"},
    {Cookie:"dummy"},{Authorization:"test"},{Referer:origin},{DNT:"1"},{"Sec-GPC":"1"},{"Sec-Purpose":"prefetch"},
    {"X-M13-Opening":"v2"},{"User-Agent":"lighthouse"},{"X-M13-QA":"yes"}])
    assert.equal((await receiveOpening(post(body(),extra),env,"lab",time)).status,403);
  assert.equal((await receiveOpening(post(body(),{"Content-Length":"193"}),env,"lab",time)).status,413);
  assert.equal((await receiveOpening(post(body(),{},"lab","?x=1"),env,"lab",time)).status,403);
  assert.equal((await receiveOpening(post(),env,"shop",time)).status,403);
  assert.equal((await receiveOpening(post(),{DB:env.OPENING_DB},"lab",time)).status,404);
  assert.equal((await receiveOpening(post(),{OPENING_DB:{batch(){throw Error()},prepare(){}}},"lab",time)).status,503);
  assert.deepEqual(env.OPENING_DB.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'opening_%'").all().results,[]);
  env.OPENING_DB.close();
});
test("D1 transactions deduplicate retries, separate lanes and roll up without a session key",async()=>{
  const db=disposableDB(),env={OPENING_DB:db},packet=body(b.sessions|b.viewed|b.quarter);
  const receipts=await Promise.all(["lab","lab","lab","qa","shop"].map(lane=>receiveOpening(post(packet,{},lane),env,lane,time)));
  assert.deepEqual(receipts.map(r=>r.status),[204,204,204,204,204]);
  assert.equal(receipts.slice(0,3).filter(r=>r.headers.get("X-M13-Counted")==="1").length,1);
  assert.equal(receipts[4].headers.has("X-M13-Counted"),false);
  let report=await openingSummary(env,time);
  assert.equal(report.find(r=>r.lane==="shop").counts,null);
  for(const row of report.filter(r=>r.lane!=="shop"))assert.equal(row.counts.sessions,1);
  for(let i=0;i<9;i++)await receiveOpening(post(body(),{},"shop"),env,"shop",time);
  report=await openingSummary(env,time);
  assert.equal(report[0].counts.sessions,10);
  assert.deepEqual(db.prepare("PRAGMA table_info(opening_seen)").all().results.map(r=>r.name),["slot","lane","nonce","stamp"]);
  const html=renderReport(report);
  assert.equal(html.headers.get("Cache-Control"),"no-store, private");
  const text=await html.text();
  assert.ok(text.includes("30")&&text.includes("10.0%")&&!text.includes(packet.nonce));
  report=await openingSummary(env,time+20*60000);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_seen").first().n,0);
  report=await openingSummary(env,time+30*86400000);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_daily").first().n,0);
  db.close();
});
test("quota, midnight cohort, and independent mobile replay receipts",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  for(let i=0;i<182;i++)await receiveOpening(post(),env,"lab",time);
  const totals=(await openingSummary(env,time)).find(r=>r.lane==="lab");
  assert.equal(totals.counts.sessions,180);assert.ok(totals.capped);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_seen").first().n,180);
  const next=(cohort+1)*86400000;
  assert.ok(readDelta(body(b.added,{slot:next/600000}),next+1));
  assert.equal(readDelta(body(b.added,{slot:next/600000+3}),next+1800001),null);
  db.close();
});

test("opt-in always restarts the opening, even on the same canonical page. No pre-consent packet or shared tab ID",async()=>{
  const {runInNewContext}=await import("node:vm");
  const store=new Map(),ui=[],events=[],packets=[];
  const api={tr:en=>en,lang:()=>"en",currency:()=>"USD",dialog:{open:false}};
  const fake=()=>({append(){},focus(){},setAttribute(){},addEventListener(name,fn){this[name]=fn}});
  let n=0;
  const window={...fake(),scrollTo:o=>events.push("scroll "+o.top),fetch(){},AbortController};
  window.top=window;
  const context={
    window,crypto,URL,URLSearchParams,performance,navigator:{userAgent:"Mozilla/5.0"},AbortController,
    document:{...fake(),querySelector:()=>fake(),createElement:()=>{const el=fake();ui.push(el);return el}},
    sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    setTimeout:()=>++n,clearTimeout(){},
    fetch:async(path,options)=>{packets.push([path,options]);return {ok:true}},
    history:{replaceState:(state,_,path)=>events.push(path)},
    location:{origin,pathname:"/test",search:"?lang=en&currency=USD&qa=1&introQA=1",reload:()=>events.push("reload")}
  };
  const init=()=>runInNewContext("("+openingOptIn.toString()+")",context)(api,"lab","/test/try/opening-counts",b,recordOpening);
  let opt=init();
  opt.count("frame",0,0,true);
  context.window.pagehide();
  assert.equal(store.size,0);
  assert.equal(packets.length,0);
  const button=name=>ui.findLast(ex=>ex.textContent===name);
  button("Allow and replay").click({isTrusted:false});
  assert.equal(store.size,0);
  button("Allow and replay").click({isTrusted:true});
  assert.deepEqual(events,["/test"+context.location.search,"scroll 0","reload"]);
  assert.equal(packets.length,0);
  assert.equal(context.history.scrollRestoration,"manual");
  const key=JSON.parse([...store.values()][0]).local;
  opt=init();
  opt.count("frame",0,0,true);
  opt.count("frame",.44,.5,true);
  context.window.pagehide();
  await new Promise(done=>setImmediate(done));
  assert.equal(packets.length,1);
  const [path,opts]=packets[0];
  assert.equal(path,"/test/try/opening-counts");
  assert.equal(opts.credentials,"omit");
  assert.equal(opts.referrerPolicy,"no-referrer");
  assert.ok(!opts.body.includes(key)&&opts.body.length<192);
  button("Stop sharing").click({});
  assert.equal(store.size,0);
  opt.count("added");context.window.pagehide();
  await new Promise(done=>setImmediate(done));
  assert.equal(packets.length,1);
  context.navigator.globalPrivacyControl=true;
  assert.equal(init(),undefined);
});
