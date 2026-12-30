// Preview-only. New configurations are distinct, manually packed Shopify
// products. Resolve merchandise from Shopify. No Admin token or order writes.
import {arrivalCollection} from "./preview-pages.mjs";
import {guestCampaignRegular} from "./first-drop.mjs";
import {setAmount} from "./catalog-select.mjs";

const kits={base:"squad-base",clone:"clone-8",aracno:"spider-mech",unidad:"dummy-9",filo:"filo-oscuro",stand:"action-stand-13"};
const trio=["base","base","base"],bosses=["filo","aracno","unidad","clone"];
const sets={glow:trio,six:[...trio,...trio],bosses,squad:[...trio,...bosses]};
const offers=new Set(["squad-base","figure-kit","clone-8","cloak","silver-knight","robot-dog","ref-01","ref-03","ref-04"]);
const own=(x,k)=>Object.hasOwn(x,k);
const qty=q=>Number.isSafeInteger(q)&&q>=1&&q<=9;
const only=(obj,fields)=>obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).every(k=>fields.includes(k));
const validCode=c=>typeof c==="string"&&/^[a-z0-9-]{0,28}$/.test(c);
export const setMerchant=(kind,id,colors,campaign)=>{
  const group=kind==="kit"?"kit-"+id:kind==="offer"?id.slice(4):"set-"+kind;
  const multi=kind==="offer"||kind==="kit"&&colors.length>1;
  const stem=group+(multi&&!campaign?"-core":"");
  const suffix=kind==="kit"&&!multi?colors[0]:String(colors.length);
  return {handle:"m13-pick-"+stem,sku:("M13-PICK-"+stem+"-"+suffix).toUpperCase()};
};
const productId=id=>"gid://shopify/ProductVariant/"+id;
const sorted=v=>[...v].sort((a,b)=>a.key.localeCompare(b.key));
const signature=v=>JSON.stringify([v.merchandiseId,sorted(v.attributes).map(x=>[x.key,x.value])]);
const lineValue=(lines,key,n)=>lines.set(key,n+(lines.get(key)||0));

export function buildSelection(input,context){
  const {cc,setup,resolve,now}=context;
  if(!only(input,["currency","lang","lines","selected","gross","basis"])||!["en","es"].includes(input.lang)||
    !cc||!own(setup.rates,input.currency)||!Array.isArray(input.lines)||!Array.isArray(input.selected)||
    !input.selected.length||input.lines.length+input.selected.length>40||
    !Number.isSafeInteger(input.gross)||input.gross<=0||!Number.isSafeInteger(input.basis)||input.basis<=0)return;
  const {currency,lang,selected}=input;
  const en=lang==="en",tr=(a,b)=>en?a:b;
  const dec=setup.rates[currency][2],factor=10**dec,m=Object.keys(setup.rates).indexOf(currency);
  const rates=setup.promoEvents.filter(e=>now>=Date.parse(e.startUtc)&&now<Date.parse(e.endUtc)).map(e=>({pct:e.pct}));
  const families=new Map(arrivalCollection(tr).map(f=>[f.slug,f]));
  const catalog=new Map([...setup.catalog,...setup.baseFormats].map(p=>[p.id,p]));
  const quote=(p,code)=>{
    const price=(p?.choices?.find(c=>c.code===code)?.prices||p?.prices)?.[m];
    if(!Number.isFinite(price)||price<=0)return null;
    return {regular:guestCampaignRegular(price,dec),rows:rates};
  };
  const stock=new Map(),plain=[],manual=[];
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
      const unit=quote(catalog.get(id),code);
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
        label=option?option.label[lang]:p.title[lang];
        lineValue(stock,slug+(code?"~"+code:""),n);
        quotes.push(quote(p,code));
      }else{
        const f=families.get(slug),finish=f?.colors.find(c=>c.key===code);
        if(!finish)return;
        label=finish.label;
        if(set&&set.includes("clone"))key+=" · "+f.name.split(" · ")[0];
        if(!set||slug!=="base")quotes.push(quote(catalog.get("new-"+kits[slug]),code));
      }
      attributes.push({key,value:label});
    }
    if(quotes.some(q=>!q))return;
    const cost=setAmount(quotes,!set&&colors.length>1,dec);
    if(!cost)return;
    gross+=cost.gross*n;
    manual.push({...setMerchant(kind,id,colors,rates.length>0),attributes,quantity:n,unit:cost.gross});
  }
  if(stock.size&&(![...stock.values()].every(qty)||!accept(resolve([...stock],currency))))return;
  const basis=gross-rates.reduce((s,p)=>s+Math.floor(gross*p.pct/100),0);
  if(input.gross!==gross||input.basis!==basis)return;
  return {plain,manual,gross,basis,factor,currency,cc,language:lang.toUpperCase()};
}

const createQuery=`mutation SelectedBag($cart: CartInput!, $cc: CountryCode!, $language: LanguageCode!)
  @inContext(country:$cc,language:$language) {
    cartCreate(input:$cart) {
      cart {
        checkoutUrl totalQuantity
        cost { subtotalAmount {amount currencyCode} totalAmount {amount currencyCode} }
        lines(first:50){pageInfo{hasNextPage} nodes {quantity attributes{key value} merchandise { ... on ProductVariant { id } } }}
      }
      userErrors {code}
      warnings {code}
    }
  }`;
export function cleanShopLink(href,origin){
  try{
    const u=new URL(href);
    if(u.origin===origin&&!u.username&&!u.password&&/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:cart\/c|checkouts)\/[a-zA-Z0-9/_-]+$/i.test(u.pathname))return u.href;
  }catch{}
}
export async function createSelection(plan,call,origin){
  const {plain,manual,cc,language,currency,factor,gross,basis}=plan;
  const handles=[...new Set(manual.map(m=>m.handle))];
  const declarations=handles.map((_,i)=>"$h"+i+":String!").join(",");
  const fields=handles.map((_,i)=>"p"+i+":product(handle:$h"+i+"){variants(first:12){nodes{id sku availableForSale price{amount currencyCode}}}}").join("\n");
  const query="query MatchSelections($cc:CountryCode!,$language:LanguageCode!,"+declarations+") @inContext(country:$cc,language:$language){"+fields+"}";
  const data=await call(query,{cc,language,...Object.fromEntries(handles.map((h,i)=>["h"+i,h]))});
  const lines=[...plain];
  const units=price=>price&&price.currencyCode===currency?Math.round(Number(price.amount)*factor):NaN;
  for(const m of manual){
    const variants=data?.["p"+handles.indexOf(m.handle)]?.variants?.nodes?.filter(x=>x.sku===m.sku);
    if(variants?.length!==1||!variants[0].availableForSale)return {issue:"selection"};
    const v=variants[0];
    if(units(v.price)!==m.unit)return {issue:"price"};
    lines.push({merchandiseId:v.id,attributes:m.attributes,quantity:m.quantity});
  }
  const expected=new Map();
  for(const line of lines)lineValue(expected,signature(line),line.quantity);
  if(lines.length>50)return {issue:"quantity"};
  const options={cc,language,cart:{buyerIdentity:{countryCode:cc},lines}};
  const result=(await call(createQuery,options))?.cartCreate;
  const cart=result?.cart;
  if(!cart||result.warnings?.length||result.userErrors?.length||cart.lines.pageInfo.hasNextPage||
    cart.totalQuantity!==lines.reduce((sum,l)=>sum+l.quantity,0))return {issue:"availability"};
  for(const line of cart.lines.nodes){
    const k=signature({...line,merchandiseId:line.merchandise?.id});
    if(expected.get(k)!==line.quantity)return {issue:"availability"};
    expected.delete(k);
  }
  if(expected.size)return {issue:"availability"};
  if(units(cart.cost.subtotalAmount)!==gross||units(cart.cost.totalAmount)!==basis)return {issue:"price"};
  const url=cleanShopLink(cart.checkoutUrl,origin);
  return url?{url}:{issue:"retry"};
}
export async function configuredCheckout(req,context){
  const reply=(status,data)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"}});
  if(req.method!=="POST"||req.headers.get("Origin")!==context.host||new URL(req.url).origin!==context.host||
    new URL(req.url).search||!/^application\/json(?:\s*;|$)/i.test(req.headers.get("Content-Type")||"")||
    (req.headers.has("Sec-Fetch-Site")&&req.headers.get("Sec-Fetch-Site")!=="same-origin"))return reply(403,{issue:"origin"});
  if(!req.body||Number(req.headers.get("Content-Length"))>12288)return reply(413,{issue:"quantity"});
  let plan;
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
    plan=buildSelection(body,{...context,cc,now:Date.now()});
  }catch{}
  if(!plan)return reply(409,{issue:"selection"});
  const call=async(query,variables)=>{
    const r=await fetch(context.shop+"/api/2026-10/graphql.json",{
      method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify({query,variables}),signal:AbortSignal.timeout(9000),redirect:"error"
    });
    if(!r.ok)throw Error("storefront");
    const data=await r.json();
    if(data.errors?.length||!data.data)throw Error("catalog");
    return data.data;
  };
  try{
    const result=await createSelection(plan,call,context.shop);
    return reply(result.url?200:409,result);
  }catch{return reply(503,{issue:"retry"})}
}
