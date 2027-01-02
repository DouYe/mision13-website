// One isolated preview promotion. No Shopify mutation, fulfillment action,
// customer lookup by email, team code or printed-card import is exposed here.
import {createHmac,timingSafeEqual} from "node:crypto";
import {cookie,digest,now,random,isRandom,input,onlyKeys,sourceIp,result,failure} from "./shop-core.mjs";
import {buildSelection,readStockCaps} from "./configured-cart.mjs";
import {reviewMerchant} from "./legend-live.mjs";
import {wheelPrize,prizeKeys} from "./shop-wheel.mjs";
const host="https://preview.mision13.com";
const mark=(key,value)=>createHmac("sha256",Buffer.from(key,"base64url")).update(value).digest("base64url");
const schema=[
  `CREATE TABLE IF NOT EXISTS preview_card_marks (
    owner TEXT NOT NULL, design INTEGER NOT NULL CHECK(design BETWEEN 1 AND 6),
    proof TEXT NOT NULL UNIQUE, created INTEGER NOT NULL, valid_until INTEGER NOT NULL,
    PRIMARY KEY(owner,design))`,
  `CREATE TABLE IF NOT EXISTS preview_wheel_spins (
    owner TEXT PRIMARY KEY, slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 99),
    prize TEXT, enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled=0 OR (enabled=1 AND prize IS NOT NULL)),
    revision INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, valid_until INTEGER NOT NULL, paid_receipt TEXT UNIQUE)`,
  `CREATE TABLE IF NOT EXISTS preview_single_gifts (
    ticket TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, grant_ref TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL, variant TEXT NOT NULL, enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
    revision INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, valid_until INTEGER NOT NULL,
    paid_receipt TEXT UNIQUE, paid_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS preview_single_gift_limits (
    bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, until_at INTEGER NOT NULL)`,
  "CREATE INDEX IF NOT EXISTS preview_single_gift_expiry ON preview_single_gift_limits(until_at)"
];
function config(env){
  if(!env?.DB||typeof env.M13_GIFT_PREVIEW!=="string"||env.M13_GIFT_PREVIEW.length>320)return null;
  try{
    const v=JSON.parse(env.M13_GIFT_PREVIEW);
    if(v.version===1&&isRandom(v.key)&&isRandom(v.verifier)&&v.key!==v.verifier&&
       Number.isSafeInteger(v.until)&&v.until>now()&&v.until<=now()+31*86400)return v;
  }catch{}
  return null;
}
export const previewGiftEnabled=env=>!!config(env);
async function account(req,db,key,t){
  const token=cookie(req,"__Host-m13-preview-member");
  if(!isRandom(token))return;
  const session=await digest(token);
  const row=await db.prepare("SELECT email,provider FROM preview_member_sessions WHERE secret=? AND expires>?").bind(session,t).first();
  if(!row||!["password","google"].includes(row.provider)||!row.email)return;
  // Provider boundaries matter. Password-only accounts do not prove ownership
  // of the same mailbox in Google, Shopify or another authentication system.
  return {session,owner:mark(key,"account:v1:"+JSON.stringify([row.provider,row.email]))};
}
async function permit(req,db,key,user,t,action){
  const claim=action==="card"||action==="hold";
  const period=claim?900:60,slot=Math.floor(t/period);
  const scopes=action==="card"?[["album",user,16],["album-network",sourceIp(req),48],["album-all","all",160]]:claim?[["member",user,6],["network",sourceIp(req),20],["everyone","all",80]]:
      [["read",user,70],["access",sourceIp(req),180]];
  await db.prepare("DELETE FROM preview_single_gift_limits WHERE until_at<=?").bind(t).run();
  for(const [name,value,max] of scopes){
    const bucket=mark(key,"rate:"+JSON.stringify([name,slot,value]));
    const hit=await db.prepare(`INSERT INTO preview_single_gift_limits(bucket,hits,until_at) VALUES (?,1,?)
      ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`).bind(bucket,(slot+1)*period).first();
    if(!hit||hit.hits>max)return false;
  }
  return true;
}
const goodId=x=>typeof x==="string"&&/^\d{8,20}$/.test(x);
function pick(ctx,color,currency,quantity=1){
  const sku="new-squad-base~"+color;
  const b=ctx.resolve([[sku,quantity]],currency);
  const r=b?.routed?.[0];
  if(!r||b.routed.length!==1||b.blocked?.length!==0||r.qty!==quantity||r.opKey!==sku.slice(4)||!goodId(r.variant))return;
  if(r.mode==="nss_primary"){
    const caps=readStockCaps(ctx.stockCaps),bom=ctx.bom(r.opKey);
    if(!caps||!bom||!Object.keys(bom).length)return;
    for(const [part,units] of Object.entries(bom)){
      if(!Number.isSafeInteger(units)||units<1)return;
      if(caps.limits.has(part)&&caps.limits.get(part)<quantity*units)return;
    }
  }
  return r.variant;
}
function palette(ctx,currency){
  const product=ctx.setup.catalog.find(p=>p.id==="new-squad-base");
  const out=new Map();
  if(!product||product.rightsPending||product.draftOnly||product.testOnly||product.blockedMarkets?.includes(currency))return out;
  for(const c of product.choices||[]){
    if(!/^(red|blue|green|yellow|white|black)$/.test(c.code)||!Number.isSafeInteger(c.limit)||c.limit<1)continue;
    const variant=pick(ctx,c.code,currency);
    if(variant)out.set(c.code,{variant,cap:c.limit});
  }
  return out;
}
// A photographed Legend uses an individually priced merchant line. Only
// accept groups the same catalog could have built, in the same full/half
// roles. No price, discount, destination or free line comes from this list.
let legendPricing;
function mixedPlan(paid,ctx,cc,t){
  const context={...ctx,cc,now:t*1000,photoOrder:true};
  if(!Object.hasOwn(paid,"legends"))return buildSelection(paid,context);
  const {legends,...ordinary}=paid;
  if(!cc||!onlyKeys(ordinary,["lines","selected","lang","currency","gross","basis"])||
     !["en","es","pt"].includes(ordinary.lang)||!Array.isArray(ordinary.lines)||!Array.isArray(ordinary.selected)||
     !Array.isArray(legends)||legends.length<1||legends.length>160||
     legends.some(x=>!Array.isArray(x)||x.length!==2||x.some(s=>typeof s!=="string"||!s.length||s.length>86)))return;
  const base=ordinary.lines.length||ordinary.selected.length?buildSelection(ordinary,context):
    ordinary.gross===0&&ordinary.basis===0?{gross:0}:null;
  if(!base)return;
  const shop=legendPricing??=reviewMerchant();
  const rates=ctx.setup.promoEvents.filter(e=>context.now>=Date.parse(e.startUtc)&&context.now<Date.parse(e.endUtc))
    .map(e=>e.pct).sort((a,b)=>b-a);
  let gross=base.gross;
  for(let i=0;i<legends.length;){
    let matched=false;
    for(let n=Math.min(3,legends.length-i);n>0;n--){
      const group=legends.slice(i,i+n);
      const pick=shop.build(group.map(([key])=>key),ordinary.currency,rates,i);
      if(!pick||pick.lines.some((line,k)=>line.sku!==group[k][1]||line.quantity!==1))continue;
      gross+=pick.amount.unit;i+=n;matched=true;break;
    }
    if(!matched)return;
  }
  // Each automatic order discount rounds only once, on the combined amount.
  const basis=shop.net(gross,rates);
  if(!Number.isSafeInteger(gross)||!Number.isSafeInteger(basis))return;
  return {gross,basis};
}
// Only a review of a reserved cart. This is never a Shopify checkout URL,
// charge, inventory hold, shipping quote or a way to create a free SKU.
export function reviewGiftPlan(ctx,grant,stock,currency,paid,t=now(),extra=[]){
  const grants=[grant,...extra],counts=new Map(),items=[];
  let kit;
  for(const g of grants){
    if(!g?.enabled||g.paid_receipt||g.valid_until<=t)return;
    if(Number.isInteger(g.slot)){
      if(kit||!g.prize||g.prize!==wheelPrize(g.slot))return;
      const caps=readStockCaps(ctx.stockCaps);
      const sku=caps?.keys.get(g.prize);
      if(!sku||!(caps.limits.get(sku)>0))return;
      kit={sku,limit:caps.limits.get(sku)};
      items.push({id:"kit~"+g.prize,quantity:1,amount:0});
      continue;
    }
    const option=stock.get(g.color);
    if(!option||option.variant!==g.variant)return;
    counts.set(g.color,(counts.get(g.color)||0)+1);
    items.push({id:"new-squad-base~"+g.color,quantity:1,amount:0});
  }
  const lines=items.length===1?{item:items[0]}:{items};
  const [fee,threshold,dec]=ctx.setup.rates[currency],factor=10**dec;
  let plan;
  if(paid!==null){
    if(!paid||paid.currency!==currency)return;
    const cc=[...ctx.markets].find(([,c])=>c===currency)?.[0];
    // A free kit shares the physical component with paid singles AND bundles.
    // The scratch-card figure is assembled and uses different merchandise.
    let used=0;
    const context=kit?{...ctx,onValidatedDemand:parts=>{used=parts.get(kit.sku)||0}}:ctx;
    plan=mixedPlan(paid,context,cc,t);
    if(!plan||plan.gross<=0||plan.basis<=0||(kit&&used+1>kit.limit))return;
  }
  // Validate both free entitlements and purchases against the same color.
  // Never include a free line in a promotion or free-shipping threshold.
  for(const [color,free] of counts){
    const option=stock.get(color);
    let qty=free;
    if(paid){
      for(const [id,n] of paid.lines)if(id==="new-squad-base~"+color||id==="new-assembled~"+color)qty+=n;
      for(const row of paid.selected)if(row.kind==="offer"&&["new-squad-base","new-assembled"].includes(row.id))
        qty+=row.n*row.colors.filter(v=>v===color).length;
    }
    if(qty>option.cap||pick(ctx,color,currency,qty)!==option.variant)return;
  }
  if(!plan){
    // The single-figure target isn't a quote for a larger parcel.
    const target=currency==="USD"&&items.length===1?650:null;
    return {kind:"gift-only",currency,...lines,subtotal:0,shipping:target,total:target,checkout:false};
  }
  const member=ctx.setup.memberRule==="repeat-v1"?Math.floor(plan.gross*5/100):0;
  const subtotal=plan.basis-member,shipping=plan.basis>=Math.round(threshold*factor)?0:Math.round(fee*factor);
  return {kind:"mixed",currency,...lines,basis:plan.basis,member,subtotal,shipping,total:subtotal+shipping,checkout:false};
}
const validSession="EXISTS(SELECT 1 FROM preview_member_sessions WHERE secret=? AND expires>?)";
// Never pick a client-supplied prize. Discard the incomplete final block so
// all 100 slots have precisely the same number of possible 16-bit inputs.
export function drawSlot(){
  const word=new Uint16Array(1);
  do{crypto.getRandomValues(word)}while(word[0]>=65500);
  return word[0]%100;
}
function albumConfig(env){
  const raw=env.M13_GIFT_CARDS_PREVIEW;
  if(typeof raw!=="string"||raw.length>420)return;
  try{
    const arr=JSON.parse(raw);
    if(Array.isArray(arr)&&arr.length===7&&arr.every(isRandom)&&new Set(arr).size===7)return arr;
  }catch{}
}
const activeAt=(row,t)=>!!row&&!row.paid_receipt&&row.valid_until>t;
export async function previewGift(req,env,scope,action){
  const cfg=config(env);
  if(!cfg||scope.origin!==host||!scope.giftContext||!["status","hold","change","welcome-change","card","album-retry","album-change","spin","spin-change","review"].includes(action))return failure(404);
  const db=env.DB,t=now(),{verifier,key}=cfg;
  const who=await account(req,db,key,t);
  if(!who)return failure(401,"login");
  const body=await input(req,action==="review"?12288:256);
  const edit=["revision","enabled","color"];
  const check=["welcomeRevision","albumRevision","spinRevision"].filter(k=>body&&Object.hasOwn(body,k));
  const args={status:[],spin:[],"album-retry":[],card:["design","code"],hold:["code","color"],change:edit,
    "welcome-change":edit,"album-change":edit,"spin-change":["revision","enabled"],review:["revision","paid",...check]};
  if(!body||!onlyKeys(body,["currency",...args[action]])||Object.keys(body).length!==args[action].length+1)return failure(400,"invalid");
  const {currency,color}=body,ctx=scope.giftContext();
  if(typeof currency!=="string"||!Object.hasOwn(ctx.setup.rates,currency))return failure(400,"market");
  await db.batch(schema.map(query=>db.prepare(query)));
  if(!await permit(req,db,key,who.owner,t,action))return failure(429,"retry");
  const stock=palette(ctx,currency),caps=readStockCaps(ctx.stockCaps);
  const stocked=part=>!!caps&&caps.limits.get(caps.keys.get(part))>0;
  // Pause the entire draw if any advertised prize is missing, never skew odds.
  const ready=prizeKeys.every(stocked);
  const cards=albumConfig(env),derive=label=>mark(key,label+":"+who.owner);
  const spinOwner=derive("wheel:v1"),albumOwner=derive("six-cards:v1");
  // Preserve explicitly added items from the earlier rehearsal. Untouched
  // automatic reservations are retired. There is no sign-in claim endpoint.
  const owners={gift:who.owner,album:albumOwner,welcome:derive("signin-owner:v1")};
  const tickets={gift:verifier,album:derive("six-bonus:v1"),welcome:derive("signin-ticket:v1")};
  const pairs=Object.keys(owners);
  const accountRows=pairs.map(()=>" (owner=? AND ticket=?) ").join(" OR ");
  const rowArgs=pairs.flatMap(k=>[owners[k],tickets[k]]);
  const clearSpace=`(SELECT COUNT(*) FROM preview_single_gifts WHERE (${accountRows}) AND
    owner<>? AND enabled=1 AND paid_receipt IS NULL AND valid_until>? AND variant=?)<?`;
  const room=(type,option)=>[...rowArgs,owners[type],t,option?.variant??"",option?.cap??1];
  const insert=(type,c,option,conditions="",values=[])=>db.prepare(`INSERT INTO preview_single_gifts
      (ticket,owner,grant_ref,color,variant,enabled,created,valid_until)
      SELECT ?,?,?,?,?,1,?,? WHERE ${validSession} AND ${clearSpace} ${conditions}
      ON CONFLICT DO NOTHING RETURNING revision`)
      .bind(tickets[type],owners[type],random(),c,option.variant,t,cfg.until,who.session,t,...room(type,option),...values);
  if(action==="hold"){
    if(typeof body.code!=="string"||!/^0[0-9]{7}$/.test(body.code)||
       !timingSafeEqual(Buffer.from(mark(key,"preview-figure-v1:"+body.code)),Buffer.from(verifier)))return failure(422,"invalid");
    const option=stock.get(color);
    if(!option)return failure(409,"color");
    const held=await insert("gift",color,option).first();
    if(!held){
      const occupied=await db.prepare("SELECT owner FROM preview_single_gifts WHERE ticket=?").bind(verifier).first();
      if(!occupied)return failure(409,"color");
      if(occupied.owner!==who.owner)return failure(422,"invalid");
    }
  }
  if(action==="card"||action==="album-retry"){
    const statements=[];
    let proof;
    const {design}=body;
    if(!cards)return failure(409,"cards-closed");
    if(action==="card"){
      if(!Number.isInteger(design)||design<1||design>6||typeof body.code!=="string"||body.code.length>16)return failure(400,"invalid");
      const text=body.code.trim().toUpperCase();
      if(!/^Q[A-Z2-9]{3}-?[A-Z2-9]{4}$/.test(text))return failure(422,"card");
      const signed=mark(cards[0],"album:v1:"+design+":"+text.replace("-",""));
      if(!timingSafeEqual(Buffer.from(signed),Buffer.from(cards[design])))return failure(422,"card");
      proof=mark(key,"design:"+signed);
      statements.push(db.prepare(`INSERT INTO preview_card_marks(owner,design,proof,created,valid_until)
        SELECT ?,?,?,?,? WHERE ${validSession} ON CONFLICT DO NOTHING`)
        .bind(albumOwner,design,proof,t,cfg.until,who.session,t));
    }
    // The sixth validated design and the single bonus are one transaction.
    // Red is preferred. A full color in this bag falls through to the next.
    for(const c of new Set(["red",...stock.keys()])){
      if(stock.has(c))statements.push(insert("album",c,stock.get(c),
        "AND (SELECT COUNT(*) FROM preview_card_marks WHERE owner=? AND valid_until>?)=6",
        [albumOwner,t]));
    }
    if(statements.length)await db.batch(statements);
    if(action==="card"&&!await db.prepare("SELECT 1 FROM preview_card_marks WHERE owner=? AND design=? AND proof=? AND valid_until>?")
        .bind(albumOwner,design,proof,t).first())return failure(422,"card");
  }
  let fresh=false;
  if(action==="spin"){
    if(!ready)return failure(409,"paused");
    const slot=drawSlot();
    fresh=!!await db.prepare(`INSERT INTO preview_wheel_spins(owner,slot,prize,created,valid_until)
        SELECT ?,?,?,?,? WHERE ${validSession} ON CONFLICT(owner) DO NOTHING RETURNING slot`)
      .bind(spinOwner,slot,wheelPrize(slot),t,cfg.until,who.session,t).first();
  }
  if(action==="spin-change"){
    if(!Number.isSafeInteger(body.revision)||typeof body.enabled!=="boolean")return failure(400,"invalid");
    const item=await db.prepare("SELECT slot,prize FROM preview_wheel_spins WHERE owner=?").bind(spinOwner).first();
    if(!item?.prize||item.prize!==wheelPrize(item.slot)||(body.enabled&&!stocked(item.prize)))return failure(409,"selection");
    if(!await db.prepare(`UPDATE preview_wheel_spins SET enabled=?,revision=revision+1 WHERE owner=? AND
        revision=? AND prize=? AND valid_until>? AND paid_receipt IS NULL AND ${validSession} RETURNING revision`)
      .bind(+body.enabled,spinOwner,body.revision,item.prize,t,who.session,t).first())return failure(409,"changed");
  }
  if(action==="change"||action==="welcome-change"||action==="album-change"){
    if(!Number.isSafeInteger(body.revision)||typeof body.enabled!=="boolean"||typeof color!=="string")return failure(400,"invalid");
    const type=action==="change"?"gift":action==="album-change"?"album":"welcome";
    const option=body.enabled?stock.get(color):null;
    if(body.enabled&&!option)return failure(409,"color");
    if(type==="welcome"&&body.revision<=1)return failure(409,"changed");
    if(!await db.prepare(`UPDATE preview_single_gifts SET enabled=?,color=COALESCE(?,color),variant=COALESCE(?,variant),revision=revision+1
        WHERE ticket=? AND owner=? AND revision=? AND paid_receipt IS NULL AND valid_until>? AND ${validSession}
        AND ${clearSpace} RETURNING revision`)
      .bind(+body.enabled,option?color:null,option?.variant??null,tickets[type],owners[type],body.revision,
        t,who.session,t,...room(type,option)).first())return failure(409,"changed");
  }
  // Read all entitlements in one snapshot, including retries after a lost response.
  const {results}=await db.prepare(`SELECT * FROM (
      SELECT ticket AS type,color,variant,enabled,revision,paid_receipt,valid_until,NULL AS slot,NULL AS prize
        FROM preview_single_gifts WHERE ${accountRows}
      UNION ALL SELECT 'wheel',NULL,NULL,enabled,revision,paid_receipt,valid_until,slot,prize
        FROM preview_wheel_spins WHERE owner=?
      UNION ALL SELECT 'face',NULL,NULL,0,0,NULL,valid_until,design,NULL
        FROM preview_card_marks WHERE owner=? AND valid_until>?) WHERE ${validSession}`)
    .bind(...rowArgs,spinOwner,albumOwner,t,who.session,t).all();
  const active=r=>activeAt(r,t),enabled=r=>active(r)&&!!r.enabled;
  const rows=Object.fromEntries(pairs.map(k=>[k,results.find(r=>r.type===tickets[k]&&(k!=="welcome"||r.revision>1))]));
  const wheel=results.find(r=>r.type==="wheel");
  const faces=results.filter(r=>r.type==="face").map(r=>r.slot).sort((a,b)=>a-b);
  if(action==="spin"&&!wheel)return failure(409,"changed");
  if(action==="review"){
    const attached=[wheel,rows.album,rows.welcome,rows.gift].filter(enabled);
    const current=r=>enabled(r)?r.revision:null;
    if(!attached.length||body.revision!==current(rows.gift)||
       (body.welcomeRevision??null)!==current(rows.welcome)||
       (body.albumRevision??null)!==current(rows.album)||(body.spinRevision??null)!==current(wheel))return failure(409,"changed");
    const plan=reviewGiftPlan(ctx,attached[0],stock,currency,body.paid,t,attached.slice(1));
    return plan?result(200,plan):failure(409,"selection");
  }
  const show=r=>active(r)?{color:r.color,enabled:!!r.enabled,revision:r.revision,
    available:stock.get(r.color)?.variant===r.variant}:null;
  const colors=type=>[...stock.keys()].filter(c=>{
    const opt=stock.get(c);
    return pairs.filter(k=>k!==type&&enabled(rows[k])&&rows[k].variant===opt.variant).length<opt.cap;
  });
  // Numeric segment only. The public list fixes the image and corresponding
  // kit. The server alone can award or attach the selected merchandise.
  const spin=wheel?{slot:wheel.slot,enabled:enabled(wheel),revision:wheel.revision,
    available:active(wheel)&&!!wheel.prize&&wheel.prize===wheelPrize(wheel.slot)&&stocked(wheel.prize)}:null;
  return result(200,{currency,available:colors("gift"),welcomeColors:colors("welcome"),albumColors:colors("album"),
    closed:!!rows.gift&&!active(rows.gift),gift:show(rows.gift),welcome:show(rows.welcome),
    faces,cardsReady:!!cards,album:show(rows.album),albumClosed:!!rows.album&&!active(rows.album),
    wheelReady:ready,spin,spinNew:fresh});
}
