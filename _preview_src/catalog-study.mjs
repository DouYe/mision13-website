// A staff-only rehearsal. Neither the experiment collector nor an arm token
// is sent to a merchant, an account, payment links, or the live store.
export function designRequest(request){
  if(!request||request.method!=="GET")return null;
  const url=new URL(request.url),q=url.searchParams;
  const one=key=>q.getAll(key).length===1?q.get(key):null;
  const arm=one("design");
  if(url.origin!=="https://preview.mision13.com"||one("qa")!=="1"||!["A","B","split"].includes(arm)||
     ["introQA","surveyQA","debug"].some(key=>q.has(key)))return null;
  const h=request.headers,ua=h.get("user-agent");
  const eligible=!!ua&&!request.cf?.botManagement?.verifiedBot&&!h.has("X-M13-QA")&&h.get("Sec-GPC")!=="1"&&
    !/^(1|yes)$/i.test(h.get("DNT")||"")&&!/bot|spider|crawl|headless|preview|curl|wget|lighthouse|synthetic|monitor|pagespeed/i.test(ua)&&
    !["purpose","sec-purpose","x-purpose"].some(k=>/prefetch|prerender|preview/i.test(h.get(k)||""));
  return {arm,eligible,trial:eligible&&arm!=="split"&&one("trial")==="1"};
}

// This record contains a single visit, not a visit identifier. Times are
// rounded down to minute slots and never extend the initial 30-minute window.
export function layoutVisit(storage,now,draw){
  const key="m13-catalog-lab-1",minute=()=>Math.floor(now()/60000);
  const clear=()=>{try{storage.removeItem(key)}catch{}};
  function read(){
    try{
      const x=JSON.parse(storage.getItem(key)||"null");
      if(Array.isArray(x)&&x.length===4&&["A","B"].includes(x[0])&&
        Number.isSafeInteger(x[1])&&x[1]<=minute()&&minute()-x[1]<30&&
        Number.isInteger(x[2])&&x[2]>=0&&x[2]<=63&&
        Number.isInteger(x[3])&&x[3]>=0&&x[3]<=3)return x;
    }catch{}
    clear();return null;
  }
  function write(row){
    try{storage.setItem(key,JSON.stringify(row));return read()}catch{clear();return null}
  }
  function start(){
    const existing=read();
    if(existing)return existing;
    try{
      const byte=draw();
      if(!Number.isInteger(byte)||byte<0||byte>255)return null;
      return write([byte<128?"A":"B",minute(),0,0]);
    }catch{return null}
  }
  function mark(arm,name){
    const v=read();
    if(!v||v[0]!==arm)return null;
    const bit=typeof name==="string"?{__proto__:null,shop:1,detail:2,add:4,bag:8,checkout:16,engaged:32}[name]:0;
    if(bit&&!(v[2]&bit)){v[2]|=bit;return write(v)}
    if(["fast","mid","slow"].includes(name)){
      const bucket={fast:1,mid:2,slow:3}[name];
      if(v[3]<bucket){v[3]=bucket;return write(v)}
    }
    return v;
  }
  return {read,start,mark,clear};
}

export function layoutLab(api,mode,create){
  const {tr,lang,currency}=api;
  const split=mode.arm==="split";
  const permitted=()=>mode.eligible&&!window.opener&&!navigator.webdriver&&
    !navigator.globalPrivacyControl&&!/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"");
  let visits,observer,expire,attention,ended=false;
  const holder=document.createElement(split?"section":"details");
  holder.id="layout-lab";
  const where=split?document.querySelector("#shop-lead"):document.querySelector("main footer");
  if(!where)return;
  if(split)where.before(holder);else where.append(holder);
  const label=document.createElement(split?"h1":"summary");
  holder.append(label);
  const links=document.createElement("div"),note=document.createElement("p");
  note.setAttribute("role","status");holder.append(links,note);
  const action=document.createElement("button");
  action.type="button";holder.append(action);
  const forget=document.createElement("button");
  forget.type="button";forget.hidden=true;
  if(split)holder.append(forget);
  // No assignment or storage for forced comparisons. A query flag alone can
  // never enable rehearsal counts. A matching local grant must already exist.
  if(split||mode.trial){
    try{
      if(permitted())visits=create(sessionStorage,Date.now,()=>crypto.getRandomValues(new Uint8Array(1))[0]);
    }catch{}
  }
  const path=(arm,trial=false)=>{
    const q=new URLSearchParams({lang:lang(),currency:currency(),qa:"1",design:arm});
    if(trial)q.set("trial","1");
    return location.pathname+"?"+q.toString();
  };
  function active(){
    if(!visits||ended)return null;
    if(!permitted()){visits.clear();ended=true;resetTimers();return null}
    const current=visits.read();
    return current&&(split||current[0]===mode.arm)?current:null;
  }
  function resetTimers(){
    clearTimeout(expire);clearTimeout(attention);observer?.disconnect();
  }
  function stop(){
    ended=true;resetTimers();visits?.clear();
    show();
  }
  function show(){
    const v=active();
    label.textContent=tr("Compare layouts","Comparar diseños")+(split?"":" · "+mode.arm);
    links.replaceChildren();
    for(const [arm,text] of [["A",tr("A · Grid","A · Cuadrícula")],["B",tr("B · Swipe","B · Deslizar")],["split",tr("50/50 test","Prueba 50/50")]]){
      if(arm===mode.arm)continue;
      const link=document.createElement("a");
      link.href=path(arm);link.textContent=text;
      links.append(link);
    }
    action.hidden=!split&&!v;
    if(split){
      note.textContent=!visits?tr("Use the manual links. Private testing is unavailable.","Usa los enlaces manuales. La prueba privada no está disponible."):
        v?tr("Resume the same layout in this tab.","Continúa con el mismo diseño en esta pestaña."):
        tr("Optional. One random layout for up to 30 minutes. Only this tab keeps the layout, load speed range and shop actions. No test results are uploaded. Stop in the footer.",
           "Opcional. Un diseño al azar por hasta 30 minutos. Solo esta pestaña guarda el diseño, el rango de velocidad y las acciones de compra. No se envían resultados. Puedes detener la prueba al pie de la página.");
      action.hidden=!visits||ended;
      forget.hidden=!v;
      forget.textContent=tr("End test and clear","Finalizar y borrar");
      if(ended)note.textContent=tr("Test ended. No study data remains in this tab.","Prueba finalizada. No quedan datos del estudio en esta pestaña.");
      action.textContent=v?tr("Resume","Continuar"):tr("I’m 18+ · Start local test","Soy mayor de edad · Iniciar prueba local");
    }else{
      note.textContent=v?[
        tr("Only in this tab","Solo en esta pestaña"),
        ...[[1,"Shop","Tienda"],[32,"10 s visible","10 s visibles"],[2,"Detail","Detalle"],[4,"Added","Agregado"],[8,"Bag","Bolsa"],[16,"Checkout click","Clic para pagar"]].map(([bit,en,es])=>tr(en,es)+" "+Number(!!(v[2]&bit))),
        "LCP "+["—","≤ 2.5 s","2.5–4 s","> 4 s"][v[3]]
      ].join(" · "):tr("Manual view. No study data sent.","Vista manual. No se envían datos de la prueba.");
      action.textContent=tr("End test and clear","Finalizar y borrar");
    }
  }
  forget.addEventListener("click",e=>{if(e.isTrusted)stop()});
  action.addEventListener("click",e=>{
    if(!e.isTrusted)return;
    if(!split){stop();return}
    if(!permitted()||!visits)return;
    const v=visits.start();
    if(!v){action.hidden=true;note.textContent=tr("Storage unavailable. Use the manual links.","Sin almacenamiento. Usa los enlaces manuales.");return}
    // A user-initiated visit, just like either manual link. No exit hooks.
    location.assign(path(v[0],true));
  });
  function mark(name){
    if(!mode.trial||!active())return;
    visits.mark(mode.arm,name);
    if(holder.open)show();
  }
  function check(){
    const v=active();
    if(!v){resetTimers();show();return}
    clearTimeout(expire);
    expire=setTimeout(check,Math.max(1,(v[1]+30)*60000-Date.now()+10));
    if(mode.trial&&document.body.dataset.page==="shop"&&!document.hidden)mark("shop");
    if(document.hidden){clearTimeout(attention);attention=null}
    else if(mode.trial&&!attention&&!(v[2]&32))attention=setTimeout(()=>{if(!document.hidden)mark("engaged")},10000);
    show();
  }
  holder.addEventListener("toggle",show);
  document.addEventListener("m13:page",check);
  window.addEventListener("pageshow",check);
  window.addEventListener("pagehide",()=>{resetTimers();attention=null});
  document.addEventListener("visibilitychange",check);
  check();
  if(mode.trial&&active()&&typeof PerformanceObserver==="function"){
    try{
      observer=new PerformanceObserver(list=>{
        for(const p of list.getEntries())if(p.startTime>0)mark(p.startTime<=2500?"fast":p.startTime<=4000?"mid":"slow");
      });
      observer.observe({type:"largest-contentful-paint",buffered:true});
    }catch{}
  }
  return mark;
}

export function layoutComparison(view,mode){
  if(!mode||view?.setup?.publicStore||view?.setup?.owner||!view?.setup?.canonical)return view;
  const mark='if(new URLSearchParams(location.search).get("qa")==="1")q.set("qa","1");';
  const source=view.client.replace(mark,()=>mark+'q.set("design",'+JSON.stringify(mode.arm)+');'+(mode.trial?'q.set("trial","1");':""));
  const client=`api=>{
    const core=(${source})(api);
    try{
      const observe=(${layoutLab})(api,${JSON.stringify(mode)},${layoutVisit});
      if(observe)return {...core,layoutMark:observe};
    }catch{}
    return core;
  }`;
  const styles=view.styles+labStyle+(mode.arm!=="B"?classicLead+cardGridStyle:"");
  if(!mode.trial)return {...view,client,styles};
  return {...view,client,styles,adaptCatalog(start){
    return view.adaptCatalog(start)
      .replace('shopEvent("shop_product",p.id)',s=>s+';ext?.layoutMark?.("detail")')
      .replace('shopEvent(a.add?"shop_add":"shop_remove",slug);',s=>s+'if(e.isTrusted&&a.add&&q<=limit)ext?.layoutMark?.("add");')
      .replace('shopEvent("shop_cart");',s=>s+'if(e.isTrusted)ext?.layoutMark?.("bag");')
      .replace('shopEvent("shop_checkout");',s=>s+'if(e.isTrusted&&!e.defaultPrevented)ext?.layoutMark?.("checkout");');
  }};
}

const labStyle=`
#layout-lab{display:block;flex:1 1 100%;margin:20px auto 8px;padding:0 8px;color:var(--muted);text-align:center;font:500 13px/1.48 Inter,system-ui,sans-serif;text-transform:none;letter-spacing:0;max-width:600px}
body:not([data-page=shop]) section#layout-lab{display:none}
section#layout-lab{margin:16px auto;padding:18px;border:1px solid var(--border-hi);border-radius:18px;background:var(--surface)}
#layout-lab h1{font:750 23px/1.1 Chakra,Inter,sans-serif;letter-spacing:-.03em;color:var(--text);margin:0 0 12px}
#layout-lab summary{cursor:pointer;text-decoration:underline;text-underline-offset:4px;min-height:44px;padding:11px 0}
#layout-lab div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}
#layout-lab p{font:inherit;margin:12px 0;max-width:none;color:inherit}
#layout-lab a,#layout-lab button{font:650 14px/1.35 Inter,sans-serif;min-height:44px;color:var(--text);padding:11px 14px;border:1px solid var(--border-hi);border-radius:10px;background:var(--surface-2);cursor:pointer}
#layout-lab button:not([hidden]){display:inline-block;background:#ba1728;color:white;border:0}
#layout-lab button[hidden]{display:none}
#layout-lab :focus-visible{outline:2px solid #649eff;outline-offset:2px}
`;

const classicLead=`
body[data-page=shop] #shop-lead{margin-bottom:18px}
body[data-page=shop] #shop-lead .rig-run{--stage:clamp(240px,35vw,390px)}
body[data-page=shop] #shop-lead .rig-hinge .picture>img{object-fit:contain;aspect-ratio:auto;width:100%;height:100%}
@media(max-width:660px){body[data-page=shop] #shop-lead .rig-run{--stage:clamp(195px,31svh,276px)}}
`;
export const cardGridStyle=`
body[data-page=shop] #grid.shelves .shelf-grid{
  display:grid;grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:14px;
  scroll-snap-type:none;overflow:visible;padding:0
}
#grid.shelves .shelf-grid>:only-child{max-width:340px}
#grid.shelves .shelf-grid .tile .wide{min-height:46px;padding:10px;white-space:normal;line-height:1.25}
#grid.shelves .shelf-grid .card .desc{padding:11px}
#grid.shelves .shelf-grid .arrival-info h2{overflow-wrap:anywhere}
#grid.shelves .shelf-grid .card .picture{aspect-ratio:1;height:auto}
@media(max-width:660px){
 body[data-page=shop] #grid.shelves .shelf-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 10px}
 body[data-page=shop] #grid.shelves .shelf-grid:has(>:only-child){grid-template-columns:minmax(0,1fr)}
 #grid.shelves .shelf-grid .card .desc :is(small,strong,span){line-height:1.2}
 #grid.shelves .shelf-grid .card .desc small{font-size:10px;letter-spacing:.01em}
 #grid.shelves .shelf-grid .card .desc strong{font-size:16px}
 #grid.shelves .shelf-grid .card .desc>span{font-size:12px}
 #grid.shelves .shelf-grid .card .desc,#grid.shelves .shelf-grid .tile{padding:8px}
 #grid.shelves .shelf-grid .tile{padding-top:0}
 #grid.shelves .shelf-grid .tile .wide{font-size:13px;margin-top:8px;padding:7px 5px;text-align:center;justify-content:center}
 #grid.shelves .shelf-grid .wish{top:4px;right:4px}
 #grid.shelves .shelf-grid .tile .price-wrap{display:flex;flex-flow:column;align-items:start;position:relative}
 #grid.shelves .shelf-grid .price-pair{flex-direction:column;align-items:start;gap:5px}
 #grid.shelves .shelf-grid .final-num{font-size:clamp(15px,4.6vw,21px);overflow-wrap:anywhere;white-space:normal}
 #grid.shelves .shelf-grid .price-reference{font-size:11px}
 #grid.shelves .shelf-grid .tile .price-wrap:has(>.shelf-discount){display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px}
 #grid.shelves .shelf-grid .price-wrap:has(>.shelf-discount) :is(.final-frame,.price-pair){display:contents}
 #grid.shelves .shelf-grid .price-wrap:has(>.shelf-discount) .final-num{grid-area:1/1/2/3;line-height:1.2}
 #grid.shelves .shelf-grid .price-wrap:has(>.shelf-discount) .price-reference{grid-area:2/1;white-space:normal;overflow-wrap:anywhere;min-width:0}
 #grid.shelves .shelf-grid .shelf-discount{grid-area:2/2;width:42px;min-width:42px;max-width:42px;overflow:visible}
 #grid.shelves .shelf-grid .shelf-discount .ct-pct{font-size:11px;padding:3px 5px;min-width:40px}
 #grid.shelves .shelf-grid .arrival-info{padding:10px}
 #grid.shelves .shelf-grid .arrival-info h2{font-size:16px}
 #grid.shelves .shelf-grid .arrival-info .arrival-finish{display:none}
 #grid.shelves .shelf-grid .arrival-color{display:flex;flex-direction:column;align-items:flex-start;gap:4px;font-size:12px;min-height:0}
 #grid.shelves .shelf-grid .arrival-color small{font-size:12px;white-space:normal;text-align:left}
 #grid.shelves .shelf-grid .arrival-more{font-size:13px;padding-inline:2px}
 #grid.shelves .shelf-grid .bundle-info,#grid.shelves .shelf-grid .bundle-bill{padding:8px}
 #grid.shelves .shelf-grid .bundle-info strong{font-size:16px}
 #grid.shelves .shelf-grid .bundle-option{overflow-wrap:anywhere}
 #grid.shelves .shelf-grid .bundle-bill{display:flex;flex-flow:column;align-items:flex-start}
 #grid.shelves .shelf-grid .bundle-bill strong{font-size:17px}
 #grid.shelves .shelf-grid .bundle-option b{padding-inline:0}
}
`;
