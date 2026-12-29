// Compiled into preview HTML only when the separate measurement binding exists.
// Pure storefront adapter. Inactive sessions never write identifiers or send data.
export function attachPreviewMetrics(view,counts=false) {
  if (!view?.setup?.canonical || view.setup.publicStore || view.setup.owner) return view;
  const client='api=>{const core=('+view.client+')(api);try{('+measureSettings+')(api,core,'+observeStore+','+(counts===true?interactionTotals:'null')+')}catch{}return core}';
  const controls=`.privacy-choice{max-width:42rem;margin:12px auto 0;line-height:1.5;font-size:13px;color:var(--muted);text-align:left}
.privacy-choice summary{display:list-item;text-align:center;color:var(--text);cursor:pointer;min-height:44px;padding:12px 0;font-weight:600}
.privacy-choice>div{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.privacy-choice>div[hidden]{display:none}
.privacy-choice button{flex:1 1 11rem;min-height:44px;padding:9px 14px;background:var(--surface);border:1px solid var(--border-hi);border-radius:12px;color:var(--text);font:inherit;font-weight:600;cursor:pointer}
.privacy-choice button:disabled{opacity:.65;cursor:default}
.privacy-choice :is(summary,button):focus-visible{outline:3px solid var(--hot);outline-offset:3px}`;
  return {...view,client,styles:(view.styles||'')+controls};
}

export function interactionTotals({details,eligible,api,core}){
  // Separate adult choice. Nothing below subscribes to gestures before both
  // choices are on. Numeric counts never enter storage, history or shop_sample.
  const key="m13-touch-v1",base="m13-stats-opt-in-v1";
  const extra=document.createElement("div"),explain=document.createElement("p"),toggle=document.createElement("button");
  toggle.type="button";toggle.setAttribute("aria-pressed","false");
  extra.append(explain,toggle);details.append(extra);
  let detach=null,spent=0,blocked=false;
  const safe=fn=>(...args)=>{try{return fn(...args)}catch{}};
  const baseOn=()=>{
    try{return !blocked&&eligible()&&sessionStorage.getItem(base)==="yes"&&
      !/bot|crawler|spider|headless|lighthouse|preview|slurp|facebookexternalhit|whatsapp|curl\/|wget\//i.test(navigator.userAgent)}
    catch{return false}
  };
  const on=()=>{try{return baseOn()&&sessionStorage.getItem(key)==="yes"}catch{return false}};
  function render(){
    const enabled=on(),can=baseOn(),{tr}=api;
    if(!can){try{sessionStorage.removeItem(key)}catch{}}
    if(!enabled&&detach){detach();detach=null}
    if(enabled&&!detach)detach=listen();
    extra.hidden=!can;toggle.disabled=!can;
    explain.textContent=tr(
      "Optional for adults. Help size the controls by sharing store-wide counts of taps, swipes and scroll depth. When supported, share broad ranges of touch width, height, pressure and hold time. No positions or paths. We keep daily totals for about 90 days and random delivery receipts for up to two days, cleared on the next cleanup.",
      "Opcional para adultos. Para mejorar los controles, comparte conteos de pulsaciones, deslizamientos y avance por la tienda. Si tu pantalla lo permite, incluimos rangos de ancho, alto, presión y duración del toque. Sin posiciones ni trayectorias. Conservamos los totales diarios unos 90 días y los recibos aleatorios de entrega hasta dos días, con borrado en la siguiente limpieza.");
    toggle.textContent=enabled?tr("Stop sharing control counts","Dejar de compartir conteos"):tr("Share control counts in this tab","Compartir conteos en esta pestaña");
    toggle.setAttribute("aria-pressed",String(enabled));
  }
  toggle.onclick=safe(event=>{
    if(on())sessionStorage.removeItem(key);
    else if(event?.isTrusted&&baseOn())sessionStorage.setItem(key,"yes");
    render();
  });
  for(const type of ["m13:page","m13:consent"])document.addEventListener(type,safe(render));
  window.addEventListener("pageshow",safe(render));
  render();
  function listen(){
    const stop=new AbortController(),options={signal:stop.signal,capture:true,passive:true};
    const counts=new Uint8Array(28);
    let actions=0,touches=0,depth=0,hold=null,rail=null,arm=0,settle=0,discard=0,flushTimer=0;
    let scrollFrom=null,until=0,resting=null;
    let last=-Infinity,lastInput=-Infinity,lastSent=-Infinity,day=Math.floor(Date.now()/86400000);
    const scope='#grid,#shop-lead,#top-nav,#pages-toggle,#bag,#filters,#mobile-cart,#sticky-cart,.inner.product,.inner.checkout';
    const skip='form,input,select,textarea,[contenteditable],.privacy-choice,.member-panel,[data-checkout],.reserved-gifts,[data-debug-toggle],[data-debug-submit],[disabled]';
    const keys=['[data-detail],[data-pack-option]','[data-format],[data-size],[data-count],[data-pick],[data-configure],[data-sets]',
      '[data-wish]','[data-add],[data-less],[data-remove],[data-open-bag],#bag','#pages-toggle,.catalog-toggle',
      '[data-filter],[data-browse],[data-catalog-link]',
      '[data-page-link="shop"],[data-page-link="game"],[data-page-link="videos"],[data-page-link="faq"],[data-page-link="fan-clips"],[data-page-link="free-figures"]',
      '[data-shelf-nav],.shelf-controls button'];
    function shop(){
      return !stop.signal.aborted&&!document.hidden&&!document.prerendering&&
        document.body.dataset.page==="shop"&&!core.isDebug?.()&&spent<3;
    }
    function forget(){
      hold=rail=scrollFrom=resting=null;clearTimeout(arm);clearTimeout(settle);clearTimeout(discard);
    }
    function reset(){
      forget();clearTimeout(flushTimer);flushTimer=0;counts.fill(0);actions=touches=0;
    }
    function flush(){
      if(!on()||stop.signal.aborted){reset();return}
      if(spent>=3||Date.now()-lastSent<15000||day!==Math.floor(Date.now()/86400000)){reset();return}
      // A short visit must not reveal one touch's set of properties.
      if(touches<5)counts.fill(0,13);
      if(!counts.some(Boolean)){reset();return}
      const body=JSON.stringify({v:1,batch:crypto.randomUUID(),utcday:day,counts:Array.from(counts)});
      reset();
      if(body.length>256)return;
      spent++;lastSent=Date.now();
      fetch(location.pathname.replace(/\/$/,"")+"/try/measure",{method:"POST",
        headers:{"Content-Type":"application/json","X-M13-Consent":"yes","X-M13-Counts":"shop-totals-v1"},
        credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",redirect:"error",keepalive:true,body})
        .then(safe(r=>{if(!r.ok){blocked=true;render()}})).catch(()=>{blocked=true;safe(render)()});
    }
    function mark(){
      if(!flushTimer)flushTimer=setTimeout(safe(flush),30000);
    }
    function ready(){
      if(!on()){reset();return false}
      const utc=Math.floor(Date.now()/86400000);
      if(day!==utc){reset();day=utc;depth=0}
      return true;
    }
    function action(i){
      if(actions>=40)return;
      actions++;counts[i]++;mark();
    }
    const pick=target=>{
      if(!target?.closest||target.closest(skip)||!target.closest(scope))return -1;
      const el=target.closest("a,button");
      return el?keys.findIndex(selector=>el.matches(selector)):-1;
    };
    const size=n=>!Number.isFinite(n)||n<=1||n>128?0:n<=8?1:n<=16?2:3;
    const force=n=>!Number.isFinite(n)||n<=0||n>=1||n===0.5?0:n<1/3?1:n<=2/3?2:3;
    const bind=(target,name,handler)=>target.addEventListener(name,safe(handler),options);
    bind(document,"click",e=>{
      scrollFrom=resting=null;
      if(!e.isTrusted||!shop()||actions>=40||e.timeStamp-last<75)return;
      const i=pick(e.target);if(i<0||!ready())return;
      last=e.timeStamp;action(i);
    });
    function band(){
      const length=document.documentElement.scrollHeight-window.innerHeight;
      if(!(length>0))return 0;
      const pc=window.scrollY*100/length;
      return pc<25?0:pc<50?1:pc<75?2:pc<90?3:4;
    }
    function settlePage(){
      // Eligibility belongs to the input and scroll, even when the browser
      // defers this timer. An unrelated later scroll supersedes the timer.
      const timely=scrollFrom!==null&&Date.now()<until;
      clearTimeout(arm);arm=setTimeout(safe(()=>{
        if(!shop()||api.dialog?.open||!ready()){resting=scrollFrom=null;return}
        const from=scrollFrom;scrollFrom=null;resting=band();
        if(from===null||!timely)return;
        for(let i=from;i<resting;i++)if(!(depth&(1<<i))){
          counts[9+i]=1;depth|=1<<i;mark();
        }
      }),180);
    }
    function intend(){
      if(depth===15||api.dialog?.open)return;
      const now=Date.now();
      // A passive wheel listener can run after the compositor scrolls.
      // Remember only the previous settled band. A jump without input
      // updates the baseline but never contributes a crossing.
      if(scrollFrom===null||now>=until)scrollFrom=resting??band();
      until=now+2400;
    }
    if(shop())settlePage();
    bind(window,"resize",()=>{resting=scrollFrom=null;if(shop()&&depth!==15)settlePage()});
    bind(document,"wheel",e=>{
      if(!e.isTrusted||!shop()||e.ctrlKey||e.target?.closest?.(skip))return;
      intend();if(scrollFrom!==null)settlePage();
    });
    bind(document,"pointerdown",e=>{
      if(!e.isTrusted||!shop()||e.pointerType!=="touch")return;
      hold=rail=scrollFrom=null;clearTimeout(settle);
      if(!e.isPrimary||e.button!==0||e.timeStamp-lastInput<75||!ready())return;
      lastInput=e.timeStamp;
      if(!e.target?.closest||e.target.closest(skip))return;
      intend();
      const list=e.target.closest("#grid .shelf-items");
      if(list&&actions<40)rail={list,offset:list.scrollLeft};
      if(touches<32&&pick(e.target)>=0){
        hold={id:e.pointerId,at:e.timeStamp,width:size(e.width),height:size(e.height),pressure:force(e.pressure)};
      }
      if(hold||rail){clearTimeout(discard);discard=setTimeout(()=>{rail=hold=null},4000)}
    });
    bind(document,"pointercancel",e=>{if(e.isTrusted)hold=null});
    bind(document,"pointerup",e=>{
      const h=hold;hold=null;
      if(e.isTrusted&&e.pointerType==="touch")scrollFrom=null;
      if(!e.isTrusted||!h||e.pointerType!=="touch"||h.id!==e.pointerId||!shop()||
        !ready()||pick(e.target)<0)return;
      rail=null;clearTimeout(settle);
      const ms=e.timeStamp-h.at;
      if(!Number.isFinite(ms)||ms<0||ms>4000||touches>=32)return;
      counts[ms<250?13:ms<700?14:15]++;counts[16+h.width]++;counts[20+h.height]++;counts[24+h.pressure]++;
      touches++;mark();
    });
    // Read a shelf displacement or scroll progress only after a short pause.
    // No pointermove, raw touch events, continuous DOM reads or animation loop.
    bind(document,"scroll",e=>{
      if(!e.isTrusted||!shop())return;
      if(rail&&e.target===rail.list){
        clearTimeout(settle);settle=setTimeout(safe(()=>{
          if(!shop()||!ready()||!rail?.list.isConnected)return;
          const moved=Math.abs(rail.list.scrollLeft-rail.offset);rail=null;
          if(moved>=48){scrollFrom=resting=null;action(8)}
        }),140);
      }
      if(e.target===document&&depth!==15&&!api.dialog?.open)settlePage();
    });
    bind(document,"m13:page",forget);
    bind(document,"visibilitychange",()=>{if(document.hidden)flush()});
    bind(window,"pagehide",flush);
    return ()=>{stop.abort();reset()};
  }
}
// The choice uses the same tab as shopping. No global cookie or device ID.
// The controls are passive and available even when the browser disables storage.
function measureSettings(api,core,start,totals){
  const host=document.querySelector('main footer');
  if(!host||api.setup?.owner)return;
  const opt='m13-stats-opt-in-v1',sid='m13-shop-session-v1',qa='m13-internal-qa';
  const details=document.createElement('details');
  details.className='privacy-choice';
  details.innerHTML='<summary></summary><p></p><div><button type="button"></button><button type="button"></button></div><p role="status"></p>';
  const [off,on]=details.querySelectorAll('button'), status=details.querySelector('[role=status]');
  const eligible=()=>{
    try{return !window.opener&&!core.isDebug?.()&&sessionStorage.getItem(qa)!=='1'&&!new URL(location.href).searchParams.has('qa')
      &&!navigator.webdriver&&!navigator.globalPrivacyControl&&!['1','yes'].includes(navigator.doNotTrack)&&!!crypto.randomUUID}
    catch{return false}
  };
  function show(){
    const {tr}=api;
    const can=eligible();
    let active=false;
    try{active=can&&sessionStorage.getItem(opt)==='yes'}catch{}
    details.querySelector('summary').textContent=tr('Analytics choices','Preferencias de análisis');
    details.querySelector('p').textContent=tr(
      'Adults can help improve the shop by sharing pages viewed, time, performance, product options, saves, bag changes and checkout starts. We use broad referral, device and country groups and temporary random IDs in this tab. We clear events after 48 hours on the next collection or cleanup. Daily summaries last about 90 days. No advertising. You can shop with this off or stop sharing here.',
      'Si eres adulto, puedes ayudarnos a mejorar la tienda. Medimos páginas vistas, tiempo, rendimiento, opciones, guardados, cambios en la bolsa e inicios de pago. Usamos categorías generales de origen, dispositivo y país e identificadores aleatorios temporales en esta pestaña. Tras 48 horas, los eventos se borran en la siguiente recogida o limpieza. Los resúmenes diarios se conservan unos 90 días. Sin publicidad. Puedes comprar sin activarlo o desactivarlo aquí.');
    off.textContent=tr('Keep off','Mantener desactivado');
    if(active)off.textContent=tr('Stop sharing','Desactivar');
    on.textContent=tr('Allow in this tab','Permitir en esta pestaña');
    on.disabled=!can||active;
    status.textContent=active?tr('On for this tab','Activo en esta pestaña'):can?tr('Off','Desactivado'):tr('Off for this browser or visit','Desactivado para esta visita o navegador');
  }
  let activated=false;
  function begin(atLoad=false){
    if(activated||!eligible())return;
    if(sessionStorage.getItem(opt)==='yes'){activated=true;start(api,core,atLoad)}
  }
  off.onclick=()=>{
    try{sessionStorage.removeItem(opt);sessionStorage.removeItem(sid);sessionStorage.removeItem("m13-touch-v1")}catch{}
    document.dispatchEvent(new Event('m13:consent'));show();
  };
  on.onclick=event=>{
    if(!event?.isTrusted||!eligible())return;
    try{
      sessionStorage.removeItem(sid);sessionStorage.removeItem("m13-touch-v1");sessionStorage.setItem(opt,'yes');
      if(activated)document.dispatchEvent(new Event('m13:consent'));
      else{begin();document.dispatchEvent(new Event('m13:consent'))}
    }catch{}
    show();
  };
  host.append(details);
  document.addEventListener('m13:page',show);
  document.addEventListener('m13:consent',show);
  window.addEventListener('pageshow',()=>{show();try{begin()}catch{}});
  show();try{begin(true)}catch{}
  totals?.({details,eligible,api,core});
}

export function observeStore(api,core,initialPermission=true) {
  const {dialog,panel,byId,lineLimit,lang,currency}=api;
  const qa='m13-internal-qa', opt='m13-stats-opt-in-v1', session='m13-shop-session-v1';
  const root=location.pathname.replace(/\/$/,'');
  const endpoint=root+'/try/measure';
  const allowedPages=new Set(['shop','videos','game','faq','fan-clips','feedback','free-figures']);
  const shelves=new Set(['all','figures','packs','gear','anime','saved']);
  const currentPage=()=>new URL(location.href).searchParams.get('page')||'shop';
  const guard=fn=>(...args)=>{try{return fn(...args)}catch{}};
  function allowed(){
    try {
      if(new URL(location.href).searchParams.has('qa')||core.isDebug?.()){
        sessionStorage.setItem(qa,'1');return false;
      }
      return !window.opener && !navigator.webdriver && navigator.globalPrivacyControl!==true &&
        !['1','yes'].includes(navigator.doNotTrack) && !/bot|crawler|spider|headless|lighthouse|preview|slurp|facebookexternalhit|whatsapp|curl\/|wget\//i.test(navigator.userAgent) &&
        sessionStorage.getItem(qa)!=='1' && sessionStorage.getItem(opt)==='yes';
    } catch {return false}
  }
  if(!allowed()||!crypto.randomUUID)return;
  function source(){
    const tag=(new URL(location.href).searchParams.get('utm_source')||'').toLowerCase();
    if(['youtube','tiktok','instagram','facebook','google','qr','email'].includes(tag))return tag;
    if(!document.referrer)return 'unknown';
    try {
      const host=new URL(document.referrer).hostname;
      for(const [site,channel] of [['youtube.com','youtube'],['youtu.be','youtube'],['tiktok.com','tiktok'],['instagram.com','instagram'],['facebook.com','facebook'],['google.com','google'],['google.com.mx','google']]){
        if(host===site||host.endsWith('.'+site))return channel;
      }
      return host===location.hostname?'unknown':'other';
    }catch{return 'unknown'}
  }
  const zone=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
  const dateKey=()=>zone.format(new Date());
  let state=null, page='', doc='', visibleFrom=null, seconds=0, visits=0;
  let lastDetail='', bagOpen=false, lastMarket='', lastLang='', observer, pause=false, selecting=false;
  // One coarse initial-page sample. Do not read element names, request URLs,
  // error messages, input values, event targets or performance attribution.
  let sentQuality=false,qualityDoc='',paint=null,shift=null,delay=null,flags=0;
  let shiftStart=null,shiftEnd=null,score=0;
  const observers=[];
  function observe(type,read){
    try{
      if(!PerformanceObserver.supportedEntryTypes.includes(type))return false;
      const ob=new PerformanceObserver(guard(list=>{if(!pause&&!sentQuality)for(const entry of list.getEntries())read(entry)}));
      ob.observe({type,buffered:false,...(type==='event'?{durationThreshold:40}:{})});
      observers.push(ob);return true;
    }catch{return false}
  }
  function closeHealth(){
    sentQuality=true;
    for(const ob of observers)ob.disconnect();
    observers.length=0;
  }
  function sampleQuality(){
    if(sentQuality||!qualityDoc||qualityDoc!==doc||!state||pause)return;
    closeHealth();
    const band=(n,a,b)=>n===null||!Number.isFinite(n)?null:n<=a?0:n<=b?1:2;
    let start=null;
    try{const timing=performance.getEntriesByType('navigation')[0];if(timing?.responseStart>0)start=timing.responseStart}catch{}
    if([start,paint,shift,delay].every(v=>v===null)&&!flags)return;
    push('quality',{start:band(start,800,1800),paint:band(paint,2500,4000),shift:band(shift,.1,.25),delay:band(delay,200,500),fault:flags});
  }
  const qualityStart=()=>{
    // Never collect the performance of a page loaded before permission.
    if(!initialPermission||!allowedPages.has(currentPage())||document.hidden||document.prerendering){sentQuality=true;return}
    observe('largest-contentful-paint',e=>{paint=e.startTime});
    if(observe('layout-shift',e=>{
      if(e.hadRecentInput)return;
      if(shiftStart===null||e.startTime-shiftEnd>=1000||e.startTime-shiftStart>=5000){shiftStart=e.startTime;score=0}
      shiftEnd=e.startTime;score+=e.value;shift=Math.max(shift||0,score);
    }))shift=0;
    // Maximum reported interaction duration is directional. It is not INP.
    observe('event',e=>{if(e.interactionId)delay=Math.max(delay||0,e.duration)});
    window.addEventListener('error',e=>{if(!sentQuality&&!pause)flags|=e instanceof ErrorEvent?1:2},true);
    window.addEventListener('unhandledrejection',()=>{if(!sentQuality&&!pause)flags|=4});
  };
  let activeMillis=0,activeStart=null;
  const countActive=()=>{
    if(activeStart!==null)activeMillis+=Math.max(0,Math.min(30000,performance.now()-activeStart));
    activeStart=null;
  };
  const engage=guard(e=>{
    if(!e.isTrusted||pause||visibleFrom===null||document.hidden)return;
    countActive();activeStart=performance.now();
  });
  for(const type of ['pointerdown','keydown','wheel','touchstart','touchmove']){
    document.addEventListener(type,engage,{capture:true,passive:true});
  }
  qualityStart();
  const seen=new Set(), live=new Map(), waits=new Map();
  let queue=[], flushTimer, pending=0,epoch=0;
  function halt(){
    queue=[];clearTimeout(flushTimer);flushTimer=null;
    epoch++;closeHealth();countActive();lastDetail=doc=page='';seen.clear();visits=0;
    pause=true;observer?.disconnect();cancelSeen();visibleFrom=null;state=null;
    try{sessionStorage.removeItem(session)}catch{}
  }
  function flush(){
    clearTimeout(flushTimer);flushTimer=null;
    if(pause)return;
    if(!allowed()){halt();return}
    while(queue.length){
      // The body is frozen before sending. One retry uses exactly the same seq.
      const consentEpoch=epoch,events=queue.splice(0,8),body=JSON.stringify({v:1,day:state.day,sid:state.sid,channel:state.channel,events});
      if(body.length>7500||pending>=6)continue;
      const post=async retry=>{
        if(consentEpoch!==epoch||!allowed()||pause)return;
        try{
          const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-M13-Consent':'yes'},
            body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',keepalive:true});
          if(r.status===429&&consentEpoch===epoch){
            halt();
            try{sessionStorage.removeItem(opt);document.dispatchEvent(new Event('m13:consent'))}catch{}
            return;
          }
          if(r.status<500)return;
        }catch{}
        if(retry&&!document.hidden&&allowed())await post(false);
      };
      pending++;void post(true).finally(()=>{pending--});
    }
  }
  function offerFor(key){
    if(typeof api.quoteItem!=='function'||!key)return null;
    const [id,option]=key.split('~'),item=byId.get(id);
    if(!item?.prices)return null;
    try{
      const q=api.quoteItem(item,option);
      if(!q||!Number.isFinite(q.finalPrice))return null;
      return q.promoActive?(q.emailOff>0?'combined':'season'):(q.emailOff>0?'member':'regular');
    }catch{return null}
  }
  function push(kind,fields={}){
    if(['seen','cart','begin'].includes(kind)){
      // Mixed bags do not inherit a promotion from their first line.
      const offers=fields.lines?fields.lines.map(([key])=>offerFor(key)):[offerFor(fields.key)];
      if(offers[0]&&offers.every(v=>v===offers[0]))fields.offer=offers[0];
    }
    if(!doc||!allowedPages.has(page)||pause||!state)return;
    if(!allowed()){halt();return}
    if(state.n>=400||visits>150)return;
    state.n++;
    if(kind!=='time')state.last=Date.now();
    try{sessionStorage.setItem(session,JSON.stringify(state));}
    catch{halt();return}
    queue.push({kind,doc,n:state.n,page,lang:lang(),currency:currency(),...fields});
    if(queue.length>=8||kind==='begin')flush();
    else if(!flushTimer)flushTimer=setTimeout(guard(flush),850);
  }
  function stopTime(){
    if(visibleFrom===null)return;
    countActive();
    seconds+=Math.max(0,performance.now()-visibleFrom)/1000;visibleFrom=null;
    const visible=Math.min(86400,Math.floor(seconds));
    push('time',{seconds:visible,active:Math.min(visible,Math.floor(activeMillis/1000))});
  }
  const validState=x=>x&&typeof x.sid==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x.sid)&&x.day===dateKey()&&
    Number.isSafeInteger(x.last)&&x.last<=Date.now()&&Date.now()-x.last<1800000&&
    Number.isSafeInteger(x.n)&&x.n>=0&&x.n<=400&&
    ['youtube','tiktok','instagram','facebook','google','qr','email','unknown','other'].includes(x.channel);
  function enter(next=currentPage()){
    if(pause||document.hidden||document.prerendering)return false;
    if(!allowed()){halt();return false}
    if(!allowedPages.has(next)){
      sampleQuality();stopTime();flush();page=doc=lastDetail='';bagOpen=false;cancelSeen();observer?.disconnect();return false;
    }
    if(!validState(state)){
      sampleQuality();stopTime();flush();doc='';let saved;
      try{saved=JSON.parse(sessionStorage.getItem(session)||'null')}catch{}
      state=validState(saved)?saved:{sid:crypto.randomUUID(),channel:source(),day:dateKey(),last:Date.now(),n:0};
    }
    if(!doc||next!==page){
      sampleQuality();stopTime();cancelSeen();seen.clear();visits++;
      doc=crypto.randomUUID();page=next;seconds=0;lastDetail='';bagOpen=false;selecting=false;
      if(!qualityDoc)qualityDoc=doc;
      activeMillis=0;activeStart=null;lastMarket=currency();lastLang=lang();push('view');
    }else if(lastMarket!==currency()||lastLang!==lang()){
      lastMarket=currency();lastLang=lang();push('nav',{action:'locale'});
    }
    if(visibleFrom===null)visibleFrom=performance.now();
    return !pause;
  }
  function catalogKey(value){
    if(typeof value!=='string'||value.length>96)return null;
    const [pid,code,...extra]=value.split('~'),p=byId.get(pid);
    if(!p||extra.length||!pid.startsWith('new-')||!p.prices||p.group==='drafts'||p.conceptOnly||p.testOnly||p.draftOnly||p.factoryOwned||p.rightsPending)return null;
    const choices=p.choices||[];
    if(!choices.length)return code===undefined?value:null;
    if(!code)return null;
    if(choices.some(c=>c.code===code))return value;
    if(pid!=='new-figure-kit'||!code.startsWith('pick.'))return null;
    const colors=code.split('.').slice(1);
    return [2,3,6].includes(colors.length)&&colors.every(c=>choices.some(o=>o.code===c&&!o.count))?value:null;
  }
  function cancelSeen(){
    for(const id of waits.values())clearTimeout(id);
    waits.clear();live.clear();
  }
  function cancelOne(el){clearTimeout(waits.get(el));waits.delete(el)}
  function exposed(el,data){
    const {key,surface}=data, tag=currency()+'|'+surface+'|'+key;
    if(seen.has(tag)||waits.has(el)||document.hidden||pause||page!=='shop')return;
    if(dialog.open===(surface==='card'))return;
    waits.set(el,setTimeout(guard(()=>{
      waits.delete(el);
      if(!el.isConnected||live.get(el)!==data||document.hidden||seen.has(tag)||dialog.open===(surface==='card')||
         document.querySelector('#viewer[open]')||!enter()||page!=='shop')return;
      const rect=el.getBoundingClientRect();
      const w=Math.max(0,Math.min(rect.right,innerWidth)-Math.max(rect.left,0));
      const h=Math.max(0,Math.min(rect.bottom,innerHeight)-Math.max(rect.top,0));
      if(!rect.width||!rect.height||w*h<rect.width*rect.height*.5)return;
      const top=document.elementFromPoint?.((Math.max(rect.left,0)+Math.min(rect.right,innerWidth))/2,
        (Math.max(rect.top,0)+Math.min(rect.bottom,innerHeight))/2);
      if(top&&!el.contains(top))return;
      seen.add(tag);push('seen',{key,surface});
    }),800));
  }
  if(typeof IntersectionObserver!=='undefined'){
    observer=new IntersectionObserver(guard(entries=>{
      for(const e of entries){
        const data=live.get(e.target);
        if(!data)continue;
        if(!e.isIntersecting||e.intersectionRatio<0.5)cancelOne(e.target);
        else exposed(e.target,data);
      }
    }),{threshold:[0,.5]});
  }
  function watch(el,key,surface){
    if(!el||!observer||!catalogKey(key)||seen.has(currency()+'|'+surface+'|'+key))return;
    live.set(el,{key,surface});observer.observe(el);
  }
  function currentDetails(){
    if(!dialog.open||!panel.querySelector('.inner.product'))return '';
    const add=panel.querySelector('.inner.product [data-add]')?.dataset.add;
    if(add)return catalogKey(add)||'';
    const parts=location.hash.slice(1).split('/');
    if(parts.length>2)return '';
    const code=panel.querySelector('.inner.product [data-size][aria-pressed="true"]')?.dataset.size;
    return catalogKey(code?parts[0]+'~'+code:parts.join('~'))||'';
  }
  function scan(){
    observer?.disconnect();cancelSeen();
    if(!enter())return;
    if(page!=='shop')return;
    const detail=currentDetails();
    if(detail&&detail!==lastDetail){
      const same=lastDetail&&detail.split('~')[0]===lastDetail.split('~')[0];
      if(!same)push('open',{key:detail});
      if(selecting&&lastDetail)push('choose',{key:detail});
    }
    selecting=false;
    lastDetail=detail;
    const inBag=dialog.open&&!!panel.querySelector('.inner.checkout');
    if(inBag&&!bagOpen)push('bag');
    bagOpen=inBag;
    if(dialog.open){
      if(!detail||document.querySelector('#viewer[open]'))return;
      const product=detail.split('~')[0];
      watch(panel.querySelector('.gallery .picture,.gallery .trio-stage'),detail,'detail');
      for(const button of panel.querySelectorAll('.inner.product .sizes button[data-size]')){
        const key=product+'~'+button.dataset.size;
        if(key!==detail)watch(button,key,'swatch');
      }
      if(product==='new-multicolor'){
        for(const button of panel.querySelectorAll('.inner.product button[data-count]')){
          const choices=byId.get(product).choices.filter(c=>c.count===Number(button.dataset.count));
          // The three-pack selector may refer to several different options.
          if(choices.length!==1)continue;
          const key=product+'~'+choices[0].code;
          if(key!==detail)watch(button,key,'swatch');
        }
      }
    }else{
      for(const tile of document.querySelectorAll('#shop-lead article, #grid article')){
        let key=tile.querySelector('.tile [data-add]')?.dataset.add||tile.dataset.savedChoice||api.displayedKey?.(tile.id);
        if(!key&&!byId.get(tile.id)?.choices?.length)key=tile.id;
        watch(tile.querySelector('button.card'),key,'card');
      }
      for(const tile of document.querySelectorAll('#grid button[data-pack-option]')){
        watch(tile.querySelector('.bundle-visual')||tile,'new-multicolor~'+tile.dataset.packOption,'card');
      }
    }
  }
  const safeScan=guard(scan);
  const redraw=new MutationObserver(safeScan);
  for(const node of [document.getElementById('grid'),document.getElementById('shop-lead'),panel])if(node)redraw.observe(node,{childList:true});
  for(const node of [dialog,document.getElementById('viewer')])redraw.observe(node,{attributes:true,attributeFilter:['open']});
  document.addEventListener('m13:page',safeScan);
  window.addEventListener('pageshow',guard(e=>{
    if(e.persisted){
      // Other documents may have advanced the sequence or ended consent while this page was cached.
      if(!allowed()){halt();return}
      const saved=JSON.parse(sessionStorage.getItem(session)||'null');
      if(validState(saved)&&saved.sid===state?.sid){
        state.n=Math.max(state.n,saved.n);state.last=Math.max(state.last,saved.last);
      }else{state=null;doc='';visibleFrom=null}
    }
    safeScan();
  }));
  const hide=guard(()=>{sampleQuality();stopTime();cancelSeen();observer?.disconnect();flush()});
  document.addEventListener('visibilitychange',()=>document.hidden?hide():safeScan());
  window.addEventListener('pagehide',hide);
  document.addEventListener('m13:consent',guard(()=>{if(!allowed())halt();else if(pause){pause=false;safeScan()}}));
  // Inspect only the existing committed cart values around a trusted action.
  // No restored line, market refresh, modal render or failed increment is an add.
  const readCart=()=>{
    const raw=sessionStorage.getItem('m13-drop-bag-v3');
    const entries=raw===null?[]:JSON.parse(raw)?.lines;
    if(!Array.isArray(entries)||entries.length>100)return null;
    const cart=new Map();
    for(const line of entries){
      if(!Array.isArray(line)||line.length!==2||!catalogKey(line[0])||cart.has(line[0])||
         !Number.isInteger(line[1])||line[1]<1||line[1]>9)return null;
      cart.set(...line);
    }
    return cart;
  };
  const beforeClick=new WeakMap();
  document.addEventListener('click',guard(e=>{
    if(!e.isTrusted||pause)return;
    const el=e.target.closest?.('button,a[data-checkout],a[data-browse]');
    if(!el)return;
    if('debugToggle' in el.dataset||'debugSubmit' in el.dataset){sessionStorage.setItem(qa,'1');halt();return}
    const previous=doc;
    if(!enter()||page!=='shop')return;
    if(doc!==previous)queueMicrotask(safeScan);
    const a=el.dataset;
    if(['size','count','pick','configure','sets','format'].some(k=>k in a)){
      selecting=true;
      setTimeout(()=>{selecting=false},0);
      return;
    }
    const surface=el.closest('#sticky-cart')?'side':el.closest('.inner.checkout')?'bag':el.closest('.inner.product')?'detail':'card';
    if('checkout' in a){
      // Capture only eligible catalog keys and quantities. Never copy a URL.
      const lines=[];
      for(const [key,qty] of readCart()||[]){
        const [pid,code]=key.split('~');
        if(lineLimit(byId.get(pid),code))lines.push([key,qty]);
      }
      beforeClick.set(e,{checkout:true,el,surface,lines});
      return;
    }
    if(a.wish&&byId.has(a.wish)&&['card','detail'].includes(surface)){
      beforeClick.set(e,{wish:a.wish,option:a.savedKey,surface,was:el.getAttribute('aria-pressed')==='true'});return;
    }
    const group=a.filter||a.browse;
    if(group&&shelves.has(group)){
      beforeClick.set(e,{filter:group,was:document.querySelector('#filters [aria-pressed="true"]')?.dataset.filter===group});return;
    }
    const key=catalogKey(a.add||a.less||a.remove);
    if(!key)return;
    const cart=readCart();
    if(cart)beforeClick.set(e,{key,surface,before:cart.get(key)||0});
  }),true);
  window.addEventListener('click',guard(e=>{
    const intent=beforeClick.get(e);
    if(!intent||pause||!allowed())return;
    if(intent.wish){
      // Match the same heart when a family has multiple saved colors. Only
      // the canonical family id leaves this browser in a wish measurement.
      const buttons=Array.from(document.querySelectorAll('button[data-wish]')).filter(b=>
        b.dataset.wish===intent.wish&&b.dataset.savedKey===intent.option);
      const pressed=buttons.some(b=>b.getAttribute('aria-pressed')==='true');
      if(pressed!==intent.was)push('wish',{product:intent.wish,active:pressed,surface:intent.surface});
      return;
    }
    if(intent.filter){
      if(!intent.was&&document.querySelector('#filters [aria-pressed="true"]')?.dataset.filter===intent.filter)
        push('nav',{action:intent.filter});
      return;
    }
    const {key,surface,before}=intent;
    if(intent.checkout){
      if(e.defaultPrevented)return;
      const {el,lines}=intent;
      const href=el.getAttribute('href');
      if(!href?.startsWith(root+'/try/shopify?')||!['bag','side'].includes(surface))return;
      // Fixed opt-in bit only on the first-party preview hop. The original
      // three query fields and the destination are unchanged. No join token.
      const tagged=href+'&m13_stats=1';
      el.setAttribute('href',tagged);
      setTimeout(guard(()=>{if(el.getAttribute('href')===tagged)el.setAttribute('href',href)}),0);
      if(!lines.length||lines.length>20)push('begin',{surface,lines:[],overflow:true});
      else push('begin',{surface,lines,overflow:false});
      return;
    }
    const after=readCart();
    if(!after)return;
    const delta=(after.get(key)||0)-before;
    if(delta)push('cart',{key,surface,before,delta,remaining:after.size>0});
  }));
  // A route can already have rendered before the preview adapter was installed.
  queueMicrotask(safeScan);
}
