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

// Use the shop's own product selection,
// visibility and cart state. Never read a URL, scroll coordinate, field value,
// pointer data, order details or the contents of an account or contact page.
export function shopSignals(api,options,data,queue,active,clock){
  const {stages:s,actions:a,products,flow}=options;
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
    const pack=key.startsWith("new-multicolor~")||key.startsWith("new-figure-kit~pick.")||
      key.startsWith("new-set-")||key.startsWith("new-offer-")||/^new-kit-[a-z]+~[23]$/.test(key);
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
  const inShop=()=>!document.body?.dataset?.page||["shop","arrivals"].includes(document.body.dataset.page);
  function signal(type,key){
    if(!active()||document.hidden||!inShop())return;
    if(type==="scan"){schedule();return}
    if(type==="bag"){mark(s.openedBag);return}
    if(type==="checkout"||type==="configured"){
      mark(s.checkoutStart|(data.shop&s.addedItem?s.afterAddCheckout:0));
      for(const id of key)action("checkout",id);
      if(flow)data.flow|=type==="configured"?flow.configuredStart:flow.standardClick;
      queue(type==="configured"?1500:0);
      return;
    }
    if(type==="handoff"){
      if(!flow||!(data.flow&flow.configuredStart))return;
      if(key==="ready")data.flow|=flow.configuredReady|(data.flow&flow.configuredStop?flow.recovered:0);
      else if(["stock","price","network","changed"].includes(key))
        data.flow|=flow.configuredStop|(key==="stock"?flow.stockStop:key==="price"?flow.priceStop:
          key==="changed"?flow.changedBag:flow.networkStop);
      else return;
      queue(0);
      return;
    }
    action(type,key);
  }
  if(!(data.shop&s.opted)){
    const lang=api.lang()==="pt"?0:api.lang()==="es"?s.spanish:s.english;
    const currency=api.currency()==="MXN"?s.mxn:api.currency()==="USD"?s.usd:s.otherMarket;
    const width=window.matchMedia?.("(max-width: 740px)").matches?s.phone:
      window.matchMedia?.("(max-width: 1050px)").matches?s.tablet:s.desktop;
    mark(options.basic?s.opted:s.opted|lang|currency|width);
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
    if(!io||!active()||document.hidden||document.querySelector("dialog[open]")||!inShop())return;
    for(const card of document.querySelectorAll("#shop-lead article,#grid article")){
      if(!card.id&&!card.dataset.savedChoice)continue;
      const key=card.querySelector(".tile [data-add]")?.dataset.add||card.dataset.savedChoice||api.displayedKey?.(card.id);
      observe(card.querySelector("button.card"),key);
    }
    // Most Legends have their own card without a shop item ID.
    for(const card of document.querySelectorAll("#grid article[data-ls-key]")){
      if(!card.id)observe(card.querySelector("button.card"),"new-legend-"+card.dataset.lsKey);
    }
    for(const card of document.querySelectorAll("article.arrival-tile[data-arrival]")){
      const finish=card.querySelector('.arrival-finish [data-finish][aria-pressed="true"]')?.dataset.finish;
      const photo=card.querySelector("button[data-enlarge] .arrival-image");
      if(finish&&photo&&!photo.hasAttribute("data-waiting"))observe(photo,"new-kit-"+card.dataset.arrival+"~"+finish);
    }
    for(const button of document.querySelectorAll("#grid button[data-mix-set]")){
      observe(button.querySelector(".bundle-visual")||button,"new-set-"+button.dataset.mixSet);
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
          if(key.startsWith("new-kit-")||key.startsWith("new-set-")||key.startsWith("new-legend-")){
            // Public cards reflect purchase eligibility, never a warehouse count.
            if(key.startsWith("new-kit-")){
              const tile=el.closest("article[data-arrival]");
              const c=tile?.querySelector('.arrival-finish [aria-pressed="true"]')?.dataset.finish;
              const image=el.querySelector("img");
              if(el.hasAttribute("data-waiting")||!image?.complete||!image.naturalWidth||
                key!=="new-kit-"+tile.dataset.arrival+"~"+c)return;
            }
            signal("in",key);
          }else{
            const [id,choice]=key.split("~");
            const product=api.byId.get(id);
            if(!product)return;
            signal(api.lineLimit(product,choice)>0?"in":"out",key);
          }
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


// Separate ergonomics sample. Nothing from the shopping session is
// put in these requests. Pick only ONE axis, never a width-height pair.
// Only four primary contacts on catalog buttons, with no movement listeners.
export function buttonRanges(path,active,claim,kind="button-ranges-v1"){
  if(!window.PointerEvent)return;
  const axis=Math.random()<.5?0:1,totals=[0,0,0,0];
  const actions="button[data-detail],button[data-finish],button[data-arrival-buy],button[data-mix-color],button[data-mix-slot],button[data-mix-units],button[data-mix-add],button[data-add],button[data-slide]";
  let remaining=4,delay=0,limit=0,abort=null,closed=false;
  const eligible=()=>!closed&&!document.hidden&&["shop","arrivals"].includes(document.body?.dataset?.page)&&active();
  function stop(){
    closed=true;document.removeEventListener("pointerdown",tap,true);
    clearTimeout(delay);clearTimeout(limit);abort?.abort();totals.fill(0);
  }
  function submit(){
    try{
      if(!eligible()||!claim()){stop();return}
      const body=JSON.stringify([axis,...totals]);
      totals.fill(0);
      abort=new AbortController();
      limit=setTimeout(stop,4000);
      // No retry token or visit key, no timestamp, no item, no URL parameters.
      fetch(path,{method:"POST",credentials:"omit",mode:"same-origin",redirect:"error",
        referrerPolicy:"no-referrer",cache:"no-store",headers:{"Content-Type":"application/json","X-M13-Opening":kind},
        signal:abort.signal,body}).then(stop,stop);
    }catch{stop()}
  }
  function tap(e){
    try{
      if(!remaining||!e.isTrusted||e.pointerType!=="touch"||!e.isPrimary||!eligible())return;
      if(!e.target?.closest?.(actions)||e.target.closest("form,input,select,textarea,[contenteditable],[data-checkout],[disabled],[aria-disabled=true]"))return;
      const n=axis===0?e.width:e.height;
      totals[!Number.isFinite(n)||n<=1?0:n<8?1:n<16?2:3]++;
      if(--remaining===0){
        document.removeEventListener("pointerdown",tap,true);
        delay=setTimeout(submit,1800+Math.floor(Math.random()*3000));
      }
    }catch{stop()}
  }
  document.addEventListener("pointerdown",tap,{capture:true,passive:true});
  return stop;
}


// Anonymous page counts use in-memory bit sets. There is no visitor, session,
// page or delivery identifier. Once a delta is handed off it is never retried.
export function pageCounts(api,lane,path,b,create,options,connect){
  const {tr}=api,qa=lane!=="shop",offKey="m13-stop-counts",maxItems=options.products.length;
  const footer=document.querySelector("main footer");
  if(!footer||!window.fetch||!window.AbortController)return;
  const blocked=()=>navigator.globalPrivacyControl===true||/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"")||
    navigator.webdriver||document.prerendering||window.top!==window||
    /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed|MISI[OÓ]N13-QA|playwright|selenium|python-requests/i.test(navigator.userAgent||"")||
    (!qa&&[...new URLSearchParams(location.search).keys()].some(k=>/^(?:qa|introQA|debug|surveyQA|m13_stats|staff|test|preview|design|owner|measure|experiment|trial)$/i.test(k)));
  if(blocked())return;
  try{if(!qa&&sessionStorage.getItem("m13-internal-qa")==="1")return}catch{return}
  const details=document.createElement("details"),summary=document.createElement("summary"),
    note=document.createElement("p"),toggle=document.createElement("button"),status=document.createElement("p");
  details.id="intro-choice";
  toggle.type="button";status.setAttribute("role","status");
  details.append(summary,note,toggle,status);footer.append(details);
  let stopped=false,temporary=false,paused=false,shelfReached=false,shop,observer,timer=0,expiry=0;
  try{stopped=localStorage.getItem(offKey)==="1"}catch{temporary=true}
  // The only saved value is an optional explicit refusal, identical for everyone.
  function render(){
    summary.textContent=tr("Shop privacy","Privacidad de la tienda");
    note.textContent=options.searchOnly?tr("We save the exact text of searches you submit in daily totals, without a visitor ID.",
        "Guardamos el texto exacto de las búsquedas que envías en totales por día, sin identificar a los visitantes."):
      options.search?tr("We count page views, scrolling, shop actions and the exact text of searches you submit in daily totals, without a visitor ID.",
        "Sumamos las vistas de página, el desplazamiento, las acciones de compra y el texto exacto de las búsquedas que envías por día, sin identificar a los visitantes."):
      tr("We count page views, scrolling and shop actions in daily totals, without a visitor ID.",
      "Sumamos las vistas de página, el desplazamiento y las acciones de compra por día, sin identificar a los visitantes.");
    if(options.touch)note.textContent+=tr(" We also count the approximate touch size on shop buttons, in four broad groups, separately from everything else."," También contamos el tamaño aproximado del toque en los botones de la tienda, en cuatro grupos amplios y por separado de todo lo demás.");
    toggle.textContent=stopped?tr("Resume on next visit","Reanudar en la próxima visita"):tr("Stop anonymous counts","Desactivar conteos anónimos");
    status.textContent=stopped?(temporary?tr("Off on this page.","Desactivados en esta página."):tr("Off in this browser.","Desactivados en este navegador.")):"";
  }
  const sending=new Set(),started=performance.now(),ttl=30*60000;
  let visibleSince=document.hidden?null:started,spent=0,ended=false;
  const inShop=()=>!document.body?.dataset?.page||["shop","arrivals"].includes(document.body.dataset.page);
  function end(cancel){
    ended=true;clearTimeout(timer);clearTimeout(expiry);timer=0;
    observer?.disconnect();observer=null;shop?.stop();shop=null;
    if(cancel)for(const abort of sending)abort.abort();
    document.removeEventListener("visibilitychange",visibility);
    document.removeEventListener("m13:page",onPage);
    document.removeEventListener("visibilitychange",start);
  }
  function reject(){
    stopped=true;end(true);render();
  }
  toggle.addEventListener("click",e=>{
    if(!e.isTrusted)return;
    if(!stopped){
      try{if(!qa)localStorage.setItem(offKey,"1");else temporary=true}catch{temporary=true}
      reject();return;
    }
    try{if(!qa)localStorage.removeItem(offKey)}catch{}
    end(true);toggle.hidden=true;
    status.textContent=tr("Counts resume on the next visit if your browser allows them.","Los conteos se reanudarán en la próxima visita si tu navegador lo permite.");
  });
  render();
  if(stopped)return {render};
  window.addEventListener("storage",e=>{if(!qa&&e.key===offKey&&e.newValue==="1")reject()});
  // Submitted searches share every opt-out above, but not the 30-minute limit.
  function allowed(){
    if(stopped||blocked())return false;
    try{return qa||sessionStorage.getItem("m13-internal-qa")!=="1"&&localStorage.getItem(offKey)!=="1"}catch{return false}
  }
  if(options.searchOnly)return {render,allowed};
  const state={mask:0,shop:0,flow:0,items:Array(maxItems+1).fill(0)};
  let masks=0,steps=0,flow=0,batches=0,leaving=false;
  const sent=Array(maxItems+1).fill(0);
  const clock=()=>spent+(visibleSince===null?0:performance.now()-visibleSince);
  const active=()=>!ended&&!paused&&!stopped&&!blocked()&&performance.now()-started<ttl&&inShop();
  function canSend(){
    if(!active())return false;
    try{if(!qa&&(sessionStorage.getItem("m13-internal-qa")==="1"||localStorage.getItem(offKey)==="1"))return false}catch{return false}
    return true;
  }
  function queue(ms){
    if(ended||stopped||batches>=6||timer&&ms)return;
    clearTimeout(timer);
    timer=setTimeout(flush,ms===0?0:(batches?6500:2600));
  }
  function flush(){
    clearTimeout(timer);timer=0;
    try{
      if(batches>=6||!canSend())return;
      const m=state.mask&~masks,s=state.shop&~steps,f=state.flow&~flow;
      const rows=[];
      if(!options.basic)for(let i=1;i<=maxItems;i++){
        const delta=state.items[i]&~sent[i];
        if(delta)rows.push([i,delta]);
      }
      if(!(m||s||f||rows.length))return;
      // Keep room for the final cart and the checkout handoff. Avoid retry
      // identifiers. An interrupted delivery can only undercount.
      const a=options.stages;
      if(batches>=5&&!f&&!(s&a.checkoutStart))return;
      // Reserve space for a slow configured checkout result unless the
      // person actually leaves the page.
      const h=options.flow;
      if(batches===5&&h&&(f&h.configuredStart)&&!(f&(h.configuredReady|h.configuredStop))&&
        !document.hidden&&!leaving)return;
      if(batches>=4&&!f&&!(s&(a.addedItem|a.checkoutStart|a.openedBag|a.moreUnits|a.deletedLine)))return;
      if(rows.length>8){
        const score=n=>n&options.actions.atCheckout?3:n&options.actions.addSku?2:n>=16?1:0;
        rows.sort((x,y)=>score(y[1])-score(x[1])).splice(8);
        rows.sort((x,y)=>x[0]-y[0]);
      }
      const body=JSON.stringify([m,s,f,rows]);
      if(body.length>160)return;
      masks|=m;steps|=s;flow|=f;batches++;
      for(const [id,delta] of rows)sent[id]|=delta;
      const abort=new AbortController();sending.add(abort);
      const timeout=setTimeout(()=>abort.abort(),5000);
      fetch(path,{method:"POST",credentials:"omit",mode:"same-origin",redirect:"error",referrerPolicy:"no-referrer",
        cache:"no-store",headers:{"Content-Type":"application/json","X-M13-Opening":"page-counts-v1"},
        keepalive:true,signal:abort.signal,body}).catch(()=>{}).finally(()=>{sending.delete(abort);clearTimeout(timeout)});
      if(!options.basic&&state.items.some((x,i)=>x!==sent[i]))queue(6500);
    }catch{/* Counters never block a cart or navigation. */}
  }
  function mark(mask){
    if((state.mask&mask)===mask)return;
    state.mask|=mask;
    queue(2600);
  }
  const has=flag=>!!(state.mask&flag),record=create(b,mark,has,clock);
  function observe(){
    if(observer||has(b.productVisible)||!window.IntersectionObserver)return;
    const lead=document.querySelector("#shop-lead button.card");
    if(!lead)return;
    const watching=observer=new IntersectionObserver(entries=>{
      if(observer===watching&&active()&&!document.hidden&&!api.dialog?.open&&entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.2)){
        record("shelf");observer.disconnect();observer=null;
      }
    },{threshold:.2});
    observer.observe(lead);
  }
  function count(action,p,frame,shown){
    if(ended||paused||stopped||document.hidden||!has(b.sessions)||!inShop())return;
    try{
      record(action,p,frame,shown);
      if(action==="skip"||action==="frame"&&p>=(frame<0 ? .66 : .883)){
        if(!shelfReached){shelfReached=true;shop?.schedule()}
        observe();
      }else if(action==="frame"&&observer){observer.disconnect();observer=null}
    }catch{}
  }
  function shopping(type,key){
    try{
      shop?.signal(type,key);
      if(type==="handoff"||type==="checkout")flush();
    }catch{}
  }
  function onPage(){
    if(!inShop()){
      if(visibleSince!==null){spent=clock();visibleSince=null}
      observer?.disconnect();observer=null;
    }else if(!document.hidden&&visibleSince===null){
      visibleSince=performance.now();shop?.schedule();start();
    }
  }
  function visibility(){
    try{
      if(ended||paused)return;
      if(document.hidden){
        spent=clock();visibleSince=null;flush();
      }else{
        if(blocked()){end(true);return}
        visibleSince=inShop()?performance.now():null;shop?.schedule();
      }
    }catch{}
  }
  function start(){
    if(!active()||document.hidden||visibleSince===null||has(b.sessions))return;
    document.removeEventListener("visibilitychange",start);
    record("start");
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)record("reduced");
    try{shop=connect(api,options,state,queue,active,clock)}catch{}
    state.shop|=options.stages.opted;
    expiry=setTimeout(()=>end(false),ttl);
  }
  document.addEventListener("visibilitychange",visibility,{passive:true});
  document.addEventListener("m13:page",onPage);
  window.addEventListener("pagehide",()=>{leaving=true;flush();paused=true},{passive:true});
  window.addEventListener("pageshow",e=>{
    if(!e.persisted||ended)return;
    paused=false;leaving=false;
    if(!canSend()){end(true);return}
    visibleSince=document.hidden?null:performance.now();shop?.schedule();start();
  },{passive:true});
  start();
  if(!has(b.sessions))document.addEventListener("visibilitychange",start,{passive:true});
  return {count,shopping,render,allowed};
}

// One request for one deliberate submit. It is never retried or awaited, so a
// failure can only undercount and the shelf has already shown its results.
// The text travels in the body only, never in a URL, header or log.
export function searchDemand(path,allowed){
  return (raw,results)=>{
    try{
      if(!allowed())return;
      fetch(path,{method:"POST",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",cache:"no-store",
        keepalive:true,headers:{"Content-Type":"application/json","X-M13-Search":"submit-v1"},
        body:JSON.stringify([raw,results])}).catch(()=>{});
    }catch{}
  };
}

// Compatibility while a previous public Worker is handing off pages.
export function openingOptIn(api,lane,path,b,create,options,connect,measure){
  let shop,stopRanges,shelfReached=false;
  const maxItems=options?.products?.length||0;
  const {tr}=api,qa=lane!=="shop",modern=!!options?.flow,version=modern?3:2;
  const key=(modern?"m13-intro-v3-":"m13-intro-v2-")+lane,ttl=1800000,perBatch=modern?4:5;
  const footer=document.querySelector("main footer");
  if(!footer||!crypto.randomUUID||!window.fetch||!window.AbortController)return;
  const optOut=()=>navigator.globalPrivacyControl===true||/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"");
  const excluded=()=>optOut()||navigator.webdriver||document.prerendering||window.top!==window||
    /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed|MISI[OÓ]N13-QA|playwright|selenium|python-requests/i.test(navigator.userAgent||"")||
    (!qa&&(sessionStorage.getItem("m13-internal-qa")==="1"||[...new URLSearchParams(location.search).keys()].some(k=>/^(?:qa|introQA|debug|surveyQA|m13_stats|staff|test|preview|design|owner)$/i.test(k))));
  const forget=()=>{try{sessionStorage.removeItem(key)}catch{}};
  try{sessionStorage.removeItem("m13-intro-v1-"+lane)}catch{}
  if(modern)try{sessionStorage.removeItem("m13-intro-v2-"+lane)}catch{}
  if(qa)try{sessionStorage.removeItem("m13-intro-v2-shop");sessionStorage.removeItem("m13-intro-v3-shop")}catch{}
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
  // Optional, initially unchecked and separate from regular analytics.
  // Existing sessions never gain permission on an upgrade.
  const ranges=modern&&measure&&window.PointerEvent?document.createElement("label"):null;
  const allowRanges=ranges?document.createElement("input"):null;
  const caption=ranges?document.createElement("span"):null;
  if(ranges){
    allowRanges.type="checkbox";allowRanges.checked=false;allowRanges.autocomplete="off";
    ranges.append(allowRanges,caption);
    details.append(summary,note,ranges,actions,status);
  }else details.append(summary,note,actions,status);
  footer.append(details);
  const sending=new Map();
  let data=null,expiry=0,timer=0,observer=null,attempts=0,paused=false,seenAt=performance.now(),spent=0;
  function render(){
    summary.textContent=tr("Shop and animation privacy","Privacidad de la tienda y la animación");
    note.textContent=tr(
      "Optional for adults 18+. Allow anonymous counts of the opening, time ranges, screen category, language, currency, product views and choices, saves, bag changes, checkout clicks and whether a checkout link was ready or blocked. No account, payment or ad tracking. Your tab keeps its key for 30 minutes. Totals cover 30 days. You can stop here anytime and shop without sharing.",
      "Opcional para mayores de 18 años. Comparte conteos anónimos de la animación, intervalos de tiempo, tipo de pantalla, idioma, moneda, vistas y opciones de productos, favoritos, cambios en la bolsa, clics para pagar y si se pudo generar el enlace de pago. Sin datos de cuenta, pago ni publicidad. Tu pestaña guarda su clave 30 minutos. Los totales cubren 30 días. Puedes dejar de compartir aquí y comprar sin participar."
    );
    if(ranges){
      ranges.hidden=!!data;
      caption.textContent=tr("Also share a separate, anonymous tally of touch width or height ranges on product buttons to improve their size. No coordinates or touch history.",
        "Compartir también un recuento anónimo y separado de rangos de ancho o alto del contacto para ajustar los botones de productos. Sin coordenadas ni historial táctil.");
    }
    positive.textContent=tr("I’m 18+ · Allow and replay","Soy mayor de edad · Permitir y volver a ver");
    positive.hidden=!!data;
    negative.textContent=data?tr("Stop sharing","Dejar de compartir"):tr("No thanks","No, gracias");
    status.textContent=data?(data.ranges===true?tr("Sharing is on, including anonymous button sizing.","Activado, incluido el recuento anónimo para ajustar los botones."):tr("Sharing is on for this tab.","Activado en esta pestaña.")):tr("Sharing is off.","Desactivado.");
  }
  function stop(){
    stopRanges?.();stopRanges=null;if(allowRanges)allowRanges.checked=false;
    data=null;shop?.stop();shop=null;clearTimeout(timer);timer=0;clearTimeout(expiry);for(const c of sending.values())c.abort();sending.clear();
    observer?.disconnect();observer=null;forget();render();
  }
  const bounded=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<max;
  const validSet=rows=>Array.isArray(rows)&&rows.length===maxItems+1&&rows.every(n=>bounded(n,65536))&&rows[0]===0;
  function read(){
    const x=JSON.parse(sessionStorage.getItem(key)||"null");
    if(!x||x.v!==version||modern&&(!bounded(x.flow,512)||!bounded(x.flowSent,512)||(x.flowSent&x.flow)!==x.flowSent)||
       !bounded(x.shop,2**30)||!bounded(x.shopSent,2**30)||(x.shopSent&x.shop)!==x.shopSent||
       !validSet(x.items)||!validSet(x.sentItems)||!x.sentItems.every((n,i)=>(n&x.items[i])===n)||
       !Number.isFinite(x.elapsed)||x.elapsed<0||x.elapsed>ttl||typeof x.local!=="string"||x.local.length!==36||!Number.isSafeInteger(x.since)||
       x.since>Date.now()||Date.now()-x.since>=ttl||!Number.isSafeInteger(x.sent)||!Number.isSafeInteger(x.mask)||
       x.mask<0||x.mask>=2**30||x.sent<0||(x.mask&x.sent)!==x.sent||!Number.isInteger(x.batches)||x.batches<0||x.batches>12)return null;
    const waiting=[x.packet,x.urgent].filter(Boolean);
    if((!modern&&x.urgent)||x.batches+waiting.length>12)return null;
    for(const p of waiting){
      const slot=Math.floor(Date.now()/600000);
      if(!bounded(p.mask,2**30)||!bounded(p.shop,2**30)||typeof p.nonce!=="string"||
         !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p.nonce)||
         !Number.isSafeInteger(p.slot)||p.slot>slot||p.slot<slot-1||
         modern&&!bounded(p.flow,512)||!Array.isArray(p.items)||p.items.length>perBatch||!p.items.every(r=>Array.isArray(r)&&r.length===2&&
           bounded(r[0],maxItems+1)&&r[0]>0&&bounded(r[1],65536)&&r[1]>0))return null;
    }
    return x;
  }
  function valid(){
    try{return !!data&&!excluded()&&read()?.local===data.local}catch{return false}
  }
  function save(){
    try{data.elapsed=Math.min(ttl,clock());sessionStorage.setItem(key,JSON.stringify(data));return true}catch{stop();return false}
  }
  const dirty=()=>data.packet||data.urgent||data.mask!==data.sent||data.flow!==data.flowSent||data.shop!==data.shopSent||data.items.some((n,i)=>n!==data.sentItems[i]);
  // Preserve room for the end of a long shopping visit. Exposures cannot
  // use up the last bag and checkout reports.
  function readyToSend(){
    if(data.batches>=12||!dirty())return false;
    if(data.packet||data.urgent||data.batches<(modern?8:9))return true;
    if(modern){
      const f=options.flow,change=data.flow&~data.flowSent;
      if(change&(f.configuredReady|f.standardClick|f.configuredStop))return true;
      if(data.batches>=11)return false;
      if(change&f.configuredStart)return true;
      if(data.batches>=10)return false;
    }
    const changes=data.shop&~data.shopSent;
    const s=options.stages;
    return !!(changes&s.checkoutStart||data.batches<11&&
      changes&(s.addedItem|s.moreUnits|s.fewerUnits|s.deletedLine|s.openedBag));
  }
  function queue(ms){
    if(!ms&&timer){clearTimeout(timer);timer=0}
    if(!timer&&(!sending.size||!ms)&&data&&readyToSend())timer=setTimeout(flush,
      !ms||data.packet||data.batches<4?ms:Math.max(ms,6000));
  }
  function flush(){
    clearTimeout(timer);timer=0;
    if(!data||paused)return;
    if(!valid()){stop();return}
    if(!save()||!readyToSend())return;
    // A redirect can hide the page before a previous request resolves.
    // Send only new bits on this second lane. Retain both retry tokens in
    // the tab so restoring or reloading cannot count either packet twice.
    const previous=data.packet;
    const f=options?.flow;
    const urgent=f&&previous&&data.batches<11&&
      (data.flow&~(data.flowSent|previous.flow)&(f.configuredReady|f.configuredStop|f.standardClick));
    if(!data.urgent&&(!previous||urgent)){
      const reserved=new Map(previous?.items||[]);
      const items=[];
      for(let i=1;i<=maxItems;i++){
        const flags=data.items[i]&~(data.sentItems[i]|(reserved.get(i)||0));
        if(flags)items.push([i,flags]);
      }
      // When the batch is full, prioritize high-intent actions over exposures.
      if(items.length>perBatch){
        const rank=flags=>flags&options.actions.atCheckout?3:flags>=256?2:flags>=16?1:0;
        items.sort((x,y)=>rank(y[1])-rank(x[1])).splice(perBatch);
      }
      items.sort((x,y)=>x[0]-y[0]);
      data[urgent?"urgent":"packet"]={nonce:crypto.randomUUID(),slot:Math.floor(Date.now()/600000),
        mask:data.mask&~(data.sent|previous?.mask),shop:data.shop&~(data.shopSent|previous?.shop),
        items,...(modern?{flow:data.flow&~(data.flowSent|previous?.flow)}:{})};
      if(!previous)attempts=0;
    }
    if(!save())return;
    if(data.packet)send("packet");
    if(data?.urgent)send("urgent");
  }
  function send(name){
    if(sending.has(name))return;
    const state=data,{slot,nonce,mask,shop:steps,items,flow}=state[name];
    const body=JSON.stringify({v:version,cohort:Math.floor(state.since/86400000),slot,nonce,mask,shop:steps,items,flow});
    if(body.length>192){stop();return}
    const abort=new AbortController();sending.set(name,abort);
    const timeout=setTimeout(()=>abort.abort(),4500);
    // fetch with keepalive can exclude credentials and the referrer, unlike sendBeacon.
    Promise.resolve().then(()=>abort.signal.aborted?null:fetch(path,{method:"POST",credentials:"omit",mode:"same-origin",redirect:"error",
      referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json","X-M13-Opening":modern?"opt-in-v3":"opt-in-v2"},
      keepalive:true,signal:abort.signal,body})).then(res=>{
        if(abort!==sending.get(name))return;
        if(!res?.ok)throw new Error();
        if(data!==state||paused||!valid())return;
        if(modern)state.flowSent|=flow;
        state.shopSent|=steps;
        for(const [id,flags] of items)state.sentItems[id]|=flags;
        state.sent|=mask;state[name]=null;state.batches++;attempts=0;save();
      }).catch(()=>{
        if(data===state&&!paused&&++attempts>=2)stop();
      }).finally(()=>{
        clearTimeout(timeout);
        if(abort===sending.get(name))sending.delete(name);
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
      if(!shelfReached&&(action==="skip"||action==="frame"&&p>=(frame<0 ? .66 : .883))){
        shelfReached=true;shop?.schedule();
      }
      // Observe from the real photo hand-off, including customers who stop
      // to open the card before reaching the last pixel of the scroll area.
      if(action==="skip"||action==="frame"&&p>=(frame<0 ? .66 : .883))observe();
      else if(action==="frame"&&observer){observer.disconnect();observer=null}
    }catch{/* Measurement failures must never affect the shop. */}
  }
  function shopping(type,key){
    try{
      if(type==="configured"||type==="checkout"){stopRanges?.();stopRanges=null}
      shop?.signal(type,key);
    }catch{}
  }
  function begin(){
    shop?.stop();shop=null;shelfReached=false;
    stopRanges?.();stopRanges=null;
    if(ranges&&data.ranges===true&&data.rangesDone!==true)try{
      stopRanges=measure(path,()=>!!data&&!paused&&!optOut()&&Date.now()<data.since+ttl,
        ()=>{
          if(!valid()||data.rangesDone||data.ranges!==true)return false;
          // Save only a collection budget flag. No sizes enter tab storage.
          data.rangesDone=true;return save();
        });
    }catch{}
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
      const state={v:version,...(allowRanges?.checked===true?{ranges:true}:{}),...(modern?{flow:0,flowSent:0}:{}),local:crypto.randomUUID(),since:Date.now(),mask:0,sent:0,packet:null,batches:0,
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
  window.addEventListener("pagehide",()=>{stopRanges?.();stopRanges=null;flush();paused=true},{passive:true});
  window.addEventListener("pageshow",e=>{
    if(!e.persisted)return;
    paused=false;sending.clear();clearTimeout(expiry);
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
#intro-choice button[hidden],#intro-choice label[hidden]{display:none}
#intro-choice label{display:flex;gap:10px;align-items:flex-start;text-align:left;max-width:448px;cursor:pointer;min-height:44px;margin:12px auto;padding:6px}
#intro-choice label input{appearance:auto;accent-color:#d91934;flex:0 0 20px;width:20px;height:20px;margin:0}
#intro-choice :focus-visible{outline:3px solid #59a7ff;outline-offset:2px}
`;
export function instrumentOpening(view,lane,path,bits,options,mode="v1",searchPath="",touch=false){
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
  const init=mode==="v1"?openingOptIn:pageCounts;
  const basic=mode==="page-basic";
  const settings={...options,...(basic?{flow:null,basic:true}:{}),
    ...(searchPath?{search:true,searchOnly:mode==="search-only"}:{}),...(touch?{touch:true}:{})};
  const client=`api=>{
    let opt;
    try{opt=(${init})(api,${JSON.stringify(lane)},${JSON.stringify(path)},${JSON.stringify(bits)},${recordOpening},${JSON.stringify(settings)},${shopSignals})}catch{}${touch?`
    try{if(opt?.allowed)(${buttonRanges})(${JSON.stringify(path)},opt.allowed,()=>true,"button-bins-v2")}catch{}`:""}
    const core=(${base})({...api,openingStats:opt?.count,shopSignal:opt?.shopping${searchPath?
      `,searchDemand:opt?.allowed&&(${searchDemand})(${JSON.stringify(searchPath)},opt.allowed)`:""}});
    return {...core,openingStats:opt?.count,shopSignal:opt?.shopping,mountHeader(...args){
      core.mountHeader(...args);try{opt?.render()}catch{}
    }};
  }`;
  return {...view,client,styles:view.styles+style,adaptCatalog(start){
    const code=view.adaptCatalog(start);
    // Increment only after the shop has accepted a change. These hooks
    // never replace validation, a button, an event, or a checkout URL.
    return code.replace('shopEvent("shop_product",p.id)',s=>s+';ext?.openingStats?.("detail");ext?.shopSignal?.("open",key(p))')
      .replace('shopEvent(a.add?"shop_add":"shop_remove",slug);',s=>s+'if(a.add&&q<=limit)ext?.openingStats?.("added");if(e.isTrusted&&q>=0&&q<=limit)ext?.shopSignal?.(a.add?(q>1?"raise":"add"):(q>0?"lower":"delete"),id);')
      .replace('shopEvent("shop_checkout");',s=>s+'if(e.isTrusted&&!e.defaultPrevented&&!e.target.closest?.("[data-mix-checkout]")&&ext?.shopSignal)try{ext?.shopSignal?.("checkout",summary().payload.lines.map(([id])=>id));}catch{}')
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
