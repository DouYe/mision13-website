// Isolated reservation rehearsal. Only 19 numbered fixture parts are accepted.
// Each row is a complete bounded synthetic inventory pool, not a customer cart.
// No credentials, URLs, real order/warehouse IDs, PII or checkout integrations.
const parts=19,ttl=30,freshFor=600;
const valid=(x,n=1000000)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
const assert=(ok,why)=>{if(!ok)throw new Error(why)};
const vector=()=>Array(parts).fill(0);
const shape=x=>Array.isArray(x)&&x.length===parts&&Array.from(x).every(q=>valid(q));
const fixtureId=x=>typeof x==="string"&&/^[A-Z][0-9]?$/.test(x);
const balanced=s=>shape(s?.available)&&shape(s.occupied)&&shape(s.onHand)&&
  s.available.every((n,i)=>n+s.occupied[i]===s.onHand[i]);
const validate=s=>assert(balanced(s),"snapshot");
const signature=b=>{
  assert(shape(b?.units)&&b.units.some(Boolean)&&typeof b.quote==="string"&&
    b.quote.length>0&&b.quote.length<=700&&/^[A-Za-z0-9:_.,~|+-]+$/.test(b.quote),"bag");
  return JSON.stringify([b.quote,b.units]);
};

export function initialPool(snapshot){
  validate(snapshot);
  return {schema:1,version:1,at:0,observed:0,stock:structuredClone(snapshot),book:{},paid:{},flags:[]};
}
export function inventory(p){
  const held=vector(),owed=vector();
  for(const entry of Object.values(p.book))if(["held","sending","issued","verifying"].includes(entry.state)){
    entry.units.forEach((q,i)=>{held[i]+=q});
  }
  for(const row of Object.values(p.paid))if(!row.voided){
    row.units.forEach((q,i)=>{owed[i]+=q-row.covered[i]});
  }
  return {held,owed,free:p.stock.available.map((q,i)=>q-held[i]-owed[i])};
}
function flag(p,reason){
  if(!p.flags.includes(reason))p.flags.push(reason);
  return reason;
}
function guard(p){
  if(inventory(p).free.some(n=>n<0))flag(p,"shortage");
}

// Clock and messages are supplied only by a fixed server-side scenario.
// No caller-provided "proof" or quantities are accepted by the HTTP endpoint.
export function step(p,cmd){
  assert(p.schema===1&&valid(cmd.at),"clock");
  p.at=Math.max(p.at,cmd.at);
  for(const e of Object.values(p.book))if(e.state==="held"&&p.at>=e.expires)e.state="expired";
  if(cmd.action==="tick")return "tick";
  if(cmd.action==="snapshot"){
    // A failed update may describe a real drop in availability. A previously
    // fresh balance cannot authorize another link until all versions through
    // the reported update have been reconciled. Never skip over a gap.
    const result=reconcile(p,cmd);
    if(result==="applied"||result==="review"){
      if(p.version>=p.needsVersion)delete p.needsVersion;
    }else if(!valid(cmd.version)||cmd.version>p.version){
      const required=valid(cmd.version)?cmd.version:p.version+1;
      p.needsVersion=Math.max(p.needsVersion||0,required);
    }
    return result;
  }
  if(cmd.action==="void"){
    assert(fixtureId(cmd.payment),"payment");
    const row=p.paid[cmd.payment];
    if(cmd.verified!==true)return "confirmation-required";
    if(!row)return flag(p,"unknown-void");
    if(row.voided)return "duplicate";
    // Processor reversal alone is not proof that fulfillment stopped. Any
    // outstanding allocation could still be in flight to the warehouse.
    if(cmd.warehouseCancelled!==true||cmd.asOf!==p.at||cmd.at!==p.at||cmd.asOf<=row.paidAt)
      return "confirmation-required";
    // Only unallocated debt drops. Allocated stock is still absent from the
    // warehouse's available balance until a matched release is observed.
    row.voided=true;
    return "voided";
  }
  const id=cmd.id;
  assert(fixtureId(id),"intent");
  const entry=p.book[id];
  if(cmd.action==="pay"){
    assert(fixtureId(cmd.payment),"payment");
    const sig=signature(cmd.bag),old=p.paid[cmd.payment];
    if(old)return old.intent===id&&old.sig===sig?"duplicate":flag(p,"payment-conflict");
    const matched=entry?.sig===sig&&["sending","issued","verifying"].includes(entry.state);
    const outcome=matched?"paid":flag(p,entry?.state==="paid"?"second-payment":"unmatched-payment");
    if(matched)entry.state="paid";
    // Distinct late or excess charges are obligations, even when unmatched.
    p.paid[cmd.payment]={intent:id,sig,paidAt:p.at,units:cmd.bag.units.slice(),covered:vector(),returned:vector(),voided:false};
    guard(p);
    return outcome;
  }
  if(cmd.action==="cancel"){
    if(!entry)return "unknown";
    if(["paid","closed","expired","verifying"].includes(entry.state))return entry.state;
    if(entry.state==="held"){
      entry.state="closed";
      return "closed";
    }
    if(cmd.invalidated!==true)return "must-confirm-invalid";
    // A link can become invalid immediately after payment. Keep all parts
    // until an independent terminal check also establishes no money is due.
    entry.state="verifying";
    entry.invalidatedAt=p.at;
    return "verifying";
  }
  if(cmd.action==="unpaid"){
    if(!entry)return "unknown";
    if(entry.state!=="verifying")return entry.state;
    if(cmd.verified!==true||cmd.asOf!==cmd.at||cmd.at!==p.at||cmd.asOf<=entry.invalidatedAt)
      return "confirmation-required";
    entry.state="closed";
    return "closed";
  }
  if(cmd.action==="ack"){
    if(!entry)return "unknown";
    if(entry.state==="sending")entry.state="issued";
    return entry.state;
  }
  assert(cmd.action==="claim","action");
  const sig=signature(cmd.bag);
  if(entry&&entry.sig!==sig)return "different-cart";
  if(entry&&!["held","issued"].includes(entry.state))return entry.state==="sending"?"in-flight":entry.state;
  if(p.flags.length)return "review";
  if(p.needsVersion||p.at-p.observed>=freshFor)return "refresh";
  if(entry?.state==="issued")return "reuse";
  if(!entry){
    const {free}=inventory(p);
    if(cmd.bag.units.some((q,i)=>q>free[i]))return "unavailable";
    p.book[id]={state:"held",expires:p.at+ttl,sig,units:cmd.bag.units.slice()};
  }
  if(cmd.send===false)return "held";
  // Only a committed CAS may hand out this one-time dispatch result.
  p.book[id].state="sending";
  return "dispatch";
}

// Every covered unit needs BOTH matching receipt evidence and a consistent
// fresh snapshot. Warehouse moves are cumulative, never inferred from deltas.
function reconcile(p,{version,observed,stock,moves=[]}){
  if(!balanced(stock)||!Array.isArray(moves))return "mismatch";
  if(!valid(version)||version!==p.version+1||observed!==p.at||observed<=p.observed)return "stale";
  const paid=structuredClone(p.paid),delta=vector(),seen=new Set();
  for(const move of moves){
    if(!move||typeof move!=="object")return "mismatch";
    const {payment,part,covered,returned=0}=move;
    if(!fixtureId(payment)||!valid(part,parts-1)||!valid(covered)||!valid(returned))return "mismatch";
    const row=paid[payment],key=payment+":"+part;
    if(!row||seen.has(key)||covered<row.covered[part]||covered>row.units[part]||
        returned<row.returned[part]||returned>covered||
        (row.voided?covered!==row.covered[part]:returned!==0))return "mismatch";
    seen.add(key);
    delta[part]+=covered-row.covered[part]-(returned-row.returned[part]);
    row.covered[part]=covered;
    row.returned[part]=returned;
  }
  // No implicit restock. A verified return is the only upward adjustment.
  // A separate drop in availability can reduce headroom, never clear debt.
  if(delta.some((n,i)=>stock.available[i]>p.stock.available[i]-n||
    (n>0&&stock.occupied[i]<p.stock.occupied[i]+n)||
    (n<0&&stock.occupied[i]>p.stock.occupied[i]+n)))return "mismatch";
  p.stock=structuredClone(stock);
  p.version=version;
  p.observed=observed;
  p.paid=paid;
  guard(p);
  return p.flags.length?"review":"applied";
}

const create="CREATE TABLE IF NOT EXISTS rehearsal_v1(slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 0 AND 7), generation INTEGER NOT NULL, revision INTEGER NOT NULL, state TEXT NOT NULL CHECK(length(state)<=32000))";
const start="INSERT INTO rehearsal_v1(slot,generation,revision,state) VALUES(?,1,0,?) ON CONFLICT(slot) DO UPDATE SET generation=generation+1,revision=0,state=excluded.state RETURNING generation";
const load="SELECT revision,state FROM rehearsal_v1 WHERE slot=? AND generation=?";
const commit="UPDATE rehearsal_v1 SET revision=revision+1,state=? WHERE slot=? AND generation=? AND revision=?";
// The DB is physically separate and contains at most eight test rows. A new
// generation supersedes only that scenario, fencing off requests from older runs.
export function labStore(db,slot){
  assert(valid(slot,7),"slot");
  return {
    async begin(snapshot){
      const pool=initialPool(snapshot);
      await db.prepare(create).run();
      const row=await db.prepare(start).bind(slot,JSON.stringify(pool)).first();
      assert(valid(row?.generation,Number.MAX_SAFE_INTEGER)&&row.generation>0,"start");
      return row.generation;
    },
    async apply(generation,operation){
      assert(valid(generation,Number.MAX_SAFE_INTEGER)&&generation>0,"generation");
      // No read replicas. A racing writer invalidates the complete decision,
      // including every component and payment, so recompute on the newest row.
      for(let attempt=1;attempt<=8;attempt++){
        const before=await db.prepare(load).bind(slot,generation).first();
        if(!before)throw new Error("superseded");
        const p=JSON.parse(before.state);
        assert(p.schema===1&&valid(before.revision)&&before.revision<96,"round-limit");
        validate(p.stock);
        const answer=operation(p);
        assert(!answer?.then,"synchronous-only");
        const value=JSON.stringify(p);
        // Duplicate requests and denials with no state transition can be
        // answered from this primary read. They never grant a new dispatch.
        if(value===before.state){
          assert(answer!=="dispatch","unchanged-dispatch");
          return {answer,revision:before.revision,attempts:attempt};
        }
        const write=await db.prepare(commit).bind(value,slot,generation,before.revision).run();
        if(write?.success!==true||![0,1].includes(write?.meta?.changes))throw new Error("write");
        if(write.meta.changes===1)return {answer,revision:before.revision+1,attempts:attempt};
      }
      throw new Error("busy");
    }
  };
}
