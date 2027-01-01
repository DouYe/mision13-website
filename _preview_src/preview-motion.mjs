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
      if(!active()||reduced()||document.body.hasAttribute("data-opening"))return;
      if(!lastTime||now-lastTime>=32){
        drawFrame(lastTime?Math.min(48,now-lastTime):16);
        lastTime=now;
      }
      if(now<until)id=requestAnimationFrame(frame);
    }
    function request(){
      if(!active()||reduced()||document.body.hasAttribute("data-opening"))return;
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
  let raf=0;
  function connect(){
    passage?.connect(leadCard.querySelector('.rig-run[data-portrait="base"]'),state.page);
  }
  function track(){
    raf=0;study?.draw();
  }
  function schedule(){
    if(!active()||reduced())return;
    if(study?.inRange()&&!raf)raf=requestAnimationFrame(track);
    if(!document.body.hasAttribute("data-opening"))arena?.scroll();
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
    tag.textContent=locale()==="pt"?"Ilustração 3D":locale()==="es"?"Ilustración 3D":"3D illustration";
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
  let orientation="",priorHeight=0,heldPhoto,mix,keys,density=1,start=0;
  const smooth=(a,b,p)=>{
    const t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t);
  };
  const choose=(w,h)=>w/h<.69?"phone":w/h>1.26?"wide":"classic";
  const layouts={
    phone:{w:324,h:594,tw:1792,th:2184,path:"NTU1NTY3Nzc3Nzc3Nzc3NzY0MiolIB0bGhkYFxUTEQ4LBQEBAQGXNz9JZ3GBc0UZCSFBcQERYXOPybsvfxWPdxNZSZP5WQMVdyn36yvFcXkXA7PDcTll+3HxG91LYX8N6auTN18fS1OR8eFvMYGLZ1nnl0+Lx2c9n/m1gxutl7Hhww89WdWRkYFDkX9NX2uPlzWh+Zl5k/81nw8Z7yeh7UtprV+p76FJu2utkR3PS+fPofHdj3EXwd2x3eNdDT2lyU+tkY3ZKfcrAVspfV2DFZMtUynVr8mx7/NfucUb5Rsvic9h98/XKa3bxyO7nys7HbHN6QHVER0v3R3b7UEJlcNlYdE3K+M5PcGxhQPDswWpmfdzxZNLzynj6c+B4/9Bh3cncy2jhzv5wVcBZSd12WNhWdc/f/dpox0JJZkle6HvT6n3s1NvPaPbuRMB84+9G1mR/d0joWGZZeEJJXV3Swefl3u3N4/Lx/dxezfLxWHbXzcjn3dJFeWHqy8RGzV52R0lyaVld6+n+Wmn1aMjbQFRq8eTHQl74xdzVY9He5nVQYmhR+H5k8n5QbMnn3PTZU3viz2RTdmJf/GL2XXzp3OvFSlt8UUv96tjx41hh1XLywG3q+11QVmJk+N59bVPPzmvoWNjy18NrX/lwa/xJaUF/wHT6Y2nNYfnhR/7FWHpmW27UZ8BFRORq8E9UwdZ6elTn30JK4tpAwGLG7OFFUnTr6tJmystURth671L30e9RZ1Tu4Mj072XMdWfe1tL0+fnu3cpJ0UjlTWVZ7M5v1lrPXdvswFVydGvd8cro4M/CVWvD+3lpe8DxTtPDaE9J01R3w1jawMBT/EFCbEfJ1exE5lFw03NOWEZv3tRl6n7JYN7Hz+xycsjabvVC3PThcF7YwGha8VpTW/TJfMnOSP1t711j/M9Rcfn3T0z85FxKYMBjQGHy+MHJ0EdBUVj7e3tAS1nJ7kvrdX3U72Fhfuh8d2BIU3b+6+zNYc/ZTGXkU/PS18NFX3zDeFrj785r+EB+cvng01bJ4Nry8M7lw8bLX3v5xEL300rKbHx60mJtZVrsfkVS//ZRd1n5ROzTRU5+aXX0ftvIx9NlTmztSuZBVXZyQmb1U+lA50RR6/3KV+NjyWnoSFTM93H+Y8F310pMa1ds9cD7YWBK6+zmZlZ/9etkQlVuZeh73EBzaEVH1GVZ2HZOSvtOScFu+ExHZ9lmYN5oWnnX8FFZVXNG2+BvWffe40j75/DWS0pB2sDk5Vve8HZ52U5Bx17g1X1IUnv0XvHS897x7GJ7fH3AX+p48s3++f1vdNN64lHl2PRVRPdYUWz4wVVs8HVPV8nVx2JyX/Bc7fHu9118Zkvob17T1EzL6EZc0F3G28NqRUPbwF1QyNtF5lbKb2RdXOnp2FXNbuBQb17AQs7gyMDTZndV3MbiY9HmaO7JRvHlQHxs9cPeZEvt6u1N4kx6+er95uRe9+fj18h4yN7ISMBs0u3jef9ZVlfDwEx0dlDkRmz1QHZx3+/AZudv23zgdeF+bfFs49lmbt3EeOni6PfnxPZr0/dbbtnIXHflUXX+cGRrROj1fPxUY97rR0FRSFn978jMX0ZN//fUU0vP7ODZ/d/b0G3YXtH24XvmUV3rQMBr2G3SaFZFX9FIRtluYcl+xsrBfnb/eG1e+OB8Z+1v6GDNd25VU8z/22T9adhVYnX2eErb5UfTztT4WO95QHngb/ZSzkh8y2/4z2XIeFH8RXrF/PVIW9TeRO3DQ8zpT9hmwE1qa3PEaNBx12Nn5nHO4+5n/O1BTG/68OzWbPbvWshi2dX3QsNiVfvMbtnz1H3dVdtG7W7G5OHWz1rj+n1Dx1fr9kBNwEBAU+5TS2Rg2HjX71/vb3XAefNEJX1kxYRMvZxU3GzEfESkNESEdHx8hEQFhWzEdPy9rDSFrAWlRISElTR9LQTVPWxFvARtVYQUvWTERL2EvZxU7MR8RKzk/HREhHyEfEQErMR0xH2tREWE5Wz1VPVExIWVPSVtbCx8PUV9XEREHCwkFPRsbP19fMTFhJ29hbR9fT0EdD10PWVthJQ8xSxEJV19PUSElHVtPa08/bz89BTEvOVEfQWFVSxdfOWU9H19fPw9TTz9vXz8PFU0/DxltaUsBC08/ay9VCU8fXyEvTRUDXWsfGwstYVtvSWFVMUVrHy8dbSUvXyERb28vHwMdaSsPDRs7BVMTQwcXAwFbHzlvLw9VJVEbAxldNRlVUzFbaxUpQ2lvLWktAx9ZOylBEWE7X0EbPS9LC1FfYwddS1sva0tLHxsTJ2FpM28RRQtBRU8rKzFBMwMNHVEvD0cjGVFVY0U1RQsLKwtZWUVrU0M7C09ZKwM7Aw0pKWkHL2tTDWFJYxFdKxkpawkrXTlPSWNFPWtvDTtLCz0rKxVDOUljGyM7Iw8tKVkvOUdZYyMxOyUbZRMJOU0BATsNZQ8NQWklQTsfS08hWSlpLStLK1trW0lZZTlRaxlNA1svMSkLO2VhMysRRREjB2s5OxUVJUk7V2lvNW0ZU20hP2ljYTtHSStjExENIV87YUtLbQcfLU81LRctPRUTM00JKRUZF2kxTzctN2NPKzk3aUlRWwNrTTMdJVsBHT8DEW0pHVETAw0HEy0LbxcTQVFNOUMrQ1NJGT05FRUbF0E5XzdpDyszLV8zD08NJU0dQTFLCTtDMwsJLUcNNw8vQysdPQ1pXUNZDStPDQM7CxltMz9HV1cDByk3Yw8pOTdPMR85X0dNEVERS0ETVwFjCUUVCUFNCT0BGxcbExsdDUs7CykTORsRYREZb0dhC2FnJ2NBWTlTE1FrRwEJPRtpXxsREwEFAwMJXR05F0tbK2k5GVktAwEbT1k5KRFlbSMLD0lPUQkvFQUzaQlDLW8fMwlBOzshGxUhKxkPTxFrKU1bY0k7QykzMydZOS1hazdNMQUxG2UbOS9jb0EJJRU5bzNnVV1hDztPUT0rISNhJSFhV1lTOQVDCx0/WzlNR0EHSwVNTVtrOWknK28XazEBCSlZBRU/LzlnXxtTHx8rWVEbMWcnBx9faUlNRSdZO2VbEW9lGUUNUQ01A09bOVkpBUlLQQFjX0UxFRsPWUdZa0dZIy1XWxVRCU0Pa1dJSx0tWQlBUVNvbUsdLVlpG2UHaWE5LRtTTzk5Y2kzLU8vV1tjBSkzKWFTEwEVMzELJUUbLS8ja0ktF1EraRsDaVtfYWFrPz0JOWE5MR8fSTtZOQsBUz8fAQMpBU0haw9RXV9ZXSEXT0dHVyEDWR0lKSk/WTstOW8bKU8/KVsBAUMjUyUvb1dDMz9RVSlJX09JaSMnBS89JSsPGxVJbxMLKwkPZ1MzSVM5FSsjYwM1QVFNVw8jD01dMSNZRVE9JU8LawE/DzcTYwkBY1kzawVBXWNREw9BM0U3MT0PSS8hZ20pIxtTSUkfKUdbARFRMSkDZTdBQQdLEUFvRSkrF0M7Q0UFM0NLBWsDGUsLS0FfSzsjCRFJOSMtLzUjB0EhS2lrCxNZGwdRSydPHyMRWz1ZWRMRMy8fZzMFMSklIxFrMQMJB1k5V2sLazlBPz1DCUs7JwFbK0sZOxMBRSM7X10xY19HT1cLO0MPSz1JW0FJK0lPX11ZM1FvNSsrJVNJWQkVUWsxPVEdLQtZJSMdGU0pUQtJAwlTOzU5JT0zET1ZExsxaQMLCUkbCSkhATsJCQk5DWlLCSFRL10tWV8XYQEBGHfYV8h4ddf35+foGHhYdoeoeHeoVvh4eHa4GHh4WGdnpqdoeBh4eHfnqGdod+hXyHhV2Gfod+hXyHh1yAf35+gYeFh3ptZXqHh4WHhYeHgWuHh4Z2a4eHgXp1fnWHh4d+hoeGfHyFhl1/foeHfllofniEgYaFhYCHh3R/h3qGhoZreIZ4hoZ2h2CGgISHgWiFhoeHcoV6f3qFf4aFelaAhmiAhoeDfll0hW1+ZX+GhYWGg4WGhYaFhX54hYWEhYGEgHaFb4F/YGhcf4aHhXpyUoV2hYGEhYd2hXxqYFl+hIVlhXp+hYWHg3+FhYWDhYR8hXh2hH6Dg2N+fl1dhIV8hWWGUnGAZYOEh3KEfoOHeoR+hGBbZYWEeoOAhIF8h12Ah4WHgXpvhHqEf4NoX3iBf4F6WYWEg1SDaGCFgGCBgGg8eoGDh4Njel5rhYZ+g4RjfoNyfnJ8fIR4goR+eINWhHh/aIFdhF16aIFcfoZ6g16AhINjeoRCSYR0dodchXyDfoV2XHh6doF4dnZoYG2Bg3yDfGOFenx0b3SFfF1dgHZgeGCDTnx4cIB8ZXKFPD2EcodZhXhlhHxtaHh2gVl2enptgX5ta4RtemB8hYB0ell+Y112Y3JrY3R2fIFySnJoeGiEb0hFhHJ4h3+EVmt6aIR6XWtZeINvdmuBenh+b2WFYHp+WXhgXV16dG1yaHR8gG9OZXRyZXaEaG1JPYRyeodjeH+EVnhlg1Z4aFmAa2t4foN4eoV+cmNjWXxdeF1gdHxlbXJyfE6AbWV0aG92g2VvRjyFenJ4X4eAdlJ6Y4OEUmJ+WX5laoN2eHiFfWJddFl4ZXpddnxtZV1vdE5+Y35odGtvdIRob0Y8fIV0eF1SgHqHcn5jg4RSYHxZX4R6a3Z+hGB2Yll2dnpoXXR8Y2NSbW90gFlrfnRyanSEY3I9PH6HdHhZfFGBgGuHYINdhHhZWVJkfHiEaIR0YmBdeHl0UnRdfnhjbW90b4BtVXJ+cmh0g2VvPDh8h3p2VnxOgIFohmVjgXxZeIOEeINSVl1ndE5hXXZVeIByXWRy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Hj0wbRcdHTM1HB74FzszIxQrDykhLRI8MSUaMmsYHDU29RsfLxYfPREsKSYjEyE9GSs4EWkWHjfzNxkbDhUtPSUtEiIkKxkvHzoTaBca8DgMNS8UGSESMyIfKSUZPBQcZRkN6y80GRI3IhkpIDgUOxUeG2PoLTIlGA8bHzgUORsSGRs5Y+UoKBcQHBk4ExIuGThj5yYqERwTFCsaOGPmKCQn5OTkDBkOGgoMMBgYGRgWDBALJxsLDBsPIwwMCiUWDAkPDR8bJiAKFgsLCxkbDR8LGQ4ZChAxDhgMGQ4aDAsxFxgYGRYMEAscJCgbCwwPDA8MCxYmCQwNHiYKCxYcIBkgCwsKGQ0KDhoZEA0xGBgMDBgyJxkdERYNDg8XCgshGAobDQ0NJh0NHQ0OHgssDhcRDBYnDg0LCyIRHBgcDxgODxs0Fw4mFw0KFRk1IQ8kGSkYDQ4QDRQODA4OEBAZHBAQEhEWEhcfDyIWGCwmMRgOCw4bIjkRHxAWEBAKHg4aJis2GBIPKBEbGQ4PDBUYDw8QFREUGRAdHxIYFRQqGBgwMRIPGg8oDToiFykVEwkiExgUChsRGRMsMigRFBsVFxMWGgswFwkOCxYbIxIbFBcVJy0dFhgVHDQQERU3FSYsEBcsFRcoVxwWFQoVKhsuJRANGBUTKhgUIRkiGhkSHRUTGB4UNxIeGCYWLxIwGyYWMhgMGxUtFxIVKhsRVIsSIB4JMg4aFBkQHjEcHB8WHR8fJywkFhUZFBkqDxsaICMgERowLxcfKx0rFT0aHSIXGigiEH+xFCEKNQ4eKBQaIyYdHhY0HhscJBYZJCURJBssGQ8XIRwyGCowHyoiJSohHxoWIkAhJh4nEiOcwhMiHQoXEjYlHCcUGzAkNh0VIx4lFRsdGCMpDysbGDQdKy8uGyAkIichGhcjPykhIigfEyckrMYSIhwJKR0YEjccKBU3HSYzFyUlHRgUHRsQGCIqKjQaMB4uLCAaKSQiIhk+FyQoIScjHxQoI7TKEBshHS0KFx85HCkVEjkqGDQYKCYUHxwdERkrLiA0HigbLh8ZIykuIyE9GCoYJiElIyATJyO80BoOIR0wOxccCyIYKhUTOiwaNS0TGyYfGBIsHyszHx8cJi4gGSoqOyMjIRc0JRghIiYgEikixdUYDCAdNBo8FhclDCsVMBMdMzU7KRkdEycTICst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/fj78f4C9/f2/vj4/PD73egC/f77/AD0AQD/AP789/v99/oPAOn9/Pr/+P3+Av/9+vz5/gH69P39/O/8+gDt/fn+8f779Or2AQAAAPr9/wAA//8A9f7+/voC//8A+/v///wA//EA+//+Afz+/QD+8gD9//YA/P/9AfP7//zz/gEBAAAAAf///v///wD///r8+f8AAAD+/wAA//7//foBAAD+/wD7AP8BAAD+/gIA/gD7/f///P4BAAEBAQD/AAD+/////v/8/AD3/wD/AP8AAP8B//4A//4A/wEA//7/AgAAAf4AAP8A//3//v3+AAEBAgH///0AAAD///799vz8/wAA//8A/wD//v4A/v4AAAAB/v8A//8DAf8A/gAB///9//79/QABAgIB/P//AAABAP/3/vz//Pz/AAAB//3//vz+AP7/AAD/Av7/Af8D/wIAAAD+Af///QD+/f3/AQICAf3/AP8BAv4A/wD4AP78/AL//Pr///z+/gAA/gMA////BP0C/v8CAAAB//8C//4A/v79AAECAv0BAf8A/QEAA/v5AP8AAvr+//z9/gD//v7+AAMA/AD//wMD/gH/A/8B/v8A/wL+AP7+/gIAAP8BAP8C/QAA/AEB+v8A/wD6/v79/v7+//8BAAMA/wD/AwMB/P8B/gX+//7+Af4C/wD//gICAAEB//39AAH+AAH7AP//+f////8DAAD+//7///8CAP8BA/4B/f7+Bf7//v8AAAIB//4BAQL/AP3/AAAA+wD/APz//wAD//4A+v////8BAP//AQP+/gH+/v8A/v4AAwEBAQMA/wABAf7/AAH//AAA/P0A/QAA/////P3///8BAQD+/v4BAQL+AAEAAQQB/wABAf4DAP8A/gD+/wD7AP8AAf/9//0CAQIBAf8BAf/+AQEE+gD/AAD/BgEAAP7/AgAAAgAAAv/9AQECAQAAAP8ABPv6AP4A//8KAQD9AAIA/wAAAf4DAQEAAAL/AwP8/QEAAP3+/wIACwAAAPwAAAMAAgIB/wEF/wMD/wABAPz+AAECBgAB/AABAQMGAQH9AQj/AgL/AAEA/P8BAAEAAQEBBAEJAfwBCAACAAD8/QABAPwCAQEBAQQBAgAKAQEBAQEBAv/3AP0BAP4CAQEAAggBAQAC9QABAQQB+wMB/gIAAgECAgIBAf8C//IBAAMBAQEAAwIA/AEAA//+9QECAwIBAQEBAgMCAQAEAQL6AAIBAQEC//8C+wIBAQEC+wACAQH/BQD/AQEBAf4AAAEEAAEBAQABAgAAAAD/AP8CAP4A//n+AAMAAAEAAAP8BvUBAAECAAMA+AD/BgAEAAADAAAE/AD9/wEAAPAAAf8ACd8D5gsP8eIE7+4CGQID79wG+RAb6hEUAQnyFg4WAecDAhEH9AsO8gEK1BQA8foR7wb6CALIHRzi68/B6+IDJhEG78YN6wwd7CADGAbOGO4iLtbmBgPdFhIaI/8YBgYRIR8aDfcLJfLcEMgmx90kv9wE7usj5r0C5R4EBRT9AecnFBscEtkxJxs0J/0NJAblFxIiHAPSDAgUCMUY8tUq2SfZs7smCd758tMaBOgSyt7rAwsQGP0zJxkVCewTASIgLjMhKgMaABsIFc4S3QYj1RTI/Sk+HSnq06qwBhIn7vbV8BLLASABG9gC5NcP8DIVE/kpHxIA/v4zNBYzGMwTIA4KLiXY1AAM0BUoLwvSLgm79bsZ5vn0CiwXK9b+DNT0+Bfi+/0y5h0Q2+j8zg/dLCooMjA6CQwPFgsL0RQq+NsmFhX9AOUP6ub7LgT//hTr+g/+NS7dAOjp8Rgp7gwAK/n0Dgg0Ew3oDjsUKgQV2u/4ECgPLfbuHxYA+vQDAv8F9xX5+QL4BQci/v4gBxoMNQkMEfwQAAjy/SYWLxXwAh8YIPgt/Qoc+SwKGwv+BRQTAP7sCQQGEgwAAgUA9PYRCwcLEA7rBAMEDQL6Eu0FHf8SJP0DFhUU8g4bIB72GQ8WIAoNDA8MDw795gsFCf4GEQwB8wbyCA0LCQwOAO0DAwn96/r0DAoEBwIlDv0LDAn5BBcYD/QgDx8HDBgSDhIU/eINDAX4CQ7yChAO8wcCBwgGBAj9Awf9+er2A//sAhcKAgL/AAsCAAAHCwoR8QYUGQ0aFxASE/wa4gwD8gwGEQXxBRT0AQQBBAMCBP3+B/Xs/fz+AAPq/QH69fYS/AUS/vj+BgTwBwwPFxYQEBD9IOMLAusTDf0H8P0Y8/v7Av4EBfz2/gQA7gj/EwDy+/T/8Pfx7vnz/vAN+gQNAO8JCRMVEQ0L/RvjAgrkEw4H9+/6+hvw+PgA+e4EBP4GEAMICAMB6P378e759/7w8e/nAf0DAQfuChgSFBIMCf4U4wAIE98FDPX67/sECvge7gL97fkEBgcA/QYDBf7n9vAN//b89gPzAfn1BwXbD+sVIRUVCwn++uYPEQQK3wT5+P4FBPD8AyHv/+wF/AcEBgEFAwLt/fb5A/v+B/8WDAP5/vUT3RfpFicLFg3/9ALuDgoJ9+UB/gD9BAAD8yPsBvMEAwD89wUE/wT8+wIDCf4GCwEd+hEGFfjoFQsY6ycRAO//CPkE9AcF+ALsA/sJBAUFAAEi+P7u9gD9AwIDAQP9BA8HAAsP9REg+wsOIhj88BQA7PkD8wYJ6gT+BQ73BQL6AAAeAQDz//oBAP8AABMJCQsJGv8dFxkA9RMA6/T/890LEgb7EQUGAvoAFwEB//n/BQkBEwYGFhUVBiIOBPj9AOvx+/TeDQUTHO8WAQ4HAQMMAAsCAw4SFgYJJwf8+/4A7fD39+cNFh0AHQbpBgAHEAgBDxUEKAj/A/0ABQDt8fL6DxjtABr/GecJDBYF/goU/ycHAQH/AQHs9+/9FBTy+/4Z5QoC+RAaBhH8JAUD/xL/Ae//7BH/F/j9C+T2GRICC/keAwQI/vcW/gHxBRD//Rfs+Q0U5xL+ARb2BPf+Dfv9BQH1Bg78ABIREQ/76v8NBPT5+gH97v0AAfoN/AgOAvkNC/4EBvQF+/378P3yAf4L/PgFBQMC9Qn7AgMJ9v39+AH9+Ab3AwcA/gAF/f4BAfsAAf34+v4DAP7+AP8F//4B/vn8///+/wL+/QH//vz/AAAAAAAAAAEAAQAA8gQA/gAAAwAAAQEIEwAAAAIAAQAdAP8MAPYAAPwAAAMMAAMBAQAAGwAD/gAF+wL+DgcJ8QQn2QHz+AIDPBILCAhN/h4A/gwX9gkE7xUV5wYl4iAP/gJKDgUJ+AoDA/UjBeAjET8QS/QBXgHpC+vMVwgUDesuEQALLvnXHPsN3hIfEx0u+xgrHAU599sNEhct7x8O6gc/0ilCQhRLXAMX9+IR6Tcw5QDmzscqGhEMEQMv0hL2CQkj7TkTHSIgEzrgKSJP8fg47kvhAwzBIjo6MA0HCzkhV9kv6OHZMyYAxsgw5w0K+wztwyo+Du4l/RPqPwAuRyFUF/Mc70n2E9jbAu8HFq0uKyAwCwA5KwYz0E/cKf7NxcDcMy3sAe7uO/8GCbU+LfMg5O/3BFBN7yE+D+YQ7tvAD/Xf/SMLMRulEw43Ljkk9N0hAvzMONkr8b7AJPLxAeQo3iv5BeH2+UAx5xfuSd/ytR4G3wnvuu4I4vsXFDD8/DAD9bwkAyoR/xsZ8P384vsL/zHO2NAhDNkE9OjkGvIEDfDsJfX6Dvri8tAF787xAvD/CgTi6RoLJ///FOkODx0N7/3wDAEOAf8U9Qb1CPzz+vIB+e0LAQPx7+ft4/EACBT1Aer3+vv7BAsCE9YGB98cFOf+/REEAAMG/uQKA/wEFu4I+PH9AfkF5BEQExPdCQ8NCv/2HPD++g/t9gIC/wYMABfRIRkCA9f83/r/BAAA/vsJ3RoDAf/3COYO7/j1FREV3RkZFNgNGhQf/QIVDPj59/cDAwAHDRr9HiHS/v3/B9r2/9D9/P4c9wcEAALZ+Q8PGN37HPD2ExYV1xDWCRseFhr8+RQN+QH8AgUCCBoN9yMg/voL1v4e2fX9yvf6/fwEBAYAFf4b4A79HN348Q4MDR8HGtsDFBPS/PkV+RIJAv8EAgkVDfAoHw/++SAA3Nv1+Pz6/P3HIhkDBQcIAQ0l/Rf67hgECwjk/+78D+YSANMV9vsVDgf6AwEJCQss5xgU/CT4/9so3/kb+QL7C/sF+/4tBgPLDPwTGfoJAwz8+BDk5PvwEgMV/fMV3hEJ+QEACf0HMN4ZCij49in8HAQ19+gBA9oH+QT8AfocBfsI+BULBtUM/vcREOEE8toT/gcS7g/yCvsCAAkwAPUhKvb64Cj0HDcE9/UD9gccAvz3/wQD9wT73RkLCQII+g8KA+MN/u/X3gwTCukHCwT9AggqK/co8Pcm6RvwM/ID9RryB/z+DfkCBQgYAgT3/QT9CALkAQMG/fTxBdgE3yAEBgDnIgQHISgt6+8h+hgs89wCABf3/fwCARjvEfgTAgADAQH6AP8B8AD7AAEpAgf4B900BuToBQUYIi8a4RQh/e/3EdX8AAwABif///TtFwH//vou/f//AQY9ARoN5ezrBQMOGS0REw/a/f4K/tMAEQEy//0a8f7sLPs+BAEMFSkI7wX27/MBAg8nCAYK/wHZ+tr/OCT9HDnv7fwEMxsYCgX6AvUM+v/1AyD+/gT22v/lN/Uc/e7wOgsfIgQFDv0XBf8u/fbmGPUA7fU07P7d9Rnu8jgPIScDEBgECP8d/O3YDuzv/e0u/ub9FSsT8PIhJwEYHwr+8Qj769MF9+L6I/4RBRLz8x4kAB4iD/f97fEb+uvY9dn+9/0PDPYG9hoiIf8SFv349Akb+ebd7/7X9fz5CBUEHyMT/woK/v75/A/54gD+7vvbDwXyGREh/+UC/wADAPn55Pz+CuHyDRsAAf3w8wP/+xD9+v4G5wD+/er9+QH7Bgf1/xP7/gIB/Pz1+/8AAO77C/z+AAH8//v/9/8C/v8A//8AAAAAEAAQ8AAvABAlHgDhAAAPAADwIO1JAAAA/wDwADkAEf0A9AAA8gAA7ywALxAAAABZAA4RAN5h/1Hc7y9j/zsTANID/xA8Di3f3yzR/gDxTd3S3w5DDArj3h7yDi8B4Dz/Dj8j70DfEfv9Iu7vHg8gMQEQAAHvAvER/xD/8RDwAPAOMQIu8fASHx8OLx7x7v4N8AwB8N/wDx8B/fASIP3yACMRARMRAA8CERHyEBARABAR4A8PAQDwAf/i8BEBAf/wLwEPEB8AHu8fEf4BAR8D8PESAeMCEiMjAvAhIA8hIgASMeMQDgAh4PEgAgISEeDSHyARIvECAO8QAhAeAPETESIQ8QMB9OECEzIC4xICEgDwAiAPEQ8REjHxEQ/zEQERESAC8BISAhER4hIRD/EhAgEDEPIRAfIBAhIQ4PMBAkEx8gIAs/DCABEBABICLfHxEBDVIAMQ8B8CAhAREeP/BPER8AEwAgIRAhATEBAPAQEPARDvEQFPICPD8ZeV8hFM+vIj4wUuAfEA3vDgwrcQA+z93SMW4AAPAe8A4V4SHR4n/+PF2v8QCgAB2x8BLg8Q4QIC9M4DEBEA7x/0JNVDQflEICIe/wIBAAEtEes+2jIKwgA9Hv0lIMDN/RAf/z8b8esRPv8AEAAAASMAAR8PAhEQJAEAABMAERAAMBEAEQ8R8VMQUf8BAB8fHwJOTx0OEN4PXv4AD+8RAADgABABAAEQAAARARDxAQAAERERERHxAAABAAAfEiAAEBAQHiABICAQ4RAvLxAQHw8fAAD/8AAAAAAQ4AEAEBARAAAA8QERAREREAARAAAAAPAAHxAQERA/EBAhISHgEQERMREgABEQIC8ADw8BEBAA8AABEBAAIQAfAAAAABABEBAAEAAAAAAADwAeEAAxABAgERIRDxIRDwEhEfEAASAQIB8fARAQAAIAAQARAAAQAAAgABAQEAAQAAAPAAAAAA4AAA8AIQAuEBEAEQ8RIQERLgAA8BABEBAQAAEBEAASAQACEgABABABAQAAHwAAAAABAAAAAB8BAA8BABAAAAAAAAABAAECLy/wAAAQAQD+AAAAABAAEgEQEQ8TAAEBAAEAABABDg8AAAEBAAAAAAAQAAEAAPAA/vEAEPDxAQAR8fEQH/ERAf0AAAAAABHxER8AEAMfAAEAEAABAAAODwABAAAAERAAAADw8PHwAAEA8QEQ/gEQAPAAAf4BAQENAAAAABEQ8h8RABHyAR4R8AAA8QEOAQAPAAABAfEQAAAAAAABAf8BEREA/gAR8BEA7xEAAAAdAAARERDiEBEAASEA8gAe8QAAAAEAHvECAQABAAABAAAQAQD+EAAREf8QDQ8A/x4PD/AAABIREAHiATIQEA8B4Q8ADwACHgAA8fAAAQAAAOAOEBAQEBD/Hg//DwAQAQISEQISAfEPIAEA4AABAB8AAADxAfABABEQEA4fHw//EA8ADwECAhEC8gEQAvAh7wAgEgAAEfDwABAfHw8QEA8PDwEPAQISEQLxAQIQAA8REQAQ8PAfEBAPEA8PDxIBABIAEgISAgEB8hEQAB8QAQDwAh8QABAfDw8TARMAAfISAh8BAREADx8BExAAABAQEB8fDwAvBAAA8BEfAgESAAEAARAAEREQEBAALwAAHxMAAQ8BAQARAQEBHwAAERAQEAACEC8PAxIAAQ8RAAARHxABEQABEAAAAgEgAAEAEgAAEAAQEA8BERABAREAHwEBAPESAAAAEAABDxABEQAQAB4fEfEAAv8AAAEPABEQDx8fEAECERAAEQAAAQAAEA8BABABHx8CAAABAAAAAAAfAAEAAAAAAAAAAAAAAAECAAAAAPb/AP4AAP0AAAD8AvwAAAAAAAIAAQD/+AAAAAAAAAAD8gD+AAEAAPwAAf4A//EDEAMOAAkG9eQG8QQG7vTqCP8CBAEKAAD+/g4Q/vT4CP0B0ADq9QIL9REB/fIU+P/vDQESCPzx/ffh5wsO5AwO2fIb7RQfvf0AFuwg9xYCA+v41/n7Gv8D/wUbFgsB+Sgc5eUHG9vtFhkFDPr59hQV9OrX69fovSf/FOnZBvH5KQ4jDezxABT8AOMzMPMhJh0HBsv9HA/46i4Xz+keIPoL/CvyIO/t4xjLAfQj1snk+eDgExTm8CMt6/kuQCj59u0GC/UIyhXpFwfqLAcR7R46zRzsDeklFgAo9Szp+Nb31cYVFx3s6dzn/tgwD9X0GznmGCUJ/NcN5vLe+hQiCtvdCfT2M/XTPxYV5A4T3usCIhYwANTQJuPyHPzeywwMKfvl7+fGBQoS5wH/GRf94gn8Bdna1iHu8RHUMt3i4zgJDOMLDg7q/gXZ4P0W4SYEDfzyB+QY2v39AAT28Nr1B/0GC93BCtb6ANzo4RXzIvUC8eYN5+AiAwXnBfoI+/7uD/MC+vj7+vb3BRDuAgMD/e7m4/kC+/X6/+z95fQI+fT8BATO9wL2+/ED8gLpBAED8v/2Cg35+/799vj5A/f//QX69P0G+wIA/fz2/Pj6/gTz//r2/wL/Avn5//v5/wXqAP0B9//8BQD/9A0Q+PL2+//99PcDB/n7Bvr9+gf7AvsD9QX0B/n2//P9/fkAA/oC+//5BvcCAQH6/QH9+wYE//ITDvTv+PnxCPj2BAD8+fgG+v/6AvsDB/MGB/Dy9fr4APwABAL4+Pj/B/cB9foCA/wD+voGA/4U8A3y7Qn39/jv+fUFAfsA9gX4AQL6+wfx7gYH9PfxAPj8AAX/9gkC9f729/30AvwEBfj5BAL+Eu8K8er3Cvb47Pj0BQEC9vcE+ewIAf/77/wG/fT1AAMJAPwF8fX59P0C9v/2AvP8BAb3+QL//g3v8ATo+Az39er57PMFCgH/Au72/vcC+f399wT19AoABAD89fP88fwAAfYAAPzyA/YF9/n//f4H8PD9+OX2DfTs6Av+9gHzBPz57gP++AH5Cv/2Av/0A//4/fXz+vfzAf8B//z7AfIE9/j4AP/+8PMA+PUO5fTs8wv2/ugA+vMDCu/4A/sAAf0A+/f1Af/2/vT5+gH5/vz9B/X/9wHy+foD+AP+8fT2+PoO7egL7Pj0/v8I6vbx+QL8///+9v4AA/349vj/9gH9/Pz7+/wK//ny/Af48wAI/vT1+vv27g0K/fXu/+UH/fr6/f767vn0APv4APn/AwAA/vb8/Pr87v7/+gsKB/r+9Qz++Pf98QAJBAz19wXz/P/k/f3//fv49P4BAf786vn7+wIMEPgG/AgC+A3//fsB9AoHBvoLAvv1AOb/Bv37/fwB+un8FwoD/f4O9wQLBfz2/wL/BfgPBfwADAn1AAvr+/oaAQD8CBYBAvYIAQgB7PsACAQJ/REC/hIA9hAI+P0FBRz2BAYE/wsG8PUBGAAIDAwCAPwQEvsAFQf2Cgoe9ggIAfsOC/n/EQELEA4H+/0NEQEWBfQb9w4NDAj/9hIQAP8HAQ0RDvoM+w8B8wL5EBIQBv3xFhMBAQkTFAEOEPkQAfoO+/IRABQTGPT7FQwDDwUJBAEODvoBEvkQFfIV/hn8FfsH/QgBDAECAQwOAfsTFBb0+RYTAfsLAAIE/QAJAQoPARYU+xAE/AoCBv32/gARBQEBFRP9BgoHAv/6AAoM/QIEAQET/wIFBAIB/gcP/wMBAQ8AAQECAAgBAQAAAAoCAAAAAAAAAAMAAAAAAAAAAQAAAQAAAQIBAQAAAQAAAgABAAAAAAIAAAEAAAD/AAEAAAAAAQAAAgABAAIDBRQD/wP/AAMIBAMJAAMEBwoBCAMDCgMFBgwDAwIFBgH9Bv4EAwUEAAEIBAUCAQoEAP0LAvwE+gAMAwcMCwj/BQwFCQ39DQwZBQcECQ8QBA0DDQYAEQMIBwoLDQcFCAH6DwEQCgUG+w3z+gQFBwkFDg4G/wb8Dw8HA/0JDRAQCw38AwgREhEBDwELDwr/CwgGAgcLDxLzCAIMBwv8DQIF/wUHCAYFCA4IDg7//AkNEfz0AggPDQ8NAf0JDA/+DgME7woFBg0HBRAHCfwFCQgJBnNSDAELBhUHBQYHBggEDgUL9gj8ABoM/PwDBwkKBw0JDADwBwH8DAsKAgUGCwj0/AMEBAYGBgs7KwkLCQQGEAQHBQP8Bf0OBgULAggCBQAQBAUNBAf+CfgACgEKAAnvCP8GBQkPAgUCAwgIBBAFIxj+AwwCBQQJ/wYEAwUAAgEXAwAEAAMBAAkBBwbx/gQIAwQDBhH/BAIGAwwCAAMGBwITDwIMBRYK/wAAAQMACwEAAAEAAgYCAQUC/gAPAQQGAQUBAQAAAgEFAgL/AwQAAAQKAQMBDgAD/w0BBQQNAv//AAABAQIA/wEBAQYBAAEEBwABAAECAAECAAEGAAMAAv8AAAEAAQX/AAICAAIAAP4FAwEBBAL//wAA//8BAQIAAQEAAgEEBAkBAQAAAQAAAAEBAQIC/wAAAgH/AQAB/gAAAgH/AAAAAQMBAgMC/wD//v8AAQABAwEBAgMBBAQACgEAAQABAQACAAICAAACAAD/AQEBAf0A/wICAAAB/wEDAQIDAwD//v7/AQEE/wAAAAECBAkEBAH/AAEBAAMBAQICAAIC/wEA/gQBAAEB/f4AAAIA/wEBAwACAwMB//7+/wMBAQD//gABCAIEAQQEAgAA/gEEAQIGAgACAgAAAf0DAf4B/AH+AP4AAf8BAQIAAgIDAP/+/v8DAf8A//4DAAEABwACBgT9AgMFAQEEAgIAAAL9AAABAf0C/QIB/f8B/wAB/gECAAICAgAA/v4BAf8AAAP/AP0EBgABAf8GAgEDAgEAAQICAgD9AAQAAQH9/QL/AvsB/wIB/wL+AgABAQL+AP///gED/wMAAAL/AQUBAQEABwECAgEBAQABAQD9AAEAAf79/wMC/wL7AQICAv4B/wAAAQL//wH+AAEDBQABAAD/BAACAQYBAQEB/QAAAQEBAQEB/wAC//0C/wICAv0C/wEAAP/9/wABAP//AQQCAQD/AAQAAwADAQEA/gEDAAQBAQEB/wABAf/+AgL/AgIA/wAC/wD+///8/wEA//8CAQD9AgYAAAECAAUAAAEAAAMDAQEB///+AQIC///+Af//Av/8/wABAAAB+v8CAAEAAf4ABQAAAAAAAQED/v/+//4A//4AAQAA/AYAAgABAfb/AAADAf4AAP0AAP//AgD//f8A/wD+Af0EAwADAAIB9f4ABAAAAAAAAP0A/v7/Af/7Af39AQAA/wAEAgD+//oAAf8EAP/6///9/wP/+AH+/v8A/wAEAQD//wQA/wP//wD89///BP/4AP7/AAD/AAT//v//////APz+9v8D//////7/CQEA/wAC/v//AP38//4A+P/+C/8A////Bf8C/gAA/v/+Af7+/////g4B///9/wH9/wD+AP7//wT9AP8B/gIL//79//////3+AAb/APwBAQX//v3+//////7+/v//+//+BQD//////gEA/wH//////wIA/wD/APwA/////wAAAAAA/v///wAA//8AAAA=",
      still:"/assets/assembly-phone-start.webp?v=gaze8",film:"/assets/assembly-phone.webp?v=gaze8"},
    wide:{w:630,h:375,tw:1728,th:1504,path:"NTU1NTY3Nzc3Nzc3Nzc3NzY0MiolIB0bGhkYFxUTEQ4LBQEBAbP7JTHf/bGPfYdt5yVvrTUDx3cru2WrDxFzdaML8bWrMREXi1FJKblpkZt9VxuREZmdd1NToxNF0ZVjzyujoePBNYW/aQFnKeuPgxPfBTsZKR3Zw29HMY2vU0uR3znPT1d9vZmlsStllS9voWeVMf3tD8Xl/2+L/3UBa6EbsQNn+x1v+SnvV9nD9dExuxPX9eWZyxGRC1uFK+VL3xVPc52FESc/11O314k/XXs93dntoxunHz95d3Ptu0GRL08J5QEjqemBsdXTUVln0fVbd1ex/UVlX5ObB8Or7wfXGXOJAb0rtUXHrSE1448Dr3VhLXs9cZ8Bk8mLp68/qRkh8+tdP78JL9XdkbW320/lm3Phza1py7/rFT0NA1uzkQ3p/RNFN6Mns6+fxzF9FUFn6403e/cTVb+pOZu1VSc5RZ+Dd1sFA6UruSNVMw0Ti/3Ng/OT/0fTBVeXuRlbGcVn23Fl5bu/i1ld3ztJV3+nj+fh1QGNuXkHn9szB6MfoQGHZb3PE5ftIU/tN2fFH1PjH6UbYScXT025cyuXO6d7WfP9c3kL04nn5W9Jm8mvLQEDM4XJP+mZeYu1pVWRz93BS7O9Y3953c0hc2UrNxXlK9UjaRsTcS/tj599G3EpRUNprTed/00RNesZ5RWN9dGJ0UVNzyMl8WVppf2xKQH7TV+B12WT/b2rz+dfl5+zAUO3e0M/ZVuBhztXYydvVSW38QGLA+Vf0+O//z3HF08pP4cLP0ONX03NW9Nb6413pf/7uyXPXVXrV6F3jcmZ5Xelv705KZ2PcwFXSS0TdwnrGZeHm5/3Qy0/pbHxH2fpX2l7Vfn9IRG/l99HPyPDp+3L6UsjHdOLsx2REVNXfdOxAcmjAeMxbRdVn9M5s/nHo9OBTWcbgenn43vXMycvPasBy5HXwe99/dNjBzErySElienxPdNVd4VDC/u5h5FTfV/zrQUlW00ZNxUtkUMH08cbbTsvgYn5Y58/Adnh3WnlMQuJnzkVP5/FD3VxxQFTvQPVFTnpFW+vv2ELQx+thUlxjd2NJctvF+NR01ddWbcnpSmNfSXvf0tPU5spS7211QGJd0PZZRXXyd9XV+8BY1mVwSOnZwUTmeWRYz/nf+F9AxV7c+frgTkbrY/xbR8dnQtzqcNN6cspiUGF05fXVz0zl5ulb9HJgXknMTeZp7kBg6NRWVmJ6TWHC3XTsafJZadHsydh30sxvWOrFdeLT4V5E1HzC8tFvbXp66M5AcM/lUU3KRF1lxORmW8vl8HV7webc8V/WQEz/7+1Wy+DS6mbv4fXcTGxP/theZt5sXebZ3sxlzMFd28FqTlzPbXxidmxq3mpI4EV+1V9X8+N46EbE/mh3UsBDxWHnyXrpVfVw4trF7Urk7mje2dBj7f1z0+9QYv1FeWnqYm3+cUBxRkn24W5UY0Z1U09Gc8BfwHpB4NVKSEnZccVyQEBd18VocP75eW5f/WX0UUNMSVdw/WBvXUpaWVn/y+9I4F1B4Pd0fl7Scch/Tnj2SVZvWHFR0WNQR3jk6kbp4+553k//2eXLVt7PT9pydFtmQFryfH1AQE7SZ8HkRk/UZtH8x1DWRdRYXOX/4Oh52mfDdnDPW1nGysdUy2TAaV1cZfl4X1XqzWJqfc/x0EvC+35P7Oxd9crWRljyfk568EzU3l1Y/UfSzd5wXNbFcvHIbf75Ue7eadZJdFTXWHfc1vlkYlvkdfVKzm3R6etj+fzjUFB/6+LPY1tGVdfyy1N5YG1IU1lPbN9c9dL8R0rhYWVaak1hQGhH2f3ScuBw/t1U2ctcz+1AU9Z+e8XV3WV4SEVKYGbr8uDK2mZAdettXQx0bQ10vHSs9bwUFRTlnQ1snXyMfWVUvRQttb0FLIxkXaz1FRUUfY1dLFUUfHWU7LSlhazdTGTULPSs/Gz1LJQVFMzkJZ0NZUx9ZSVs9HW1pIUszG11LKVM7GyVFGzUvay0fESs5PS1NOytTPxstK2sfGUVvGx0lD0MXEQNJBRdRNQMJSyshRUFLazNbBQUTOytbCz1tI2sTTxsnS10LI1kLY1s5LUkPSw8PIQNfVQ9rEQtZOWtrPU1PW2FfSxtPEVNLITs/SxNLKSU5S2lbYyUpbUsjXV9JMVFNE0sxQQEZXVUJP1tfaTtjEzdNDWdBDT9rZw1PSRUPL0sdHwkrb0NNMV0DUztLaR9HESUNP18tVxcxQ00NEREhYQdjVyFVC2UXF20ZI00VYyEbFVNdISEHZQMdC0FpHxNDMTlRGVtdQTcFHxkPCUtFC2cfEVNbOSdRGTNbUQMrJ2M3IzMlBxknS2szTydLP18RA0kvGyVBDQMHX0lbVUkVBRsNIz8JJR1JGQMzNxdpCT8XSTcfQQMlSRtTMyUfCWtjMUkFEVMrOSltH18JBUkNBys3KRUDJRU9Lx05JWtNORkPOWsxJ0tfRUtdZRlRXWUhCylTMV0bUUE5V2sjV1VZXycvAyFpLRURFWVVQyclHxUxOyctPw8hTVEjUQcbX2MLCRsZXVNLb1sXZzcTZTs9Tw1vF2tZXWM9FVk9I2MNS2s3G0MzJRc9TzU/LVkJLydJWzVtL2tRaz1vO1sVDRVbD0EXNTc9S1stVydrUztLXwNvaR8bPSlZVWtRETcnJR8tR1EXWWNdG0UrAW8NO11vO1tVWWszWwdPTUU1G2tNEy0FDUVfDy1Ta1U/Gz0pOT01RQEzIwc/IRUVNWtTQ10JC2kDEwkdTWsbKQtdGVdFb09bPVE5LVs/XQUVWU8XZVFdIVstMVc5CxUBUzElP0dZXWULWWMVIysnaVFFSQtdQ08jG2NnWR8HVRMBaQ07TQkjFTtfA2U7TSFRXVMnFwEFEQ1lXWFJKT0jXUsrZUs5Cz8TCT1NUz8VPyszDx9PAQUZHTlpKydHNRU9F2UbTxcxUy8JBStvRRETCwsBTyM9XxVDDzE9aV9FAUEPYT8tB28pPRkZIQ1XWUs1aSUjTRsjRV1ZPVVTYSdfByFXMQUBKStHUQ1nQ0U5Sx8baR9vP0MtA0U/bWkFOwUHQR8tPV8XRTcvRV1ZXyNPFTdRHSddHw0xI2tFDW9baS0VOU8FIQEvXWshaT0ZCydvJ0tjE0lPAwMfI0clNV8PHR07QVs/Yy0fAR1HNxVbUyNfFx8BCQsxK21PC28PJQkrJ0s9CT8BK2dNA09PERNHLy0xPwdDVy8tS2NTS0c5AycJI1UBCUtFM1thDSkJFQdLHQs/GTcNQQ8fDw1rITtZBTFLGSlZC1tvMx0HJ0dRAQ0jO0svC0c3R1s/FV1nD20fFTUNC1s7KyMLV185VUMdBy1NUQs/EQshGRdnWQtBNV8dDUs3T0tbX1dJWR8bRScHTQshb10hAykNGy8JLw9JMUtbXzNJZwkdXxcDUTVnJw8vF2ENI0tLBw8DQVMlG1FtKTklXVUjUTU3PRFhOQkrax8XSTtbOT9LWz0Laz1HJwMxP0lrRwstOz8PGQ83UytdFxtdNy0zSyVBG29PD1cPBzs5EVFPB1dbVwlrTwttVxMlT00fTRsdK0FNGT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HyESDRUbHA8RESAYJTQPFBURDCIdExoQGBAYEzAfIxMMEigOFhEhFhMPHBEbJyUUICIRIxQWDiQSIg0lDxobER0QEw8RNxkmGhMtDhEWGiAhGCQPFRUUGAwRFRkYDxUTFRsVFCwiKBAtFhgeEwsnFCISOQ0ZERwQFRgPGi0fFDUQJxkXEBcjEhYTFhkWIRUMEw0UFxAqFRcjEDANEhQXEBEvGRkNJyMXL0gOGRUSERAdLRQgDxoXNSYQFhYYFCMYGBUZEgwiFhQUFCoUIhcZMA0RERcRFi8VExoVEiMmGEdJDhkVEhQsEBAdIBoPJRE1FxUXExkWIxgZDBQaESQYFxMUIioZFzESDRAXLxEXFxIaGhMkJxlKSw4TFxUpExEZIxIfEBEeNBUbFhgTIhgZGQwUFREcGxMXJSIZFzASKg0QLRYcERsSFxkUJScaRkwTDxYVJiERExIYFR0QER8aFh00IhgRGBQLGhkSHhIcGCMnGRggFDEsDRAWKRwSEhoXFCYnGkROFQ8WFSEVHhURFhEcEBsSFjIgHiEUGSISChgUIyIRGBgrGSIXHRYoDg8yFxwmEhkSFhQnJhpDTxYPFBYbFhsUEhQRIhkQFB0ZEhYiCjEhIxEYIxQlEBgpFxkiGBAOHiozGRccEhkSFiMUJiYcRFAXDxQWFBMWGBIlExQhIyAYERkPDBIRFyMvKRgoFhkPFxkmIhoRDRgfHDQsExkaFhIUIickG0tQFg4XFRITGBgnEhUgIBMiGRgRKAwpEhcWJBoXLg0PFhkcIRQNFxspExk0ISwXFhoSJx8cJExPFhIOFBcRKB8VHxgSNSQoFhosEg4aFxUZDhgkEi0dFgwhDBsXFRksNRcqFiIaJxwjEh1GTxcRFQ4WKhUVIBElSBoqJS0bGhUdDhgPEh4XGA0iEi0bFgsWGBkXGic2Gy0nIh0jEThSFhAVKQ4WIRoWESopJHwbGg4fHxkSGg8uExwYGxoKGCgcHTctICUkEShUFw8WKCAWDhIqHiQunhsNIRkSHBQQGxwYHRwnCh82LCEbJRAZVRcPFicgFhMqDyOnLiEbHRIfERgeGx8nNQkbICYRGxtWGBAWJx0XKxG5MCAnExkRHyEgMwkhHiYRGRscIlcQGRYnFiscHsIxEioTER8bMSAKJhwnEhkcJFgRGRgpKRcXGsYULRIfLhEeIAonGyYQGDAmWBIZGCgrFhjIEzEqHBAiDCQdJBExKB0VKFkUFystyhYZJxMZMw4kISEfEBszIxUvD1gTGS7MLhYXEgwlMx8mEBweJRYnGjEQWBMXzTALLygRFRwQLB0bJCAVMxIYVxYMzSkuFhAwHRcjGzESMxIaGFfOKC0hFQ4YGzISMhgRFhgyV84kJBQPGhcyERApFzNY0iMlDxoREScYM1nSJSEl09PTHxAPHwwOOx0dGx8eDhMNMCEODyESDysPDS0OGgsSECUuJyEMGw0NDR4RISYNHxEeDRM8EBwfEA8gDgw7HB0bHR4OEw0rITEhDg8PEg8TDC0aCw8QJC4MGw0mIiYeDQ0MER4NHxEfExA8HBwPDiseHjsaIBQPERsSCw4nDxwLDyENLiIOIw8PDSM0EC4bERQaDQ8NDCYTIBwSIA8dEiE9Gg8nGQ4KFhs5IREmHS0aDhAOFhIQDBAQExIeHBIQEhEaEiIQGCUYGy8mNQ8bDSYOHj0iExAXDwodEBoPJCo1FhAQJBAcDhoQDBYaDg8PFhITGRAeHBITGxQnGBQvMBIQGw4oDjojKhgVEgYZERYSCRcQGCgSLiMPEhgTEhcUGQooFQkLDRMYHxAYEhQiFCYTFR4SGi4ODxIyJBUpDxUoExQdQBcSEwgRIRcmHw4LFhESIhYQGxQbFRYOGBMUDxoPKw4aFCETJQ8pFhMiKRQKFhElExASIxcQPmcNGRgHJgsVEBQNFyYVFRgTGRkaHiEbEhEUDxMhDBUVGB0ZDhUkJxMYIhYiEC0UFxkTFR8aDF6DDhkIKAsXHg8UGhwVFxEnFhUWGxATGx0NGhUgEwsSGhUSKB8kGCAZHCEXGRMRGi8ZHBcdDRpyjw0ZFgcRDSgcFhwQFCQbKBUQGhYbDxQVEhoeCyAUEicWISQiExcbGh0ZExAbLh8ZGhwYDx0afJIMGRUIFh4RDSkdFQ8pFhwlERwbFhIOFhQMEhgfHyYUIxYiIBcTGh4aGRMuEhsdGB0ZFw4dGoOUDBQYFiEHERcqFB4QDiofEyYSHRwOFhQWDBEiIBgmFhQdIhgTGh8iGRgtER0RHBgbGRcOHRqImBMKGBUjKxEUCBkRHw8OKiETJyIPFRwWEg0hFh8mFhcUIhwXEh8eGisZGBEmGxEZGRwYDh0ZjpsSCRgVJRMsEBAbCR8QIw0VJSceLBMVDhwOGCAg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BwgMBgwODwgNCAkJCAgMDwcPDwgMBgsKDBMQDAkMDwwODw0JCA0OEBEKCggMDQ8QBg4GCA4NEAoIDQcIEAcJCg4KDQ8JDwoMBwkFCwsODQkNFBEKCQ0MDw8RCxEMCg4HDQkHEg4QDAYGERANDgcLEQgKCA4HDgwNDg8NDAcKDgUGCgsKDQ4MDRQHEAoOEBIQDAYPDgkKEgsSBgsHDA8NCwYTBhIODgsQCA8PCA0ODgkIBRALBAgNBQoKBwwQDw0UDxMNBQQSCw8TBg0QCw0JCg4TDREICAUQEwkODA4FEAoIDgQHEAcLEwUIDwMIDAQKCwUMEQ8TDxQNDgUUDggGEhIQCw0CEQ0QCwkREw4NBBQHCwMHDgsIBwYFEQ0ICQcUCAUOAgsDCwkEDBEPDRMTFA4PBwgFFA4SEAIREgsLDQ0NBRMJFA0QBg4DCggGBgcRCggEBhQIBQwGDQIKCgIJAwwSDw0SBw8TFA4HFAURAhIPERILCwUNDQ0UBxMJDQ4QCQMHCQcHEQkLBQcGFAcDBgsNCQoCCQMMEg4PCBARExQRAgYEFA0SEQ4GEQwNDQ0KEwcJCRIOAxANBwgIEAkJCwYGBwMUCwcIDQkKAgkDDA4SDwgQERMCEBMGBQQUDBERDhINDQwNBxMKCQoOBBIQCAwICAQJDwcLBggHCxMHDQgJCgIJAgwPEg4JEQIRBxMTDwQEERQQEg4LCwcNDQwTDQoFDgUPCAgJCAkRCgwLBw8ICwYIDBMICQoCCQIMDxMKDhEDEAgTEw4LBAQIEA0UEA0TEQ4FDA0JCw4FDwkJCQkKCwcRCw4HCQsIDBMJBQoKAgkCDQ8TCw4DCBIQEwwTCA0GEAMEDQ0UFAwQDhEJDQ4LDwYJCQgJCgsICRALDQsJDAcJEwoECgIJAg0MEw8ECRASDQ0SCQcMExANAgQKFA4UEAsODw4RDAYJCQoJCwgKCwcJDA0PCgoLBxIKBAoCAg0NChMFDxAOEgoJDRIMEAsTAg4EFA8LCgkHEA4UEQoLCQkMCwoKDAYMCgkLDgcKCgISBAINDgsGEw8PEAoKEhILDQsPDg8KCgIIEhQECgsQCQkTEQsKCwoMCgsICwwKBggCBQ4RAg0PDAcPEwsLEA4SDBEPCQ0KCAMKCwUSFBETCwwJCgsLCwoHDAYCBw0RAg0PDQgQDAsSEgwQDxEJDQgECwUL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Avz/8wQK+/v7BP/9AvQB3egGAP/9/wT4AgEDBAAA+v8A+v8TBO4AAf4B/P8CAwQC/fwDAgL89QH/Af/z/QPy/vwB9QH/9ur2AQEB//z+/wEBAAAA9/8A//wEAAAC/P0AAAAA//UB/wD/AP3//gAC9QL///gAAAH/Afb9AP3z/wEBAP8BAv////8A/wD///v9+QAAAAD/AAAA/////vwAAAD+/wAA/AACAAH+/wEB/wH8/QD//P4BAAECAv8AAAD+/////v/9/QD4/wD/AP//AAD///4A//8AAAEA//4AAgEB//4AAQABAP0A//7+AAECAgIAAP0AAAD////99/z8/wEA//8A/v////4A/v8A/wAC/P8AAf8DAf8A/gABAP/9AP7+/gABAgIC/AAAAAEBAP/3//z//P79AAAB//3///r+AP7/AQAAAv3///8E/wIAAAAB/v///gD+/v0AAQICAf0AAQABAf0B/wD4AP78Avz//fr///z+/gD+AQMAAP//BPwA//4CAAAB/v8C//4A/v79AAECAv4BAP///QEAA/v5Af//Afr+//z9/gD//v7+AAMA/AD//wMD/AH+Af8B/v///wP+AP7+/gIAAP8C//4B/f8A/QEB+v8A/gD6/v79/v7+//4B/wMA/wD/AgMB/f8B/vwD/v7+AP4D/wD+/gEC/wEB//38AP8A/wH7AAD//v76/v4D///+/v7+//4BAAABA/4B/f7+BP79/v//AAIC//4AAQL+//7/AAD/+//+//z+/v8C///++v7//v4AAP7+AQIA/QD+/f///gD+AwAB/gMA/gAAAf/+AAH+/P//+/3//P///v///vz7/v4AAAD9//0AAAH+AAAB/wQA/v8AAP8CAP7///7+/f/6//7//gD+/AH7AAEAAf8A/wAAAP8E+f/+////BQD///39/wD+Av//Af7//AAAAQD//wD/A/r5//3//f8JAP/8/wH+/v//AP0BAAH//wL/AgL7/AD///v8/wD/C/7//vv+/wL+AAEA/f8F/wEB/f////r8//8ABv7/+////wIF/wD8/wf/AQD9/v/++v0A/wD/////Av8HAPv/BwAA///7/P8A/voA/////wL/AP8IAAH/////APb+//wA/vwA/wD+AAAG//8B9P7//wL/+QH//QD+AAAAAAH/AP4B/fH//gIA///+AgD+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AgMA//7+/wMA/wD///8BCAIEAQMDBAAA/gEEAQIGAgACAv8AAP0EAQAB/AH+AP4A/wIBAQIAAgIDAP/+/gACAf8B//8D/wEABwECBP0GAgMFAQEEAgIAAgD9AAABAf0E/wIC/f8B/wEB/QECAAICAgAA/v8B/gIBAQP/AP0DBgACAf8GAgEDAgIAAQICAgH9AAMAAQH+/QT/Av0B/wICAAL9AgABAgL/Af///gEEAAMBAAH/AAUBAQIABgICAgICAgECAAH9AQEAAv/9/wMC/wID/AICAv4B/gEAAQIA/wL+AQECBQAAAgH/BAECAQICBgIC/gEBAgECAgECAAAA//4DAAICAv0DAgEBAAD9/wACAAD/AgQBAgD/AQUABAEDAQEB/wIBBAUCAQECAAECAgD/AQMAAwMAAAIAAP8A/wH8AAIBAAABAgD+AgcBAQMCAQYBAQIBAQIFBAECAAD/AwED/wD/AQAAAAH8AAECAQEB+wADAQEDAgABBgECAQEBAgL+BAH/AP8BAAD/AAEB/QcBAwEDAfcAAQEEAgH/Av4BAQAAAQMBAP//AQH+Af4FBAEFAQQB9QABBQECAgIBAf4CAAD/AwH7Af//AwEBAQEGBAEAAfoCAQMFAQH7AQH+AAQB+QH/AAECAQIGAwEAAAUBAQQBAQH++QEABQH5AAABAQEAAgYBAAEBAQEBAf4A+AAEAQH/AQABCgIBAAIEAAABAv/+AAAB+gH/DAECAQAHAQEDAAICAAD/AgAAAAEB/w8DAQD+AQP+AQIAAv8AAAb+AQAD/wMMAQD/AAEBAf8AAgcAAf0CAgYBAP8AAAAAAP8AAAAB/QEABgEAAQAAAAICAAIAAAAAAAMBAAEAAf0BAAAAAAABAAEA/wAAAAAAAAAAAAA=",
      still:"/assets/assembly-wide-start.webp?v=gaze8",film:"/assets/assembly-wide.webp?v=gaze8"},
    classic:{w:360,h:450,tw:1920,th:1852,path:"NTU1NTY3Nzc3Nzc3Nzc3NzY0MiolIB0bGhkYFxUTEQ4LBQEBAcGPdWk39xFvK/+zr5WV9b/FN79By7XNffEfvYdPfakxgSEVj9MDVwPT7z9dm1HD6wMX9+eT21eJrQ8nKUeBG8l3o6cFX+fZ5UcRKZXpsxWHQ13btZUxpxsFUW+VgWUX0cFXc3XVDTH3QaP/H/XNPbtdMyGlIUljm+NXl0tHfQEpK18PJ+1zN1cjS503hanxsSW3FYEB31FdebknsydthYFz4ZEP31vjIXllM8n9yyXxL4GjC7FvB2thJfvDm2XTf9UHFfWvfxlDAS9XAWdfSYVBhXN3ncsLy1PVGdWlWbEHm5lvq91lR3d5cxnrEz3lX0nHD2Hp4wXNlUvR1z/1qzfh2cubJymf8Zlrq/fvpxOX03/BKZ8zO8FPmR9ryRujSamzW1tPw/v9cynzS0vBhV/Dx5sDiREXAQ/Hb08hIYOdJ0UZGQvng72/6dVjc2mtcwELs2FjQzf5G1/pFR1BbRmHh01lDTmvl5WlO1cHM3OJR5ctO3ERizllW0nPYd+Ls63fEQHZIauL1ZUplWubmXPBHaWRAbFdq/Elj6sDYQPBoelpUZ+V2+/rH3O3E1MRmfvn/fmhQ5UjwXWH4Tdvf0+HPblXN9d981mlk+HvJ2+RAQFbAbXnG0tVe/3vYUcVEacBf1/1WWPBCTPPN0Xhwa+TtbtbK7snib1vQb0x78UTWxeBY/tjTUMdMVkFUV1r1ycBOU1l7+kVyT1pnQEJg4mrMdlnOTMN3bvLg/k5uS27Hy/lFTlRuxUrH/0fd+W12ZcllUPpk+8B8SH5c10ria+P7zO9AZ3FqcdLSd+Xc98p4UmhZwG9SXlJ6U9v79l5nV0tmc/56wV1RSs5fW8Fi99LUTMJG2ldDSFh7fc323Hj3b1p+XfJuU9dXV11T69zAY/LD5NfA2+1I+lxRSlXMf0NEZshgTENGWHZd4NXuy9TATHZ1ZXXJa334bu7F42b93ktCW3r561VDy3jFSFpxTUBLy/ljw0bG/NzXd/jsYWxj69NK9UnmVWZk70nQZsNdRPX5bHv4+EXL3FPzV0rWUW9Q1v1QYOvH1mvdyUXtUcb47fVpZVNpwFrmS2Vc8l5TXXDO5m58cNBR/39qU1B2RNfLW8B+UXnAd+1O+kDfc/zx0dlg9sfL5Gfqatxv2mlPYNPV0EzqZsvSbcT24FxCQ2l5ROv74+fZT9DiWFrA0NL60MjESsHK7lhSfNjs80RLTERU0e3FWubNzdx3zsBkb3xSw3Jjw9rj/v7a/+LAd8rM9P/I3uLqwm9f59NcwvLR/HR96+nmR+lCb/JhZUr9Xv1ddPH+z9lwX0v1THRla0lGY2dz2fbs79j1euzuecZmREfSWXbz3U168v12c3/M1cBs+cx5cmXExeHc0cVrWuJk8vH29MX/eNjIxXvR/MPCYH9Ff17572bEz3TTUFjA9+DJdv9U0PrU2Wt90X56S25c/WzcRGvWaUvj4dzWVMdV1k3LyE3P/cVFQHBZ70B+RNV8Ys7kSUvS0s950n5I+cDZ6th7w9dC/Ep48W1+wEXCafPbSl/2QO5m7ctmZ/7zQXj5Z8fDyl3T7F9501b34dTN68jI8X1RdndB5tFcR/jf1dTmfVjY3V3JfeNARnFvwFzNT01ly09j92hOQMBj533l/WDd/XPWQVzFdUr16MTY+/FAWWjaU93QTexrW1TS3WpRw0TfctROdkBUa0DTZnNwQEnT9MPQ7mFJ9kLVy9B+1+Bh7MbgZ0jFfWLk3OPAQ9T9ckJ+zc1MfmtVWUnyZszwSeD+8UBN5NVuedXw1+xATsLow113QFlJdVLLTlpZyHX0RtjAb0lDcULP/HhNU0B9UnfAQEB8Tbw8vPwFbGTNjLV8NPx9lHw8FbTkfDW8rNw8PTW8fD1ltXzsfHz1xBT1zbzUfAz87EU8LHxNvDy8fMVk7HyMvbw0/JWE9BR8NbU1vCz87Sz9PDx07Pz8bJXNlA289fxENfzUfA0sfAVsfPW8dXwcfb1M7Dz8DCy8fB1sfNW8/LXclTxU/TxVvLR8TOw8ZWz1/Ly8/CwcbEQ0/Gx1RMStvE1NfLy0JXwMdTQUFOV8NbT9DbX8Nfxl7QTlbDVsbKzlrbW1ZNWsFVwtPGw8PD1lNXVstXR1dTyFNY3FlMwNbPWNdM28pXU8NCX8NPV1rJUEdRXEJYQVlKSlTVTM5XV9NQT8rXyULY1lvTzsjVR9NKzlZXRtRbVUNRQUJXT9PLU0vPy8dax8LHSVjQ3MFBQtRLW9bHVtFbwFlM11dRVUbQ1szbW1/OWNZQWddXyN1CU8LRSNzQUsba2cdayNXGW9rL1M5HScLLRELWRM1bxEVO0VrRWFFGz0bTT9fLyVPKVljLWkNHTEBJQMVdwlhQx1pZSldCT8PfQVjZx1BLS8dL18vATU1CU9FNW9zNR1hIyllbztfJXFlQR0JNQEFCy8/NRM1FWM3WzMfP2U/LSV/bQVZFwcJYTkLMQFJI3UXJXlHAwszNQlbJXN/PU07CSUJZT0he19lGVUPM2lJDU0DQX8ROTU/c39XCyklLxUZcStlD3cpf19NBwlzRQUJXT9fbyFTfTthTSllMTUHXR0fYwNFGVNpDVVFd0EBOSU/Wx0VKSF7VRElC10zFyEpfzcJQyNLXQ8Pb1NhDy0xQU9hJTtvCzUlTRFdSU9NTy1VOwslJU9TTVshS2F9DSUROUUJfT9vb39VeXM/Sy9DLWcTbVltP28vXRElOyl5KUElSw1PBUU7Z09LDR9ZDykzNUUBQXEVJREzU21NIS9Pf1szPzltPR8Vb2UJQwNjUy8pJTULL2UPaWUxbVsPCzVrAU0vbVVFVTM1EyFtITcFHw1BMSVlfU9VE08NJytvT2VpJRlDVS8NaWklAw0dWxVvWw85E1knB1sDIQkdQ0VlUWE3GzU3BRNNMSkDIVEnC1NPCxk/P0lVbR8NJzUvFyt5Xw95VQ1fBQspOQE7VQ9faV1HBRVvZTkRBx8NbUtRMSVvSSMvUS0nTV1HIw8vCV07Qx9VGxlVMUchTTlVD21rS2ELCy0xDzlnE1FJS0VlE01NRRV/EUNRUx9TLwl/KQ1LBR8dKxk1Azl5T0EtR1EZEwcdaWNtJyUlYx9bKxcfI2MhTx1DRQU9O1ktL2M5QU8hEy8JAz0Faw1/U0UpUS8BFQVpET8RFWNfYQMdTSNpIxMbOxUhQ18VBTFnGUNtWQ1ZOSEVK0cdZRtFLwEZRUk/XW9ZbU0/QUMRXSETPzU1C0MPOX8ZFxNlaR1dWX91HUk7BStDVWtlPX8haWtFXT8zH2tPI2tLHTdvSSUzfxFjI1UJPVUDHSUrVSkhe38JTXFlD09/bVNvdw0/MTUpfV9pL0FDfzMDM0sVK10PAS1lTVUDPTcPS1UVIR1tQWFFP2VvO1t7C1NRPRcfbREvFxF9JWkFFUEbMXUxJTMfLSlPc10DIQUXGVcNa10lExVpESUfWScFMyFfa299DV07RRcnDScZRx0xE09jCT1hLU89ZxEfe2kPFT0VFTVvX3VJAT0Ne10bPWkRcw0DKSk3QSUZZW0xD20dU0cja01jP1cTP1VHJ1EZQ0ljfRULFwtvL2FtT3VzLyUVEVdNC3sPJ391ZTkzfUV1P21RX0NheVULdWcdPVF7WUlZa2lfaXlVTXU5NWtbSSkbAUFhdUtdRXVPOWkRMWFjIQERJxZ3FmcnJMampnbGhycXJSZXJyZXFacnJyV2xycnFxYGZXXnJqcnJyaWVxX3JncWdycExxanFncWZyckxqamhsaHJxcmVYUmVycnFycnBybVdycnFeV3JyamNfZ19ycnJpcXJncWdwcUxqaHJxaEpVaGRscHFxbHBycl5qcmVxcXJVY3JjcXFhck9xbHByVGpxcXJyW3BlamVxcWpxZUVqcVdscXJtakpfcVtnUmpycXFxb3FycXFwcGVqcHFwcGpwamBxXGxqT1lMcWpycWZcRGBwcW1xcXJlcWdYUkpscHFXcWdxanFybWpxcXFtcG9pcWVjcGlvb1RqbE9PcHFocVVxRFxUam9wcmBwbG9yaHBqcFJOWHFvaG9scG1ock9tcnFybWpccGhvbG9aUm9tZW1mTHFwb0pabFJxbVJvbVo5Z21tcnBXalBccXFsb3BWam9fbF9qanBlbXBsZXBLcGRsWm1RcE9pbVpPbHJpb1JscG9VZ3A1OXFiZnJPcWpwbHFmT2hpZW9nZWNaVV9tcGxwaldxaGpjX2NxaU9PbWRUZlVvSGpmYWxoWmFxNkFwYXJOcWVYb2leXGdlb05maGdfb2xfXHBfaFJscW1haG1PVVFjVWNcV2Nlam9hRWNcaFpwX0E5cGFncm1xTFxnWm9oUF5MZ3BhZl9wamhqYVhxVWpsTGdUUVJqZVxhWmNqb1xFVWRgW2VwWmFBOXFiaHJaZ21wTGhab0xnXE9tXF5nbHBnanFsYVVYT2pSZlJSZWpYXmFjbEdtX1xjWmBlcFphOTVxaGJnVXJtZUxoWG9wS1dsT21aXHBmaGZxbFdSY09mWmhSZWpYXlFhY0hsWm1cZFxiZXBaYDktbHJjZ1FJbWhyYm1Yb3BJVGpPUnBoXGVscFVmV09mamZcUmNsWFhJYWFjb09ebWNgXGRwWmA5LW1yZWhPaklvb19yV29ScGhPTElsWGhwXHBlV1VPZmhlS2VSbGdYXmNlYW1eTGNsYVxkb1pgNSlqcmhlTGxIb29cclpXb2xPaHBvZnBLTFJaY0hXUmdMaG9jT1hjZWphY2FvXmNibFxJZW1aYDUgaHJqZW1LbUhvXFxqcE9MV29ocm9wWmRMR05iVFdoZW9jRU9aZWVtbV5eY2NjYFpsZEloWmAtKWxyaHBtRUlmY3BqT1VcTGhXb0xtV3BjV0toY3FEZW9lXExlZ29eRGFjXGNsXF9kbGZJYFotKWxybXBqSGdJamZPcUhJTF5VbVpvaFVvY2dgS3BBXGdnTHFeb2FlRFlaXmJnXGNgWGxLKS1tbHByZmxBak9xSUFjTEhcaWNvXFVnbV5val9nS3BBX29xYWVYY1xfQ1VgWkxYY20pLW9tb3Jpak9EZHJLSUQ5YGVnVV5pbGBvQXBfZlpxWmNfYUxDUVVSY20gNW9tb2FqT3JxQklBSx9gZ1JqYG9tcF5cZkxjX3FCV09SIGBvXzVvbW9cUGpxSHJCTh5SXGBvTGxeZmVBVXFMIE9jb2BfOW9qb1dtVkhyUh5URG1sZl5BS1hxH1Bjb1xhXE42am1vVW1FXFJachpCbWxcQUlYcB1SZW9fYE85aGxtRFVsY1QackRtQUlsWlhvHldgb19aUjZobWhEV2xVGm1FSFVtWGwcX1xtWlJcckE2aGpFXBFtZUhsVEVvWlVoHG1SV3JaQmw1bGpIEGVsV29tWEVSYGwaUkVxWmJFbC1sVQ9JcGxVb21SalkOZkVQcUVsXy1sbwBVaGpqVA5SSGNIb0RsUlwtAFdfAFRvbWFFbURQbWpcVSoPUg5Ub21SRGxtV2pVKQBQAG9tbWxSaFUpAABQUgAAABgZEiANChYPGhgUHAwPDSceDQsbHSQLFg8QEwwMHAkhGBAQCjAKCxEOHRYQChAPHw8YFw4NGBoSHwoOFhoPGxQXDA8NGyMmHg0LGxYLHQ8TEAwLCSEQCgowHRAXEAsRDw8WCw8PHxgOFg0aChgcGCEYGhMbDBMXEQ8NERANGw4XEREfCiAMDSILIwoTHhEQLxcRCwsRGQwQGg8NDREfEhsLHx0YEBsVGR0MFhYVFQ8YEwwVGAwQDhQQIwoaDRcPMBEeDQskFRQSEhcMFQ0TGh8MIhIQGQwcER8ZGBseHx0MGyIRGQ8YGw0WBxUdEg8PEScYGBgPMhAWFRgcJBUMDRYXKBAXIx8bEhIGCQ0WHRIhHRgYIysgEREeEgkcFBoSKBYZFSAPDRQVIg8oFDEWEhEvIBgdDxoQHSIXJxETICITEBkdEB8UEyEZKTkRFRYSDCUfFx4RHBEaFTQgFScNFC0SGBMlGBgQHxMeKCoWJicTJxUXDygUJg8sEh4eFB8TFhIUQBwsHxM1EBMYHSUoHSkSGBkYHBAUGB4aERkWGh0WGDQpLhMyGRwkFgwuGCgXRw8fFB4TGB0SIDQlFkATLR0bEhsqFhsYGx4bKRcPFxAXHBMxGh0qEzkPGBUbFBM1Hh8PLyobOlcQHxgVExMfMxclEyAbQC4TGhsdGSodHRgeFA4qGhcYGDIZKRweOhAUFRwUGzUaFx4bFCsuHVZYEB0XFTMYFRQfICUTLBVBHRodFx4ZKRwdDRcfFSsdHBYXKjEeHBU6DxQcNBUcGhceHxcsLx5aWxIXHRkyFRQfKhckExQfQBkgGh0WKh0eHgwYFRUhIRcsHCofHBY6MBAUNBwdFSAWHB4YLi8fVl0XEhsZLygVFxQdGSIUFCIeGiM/Kh4VHRgMGh0VJRYdIi4pHxwjGDM6EBMbLSEWFh8bGC4vIFNfGRIaGSoZJRUZHBMhEyEVGj4mJRgeHSkVDB0YJykVHR0xHiocIxswERI7HCErFhUfGxguLiFRYBsSGRsjGiIYFhgSIx0UGCMdFg0bKTwoKRUdKBgtFDAeHB8pHRMRJTIdPBwiFh8WGycYLy0hVGEbEhgbGRsXHBUnFhkoKCYcFB0QDhUVGys6MB0wGh4SGx8rKSAVEB0mITwyFh8fGxYZJi8sIlphGBIcGBUXGhwrFhklJhgpHx0ULw8zFhsbKx8dDjgSGx8iKBkQHCEvGB49MCcbHxkWLyQhK11gGhEWGBsWLiUaHSIWQCswGyEQNRUgGxofERwsFzYjGg4pDSEcGR4zPhwtGikfLyEqFCNVYRsVGREaMBoZIxUsVx8xLDYhHxodJBESJRUcHRApFzchGwwaHh4cHy80PyIqIykpE0VjGxMZEDAaIyAbFTIyLJcfHxEmJR4TIBU3FyAeIAsgHS8hJDVAJyYrEzFlGxMaMBskERYlMys2wCAQJx8hFhMXIiAdIyEvCzQlPyMhKxQfZxsSGzAjGhYzESs4yicgIhYlFCUeIC8mDD4hISwVICFoHBIbLxsgMxM64CUuFhQdJig8JgsoHy0VHyEiKmoTHRowGzMgIzsW6jIXFSchOScKLh4tFR0hLGsVHhwxMhscHu8YNhclNhUlJgwvHy4UHDouaxYcHTEzHB3xFzoyIhQpDiwhKxI8MCMZMWsXHDQ29BofLxYfPBIsKSUmEiA8GSs3EmsXHTf2NxocDhUuPiUtEiMkLBovHzoUahcb9zoMNzEVGiESNCMgKyYaPhUcaRoO+DI2GhM6IxoqITsVPhUgHWn4LzUnGhAdITwVPR0TGhw8afcrLBkSHhw8FhMyHD1p/SotEx4UFS4bPWr9LSgs/f39DRoOGwoMMhgYGhcZDBALKBwMDBwPJAwMCiYWDAkODh8bJiAKFwwKDBkcDiAKGg4aChEyDhgNGg4bDAoyGBgZFxkMEAscJSkcDA0PDAwQChYmCQwOICYKDBcdIBogCgwLGQ4KGg4aEQ4yGBkNDRkzJxkdFxENDhcRCwwhGAocDQ0MJx0MHQ0OHgstDhcRCygXDg0LCiIRHBgcEA4YDxw1Fw4mFg0KFRg0IA8jGioYDA4QDRQODA4OERAcGBEPEREXEhcfDyIWGCslMQ4YDA4bIjgfEQ8VDw8KHA4aJSo0FhEOJhAaDRgPDBUYDg8PFRETGA8cHhIYExMoGBYuLxIPGQ8nDTghKBcUEggfERYTCRkQGBIpLyUPFBkUFhIVGQosFQkNCxUYIhEZExYUJCoUFhwUGzEPEBM0JBYqDxUpExYkThoVFAkSJhgrIg8NFhQTJhcTHxcgGBcQGxQRFhwSMhEdFyQVKxEtGRUkLhYLGBMpFhATJxoQS30QHhsKLg0YEhcOGywZGRwUGxwdIycgFBIWEhcmDhkXHSAdDxgsKxUdJxsnEzcYGx4WGCQfDnGfEh4JLw0cJRMYICIaHBQvGxkaIBMWICIQIBkoFg0VHhkVLiYrHSYeIiYeHBgUHzgdIhokECCLrxEeGgkVEDEiGiMTGSsgMBoSHxsgEhgZFx8lDicYFi8aJyspGBwhHyMeFxQhOCYdHyMcESQfmLIQHhkKJBoVEDIZIxMyGiItFSEhGhYSGhgPFh4nJS8YKhspKBwYJSAfHhY3FSAjHiMfHBIkH5+1DhkeGicKFRwyGSUTEDMlFi4VJCISGxkbDxYmKR0uGyQZKRwXJSAqHx42FiMVIR0hHhwRJB+muBcMHRoqNBUZCh4VJRMRNCgYLykRGSIcFhAnGyYtGxgbIiodFiUlNR4fHhQuIBUeHyEdECQfrr0VCxwZLhg1FBQgCiYTKhEZLjA0FiUZESIRHCYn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CQoPCRIOEAoQCwwMCwsOERESCQsNCQ0MDg8VEg4MEA4REg4MCQ8OEhQMDAoPDhESCRAJChETDwwQCwoLEwkNDhAODxALEA4OCAsIDQ0QDwoQFhMNDQ4QEhATDRQNEQwIDQoJFRMNEggIFBIPEAgVDgoLChEJEBAQEBEQDQoMDwcHDA0LDxEQDhcIEw0RExUUDgcSEAwLFgwWCAsIEBEMEAgXBxYQEAwSChMSCg8REgoJBhINBgsPBgwNCQ8VEg8YExYQBgUVDhMXBxATDg8LCxAXDxUICQUUGAoQDhAHEwsKEQYJFAgNFwYJEQQKDgQMDQYOFRIYEhgPEAYYEQoIFhYUDhADFQ8UDQsUFxAQBRgHDQQIEQ0KCAgGFg8KCQgYCgYQAw0DDQsEDhYSEBcXGBIRCAkFGBEWFAIUFQ4NDxAQBRcLGBAUBxEDDAoICAgVDAoFCBgJBw4IEAMMDQMLBA4WEhAWEggXGREYCQUUAhYSFBUODQYPEBAYBxYLDxEUCwMICwkIChQNBggHGAkDCA4QCwwDCwMOFhESCRMUFxgUAggFGQ8WFBIHFQ4QEBAMFwcLCxURBA8TCQkJCxMKDQcICQQYDQgJDwsMAwsDDxEWEgoUFBcDExcIBwUZDhUUERYQEA4QCBcMCwwQBRMVDwoKCgULCRINBwkJDRcJDwkLDAMLAw8SFxILFAMUFwgXEgYFFBgUFRENCA0QEA4XEAwGEAYTCgoLCgoUDA4OCBEKDQgJFw8KCwwDCwMPEhcMEhUDFAkXFxEOBQUJFBAYFxQQFREGDxALDRAGCxILCwoMDQkUDgkRCg0KDxcLBwwMAwsDDxMXDREEFgoTFw8XChAHFAQFEBAXGA8TERULEBENEgcLCwoLDA0JCxMNEQ0LDwkLFwwGDAILAw8OFxMFCxMWEBAWCwkPFxMQAwUMGBEYEw0REhAPFQgLCwwLDQoMDQgLDxAMEgwJDRYMBQwCAhAQFw0GEhMRFgsPChYPEw0XAxgRBRIODAsIExEYFAwNCgsODgwMDwgQDAsNEQkNDAIVBgIQEQ4HFxISEwwLFhYODw4TERIMDBYDCRgMBQ0TCwsYFA4MDQwPDA0KDQcQDAkHAhAVAhASDwgXEw0MExEVDhUSCw8MCgQMDRgWBhQXDg8LDQwNDQwICA8CCBAUAhASEAkTDQ0WFRMPEhQLDwoFDQ4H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/vj88f8E+Pj3APr5/vH93egD/v/7/QH1AQAAAf79+Pz9+PsQAer+/vsA+f3/AgD++/r+/wH79P79/fD9+wHu/fr/8v789er2AQEAAPv9/wABAAAA9v///vsD//8B+/sAAP0A//IA/AD+Af3+/gD/8wH+//YA/f/+AfT8//zz/wEBAAABAf///wD//wD///r8+QAAAAD+/wAA//7//vsBAAD+/wD7AAACAAH+/gIB/wD7/QD//P4BAAICAQAAAAD+/////v/9/QD4/wD/AAAAAP8B//4A//8AAAH/AP4AAgEBAP4AAQABAP0A//7+AAECAgIAAP0BAAAA///99/z8/wEA//8A/wH///4A//4AAAAC/v8BAP8DAf8A/gABAP/9AP7+/gABAgIC/QAAAAEBAP/3//z//P0A/wAB//7///v+AP7/AQAAAv3/Af8E/wIAAAD+Af///gD+/v0AAQICAv0AAQABAv4A/wD4AP/8/AL//fr///z+/gAB/gMAAP//BP0B/v8DAQAB//8C//4A/v79AAECAv0BAQAA/QEAA/r5AP8AAvr+//z9/gD//v7+AAMA/AD//wMD/QH/A/8B/v8A/wL+AP7+/gIAAP8B//8B/f8A/AEB+v8A/gD5/v79/v7+/wH+AAMA/wD/AgMB/P8B/gT+/v3+Af4C/wD+/gH/AQAB//38AAD+/wH7AP//+f7+/v4DAP/+/v7+//8BAP8BA/4B/f7+Bf7//v//AAIB//4AAQH///3/AP//+gD+//z//v8C/f//+v/+//4AAP7+AQL+/QH+/v///v4AAwAAAAMA/gAAAf/9AAH+/P//+/3//P///v//+/z+/v4AAAD+/f0AAAH//gAAAAQA/v8AAP4AA/7//f/+/v/6//7/AP78/vwBAAEAAf4AAP7+AAAD+f/+///+BQD///39Af//Av//Af78AAABAP////7/A/r5//3//v4ACf/8Af/+/v8A//0BAAD//wH+AgL7/AD///z9/gD/Cv7++////wL+AQEA/v8E/gEB/f////r9//8ABf7/+////wIF/wD8/wf+AQD9/gD++v4A/wD//wD/AgAHAPv/B/8A///6/P8A/vsA/////wIAAP8JAAD/////AP72//wA/vwAAAD+AAcA//8B9P7/AAL/+QH//QD+AQAAAQH/AP4B/fD//wIA///+AgD++wD/Av399P8BAQAAAP//AQEAAP8D/wH5/wEAAAAB/f4A+gAA//8A+v8B/wD+A/7+AAAAAP3//wAD/wAAAAAAAQAAAAD/AP8CAP4A//oA/gMAAAEAAAP8BvMBAAECAAMA9gD/BQAFAAACAAAE+wD9/wEAAO8AAQAACd4D5wwQ9eIE7QLwGAMD8dcG9xEb5gESFArwFw4XAeoCAxAH8A8L7wEK0BQA8xL87gb9CQLHHxzf8cm+7QTeJBDyCMMQ6A4d6CEDGQLQFuokLdrqBwbaGBMlGwIXBwgXIiEaC/wmC/faEccnwdokvNgF8uoi5Ln+4x4FBxP/BesnFxob3hIxKBszKQERJgrgGhQlIQUNzgsWCsYZ0fgr1ijYsbUlCtz29dAZCOQTxe/eBAsRGP8zJxgYDPAZCCMiLzIgLwoaBR8NFcoT1wki0cYXASo+Hijm06mrCRQl7PfU8hHJAx8BG9EC3toX8jAXEwInHxQECAY4GDE0GMgZHw4NLNMjzgMNyRcoLwzTLAu68Lcc5Pn2EigXKNX+DNL3ARja/AQv6B0Q3uEFyxDXKC0mMC4JOBIQFg8NzBQn+tIlFxX+A+YQ6uT8LAT8/hbr+xACMSrbAOTp7hcn5gwBKfv3DwcwEg7pDzgSKAwV1e/0ESQSKvjnHxcB+/IEA/8F+BX68wD4BQYgAAMeCRgLMQgLEfUQ/wjx+SIUEyzvAR0WHQQo/Aoa+CgHGA3+BRUSAP7pCwcGEAsAAAUC9u0QCgkPDwz5BAIDDALvEOsCGv4QIP0BExIRBAwYHBv2FgoTHAkPCw4ODQz95A0KCPsGDgsB6wnzCxEKCAsMAPkDAwj96PvvCwQDBQAgDP4JCwgEAxQVCvMcEBwFChYQEBAS/eIPDwXyBwvtDBMQ8QcCBgcFBAf9Awf9+OX4A/3zARQDAQL+/wECAv8GBwkP8QUSFwsYFBIQEf0Y4hAD6g4EFQPuBRXxAQMAAwMCA/3+Bvfk+/L+/wL99P769vYO/AT//vn+CAPvBgoNFBQSDQ79IOMRAOUWD/0G7fsa7/v8Av4DBPf8/gMA6Af/Df/0++0A8ffy8vn1/vL++gMQAO0IBxASEgsK/SDg/xHgFw8F+Oz4/B3r+fkA+eoDA/4FCwIHCAIB6/778/D6+P7y8fLo/P0CAQbqCBsQEhQKB/4Y3v0LFtwDDvb76/wDBvkh6wL86voDBQYA/wUDBP7q9/IQ//j99wPyAfj4BgXiDecSJRMWCgn++N8RFAEL3QH4+QD+A+v8AyXuAusF/AYDBQIEAwLv/ff6A/z+BgAYCgP4APQR3RToFCsKGA3/8ub9EAsJ9OUE+fb9AwEH7CbsBvEEAwH9+AQD/gP9/AIDCv8FCgIg+g8IE/jeEwsa7CoR/+z5CvIE8QcI7gPuA/UNBAUGAQHuJP/uAfX+AgIDAAL/BBEGAgsO6BAj/AsRJRv98BT/6fUD/vAM5QX9BhL4BgPzAQEgAwHy9vkA/wAC+BcICQsJHCH+GhsC9BP/6PH88Q/hCwf/FgYEAvMBGAID/ff+AgQDFAcHGhsY/iMQB/j8/+ju9vLlEAYYFvYQAg8FBAIN/g4EBRMUGv4LKAr8+P7/7Ozy9RHqGh4bAQbsBgYEGAz+EBkGKgsAA/0ABv/r8u/3EhjvABwjAOQJDR8H/QsVAikKAgEAAf/v+u4T+RTy/AAi4AsD9xIiBhD/JgcEABX///MB7RH6F/j/DeD3HxQCCvwgBAQL//cb/v/1BhL//hjs+hAY4xX+ABj5BPcAEfv8BP/4BxD+AxMTExL75/0PBPf5/AT/7vwAAPwQ/QkRBvkQDPsCCPYH/f797PzyAAAN/fgIBgAE9wv9BAQL8/z7+AD99wn4BQkBAAEH+/v+AvwBAP74+/8EAfz+Af0H//8A/vn9AAD8/wP+/QD///v/AAAAAAAAAAEAAQAA8wAE/gAAAgAAAQIEEgAAAAEAAQAaAP8HAPYAAPwAAAEJAAMAAQAAFwAD/wAF/QIDDQcG9gQjAN3y+AEJOAwLBghDAP4R/AwP9ggE9BIT5wUb4xIN/gM/BgUHCfoFAvkgBesgDjkLRPgJAFHoCtHrSQYRDOshDAALJgXXHfsM6A0WEB0b+B0VGgY09twLDwwa9Qwc8Qo54CY5OxE7TQERAOEN7i4h5P/lz84nFAwJEATeKQ72CQke9CQPGCMVEiniH0gh8PQj/EQH6wrQHjEnJAoFBi0ZRNkr8uDcHiL+yM8q5gkE/Aj20x8rCu4f/RHvKwAmNhtMFe8c7EH45xHo/+wAEr0lGBIrCv4sIgApzzvbI/zVyMLmISXp/ffvKvkCBMgsJvnk7xn2AkBF6xo35w4O6+jQDPLe+hoGKg22Bw0pJC4f8uIb/frMKdcg+sDCH+7t/OUZ5h/1AOHw/jkr5+sQPN7yyBYE7AjryOwF4voTDyn6+Sf+9sgdBB4OAhcT7vr64/oI/CvS2NIcCNj/8eXlE+8EB/ftH/X5Cfvh7t0E69jv//D/BwPp7RUHIf0BD+0LDBkJ8/vyCgAK//4P9QH5CPz5+PP5/vEJAALy9eTs4/EABw/zA+n5+fv7BAYCD+EFBeUVD+38/w0D/wEE/ukJAvwCEeoG+Pb8B/kG6w0PERLnCA4NCgD3FfD/+g/u9gICAAUEARHdGhMBAt/95/z+A////vsI5RQDAf/3CuYN9Pn1ERAT5hcXEt8MGBMY/wIUDPn6+PgDAwEGBBL+Fxrd/v39BeT9/tv9/P0W+AYDAALj+A4OFOr7GvP2EhQUDt/hCRkXFRb9+hIM+QH9AgUCBxEF+RsY/foI4P4X4/z81/j7/fwEAwYAEf4X5Qz9Gvnu8w0LDBgHFOkDExLe/fwU+hEJAwAEAggPCfIeFwv9+hkA5eX7+fz7/P3WExkDBAcHAQwa/hX77BIECgjuAPH9DvUQAN4T+fwTDQf8AwEJCQoh6RMP/Bv5/+Qb5/8V+gP8DPwE/P8eBgPZC/0SE/sIAwv9+Q7s6fb5EAMT/vQT5g8J+wEBCf8FIuYTCh76+B39FgQj+e0DA+MK+gT9AfwWBf0I+hMLBuEL//kQD+gE+OER/wQR7w71Cf0CAQki//gZH/r97h/3FSQE+fgD+AcWBv35AAQE+QXm/RYKCQII+w4KA+sM//ff5wsQCu0HCAT/Aggf+SAe9f0d8RT5IfUE+BXyBAH/C/sDBQgVBAX6/wT+CAPsAgMF/vj6BeAF6BkEBgDvGwMHGh4h8vQZABIc9ugDAhL6//4DAesRD/0CDwAEAQH9AwAB9gH9AQEiAgf9B+QpBOzwBQYTGiLsEw8XA/T6DuP/AgoBBR4AAPrpEQQC//wpAQAAAQYwFgAJ6vPzBQUJFCANCxHnAQYJAeIBDgAnAP8T+QLsKv0xBQINIg4A8QT99/gE/QwdBggHAgLmB+YBKyH/FC758f4EKxIYAQT6B/0L/gLxAxj/A//45uwBLAUU+f/2MggVHwQDEQQVBwEmAfnnEvj+7vYq8ugABBL6/TESFyQCCxoLCQIZ//PjC+/v+/EmAO8EDiYY+wMWJQETIREA9wn+8OYE9ub6HQAJAxYJ/RQiABkkFv0A8fcZ/evn9uEA+f8RBQwF/xEkHf8ZEwH++Asb/Obn8gDj+AwBAwwIIh4Z/wkMAv/7ABH85AoA8gPoCAL1HBgc/+sGAAMIA/v86AQABOv1Exb/BwH09gEE/xP+/P8B7gADA+7++wD/CQz3ABD9//8A/wH3////BPP8Cf3//QH///3/+v8C/v8A/QAAAAAAEAAQ8AAQABAkAB7hAAAPAADwL+5aAAAA/wDwADkAEf4A9AAA8gAA4C0ALxAAAABpAA8BAN9x/1Dd7xBi/zwAE+Lz8BA8Dz3f3ywA0f/xTd7S3w5CDPvz3i/yDy/x4D3wDi/fEk/fEfz+Iu7vLwAQMREAEAH/8QIR8BD/8RDwAPAOMQIu8fASHw8PPx/x/+4O8Azx8N/wDx8B8P0RIP7yARMRARMRAA8SERHyEBARABER4A8PAQDwAeL/8BEBAfDwLwEPEA8AHu8P/xEBAQ8S8BIBAeMCEiMjAvAhIA8hIgASIeMPEBEh4PEgEgISEeDSDxARIgESAO4PEgAeAPETESIR8QMEAfASEzIC4xICEgDwAiAPEQ8REiHxEQ/zERERECAS8BIRAhER4REBDyICAQEDEPIRAfICARIQ8PMBAkEx8gIAsvDBABEBABICLvHwEBDUIQIQ8B8SAhAREeL/E/ER8AEwAgIREAISEBAPAQEAARDgEQFPIDLC8ZST8hFN7PIj4yQvEfEA3vDgwcYQAuz97SMk4AAPAf8A4W8SHh4XD+LTzP8QCwABzB8BLg8g4QIC9L4CEBAA3hDzI9RDQPpDICIe/wESAAEuEdou6goxwQA9Hv0UL9Dd/RAf/z8c8NwRPv8AEQAAASIAAR8A8RARJAEAABIAARAAMBAAEg8RAVIQUf8BAB8fHwJOTx0OEN4ATv4AD+4QAADgABAAAAAQAAARAQDxEAAAEREREREBAAABABAQABAAEBAQHiABICAQARAvLwAQHwAfAAAP8AAAAAAA8AEQIRARAAAA8QARARAQEAAQAAAAABAQEBAQABAwEBAhISERH/ERIREgABAQIC8ADw8AEBAA8AABEBAAEQAQAAAAABABEBAAEAAAAAAADwAQEAAxEAAQERIRABERHgEhEfEAASAQEB8AARAQAAEPAgAQAAAQAAAgABAQEAAQAAAAAAAAAP8AAAAAIQAfEBEAERAREQERDwAA8BARABAQAAEBEAASERAREQABEBABAQAAEAAAAAAAAAAAABAAAP8BABAAAAAAAAABAAECHhAAAAAAEQD/AAAAAAAAEgEQIA8SABAAEAEAABAADwAA8AEAAAAAAAAQAAEAAPAA/wAAAPDxAQAQ8fEAHgEBAf4AAAAAABABER8QEPIvEAEAEAABAAAPAAABAAAAARAAAPAA8AHwAAEA8QEA/wEAAPAAAR8BAAENAAAAABHxEBAREBHyAB8R8AAA8QEOAQAAAAABAfEQAAAAAAABAf8BEREA/gAR8BEA/xEAAAAeAAARERDhIAEAASEA8QAf8QAAAAEAAR4BAQEAAAABAAAQAAD/AAAREe8QDgAA8B8A/wAAABEREOEBAREQEA8B8Q8AHwACHwAAAfAAAAAAAOAPEBAQECAeAA//DwAQAAIREQEBAfEPEAEA8AAAAB8AAADwAODxABAQEA8fEAD/EA8PDwACEREB8gEAAfAg7wAgEgAAEfDwABAfEA8AEA8PDwEAAPISEQEBAQLw/wAQIQDwAP8fDxAfEA8PDxIBABIAAfERAQERAREQAAAQAfD/ER8QEBAPHw8CARIA8fABHwIBAREAHxABEhAADxAQEB8QDwAvAwAB8AEPAQASAAEAAR8AEREQEBAAIAAAHxIAAQABAAAQAQEBEAAAERAgEAACECAPAhEAAQARAAAREBAAEQAREAAAAgEgAAEAEgAAEQAQEAABEBABAREADwEBAPESAAAPEAABABAREQARAB8QEPEAAvAAAAEAABEQDx8fEPECERAAEQAAAAAAEQ8BABACHx8RAAAAAAAAAAAfAAEAAAAAAAAAAAAAAAECAAAAAPYA//4AAP0AAAD8AvwAAAAAAAIAAQD/+AAAAAAAAAAD8gD+AAEAAPwAAf4A//IDEAMOAAkG9Qbk8QQG7vTpCf8CBAABCgD+/g4R//T4CP0B0P/q9QIL9REB/RTy+P/vDQESCPzx/fjh5w4L5AzaDvIb7RMfvf0AFuwg9xYCA+v41/n7Gf//AwUbFgsB+Sgc5uUbB9vtFhkGDfr59hQV9OrX69fovSf/FOnZBvH5KQ8j7A3xABT8AOMyMPMhJh0HBcoc/Q/46y4X6c8eH/oL/CzyIO/t4xjLAPQj1uTJ+eDgExTm8CMt6vguQCj59u0HC/YJyhXpFwfqLAcR7DoezRzsDekkFgEo9S3p+Nb31cYVFx3s6dzn/tgwD9X0GznmGCUH/tcM8t7m+hQiCtvdCfX0M/XUPxYV5A4U3usCIRYwANTPJePyHPzeywwMKfvk7+jGBQoS5gEAGhf84gn8BdnW2iHu8RDUMd7i4zgJDOMLDg7q/gXZ4P4V4SYEDfvyB+QY2v39AAT28Nr1B/4GC93BC9b6/9vo4RXzIvUC8eYM5+AiAwXnBfoI+/7uD/MC+vn7+vb3BBDuAQMD/e7m4/kC+/X7/+z99OUI+fT8BATN9wL2+/ED8gLpBAED8gD2Cg35+/799vj5A/f//QX69P0G+wIA/fz2/Pj6/gTz//r2/wL/Avn5//v5/wXpAP0A9//8BQH/9A0Q+PL2+//99PcDBvn7Bvr9+gf6AvsD9gX0B/n2//P9/fkAA/oC+//5BvcCAAH6/QH9+wcE//ITDvTv+PnxCPj2BAD8+fgG+f/6AvsDB/MGB/Dy9fr4AP0ABPgC+Pj/B/cA9voCA/wD+voGBP8U8Q3y7Qn39/jv+PUFAfsA9wX4AQL6+wfx7gYH9PcA8fj8AAX+9gkC9f72+P30AvwEBfj5BQL+EvAK8ev3Cvb47Pn0BQEC9vcE+QjsAf/78PwG+/T1AAMKAPwF8fX59P0C9v/2AvP8BAb3+QIA/g3w8ATo9wz39er57PMFCgH/Au/2/vcC+P39+AT19AoABAD89fP88vz/AfYAAPzyA/YF9/j//f4H8fD99+X1DfTs6Av+9QHyBPz57wP++AH5Cv/2Av/0AwD4/fXz+vfzAf8B//z7AfIE9/j4Af/+8PMA9/QO5fTs8wz1/ugA+vMDCvD4A/sAAf0A+Pv1Af/3/vT5+gH5/vz9B/b/9wHy+voE+AT+8vf0+PoO7egL7Pj0/v8I6vXy+QL8///+9v4AA/349vj/9wH9/Pz7+/wK//ry/An48wAK/vT1+vv27g0K/fXu/+YH/fr6/f7u+vn1+wD4APn/AwAA/vf8/Pr87v4A+gwKB/n+9g3++Pf9APEJBAz19wTz/P/k/f3//fv49P4BAf786vn8+wINEAb4+wgB+A7//fsB9AcKBfoLAvv1AOb/Bv37/fwB+un8FwsD/A7+9wQLBfz3/wL/BfgPBfwACwr1AAvr+/oaAQD8CBYBAfYIAQgB7PsABwQJ/QIR/hH2ABAI+AX9BRz2BAUE/wsG8PUBGAAIDAwCAPwQEvsUAAf2Cgoe9ggIAPsOC/n/EQELDw77B/0NEgEVBfQb9w4NDAj+9hIPAP8HAQ0RDvoM+w8B8wL5EBEQBvzxFhMBAQkTFAEOEPkQAfoO+/IRABQTGPX6FQwDDwUJBAENDvoBEvkQFfIV/hn8FfoH/QgBDAECAQwOAfsSFBf0+hYTAvoLAAIE/QAJAQkPARcU+xAE/AoCBv32/gARBQEBFRP9BgoHAv/6AAoM/QIEAQET/wIFBAIB/gcP/wMBAQ8AAQECAAgBAQAAAAoCAAAAAAAAAAMAAAAAAAAAAQAAAAAAAQIBAAAAAAAAAQAAAAAAAAEAAAEAAAD/AAAAAAAAAQAAAQAA/wIDBBEC/gP+Av8GAwIH/gIDBggAAgYCCQIEBQoDAgEEBAH8BP0CAgQC/wEGBAMCAQgDAPsJAfoC+P4KBQEKCf0GAgoDCAv7CwoWAwUBBwwNAgoACwT+DwYCBQgJCwUEBv/4DQ0ACAQE+Qvx+AICBAcDCwsE/QP6DQ0FAPsHCg0OCQoB+wYOEA4ADf4JDQf9CQYEAAkFDRDxBgAECgn6CwAD/gMFBgQDBQwGDAz9B/kLEPryAAYNCwwL//sGCg38DQEC7AgDBAsFAw4FB/oDBQcHBHNSC/8IBBQGAwQGBAcDDAMK9Ab6/hgL+voCBQgJBgsHCv7uBQALCvkJAAQECQbzAfoCAwQEBAk7KwcKCAQEDwMGBAL7BPsMBQMKAQcBBf8PAwMMAwb8CPb/Cf8J/wfuCAX9BAgPAAQBAgYHAg8DIxj9AgsBBQMI/wUDAwQAAgAWAv8C/wMA/wgABgXw/gMHAgMCBRD/AgEFAwwB/wMFBgESDgILBBYK//8AAQMACgAAAAD/AQUBAQUC/f8OAQMFAAUBAAAAAQACBAL/AgP/AAMKAQIBDQAC/wwBBAQNAf//AAABAQH//wEBAAYBAAEEBwAAAAECAAECAAEFAAIAAv8AAAEAAAX+AAIC/wH/AP4FAwABBAL//gAA//4AAQIAAQEAAgEDAwgBAAAAAQAAAAEBAQIB/wAAAgD/AQAA/v//AgAA/wD/AAMAAQIC/wD+/v7/AAAAAwABAQMBBAQACQH/AQABAQAB/wICAAABAAD+AQABAf3//wICAAAA/wEDAAICAgD//v7+AAAD//8AAAEBAwkEBAH/AAEBAAIBAQECAAID/wAA/gUB/wEB/P4AAAIA/wEBAgACAgMA//7+/gMAAP///gABCAEEAQMEAAIA/gEEAQIGAgACAv8AAP0DAf8B/AH9//4AAf8BAQIAAgIDAP/+/v8DAP8A//4DAAEABwACBgT9AgMGAQEEAgIAAAL9AAABAf0D/QIB/f8B/wAB/gECAAICAgAA/v8BAf8BAQP/AP0EBgACAf8HAgEDAgIAAQICAgD9AAQAAQH+/QL/AvwB/wMC/wL+AgABAgL/Af8A/wEEAAMBAAL/AQUBAQIABwICAgICAgEBAgH9AAEAAf/9/wMC/wL7AQICAv4B/wEAAQIAAf//AQEDBgACAQH/BAEDAQYBAgIB/gEBAgECAgEBAAAC//4D/wICAv0CAAEBAAD9AAACAAD/AQQDAgD/AQUABAEDAQEB/gQCAQUBAgEBAAACAgD/AgMAAwMAAAECAAD/AAD8AAIBAAACAgD9AwcBAQICAQYBAQIBAQQEAgECAAD/AgMC/wD/AAIAAgD9AAECAQECAPsDAQMBAv8BBgEBAQEBAgIE/gD/AP8B/wABAgEB/QcBAwECAvcAAQEEAv8BAv4BAQAAAwEB/wABAAH/Av4FBAEEAQMCAPYBBQIBAgEB/gEC//8AAgH8Av//AwEBAQEGAwEAAfsCAwUBAQH7AQH+AAQB+QL/AAECAAIGAgABAAYBAQQBAAH++QAABQH5AQABAQEAAgUBAAEBAQEAAf4A9wAEAQEAAQABCgIBAAIEAAAAAv/+AAAB+QH/DAECAAABBwEDAAIBAAD/Av//AAEB/xADAQD+AQP+AQIAAv8AAAX+AQAD/wMMAQD/AAEBAf8AAQcAAf0CAwYB////AAAAAP8AAAAB/QEABgEAAQAA/wICAAIAAAAAAAMBAAEAAf0BAAAAAAABAAEA/wAAAAAAAAAAAAA=",
      still:"/assets/hero-assembly-start.webp?v=gaze8",film:"/assets/hero-assembly.webp?v=gaze8"}
  };
  function request(){
    if(ended||!space||document.hidden||dialog.open||pending)return;
    pending=requestAnimationFrame(draw);
  }
  // 3D camera registration exported from the articulated model. The texture
  // is a normal same-origin image. This static table contains only numbers.
  // Decode one layout once. Each field is stored as a contiguous byte column
  // so the repeated depths and small rotations compress together over HTTP.
  function tracks(layout){
    const raw=atob(layout.path),count=37,rows=(raw.length-count)/20;
    if(!Number.isInteger(rows)||rows<1||rows>55*count)throw Error();
    const unsigned=(i,j)=>raw.charCodeAt(count+j*rows+i);
    const signed=(i,j)=>unsigned(i,j)<<24>>24;
    const poses=[];
    let i=0;
    for(let frame=0;frame<count;frame++){
      const m=raw.charCodeAt(frame);
      if(m<1||m>55||i+m>rows)throw Error();
      const pose=new Float32Array(m*20);
      for(let k=0;k<pose.length;k+=20,i++){
        // 12-bit texture coordinates, width and 10-bit height/left/top.
        const x=unsigned(i,0)|((unsigned(i,1)&15)<<8);
        const y=unsigned(i,1)>>4|unsigned(i,2)<<4;
        const w=unsigned(i,3);
        const box=unsigned(i,4)|unsigned(i,5)<<8|unsigned(i,6)<<16|unsigned(i,7)<<24;
        const h=box&1023,left=box>>10&1023,top=box>>20&1023;
        const cx=left+w/2+signed(i,8)/3,cy=top+h/2+signed(i,9);
        if(!w||!h||x+w>layout.tw||y+h>layout.th||left+w>layout.w||top+h>layout.h)throw Error();
        pose.set([x,y,w,h,left-cx,top-cy,cx,cy],k);
        // Each side has a displacement, two nibble-sized midpoint offsets,
        // signed angle and logarithmic magnification around the optical pivot.
        for(let z=0;z<2;z++){
          const at=10+5*z,bend=signed(i,at+2);
          pose.set([signed(i,at)/1.75,signed(i,at+1)/1.75,(bend>>4)/2,
            (bend<<28>>28)/2,signed(i,at+3)/106,signed(i,at+4)/60],k+8+z*6);
        }
      }
      poses.push(pose);
    }
    if(i!==rows||poses[count-1].length!==20)throw Error();
    return poses;
  }
  function requestAssembly(layout){
    const film=sheet=new Image();
    film.decoding="async";
    film.onerror=()=>{if(film===sheet){failed=true;request()}};
    film.onload=async()=>{
      try{
        if(film!==sheet)return;
        if(film.naturalWidth!==layout.tw||film.naturalHeight!==layout.th)throw Error();
        if(film.decode)await film.decode();
        if(film!==sheet)return;
        const layer=document.createElement("canvas");
        layer.width=canvas.width;layer.height=canvas.height;
        mix=layer.getContext("2d",{alpha:false});
        if(!mix)throw Error();
        keys=tracks(layout);
        complete=true;request();
      }catch{film.onerror()}
    };
    film.src=layout.film;
  }
  // Project each independent joint, shell and prop along a quadratic arc
  // through its measured midpoint. Rigid parts rotate around their own pivot.
  // Co-moving pieces share a render after docking, including contact shadows.
  function place(ink,pose,t,side){
    ink.setTransform(1,0,0,1,0,0);
    ink.fillStyle="#070709";ink.fillRect(0,0,canvas.width,canvas.height);
    const bend=4*t*(1-t);
    for(let k=0;k<pose.length;k+=20){
      const j=k+side;
      const x=pose[k+6]+t*pose[j]+bend*pose[j+2];
      const y=pose[k+7]+t*pose[j+1]+bend*pose[j+3];
      const radians=t*pose[j+4],s=2**(t*pose[j+5]);
      const a=s*Math.cos(radians),b=s*Math.sin(radians);
      ink.setTransform(a*density,b*density,-b*density,a*density,x*density,y*density);
      ink.drawImage(sheet,pose[k],pose[k+1],pose[k+2],pose[k+3],pose[k+4],pose[k+5],pose[k+2],pose[k+3]);
    }
    ink.setTransform(1,0,0,1,0,0);
  }
  function paintAt(u){
    const t=u*(keys.length-1),k=Math.floor(t),f=t-k;
    place(ctx,keys[k],f,14);
    if(f>0){
      place(mix,keys[k+1],1-f,8);
      ctx.globalAlpha=f*f*(3-2*f);ctx.drawImage(mix.canvas,0,0);ctx.globalAlpha=1;
    }
    // Resolve into the actual card artwork while the pose is still. The
    // product and price are the original catalog elements throughout.
    if(u>.95&&photo.dataset.final==="red"&&photo.complete&&photo.naturalWidth>0){
      const {width:w,height:h}=canvas;
      const cw=Math.min(w,h*.8),ch=cw*1.25;
      ctx.globalAlpha=smooth(.95,1,u);
      ctx.drawImage(photo,(w-cw)/2,(h-ch)/2,cw,ch);
      ctx.globalAlpha=1;
    }
  }
  function release(){
    sheet=keys=mix=null;complete=false;
  }
  function select(mode){
    if(mode===orientation)return;
    release();
    poster?.remove();
    orientation=mode;view=layouts[mode];
    art=failed=false;frame=-1;
    screen.dataset.shape=mode;
    // Oversample subpixel edges while keeping both working surfaces small.
    density=mode==="wide"?1.4:1.5;
    canvas.width=Math.round(view.w*density);canvas.height=Math.round(view.h*density);
    canvas.hidden=true;
    const cover=poster=new Image();
    cover.decoding="async";cover.fetchPriority="high";
    cover.onload=()=>{if(cover===poster){art=true;request()}};
    cover.src=view.still;
    requestAssembly(view);
  }
  function finish(){
    if(!space)return;
    ended=true;cancelAnimationFrame(pending);pending=0;release();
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
    // Once the header is interactive, focus must not remove its spacer between press and release.
    if(screen.classList.contains("release"))return;
    // Keyboard users can tab straight on to Help, navigation or the item.
    finish();
  }
  // A cached sheet can beat the high-resolution photo on a slow connection.
  // Keep the same final pose inside this card even after the fixed layer exits.
  function holdLastFrame(){
    if(!complete||photo.complete||photo.dataset.final!=="red"||heldPhoto===photo)return;
    const still=document.createElement("canvas");
    const {w,h}=view;
    still.width=Math.min(w,h*.8);still.height=Math.min(h,w*1.25);
    const ink=still.getContext("2d",{alpha:false});
    if(!ink)return;
    const last=keys[keys.length-1];
    ink.fillStyle="#070709";ink.fillRect(0,0,still.width,still.height);
    ink.drawImage(sheet,last[0],last[1],last[2],last[3],
      last[4]+last[6]+(still.width-w)/2,last[5]+last[7]+(still.height-h)/2,last[2],last[3]);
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
    const {w:pw,h:ph}=view;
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
    // If the image arrives during an early swipe, start at the last still
    // position, never jump into mid-air or play catch-up in the background.
    if(!complete){start=p;if(p>.20)late=true}
    if(p<.018){late=false;start=0}
    if(p<start)start=p;
    const motion=complete&&!late&&!failed;
    const f=motion?Math.min((p-start)/(.855-start),1):0;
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
    if(motion&&(f!==frame||f===1&&!transfer)){
      paintAt(f);frame=f;canvas.hidden=false;
    }else if(!motion){
      frame=-1;canvas.hidden=true;
    }
    // The intact, high-resolution emblem softens into its individual pieces.
    if(art){
      if(host.firstChild!==poster){poster.alt="";host.prepend(poster)}
      const opacity=motion?1-smooth(0,.036,f):1;
      poster.style.opacity=String(opacity);
      poster.hidden=opacity===0;
    }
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
#opening-stage[data-shape=classic] .opening-portrait{background:var(--lead-bg,#070709) url("data:image/webp;base64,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") center / contain no-repeat}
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
#opening-travel{height:clamp(268px,94svh,886px);overflow-anchor:none;pointer-events:none}
#opening-stage{position:fixed;z-index:21;inset:0;color:#fafafa;isolation:isolate;overflow:hidden;contain:strict}
#opening-stage.docked{position:absolute;bottom:auto;height:100vh;height:100dvh}
#opening-stage:before{content:"";position:absolute;inset:0;background:#070709;opacity:var(--veil,1)}
#opening-stage.release{pointer-events:none}
#opening-stage .opening-portrait{position:absolute;top:0;left:0;transform-origin:0 0;will-change:transform;pointer-events:none;background:transparent center/contain no-repeat}
#opening-stage .opening-portrait :is(img,canvas){display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
#opening-stage .opening-portrait img{z-index:1}
#opening-stage .opening-portrait [hidden]{display:none!important}
#opening-stage[data-shape=phone] .opening-portrait{background-image:url("data:image/webp;base64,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")}
#opening-stage[data-shape=wide] .opening-portrait{background-image:url("data:image/webp;base64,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")}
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
