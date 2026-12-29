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

export function openingOptIn(api,lane,path,b,create){
  const {tr}=api,qa=lane!=="shop",key="m13-intro-v1-"+lane,ttl=1800000;
  const footer=document.querySelector("main footer");
  if(!footer||!crypto.randomUUID||!window.fetch||!window.AbortController)return;
  const optOut=()=>navigator.globalPrivacyControl===true||/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"");
  const excluded=()=>optOut()||navigator.webdriver||document.prerendering||window.top!==window||
    /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed/i.test(navigator.userAgent||"")||
    (!qa&&(sessionStorage.getItem("m13-internal-qa")==="1"||new URLSearchParams(location.search).has("qa")));
  const forget=()=>{try{sessionStorage.removeItem(key)}catch{}};
  if(qa)try{sessionStorage.removeItem("m13-intro-v1-shop")}catch{}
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
    summary.textContent=tr("Opening animation privacy","Privacidad de la animación inicial");
    note.textContent=tr(
      "Optional for adults. Help improve the opening by sharing anonymous counts of scroll milestones, time ranges, skips, product views and adds to bag. A random tab key stays on this device for 30 minutes. Reports cover 30 days. No account links or ad tracking. Stop here at any time.",
      "Opcional para adultos. Ayúdanos a mejorar el inicio con conteos anónimos de avance, rangos de tiempo, saltos, productos vistos y artículos agregados a la bolsa. La clave aleatoria de la pestaña se queda en tu dispositivo 30 minutos. Los informes cubren 30 días. Sin vincular cuentas ni rastrear para publicidad. Puedes detenerlo aquí."
    );
    positive.textContent=tr("Allow and replay","Permitir y volver a ver");
    positive.hidden=!!data;
    negative.textContent=data?tr("Stop sharing","Dejar de compartir"):tr("No thanks","No, gracias");
    status.textContent=data?tr("Sharing is on for this tab.","Activado en esta pestaña."):tr("Sharing is off.","Desactivado.");
  }
  function stop(){
    data=null;clearTimeout(timer);clearTimeout(expiry);current?.abort();current=null;
    observer?.disconnect();observer=null;forget();render();
  }
  function read(){
    const x=JSON.parse(sessionStorage.getItem(key)||"null");
    if(!x||x.v!==1||typeof x.local!=="string"||x.local.length!==36||!Number.isSafeInteger(x.since)||
       x.since>Date.now()||Date.now()-x.since>=ttl||!Number.isSafeInteger(x.sent)||!Number.isSafeInteger(x.mask)||
       x.mask<0||x.mask>=2**30||x.sent<0||(x.mask&x.sent)!==x.sent||!Number.isInteger(x.batches)||x.batches<0||x.batches>8)return null;
    if(x.packet&&(!Number.isSafeInteger(x.packet.mask)||typeof x.packet.nonce!=="string"||!Number.isSafeInteger(x.packet.slot)))return null;
    return x;
  }
  function valid(){
    try{return !!data&&!excluded()&&read()?.local===data.local}catch{return false}
  }
  function save(){
    try{sessionStorage.setItem(key,JSON.stringify(data));return true}catch{stop();return false}
  }
  function queue(ms){
    if(!timer&&!current&&data&&data.batches<8&&data.mask!==data.sent)timer=setTimeout(flush,ms);
  }
  function flush(){
    clearTimeout(timer);timer=0;
    if(!data||paused)return;
    if(!valid()){stop();return}
    if(!save()||current||data.batches>=8||data.mask===data.sent)return;
    if(!data.packet){
      data.packet={nonce:crypto.randomUUID(),slot:Math.floor(Date.now()/600000),mask:data.mask&~data.sent};
      attempts=0;
    }
    if(!save())return;
    const state=data,{slot,nonce,mask}=state.packet;
    const body=JSON.stringify({v:1,cohort:Math.floor(state.since/86400000),slot,nonce,mask});
    const abort=current=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),4500);
    // fetch with keepalive can exclude credentials and the referrer, unlike sendBeacon.
    Promise.resolve().then(()=>fetch(path,{method:"POST",credentials:"omit",mode:"same-origin",redirect:"error",
      referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json","X-M13-Opening":"opt-in-v1"},
      keepalive:true,signal:abort.signal,body})).then(res=>{
        if(!res.ok)throw new Error();
        if(data!==state||paused||!valid())return;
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
    observer=new IntersectionObserver(entries=>{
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
      if(action==="skip"||action==="frame"&&p>=1)observe();
    }catch{/* Measurement failures must never affect the shop. */}
  }
  function begin(){
    expiry=setTimeout(stop,Math.max(1,data.since+ttl-Date.now()));
    record("start");
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)record("reduced");
    if(document.hidden)seenAt=null;
    queue(2400);
  }
  positive.addEventListener("click",e=>{
    if(!e.isTrusted||data)return;
    try{
      if(excluded())return;
      const target=new URL(location.pathname,location.origin);
      target.searchParams.set("lang",api.lang());target.searchParams.set("currency",api.currency());
      if(qa){target.searchParams.set("qa","1");target.searchParams.set("introQA","1")}
      const state={v:1,local:crypto.randomUUID(),since:Date.now(),mask:0,sent:0,packet:null,batches:0};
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
  return {count,render};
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
export function instrumentOpening(view,lane,path,bits){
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
  const client=`api=>{
    let opt;
    try{opt=(${openingOptIn})(api,${JSON.stringify(lane)},${JSON.stringify(path)},${JSON.stringify(bits)},${recordOpening})}catch{}
    const core=(${base})({...api,openingStats:opt?.count});
    return {...core,openingStats:opt?.count,mountHeader(...args){
      core.mountHeader(...args);try{opt?.render()}catch{}
    }};
  }`;
  return {...view,client,styles:view.styles+style,adaptCatalog(start){
    const code=view.adaptCatalog(start);
    return code.replace('shopEvent("shop_product",p.id)',s=>s+';ext?.openingStats?.("detail")')
      .replace('shopEvent(a.add?"shop_add":"shop_remove",slug);',s=>s+'if(a.add&&q<=limit)ext?.openingStats?.("added");');
  }};
}
