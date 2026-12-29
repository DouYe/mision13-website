// Serialized into the eligible shop only. The animation already computes
// progress and frame readiness. The counter adds no input or scroll listener.
export function recordOpening(b,add,has,visibleMs){
  let peak=0,returned=false,last=-1,started=null,mid=false;
  return function record(action,p=0,frame=-1,visible=true){
    if(action==="start"){add(b.sessions);return}
    if(action==="reduced"){add(b.reduced);return}
    if(action==="frame"){
      if(!visible&&!has(b.viewed))return;
      if(started===null){
        if(p>.05&&!has(b.viewed)){add(b.lateStart);return}
        started=visibleMs();
        add(b.viewed);
      }
      if(last===p&&frame<=0)return;
      last=p;
      if(p>=.05)add(b.engaged);
      if(p>=.25)add(b.quarter);
      if(p>=.50)add(b.half);
      if(p>=.75)add(b.thirdQuarter);
      if(p>=1)add(b.endTrack|(frame<0?b.fallback:0));
      if(peak>=.25&&peak-p>=.20)add(b.backscroll);
      peak=Math.max(peak,p);
      if(frame>.01&&frame<1){mid=true;add(b.animated)}
      if(frame===1&&mid&&!has(b.assembled)&&!has(b.lateStart)){
        const ms=visibleMs()-started;
        add(b.assembled|(ms<2000?b.finish2:ms<5000?b.finish5:ms<10000?b.finish10:ms<30000?b.finish30:b.finishLater));
      }
      if(has(b.assembled)&&p<=.1)returned=true;
      if(returned&&p>=.25&&frame>0)add(b.replay);
      return;
    }
    if(!has(b.viewed))return;
    if(action==="skip")add(b.shopJump);
    if(action==="shelf")add(b.productVisible|(has(b.assembled)?b.assemblyToShelf:0)|(has(b.shopJump)?b.skippedToShelf:0));
    if(action==="detail")add(b.detail|(has(b.productVisible)?b.shelfDetail:0));
    if(action==="added")add(b.added|(has(b.productVisible)?b.shelfAdd:0)|(has(b.detail)?b.detailAdd:0)|
      (has(b.assembled)?b.completedAdd:0)|(has(b.shopJump)?b.jumpAdd:0));
  };
}

// All high-frequency work is opt-in. Use the shop's own product selection,
// visibility and cart state. Never read a URL, scroll coordinate, field value,
// pointer data, order details or the contents of an account or contact page.
export function shopSignals(api,options,data,queue,active,clock){
  const {stages:s,actions:a,products}=options;
  const codes=new Map(products.map((name,i)=>[name,i+1]));
  function option(raw){
    if(typeof raw!=="string"||raw.length>83)return 0;
    if(raw.startsWith("new-figure-kit~pick.")){
      const colors=raw.split(".").slice(1);
      if(![2,3,6].includes(colors.length)||!colors.every(k=>/^(?:red|blue|white|black|gray)$/.test(k)))return 0;
      raw="new-figure-kit~pick"+colors.length;
    }
    return codes.get(raw)||0;
  }
  function mark(flags){
    if((data.shop&flags)===flags)return;
    data.shop|=flags;
    queue(2400);
  }
  function action(type,key){
    const id=option(key),prev=data.items[id]||0;
    if(!id)return;
    let step=0,flags=0;
    const pack=key.startsWith("new-multicolor~")||key.startsWith("new-figure-kit~pick.");
    switch(type){
      case "in":case "out":
        flags=a.impression|(type==="in"?a.available:a.held);
        step=s.cardSeen|(type==="out"?s.heldView:0);
        break;
      case "open":
        flags=a.opened;
        step=s.inspected|(pack?s.packView:0)|(data.shop&s.cardSeen?s.afterCardDetail:0);
        break;
      case "select": flags=a.chosen;step=s.optionChange|(pack?s.packView:0);break;
      case "save": flags=a.saved;step=s.savedItem;break;
      case "unsave": flags=a.unsaved;step=s.unsavedItem;break;
      case "add":case "raise":
        flags=a.addSku|(type==="raise"?a.increaseSku:0)|(prev&a.impression?a.lookThenAdd:0)|(prev&a.opened?a.detailThenAdd:0);
        step=s.addedItem|(type==="raise"?s.moreUnits:0)|(pack?s.packAdd:0)|
          (data.shop&s.inspected?s.afterDetailAdd:0)|(data.shop&s.cardSeen?s.afterCardAdd:0);
        break;
      case "lower":flags=a.decreaseSku;step=s.fewerUnits;break;
      case "delete":flags=a.removeLine;step=s.deletedLine;break;
      case "checkout":flags=a.atCheckout|(prev&a.addSku?a.addThenCheckout:0);break;
      default:return;
    }
    if(step)mark(step);
    const updated=prev|flags|a.reach;
    if(updated!==prev){data.items[id]=updated;queue(2400)}
  }
  function signal(type,key){
    if(!active()||document.hidden||document.body?.dataset?.page&&document.body.dataset.page!=="shop")return;
    if(type==="bag"){mark(s.openedBag);return}
    if(type==="checkout"){
      mark(s.checkoutStart|(data.shop&s.addedItem?s.afterAddCheckout:0));
      for(const id of key)action("checkout",id);
      queue(0);
      return;
    }
    action(type,key);
  }
  if(!(data.shop&s.opted)){
    const lang=api.lang()==="es"?s.spanish:s.english;
    const currency=api.currency()==="MXN"?s.mxn:api.currency()==="USD"?s.usd:s.otherMarket;
    const width=window.matchMedia?.("(max-width: 740px)").matches?s.phone:
      window.matchMedia?.("(max-width: 1050px)").matches?s.tablet:s.desktop;
    mark(s.opted|lang|currency|width);
  }
  let io,redraw,attach,clockTimer,scanFrame,disposed=false;
  const timers=new Map(),targets=new Map(),on=fn=>(...args)=>{
    try{if(!disposed)fn(...args)}catch{/* The shop always takes precedence. */}
  };
  const updateClock=on(()=>{
    clearTimeout(clockTimer);
    if(document.hidden||!active())return;
    const ms=clock();
    for(const [at,flag] of [[10000,s.atLeast10],[30000,s.atLeast30],[120000,s.atLeast120]]){
      if(ms>=at)mark(flag);
      else{clockTimer=setTimeout(updateClock,Math.ceil(at-ms));break}
    }
  });
  function clear(){
    io?.disconnect();
    targets.clear();
    for(const timer of timers.values())clearTimeout(timer);
    timers.clear();
  }
  function observe(node,key){
    const id=option(key);
    if(!node||!id||data.items[id]&a.impression)return;
    targets.set(node,key);
    io.observe(node);
  }
  const scan=on(()=>{
    scanFrame=0;clear();
    if(!io||!active()||document.hidden||document.querySelector("dialog[open]")||document.body.dataset.page!=="shop")return;
    for(const card of document.querySelectorAll("#shop-lead article,#grid article")){
      if(!card.id&&!card.dataset.savedChoice)continue;
      const key=card.querySelector(".tile [data-add]")?.dataset.add||card.dataset.savedChoice||api.displayedKey?.(card.id);
      observe(card.querySelector("button.card"),key);
    }
    for(const button of document.querySelectorAll("#grid button[data-pack-option]")){
      observe(button.querySelector(".bundle-visual")||button,"new-multicolor~"+button.dataset.packOption);
    }
  });
  const schedule=on(()=>{if(io&&!scanFrame)scanFrame=requestAnimationFrame(scan)});
  if(window.IntersectionObserver&&window.MutationObserver){
    io=new IntersectionObserver(on(entries=>{
      for(const e of entries){
        const el=e.target,key=targets.get(el);
        clearTimeout(timers.get(el));timers.delete(el);
        if(!key||!e.isIntersecting||e.intersectionRatio<.5||document.hidden)continue;
        timers.set(el,setTimeout(on(()=>{
          timers.delete(el);
          if(!active()||targets.get(el)!==key||!el.isConnected||document.hidden||document.querySelector("dialog[open]"))return;
          const r=el.getBoundingClientRect();
          if(!r.width||!r.height||!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))return;
          const [id,choice]=key.split("~");
          const product=api.byId.get(id);
          if(!product)return;
          signal(api.lineLimit(product,choice)>0?"in":"out",key);
          io.unobserve(el);targets.delete(el);
        }),800));
      }
    }),{threshold:[0,.5]});
    redraw=new MutationObserver(schedule);
    attach=on(()=>{
      for(const id of ["grid","shop-lead"]){
        const el=document.getElementById(id);
        if(el)redraw.observe(el,{childList:true});
      }
      schedule();
    });
    attach();
    document.addEventListener("close",schedule,true);
    document.addEventListener("m13:page",attach);
  }
  // The header has a dedicated review action, separate from the floating bag.
  const headerBag=api.$?.("#bag");
  const openHeader=on(e=>{if(e.isTrusted&&!e.defaultPrevented)signal("bag")});
  headerBag?.addEventListener("click",openHeader);
  const visibility=on(()=>{if(document.hidden)clear();else schedule();updateClock()});
  document.addEventListener("visibilitychange",visibility,{passive:true});
  updateClock();
  return {signal:on(signal),schedule,stop(){
    disposed=true;
    clear();clearTimeout(clockTimer);
    if(scanFrame)cancelAnimationFrame(scanFrame);
    headerBag?.removeEventListener("click",openHeader);
    redraw?.disconnect();
    if(attach)document.removeEventListener("m13:page",attach);
    document.removeEventListener("visibilitychange",visibility);
    document.removeEventListener("close",schedule,true);
  }};
}


export function openingOptIn(api,lane,path,b,create,options,connect){
  let shop,handedOff=false;
  const maxItems=options?.products?.length||0;
  const {tr}=api,qa=lane!=="shop",key="m13-intro-v2-"+lane,ttl=1800000;
  const footer=document.querySelector("main footer");
  if(!footer||!crypto.randomUUID||!window.fetch||!window.AbortController)return;
  const optOut=()=>navigator.globalPrivacyControl===true||/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"");
  const excluded=()=>optOut()||navigator.webdriver||document.prerendering||window.top!==window||
    /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed/i.test(navigator.userAgent||"")||
    (!qa&&(sessionStorage.getItem("m13-internal-qa")==="1"||new URLSearchParams(location.search).has("qa")));
  const forget=()=>{try{sessionStorage.removeItem(key)}catch{}};
  try{sessionStorage.removeItem("m13-intro-v1-"+lane)}catch{}
  if(qa)try{sessionStorage.removeItem("m13-intro-v2-shop")}catch{}
  if(excluded()){forget();return}
  // If this browser forbids tab storage, do not show an unusable control.
  sessionStorage.getItem(key);
  const details=document.createElement("details");
  details.id="intro-choice";
  const summary=document.createElement("summary"),note=document.createElement("p"),actions=document.createElement("div");
  const positive=document.createElement("button"),negative=document.createElement("button"),status=document.createElement("p");
  status.setAttribute("role","status");
  positive.type=negative.type="button";
  actions.append(positive,negative);
  details.append(summary,note,actions,status);
  footer.append(details);
  let data=null,expiry=0,timer=0,observer=null,current=null,attempts=0,paused=false,seenAt=performance.now(),spent=0;
  function render(){
    summary.textContent=tr("Shop and animation privacy","Privacidad de la tienda y la animación");
    note.textContent=tr(
      "Optional for adults 18+. Allow anonymous counts of the opening, time ranges, screen category, language, currency, product views and choices, saves, bag changes and checkout clicks. No account, payment, touch or ad tracking. Your tab keeps its key for 30 minutes. Totals cover 30 days. You can stop here anytime and shop without sharing.",
      "Opcional para mayores de 18 años. Comparte conteos anónimos de la animación, intervalos de tiempo, tipo de pantalla, idioma, moneda, vistas y opciones de productos, favoritos, cambios en la bolsa y clics para pagar. Sin datos de cuenta, pago, contacto táctil ni publicidad. Tu pestaña guarda su clave 30 minutos. Los totales cubren 30 días. Puedes dejar de compartir aquí y comprar sin participar."
    );
    positive.textContent=tr("I’m 18+ · Allow and replay","Soy mayor de edad · Permitir y volver a ver");
    positive.hidden=!!data;
    negative.textContent=data?tr("Stop sharing","Dejar de compartir"):tr("No thanks","No, gracias");
    status.textContent=data?tr("Sharing is on for this tab.","Activado en esta pestaña."):tr("Sharing is off.","Desactivado.");
  }
  function stop(){
    data=null;shop?.stop();shop=null;clearTimeout(timer);timer=0;clearTimeout(expiry);current?.abort();current=null;
    observer?.disconnect();observer=null;forget();render();
  }
  const bounded=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<max;
  const validSet=rows=>Array.isArray(rows)&&rows.length===maxItems+1&&rows.every(n=>bounded(n,65536))&&rows[0]===0;
  function read(){
    const x=JSON.parse(sessionStorage.getItem(key)||"null");
    if(!x||x.v!==2||!bounded(x.shop,2**30)||!bounded(x.shopSent,2**30)||(x.shopSent&x.shop)!==x.shopSent||
       !validSet(x.items)||!validSet(x.sentItems)||!x.sentItems.every((n,i)=>(n&x.items[i])===n)||
       !Number.isFinite(x.elapsed)||x.elapsed<0||x.elapsed>ttl||typeof x.local!=="string"||x.local.length!==36||!Number.isSafeInteger(x.since)||
       x.since>Date.now()||Date.now()-x.since>=ttl||!Number.isSafeInteger(x.sent)||!Number.isSafeInteger(x.mask)||
       x.mask<0||x.mask>=2**30||x.sent<0||(x.mask&x.sent)!==x.sent||!Number.isInteger(x.batches)||x.batches<0||x.batches>12)return null;
    if(x.packet){
      const p=x.packet,slot=Math.floor(Date.now()/600000);
      if(!bounded(p.mask,2**30)||!bounded(p.shop,2**30)||typeof p.nonce!=="string"||
         !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p.nonce)||
         !Number.isSafeInteger(p.slot)||p.slot>slot||p.slot<slot-1||
         !Array.isArray(p.items)||p.items.length>5||!p.items.every(r=>Array.isArray(r)&&r.length===2&&
           bounded(r[0]-1,maxItems)&&bounded(r[1]-1,65535)))return null;
    }
    return x;
  }
  function valid(){
    try{return !!data&&!excluded()&&read()?.local===data.local}catch{return false}
  }
  function save(){
    try{data.elapsed=Math.min(ttl,clock());sessionStorage.setItem(key,JSON.stringify(data));return true}catch{stop();return false}
  }
  const dirty=()=>data.packet||data.mask!==data.sent||data.shop!==data.shopSent||data.items.some((n,i)=>n!==data.sentItems[i]);
  // Preserve room for the end of a long shopping visit. Exposures cannot
  // use up the last bag and checkout reports.
  function readyToSend(){
    if(data.batches>=12||!dirty())return false;
    if(data.packet||data.batches<9)return true;
    const changes=data.shop&~data.shopSent;
    const s=options.stages;
    return !!(changes&s.checkoutStart||data.batches<11&&
      changes&(s.addedItem|s.moreUnits|s.fewerUnits|s.deletedLine|s.openedBag));
  }
  function queue(ms){
    if(!ms&&timer){clearTimeout(timer);timer=0}
    if(!timer&&!current&&data&&readyToSend())timer=setTimeout(flush,
      !ms||data.packet||data.batches<4?ms:Math.max(ms,6000));
  }
  function flush(){
    clearTimeout(timer);timer=0;
    if(!data||paused)return;
    if(!valid()){stop();return}
    if(!save()||current||!readyToSend())return;
    if(!data.packet){
      const items=[];
      for(let i=1;i<=maxItems;i++){
        const flags=data.items[i]&~data.sentItems[i];
        if(flags)items.push([i,flags]);
      }
      // When the batch is full, prioritize high-intent actions over exposures.
      if(items.length>5){
        const rank=flags=>flags&options.actions.atCheckout?3:flags>=256?2:flags>=16?1:0;
        items.sort((x,y)=>rank(y[1])-rank(x[1])).splice(5);
      }
      items.sort((x,y)=>x[0]-y[0]);
      data.packet={nonce:crypto.randomUUID(),slot:Math.floor(Date.now()/600000),mask:data.mask&~data.sent,
        shop:data.shop&~data.shopSent,items};
      attempts=0;
    }
    if(!save())return;
    const state=data,{slot,nonce,mask,shop:steps,items}=state.packet;
    const body=JSON.stringify({v:2,cohort:Math.floor(state.since/86400000),slot,nonce,mask,shop:steps,items});
    if(body.length>192){stop();return}
    const abort=current=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),4500);
    // fetch with keepalive can exclude credentials and the referrer, unlike sendBeacon.
    Promise.resolve().then(()=>fetch(path,{method:"POST",credentials:"omit",mode:"same-origin",redirect:"error",
      referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json","X-M13-Opening":"opt-in-v2"},
      keepalive:true,signal:abort.signal,body})).then(res=>{
        if(!res.ok)throw new Error();
        if(data!==state||paused||!valid())return;
        state.shopSent|=steps;
        for(const [id,flags] of items)state.sentItems[id]|=flags;
        state.sent|=mask;state.packet=null;state.batches++;attempts=0;save();
      }).catch(()=>{
        if(data===state&&!paused&&++attempts>=2)stop();
      }).finally(()=>{
        clearTimeout(timeout);
        if(abort===current)current=null;
        if(!paused&&data===state)queue(attempts?4500:1500);
      });
  }
  function onBit(mask){
    if(!data||(data.mask&mask)===mask)return;
    data.mask|=mask;
    queue(2400);
  }
  const has=flag=>!!(data?.mask&flag);
  const clock=()=>spent+(seenAt===null?0:performance.now()-seenAt);
  let record=create(b,onBit,has,clock);
  function observe(){
    if(observer||has(b.productVisible)||!window.IntersectionObserver)return;
    const lead=document.querySelector("#shop-lead button.card");
    if(!lead)return;
    const watching=observer=new IntersectionObserver(entries=>{
      if(observer!==watching)return;
      if(data&&!paused&&!document.hidden&&!api.dialog.open&&Date.now()<data.since+ttl&&entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.2)){
        record("shelf");observer.disconnect();observer=null;
      }
    },{threshold:.2});
    observer.observe(lead);
  }
  function count(action,p,frame,shown){
    if(!data||paused)return;
    try{
      if(document.hidden||Date.now()>=data.since+ttl)return;
      record(action,p,frame,shown);
      if(!handedOff&&(action==="skip"||action==="frame"&&p>=(frame<0 ? .66 : .883))){
        handedOff=true;shop?.schedule();
      }
      // Observe from the real photo hand-off, including customers who stop
      // to open the card before reaching the last pixel of the scroll area.
      if(action==="skip"||action==="frame"&&p>=(frame<0 ? .66 : .883))observe();
      else if(action==="frame"&&observer){observer.disconnect();observer=null}
    }catch{/* Measurement failures must never affect the shop. */}
  }
  function shopping(type,key){
    try{shop?.signal(type,key)}catch{}
  }
  function begin(){
    shop?.stop();shop=null;handedOff=false;
    spent=data.elapsed||0;seenAt=document.hidden?null:performance.now();
    expiry=setTimeout(stop,Math.max(1,data.since+ttl-Date.now()));
    record("start");
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)record("reduced");
    if(connect&&options)try{
      shop=connect(api,options,data,queue,()=>!!data&&!paused&&!optOut()&&Date.now()<data.since+ttl,clock);
    }catch{/* The opt-out remains usable even if exposure tracking is unavailable. */}
    queue(2400);
  }
  positive.addEventListener("click",e=>{
    if(!e.isTrusted||data)return;
    try{
      if(excluded())return;
      const target=new URL(location.pathname,location.origin);
      target.searchParams.set("lang",api.lang());target.searchParams.set("currency",api.currency());
      if(qa){target.searchParams.set("qa","1");target.searchParams.set("introQA","1")}
      const state={v:2,local:crypto.randomUUID(),since:Date.now(),mask:0,sent:0,packet:null,batches:0,
        elapsed:0,shop:0,shopSent:0,items:Array(maxItems+1).fill(0),sentItems:Array(maxItems+1).fill(0)};
      sessionStorage.setItem(key,JSON.stringify(state));
      // A new document resets focus and the opening without reading any earlier actions.
      // The shop consumes #top as a same-document jump. A real reload is
      // necessary even if the locale and the QA flags were already canonical.
      history.replaceState(null,"",target.pathname+target.search);
      history.scrollRestoration="manual";
      window.scrollTo({left:0,top:0,behavior:"instant"});
      location.reload();
    }catch{forget();status.textContent=tr("Storage unavailable. Sharing is off.","Sin acceso al almacenamiento. No se comparten datos.")}
  });
  negative.addEventListener("click",()=>{stop();details.open=false;summary.focus({preventScroll:true})});
  data=read();
  if(!data||window.opener){data=null;forget()}
  if(data)begin();
  render();
  document.addEventListener("visibilitychange",()=>{
    if(!data||paused)return;
    if(document.hidden){spent=clock();seenAt=null;flush()}
    else{if(!valid()){stop();return}seenAt=performance.now()}
  },{passive:true});
  window.addEventListener("pagehide",()=>{flush();paused=true},{passive:true});
  window.addEventListener("pageshow",e=>{
    if(!e.persisted)return;
    paused=false;current=null;clearTimeout(expiry);
    const lastTab=data?.local;
    try{data=excluded()?null:read()}catch{data=null}
    if(!data){stop();return}
    if(data.local!==lastTab){record=create(b,onBit,has,clock);spent=0}
    seenAt=performance.now();begin();render();
  },{passive:true});
  return {count,render,shopping};
}

const style=`
#intro-choice{flex-basis:100%;margin:14px auto;max-width:540px;text-align:center;font:500 13px/1.56 Inter,system-ui,sans-serif;color:inherit;letter-spacing:normal;text-transform:none}
#intro-choice summary{display:list-item;cursor:pointer;min-height:44px;padding:12px 3px;text-decoration:underline;text-underline-offset:4px;font-weight:650}
#intro-choice p{margin:6px 0;color:inherit}
#intro-choice div{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;margin:12px 0}
#intro-choice button{display:inline-block;font:inherit;font-weight:700;color:inherit;background:none;border:1px solid currentColor;min-height:44px;border-radius:9px;padding:9px 14px;cursor:pointer}
#intro-choice button[hidden]{display:none}
#intro-choice :focus-visible{outline:3px solid #59a7ff;outline-offset:2px}
`;
export function instrumentOpening(view,lane,path,bits,options){
  // The uninstrumented markup is the fallback if a reviewed hook changes.
  const hooks=[
    ["const item=card;","api.openingStats?.('skip');"],
    ["if(y>=len*.86)holdLastFrame();","if(y>=len&&!done)api.openingStats?.('frame',1,complete&&!late&&!failed?0:-1,false);"],
    ['screen.classList.toggle("release",motion?p>=.838:p>=.66);',"api.openingStats?.('frame',p,motion?f:-1,art||motion);"]
  ];
  let base=view.client;
  for(const [anchor,hook] of hooks){
    const at=base.indexOf(anchor);
    if(at<0||base.indexOf(anchor,at+anchor.length)>=0)return view;
    base=base.replace(anchor,()=>hook+anchor);
  }
  if(lane!=="shop"){
    const qa='if(new URLSearchParams(location.search).get("qa")==="1")q.set("qa","1");';
    base=base.replace(qa,()=>qa+'if(new URLSearchParams(location.search).get("introQA")==="1")q.set("introQA","1");');
  }
  const client=`api=>{
    let opt;
    try{opt=(${openingOptIn})(api,${JSON.stringify(lane)},${JSON.stringify(path)},${JSON.stringify(bits)},${recordOpening},${JSON.stringify(options)},${shopSignals})}catch{}
    const core=(${base})({...api,openingStats:opt?.count});
    return {...core,openingStats:opt?.count,shopSignal:opt?.shopping,mountHeader(...args){
      core.mountHeader(...args);try{opt?.render()}catch{}
    }};
  }`;
  return {...view,client,styles:view.styles+style,adaptCatalog(start){
    const code=view.adaptCatalog(start);
    // Increment only after the shop has accepted a change. These hooks
    // never replace validation, a button, an event, or a checkout URL.
    return code.replace('shopEvent("shop_product",p.id)',s=>s+';ext?.openingStats?.("detail");ext?.shopSignal?.("open",key(p))')
      .replace('shopEvent(a.add?"shop_add":"shop_remove",slug);',s=>s+'if(a.add&&q<=limit)ext?.openingStats?.("added");if(e.isTrusted&&q<=limit)ext?.shopSignal?.(a.add?(q>1?"raise":"add"):(q>0?"lower":"delete"),id);')
      .replace('shopEvent("shop_checkout");',s=>s+'if(e.isTrusted&&!e.defaultPrevented)ext?.shopSignal?.("checkout",cart.keys());')
      .replace('shopEvent("shop_cart");',s=>s+'if(e.isTrusted)ext?.shopSignal?.("bag");')
      .replace('cart.delete(a.remove);',s=>'if(e.isTrusted&&cart.has(a.remove))ext?.shopSignal?.("delete",a.remove);'+s)
      .replace('const stored=persistWish();',s=>s+'if(e.isTrusted&&row.p)ext?.shopSignal?.(yes?"unsave":"save",row.id);')
      .replace('else saved.add(a.wish);persistWish();',s=>s+'if(e.isTrusted&&byId.has(a.wish))ext?.shopSignal?.(yes?"unsave":"save",a.savedKey||key(byId.get(a.wish)));')
      .replace('sizes.set(selected.id,a.size);',s=>s+'if(e.isTrusted)ext?.shopSignal?.("select",key(selected));')
      .replace('sizes.set(target.id,next);',s=>s+'if(e.isTrusted)ext?.shopSignal?.("select",key(target));')
      .replace('sizes.set(selected.id,"pick."+picks.slice(0,n).join("."));',s=>s+'if(e.isTrusted)ext?.shopSignal?.("select",key(selected));')
      .replace('sizes.set(packs.id,a.packOption);',s=>s+'if(e.isTrusted)ext?.shopSignal?.("select",key(packs));')
      .replace('detail(target);list();dialog.scrollTop=y;',s=>s+'if(e.isTrusted)ext?.shopSignal?.("select",key(target));');
  }};
}
