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
export function reviewGiftPlan(ctx,grant,stock,currency,paid,t=now()){
  const option=stock.get(grant.color);
  if(!option||option.variant!==grant.variant||!grant.enabled||grant.paid_receipt||grant.valid_until<=t)return;
  const [fee,threshold,dec]=ctx.setup.rates[currency],factor=10**dec;
  const item={id:"new-squad-base~"+grant.color,quantity:1,amount:0};
  if(paid===null){
    const target=currency==="USD"?650:null;
    return {kind:"gift-only",currency,item,subtotal:0,shipping:target,total:target,checkout:false};
  }
  if(!paid||paid.currency!==currency)return;
  const cc=[...ctx.markets].find(([,c])=>c===currency)?.[0];
  const plan=mixedPlan(paid,ctx,cc,t);
  if(!plan||plan.gross<=0||plan.basis<=0)return;
  // Count the free assembled unit against the SAME variant, including
  // duplicate paid picks. Do not merge it into a discounted paid line.
  let qty=1;
  for(const [id,n] of paid.lines)if(id===item.id||id==="new-assembled~"+grant.color)qty+=n;
  for(const row of paid.selected)if(row.kind==="offer"&&["new-squad-base","new-assembled"].includes(row.id))
    qty+=row.n*row.colors.filter(v=>v===grant.color).length;
  if(qty>option.cap||pick(ctx,grant.color,currency,qty)!==grant.variant)return;
  const member=ctx.setup.memberRule==="repeat-v1"?Math.floor(plan.gross*5/100):0;
  const subtotal=plan.basis-member,shipping=plan.basis>=Math.round(threshold*factor)?0:Math.round(fee*factor);
  return {kind:"mixed",currency,item,basis:plan.basis,member,subtotal,shipping,total:subtotal+shipping,checkout:false};
}
const validSession="EXISTS(SELECT 1 FROM preview_member_sessions WHERE secret=? AND expires>?)";
const readClaim=(db,ticket,owner)=>db.prepare("SELECT * FROM preview_single_gifts WHERE ticket=? AND owner=?").bind(ticket,owner).first();
export async function previewGift(req,env,scope,action){
  const cfg=config(env);
  if(!cfg||scope.origin!==host||!scope.giftContext||!["status","hold","change","review"].includes(action))return failure(404);
  const db=env.DB,t=now(),{verifier,key}=cfg;
  const who=await account(req,db,key,t);
  if(!who)return failure(401,"login");
  const body=await input(req,action==="review"?12288:256);
  const args={status:[],hold:["code","color"],change:["revision","enabled","color"],review:["revision","paid"]};
  if(!body||!onlyKeys(body,["currency",...args[action]])||Object.keys(body).length!==args[action].length+1)return failure(400,"invalid");
  const {currency,color}=body,ctx=scope.giftContext();
  if(typeof currency!=="string"||!Object.hasOwn(ctx.setup.rates,currency))return failure(400,"market");
  await db.batch(schema.map(query=>db.prepare(query)));
  if(!await permit(req,db,key,who.owner,t,action==="hold"))return failure(429,"retry");
  const stock=palette(ctx,currency);
  if(action==="hold"){
    // Never even hash a production-batch code.
    if(typeof body.code!=="string"||!/^0[0-9]{7}$/.test(body.code)||
       !timingSafeEqual(Buffer.from(mark(key,"preview-figure-v1:"+body.code)),Buffer.from(verifier)))return failure(422,"invalid");
    if(!stock.has(color))return failure(409,"color");
    // A single unique insert, conditional on an unexpired session. Two
    // accounts cannot take it. A retry never rewrites the first selection.
    await db.prepare(`INSERT INTO preview_single_gifts(ticket,owner,grant_ref,color,variant,enabled,created,valid_until)
      SELECT ?,?,?,?,?,1,?,? WHERE ${validSession} ON CONFLICT DO NOTHING`)
      .bind(verifier,who.owner,random(),color,stock.get(color).variant,t,cfg.until,who.session,t).run();
  }
  if(action==="change"){
    if(!Number.isSafeInteger(body.revision)||typeof body.enabled!=="boolean"||typeof color!=="string")return failure(400,"invalid");
    if(body.enabled&&!stock.has(color))return failure(409,"color");
    const ok=await db.prepare(`UPDATE preview_single_gifts SET enabled=?,color=COALESCE(?,color),variant=COALESCE(?,variant),revision=revision+1
      WHERE ticket=? AND owner=? AND revision=? AND paid_receipt IS NULL AND valid_until>? AND ${validSession} RETURNING revision`)
      .bind(+body.enabled,body.enabled?color:null,body.enabled?stock.get(color).variant:null,verifier,who.owner,body.revision,t,who.session,t).first();
    if(!ok)return failure(409,"changed");
  }
  const grant=await readClaim(db,verifier,who.owner);
  if(action==="hold"&&!grant)return failure(422,"invalid");
  const reserved=!!grant&&!grant.paid_receipt&&grant.valid_until>t;
  if(action==="review"){
    if(!reserved||body.revision!==grant.revision)return failure(409,"changed");
    const plan=reviewGiftPlan(ctx,grant,stock,currency,body.paid,t);
    return plan?result(200,plan):failure(409,"selection");
  }
  return result(200,{currency,available:[...stock.keys()],closed:!!grant&&!reserved,
    gift:reserved?{color:grant.color,enabled:!!grant.enabled,revision:grant.revision,
      available:stock.get(grant.color)?.variant===grant.variant}:null});
}
