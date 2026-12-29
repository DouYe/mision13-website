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
      poster.src="/assets/hero-assembly-start.webp?v=orbit6";
    }
    if(!atlas.src){
      atlas.decoding="async";
      atlas.onload=()=>{
        if(atlas.naturalWidth!==8*384||atlas.naturalHeight!==6*480){failed=true;update();return}
        ready=true;schedule();
      };
      atlas.onerror=()=>{failed=true;update()};
      atlas.src="/assets/hero-assembly.webp?v=orbit6";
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
  let orientation="",priorHeight=0,heldPhoto;
  const smooth=(a,b,p)=>{
    const t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t);
  };
  const choose=(w,h)=>w/h<.69?"phone":w/h>1.26?"wide":"classic";
  const layouts={
    phone:{w:360,h:660,cols:8,still:"/assets/assembly-phone-start.webp?v=orbit6",film:"/assets/assembly-phone.webp?v=orbit6"},
    wide:{w:672,h:400,cols:6,still:"/assets/assembly-wide-start.webp?v=orbit6",film:"/assets/assembly-wide.webp?v=orbit6"},
    classic:{w:384,h:480,cols:8,still:"/assets/hero-assembly-start.webp?v=orbit6",film:"/assets/hero-assembly.webp?v=orbit6"}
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
  // A cached sheet can beat the high-resolution photo on a slow connection.
  // Keep the same final pose inside this card even after the fixed layer exits.
  function holdLastFrame(){
    if(!complete||photo.complete||photo.dataset.final!=="red"||heldPhoto===photo)return;
    const still=document.createElement("canvas");
    const {w,h,cols}=view;
    still.width=Math.min(w,h*.8);still.height=Math.min(h,w*1.25);
    const ink=still.getContext("2d",{alpha:false});
    if(!ink)return;
    ink.drawImage(sheet,47%cols*w+(w-still.width)/2,Math.floor(47/cols)*h+(h-still.height)/2,
      still.width,still.height,0,0,still.width,still.height);
    still.className="arrival";still.setAttribute("aria-hidden","true");
    const destination=heldPhoto=photo;
    destination.after(still);
    destination.addEventListener("load",()=>{
      still.remove();
      if(heldPhoto===destination)heldPhoto=null;
    },{once:true});
  }
  function draw(){
    pending=0;
    if(!space||!photo||dialog.open||document.hidden)return;
    const len=space.offsetHeight;
    if(!len||reduced()){finish();return}
    const y=Math.max(0,window.scrollY);
    if(y>=len*.86)holdLastFrame();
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
    const settle=smooth(.405,.776,p);
    const liveHeight=initial+(end-initial)*settle;
    const liveWidth=liveHeight*pw/ph;
    const x=w*.5+(r.left+r.width*.5-w*.5)*settle;
    const dest=r.top+r.height*.5-(len-y)*(1-smooth(.41,.776,p));
    const cy=h*.5+(dest-h*.5)*settle;
    if(!complete&&p>.23)late=true;
    if(p<.018)late=false;
    const motion=complete&&!late&&!failed;
    const f=Math.round(Math.min(p/.855,1)*47);
    const finalPhoto=heldPhoto===photo||photo.complete&&photo.naturalWidth>0;
    // Compositors can scroll the document before the next animation frame.
    // Never show a fixed and a scrolling figure simultaneously. At the seam
    // both views already use the same camera, framing and assembled pose.
    const transfer=motion?Number(finalPhoto&&p>=.883):smooth(.28,.615,p);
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
    photo.classList.toggle("take-hidden",transfer<1);
    // Attach to document scrolling before the card surface appears. The
    // compositor can then move the artwork and price together between draws.
    const docked=p>=(motion ? .776 : .535);
    screen.classList.toggle("docked",docked);
    if(docked)screen.style.transform="translate3d(0,"+y+"px,0)";
    else screen.style.transform="";
    host.style.width=pw+"px";host.style.height=ph+"px";
    host.style.transform="translate3d("+(x-liveWidth/2)+"px,"+(cy-liveHeight/2)+"px,0) scale("+(liveHeight/ph)+")";
    host.style.clipPath="inset("+(edgeY*ph/liveHeight)+"px "+(edgeX*pw/liveWidth)+"px)";
    host.style.opacity=String(1-transfer);
    // Resolve the framing before revealing any navigation over its edges.
    // A late sheet gets a short fade through the backdrop instead.
    screen.style.setProperty("--veil",String(1-(motion?smooth(.776,.883,p):smooth(.535,.84,p))));
    screen.style.setProperty("--fade",String(1-smooth(.035,.32,p)));
    screen.style.setProperty("--skip",String((1-.35*smooth(.05,.23,p))*(1-smooth(.52,.69,p))));
    enter.tabIndex=p>.69?-1:0;
    enter.style.pointerEvents=p>.69?"none":"auto";
    // Controls become operable when visible. Keep crossing gestures passive.
    screen.classList.toggle("release",motion?p>=.838:p>=.66);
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
    logo=document.createElement("img");logo.width=540;logo.height=318;
    logo.src="/assets/logo-13-white.png";logo.alt="";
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
@media(max-width:760px) and (min-height:521px){
 #shop-lead .rig-run[data-portrait=base]{--stage:min(calc((100vw - 34px)*1.25),clamp(265px,calc(100svh - 435px - env(safe-area-inset-bottom)),56svh))}
}
@media(max-width:760px){
 body[data-page=shop] #shop-lead{--stage:min(calc((100vw - 34px)*1.25),58svh);--run:clamp(44px,8svh,78px);margin-bottom:26px}
 #shop-lead article{display:block;border-radius:16px}
 #shop-lead .rig-run{border-radius:15px 15px 0 0}
 #shop-lead .lead-offer{padding:8px 16px 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px}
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
#opening-stage.docked{position:absolute;bottom:auto;height:100vh;height:100dvh}
#opening-stage:before{content:"";position:absolute;inset:0;background:#070709;opacity:var(--veil,1)}
#opening-stage.release{pointer-events:none}
#opening-stage .opening-portrait{position:absolute;top:0;left:0;transform-origin:0 0;will-change:transform;pointer-events:none;background:transparent center/contain no-repeat}
#opening-stage .opening-portrait :is(img,canvas){display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
#opening-stage .opening-portrait img{z-index:1}
#opening-stage[data-shape=phone] .opening-portrait{background-image:url("data:image/webp;base64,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")}
#opening-stage[data-shape=wide] .opening-portrait{background-image:url("data:image/webp;base64,UklGRuAJAABXRUJQVlA4INQJAADwMQCdASrgAIQAPp1Kn0ulpCKhpnH66LATiU3bq8BlRIEfef2TCnthuaecn5gHOL8yP6+erT6KvQA/oH9r60v0APLj9kb+3edNqtniT+p9unQiCJ1pPwbjX5EfJHKDuwIAvyr+48TGkd0BPFjz+foP+99gcpYKlDgWvbcvJxfuYYq4MHK3IR/6Rd3lBCHXtX/WWh9Lp+njxG0NoHEXmuFp92vbP+jpnDalntisKSvWXWXfSNTQjW97VQONv55/Rya6xUKO2eQY03YJnT78VFa6Qz8RE3pIqu67LUXA+XkkrjjKEerDQRz24b1Jfdl79Gwav1dKNW8jvcJqf/gWZyG+aEskX2qfKPUWFWXU1ByrnyeQhDnvXnbkZM++NmOoPGuIMR77YUvmYg1H+KitYRI5ix0Qmx3kzpVR1f7raExH0aEk9Xd5piW9sbwH6+IAr2c8XvdFLw9C4j/evTwu7+wNOs7kiUcDvSe+QJ377vRtN8SP3Qg/0ilp7OuHrZtVv+pIrTv9KsB22LwYW/94DVAsZY1i6DYwsMAA/voOKCJq0kIZWGT7NFRBNRsi5JM0aJ9fULgVLg+ylLuyLfZl+XGoFHJtCwgzqpc8uSQTZZ7EBxl/cjyAsRwGvMfk+Bj/UbNYi3TG9lhdoor9kV+ElS7kH0nBM4hpkxWfdkny1UiZ51QFzTX33h31yQYmK5sMmxdQIDK1aVubR8MRfgsEzK36LVRtZX1GRSl0YWjY/aDw7oXBsCDcNEt8w7eEDoOf188RtzJl8El26Hb4y3DDSkPL/q4JqS1Z60+VSeSbMj2BjfXPMdgShQ+i0mCbsK5HrZewHBDlsqwzOHw9BbjCVdVJAWOef5IiL+XtMVgVoabmRZ1/0x94H3i25QgIofCrZP7x/DFx7tMWsjE7SQufqcVaZd9WAxoNqsRJmrYHsYbwHRgG7t6N0beOlH5KVwKDTc/YDr6XPio8nSwMvYz5kZsq2Om7Zs/RlilTawK3GBFdK5B5VTOegBVxW8Ge1ZVwQN/2ZKk+AWASySrFnF0lS8pvpicS69DC0+H4dw2HnJHHoWiWCqF6n0pmNm+5+I27oTIOjgSLEOgO20TgLidg7D2onXof5VYw8Jb4zxGoUsvQ9SKIK0ccfjjLmFj4PMKphrExu5UhY5o6vOQOmHH4nCfLCd0vheSqWEVEB7R6+A0Z60dGZDefKRHuqHLo2i2tp0pebTZ/sVJSX9XkTGoUER0zYWXx1JuovaApVLlnPXtJcKle2X/mMBEQNp3o8+/segXh/4lb806Xbqx/MDrs+do92+5kBiU9C7YDhSuZ1cRWAjv+WO1sYYKm33ttGfssicGITptQfTPaFSeYp3vR3QHnjIT3MNh6CYG5Ra4PZRa+drA8xGvF0zuMsnRtkwSDfUpUq48FqAA+S5ciDX5lasqfxi8iK3TIJ+D7DCsGLhodC+qP1wa1ruh+2ucnFWptbFDfvrgUss5e4E3lrSDAdzSpKr2h07jxwORJt1zcQY1gcUe2zUb+o4Ph3UHaDjPAzLMZA4WaEbf/eRlRbvzpXsrprLZa3gipmEuxJCamRN2IXmylmehKITaxw9YtE4SvULp2aSk02IdmjPWpdth99xgNosGBymrfzwn5qHB8+P68WagQK/J45ktDf2ORi8SM9WoAEglalSKLV1qefZ252iDy8KOHT9o6NYxg+G4Vlmb1oV7A6osvr9WUMD020DFkSrJauTuAQDhMNDHuh7Z3492wEQqFMvRK7nBLzt9q8Pd0EmhDLIU2E/3AtE8plim0bPJ+02znqMmowISx0Hq6JNb8lQAcpOi3ccNHaEtZaxpR7EpF40HKydVWEK1trtvuMqkJqEK/KxW8w1wL7ZTZabtCyb8KNYofi07eyJGPu818NYsnH7Wf/70C6EfDjr6HtJhlBdgtzkGB6LKXT4sClCcWhYBj1avlIzn4y94XylrFhEglom6A3cPzsbxiAGbpXHOeDeeKR7Bvlp61JyCbi67OP+P+iV3AhFPElVL6h+4oHRXOd7pAXNJ/1FlAfqdqJ94bQdl1GuC9qQtioj8zJEvm/qdtE3mpaFzSnBsqkMsp05ZzQRAQZreV4GWu/Cll2XyABDNyUVtfNvN3Y7etfy3fWI3TKO7xwjiUW7Fy2SbMAzXlqlYLnP7nXAdoO6drGWCMy2oZD4rTNo3h2KNWQegAkixDDSHyh67vv7hHN9CoToLOd+oYw6qv/NrIy6QeAbyVO8a9FnnG4Zr8JNtZpoJwchvD0CnZXSVOC7CMmGOmC90hXNsFQc+w5dstq9HHu9L+P3k8Fp4APAG8q5XdekHtYKW/vn5TLeRo/Y3ujlTaV5XZPq7MpQiuhN7/ZWFBxpOAer5EiC1uUNdPrOlLiyb1NrSjMOuhL1hbPsmwI2RFQymB+Q6cKiMG7EVCPr/4+UOSXjW8RrQ+US2kBNhRSckf9uwJFDOsUKZ1ttzxit2+8FZmS3+N9qkKeU4d7hNau9riNzaJGh9wwCR5/2vIIaY0NnScWp7hpMpGgYp+GCTm58JuFcWMiP3OGyuW4HjqBTf0VT/wgWdqKw7Xo6mk6gXwJZamW+eQUALRkyudN2T/q89pzuR/PuxI2oYgx/qmiBGsT41+CgCzI0lZ08/TSgaVv+703IxUCfwcA8sd+g3qlRrR+ZxuBFwu0gb7ZSKm5aclreEbI/HPFKwm8+aN8NCbxEzR+oW3lRS4uc2f/dLR7zdYs5Nm+QQFOzmQhdN++ZzckgnKZhCmHL4yR9FUtv0GwPO+rjD652800dJDl4+59tFqRoTvHmH04riq8DT0TrKINSMYLTL8YUQHaMGCzE1jCmoufeWn3ymb+ZfigDMEe7RGZlArDebqoTX36UGRRzo4RFAEUjZ3l5k3DzsPYH0PdZ23vP0e0lhiTS+BCPiVrlU4ZtFHjlmykrYz3HnJEcxYUSE/1CFrUDPvFs4pRWKrE7wwaQMxt2gGRkjwjpQIABS0oBk3ejMSsjGq1I7U9LHRbY3oONaz9n6k64Q8App3QZn0FRv4iWJYAkxaMoYsTa5sXdRHaC6xdiiD26WeWpkI+Ik62MowcNxfvWH0xI3OVOEh77sdsiB1CSi+fHtpyhu4PQ7qjprh64bOwu6Z0ObxPLBGtLIfwVmHsoHV6pJkiCfIFLGAVOHKCBXziHvCQhuo6DIq41+cIbwqoLksUOro6i+0y1V8lxQtT/1ZZOemN7rPuhdk8qgo+oOPerrSnbj+0XqYxAz3/Aas3It6/fGB0t2AqGxXQqdBZekCc0kSj6c8QrTjECFIcIIuGIXmqjNhoPkMv1QAcmFOXg9J9UAZhqfg8zbMKBHmLWkYLkAAAAAAAA==")}
#opening-stage .opening-brand{position:absolute;left:max(clamp(16px,3vw,48px),env(safe-area-inset-left));top:calc(clamp(14px,2.6svh,35px) + env(safe-area-inset-top));display:flex;align-items:center;gap:4px;letter-spacing:-.045em;font:700 clamp(15px,1.5vw,20px)/1 Chakra,Inter,sans-serif;opacity:var(--fade,1);pointer-events:none}
#opening-stage .opening-brand img{width:1.8em;height:auto;aspect-ratio:90/53;object-fit:contain;flex:none}
#opening-stage .opening-pass{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(4px,1.75svh) + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;color:white;min-width:98px;min-height:46px;gap:8px;padding:0 13px;border:0;border-radius:30px;font:590 14px/1.12 Inter,sans-serif;letter-spacing:.01em;opacity:var(--skip,1);text-shadow:0 1px 5px #000}
#opening-stage .opening-pass svg{color:#ff5465}
#opening-stage .opening-pass:hover{background:#ffffff12}
#opening-stage .opening-pass:focus-visible{outline:2px solid white;outline-offset:1px;opacity:1;background:#0a0a0d}
body[data-opening] .pages-skip:focus-visible{z-index:25}
body[data-opening] .m13-arena-layer{visibility:hidden}
#shop-lead .picture>.take-hidden,#shop-lead .picture>.take-hidden+.arrival{visibility:hidden!important}
#shop-lead .picture>.take-hidden~.art-note,#shop-lead .rig-hinge:has(.take-hidden) .wish{visibility:hidden}
#shop-lead .rig-hinge .picture>img[data-final],#shop-lead .rig-hinge .picture>canvas.arrival{height:96%;max-width:96%;top:-2%;opacity:1;transition:none;filter:none}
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
