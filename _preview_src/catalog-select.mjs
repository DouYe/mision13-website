// The approved storefront renderer and its commercial data are
// shared with the live edition. Adapt trusted functions, never product text
// from a URL. A missing anchor must leave the existing controller usable.
function replaceOnce(start,parts){
  let text=start;
  for(const [before,after] of parts){
    if(text.split(before).length!==2)return start;
    text=text.replace(before,()=>after);
  }
  return text;
}

// Apply the same restrictions as the original grid. Expand only already
// listed character choices. In particular, colors and pack sizes stay grouped.
export function characterRows(p,limit){
  if(p?.id!=="new-ref-02"||p.type!=="anime"||!p.formatChoice)return null;
  return p.choices.filter(c=>c.photo&&limit(p,c.code)>0).map(c=>({
    p,code:c.code,id:p.id+"~"+c.code,choose:false,character:c
  }));
}

// Merchandising only. Each photograph keeps its original product + choice,
// including the separate 14 cm listing. Never combine stock or cart lines.
export function sorcererEditions(pool,limit,tr){
  const title=tr("Infinity Sorcerer","Hechicero Infinito");
  const styles={
    grey:tr("Gray pants · Blindfold","Pantalón gris · Venda"),
    black:tr("Black · Glasses & red arc","Negro · Gafas y arco rojo"),
    black1:tr("Black · Blindfold","Negro · Venda"),
    split:tr("Gray pants · Blue arc","Pantalón gris · Arco azul"),
    original:tr("Black · Red spiral","Negro · Espiral roja")
  };
  const rows=[];
  for(const id of ["new-ref-02","new-ref-01"]){
    const p=pool.find(x=>x.id===id&&x.type==="anime"&&!x.separateTab&&!x.conceptOnly&&x.group!=="drafts");
    if(!p)continue;
    const base=id==="new-ref-01";
    if(base?p.choices.length:!p.formatChoice)continue;
    for(const c of base?[{code:"",photo:p.photo}]:p.choices){
      const style=base?"original":c.code;
      if(!Object.hasOwn(styles,style)||!c.photo||!(limit(p,c.code)>0))continue;
      rows.push({p,code:c.code,id:p.id+(base?"":"~"+c.code),photo:c.photo,label:styles[style],title});
    }
  }
  return rows;
}

// One clock beside the price for offers with the same deadline. A different
// deadline retains its own row clock. The store's existing timer drives both.
export function detailClock(panel,tr,now){
  const box=panel.querySelector(".inner.product .price-wrap");
  const price=box?.querySelector(".final-frame");
  const times=Array.from(box?.querySelectorAll(".ct-row:not(.ct-email) time[data-end]")||[]);
  if(!price||!times.length)return;
  const ends=times.map(el=>Date.parse(el.dataset.end));
  if(ends.some(t=>!Number.isFinite(t)||t<=now))return;
  const deadline=Math.min(...ends),clock=times[ends.indexOf(deadline)];
  const distinct=new Set(ends).size;
  const bar=document.createElement("div");
  bar.className="offer-expiry";
  bar.textContent=distinct===1?tr("Sale ends in","La oferta termina en"):tr("Next offer ends in","La próxima oferta termina en");
  for(const [i,el] of times.entries())if(ends[i]===deadline){
    el.parentElement.classList.add("shared-end");
    el.remove();
  }
  clock.className="sale-clock";
  clock.dateTime=clock.dataset.end;
  clock.setAttribute("role","timer");
  bar.append(clock);
  box.prepend(price,bar);
  box.classList.add("timed-price");
}

// The catalog and all product dialogs use the same controller tick. Do not
// start another interval or convert a multi-day campaign to a repeating day.
export function saleTime(iso,now){
  const ms=Date.parse(iso)-now;
  if(!Number.isFinite(ms))return "";
  const seconds=Math.max(0,Math.ceil(ms/1000));
  const pad=x=>String(Math.floor(x)).padStart(2,"0");
  return pad(seconds/3600)+":"+pad(seconds%3600/60)+":"+pad(seconds%60);
}
export function saleStrip(offers,tr,timer,now){
  const ends=offers.filter(e=>e.pct>0&&e.pct<=100&&Number.isFinite(e.pct)&&
    Date.parse(e.startUtc)<=now&&Date.parse(e.endUtc)>now).map(e=>Date.parse(e.endUtc));
  if(!ends.length)return "";
  const iso=new Date(Math.min(...ends)).toISOString();
  const label=new Set(ends).size===1?tr("Sale ends in","La oferta termina en"):tr("Next offer ends in","La próxima oferta termina en");
  return '<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.9"><circle cx="12" cy="13.5" r="8.3"/><path d="M10 2h4m-2 0v3m0 4.5v4l3 1.5m3-7 2-2"/></svg>'+
    '<span>'+label+'</span><time role="timer" aria-live="off" datetime="'+iso+'" data-end="'+iso+'">'+timer(iso)+'</time>';
}

// Extra figures cost half their current, discounted unit price. Shopify
// rounds each order discount once, so the final breakdown reconciles below.
export function compareFigures(q,n,precision){
  if(![1,2,3].includes(n)||![0,2].includes(precision)||![q?.regular,q?.finalPrice].every(x=>Number.isFinite(x)&&x>0))return null;
  const k=10**precision,first=Math.round(q.finalPrice*k),regular=Math.round(q.regular*k);
  if(!Number.isSafeInteger(first)||!Number.isSafeInteger(regular)||first>regular||first<1)return null;
  const next=Math.ceil(first/2);
  return {first:first/k,next:next/k,total:(first+next*(n-1))/k,saving:((first-next)*(n-1))/k};
}

// A palette can be revisited and resized without changing a fixed set, an
// active product option or a bag line. Images and labels come from the same
// collection as the loose kits. No customer or purchase identifiers.
export function colorPlan(families,previous){
  const models=families.filter(f=>f.category==="figures"&&f.colors.length);
  const first=models[0];
  const sizes=[2,3,6,9];
  const count=sizes.includes(previous?.count)?previous.count:3;
  const slots=Array.from({length:9},(_,i)=>{
    const old=previous?.slots?.[i],model=models.find(m=>m.slug===old?.slug)||first;
    const color=model.colors.find(c=>c.key===old?.key)||model.colors[i%model.colors.length];
    return {slug:model.slug,key:color.key};
  });
  const current={count,slots};
  const read=i=>{
    const model=models.find(m=>m.slug===slots[i].slug);
    return {model,color:model.colors.find(c=>c.key===slots[i].key)};
  };
  function choose(i,slug,key){
    const model=models.find(m=>m.slug===slug);
    if(!model||!Number.isInteger(i)||i<0||i>=current.count)return;
    const color=key===undefined?model.colors.find(c=>c.key===slots[i].key)||model.colors[0]:model.colors.find(c=>c.key===key);
    if(color)slots[i]={slug,key:color.key};
  }
  return {current,read,choose,models,sizes,resize(n){if(sizes.includes(n))current.count=n}};
}

// All amounts below are integer minor units. Shopify applies order offers on
// the whole set, then grants eligible accounts the existing member reduction.
export function setAmount(list,extras,dec,kind=""){
  if(!list.length||![0,2].includes(dec))return null;
  const k=10**dec,units=x=>Math.round(x*k);
  const first=list[0],regular=list.reduce((s,x)=>s+units(x.regular),0);
  const rates=(first.rows||[]).map(r=>r.pct);
  const saved=(x,p)=>Math.floor(x*p/100);
  const net=x=>x-rates.reduce((s,p)=>s+saved(x,p),0);
  if(!Number.isSafeInteger(regular)||regular<1||rates.some(p=>!Number.isInteger(p)||p<0||p>50))return null;
  // The existing CORE merchandise already has the 1 + ½ (+ ½) weights.
  // Apply every active percentage to that entire amount, exactly once.
  // This also keeps the pre-member free-shipping basis aligned with checkout.
  if(extras&&(![2,3].includes(list.length)||list.some(q=>units(q.regular)<1)))return null;
  const unit=extras?units(first.regular)+list.slice(1).reduce((s,x)=>s+Math.ceil(units(x.regular)/2),0):regular;
  // Shopify applies product discounts per unit, then order discounts on
  // the combined revised subtotal. Never round a bundle rate per cart.
  const bps=kind==="six"?1112:kind==="bosses"?1974:kind==="squad"?2642:0;
  if(bps&&extras)return null;
  const code=bps?"BUNDLE-DISCOUNT-"+kind.toUpperCase():"";
  const gross=unit-Math.floor(unit*bps/10000);
  const basis=net(gross),member=first.emailApplied===true;
  const total=basis-(member?saved(gross,5):0);
  if(!Number.isSafeInteger(total)||total<1||total>regular)return null;
  return {regular,unit,code,gross,basis,total,rates,member};
}
export function storefrontAdapter(){
  const sorted=v=>[...v].sort((a,b)=>a.key.localeCompare(b.key));
  const signature=v=>JSON.stringify([v.merchandiseId,sorted(v.attributes).map(x=>[x.key,x.value])]);
  const lineValue=(lines,key,n)=>lines.set(key,n+(lines.get(key)||0));
  const createQuery=`mutation SelectedBag($cart: CartInput!, $cc: CountryCode!, $language: LanguageCode!)
    @inContext(country:$cc,language:$language) {
      cartCreate(input:$cart) {
        cart {
          checkoutUrl totalQuantity discountCodes { code applicable }
          cost { subtotalAmount {amount currencyCode} totalAmount {amount currencyCode} }
          lines(first:50){pageInfo{hasNextPage} nodes {quantity attributes{key value} merchandise { ... on ProductVariant { id } } }}
        }
        userErrors {code}
        warnings {code}
      }
    }`;
  function cleanShopLink(href,origin){
    try{
      const u=new URL(href);
      if(u.origin===origin&&!u.username&&!u.password&&/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:cart\/c|checkouts)\/[a-zA-Z0-9/_-]+$/i.test(u.pathname))return u.href;
    }catch{}
  }
  async function createSelection(plan,call,origin){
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
    const codes=[...new Set(manual.map(m=>m.code).filter(Boolean))];
    const options={cc,language,cart:{buyerIdentity:{countryCode:cc},lines,...(codes.length?{discountCodes:codes}:{})}};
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
    if(codes.some(code=>!cart.discountCodes?.some(v=>v.code===code&&v.applicable===true)))return {issue:"price"};
    if(units(cart.cost.subtotalAmount)!==gross||units(cart.cost.totalAmount)!==basis)return {issue:"price"};
    const url=cleanShopLink(cart.checkoutUrl,origin);
    return url?{url}:{issue:"retry"};
  }
  return {createSelection,cleanShopLink};
}

export function figurePlanner(api,escape,collection,colorPlan,compareFigures,priceSet,adapter){
  const {tr}=api;
  const products={base:"new-squad-base",stand:"new-action-stand-13",clone:"new-clone-8",filo:"new-filo-oscuro",aracno:"new-spider-mech",unidad:"new-dummy-9"};
  const bosses=["filo","aracno","unidad","clone"],trio=["base","base","base"];
  const sets={
    glow:{name:()=>tr("Glow Trio","Trío Glow"),models:trio,pack:"3",desc:()=>tr("3 Dummy 13 figures","3 figuras Dummy 13")},
    six:{name:()=>tr("Surprise Six","Seis sorpresa"),models:[...trio,...trio],pack:"6",desc:()=>tr("6 Dummy 13 figures","6 figuras Dummy 13")},
    bosses:{name:()=>tr("Boss Collection","Colección de jefes"),models:bosses,desc:()=>tr("Filo, Aracno, Unidad 9 & Clone 8","Filo, Aracno, Unidad 9 y Clon 8")},
    squad:{name:()=>tr("Boss Squad","Escuadrón de jefes"),models:[...trio,...bosses],pack:"3",desc:()=>tr("3 Dummy 13 + all 4 bosses","3 Dummy 13 + los 4 jefes")}
  };
  const bag=[],scale=()=>10**api.setup.rates[api.currency()][2],price=x=>api.money(x/scale());
  const figures=n=>n+" "+(n===1?tr("figure","figura"):tr("figures","figuras"));
  const find=id=>api.byId.get(id)||api.setup.catalog.find(p=>p.id===id);
  const short=m=>m.name.split(" · ")[0].replace("Aracno Spider-Mech","Aracno");
  const family=slug=>collection(tr).find(m=>m.slug===slug);
  const model=p=>({slug:p.id,name:p.title[api.lang()],colors:p.choices.length?
    p.choices.filter(v=>v.code!=="rig"&&api.lineLimit(p,v.code)>0).map(v=>({key:v.code,image:v.photo||p.photo,label:v.label[api.lang()]})):
    [{key:"",image:p.photo,label:""}]});
  function preset(kind){
    const set=sets[kind];
    const colors=set.models.map((slug,i)=>{
      const m=family(slug);
      return m.colors[slug==="base"?i%m.colors.length:0].key;
    });
    return {kind,colors,n:1};
  }
  function read(entry){
    if(!entry||!Number.isInteger(entry.n)||entry.n<1||entry.n>9||!Array.isArray(entry.colors))return;
    const {kind,id,colors,n}=entry;
    if(typeof kind!=="string"||!colors.length||colors.length>7||!colors.every(c=>typeof c==="string"&&c.length<48))return;
    const set=Object.hasOwn(sets,kind)?sets[kind]:null;
    let list,title;
    if(set){
      if(colors.length!==set.models.length)return;
      list=set.models.map(family);title=set.name();
    }else{
      if(colors.length>3||typeof id!=="string")return;
      const item=kind==="kit"&&Object.hasOwn(products,id)?family(id):null;
      if(item?.slug==="stand"&&colors.length!==1)return;
      const p=kind==="offer"?api.byId.get(id):null;
      if(!item&&(!p||colors.length<2||!["figures","anime"].includes(p.type)||p.formatChoice||p.id==="new-mech-stand"))return;
      list=Array(colors.length).fill(item||model(p));title=list[0].name;
    }
    const parts=list.map((m,i)=>({model:m,color:m?.colors.find(c=>c.key===colors[i])}));
    if(parts.some(part=>!part.color))return;
    const k=scale(),units=x=>Math.round(k*x);
    const qAt=i=>api.quoteItem(find(kind==="offer"?id:products[list[i].slug]),list[i].slug==="stand"?undefined:colors[i]||undefined);
    const quotes=[];
    if(set?.pack)quotes.push(api.quoteItem(find("new-multicolor"),set.pack));
    for(let i=0;i<parts.length;i++){
      if(set?.pack&&list[i].slug==="base")continue;
      const q=qAt(i);
      if(!set&&i>0){
        const offer=compareFigures(q,colors.length,api.setup.rates[api.currency()][2]);
        if(!offer)return;
        const withoutMember=Math.ceil((units(q.finalPrice)+units(q.emailOff||0))/2);
        quotes.push({...q,finalPrice:offer.next,emailOff:(withoutMember-units(offer.next))/k});
      }else quotes.push(q);
    }
    if(priceSet&&Array.isArray(quotes[0]?.rows)){
      const amounts=priceSet(quotes,!set&&parts.length>1,api.setup.rates[api.currency()][2],kind);
      if(!amounts)return;
      if(!set&&parts.length>1){
        // Keep the first price intact and allocate any minor-unit difference
        // from Shopify's whole-cart rounding across the extra figures.
        let diff=amounts.total-quotes.reduce((s,q)=>s+units(q.finalPrice),0);
        for(let i=quotes.length-1;i>0&&diff;i--){
          const adjust=Math.trunc(diff/i);
          quotes[i].finalPrice=(units(quotes[i].finalPrice)+adjust)/k;
          diff-=adjust;
        }
      }
      return {title,parts,...amounts,quotes,n};
    }
    const sum=key=>quotes.reduce((s,q)=>s+units(q?.[key]??0),0);
    const regular=sum("regular"),total=sum("finalPrice"),basis=total+sum("emailOff");
    if(!Number.isSafeInteger(total)||!Number.isSafeInteger(regular)||!Number.isSafeInteger(basis)||total<=0||total>regular)return;
    return {title,parts,regular,total,basis,quotes,n};
  }
  function fits(entry,all=bag){
    if(!read(entry))return false;
    if(entry.kind!=="offer")return true;
    const p=api.byId.get(entry.id),used=new Map();
    for(const [key,n] of api.existingLines()){
      const [id,code=""]=key.split("~");
      if(id!==entry.id)continue;
      for(const c of code.startsWith("pick.")?code.split(".").slice(1):[code])used.set(c,(used.get(c)||0)+n);
    }
    for(const line of [...all,entry]){
      if(line.kind!=="offer"||line.id!==entry.id)continue;
      for(const key of line.colors)used.set(key,(used.get(key)||0)+line.n);
    }
    return [...used].every(([key,count])=>count<=api.lineLimit(p,key));
  }
  function restore(saved){
    if(!Array.isArray(saved))return;
    for(const entry of saved.slice(0,80)){
      if(!fits(entry))continue;
      const {kind,id,colors,n}=entry;
      bag.push({kind,id:kind==="kit"||kind==="offer"?id:undefined,colors:[...colors],n});
    }
  }
  // These hooks are optional, synchronous and observation-only. Only a
  // single public option or a pack type/size can reach the opt-in counter.
  function publicChoice(line){
    if(line.kind==="kit")return "new-kit-"+line.id+"~"+(line.colors.length===1?line.colors[0]:line.colors.length);
    if(line.kind==="offer")return line.colors.length===1?line.id+(line.colors[0]?"~"+line.colors[0]:""):
      "new-offer-"+line.id.slice(4)+"~"+line.colors.length;
    return "new-set-"+line.kind;
  }
  function notice(event,type,line){
    if(!event?.isTrusted||!api.shopSignal)return;
    try{
      api.shopSignal(type,publicChoice(line));
      if(type==="open"||type==="add"||type==="raise")api.openingStats?.(type==="open"?"detail":"added");
    }catch{}
  }
  function put(line,dialog,event){
    if(!fits(line))return false;
    const old=bag.find(e=>e.kind===line.kind&&e.id===line.id&&e.colors.join("/")===line.colors.join("/")&&e.n<9);
    if(old)old.n++;
    else if(bag.length<80)bag.push({...line,colors:[...line.colors]});
    else return false;
    notice(event,old?"raise":"add",line);
    if(dialog?.open&&dialog!==api.dialog)dialog.close();
    api.reviewBag();
    return true;
  }
  function discounted(gross,rates,member){
    const basis=gross-rates.reduce((s,p)=>s+Math.floor(gross*p/100),0);
    return {basis,total:basis-(member?Math.floor(gross*5/100):0)};
  }
  // A Shopify account can already be signed in on the checkout domain even
  // when this tab is a guest. Show both outcomes without assuming eligibility.
  function memberHintForSet(item){
    if(item.member||!Number.isSafeInteger(item.gross)||!item.rates||!api.setup.shopifyPromoSynced||api.setup.memberRule!=="repeat-v1")return "";
    const off=Math.floor(item.gross*5/100);
    return off?'<span class="member-hint">'+tr("Member","Miembro","Membro")+' <b>'+price(item.total-off)+'</b></span>':"";
  }
  function memberOption(payload,gross,applied){
    const off=Math.floor(gross*5/100);
    if(applied||!off||!payload.lines.length||!api.setup.shopifyPromoSynced||api.setup.memberRule!=="repeat-v1")return "";
    return '<div class="member-quote">'+
      line(tr("With membership (−5%)","Con membresía (−5%)"),"−"+price(off),"positive")+
      line(tr("Member total","Total de miembro")+" · "+api.currency(),price(payload.total-off),"member-total")+
      '<small>'+tr("If Shopify recognizes your membership at checkout.","Si Shopify reconoce tu membresía al pagar.")+'</small></div>';
  }
  function line(name,value,css=""){
    return `<div class="row bill ${css}"><span>${name}</span><strong>${value}</strong></div>`;
  }
  function combine(bill){
    if(!bag.length){
      const extra=memberOption(bill.payload,bill.payload.regularSub,bill.payload.subtotal<bill.shippingBasis);
      return extra?{...bill,totals:bill.totals+extra}:bill;
    }
    const [fee,threshold]=api.setup.rates[api.currency()],k=scale();
    const payload={...bill.payload,lines:[...bill.payload.lines]};
    let shippingBasis=bill.shippingBasis,gross=payload.regularSub,rows=null,member=false,setsOff=0,extrasOff=0;
    const lineTotals=[];
    for(const [i,entry] of bag.entries()){
      const item=read(entry);
      if(!item)continue;
      payload.lines.push(["@"+i,item.parts.length*item.n]);
      payload.subtotal+=item.total*item.n;
      payload.regularSub+=item.regular*item.n;
      shippingBasis+=item.basis*item.n;
      if(item.rates){
        rows=item.quotes[0].rows;
        member=item.member;
        // Allocate only the order's rounding remainder, keeping displayed
        // figure prices and the checkout subtotal in agreement to the cent.
        const before=discounted(gross,item.rates,member).total;
        gross+=item.gross*item.n;
        lineTotals[i]=discounted(gross,item.rates,member).total-before;
        setsOff+=(item.unit-item.gross)*item.n;
        extrasOff+=(item.regular-item.unit)*item.n;
      }
    }
    if(rows){
      const order=discounted(gross,rows.map(r=>r.pct),member);
      shippingBasis=order.basis;
      payload.subtotal=order.total;
    }
    payload.shipping=shippingBasis>=Math.round(threshold*k)?0:Math.round(fee*k);
    payload.total=payload.subtotal+payload.shipping;
    const saving=(label,amount)=>amount>0?line(label,"−"+price(amount),"positive"):"";
    const discountRows=rows?
      saving(tr("Bundle discount","Descuento de paquete"),setsOff)+
      saving(tr("Figures 2 & 3 (−50%)","2.ª y 3.ª figura (−50%)"),extrasOff)+
      (setsOff||extrasOff?line(tr("After bundle offers","Tras ofertas de paquetes"),price(gross),"adjusted"):"")+
      rows.map(({ev,pct})=>saving(escape(ev?.name?.[api.lang()]||tr("Sale","Oferta"))+" (−"+pct+"%)",Math.floor(gross*pct/100))).join("")+
      saving(tr("Member discount (−5%)","Descuento de miembro (−5%)"),shippingBasis-payload.subtotal):
      saving(tr("You save","Tu ahorro"),payload.regularSub-payload.subtotal);
    const totals='<div class="totals mix-totals">'+(payload.regularSub>payload.subtotal?
      line(tr("Regular subtotal","Subtotal regular"),price(payload.regularSub))+discountRows:"")+
      line("Subtotal",price(payload.subtotal))+line(tr("Shipping","Envío"),payload.shipping?price(payload.shipping):tr("Free","Gratis"),"shipping-bill")+
      line((rows&&!member&&api.setup.memberRule==="repeat-v1"?tr("Guest total","Total sin membresía","Total sem desconto de membro"):"Total")+" · "+api.currency(),price(payload.total),"grand")+"</div>"+
      (rows?memberOption(payload,gross,member):"");
    return {...bill,combo:true,payload,shippingBasis,totals,gross,lineTotals};
  }
  function row(i,allocated){
    const entry=bag[i],item=read(entry);
    if(!item)return "";
    const {parts,n,title,total}=item,withNames=Object.hasOwn(sets,entry.kind)&&sets[entry.kind].models.includes("clone");
    const lineTotal=allocated??(item.rates?discounted(item.gross*n,item.rates,item.member).total:total*n);
    const labels=parts.map(({color,model})=>(withNames?short(model)+" ":"")+color.label).filter(Boolean);
    const step=(value,label,text,off=false)=>`<button type="button" data-mix-line="${i}" data-step="${value}" aria-label="${label} · ${escape(title)}" ${off?"disabled":""}>${text}</button>`;
    return `<div class="item mix-line"><div class="thumb"><img src="${escape(parts[0].color.image)}" alt=""></div><div><strong>${escape(title)}</strong><div class="variant">${entry.id==="stand"?tr("1 stand","1 soporte"):figures(parts.length)}${labels.length?" · "+escape(labels.join(" / ")):""}</div>
      <div class="qty">${step(-1,tr("Remove one","Quitar uno"),"−")}${n}${step(1,tr("Add one","Agregar uno"),"+",n>=9||!fits({...entry,n:1}))}</div>
      ${step(0,tr("Remove","Quitar"),tr("Remove","Quitar"))}</div><b>${price(lineTotal)}</b></div>`;
  }
  function events(e){
    const button=e.target.closest("[data-mix-line]");
    if(!button)return;
    const i=Number(button.dataset.mixLine),step=Number(button.dataset.step),entry=bag[i];
    if(!entry||![1,0,-1].includes(step))return;
    e.stopPropagation();
    if(step===1&&(entry.n>=9||!fits({...entry,n:1})))return;
    const remove=!step||(entry.n+=step)===0;
    if(remove)bag.splice(i,1);
    notice(e,remove?"delete":step>0?"raise":"lower",entry);
    if(button.closest("dialog"))api.reviewBag();else api.refreshBag();
  }
  if(typeof document!=="undefined")document.addEventListener("click",events,true);
  let busy=false;
  const snapshot=bill=>JSON.stringify({lines:bill.payload.lines.filter(([id])=>!id.startsWith("@")),
    selected:bag.map(({kind,id,colors,n})=>({kind,id,colors,n})),gross:bill.gross,basis:bill.shippingBasis,lang:api.lang(),currency:api.currency()});
  function checkout(bill){
    if(!bill?.combo||!bag.length)return "";
    return '<button type="button" class="cta wide shop-checkout" data-mix-checkout data-checkout>'+
      tr("Checkout with Shopify","Pagar con Shopify")+' <span aria-hidden="true">→</span></button><p role="status" aria-live="polite" class="cart-fine mix-wait" hidden></p>';
  }
  async function handoff(event){
    const button=event.target.closest?.("[data-mix-checkout]");
    if(!button)return;
    event.preventDefault();
    if(busy)return;
    const status=button.nextElementSibling;
    const announce=text=>{if(status){status.hidden=false;status.textContent=text}};
    const resultSignal=reason=>{if(event.isTrusted)try{api.shopSignal?.("handoff",reason)}catch{}};
    busy=true;button.disabled=true;
    announce(tr("Checking your bag…","Verificando tu bolsa…"));
    let timer;
    try{
      const bill=api.currentBill(),request=snapshot(bill);
      if(event.isTrusted&&api.shopSignal)try{
        const keys=bill.payload.lines.filter(([id])=>!id.startsWith("@")).map(([id])=>id);
        api.shopSignal("configured",[...keys,...bag.map(publicChoice)]);
      }catch{}
      const controller=new AbortController();
      timer=setTimeout(()=>controller.abort(),22000);
      const path=api.setup.publicStore?"/api/selected-bag":location.pathname.replace(/\/$/,"")+"/try/selected-bag";
      const response=await fetch(path,{
        method:"POST",mode:"same-origin",referrerPolicy:"origin",credentials:"omit",redirect:"error",headers:{"Content-Type":"application/json"},
        body:request,signal:controller.signal
      });
      const data=await response.json();
      const unchanged=()=>button.isConnected&&button.getClientRects().length&&bag.length&&snapshot(api.currentBill())===request;
      const send=async(query,variables)=>{
        if(!unchanged())throw Error("changed");
        const r=await fetch(api.setup.accountBase+"/api/2026-10/graphql.json",{
          method:"POST",mode:"cors",referrerPolicy:"no-referrer",credentials:"omit",redirect:"error",
          headers:{"Content-Type":"application/json","Accept":"application/json"},
          body:JSON.stringify({query,variables}),signal:controller.signal
        });
        if(!r.ok)throw Error("storefront");
        const packet=await r.json();
        if(!packet.data||packet.errors?.length)throw Error("catalog");
        return packet.data;
      };
      const result=response.ok&&data.plan?await adapter.createSelection(data.plan,send,api.setup.accountBase):data;
      if(!unchanged()){
        resultSignal("changed");
        announce(tr("Your bag changed. Please check it again.","Tu bolsa cambió. Revísala de nuevo."));return;
      }
      if(response.ok&&result.url){
        const url=new URL(result.url);
        if(url.origin!==api.setup.accountBase||url.username||url.password||!/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:cart\/c|checkouts)\//i.test(url.pathname))throw Error("checkout");
        announce(tr("Opening Shopify…","Abriendo Shopify…"));
        resultSignal("ready");
        location.assign(url.href);return;
      }
      if(["quantity","selection","availability","component-limit"].includes(result.issue))resultSignal("stock");
      else if(result.issue==="price")resultSignal("price");
      else if(result.issue==="stock-check")resultSignal("network");
      if(result.issue==="component-limit"){
        const item=bag[result.row]&&read(bag[result.row]),part=item?.parts[result.slot];
        const name=part?short(part.model)+" · "+part.color.label:item?.title||tr("This item","Este artículo");
        announce(name+tr(" — not enough for the whole bag. Reduce the quantity or choose another color.",
          " — no hay suficientes unidades para toda la bolsa. Reduce la cantidad o elige otro color."));
      }else if(result.issue==="stock-check")announce(tr("We couldn’t verify availability. Your bag is saved. Try again shortly.",
        "No pudimos confirmar la disponibilidad. Guardamos tu bolsa. Inténtalo de nuevo en un momento."));
      else if(result.issue==="price")announce(tr("The price changed. Refresh to review your bag.","Cambió el precio. Actualiza la página para revisar tu bolsa."));
      else if(result.issue==="quantity")announce(tr("Try a smaller quantity.","Prueba con una cantidad menor."));
      else if(["selection","availability"].includes(result.issue))announce(tr("One selection is unavailable. Check the colors or quantities in your bag.","Una selección no está disponible. Revisa los colores o las cantidades en tu bolsa."));
      else throw Error("checkout");
    }catch(error){
      resultSignal(error?.message==="changed"?"changed":"network");
      announce(tr("Shopify couldn't open. Your bag is saved. Try again.","No se pudo abrir Shopify. Tu bolsa está guardada. Intenta de nuevo."));
    }finally{clearTimeout(timer);busy=false;button.disabled=false}
  }
  if(typeof document!=="undefined")document.addEventListener("click",handoff,true);
  const btn=(attr,value,pressed,html,label="")=>`<button type="button" data-mix-${attr}="${escape(String(value))}" aria-pressed="${pressed}" ${label?`aria-label="${escape(label)}"`:""}>${html}</button>`;
  const group=(label,css,html)=>`<div role="group" aria-label="${label}" class="${css}">${html}</div>`;
  const action=(item,available=true)=>`<button type="button" class="cta mix-buy" data-mix-add ${available?"":"disabled"}><span>${available?tr("Add to bag","Agregar a la bolsa")+" · "+item.parts.length:tr("Change color or quantity","Cambia color o cantidad")}</span><strong>${price(item.total)}${available?memberHintForSet(item):""}</strong></button>`;
  function slots(item,active){
    return group(tr("Pick a figure to edit","Elige una figura para editar"),"mix-slots mix-n"+item.parts.length,item.parts.map(({model,color},i)=>
      btn("slot",i,active===i,`<picture class="arrival-image"><img src="${escape(color.image)}" alt=""></picture><span>${i+1}</span>${color.label?`<i data-finish="${escape(color.key)}"></i>`:""}`,
        tr("Figure ","Figura ")+(i+1)+" · "+short(model)+" "+color.label)).join(""));
  }
  function palette(item,active){
    const {model:m,color}=item.parts[active];
    const title=tr("Figure ","Figura ")+(active+1);
    const current=`<div class="mix-now" aria-live="polite"><b>${title}</b><span>${escape(short(m))}${color.label?" · "+escape(color.label):""}</span></div>`;
    if(m.colors.length<2)return current;
    return current+group(tr("Color for ","Color para ")+title,"mix-colors",m.colors.map(c=>{
      const n=item.parts.filter(o=>o.model.slug===m.slug&&o.color.key===c.key).length;
      const content=["red","black","white","blue","gray","green","yellow","purple","clear","redblk","whtred","whtblu"].includes(c.key)?
        `<i data-finish="${c.key}"></i>`:`<img src="${escape(c.image)}" alt="">`;
      return btn("color",c.key,c.key===color.key,content+(n?`<em>${n}</em>`:""),c.label+(n?" × "+n:""));
    }).join(""));
  }
  function cards(){
    return Object.keys(sets).flatMap(kind=>{
      const line=preset(kind),item=read(line);
      if(!item)return [];
      const [fee,threshold]=api.setup.rates[api.currency()];
      const ship=item.basis>=Math.round(threshold*scale())?tr("Free shipping","Envío gratis"):tr("Shipping +","Envío +")+api.money(fee);
      const b=document.createElement("button");
      b.type="button";b.className="bundle-option mix-set";b.dataset.mixSet=kind;b.setAttribute("aria-haspopup","dialog");
      b.innerHTML=`<span class="bundle-visual"><span class="mix-cover mix-grid${line.colors.length}">${item.parts.map(s=>`<img width="160" height="160" src="${s.color.image}" alt="" loading="lazy" decoding="async">`).join("")}</span>
        <span aria-hidden="true">×${line.colors.length}</span></span>
        <span class="bundle-info"><small>${figures(line.colors.length)}</small><strong>${item.title}</strong><span>${sets[kind].desc()}</span></span>
        <span class="bundle-bill"><span class="bundle-price">${price(item.total)}${item.total<item.regular?`<s>${price(item.regular)}</s>`:""}</span>${memberHintForSet(item)}<span>${ship}</span></span>
        <b>${tr("Choose colors","Elegir colores")} <span aria-hidden="true">→</span></b>`;
      b.onclick=e=>{e.stopPropagation();open(kind,e)};
      return [b];
    });
  }
  let dialog;
  function open(kind,event){
    if(!Object.hasOwn(sets,kind))return;
    const line=preset(kind);
    let active=0;
    if(!dialog){
      dialog=document.createElement("dialog");
      dialog.className="mix-picker";dialog.setAttribute("aria-labelledby","mix-title");
      document.body.append(dialog);
      const close=()=>{if(dialog.open)dialog.close()};
      document.addEventListener("m13:page",close);
      window.addEventListener("popstate",close);
    }
    function draw(focus){
      const item=read(line),y=dialog.scrollTop;
      if(!item)return;
      dialog.innerHTML=`<div class="mix-head"><h2 id="mix-title">${item.title}</h2><button type="button" data-mix-close aria-label="${tr("Close","Cerrar")}" autofocus>×</button></div>
        <div class="mix-body"><div class="mix-count"><b>${sets[kind].desc()}</b><span>×${item.parts.length}</span></div>
        ${slots(item,active)}${palette(item,active)}
        <div class="mix-hint">${tr("Tap a figure to change its color.","Toca una figura para cambiar su color.")}</div></div>
        <div class="mix-footer">${action(item)}</div>`;
      if(focus){dialog.querySelector(focus)?.focus({preventScroll:true});dialog.scrollTop=y}
    }
    dialog.onclick=e=>{
      e.stopPropagation();
      const b=e.target.closest("button");
      if(!b){if(e.target===dialog)dialog.close();return}
      const a=b.dataset;
      if("mixClose" in a)dialog.close();
      else if("mixAdd" in a)put(line,dialog,e);
      else if(a.mixSlot!==undefined){active=Number(a.mixSlot);draw('[data-mix-slot="'+active+'"]')}
      else if(a.mixColor){line.colors[active]=a.mixColor;notice(e,"select",line);draw('[data-mix-color="'+a.mixColor+'"]')}
    };
    draw();dialog.showModal();dialog.scrollTop=0;
    notice(event,"open",line);
  }
  function choose(panel,p,code,slug){
    const kit=!!slug,first=kit?family(slug):model(p);
    const key=first.colors.some(c=>c.key===code)?code:first.colors[0]?.key;
    if(key===undefined||panel.querySelector(".mix-offer"))return;
    const anchor=panel.querySelector(kit?".arrival-finish":".sizes:not(.arm-choice)")||panel.querySelector(".set-name,.sorcerer-styles");
    const wrap=panel.querySelector(kit?".arrival-color":".price-wrap");
    const native=panel.querySelector(".actions [data-add]");
    if(!wrap||(!kit&&!native))return;
    const box=document.createElement("section"),stage=document.createElement("div"),buy=document.createElement("div");
    const parts=[key];
    let n=1,active=0;
    const entry=num=>({kind:kit?"kit":"offer",id:slug||p.id,colors:parts.slice(0,num),n:1});
    const get=num=>{
      while(parts.length<num){
        const possible=first.colors.filter(c=>!parts.includes(c.key));
        parts.push(possible[0]?.key??key);
      }
      const candidate=entry(num);
      if(num===1&&!kit){
        const q=api.quoteItem(p,key||undefined),k=scale();
        return {total:Math.round(k*q.finalPrice)};
      }
      return read(candidate);
    };
    if(!get(1))return;
    if(!kit&&!get(2))return;
    box.className="mix-offer";stage.className="mix-edit";buy.className="mix-pay";
    if(anchor){anchor.before(stage);anchor.after(box)}else wrap.before(stage,box);
    if(kit)wrap.after(buy);else native.after(buy);
    const hide=[anchor,panel.querySelector(".arm-choice"),panel.querySelector(".selected-desc"),wrap,
      panel.closest("dialog")?.querySelector(kit?".arrival-detail > .arrival-image":".gallery"),native].filter(Boolean);
    if(kit)panel.querySelector(".mix-unavailable")?.remove();
    const about=kit&&slug==="base"?panel.querySelector("p"):null,originalAbout=about?.textContent;
    const qty=tr("Number of figures","Número de figuras");
    const definitions=Array.from(panel.querySelectorAll(".spec dd"));
    const spec=definitions.map(el=>el.textContent);
    const hasSelection=definitions.length===5;
    const status=kit?null:api.dialog?.querySelector("#sheet-choice");
    const originalStatus=status?.textContent;
    function describe(item){
      const labels=item?.parts.map(v=>v.color.label).filter(Boolean).join(" / ");
      if(status)status.textContent=item?[figures(n),labels].filter(Boolean).join(" · "):originalStatus;
      if(!item){definitions.forEach((d,i)=>d.textContent=spec[i]);return}
      if(hasSelection)definitions[0].textContent=labels||figures(n);
      const slot=hasSelection?1:0;
      if(definitions[slot])definitions[slot].textContent=figures(n)+" · "+item.title;
    }
    function draw(focus){
      const multi=n>1,item=get(n);
      hide.forEach(el=>el.classList.toggle("mix-hidden",multi));
      stage.hidden=!multi;
      describe(multi?item:null);
      if(about)about.textContent=multi?tr("Each kit includes weapons and three pairs of hands. Stands sold separately.","Cada kit incluye armas y tres pares de manos. Los soportes se venden por separado."):originalAbout;
      if(multi)stage.innerHTML=slots(item,active)+palette(item,active);else stage.innerHTML="";
      const options=[1,2,3].map(num=>{
        const opt=get(num);
        if(!opt)return "";
        return btn("units",num,n===num,`<b>${figures(num)}</b><span>${price(opt.total)}</span>`);
      });
      const formula=multi?(item.member?tr("Member price","Precio de miembro"):item.quotes.map(q=>api.money(q.finalPrice)).join(" + ")):"";
      box.innerHTML=`<div class="mix-offer-name"><strong>−50%</strong> ${tr("on figures 2 & 3 after discounts","en la 2.ª y 3.ª figura tras descuentos")}</div>
        ${group(qty,"mix-units",options.join(""))}${multi?`<div class="mix-formula" aria-live="polite"><span>${formula}</span><b>${price(item.total)}</b></div>`:""}`;
      buy.hidden=!kit&&!multi;
      buy.innerHTML=buy.hidden?"":action(item,fits(entry(n)));
      if(focus)(stage.querySelector(focus)||box.querySelector(focus))?.focus({preventScroll:true});
    }
    box.onclick=stage.onclick=buy.onclick=e=>{
      e.stopPropagation();
      const b=e.target.closest("button");
      if(!b||b.disabled)return;
      const a=b.dataset;
      if(a.mixUnits){
        n=Number(a.mixUnits);active=n-1;
        if(n===1&&parts[0]!==key){
          const chosen=Array.from(anchor?.querySelectorAll("button")||[]).find(el=>(el.dataset.size||el.dataset.finish)===parts[0]);
          if(chosen){draw();chosen.click();return}
          parts[0]=key;
        }
        draw('[data-mix-units="'+n+'"]');
        notice(e,"select",entry(n));
        if(n>1){
          const r=stage.getBoundingClientRect(),top=panel.closest("dialog")?.getBoundingClientRect().top||0;
          if(r.top<top+60)stage.scrollIntoView({block:"start",inline:"nearest"});
        }
      }
      else if(a.mixSlot!==undefined){active=Number(a.mixSlot);draw('[data-mix-slot="'+active+'"]')}
      else if(a.mixColor){
        parts[active]=a.mixColor;
        notice(e,"select",entry(n));
        active=(active+1)%n;
        draw('[data-mix-color="'+a.mixColor+'"]');
      }else if("mixAdd" in a){if(!put(entry(n),panel.closest("dialog"),e))draw()}
    };
    draw();
  }
  function mount(p,code,panel){
    if(panel&&p?.id==="new-multicolor"){
      const group=document.createElement("div");group.className="mix-presets";
      for(const [kind,set] of Object.entries(sets)){
        const button=document.createElement("button");
        button.type="button";button.textContent=set.name();button.setAttribute("aria-haspopup","dialog");
        button.onclick=e=>{e.stopPropagation();open(kind,e)};
        group.append(button);
      }
      const current=document.createElement("button");
      current.type="button";current.textContent=p.title[api.lang()];current.setAttribute("aria-pressed","true");
      group.append(current);
      panel.querySelector(".formats")?.after(group);
      return;
    }
    if(!panel||!p||p.formatChoice||code==="rig"||code?.startsWith("pick.")||!["figures","anime"].includes(p.type)||!api.lineLimit(p,code))return;
    choose(panel,p,code);
  }
  function arrival(el,slug,key){
    const panel=el.querySelector(".arrival-info");
    if(!panel||!Object.hasOwn(products,slug))return;
    if(panel.dataset.mixKey===key&&panel.querySelector(".mix-offer,.mix-pay"))return;
    panel.dataset.mixKey=key;
    panel.querySelectorAll(".mix-edit,.mix-offer,.mix-pay").forEach(n=>n.remove());
    if(slug==="stand"){
      const entry={kind:"kit",id:slug,colors:[key],n:1},item=read(entry);
      if(!item)return;
      const pay=document.createElement("div");
      pay.className="mix-pay";
      pay.innerHTML=action(item).replace(" · 1<","<");
      pay.onclick=e=>{if(e.target.closest("button")){e.stopPropagation();put(entry,el.closest("dialog"),e)}};
      panel.querySelector(".mix-unavailable")?.remove();
      panel.append(pay);return;
    }
    choose(panel,find(products[slug]),key,slug);
  }
  function addArrival(id,color,event){
    return put({kind:"kit",id,colors:[color],n:1},null,event);
  }
  function kitAction(e,type,slug,key){
    if(type==="scan"){try{api.shopSignal?.("scan")}catch{}return}
    notice(e,type,{kind:"kit",id:slug,colors:[key]});
  }
  return {cards,mount,arrival,addArrival,collection,kitAction,read,preset,restore,combine,row,checkout,save:()=>bag.slice(),
    count:()=>bag.reduce((s,x)=>s+x.colors.length*x.n,0)};
}

export function adaptSelection(start){
  const anchor='if(filter==="saved")return renderSaved(p,i);';
  const cardName="<small>'+p.tag[l]+'</small><strong>'+p.title[l]+'</strong><span>'+label+'";
  const spec="const data=[contents,tr(spec[2],spec[3]),p===packs&&opt?.description?";
  const pressed='if(a.openChoice){';
  const focus='if(opener)document.querySelector(\'button.card[data-detail="\'+opener+\'"]\')?.focus({preventScroll:true});';
  return replaceOnce(start,[
    ['const ext=extend?.({$,tr,panel,dialog,','const ext=extend?.({$,tr,panel,dialog,reviewBag:()=>review(),refreshBag:()=>bag(),existingLines:()=>[...cart],currentBill:()=>displayBill(),'],
    ['if(state&&Array.isArray(state.lines)){','if(state&&Array.isArray(state.lines)){ext?.planner?.restore(state.configured);'],
    ['JSON.stringify({lines:[...cart],clock,identity,limited:[...pausedLines]})','JSON.stringify({lines:[...cart],clock,identity,limited:[...pausedLines],configured:ext?.planner?.save()})'],
    ['$("#bag").innerHTML=icon','count+=ext?.planner?.count()||0;$("#bag").innerHTML=icon'],
    ['function renderSideCart(){','function displayBill(){const bill=summary();return ext?.planner?.combine(bill)||bill}function renderSideCart(){'],
    ['const bill=summary(),{lines,total,shipping}=bill.payload;', 'const bill=displayBill(),{lines,total,shipping}=bill.payload;'],
    ['const total=bag(),bill=retail?summary():null;', 'const total=bag(),bill=retail?displayBill():null;'],
    ['function bagRow([id,q],held=false,plan=planBag()){','function bagRow([id,q],held=false,plan=planBag(),allocations){if(id.startsWith("@")){const index=Number(id.slice(1));return ext.planner.row(index,allocations?.[index]);}'],
    ['(bill&&lines.length?(ext.bagDebug','(bill&&!bill.combo&&lines.length?(ext.bagDebug'],
    ['function detail(p,reset=true){','function detail(p,reset=true){if(p===packs&&!ext?.isDebug?.())sizes.set(p.id,"9");'],
    ['const sets=p.choices.filter','if(!ext?.isDebug?.())return "";const sets=p.choices.filter'],
    ['if(!custom)return mode+color+buttons(palette,true)+','if(!custom)return (ext?.isDebug?.()?mode:"")+color+buttons(palette,true)+'],
    [`const timer=iso=>{
    const seconds=Math.max(0,Math.floor((Date.parse(iso)-now())/1000));
    const pad=x=>String(Math.floor(x)).padStart(2,"0");
    return Math.floor(seconds/86400)+"d "+pad(seconds%86400/3600)+":"+pad(seconds%3600/60)+":"+pad(seconds%60);
  };`,`const timer=iso=>(${saleTime})(iso,now());`],
    ['const html=dbgBanner||early||promoBanner||simulation;',`const html=dbgBanner||early||promoBanner||simulation;
      const offer=setup.shopifyPromoSynced&&promoBanner&&!dbgBanner?(${saleStrip})(live,tr,timer,now()):"";
      let strip=$("#catalog-sale");
      if(offer){
        if(!strip){
          strip=document.createElement("div");
          strip.id="catalog-sale";
          $("#filters").before(strip);
        }
        strip.innerHTML=offer;
      }else strip?.remove();`],
    // Use the existing option-specific photograph, quote, wish and add logic.
    [anchor,anchor+`
      if(!ext?.isDebug?.()&&p.type==="anime"){
        const familyRows=editions(subset);
        const rows=(${characterRows})(p,lineLimit);
        const distinct=rows?.filter(r=>!familyRows.some(v=>v.id===r.id));
        if(familyRows.some(v=>v.p===p)){
          const here=familyRows[0].p===p;
          const head=familyRows.find(v=>v.id===lastEdition)||familyRows[0];
          const grouped=here?renderSaved({...head,choose:false,groupSize:familyRows.length,
            character:{label:{[l]:head.title+" · "+head.label}}},i):"";
          return grouped+(distinct||[]).map((row,j)=>renderSaved(row,i+j+1)).join("");
        }
        if(rows)return rows.map((row,j)=>renderSaved(row,i+j)).join("");
      }`],
    ["const {p,code,id,choose}=row;",`const {p,code,id,choose,character,groupSize}=row;
      const parts=character?.label[l].split(" · ");
      const edition=groupSize?(groupSize===1?row.label:groupSize+tr(" styles"," estilos"))+" · 14 cm":character?parts.slice(1).join(" · "):"";
      const readable=character?parts[0]:p&&(styleOf(p,code)?.title||p.title[l]);`],
    ["const open='data-detail=\"'+p.id+'\" data-open-choice=\"'+id+'\"';",
     `const open='data-detail="'+p.id+'" '+(character?'data-edition':'data-open-choice')+'="'+id+'"';`],
    ["return '<article data-saved-item=",`return '<article '+(character?'id="'+p.id+'--'+code+'" data-character="'+code+'" ':'')+'data-saved-item=`],
    ['const call=buyable?',`const call=groupSize?'<button type="button" class="cta wide" '+open+' aria-label="'+tr("Choose style","Elige estilo")+' · '+readable+'">'+tr("Choose style","Elige estilo")+'</button>':buyable?`],
    [cardName,`<small>'+(character||styleOf(p,code)?tr("Collector series","Serie coleccionista"):p.tag[l])+'</small><strong>'+readable+'</strong><span>'+(edition||label)+'`],
    ['if(a.slide!==undefined&&selected){','if(a.slide!==undefined&&selected&&dialog.open&&dialog.contains(el)){'],
    ['photoTag(pictures[activeImage],p.title[l],true)',`photoTag(pictures[activeImage],styleOf(p)?styleOf(p).title+" · "+styleOf(p).label:singleEdition(p)?option.label[l]:p.title[l],true)`],
    [pressed,`if(a.styleKey){
        const next=editions(items).find(v=>v.id===a.styleKey);
        if(!next||!dialog.open||!el.closest(".sorcerer-styles")||!selected||!styleOf(selected))return;
        const pos=dialog.scrollTop;
        if(next.code)sizes.set(next.p.id,next.code);
        lastEdition=next.id;activeImage=0;
        detail(next.p,false);list();dialog.scrollTop=pos;
        panel.querySelector('.sorcerer-styles [aria-pressed="true"]')?.focus({preventScroll:true});
        return;
      }
      if(a.edition){
        const row=readSaved(a.edition);
        if(!row?.p||row.p.id!==a.detail||row.choose||row.code&&!choice(row.p,row.code))return;
        const {p,code}=row;
        if(!lineLimit(p,code)){recoverOption(p,code);return}
        opener=row.id;
        if(code)sizes.set(p.id,code);
        detail(p);return;
      }
      if(a.rosterFinish&&a.detail===built?.id&&choice(built,a.rosterFinish)){
        opener=built.id;
        if(!lineLimit(built,a.rosterFinish)){recoverOption(built,a.rosterFinish);return}
        sizes.set(built.id,a.rosterFinish);
      }
      ${pressed}`],
    [focus,`if(opener&&editions(items).some(v=>v.id===opener))document.querySelector('#grid .card[data-edition="'+(lastEdition||opener)+'"], #grid .card[data-open-choice="'+opener+'"]')?.focus({preventScroll:true});
    else if(opener?.includes("~"))document.querySelector('button.card[data-edition="'+opener+'"]')?.focus({preventScroll:true});
    else ${focus}`],
    ["function chooser(p){",`let lastEdition="";
    const editions=pool=>ext?.isDebug?.()?[]:(${sorcererEditions})(pool,lineLimit,tr);
    const styleOf=(p,code=chosen(p))=>p&&(p.id==="new-ref-01"||p.id==="new-ref-02")?
      editions(items).find(row=>row.p===p&&row.code===code):null;
    function stylePicker(active){
      const label=tr("Style","Estilo");
      lastEdition=active.id;
      return '<div class="style-name" aria-live="polite">'+label+' · <strong>'+active.label+'</strong></div>'+
        '<div class="sorcerer-styles" role="group" aria-label="'+label+'">'+editions(items).map(v=>
          '<button type="button" data-style-key="'+v.id+'" aria-label="'+v.label+'" title="'+v.label+'" aria-pressed="'+(v.id===active.id)+'">'+
          '<img alt="" src="'+v.photo+'" decoding="async"></button>').join("")+'</div>';
    }
    function singleEdition(p){
      return p.id==="new-ref-02"&&p.type==="anime"&&p.formatChoice&&!ext?.isDebug?.();
    }
    function chooser(p){
      const currentStyle=styleOf(p);
      if(currentStyle)return stylePicker(currentStyle);
      if(singleEdition(p))return '<p class="set-name">'+choice(p).label[l]+'</p>';`],
    ['const edit=held?',`const lineName=styleOf(p,size)?.title||p.title[l];
    const edit=held?`],
    [`tr("Remove one ","Quitar una unidad de ")+p.title[l]`,`tr("Remove one ","Quitar una unidad de ")+lineName`],
    [`tr("Add one ","Agregar una unidad de ")+p.title[l]`,`tr("Add one ","Agregar una unidad de ")+lineName`],
    [`image(p,true,size)+'</div><div><strong>'+p.title[l]`,`image(p,true,size)+'</div><div><strong>'+lineName`],
    ['+target.title[l]+(description?', '+(styleOf(target,row?.code)?.title||target.title[l])+(description?'],
    ['const prefix=p===packs?',`const style=styleOf(p,code);
      if(style)return style.label;
      const prefix=p===packs?`],
    ['if(canonical&&!setup.publicStore){ext?.mountPackLadder',`if(setup.shopifyPromoSynced&&!ext?.isDebug?.())(${detailClock})(panel,tr,now());
    if(!ext?.isDebug?.())ext?.mountPlanner?.(p,selection,panel.querySelector(".inner.product"));
    if(canonical&&!setup.publicStore){ext?.mountPackLadder`],
    [spec,`const data=[contents,tr(spec[2],spec[3]),singleEdition(p)?tr("One figure in the edition shown.","Una figura en la edición que se muestra."):p===packs&&opt?.description?`],
    ["<h2 id=\"panel-title\">'+p.title[l]+'</h2>'+",`<h2 id="panel-title">'+(styleOf(p)?.title||(singleEdition(p)?option.label[l].split(" · ")[0]:p.title[l]))+'</h2>'+`],
    ["+p.tag[l]+'</small><h2 id=\"panel-title\">'",`+(singleEdition(p)?tr("Collector series","Serie coleccionista"):p.tag[l])+'</small><h2 id="panel-title">'`],
    ["formatSwitch(p)+(custom||built&&",`formatSwitch(p)+(styleOf(p)||singleEdition(p)||custom||built&&`],
    // Changing a displayed color must not remove a whole product from the
    // browseable list. Offer inaccessible finishes for inspection only.
    ["const shown=canonical&&!ext?.isDebug?.()?options.filter(v=>v.limit!==0):options;",
     'const shown=canonical&&!ext?.isDebug?.()&&!swatches?options.filter(v=>v.limit!==0):options;'],
    ["displayedKey:id=>",`rosterOption:(p,code)=>{
        if(!built||p!==built||!choice(p,code)||ext?.isDebug?.())return null;
        const enabled=lineLimit(p,code)>0;
        if(enabled)sizes.set(p.id,code);
        const id=key(p,code);
        const name=enabled?tr("+ Add to bag","+ Agregar a la bolsa"):unavailableLabel(p);
        const full=enabled&&planBag().check(id).full;
        const current=full?limitLink():name;
        const attrs=enabled?'data-add="'+id+'"'+(full?' data-bag-limit':''):'disabled';
        return {enabled,label:chosenText(p,code),heart:wish(p,id),
          tile:(enabled?offerBox(p):'<div class="held-price">'+tr("Choose another color","Elige otro color")+'</div>')+
            '<button type="button" class="cta wide" '+attrs+' aria-label="'+current+' · '+p.title[l]+' · '+chosenText(p,code)+'"><span>'+current+'</span></button>'};
      },displayedKey:id=>`]
  ]);
}

// No gesture tracking or document-wide handlers. The browser owns all
// vertical and multi-touch movement. A direction is locked once per gesture.
export function horizontalStep(dx,dy){
  if(Math.abs(dx)<32||Math.abs(dx)<Math.abs(dy)*1.6)return 0;
  return dx<0?1:-1;
}
export function bindSwipes(target,step,horizontalStep){
  let start=null,suppressUntil=0;
  const ordinary={passive:true};
  target.addEventListener("pointerdown",e=>{
    suppressUntil=0;
    start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
  },ordinary);
  target.addEventListener("pointermove",e=>{
    if(!start||start.id!==e.pointerId)return;
    const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y);
    if(dy>10&&dy>dx)start=null;
  },ordinary);
  target.addEventListener("pointercancel",()=>{start=null},ordinary);
  target.addEventListener("pointerup",e=>{
    const saved=start;start=null;
    if(!saved||e.pointerId!==saved.id)return;
    const n=horizontalStep(e.clientX-saved.x,e.clientY-saved.y);
    if(!n)return;
    suppressUntil=performance.now()+500;
    step(n);
  },ordinary);
  target.addEventListener("click",e=>{
    if(e.detail&&performance.now()<suppressUntil){
      suppressUntil=0;e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
}

// The existing red final still is the pose reference. In linear algebra terms
// only its red-minus-green channel is remapped, so neutral joints, the blade
// and all gray highlights are invariant. No pixel readback or frame downloads.
export function roster(api,parts,bind,axis,staticCards){
  const {tr}=api;
  const {anchor,mount,photo,open,options,sheet,detail,heading,tile,contents,details,glyph,buy,save}=parts;
  const product=api.byId.get(anchor);
  const pigments={
    red:["#eb3347",1,0,0],blue:["#367afd",.03,.36,1.08],
    white:["#f5f5f8",1.06,1.06,1.08],black:["#121318",.105,.117,.16],
    green:["#2dc47b",.06,.84,.27],yellow:["#ffd12f",1.08,.84,.04]
  };
  const finishes=product?.choices.filter(c=>c.photo&&Object.hasOwn(pigments,c.code))||[];
  const index=finishes.findIndex(c=>buy.dataset.add===anchor+"~"+c.code);
  if(!detail||index<0||finishes.length<2||!api.rosterOption)return;
  const set=document.createElement("div");
  set.className="m13-roster";
  set.setAttribute("role","group");
  set.setAttribute("aria-label",tr("Base 13 colors","Colores de Base 13"));
  const defs=document.createElementNS("http://www.w3.org/2000/svg","svg");
  defs.setAttribute("width","0");defs.setAttribute("height","0");defs.setAttribute("aria-hidden","true");
  defs.innerHTML="<defs>"+finishes.map(({code})=>{
    const [,r,g,b]=pigments[code];
    return '<filter id="armor-'+code+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">'+
      '<feColorMatrix type="matrix" values="'+[r,1-r,0,0,0,g,1-g,0,0,0,b,-b,1,0,0,0,0,0,1,0].join(" ")+'"/></filter>';
  }).join("")+"</defs>";
  mount.append(defs);
  let heart=save,chosen=index,transition;
  function walk(n){choose((chosen+n+finishes.length)%finishes.length,n)}
  const buttons=finishes.map((c,i)=>{
    const button=document.createElement("button");
    button.type="button";button.dataset.armor=c.code;
    button.style.setProperty("--pigment",pigments[c.code][0]);
    button.textContent="";
    const off=!api.lineLimit(product,c.code);
    button.toggleAttribute("data-held",off);
    const label=c.label[api.lang()]+(off?" · "+tr("Sold out","Agotado"):"");
    button.setAttribute("aria-label",label);button.title=label;
    button.addEventListener("click",()=>choose(i,Math.sign(i-chosen)));
    set.append(button);return button;
  });
  const number=document.createElement("span");
  number.className="finish-index";number.setAttribute("aria-hidden","true");
  if(!staticCards)mount.append(number);
  if(!staticCards)for(const n of [-1,1]){
    const button=document.createElement("button");
    button.type="button";button.className="roster-step";
    button.dataset.move=String(n);
    button.setAttribute("aria-label",n===1?tr("Next color","Siguiente color"):tr("Previous color","Color anterior"));
    button.innerHTML=glyph(n===1?"next":"prev");
    button.addEventListener("click",()=>walk(n));
    mount.append(button);
  }
  sheet.insertBefore(set,tile);
  detail.setAttribute("aria-live","polite");detail.setAttribute("aria-atomic","true");
  function choose(i,direction){
    if(i===chosen&&direction)return;
    const {code}=finishes[i];
    const item=api.rosterOption(product,code);
    if(!item)return;
    const wasFocused=heart.matches(":focus");
    const height=tile.offsetHeight;
    const text=item.label+(contents?" · "+contents:"");
    chosen=i;
    number.textContent=String(i+1).padStart(2,"0")+" / "+String(buttons.length).padStart(2,"0");
    detail.textContent=text+(item.enabled?"":" · "+tr("Sold out","Agotado"));
    open.setAttribute("aria-label",[details,heading.textContent,text].join(" · "));
    open.dataset.rosterFinish=options.dataset.rosterFinish=code;
    for(const [idx,button] of buttons.entries()){
      button.setAttribute("aria-pressed",String(i===idx));
      button.tabIndex=i===idx?0:-1;
    }
    if(!item.enabled&&height)tile.style.minHeight=Math.ceil(height)+"px";
    else tile.style.removeProperty("min-height");
    if(direction||!item.enabled)tile.innerHTML=item.tile;
    if(!item.enabled){
      const area=tile.querySelector(".held-price");
      const link=document.createElement("button");
      link.type="button";link.className="other-finishes";
      link.textContent=tr("View available colors","Ver colores disponibles");
      link.dataset.detail=anchor;link.dataset.rosterFinish=code;
      area.replaceChildren(link);
    }
    if(!direction&&item.enabled){paint();return;}
    heart.outerHTML=item.heart;
    heart=mount.querySelector("button[data-wish]");
    if(wasFocused)heart.focus({preventScroll:true});
    photo.alt=heading.textContent+" · "+item.label;
    paint();
    transition?.cancel();
    if(!staticCards&&direction&&photo.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      transition=photo.animate([{transform:"translate3d("+direction*7+"%,0,0) scale(.97)",opacity:.77},
        {transform:"translate3d(0,0,0) scale(1)",opacity:1}],{duration:190,easing:"cubic-bezier(.18,.76,.23,1)"});
    }
  }
  function paint(){
    const {code,photo:src}=finishes[chosen];
    if(photo.hasAttribute("data-final")&&globalThis.CSS?.supports?.("filter","url(#armor-blue)")){
      photo.style.filter=code==="red"?"none":"url(#armor-"+code+")";
    }else{
      photo.removeAttribute("data-final");
      mount.querySelector(".art-note")?.remove();
      photo.style.filter="none";
      if(photo.getAttribute("src")!==src)photo.src=src;
    }
  }
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
    e.preventDefault();
    if(e.key==="Home")choose(0,-1);
    else if(e.key==="End")choose(buttons.length-1,1);
    else walk(e.key==="ArrowRight"?1:-1);
    if(set.contains(e.target))buttons[chosen].focus({preventScroll:true});
  }
  photo.addEventListener("error",paint,{once:true});
  photo.draggable=false;
  set.addEventListener("keydown",key);
  open.addEventListener("keydown",key);
  if(!staticCards)bind(open,walk,axis);
  choose(index,0);
}

// Keep category filters navigable as independent real pages. Each row uses
// native horizontal snap and the same keyboard / direction controls as Home.
export function selectionShelves(start,classic=false,cards=true){
  const oldScene='const scene=built&&buy.dataset.add===anchor+"~red"&&photo.getAttribute("src")==="/assets/squad-red.jpg";';
  const portrait='if(scene)run.dataset.portrait="base";';
  const marker="extra.merchandise(currentFilter,browsing,grid,fillShelf);";
  const grouping='const item=api.byId.get(card.id);';
  return replaceOnce(start,[
    ['lastChoice=option?.dataset.openChoice||"";', 'lastChoice=option?.dataset.openChoice||option?.dataset.edition||"";'],
    ['cards.find(b=>b.dataset.openChoice===choice)', 'cards.find(b=>b.dataset.openChoice===choice||b.dataset.edition===choice)'],
    ['const grid=$("#grid");',`const grid=$("#grid");
    // Remote merchant photography can time out. Keep a truthful, labeled
    // image area and let opening details request the original again.
    function unavailableImage(e){
      const img=e.target;
      if(img.tagName!=="IMG"||!img.closest(".card .picture, .gallery #enlarge")||img.closest(".rig-hinge, [data-arrival]"))return;
      const frame=img.closest(".picture");
      if(!frame||frame.querySelector(".missing-portrait")||frame.querySelectorAll("img").length!==1)return;
      const missing=document.createElement("span");
      missing.className="missing-portrait";
      missing.textContent=tr("Image unavailable","Imagen no disponible");
      img.hidden=true;
      frame.append(missing);
      img.addEventListener("load",()=>{missing.remove();img.hidden=false},{once:true});
    }
    grid.addEventListener("error",unavailableImage,true);
    api.panel.addEventListener("error",unavailableImage,true);`],
    ['if(card.id==="new-clone-8"&&',classic?'if(false&&card.id==="new-clone-8"&&':'if(card.id==="new-clone-8"&&'],
    [oldScene,classic?'const scene=false;':'const scene=built&&photo.tagName==="IMG"&&!!api.rosterOption;'],
    [portrait,classic?"":portrait+`
      if(scene)(${roster})(api,{anchor,mount,photo,open,options,sheet,detail,heading,tile,contents,details,glyph,buy,save},${bindSwipes},${horizontalStep},${cards});`],
    ['if(item.type==="packs"||item.id==="new-multicolor")card.dataset.bundle="";',`
      if(item.type==="packs"||item.id==="new-multicolor")card.dataset.bundle="";
      if(currentFilter!=="saved"&&!core.isDebug()&&!(browsing&&card.id===setup.baseId)){
        const campaign=card.querySelector(".tile .ct-table");
        const total=campaign?.querySelector(".ct-total");
        if(total&&!campaign.querySelector(".ct-reg")){
          campaign.replaceChildren(total);
          campaign.classList.add("shelf-discount");
        }
        if(item.type==="anime"&&card.dataset.character){
          const wish=card.querySelector("[data-wish]");
          if(wish)wish.setAttribute("aria-label",(wish.getAttribute("aria-pressed")==="true"?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+label+" · "+card.querySelector(".desc>span").textContent);
        }
      }`],
    ['if(id==="packs"&&cards.some(c=>c.dataset.packOption)){',
     'if(id==="packs"&&enabledFilter("all")?.getAttribute("aria-pressed")==="true"&&cards.some(c=>c.dataset.packOption)){'],
    ['function fillShelf(id,cards){',`function fillShelf(id,cards){
    const existing=id==="gear"&&grid.querySelector("#shelf-gear");
    if(existing){
      existing.prepend(...cards);
      grid.append(existing.closest(".catalog-group"));
      measureShelf(existing);
      return;
    }`],
    ['row.addEventListener("scroll",()=>measureShelf(row),{passive:true});',`
      ${classic||cards?'row.classList.add("shelf-grid");':""}
      row.addEventListener("scroll",()=>measureShelf(row),{passive:true});`],
    ['row.tabIndex=max>1?0:-1;',`row.tabIndex=max>1?0:-1;
    if(max>1)row.setAttribute("aria-roledescription",tr("Carousel","Carrusel"));
    else row.removeAttribute("aria-roledescription");`],
    [grouping,'const item=api.byId.get(card.dataset.savedItem||card.id);'],
    [marker,`const rail=["figures","anime","gear","packs"].includes(currentFilter);
      if(rail){
        grid.classList.add("shelves");
        const total=$("#heading h2 sup");
        if(total)total.textContent=String(cards.length);
        if(cards.length&&currentFilter!=="packs")fillShelf(currentFilter,cards);
      }
      extra.merchandise(currentFilter,browsing||rail,grid,fillShelf);`],
    ['for(const [id,row] of Object.entries(grouped))if(row.length)fillShelf(id,row);',`for(const [id,row] of Object.entries(grouped))if(row.length)fillShelf(id,row);
    const accessories=grid.querySelector('[data-shelf="gear"]');
    if(accessories)grid.append(accessories);
    const visibleTotal=$("#heading h2 sup");
    if(visibleTotal)visibleTotal.textContent=String(grid.querySelectorAll(".shelf-items > *").length);`],
    ['catalogUpdates.takeRecords();\n        }\n      }\n      return;',`catalogUpdates.takeRecords();
        }
      }
      if(currentFilter==="packs"&&!core.isDebug()){
        const sets=Array.from(grid.querySelectorAll(":scope>article,:scope>.bundle-option"));
        if(sets.length)fillShelf("packs",sets);
        catalogUpdates.takeRecords();
      }
      return;`],
    ['row.append(...cards);',`row.append(...cards);
    if(cards.length>1){
      const count=document.createElement("span");
      count.className="shelf-index";
      count.setAttribute("aria-hidden","true");
      section.querySelector(".shelf-controls").prepend(count);
    }
    row.setAttribute("aria-roledescription",tr("Carousel","Carrusel"));`],
    ["if(row.clientWidth)rackPositions.set(row.id,pos);",`if(row.clientWidth)rackPositions.set(row.id,pos);
    const readout=area.querySelector(".shelf-index");
    if(readout&&row.children.length>1&&max>1){
      const pitch=row.children[1].offsetLeft-row.children[0].offsetLeft;
      const at=max-pos<2?row.children.length:Math.round(pos/Math.max(1,pitch))+1;
      const next=String(Math.min(at,row.children.length)).padStart(2,"0")+" / "+String(row.children.length).padStart(2,"0");
      if(readout.textContent!==next)readout.textContent=next;
    }`]
  ]);
}

export const selectionStyle=`
.page-arrivals .arrival-more[data-arrival-buy]{
  display:flex;align-items:center;justify-content:center;gap:4px;min-height:44px;
  background:var(--ga-action,var(--hot));color:white;border:0;border-radius:24px;padding:9px 5px;
  font:700 14px/1.25 Inter,sans-serif;text-align:center
}
.page-arrivals .arrival-more[data-arrival-buy]:disabled{opacity:.65;cursor:progress}
.checkout .member-quote{margin-top:10px;border-top:1px solid var(--border);padding:8px 0 2px}
.checkout .member-quote small{display:block;font:500 11px/1.35 Inter,sans-serif;color:var(--muted);margin:3px 0}
.checkout .member-quote .member-total{font-weight:750}
.checkout :is(.member-quote,.mix-totals) .row{gap:6px;align-items:baseline;font-variant-numeric:tabular-nums}
.checkout :is(.member-quote,.mix-totals) .row strong{white-space:nowrap}
.checkout .mix-totals .adjusted{margin-bottom:4px}
#sticky-cart .side-bottom :is(.member-quote,.mix-totals) .row{margin:3px 0;line-height:1.3}
#sticky-cart .side-bottom .member-quote{padding:5px 0 0;margin:6px 0 0}
@media (min-width:900px) and (max-height:760px){
  #sticky-cart .side-lines{flex:1 0 120px}
  #sticky-cart .side-bottom{flex:0 0 auto}
  #sticky-cart{overflow-y:auto}
}

/* Custom lineup and comparison controls are scoped to the preview. */
html:has(.mix-picker[open]){overflow:hidden}
body[data-page] dialog.mix-picker{width:min(94vw,485px);max-height:92dvh;margin:auto;padding:0;border:1px solid var(--border-hi);border-radius:23px;color:var(--text);background:var(--surface);overscroll-behavior:contain;scroll-padding-block:68px 78px}
.mix-picker::backdrop{background:#060814b8}
.mix-picker button,.mix-edit button{font:650 14px/1.15 Inter,sans-serif;color:inherit;min-width:0;border:0;background:transparent;padding:0}
.mix-picker button:focus-visible,.mix-edit button:focus-visible,.mix-offer button:focus-visible{outline:3px solid #5496ff;outline-offset:2px}
.mix-head,.mix-count,.mix-now{display:flex;align-items:center;justify-content:space-between;gap:6px}
.mix-head{position:sticky;top:0;z-index:2;background:var(--surface);padding:11px 10px 10px 20px;border-bottom:1px solid var(--border)}
.mix-head h2{font:700 23px/1.1 Chakra,Inter,sans-serif;letter-spacing:-.04em;margin:0}
.mix-head button{border-radius:50%;width:42px;height:42px;background:var(--bg);font-size:24px}
.mix-body{padding:12px 18px 0}
.mix-count,.mix-now{font:600 14px/1.3 Inter,sans-serif}
.mix-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:14px auto 15px}
.mix-slots.mix-n2{grid-template-columns:1fr 1fr;max-width:310px}
.mix-slots button{position:relative;overflow:hidden;aspect-ratio:1;border:2px solid transparent;background:var(--bg);border-radius:14px}
.mix-slots button[aria-pressed=true]{border-color:#f02c46;box-shadow:0 0 0 1px #f02c46}
.mix-slots img{display:block;width:100%;height:100%;object-fit:contain}
.mix-slots span,.mix-slots i{position:absolute;display:grid;place-items:center}
.mix-slots span{top:4px;left:4px;color:white;background:#12121fe6;font:750 11px/1.3 Inter,sans-serif;border-radius:6px;width:24px;height:21px}
.mix-slots button[aria-pressed=true] span{background:#c8112a}
.mix-slots i{bottom:6px;right:6px;background:var(--chip);border-radius:50%;width:16px;height:16px;border:2px solid white;box-shadow:0 0 0 1px #0004}
.mix-n6,.mix-n9{max-width:min(100%,36dvh)}
.mix-now{border-top:1px solid var(--border);padding-top:13px;flex-wrap:wrap}
.mix-now b{color:var(--hot)}
.mix-colors{display:flex;margin-inline:-3px}
.mix-colors button{display:grid;place-items:center;min-height:46px;flex:1;max-width:52px}
.mix-colors i{width:27px;height:27px;border-radius:50%;border:1px solid #86889a88;background:var(--chip)}
.mix-colors [aria-pressed=true] i{outline:2px solid var(--text);outline-offset:3px}
.mix-hint{display:block;color:var(--muted);font:500 12px/1.4 Inter,sans-serif;letter-spacing:0;text-transform:none}
.mix-hint{margin:6px 0 3px}
.mix-footer{position:sticky;bottom:0;z-index:1;padding:11px 18px max(15px,env(safe-area-inset-bottom));background:var(--surface)}
.mix-footer button{width:100%;border-radius:12px;min-height:46px;background:#c8152b;color:#fff;font-size:15px}
.mix-footer span{padding-left:6px}
/* Keep the black portrait backgrounds continuous in square frames. */
body[data-page] [data-arrival=base] .arrival-image,
body[data-page] :is(.picture,.arrival-image,.thumb,.strip button):has(img:is([src*="/squad-"],[src*="/real-squad-dark"])),
body[data-page] :is(.mix-cover,.mix-slots,.mix-line) img:is([src*="/squad-"],[src*="/real-squad-dark"]),
body[data-page] #shop-lead .rig-hinge :is(.picture,.card){background-color:#000!important;border-color:#000!important;box-shadow:none}
body[data-page] .mix-hidden,body[data-page] .mix-pay[hidden],body[data-page] .mix-edit[hidden]{display:none!important}
body[data-page=shop] .bundle-option.mix-set .bundle-visual .mix-cover{position:absolute;inset:0;display:grid;width:100%;height:100%;padding:0;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:1px;border-radius:0;background:#050507;align-items:stretch;justify-items:stretch}
body[data-page=shop] .mix-cover>img{min-height:0;min-width:0;object-fit:contain;background:#000}
body[data-page=shop] .bundle-option .mix-cover.mix-grid3 img{object-fit:cover;object-position:50% center}
body[data-page=shop] .bundle-option.mix-set .bundle-visual .mix-grid4{grid-template-columns:1fr 1fr}
body[data-page=shop] .bundle-option.mix-set .bundle-visual .mix-grid7{grid-template-columns:repeat(12,minmax(0,1fr))}
.mix-grid7 img{grid-column:span 3}
.mix-grid7 img:nth-child(-n+3){grid-column:span 4}
body[data-page] .mix-offer{padding:11px 0;margin:3px 0 4px;letter-spacing:0;text-transform:none}
.mix-offer-name{display:flex;gap:8px;align-items:center;margin-bottom:10px;font:650 14px/1.3 Inter,sans-serif}
body[data-page] .mix-offer-name strong{border-radius:6px;color:#fff;background:#c8102d;padding:4px 7px;font:800 14px/1.15 Inter,sans-serif;letter-spacing:0}
body[data-page] .mix-offer .mix-units{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));max-width:none;gap:6px;padding:0;background:none}
body[data-page] .mix-units button{display:grid;justify-items:center;gap:4px;padding:9px 2px;min-height:55px;color:var(--text);background:var(--surface);border-radius:12px;border:1px solid var(--border-hi);font:600 clamp(11px,3.5vw,14px)/1.18 Inter,sans-serif;white-space:nowrap;font-variant-numeric:tabular-nums}
body[data-page] .mix-units button[aria-pressed=true]{border-color:#f43f57;background:color-mix(in srgb,#ee2943 10%,var(--surface));box-shadow:inset 0 0 0 1px #f43f57}
.mix-units span{font-size:.94em}
.mix-formula{display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:space-between;margin:12px 0 0;font:600 13px/1.28 Inter,sans-serif;font-variant-numeric:tabular-nums;color:var(--muted)}
.mix-formula b{font-size:19px;color:var(--text)}
body[data-page] .mix-pay{min-width:0;flex:1;grid-column:1}
body[data-page] :is(.mix-pay,.mix-footer) button.mix-buy{display:flex;align-items:center;justify-content:space-between;width:100%;gap:4px;padding:12px 14px;min-height:49px;border:0;border-radius:13px;color:white;background:#d6122e;font:700 clamp(13px,3.7vw,16px)/1.15 Inter,sans-serif}
body[data-page] .mix-buy strong{font:780 17px/1.15 Inter,sans-serif;color:inherit;white-space:nowrap}
body[data-page] .mix-buy .member-hint{font-size:11px;color:inherit;text-align:right;white-space:normal}
body[data-page] .mix-buy:has(.member-hint){min-height:53px;height:auto;flex-wrap:wrap}
body[data-page] .mix-pay button.mix-buy:disabled{opacity:.62}
.mix-slots.mix-n4{grid-template-columns:repeat(4,minmax(0,1fr))}
.mix-slots.mix-n7{grid-template-columns:repeat(8,minmax(0,1fr))}
.mix-n7 button{grid-column:span 2}
.mix-n7 button:first-child{grid-column:2/span 2}
.mix-n7 button:nth-child(4){grid-column:1/span 2}
body[data-page] .arrival-info :is(.mix-edit,.mix-offer,.mix-pay){width:100%;align-self:stretch;flex:none}
body[data-page] .arrival-info .mix-pay{margin-bottom:10px}
body[data-page] .arrival-detail:has(.mix-edit:not([hidden])) .arrival-info>h2{margin-right:35px}
body[data-page] .arrival-detail:has(.mix-edit:not([hidden])) .arrival-info{width:100%}
body[data-page] .arrival-detail:has(.mix-edit:not([hidden])){grid-template-columns:minmax(0,1fr)}
body[data-page] .arrival-detail:has(.mix-edit:not([hidden])) .mix-edit .mix-slots{max-width:min(44vh,420px)}
body[data-page] .arrival-detail .mix-edit .mix-colors{flex-wrap:wrap}
body[data-page] .mix-grid3 img{object-position:center}
.mix-presets{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0 13px}
.mix-presets button{min-height:39px;background:var(--surface);color:var(--text);border:1px solid var(--border-hi);border-radius:9px;font-size:13px;padding:8px 11px}
.mix-presets [aria-pressed=true]{border-color:#ef344e}
.mix-edit,.mix-offer,.mix-presets{scroll-margin-block:72px 96px}
.mix-edit .mix-slots{max-width:420px}
.mix-edit .mix-slots button,.mix-edit .mix-colors button{font:inherit;border-radius:12px;padding:0;min-width:0;color:inherit}
body[data-page] .mix-slots .arrival-image{width:100%;height:100%;display:block;margin:0}
.mix-colors button{padding:0;position:relative;border:0;background:transparent}
.mix-colors button img{width:34px;height:34px;object-fit:cover;border-radius:50%}
.mix-colors button em{position:absolute;top:0;right:0;display:grid;place-items:center;border-radius:10px;min-width:18px;min-height:18px;color:#fff;background:#c61129;box-shadow:0 0 0 1px var(--surface);font:750 11px/1 Inter,sans-serif}
body[data-page] .mix-slots button[aria-pressed=true]{border-color:#ef344e}
body[data-page] .mix-line .variant{line-height:1.4;white-space:normal;overflow-wrap:anywhere}
body[data-page] .mix-line .thumb img{width:100%;height:100%;object-fit:contain}
body[data-page] .mix-line [data-step="0"]{border:none;background:none;color:var(--muted);text-decoration:underline;min-height:32px;font:600 12px/1.1 Inter,sans-serif;padding:0 5px}
body[data-page] .mix-wait{color:var(--muted);font:600 13px/1.4 Inter,sans-serif}
@media(max-width:510px){
 body[data-page] dialog.mix-picker{width:100%;max-height:95dvh;margin:auto auto 0;border-radius:21px 21px 0 0}
}
@media(max-width:365px){
 .mix-body{padding-inline:12px}
 body[data-page] .mix-units button{font-size:11px}
}
body[data-page=shop] #catalog-sale{display:flex;align-items:center;gap:9px;min-height:48px;padding:9px 14px;margin:12px 0 5px;border:1px solid color-mix(in srgb,#ef4355 29%,transparent);border-radius:12px;background:linear-gradient(108deg,color-mix(in srgb,#e93248 13%,transparent),color-mix(in srgb,#e93248 4%,transparent));font:640 15px/1.15 Inter,system-ui,sans-serif;color:var(--text);letter-spacing:-.015em}
#catalog-sale svg{flex:none;color:var(--red-hi,#ff6978)}
#catalog-sale time{margin-left:auto;color:#ff7885;font:750 clamp(19px,5.3vw,23px)/1.2 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.018em;white-space:nowrap}
html[data-theme=light] :is(#catalog-sale time,#catalog-sale svg),html[data-theme=light] body[data-page] .product .sale-clock{color:#a31b2a}
@media(max-width:380px){body[data-page=shop] #catalog-sale{padding:9px 10px;gap:6px;font-size:13px}#catalog-sale time{font-size:18px}}
@media(max-width:337px){#catalog-sale svg{display:none}}
#shop-lead .lead-offer .tile .ct-table{display:none}
.style-name{font-size:14px;color:var(--muted);margin:14px 0 8px;line-height:1.35}
.style-name strong{color:var(--text)}
.sorcerer-styles{display:flex;gap:7px;margin:0 0 15px;flex-wrap:wrap}
.sorcerer-styles button{padding:2px;border-radius:12px;border:2px solid var(--border-hi,#8886);background:var(--surface-2);width:clamp(44px,calc(20% - 6px),66px);aspect-ratio:1;overflow:hidden}
.sorcerer-styles button[aria-pressed=true]{border-color:var(--red,#ec273b)}
.sorcerer-styles button:focus-visible{outline:2px solid var(--text);outline-offset:2px}
.sorcerer-styles img{display:block;width:100%;height:100%;object-fit:cover;border-radius:7px}
body[data-page] .product .timed-price{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin:12px 0}
body[data-page] .product .timed-price .final-frame{padding:0;background:transparent}
body[data-page] .product .timed-price .price-pair{flex-wrap:wrap;align-items:baseline;gap:5px 12px}
body[data-page] .product .timed-price .final-num{font-size:clamp(26px,7vw,34px);line-height:1.1;letter-spacing:-.035em}
body[data-page] .product .timed-price .price-reference{font-size:15px}
body[data-page] .product .offer-expiry{background:color-mix(in srgb,#f05545 10%,transparent);color:var(--text);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;padding:9px 12px;gap:4px 10px;font-size:14px;font-weight:600;border-radius:10px}
body[data-page] .product .sale-clock{font-variant-numeric:tabular-nums;letter-spacing:.02em;font-size:16px;font-weight:800;white-space:nowrap;color:var(--red-hi,#ff6679)}
body[data-page] .product .ct-row.shared-end{grid-template-columns:minmax(0,1fr) auto}
body[data-page] .product .ct-row.shared-end .ct-pct{grid-column:-2/-1;min-width:58px}

#shop-lead .rig-hinge>svg{position:absolute;pointer-events:none}
#shop-lead .rig-hinge .card[data-roster-finish]{touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
#shop-lead .roster-step{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:54px;border-radius:0 24px 24px 0;border:1px solid #fff2;border-left:none;background:#0e0e1499;padding:0;display:grid;place-items:center;color:#fff;z-index:2}
#shop-lead [data-move="-1"]{left:0}
#shop-lead [data-move="1"]{right:0;border-radius:24px 0 0 24px;border-left:1px solid #fff2;border-right:none}
#shop-lead .roster-step:is(:hover,:focus-visible){background:#24242e;color:#ff6978}
#shop-lead .roster-step svg{width:21px;height:21px}
#shop-lead .finish-index{position:absolute;z-index:2;bottom:12px;left:12px;pointer-events:none;color:#eeeef4;font:600 12px/1.25 Inter,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.04em}
#shop-lead .rig-hinge:has(.take-hidden) :is(.roster-step,.finish-index){visibility:hidden}
#shop-lead .m13-roster{grid-column:1/-1;display:flex;align-items:center;gap:clamp(0px,1vw,8px);margin:10px 0 0;max-width:355px;width:100%;justify-content:space-between}
#shop-lead .m13-roster button{display:grid;position:relative;place-items:center;height:46px;min-width:0;max-width:52px;flex:1;background:transparent;border:0;padding:0;border-radius:16px;color:var(--text)}
#shop-lead .m13-roster button:before{content:"";width:29px;aspect-ratio:1;border-radius:50%;border:1px solid #9797a275;box-shadow:inset 0 1px 3px #ffffff40;background:var(--pigment)}
#shop-lead .m13-roster [aria-pressed=true]:before{outline:2px solid currentColor;outline-offset:3px}
#shop-lead .m13-roster [data-held]:after{content:"";width:29px;height:2px;background:#16161c;box-shadow:0 0 0 1.5px #fff;position:absolute;transform:rotate(-45deg)}
#shop-lead .held-price{padding:18px 0;color:var(--muted);font-size:15px;flex:1;display:grid;place-items:center}
#shop-lead .tile:has(>.held-price){display:flex;flex-direction:column}
#shop-lead .tile>.cta:disabled{opacity:.64;cursor:default}
#shop-lead .m13-roster button:focus-visible,#shop-lead .roster-step:focus-visible{outline:2px solid var(--red-hi);outline-offset:-2px}
#shop-lead .other-finishes{min-height:44px;color:var(--text);background:var(--surface-2);border:1px solid var(--border-hi);border-radius:28px;padding:8px 18px;font-size:14px}
#grid .price-wrap:has(>.shelf-discount){display:flex;flex-flow:row wrap;align-items:center;gap:4px 8px}
#grid .price-wrap .shelf-discount{display:block;order:1;flex:0 0 52px;min-width:52px;text-align:left;border:0;background:transparent;border-radius:6px}
#grid .shelf-discount .ct-total{display:flex;min-height:0;border:0}
#grid .shelf-discount .ct-name{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;padding:0}
#grid .shelf-discount .ct-pct{min-width:52px;width:100%;flex:none;white-space:nowrap;justify-content:center;padding:5px 7px;line-height:1.1;font-size:12px;border-radius:6px}
#grid .tile .price-pair{flex-wrap:wrap}
#grid .price-wrap .final-num{font-size:clamp(19px,5.4vw,25px)}
#grid.shelves .card .desc{padding:12px 13px}
#grid.shelves .card .desc>span{line-height:1.25;font-size:13px}
#grid.shelves .card .desc>strong{font-size:18px;line-height:1.15}
#grid.shelves .shelf-index{font:600 12px/1 Inter,sans-serif;letter-spacing:.025em;font-variant-numeric:tabular-nums;color:var(--muted);align-self:center;white-space:nowrap;margin-right:6px}
#grid.shelves .shelf-heading h2{min-width:0}
#grid .picture>.missing-portrait,#panel .picture>.missing-portrait{display:grid;place-items:center;min-height:100%;width:100%;background:#12141b;color:#bfc3cf;padding:12px;font:600 14px Inter,sans-serif;text-align:center}
#grid .picture:has(.missing-portrait)>img[hidden],#panel .picture:has(.missing-portrait)>img[hidden]{display:none}
body[data-page=shop] #new:has(#grid.shelves):has(#filters [aria-pressed=true]:not([data-filter=all])) #heading{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;margin:0}
#grid.shelves .shelf-heading h2:before{flex-shrink:0}
#grid.shelves [data-shelf=packs]:has(.all-packs) .shelf-index{display:none}
#grid.shelves .shelf-controls{align-items:center}
#grid.shelves .shelf-items{touch-action:pan-x pan-y pinch-zoom}
#grid.shelves .shelf-items img{user-select:none;-webkit-user-drag:none}
#grid.shelves [data-character] .desc strong{font-weight:760}
#grid.shelves [data-character] .desc small{font-size:10px;letter-spacing:.055em}
@media(max-width:740px){
 #shop-lead .rig-run[data-portrait=base]:has(.roster-step){--stage:min(calc((100vw - 34px)*1.25),clamp(248px,calc(100svh - 483px - env(safe-area-inset-bottom)),53svh))}
 #shop-lead .m13-roster{margin:0;gap:0}
 #shop-lead .m13-roster button{height:44px}
 #shop-lead .roster-step{width:44px;height:48px}
 #grid.shelves .shelf-items:not(:has(>:only-child)){grid-auto-columns:min(77vw,316px)}
 #grid.shelves .shelf-heading{gap:6px}
 #grid.shelves .tile .wide{margin-top:6px;min-height:46px}
 #grid.shelves .tile{padding:0 12px 12px}
 #grid.shelves .price-wrap:has(>.shelf-discount){gap:3px 7px}
 #grid.shelves .shelf-discount .ct-pct{padding:4px 6px}
 #grid.shelves .price-reference{font-size:12px}
 #grid.shelves .shelf-heading h2{font-size:clamp(19px,5.2vw,24px)}
 #grid.shelves .shelf-controls{gap:4px}
 #grid.shelves .shelf-index{font-size:11px}
 #grid.shelves .shelf-heading h2:before{margin-right:-3px}
}
@media(max-width:365px){#grid.shelves [data-shelf=shadow] .shelf-index,#grid.shelves [data-shelf=arrivals] .shelf-index{display:none}}
@media(prefers-reduced-motion:reduce){#grid.shelves .shelf-items{scroll-behavior:auto}}
`;
