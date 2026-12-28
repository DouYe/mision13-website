// These scroll frames use the studio's articulated Dummy 13 by soozafone
// (CC BY 4.0). The product photo is the final still. All controls, options
// and pricing stay with the real catalog. No time-driven playback.
export function motion({api,main,leadCard,illustrate,opening}) {
  const {dialog}=api;
  const systemMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const state={locale:"",page:""};
  const active=()=>state.page==="shop"&&!document.hidden&&!dialog.open;
  const palette={
    hero:{c1:[225,29,40], c2:[95,145,226], energy:1},
    catalog:{c1:[210,36,55], c2:[148,163,184], energy:.50}
  };
  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const layer=document.createElement("div");
  layer.className="m13-arena-layer";layer.setAttribute("aria-hidden","true");
  layer.innerHTML='<canvas id="m13-arena-canvas"></canvas><div class="m13-arena-atmosphere"></div>';
  main.before(layer);
  // Render at most 30 background frames/s while the pointer or scroll is
  // moving. Idle, covered, reduced-motion and off-page canvases spend no frames.
  function arenaLayer(canvas){
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx)return null;
    const getReducedMotion=reduced;
    let w = 0, h = 0, dpr = 1;
    let lastTime = 0;
    // Smoothed state
    const pointer = { tx: 0.5, ty: 0.45, x: 0.5, y: 0.45, active: false };
    let scrollY = 0;
    let scrollVel = 0;
    let ripples = [];
    let particles = [];

    function seedParticles() {
      const count = w < 700 ? 22 : 46;
      particles = Array.from({ length: count }, (_, i) => ({
        x: (i * 0.6180339887) % 1,
        y: ((i * 0.754877666) + 0.13) % 1,
        r: 1.1 + (i % 3) * 0.7,
        vx: ((i % 2 === 0 ? 1 : -1) * (0.000018 + (i % 5) * 0.000008)),
        vy: -(0.000025 + (i % 4) * 0.000012),
        depth: 0.35 + (i % 5) * 0.16,
        hueMix: i % 3 === 0 ? 1 : 0
      }));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth<700?1.25:1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
      request();
    }
    const mood={c1:[225,29,40],c2:[95,145,226],tc1:[225,29,40],tc2:[95,145,226],energy:1,tEnergy:1};
    let until=0,id=0;
    function addRipple(nx, ny, strength) {
      if (!active()||reduced()) return;
      request();
      ripples.push({ x: nx, y: ny, r: 10, maxR: Math.max(w, h) * (0.28 + strength * 0.18), alpha: 0.45 * strength });
      if (ripples.length > 6) ripples.shift();
    }

    function drawFrame(dt) {
      const hybrid = document.documentElement.dataset.theme==="light";
      const reduced = getReducedMotion();

      // Smooth interpolation
      const follow = reduced ? 1 : Math.min(1, dt * 0.0065);
      pointer.x = lerp(pointer.x, pointer.tx, follow);
      pointer.y = lerp(pointer.y, pointer.ty, follow);
      for (let i = 0; i < 3; i++) {
        mood.c1[i] = lerp(mood.c1[i], mood.tc1[i], Math.min(1, dt * 0.004 || 1));
        mood.c2[i] = lerp(mood.c2[i], mood.tc2[i], Math.min(1, dt * 0.004 || 1));
      }
      mood.energy = lerp(mood.energy, mood.tEnergy, Math.min(1, dt * 0.004 || 1));
      scrollVel *= 0.9;

      const rootStyle=layer.style;
      rootStyle.setProperty("--m13-px", pointer.x.toFixed(3));
      rootStyle.setProperty("--m13-py", pointer.y.toFixed(3));
      rootStyle.setProperty("--m13-mood-rgb", mood.c1.map(Math.round).join(", "));
      rootStyle.setProperty("--m13-mood-2-rgb", mood.c2.map(Math.round).join(", "));

      ctx.clearRect(0, 0, w, h);

      const c1 = mood.c1.map(Math.round).join(",");
      const c2 = mood.c2.map(Math.round).join(",");
      const alphaScale = hybrid ? 0.32 : 1.0;

      // 1) Perspective Tactical Energy Arena Floor Grid (scroll + pointer parallax)
      const horizonY = h * (0.58 + (pointer.y - 0.5) * 0.06);
      const vanishX = w * (0.5 + (pointer.x - 0.5) * 0.14);
      const gridAlpha = 0.13 * alphaScale * mood.energy;

      ctx.save();
      ctx.strokeStyle = `rgba(${c1}, ${gridAlpha.toFixed(3)})`;
      ctx.lineWidth = 1;

      const cols = w < 640 ? 10 : 18;
      for (let i = -cols; i <= cols; i++) {
        const bx = vanishX + i * (w / cols) * 1.9;
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 26, horizonY);
        ctx.lineTo(bx, h + 20);
        ctx.stroke();
      }

      const scrollPhase = reduced ? 0 : ((scrollY * 0.0014) % 1);
      const rows = 9;
      for (let r = 0; r < rows; r++) {
        const frac = (r + scrollPhase) / rows;
        const y = horizonY + Math.pow(frac, 2.05) * (h - horizonY + 30);
        ctx.strokeStyle = `rgba(${r % 2 === 0 ? c1 : c2}, ${(gridAlpha * frac * 1.15).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // 2) Concentric Energy Arena Rings centered behind focal stage
      const cx = w * (0.58 - (pointer.x - 0.5) * 0.06);
      const cy = h * (0.52 - (pointer.y - 0.5) * 0.05);
      const baseRadius = Math.min(w, h) * 0.28;
      for (let k = 0; k < 3; k++) {
        const r = baseRadius * (0.68 + k * 0.42);
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.36, -0.08, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${k === 1 ? c2 : c1}, ${(0.11 - k * 0.025) * alphaScale * mood.energy})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 3) Reactive Pointer/Touch Halo Field
      const px = pointer.x * w;
      const py = pointer.y * h;
      const haloR = Math.min(w, h) * 0.26;
      const halo = ctx.createRadialGradient(px, py, 0, px, py, haloR);
      halo.addColorStop(0, `rgba(${c1}, ${(0.15 * alphaScale * mood.energy).toFixed(3)})`);
      halo.addColorStop(0.5, `rgba(${c2}, ${(0.06 * alphaScale * mood.energy).toFixed(3)})`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(px - haloR, py - haloR, haloR * 2, haloR * 2);

      // 4) Interactive Ripples (click, touch, or reassembly lock-in shockwave)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += dt * 0.36;
        rp.alpha *= Math.pow(0.996, dt);
        if (rp.r >= rp.maxR || rp.alpha <= 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x * w, rp.y * h, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c1}, ${(rp.alpha * alphaScale).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 5) Ambient Kinetic Energy Motes
      const velBoost = clamp(Math.abs(scrollVel) * 0.00018, 0, 0.003);
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        if (!reduced) {
          pt.x = (pt.x + pt.vx * dt + 1) % 1;
          pt.y = (pt.y + (pt.vy - velBoost * pt.depth) * dt + 1) % 1;
        }
        const sx = pt.x * w + (pointer.x - 0.5) * -36 * pt.depth;
        const sy = pt.y * h + (pointer.y - 0.5) * -28 * pt.depth;
        ctx.beginPath();
        ctx.arc(sx, sy, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${pt.hueMix ? c2 : c1}, ${(0.42 * pt.depth * alphaScale * mood.energy).toFixed(3)})`;
        ctx.fill();
      }
    }
    function frame(now) {
      id=0;
      if(!active()||reduced())return;
      if(!lastTime||now-lastTime>=32){
        drawFrame(lastTime?Math.min(48,now-lastTime):16);
        lastTime=now;
      }
      if(now<until)id=requestAnimationFrame(frame);
    }
    function request(){
      if(!active()||reduced())return;
      until=performance.now()+1050;
      if(!id)id=requestAnimationFrame(frame);
    }
    function stop(){
      if(id)cancelAnimationFrame(id);
      id=0;lastTime=0;ripples=[];
    }
    function pointerMove(e){
      if(!active()||reduced()||!w||!h)return;
      pointer.tx=clamp(e.clientX/w,0,1);
      pointer.ty=clamp(e.clientY/h,0,1);
      request();
    }
    function scroll(){
      scrollVel=window.scrollY-scrollY;scrollY=window.scrollY;
      request();
    }
    function setMood(name){
      const p=palette[name];
      mood.tc1=p.c1;mood.tc2=p.c2;mood.tEnergy=p.energy;
      request();
    }
    return {stop,resize,pointerMove,scroll,setMood,pulse:addRipple};
  }
  const canvas=layer.querySelector("canvas");
  let arena;
  const reduced=()=>systemMotion.matches||navigator.connection?.saveData===true;
  const passage=opening?.({api,leadCard,reduced});
  const grid=main.querySelector("#grid");
  const study=illustrate?.({grid,enabled:()=>active()&&!reduced(),schedule,locale:()=>state.locale});
  const poster=new Image(),atlas=new Image();
  let target,run,mount,ctx,paint,photo,shown=-1,raf=0,failed=false;
  let posterReady=false,ready=false,lastProgress=0,deferred=false;
  function requestAssembly(){
    if(failed||!active()||reduced()||!target)return;
    if(!poster.src){
      poster.fetchPriority="high";poster.decoding="async";
      poster.onload=()=>{posterReady=true;schedule()};
      poster.onerror=()=>schedule(); // The embedded first pose still works while the sheet loads.
      poster.src="/assets/hero-assembly-start.webp";
    }
    if(!atlas.src){
      atlas.decoding="async";
      atlas.onload=()=>{
        if(atlas.naturalWidth!==8*384||atlas.naturalHeight!==6*480){failed=true;update();return}
        ready=true;schedule();
      };
      atlas.onerror=()=>{failed=true;update()};
      atlas.src="/assets/hero-assembly.webp?v=portrait1";
    }
  }
  function clear(){
    run?.classList.remove("assembling");
    paint?.remove();paint=ctx=null;shown=-1;lastProgress=0;deferred=false;
    mount?.classList.remove("is-photo","is-waiting");
    mount?.style.removeProperty("--built");
    run=mount=target=photo=null;
  }
  function connect(){
    const next=leadCard.querySelector('.rig-run[data-portrait="base"]');
    if(passage){passage.connect(next,state.page);return}
    if(!next||!active()||reduced()||failed||leadCard.hidden){
      if(!dialog.open||reduced()||failed||!next)clear();
      return;
    }
    if(next===run)return;
    clear();
    run=next;
    mount=run.querySelector(".rig-hinge");
    target=mount.querySelector(".picture");
    photo=target?.querySelector("img");
    if(!photo){clear();return}
    paint=document.createElement("canvas");
    paint.width=384;paint.height=480;paint.setAttribute("aria-hidden","true");
    ctx=paint.getContext("2d",{alpha:false});
    if(!ctx){clear();return}
    paint.className="m13-assembly";paint.hidden=true;
    target.append(paint);
    run.classList.add("assembling");
    if(!posterReady&&!ready)mount.classList.add("is-waiting");
    requestAssembly();
  }
  function track(){
    raf=0;
    study?.draw();
    if(!run||!ctx||!active()||reduced())return;
    // This is an ordinary sticky region. Map only its natural document travel
    // to the pose. Never cancel scroll/touch, synthesize scroll, or trap focus.
    const r=run.getBoundingClientRect();
    if(r.bottom<0&&lastProgress===1&&shown===47)return;
    const head=parseFloat(leadCard.style.getPropertyValue("--head-gap"))||0;
    const length=Math.max(1,r.top+window.scrollY-head+Math.max(0,r.height-mount.offsetHeight));
    const p=clamp(window.scrollY/length,0,1);
    const f=Math.round(clamp(p/.86,0,1)*47);
    // A slow atlas must not rewind the picture on someone already scrolling.
    if(!ready&&p>.24)deferred=true;
    if(p<.025)deferred=false;
    const play=ready&&!deferred;
    const art=play||posterReady;
    // Leave a short dwell on the photo. A finger lift or wheel step can stop
    // within a few CSS pixels of the sticky boundary after the last pose.
    const blend=photo.complete&&photo.naturalWidth>0?(play?smoothstep(.84,.96,p):smoothstep(.04,.32,p)):0;
    if(art&&(shown!==f&&play||shown===-1)){
      if(play){
        ctx.drawImage(atlas,(f%8)*384,Math.floor(f/8)*480,384,480,0,0,384,480);
        shown=f;
      }else{ctx.drawImage(poster,0,0,384,480);shown=-2}
    }
    mount.classList.toggle("is-waiting",!art&&blend<1);
    paint.hidden=!art||blend===1;
    paint.style.opacity=String(1-blend);
    mount.style.setProperty("--built",p.toFixed(4));
    mount.classList.toggle("is-photo",blend===1);
    // The real photo is always the bottom layer and is the sole visible layer
    // at the end. It stays selected through details, bag and color changes.
    lastProgress=p;
  }
  function schedule(){
    if(!active()||reduced())return;
    if((run||study?.inRange())&&!raf)raf=requestAnimationFrame(track);
    arena?.scroll();
  }
  let focusCard;
  function clearCard(){
    if(!focusCard)return;
    focusCard.style.removeProperty("--sheen-x");focusCard.style.removeProperty("--sheen-y");
    focusCard.removeAttribute("data-sheen");focusCard=null;
  }
  function move(e){
    if(!active()||reduced())return;
    arena?.pointerMove(e);
    const card=e.pointerType==="mouse"&&e.target.closest?.("#grid .card");
    if(focusCard!==card)clearCard();
    if(!card)return;
    focusCard=card;
    const r=card.getBoundingClientRect();
    card.dataset.sheen="";
    card.style.setProperty("--sheen-x",Math.round(e.clientX-r.left)+"px");
    card.style.setProperty("--sheen-y",Math.round(e.clientY-r.top)+"px");
  }
  grid.addEventListener("pointerleave",clearCard);
  function update(){
    clearCard();
    cancelAnimationFrame(raf);raf=0;
    arena?.stop();
    const on=state.page==="shop";
    layer.hidden=!on||reduced();
    connect();study?.sync();
    if(!active()||reduced())return;
    if(arena===undefined)arena=arenaLayer(canvas);
    arena?.resize();
    track();
  }
  new MutationObserver(()=>{
    connect();schedule();
  }).observe(leadCard,{childList:true});
  leadCard.addEventListener("load",schedule,true);
  navigator.connection?.addEventListener?.("change",update);
  document.addEventListener("m13:page",({detail})=>{
    state.page=detail.page;state.locale=detail.lang;
    update();
  });
  document.addEventListener("visibilitychange",update);
  window.addEventListener("pageshow",update);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("pointermove",move,{passive:true});
  window.addEventListener("pointerdown",e=>{
    if(active()&&!reduced())arena?.pulse(e.clientX/window.innerWidth,e.clientY/window.innerHeight,.8);
  },{passive:true});
  window.addEventListener("resize",()=>{
    if(active()&&!reduced()){arena?.resize();schedule();}
  },{passive:true});
  systemMotion.addEventListener?.("change",update);
  new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:["open"]});
  return state;
}

// Decorative armor study for a matching shelf image only. The catalog marks
// eligible cards when it builds them. The photo beneath, its accessible name
// and its native button remain the source of truth.
export function armorStudy({grid,enabled,schedule,locale}) {
  if(typeof IntersectionObserver!=="function")return;
  let target,overlay,ctx,canvas,tag,near=false,failed=false,loaded=false,pending=false;
  let displayed=-1,deferred=false;
  const sheet=new Image();
  const range=()=>{
    const rect=target.getBoundingClientRect(),height=window.innerHeight;
    return {rect,p:Math.max(0,Math.min(1,(height-rect.top)/Math.max(1,height*.46+rect.height*.32)))};
  };
  const watch=new IntersectionObserver(entries=>{
    const current=entries.filter(e=>e.target===target).at(-1);
    if(!current||!enabled())return;
    near=current.isIntersecting;
    if(near)schedule();
    else if(overlay)overlay.hidden=true;
  },{rootMargin:"260px 0px 360px"});
  function release(){
    watch.disconnect();
    overlay?.remove();target=overlay=canvas=ctx=tag=null;
    near=false;displayed=-1;deferred=false;
  }
  function sync(){
    const next=failed||!enabled()?null:grid.querySelector("[data-gray-art] .card .picture");
    if(next===target){if(tag)label();return}
    release();
    if(next){target=next;watch.observe(target)}
  }
  function label(){
    tag.textContent=locale()==="es"?"Ilustración 3D":"3D illustration";
  }
  function reject(){failed=true;release()}
  function load(){
    if(loaded||pending||failed)return;
    pending=true;
    sheet.decoding="async";sheet.fetchPriority="low";
    sheet.onload=()=>{
      if(sheet.naturalWidth!==2560||sheet.naturalHeight!==1600){reject();return}
      loaded=true;if(enabled()&&target&&near)schedule();
    };
    sheet.onerror=reject;
    sheet.src="/assets/gray-assembly.webp?v=2";
  }
  function build(){
    canvas=document.createElement("canvas");canvas.width=320;canvas.height=320;
    ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx){reject();return false}
    overlay=document.createElement("span");overlay.className="gray-study";
    overlay.hidden=true;overlay.setAttribute("aria-hidden","true");
    tag=document.createElement("span");label();
    overlay.append(canvas,tag);target.append(overlay);return true;
  }
  function draw(){
    if(!near||!target||!enabled())return;
    const {p,rect}=range();
    if(!rect.width||rect.bottom<0||rect.right<=0||rect.left>=window.innerWidth||rect.top>window.innerHeight+360){
      if(overlay)overlay.hidden=true;
      return;
    }
    if(!loaded){
      if(p>.35)deferred=true;
      if(window.scrollY>20&&p<.9)load();
      return;
    }
    if(p<.06)deferred=false;
    // When a direct jump opens the shelf, keep the photo. Never replace it
    // halfway through a pass. Scrolling back to the start resets the study.
    const still=target.querySelector(".gray-final");
    if((p>=1&&(!still||still.complete))||deferred||rect.top>=window.innerHeight){
      if(overlay)overlay.hidden=true;
      return;
    }
    if(!overlay&&!build())return;
    const f=Math.round(39*Math.max(0,Math.min(1,(p-.09)/.739)));
    if(f!==displayed){
      ctx.drawImage(sheet,(f%8)*320,Math.floor(f/8)*320,320,320,0,0,320,320);
      displayed=f;
    }
    // The last frame also supplies the still under the canvas.
    overlay.style.opacity="1";overlay.hidden=false;
  }
  new MutationObserver(sync).observe(grid,{childList:true});
  return {sync,draw,inRange:()=>!!target&&near};
}

// An opening belongs to the first unfiltered visit only. Navigation, cart,
// Help and account links always land at their destination. Keep one real
// product and let the browser scroll naturally in either direction.
export function firstLook({api,leadCard,reduced}){
  const {tr,dialog}=api;
  const promo=document.getElementById("preview-label");
  const page=new URL(location.href);
  let ended=(!!page.hash&&page.hash!=="#top")||!!page.searchParams.get("collection")||
    !!page.searchParams.get("shelf")||!!page.searchParams.get("category")||
    (page.searchParams.has("page")&&page.searchParams.get("page")!=="shop");
  let space,screen,host,card,photo,canvas,ctx,poster,sheet,view,enter,badge,logo;
  let complete=false,art=false,frame=-1,pending=0,late=false,done=false,failed=false;
  let orientation="",priorHeight=0;
  const smooth=(a,b,p)=>{
    const t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t);
  };
  const choose=(w,h)=>w/h<.69?"phone":w/h>1.26?"wide":"classic";
  const layouts={
    phone:{w:360,h:660,cols:8,still:"/assets/assembly-phone-start.webp",film:"/assets/assembly-phone.webp"},
    wide:{w:672,h:400,cols:6,still:"/assets/assembly-wide-start.webp",film:"/assets/assembly-wide.webp"},
    classic:{w:384,h:480,cols:8,still:"/assets/hero-assembly-start.webp",film:"/assets/hero-assembly.webp?v=portrait1"}
  };
  function request(){
    if(ended||!space||document.hidden||dialog.open||pending)return;
    pending=requestAnimationFrame(draw);
  }
  function select(mode){
    if(mode===orientation)return;
    poster?.remove();
    orientation=mode;view=layouts[mode];
    complete=art=failed=false;frame=-1;
    screen.dataset.shape=mode;
    canvas.width=view.w;canvas.height=view.h;canvas.hidden=true;
    const cover=poster=new Image(),film=sheet=new Image();
    cover.decoding="async";cover.fetchPriority="high";film.decoding="async";
    cover.onload=()=>{if(cover===poster){art=true;request()}};
    film.onload=()=>{
      if(film!==sheet)return;
      if(film.naturalWidth!==view.w*view.cols||film.naturalHeight!==view.h*(48/view.cols)){failed=true;request();return}
      complete=true;request();
    };
    film.onerror=()=>{if(film===sheet){failed=true;request()}};
    cover.src=view.still;film.src=view.film;
  }
  function finish(){
    if(!space)return;
    ended=true;cancelAnimationFrame(pending);pending=0;
    screen.remove();space.remove();
    photo?.classList.remove("take-hidden");
    document.body.removeAttribute("data-opening");
    window.removeEventListener("scroll",request);
    window.removeEventListener("resize",request);
    document.removeEventListener("focusin",reveal,true);
    document.removeEventListener("keydown",escape,true);
    leadCard.removeEventListener("load",request,true);
    space=screen=host=card=photo=canvas=ctx=poster=sheet=enter=badge=logo=null;
  }
  function skip(){
    if(!space)return;
    const item=card;
    finish();
    // Only the explicit skip link or Escape can jump to the store.
    promo.scrollIntoView({block:"start",behavior:"instant"});
    item?.focus({preventScroll:true});
  }
  function escape(e){
    if(e.key==="Escape"&&space&&!done&&!dialog.open&&!e.defaultPrevented){
      skip();
    }
  }
  function reveal(e){
    if(!space||done||screen.contains(e.target)||dialog.open||e.target===document.body)return;
    // Keyboard users can tab straight on to Help, navigation or the item.
    finish();
  }
  function draw(){
    pending=0;
    if(!space||!photo||dialog.open||document.hidden)return;
    const len=space.offsetHeight;
    if(!len||reduced()){finish();return}
    const y=Math.max(0,window.scrollY);
    if(y>=len){
      if(!done){
        done=true;screen.hidden=true;
        photo.classList.remove("take-hidden");
        document.body.removeAttribute("data-opening");
      }
      return;
    }
    const w=document.documentElement.clientWidth,h=window.innerHeight;
    if(!w||!h)return;
    const p=y/len;
    const ratioMode=choose(w,h);
    if(!orientation||ratioMode!==orientation&&(Math.abs(h-priorHeight)>110||p<.01))select(ratioMode);
    priorHeight=h;
    const {w:pw,h:ph,cols}=view;
    const r=photo.getBoundingClientRect();
    const frameHeight=Math.min(r.height,r.width*1.25);
    if(!frameHeight){finish();return}
    const end=frameHeight/Math.min(1,pw/ph*1.25);
    const initial=Math.min(h*(orientation==="phone" ? .988 : .95),w*ph/pw);
    const settle=smooth(.405,.818,p);
    const liveHeight=initial+(end-initial)*settle;
    const liveWidth=liveHeight*pw/ph;
    const x=w*.5+(r.left+r.width*.5-w*.5)*settle;
    const dest=r.top+r.height*.5-(len-y)*(1-smooth(.41,.805,p));
    const cy=h*.5+(dest-h*.5)*settle;
    if(!complete&&p>.23)late=true;
    if(p<.018)late=false;
    const motion=complete&&!late&&!failed;
    const f=Math.round(Math.min(p/.855,1)*47);
    const finalPhoto=photo.complete&&photo.naturalWidth>0;
    const mix=motion?smooth(.883,.929,p):smooth(.27,.84,p);
    const blend=finalPhoto?mix:smooth(.96,1,p);
    const crop=smooth(.51,.775,p);
    const edgeX=Math.max(0,(liveWidth-liveHeight*.8)*.5)*crop;
    const edgeY=Math.max(0,(liveHeight-liveWidth*1.25)*.5)*crop;
    done=false;screen.hidden=false;
    if(!document.body.hasAttribute("data-opening"))document.body.setAttribute("data-opening","");
    if(p>.01&&motion&&f!==frame||frame===-1&&(art||motion)||frame!==-2&&p<=.01&&art){
      if(art&&(p<=.01||!motion)){
        ctx.drawImage(poster,0,0,pw,ph);frame=-2;
      }else{
        ctx.drawImage(sheet,f%cols*pw,Math.floor(f/cols)*ph,pw,ph,0,0,pw,ph);frame=f;
      }
      canvas.hidden=false;
    }
    // Keep the original high-resolution opening still until the first
    // deliberate scroll. The contact sheet is decoded just once per layout.
    if(art&&frame===-2){
      if(host.firstChild!==poster){poster.alt="";host.prepend(poster)}
      poster.hidden=false;
    }else if(poster)poster.hidden=true;
    photo.classList.toggle("take-hidden",blend<=0);
    host.style.width=pw+"px";host.style.height=ph+"px";
    host.style.transform="translate3d("+(x-liveWidth/2)+"px,"+(cy-liveHeight/2)+"px,0) scale("+(liveHeight/ph)+")";
    host.style.clipPath="inset("+(edgeY*ph/liveHeight)+"px "+(edgeX*pw/liveWidth)+"px)";
    host.style.opacity=String(1-blend);
    // Resolve the framing before revealing any navigation over its edges.
    // If the sequence could not load, fade the still and the cover together.
    screen.style.setProperty("--veil",String(motion?1-smooth(.776,.883,p):1-blend));
    screen.style.setProperty("--fade",String(1-smooth(.035,.32,p)));
    screen.style.setProperty("--skip",String((1-.35*smooth(.05,.23,p))*(1-smooth(.52,.69,p))));
    enter.tabIndex=p>.69?-1:0;
    enter.style.pointerEvents=p>.69?"none":"auto";
    // Controls become operable when visible. Keep crossing gestures passive.
    screen.classList.toggle("release",motion?p>=.838:blend>.35);
  }
  function connect(next,page){
    if(ended)return;
    if(page!=="shop"||reduced()){
      if(space)finish();
      else if(page)ended=true;
      return;
    }
    if(dialog.open||document.hidden)return;
    const nextCard=next?.querySelector("button.card");
    const nextPhoto=nextCard?.querySelector(".picture>img");
    if(!nextPhoto||leadCard.hidden){
      if(space)finish();
      return;
    }
    // A dialog briefly leaves a fragment while the browser restores focus.
    // Keep its document height stable until the underlying selection changes.
    if(!space&&location.hash&&location.hash!=="#top"){
      ended=true;
      return;
    }
    if(photo!==nextPhoto)photo?.classList.remove("take-hidden");
    card=nextCard;photo=nextPhoto;
    if(space){request();return}
    if(!promo||!document.body||window.innerHeight<300||window.scrollY>4){ended=true;return}
    canvas=document.createElement("canvas");ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx){ended=true;return}
    canvas.hidden=true;
    space=document.createElement("div");space.id="opening-travel";
    space.setAttribute("aria-hidden","true");
    screen=document.createElement("div");screen.id="opening-stage";
    host=document.createElement("div");host.className="opening-portrait";
    host.setAttribute("aria-hidden","true");host.append(canvas);
    badge=document.createElement("div");badge.className="opening-brand";
    badge.setAttribute("aria-hidden","true");
    logo=document.createElement("img");logo.src="/assets/logo-13-white.png";logo.alt="";
    badge.append(logo,"MISIÓN13");
    enter=document.createElement("button");enter.type="button";
    enter.className="opening-pass";
    enter.setAttribute("aria-label",tr("Skip assembly and shop","Saltar el armado e ir a la tienda"));
    enter.innerHTML='<span>'+tr("Shop","Tienda")+'</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    screen.append(host,badge,enter);promo.before(space,screen);
    enter.addEventListener("click",skip);
    document.addEventListener("focusin",reveal,true);
    document.addEventListener("keydown",escape,true);
    window.addEventListener("scroll",request,{passive:true});
    window.addEventListener("resize",request,{passive:true});
    leadCard.addEventListener("load",request,true);
    draw();
  }
  return {connect};
}

export const motionStyle=`
#grid .picture:has(.gray-study){position:relative}
#grid .gray-study{position:absolute;inset:0;pointer-events:none;background:#08080b;isolation:isolate;z-index:1;overflow:hidden}
#grid .gray-study[hidden]{display:none}
#grid .gray-study canvas{display:block;width:100%;height:100%;object-fit:contain}
#grid .gray-study>span{position:absolute;bottom:4px;left:5px;color:#e3e6ef;background:#08080be6;font:570 11px/1.15 Inter,sans-serif;padding:3px 5px;border-radius:4px}
@media(prefers-reduced-motion:reduce){#grid .gray-study{display:none}}
/* Full-viewport field is inert, below the shop and its navigation. */
body[data-page] {isolation:isolate}
body[data-page] .m13-arena-layer{position:fixed;inset:0;overflow:hidden;z-index:-1;pointer-events:none;contain:strict}
#m13-arena-canvas,.m13-arena-atmosphere{width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
.m13-arena-atmosphere{background:radial-gradient(ellipse at calc(var(--m13-px,.48)*100%) calc(var(--m13-py,.4)*100%),rgba(var(--m13-mood-rgb,225,29,40),.07),transparent 47%),radial-gradient(ellipse at 90% 30%,rgba(var(--m13-mood-2-rgb,80,120,200),.04),transparent 54%)}
html[data-theme=light] .m13-arena-atmosphere{opacity:.32}
body[data-page=shop] #grid .card[data-sheen]::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(175px at var(--sheen-x) var(--sheen-y),#fff1,transparent);z-index:1}
body[data-page=shop] #grid .card{position:relative}
/* Product in hand. The former standalone hero stays out of the flow. */
body[data-page] .brand-hero,body:not([data-page=shop]) #shop-lead{display:none!important}
body[data-page=shop] #shop-lead{position:relative;min-width:0;margin:0 0 clamp(26px,4vw,50px);--lead-bg:#08080b;--run:clamp(62px,11svh,118px);--stage:clamp(346px,min(54vw,60svh),620px)}
#shop-lead article{margin:0;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(290px,1fr);align-items:start;gap:clamp(14px,2.8vw,42px);overflow:visible;border:1px solid var(--border);border-radius:20px;background:var(--surface)}
#shop-lead .lead-jump{display:flex;align-items:center;justify-content:space-between;min-height:44px;gap:12px}
#shop-lead .lead-jump b{font:720 13px/1.3 Chakra,Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;display:flex;align-items:center;gap:10px;color:var(--text)}
#shop-lead .lead-jump b:before{content:"";height:14px;width:5px;transform:skew(-10deg);background:var(--red-hi)}
#shop-lead .lead-jump a,#shop-lead .lead-options{font:650 14px/1.2 Inter,sans-serif;display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--text);text-decoration:underline;text-decoration-color:var(--border-hi);text-underline-offset:4px}
#shop-lead .lead-jump svg,#shop-lead .lead-options svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#shop-lead .lead-jump svg{transform:rotate(90deg)}
#shop-lead .lead-jump a:hover,#shop-lead .lead-options:hover{text-decoration-color:var(--hot);color:var(--hot)}
#shop-lead .rig-run{position:relative;min-width:0;background:var(--lead-bg);border-radius:18px;align-self:start;isolation:isolate}
#shop-lead .rig-run.assembling:after{display:block;content:"";height:var(--run)}
#shop-lead .rig-hinge{position:relative;z-index:1;width:100%;min-width:0;background:var(--lead-bg);border-radius:inherit}
#shop-lead .assembling .rig-hinge{position:sticky;top:var(--head-gap,58px)}
#shop-lead .rig-hinge .card{width:100%;height:auto;min-height:0;display:block;padding:0;border-radius:inherit;overflow:hidden;background:var(--lead-bg);position:relative}
#shop-lead .rig-hinge .picture{display:grid;place-items:center;overflow:hidden;width:100%;height:var(--stage);aspect-ratio:auto;min-height:0;position:relative;background:var(--lead-bg);margin:0}
#shop-lead .rig-hinge .picture>img,#shop-lead .rig-hinge .picture>canvas{position:absolute;inset:0;margin:auto;width:auto;height:100%;max-width:100%;max-height:100%;min-width:0;min-height:0;aspect-ratio:4/5;object-fit:contain;object-position:50% 50%;background:var(--lead-bg);transition:none;transform:none;pointer-events:none}
#shop-lead .rig-hinge .picture:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#08080b38,transparent 6% 94%,#08080b38)}
#shop-lead .rig-hinge .wish{position:absolute;right:12px;top:12px;display:grid;place-items:center;min-width:44px;min-height:44px;z-index:2}
#shop-lead .rig-caption{display:none}
#shop-lead .assembling .rig-caption{position:absolute;inset:auto 0 0;display:flex;align-items:center;height:32px;padding:0 16px;text-transform:uppercase;font:700 11px/1.2 Chakra,Inter,sans-serif;letter-spacing:.075em;color:#e2e3ea;pointer-events:none}
#shop-lead .rig-caption i{font:650 17px/1 Inter,sans-serif;color:#ff6873;margin-left:5px}
#shop-lead .rig-caption span+span,#shop-lead .is-photo .rig-caption span:first-child{display:none}
#shop-lead .is-photo .rig-caption span+span{display:inline;color:#c2c2c9}
#shop-lead .rig-caption b{height:2px;flex:1;margin-left:16px;background:#454553;border-radius:2px;overflow:hidden}
#shop-lead .rig-caption b:after{content:"";display:block;width:100%;height:100%;background:#ff414b;transform:scaleX(var(--built,0));transform-origin:left}
#shop-lead .is-photo .rig-caption b:after{transform:scaleX(1)}
#shop-lead .assembling .card{padding-bottom:32px}
#shop-lead .lead-offer{min-width:0;align-self:center;padding:26px clamp(16px,3vw,54px) 26px 0}
/* The small first-pose thumbnail fills the gap before the full poster decodes. */
#shop-lead .rig-hinge.is-waiting .picture,#opening-stage[data-shape=classic] .opening-portrait{background:var(--lead-bg,#070709) url("data:image/webp;base64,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") center / contain no-repeat}
#shop-lead .rig-hinge.is-waiting .picture>img{visibility:hidden}
#shop-lead .rig-hinge .card:focus-visible{outline:3px solid #ffc44d;outline-offset:-4px}
#shop-lead .picture>.trio-pics{border-radius:inherit}
#shop-lead .lead-offer .lead-options{margin-top:6px}
#shop-lead .assembling .rig-caption{transform:translateY(calc((1 - var(--built,0))*var(--run)*.48))}
#shop-lead .rig-run{background:linear-gradient(180deg,#08080b 74%,#0d0d12)}
#shop-lead .rig-hinge,#shop-lead .rig-hinge .card{background:transparent}
#shop-lead .desc{padding:0;display:grid;gap:6px;width:100%;height:auto;color:var(--text);text-align:left}
#shop-lead .desc h1{margin:0;font:700 clamp(29px,3.7vw,55px)/1.04 Chakra,Inter,sans-serif;letter-spacing:-.045em;text-wrap:balance;overflow-wrap:anywhere}
#shop-lead .desc small{position:static;background:none;color:var(--hot);font:750 12px/1.2 Chakra,Inter,sans-serif;letter-spacing:.08em}
#shop-lead .desc>span{font:540 15px/1.35 Inter,sans-serif;color:var(--muted);min-height:0}
#shop-lead .lead-offer .tile{padding:8px 0 0;margin:0;min-width:0}
#shop-lead .lead-offer .tile .cta{min-height:52px;font-size:16px}
#shop-lead .lead-options{padding:0;background:none}
#shop-lead .card:focus-visible,#shop-lead .wish:focus-visible{outline:3px solid white;outline-offset:-4px}
#shop-lead :is(button,a){scroll-margin-top:calc(var(--head-gap,58px) + 8px)}
@media(max-width:760px){
 body[data-page=shop] #shop-lead{--stage:min(calc((100vw - 34px)*1.25),58svh);--run:clamp(44px,8svh,78px);margin-bottom:26px}
 #shop-lead article{display:block;border-radius:16px}
 #shop-lead .rig-run{border-radius:15px 15px 0 0}
 #shop-lead .lead-offer{padding:14px 16px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 8px}
 #shop-lead .lead-offer .lead-options{margin:0;grid-row:1;grid-column:2;font-size:13px;gap:3px}
 #shop-lead .lead-offer .desc{display:contents}
 #shop-lead .lead-offer .desc small{display:none}
 #shop-lead .lead-offer .desc>span,#shop-lead .lead-offer .tile{grid-column:1/-1}
 #shop-lead .lead-offer .desc h1{grid-column:1;grid-row:1;font-size:clamp(22px,6.8vw,37px)}
 #shop-lead .lead-offer .tile{padding:2px 0 0}
 #shop-lead .desc h1{font-size:clamp(28px,7.2vw,38px)}
 #shop-lead .desc small{font-size:11px}
 #shop-lead .desc>span{font-size:14px}
 body[data-page=shop] #top .channel-ribbon{padding:7px 0 0;gap:5px}
 body[data-page=shop] #top .channel-intro{line-height:1.15}
 body[data-page=shop] #top .channel-intro :is(p,b){font-size:11px;line-height:1.25}
 #shop-lead .lead-jump b{font-size:12px}
 #shop-lead .lead-jump a{font-size:13px}
 #shop-lead .rig-hinge .wish{right:7px;top:7px}
}
/* In landscape the product, controls and the last frame occupy the usable
   height below the single sticky header. No nested gesture or scroll lock. */
@media(min-width:560px) and (max-height:520px){
  body[data-page=shop] #shop-lead{
    --run:clamp(24px,7svh,38px);
    --stage:clamp(160px,calc(100svh - var(--head-gap,58px) - 42px - env(safe-area-inset-bottom)),354px);
    margin-bottom:22px
  }
  #shop-lead article{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(274px,1fr);gap:clamp(10px,2vw,24px)}
  #shop-lead .rig-run{border-radius:15px}
  #shop-lead .lead-offer{padding:6px 12px 6px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 5px}
  #shop-lead .assembling+.lead-offer{padding-top:calc(5px + var(--run))}
  #shop-lead .lead-offer .desc{display:contents}
  #shop-lead .lead-offer .desc small{display:none}
  #shop-lead .lead-offer .desc h1{grid-column:1;grid-row:1;font-size:clamp(21px,3.2vw,30px)}
  #shop-lead .lead-offer .lead-options{grid-column:2;grid-row:1;gap:2px;margin:0;font-size:13px}
  #shop-lead .lead-offer .desc>span,#shop-lead .lead-offer .tile{grid-column:1/-1;font-size:14px}
  #shop-lead .lead-offer .tile{padding:4px 0 0}
  #shop-lead .lead-offer .tile .cta{min-height:44px;margin-top:5px}
  #shop-lead .rig-hinge .wish{right:6px;top:6px}
  #shop-lead .rig-caption{padding-inline:10px;letter-spacing:.045em}
  #shop-lead .rig-caption b{margin-left:8px}
}
@media(min-width:560px) and (max-height:365px){
  #shop-lead .lead-offer{gap:0 5px}
  #shop-lead .lead-offer .ct-row{min-height:21px}
  #shop-lead .lead-offer .ct-row :is(.ct-name,.ct-timer,.ct-act){padding-block:2px}
  #shop-lead .lead-offer .desc>span{font-size:13px}
  #shop-lead .lead-offer .tile{padding-top:2px}
}
/* The opening runs in its own viewport. Input and scrolling remain native. */
#opening-travel{height:clamp(268px,72svh,730px);overflow-anchor:none;pointer-events:none}
#opening-stage{position:fixed;z-index:21;inset:0;color:#fafafa;isolation:isolate;overflow:hidden;contain:strict}
#opening-stage:before{content:"";position:absolute;inset:0;background:#070709;opacity:var(--veil,1)}
#opening-stage.release{pointer-events:none}
#opening-stage .opening-portrait{position:absolute;top:0;left:0;transform-origin:0 0;will-change:transform;pointer-events:none;background:transparent center/contain no-repeat}
#opening-stage .opening-portrait :is(img,canvas){display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
#opening-stage .opening-portrait img{z-index:1}
#opening-stage[data-shape=phone] .opening-portrait{background-image:url("data:image/webp;base64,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")}
#opening-stage[data-shape=wide] .opening-portrait{background-image:url("data:image/webp;base64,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")}
#opening-stage .opening-brand{position:absolute;left:max(clamp(16px,3vw,48px),env(safe-area-inset-left));top:calc(clamp(14px,2.6svh,35px) + env(safe-area-inset-top));display:flex;align-items:center;gap:4px;letter-spacing:-.045em;font:700 clamp(15px,1.5vw,20px)/1 Chakra,Inter,sans-serif;opacity:var(--fade,1);pointer-events:none}
#opening-stage .opening-brand img{width:1.45em;height:1.45em}
#opening-stage .opening-pass{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(4px,1.75svh) + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;color:white;min-width:98px;min-height:46px;gap:8px;padding:0 13px;border:0;border-radius:30px;font:590 14px/1.12 Inter,sans-serif;letter-spacing:.01em;opacity:var(--skip,1);text-shadow:0 1px 5px #000}
#opening-stage .opening-pass svg{color:#ff5465}
#opening-stage .opening-pass:hover{background:#ffffff12}
#opening-stage .opening-pass:focus-visible{outline:2px solid white;outline-offset:1px;opacity:1;background:#0a0a0d}
body[data-opening] .pages-skip:focus-visible{z-index:25}
body[data-opening] .m13-arena-layer{visibility:hidden}
#shop-lead .picture>.take-hidden{visibility:hidden!important}
#shop-lead .rig-hinge .picture>img[data-final]{height:96%;max-width:96%;top:-2%;opacity:1;transition:none;filter:none}
#shop-lead .rig-hinge .picture:has([data-final]):after{display:none}
#grid [data-gray-art] .picture{position:relative}
#grid [data-gray-art] .picture .gray-final{position:absolute;inset:0;width:100%;height:100%;max-height:none;margin:0;object-fit:contain;background:#070709;z-index:1;pointer-events:none;transition:none;transform:none}
#grid [data-gray-art] .picture .gray-study{z-index:2}
#grid [data-gray-art] .picture .gray-study>span{display:none}
#shop-lead .rig-hinge .picture .art-note,#grid [data-gray-art] .picture .art-note{background:#09090dc9;color:#eeeff4;font:580 11px/1.2 Inter,sans-serif;border-radius:5px;position:absolute;left:8px;bottom:8px;z-index:3;pointer-events:none;padding:4px 6px}
#shop-lead .rig-hinge .picture .art-note{left:auto;right:8px}
@media(prefers-reduced-motion:reduce){#opening-stage,#opening-travel{display:none!important}}
@media(prefers-reduced-motion: reduce){
 .m13-arena-layer,#shop-lead .m13-assembly,#shop-lead .rig-caption{display:none!important}
 #shop-lead .assembling .rig-hinge{position:relative;top:auto}
 #shop-lead .rig-run.assembling:after{display:none}
 #shop-lead .assembling .card{padding-bottom:0}
  body[data-page] .card::after{display:none}
  body[data-page] *,body[data-page] *::before,body[data-page] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
`;
