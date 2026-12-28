// These scroll frames use the studio's articulated Dummy 13 by soozafone
// (CC BY 4.0). The product photo is the final still. All controls, options
// and pricing stay with the real catalog. No time-driven playback.
export function motion({api,main,leadCard,illustrate}) {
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
    sheet.src="/assets/gray-assembly.webp?v=1";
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
    if(p>=1||deferred||rect.top>=window.innerHeight){
      if(overlay)overlay.hidden=true;
      return;
    }
    if(!overlay&&!build())return;
    const f=Math.round(39*Math.max(0,Math.min(1,(p-.09)/.739)));
    if(f!==displayed){
      ctx.drawImage(sheet,(f%8)*320,Math.floor(f/8)*320,320,320,0,0,320,320);
      displayed=f;
    }
    const a=Math.max(0,Math.min(1,(p-.85)/.15));
    overlay.style.opacity=String(1-a*a*(3-2*a));overlay.hidden=false;
  }
  new MutationObserver(sync).observe(grid,{childList:true});
  return {sync,draw,inRange:()=>!!target&&near};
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
#shop-lead .rig-hinge.is-waiting .picture{background:var(--lead-bg) url("data:image/webp;base64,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") center / contain no-repeat}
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
@media(prefers-reduced-motion: reduce){
 .m13-arena-layer,#shop-lead .m13-assembly,#shop-lead .rig-caption{display:none!important}
 #shop-lead .assembling .rig-hinge{position:relative;top:auto}
 #shop-lead .rig-run.assembling:after{display:none}
 #shop-lead .assembling .card{padding-bottom:0}
  body[data-page] .card::after{display:none}
  body[data-page] *,body[data-page] *::before,body[data-page] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
`;
