// One isolated preview promotion. No Shopify mutation, fulfillment action,
// customer lookup by email, team code or printed-card import is exposed here.
import {createHmac,timingSafeEqual} from "node:crypto";
import {cookie,digest,now,random,isRandom,input,onlyKeys,sourceIp,result,failure} from "./shop-core.mjs";
import {buildSelection,readStockCaps} from "./configured-cart.mjs";
import {reviewMerchant} from "./legend-live.mjs";
const host="https://preview.mision13.com";
const mark=(key,value)=>createHmac("sha256",Buffer.from(key,"base64url")).update(value).digest("base64url");
const schema=[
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
async function permit(req,db,key,user,t,claim){
  const period=claim?900:60,slot=Math.floor(t/period);
  const scopes=claim?[["member",user,6],["network",sourceIp(req),20],["everyone","all",80]]:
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
  for(const g of grants){
    const option=stock.get(g.color);
    if(!option||option.variant!==g.variant||!g.enabled||g.paid_receipt||g.valid_until<=t)return;
    counts.set(g.color,(counts.get(g.color)||0)+1);
    items.push({id:"new-squad-base~"+g.color,quantity:1,amount:0});
  }
  const lines=items.length===1?{item:items[0]}:{items};
  const [fee,threshold,dec]=ctx.setup.rates[currency],factor=10**dec;
  let plan;
  if(paid!==null){
    if(!paid||paid.currency!==currency)return;
    const cc=[...ctx.markets].find(([,c])=>c===currency)?.[0];
    plan=mixedPlan(paid,ctx,cc,t);
    if(!plan||plan.gross<=0||plan.basis<=0)return;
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
// An account has one welcome slot and one independent code slot. Derive
// separate opaque keys so existing code rows and constraints need no migration.
export async function previewGift(req,env,scope,action){
  const cfg=config(env);
  if(!cfg||scope.origin!==host||!scope.giftContext||!["status","welcome","hold","change","welcome-change","review"].includes(action))return failure(404);
  const db=env.DB,t=now(),{verifier,key}=cfg;
  const who=await account(req,db,key,t);
  if(!who)return failure(401,"login");
  const body=await input(req,action==="review"?12288:256);
  const edit=["revision","enabled","color"];
  const args={status:[],welcome:[],hold:["code","color"],change:edit,"welcome-change":edit,
    review:["revision","paid",...(body&&Object.hasOwn(body,"welcomeRevision")?["welcomeRevision"]:[])]};
  if(!body||!onlyKeys(body,["currency",...args[action]])||Object.keys(body).length!==args[action].length+1)return failure(400,"invalid");
  const {currency,color}=body,ctx=scope.giftContext();
  if(typeof currency!=="string"||!Object.hasOwn(ctx.setup.rates,currency))return failure(400,"market");
  await db.batch(schema.map(query=>db.prepare(query)));
  if(!await permit(req,db,key,who.owner,t,action==="hold"))return failure(429,"retry");
  const stock=palette(ctx,currency);
  const welcomeKey=mark(key,"signin-ticket:v1:"+who.owner);
  const welcomeOwner=mark(key,"signin-owner:v1:"+who.owner);
  const clearSpace=`NOT EXISTS(SELECT 1 FROM preview_single_gifts
    WHERE ticket=? AND owner=? AND enabled=1 AND paid_receipt IS NULL AND valid_until>? AND variant=? AND ?<2)`;
  const room=(isWelcome,option)=>[...(isWelcome?[verifier,who.owner]:[welcomeKey,welcomeOwner]),t,option?.variant??"",option?.cap??0];
  let fresh=false;
  if(action==="welcome"&&stock.size){
    // Only the Free Gift page requests this after a verified site sign-in.
    // Saving the entitlement doesn't add a line or consume a code.
    const initial=stock.has("red")?"red":stock.keys().next().value;
    const row=await db.prepare(`INSERT INTO preview_single_gifts(ticket,owner,grant_ref,color,variant,enabled,created,valid_until)
      SELECT ?,?,?,?,?,0,?,? WHERE ${validSession} ON CONFLICT DO NOTHING RETURNING revision`)
      .bind(welcomeKey,welcomeOwner,random(),initial,stock.get(initial).variant,t,cfg.until,who.session,t).first();
    fresh=!!row;
  }
  if(action==="hold"){
    // Never even hash a production-batch code.
    if(typeof body.code!=="string"||!/^0[0-9]{7}$/.test(body.code)||
       !timingSafeEqual(Buffer.from(mark(key,"preview-figure-v1:"+body.code)),Buffer.from(verifier)))return failure(422,"invalid");
    const option=stock.get(color);
    if(!option)return failure(409,"color");
    const insert=await db.prepare(`INSERT INTO preview_single_gifts(ticket,owner,grant_ref,color,variant,enabled,created,valid_until)
      SELECT ?,?,?,?,?,1,?,? WHERE ${validSession} AND ${clearSpace} ON CONFLICT DO NOTHING RETURNING revision`)
      .bind(verifier,who.owner,random(),color,option.variant,t,cfg.until,who.session,t,...room(false,option)).first();
    if(!insert&&option.cap<2){
      const clash=await db.prepare("SELECT 1 FROM preview_single_gifts WHERE ticket=? AND owner=? AND variant=? AND enabled=1 AND valid_until>? AND paid_receipt IS NULL")
        .bind(welcomeKey,welcomeOwner,option.variant,t).first();
      if(clash)return failure(409,"color");
    }
  }
  if(action==="change"||action==="welcome-change"){
    if(!Number.isSafeInteger(body.revision)||typeof body.enabled!=="boolean"||typeof color!=="string")return failure(400,"invalid");
    const isWelcome=action==="welcome-change",option=body.enabled?stock.get(color):null;
    if(body.enabled&&!option)return failure(409,"color");
    const ok=await db.prepare(`UPDATE preview_single_gifts SET enabled=?,color=COALESCE(?,color),variant=COALESCE(?,variant),revision=revision+1
      WHERE ticket=? AND owner=? AND revision=? AND paid_receipt IS NULL AND valid_until>? AND ${validSession}
        AND ${clearSpace} RETURNING revision`)
      .bind(+body.enabled,option?color:null,option?.variant??null,isWelcome?welcomeKey:verifier,isWelcome?welcomeOwner:who.owner,
        body.revision,t,who.session,t,...room(isWelcome,option)).first();
    if(!ok)return failure(409,"changed");
  }
  // Fetch both grants at one database snapshot. Old clients may review just
  // their code gift only if no welcome item is currently attached.
  const {results}=await db.prepare(`SELECT * FROM preview_single_gifts WHERE
      ((ticket=? AND owner=?) OR (ticket=? AND owner=?)) AND ${validSession}`)
    .bind(verifier,who.owner,welcomeKey,welcomeOwner,who.session,t).all();
  const grant=results.find(r=>r.ticket===verifier),welcome=results.find(r=>r.ticket===welcomeKey);
  if(action==="hold"&&!grant)return failure(422,"invalid");
  const active=r=>!!r&&!r.paid_receipt&&r.valid_until>t;
  const enabled=r=>active(r)&&!!r.enabled;
  const show=r=>active(r)?{color:r.color,enabled:!!r.enabled,revision:r.revision,
    available:stock.get(r.color)?.variant===r.variant}:null;
  if(action==="review"){
    const attached=[welcome,grant].filter(enabled);
    if(!attached.length||body.revision!==(enabled(grant)?grant.revision:null)||
       (body.welcomeRevision??null)!==(enabled(welcome)?welcome.revision:null))return failure(409,"changed");
    const plan=reviewGiftPlan(ctx,attached[0],stock,currency,body.paid,t,attached.slice(1));
    return plan?result(200,plan):failure(409,"selection");
  }
  // Only send selectable colors; never send counts or variant IDs.
  const colors=other=>[...stock.keys()].filter(c=>!enabled(other)||other.variant!==stock.get(c).variant||stock.get(c).cap>=2);
  return result(200,{currency,available:colors(welcome),welcomeColors:colors(grant),closed:!!grant&&!active(grant),gift:show(grant),
    welcome:show(welcome),welcomeClosed:!!welcome&&!active(welcome),welcomeNew:fresh});
}
