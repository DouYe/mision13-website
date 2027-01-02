// Custom configurations are distinct, manually packed Shopify
// products. Resolve merchandise from Shopify. No Admin token or order writes.
import {ptBR} from "./pt-br.mjs";
import {arrivalCollection} from "./preview-pages.mjs";
import {guestCampaignRegular} from "./first-drop.mjs";
import {setAmount,storefrontAdapter} from "./catalog-select.mjs";

const kits={base:"squad-base",clone:"clone-8",aracno:"spider-mech",unidad:"dummy-9",filo:"filo-oscuro",stand:"action-stand-13"};
const trio=["base","base","base"],bosses=["filo","aracno","unidad","clone"];
const sets={glow:trio,six:[...trio,...trio],bosses,squad:[...trio,...bosses]};
const offers=new Set(["squad-base","figure-kit","clone-8","cloak","silver-knight","robot-dog","ref-01","ref-03","ref-04"]);
const own=(x,k)=>Object.hasOwn(x,k);
const qty=q=>Number.isSafeInteger(q)&&q>=1&&q<=9;
const only=(obj,fields)=>obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).every(k=>fields.includes(k));
const validCode=c=>typeof c==="string"&&/^[a-z0-9-]{0,28}$/.test(c);
export const setMerchant=(kind,id,colors)=>{
  const group=kind==="kit"?"kit-"+id:kind==="offer"?id.slice(4):"set-"+kind;
  const multi=kind==="offer"||kind==="kit"&&colors.length>1;
  // The CORE variant is eligible for seasonal and member discounts on all pieces.
  const stem=group+(multi?"-core":"");
  const suffix=kind==="kit"&&!multi?colors[0]:String(colors.length);
  return {handle:"m13-pick-"+stem,sku:("M13-PICK-"+stem+"-"+suffix).toUpperCase()};
};
const productId=id=>"gid://shopify/ProductVariant/"+id;
const lineValue=(lines,key,n)=>lines.set(key,n+(lines.get(key)||0));

// Only the server receives this private snapshot. Limits are the available
// amounts after reservations, never receipt quantities. They apply to the
// whole validated cart. Do not serialize the snapshot, counts or BOMs.
export function readStockCaps(raw){
  if(typeof raw!=="string"||raw.length>4500)return null;
  try{
    const value=JSON.parse(raw);
    if(value?.version!==1||!only(value,["version","checkedAt","items"])||
      typeof value.checkedAt!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value.checkedAt)||
      !Number.isFinite(Date.parse(value.checkedAt))||new Date(value.checkedAt).toISOString().slice(0,19)!==value.checkedAt.slice(0,19)||
      Date.parse(value.checkedAt)>Date.now()+60000||!Array.isArray(value.items))return null;
    const expected=new Set(arrivalCollection(a=>a).flatMap(f=>f.colors.map(c=>f.slug+"~"+c.key)));
    const keys=new Map(),limits=new Map();
    for(const row of value.items){
      if(!Array.isArray(row)||row.length!==3)return null;
      const [key,sku,n]=row;
      if(!expected.delete(key)||typeof sku!=="string"||!/^M13-[A-Z0-9-]{3,48}$/.test(sku)||
        limits.has(sku)||!Number.isSafeInteger(n)||n<0||n>1000000)return null;
      keys.set(key,sku);limits.set(sku,n);
    }
    return expected.size?null:{keys,limits};
  }catch{return null}
}

function checkComponents(picks,routed,context){
  if(!picks.length&&!routed.some(part=>part.mode==="nss_primary"))return;
  const caps=readStockCaps(context.stockCaps);
  if(!caps)return {issue:"stock-check"};
  const used=new Map();
  // Only count resolved physical BOMs. Assembled and DSers items use
  // separate inventory even if their display colors are identical.
  for(const part of routed){
    if(part.mode!=="nss_primary")continue;
    const bom=context.bom?.(part.opKey);
    if(!bom||!Object.keys(bom).length)return {issue:"stock-check"};
    for(const [sku,q] of Object.entries(bom)){
      if(!caps.limits.has(sku))continue;
      if(!Number.isSafeInteger(q)||q<1||!qty(part.qty))return {issue:"stock-check"};
      lineValue(used,sku,q*part.qty);
      if(used.get(sku)>caps.limits.get(sku))return {issue:"quantity"};
    }
  }
  for(const {key,n,row,slot} of picks){
    const sku=caps.keys.get(key);
    if(!sku)return {issue:"stock-check"};
    lineValue(used,sku,n);
    if(used.get(sku)>caps.limits.get(sku))return {issue:"component-limit",row,slot};
  }
  // Optional server-side observer for the isolated rehearsal. Never add
  // component keys or quantities to the plan sent to the browser.
  context.onValidatedDemand?.(new Map(used));
}

export function buildSelection(input,context){
  const {cc,setup,resolve,now}=context;
  if(!only(input,["currency","lang","lines","selected","gross","basis"])||!["en","es","pt"].includes(input.lang)||
    !cc||!own(setup.rates,input.currency)||!Array.isArray(input.lines)||!Array.isArray(input.selected)||
    (!input.selected.length&&(!context.photoOrder||!input.lines.length))||input.lines.length+input.selected.length>40||
    !Number.isSafeInteger(input.gross)||input.gross<=0||!Number.isSafeInteger(input.basis)||input.basis<=0)return;
  const {currency,lang,selected}=input;
  const tr=(en,es)=>lang==="pt"?(ptBR[en]??en):lang==="en"?en:es;
  const dec=setup.rates[currency][2],factor=10**dec,m=Object.keys(setup.rates).indexOf(currency);
  const rates=setup.promoEvents.filter(e=>now>=Date.parse(e.startUtc)&&now<Date.parse(e.endUtc)).map(e=>({pct:e.pct}));
  const families=new Map(arrivalCollection(tr).map(f=>[f.slug,f]));
  const catalog=new Map([...setup.catalog,...setup.baseFormats].map(p=>[p.id,p]));
  const quote=(p,code)=>{
    const option=p?.choices?.find(c=>c.code===code);
    const price=(option?.prices||p?.prices)?.[m];
    if(!Number.isFinite(price)||price<=0)return null;
    const regular=option?.regularPrices?.[m]??p.regularPrices?.[m]??guestCampaignRegular(price,dec);
    if(!Number.isFinite(regular)||regular<=0)return null;
    return {regular,rows:rates};
  };
  const stock=new Map(),plain=[],manual=[],components=[];
  for(const x of input.lines){
    if(!Array.isArray(x)||x.length!==2||!qty(x[1])||typeof x[0]!=="string"||!/^new-[a-z0-9~-][a-z0-9.~\-]{0,90}$/.test(x[0])||stock.has(x[0]))return;
    stock.set(x[0],x[1]);
  }
  const accept=bill=>bill&&bill.blocked?.length===0&&bill.routed?.length>0;
  let gross=0;
  if(input.lines.length){
    const bill=resolve(input.lines,currency);
    if(!accept(bill)||bill.lines.length!==input.lines.length)return;
    for(const part of bill.routed){
      if(!/^\d{8,20}$/.test(part.variant)||!qty(part.qty))return;
      plain.push({merchandiseId:productId(part.variant),quantity:part.qty,attributes:[]});
    }
    for(const [key,count] of input.lines){
      const [id,code]=key.split("~");
      const unit=quote(catalog.get(context.photoOrder&&id==="new-assembled"?"new-squad-base":id),code);
      if(!unit)return;
      gross+=Math.round(unit.regular*factor)*count;
    }
  }
  for(const entry of selected){
    if(!only(entry,["kind","id","colors","n"])||!qty(entry.n)||typeof entry.kind!=="string"||
      !Array.isArray(entry.colors)||entry.colors.length<1||entry.colors.length>7||!entry.colors.every(validCode))return;
    const {kind,id,colors,n}=entry;
    const set=own(sets,kind)?sets[kind]:null;
    const kit=kind==="kit",offer=kind==="offer";
    let picks,quotes=[];
    if(set){
      if(id!==undefined||set.length!==colors.length)return;
      picks=set;
      if(set.includes("base"))quotes.push(quote(catalog.get("new-multicolor"),kind==="six"?"6":"3"));
    }else if(kit){
      if(typeof id!=="string"||!own(kits,id)||colors.length>3||id==="stand"&&colors.length!==1)return;
      picks=colors.map(()=>id);
    }else if(offer){
      if(typeof id!=="string"||!id.startsWith("new-")||!offers.has(id.slice(4))||colors.length<2||colors.length>3)return;
      picks=colors.map(()=>id);
    }else return;
    const attributes=[];
    for(const [i,slug] of picks.entries()){
      const code=colors[i];
      let label,key=(id==="stand"?tr("Stand","Soporte"):tr("Figure ","Figura ")+(i+1));
      if(offer){
        const p=catalog.get(slug);
        if(!p||!p.limit||p.formatChoice||p.rightsPending||p.draftOnly||p.testOnly)return;
        const option=p.choices.find(c=>c.code===code);
        if(p.choices.length?!option?.limit||code==="rig":code!=="")return;
        const text=option?option.label:p.title;
        label=tr(text.en,text.es);
        lineValue(stock,slug+(code?"~"+code:""),n);
        quotes.push(quote(p,code));
      }else{
        const f=families.get(slug),finish=f?.colors.find(c=>c.key===code);
        if(!finish)return;
        components.push({key:slug+"~"+code,n,row:manual.length,slot:i});
        label=finish.label;
        if(set&&set.includes("clone"))key+=" · "+f.name.split(" · ")[0];
        if(!set||slug!=="base")quotes.push(quote(catalog.get("new-"+kits[slug]),code));
      }
      attributes.push({key,value:label});
    }
    if(quotes.some(q=>!q))return;
    const cost=setAmount(quotes,!set&&colors.length>1,dec,kind);
    if(!cost)return;
    gross+=cost.gross*n;
    manual.push({...setMerchant(kind,id,colors),attributes,quantity:n,unit:cost.unit,...(cost.code?{code:cost.code}:{})});
  }
  const bill=stock.size&&[...stock.values()].every(qty)?resolve([...stock],currency):null;
  if(stock.size&&!accept(bill))return;
  const basis=gross-rates.reduce((s,p)=>s+Math.floor(gross*p.pct/100),0);
  if(input.gross!==gross||input.basis!==basis)return;
  if(own(context,"stockCaps")){
    const error=checkComponents(components,bill?.routed||[],context);
    if(error){context.onStockIssue?.(error);return}
  }
  return {plain,manual,gross,basis,factor,currency,cc,language:lang==="pt"?"PT_BR":lang.toUpperCase()};
}

export const {createSelection,cleanShopLink}=storefrontAdapter();
export async function configuredCheckout(req,context){
  if(req.method!=="POST"||req.headers.get("Origin")!==context.host||new URL(req.url).origin!==(context.serviceOrigin||context.host)||
    new URL(req.url).search||!/^application\/json(?:\s*;|$)/i.test(req.headers.get("Content-Type")||"")||
    (req.headers.has("Sec-Fetch-Site")&&req.headers.get("Sec-Fetch-Site")!=="same-origin"))return checkoutReply(403,{issue:"origin"});
  return resolveRequest(req,context);
}

// Isolated checkout quote for the first authenticated photo shop. This is a
// guest-only read operation. No credentials, operational data or writes.
export async function photoCheckout(req,context){
  const origin=req.headers.get("Origin");
  const photoShops=["https://m13-review-68315ed60e12.mision13.workers.dev","https://m13-review-c0f8306ba6ee.mision13.workers.dev"];
  const url=new URL(req.url),h=req.headers;
  const deny=()=>new Response(null,{status:403,headers:{"Cache-Control":"no-store"}});
  if(context.host!=="https://preview.mision13.com"||url.origin!==context.host||url.search||
    !url.pathname.endsWith("/try/photo-plan")||!photoShops.includes(origin)||
    h.has("Cookie")||h.has("Authorization")||h.has("Proxy-Authorization")||
    h.has("Sec-Fetch-Mode")&&h.get("Sec-Fetch-Mode")!=="cors"||
    h.has("Sec-Fetch-Site")&&h.get("Sec-Fetch-Site")!=="cross-site")return deny();
  const cors={"Access-Control-Allow-Origin":origin,"Vary":"Origin","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"};
  if(req.method==="OPTIONS"){
    if(h.get("Access-Control-Request-Method")!=="POST"||
       (h.get("Access-Control-Request-Headers")||"").toLowerCase().trim()!=="content-type")return deny();
    return new Response(null,{status:204,headers:{...cors,"Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"POST","Access-Control-Max-Age":"300"}});
  }
  if(req.method!=="POST"||!/^application\/json$/i.test(h.get("Content-Type")||""))return deny();
  const result=await resolveRequest(req,{...context,photoOrder:true});
  for(const [name,value] of Object.entries(cors))result.headers.set(name,value);
  return result;
}

const checkoutReply=(status,data)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"}});
async function resolveRequest(req,context){
  const reply=checkoutReply;
  if(!req.body||Number(req.headers.get("Content-Length"))>12288)return reply(413,{issue:"quantity"});
  let plan,stockIssue;
  try{
    let n=0;
    const parts=[],reader=req.body.getReader();
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if((n+=value.byteLength)>12288){void reader.cancel();return reply(413,{issue:"quantity"})}
      parts.push(value);
    }
    const body=JSON.parse(await new Blob(parts).text());
    const cc=[...context.markets].find(([,c])=>c===body?.currency)?.[0];
    const params={...context,cc,now:Date.now(),onStockIssue:e=>{stockIssue=e}};
    // Keep the previous public release unchanged while the new proxy is staged.
    if(!context.previousProxy)params.stockCaps=context.stockCaps;
    plan=buildSelection(body,params);
  }catch{}
  if(stockIssue)return reply(stockIssue.issue==="stock-check"?503:409,stockIssue);
  if(!plan)return reply(409,{issue:"selection"});
  // This public Storefront query only needs canonical merchandise IDs and
  // prices. The buyer's browser talks to Shopify directly, without a token.
  return reply(200,{plan});
}
