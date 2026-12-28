// Interactive artwork for the review shop. The rig and stage originate in
// the studio's Arena prototype. No demo inventory, prices or order handlers.
// Everything below is scoped to the rendered page, with no external requests.
export function motion({api,hero,main,catalog}) {
  const {tr,lang,dialog}=api;
  const systemMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced=()=>systemMotion.matches;
  const state={locale:"",page:"",manual:false};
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
  const invLerp = (a, b, v) => clamp((v - a) / (b - a || 1), 0, 1);

  const layer=document.createElement("div");
  layer.className="m13-arena-layer";layer.setAttribute("aria-hidden","true");
  layer.innerHTML='<canvas id="m13-arena-canvas"></canvas><div class="m13-arena-atmosphere"></div>';
  main.before(layer);
  const stage=document.createElement("div");
  stage.className="m13-rig-stage"; stage.setAttribute("aria-hidden","true");
  stage.innerHTML=`
    <div class="m13-rig-camera">
      <svg class="m13-rig-svg" focusable="false" aria-hidden="true" viewBox="-48 -52 696 808" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="m13ArmorGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="var(--fig-hi)" />
            <stop offset="48%" stop-color="var(--fig-primary)" />
            <stop offset="100%" stop-color="var(--fig-dark)" />
          </linearGradient>
          <linearGradient id="m13ArmorDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--fig-primary)" />
            <stop offset="100%" stop-color="var(--fig-dark)" />
          </linearGradient>
          <linearGradient id="m13EndoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3a4256" />
            <stop offset="55%" stop-color="#191d28" />
            <stop offset="100%" stop-color="#0b0d14" />
          </linearGradient>
          <radialGradient id="m13CoreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="35%" stop-color="var(--fig-hi)" />
            <stop offset="100%" stop-color="rgba(225,29,40,0)" />
          </radialGradient>
          <linearGradient id="m13BladeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#475569" />
            <stop offset="45%" stop-color="#151822" />
            <stop offset="100%" stop-color="#090a0f" />
          </linearGradient>
          <radialGradient id="m13StandGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--fig-glow)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        <!-- Blueprint Rings & Technical Axis Guides (revealed in Beats 1-2) -->
        <g class="m13-part" data-part="blueprint-rings">
          <circle cx="300" cy="322" r="228" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="1.2" stroke-dasharray="6 8" />
          <circle cx="300" cy="322" r="168" fill="none" stroke="var(--fig-glow)" stroke-width="1.4" stroke-dasharray="18 10" />
          <line x1="88" y1="322" x2="512" y2="322" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
          <line x1="300" y1="90" x2="300" y2="555" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
        </g>

        <!-- Stop-Motion Stand Base -->
        <g class="m13-part" data-part="stand-base">
          <ellipse cx="300" cy="614" rx="158" ry="38" fill="url(#m13StandGlow)" opacity="0.7" />
          <ellipse cx="300" cy="614" rx="124" ry="26" fill="#11141e" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
          <ellipse cx="300" cy="610" rx="92" ry="17" fill="#090b12" stroke="var(--fig-primary)" stroke-width="1.4" opacity="0.8" />
          <text x="300" y="615" text-anchor="middle" fill="rgba(255,255,255,0.34)" font-size="16" font-weight="800" font-family="Chakra, sans-serif">13</text>
        </g>

        <!-- Stop-Motion Articulated Arm -->
        <g class="m13-part" data-part="stand-arm">
          <path d="M300 600 L254 494 L276 376 L300 352" fill="none" stroke="#181c28" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M300 600 L254 494 L276 376 L300 352" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="254" cy="494" r="8" fill="#0f121a" stroke="var(--fig-primary)" stroke-width="2.2" />
          <circle cx="276" cy="376" r="7" fill="#0f121a" stroke="var(--fig-primary)" stroke-width="2" />
        </g>

        <!-- Inner Carbon Endoskeleton (Revealed when armor explodes) -->
        <g class="m13-part" data-part="endo-skeleton">
          <!-- Spine & Pelvis Core -->
          <rect x="288" y="182" width="24" height="176" rx="10" fill="url(#m13EndoGrad)" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" />
          <polygon points="256,222 344,222 332,292 268,292" fill="url(#m13EndoGrad)" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" />
          <polygon points="266,338 334,338 322,382 278,382" fill="url(#m13EndoGrad)" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" />
          <!-- Shoulder, Elbow, Wrist Skeletal Limbs -->
          <polyline points="254,234 202,286 184,368" fill="none" stroke="url(#m13EndoGrad)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" />
          <polyline points="346,234 398,286 416,368" fill="none" stroke="url(#m13EndoGrad)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Hip, Knee, Ankle Skeletal Legs -->
          <polyline points="274,378 242,474 232,576" fill="none" stroke="url(#m13EndoGrad)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
          <polyline points="326,378 358,474 368,576" fill="none" stroke="url(#m13EndoGrad)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Illuminated Mechanical Ball Joints -->
          <g fill="#0e111a" stroke="#38bdf8" stroke-width="2">
            <circle cx="300" cy="196" r="10" />
            <circle cx="250" cy="236" r="11" />
            <circle cx="350" cy="236" r="11" />
            <circle cx="204" cy="296" r="9.5" />
            <circle cx="396" cy="296" r="9.5" />
            <circle cx="300" cy="332" r="10" />
            <circle cx="272" cy="378" r="11" />
            <circle cx="328" cy="378" r="11" />
            <circle cx="242" cy="474" r="10.5" />
            <circle cx="358" cy="474" r="10.5" />
            <circle cx="232" cy="574" r="8.5" />
            <circle cx="368" cy="574" r="8.5" />
          </g>
        </g>

        <!-- Internal Energy Core Pulse (revealed inside torso cavity) -->
        <g class="m13-part" data-part="core-glow">
          <circle cx="300" cy="264" r="56" fill="url(#m13CoreGrad)" />
          <polygon points="300,242 320,264 300,286 280,264" fill="#fff" opacity="0.88" />
        </g>

        <!-- OUTER MODULAR ARMOR PLATES (14 Explodable Parts + Katana) -->
        <!-- Legs: Thighs -->
        <g class="m13-part" data-part="armor-thigh-l">
          <polygon points="256,378 292,382 266,472 228,464" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
          <line x1="258" y1="398" x2="244" y2="452" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
        </g>
        <g class="m13-part" data-part="armor-thigh-r">
          <polygon points="344,378 308,382 334,472 372,464" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
          <line x1="342" y1="398" x2="356" y2="452" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
        </g>

        <!-- Legs: Shins & Armored Boots -->
        <g class="m13-part" data-part="armor-shin-l">
          <polygon points="224,476 262,480 254,568 214,564" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
          <polygon points="234,468 256,472 252,494 230,490" fill="url(#m13ArmorDark)" stroke="var(--fig-hi)" stroke-width="1.4" />
          <path d="M212 568 L254 570 L258 594 L198 594 Q202 574 212 568 Z" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.6" />
        </g>
        <g class="m13-part" data-part="armor-shin-r">
          <polygon points="376,476 338,480 346,568 386,564" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
          <polygon points="366,468 344,472 348,494 370,490" fill="url(#m13ArmorDark)" stroke="var(--fig-hi)" stroke-width="1.4" />
          <path d="M388 568 L346 570 L342 594 L402 594 Q398 574 388 568 Z" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.6" />
        </g>

        <!-- Abdomen & Hip Armor -->
        <g class="m13-part" data-part="armor-abdomen">
          <polygon points="266,312 334,312 324,352 276,352" fill="url(#m13ArmorDark)" stroke="var(--fig-hi)" stroke-width="1.6" />
          <polygon points="260,350 340,350 326,392 300,400 274,392" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
        </g>

        <!-- Chest Cuirass with Embossed 13 Mark -->
        <g class="m13-part" data-part="armor-chest">
          <polygon points="246,214 354,214 344,312 300,322 256,312" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="2" />
          <polygon points="264,226 336,226 326,286 300,296 274,286" fill="rgba(0,0,0,0.18)" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
          <text x="300" y="274" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-size="30" font-weight="800" font-family="Chakra, sans-serif">13</text>
        </g>

        <!-- Left & Right Shoulder Pauldrons -->
        <g class="m13-part" data-part="armor-shoulder-l">
          <polygon points="208,220 250,214 252,262 204,268" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
        </g>
        <g class="m13-part" data-part="armor-shoulder-r">
          <polygon points="392,220 350,214 348,262 396,268" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
        </g>

        <!-- Left & Right Forearms / Biceps -->
        <g class="m13-part" data-part="armor-arm-l">
          <polygon points="200,268 234,276 218,324 186,316" fill="url(#m13ArmorDark)" stroke="var(--fig-hi)" stroke-width="1.6" />
          <polygon points="182,318 214,324 202,380 172,372" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
        </g>
        <g class="m13-part" data-part="armor-arm-r">
          <polygon points="400,268 366,276 382,324 414,316" fill="url(#m13ArmorDark)" stroke="var(--fig-hi)" stroke-width="1.6" />
          <polygon points="418,318 386,324 398,380 428,372" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="1.8" />
        </g>

        <!-- Carbon Grip Hands -->
        <g class="m13-part" data-part="armor-hand-l">
          <rect x="169" y="376" width="28" height="32" rx="8" fill="#181c28" stroke="rgba(255,255,255,0.28)" stroke-width="1.6" />
        </g>
        <g class="m13-part" data-part="armor-hand-r">
          <rect x="403" y="376" width="28" height="32" rx="8" fill="#181c28" stroke="rgba(255,255,255,0.28)" stroke-width="1.6" />
        </g>

        <!-- Tactical Katana Weapon -->
        <g class="m13-part" data-part="weapon-katana">
          <!-- Blade -->
          <polygon points="424,370 436,374 522,134 514,116 504,136" fill="url(#m13BladeGrad)" stroke="rgba(255,255,255,0.34)" stroke-width="1.4" />
          <line x1="432" y1="364" x2="514" y2="124" stroke="var(--fig-hi)" stroke-width="2" opacity="0.88" />
          <!-- Guard & Hilt -->
          <rect x="410" y="366" width="32" height="7" rx="3" transform="rotate(18 426 370)" fill="#242a3a" stroke="var(--fig-hi)" stroke-width="1.2" />
          <line x1="422" y1="374" x2="404" y2="424" stroke="#141824" stroke-width="10" stroke-linecap="round" />
        </g>

        <!-- Faceted Base 13 Helmet Head -->
        <g class="m13-part" data-part="armor-head">
          <polygon points="274,116 326,116 336,144 330,184 300,196 270,184 264,144" fill="url(#m13ArmorGrad)" stroke="var(--fig-hi)" stroke-width="2" />
          <polygon points="282,124 318,124 322,174 300,184 278,174" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.2" />
        </g>
      </svg>
    </div>
    <span class="m13-caption"></span>`;
  const inspect=document.createElement("button");
  inspect.type="button"; inspect.className="m13-explore";
  inspect.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/></svg><span></span>';
  inspect.setAttribute("aria-pressed","false");
  hero.append(stage,inspect);
  function localize(){
    const label=tr("Exploded view","Vista por piezas");
    const action=state.manual?tr("Reassemble","Armar"):label;
    inspect.setAttribute("aria-label",action);
    inspect.title=action;
    inspect.querySelector("span").textContent=action;
    stage.querySelector(".m13-caption").textContent="01 / BASE 13";
  }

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
      stage.style.setProperty("--m13-tilt-x", ((0.5 - pointer.y) * 7.5).toFixed(2) + "deg");
      stage.style.setProperty("--m13-tilt-y", ((pointer.x - 0.5) * 9.5).toFixed(2) + "deg");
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
  function rig(root) {
    const camera = root.querySelector(".m13-rig-camera");
    // Each tile is a separate camera and armor pose from the 3D master.
    // Use the existing vector rig immediately on low-data or unsupported devices.
    const atlas=new Image();
    const turntable=document.createElement("canvas");
    const pen=turntable.getContext("2d");
    turntable.className="m13-assembly";
    turntable.width=turntable.height=360;
    let usable=false,shown=-1;
    const drawPose=progress=>{
      const frame=Math.round(clamp((progress-.1)/.81,0,1)*41);
      if(frame===shown)return;
      pen.clearRect(0,0,360,360);
      pen.drawImage(atlas,frame%7*360,Math.floor(frame/7)*360,360,360,0,0,360,360);
      shown=frame;
    };
    atlas.onload=()=>{
      if(atlas.naturalWidth!==2520||atlas.naturalHeight!==2160)return;
      drawPose(lastPose);
      root.append(turntable);
      root.classList.add("has-assembly");
      usable=true;
    };
    function requestAssembly(){
      if(!pen||atlas.hasAttribute("src")||!active()||reduced()||navigator.connection?.saveData)return;
      atlas.fetchPriority="low";
      atlas.decoding="async";
      atlas.src="/assets/hero-assembly.webp";
    }
    const parts = {};
    root.querySelectorAll(".m13-part[data-part]").forEach((el) => {
      parts[el.dataset.part] = el;
    });
    let reassemblyPulsed = false;
    // Part explosion vectors [tx, ty, rotDeg, scaleDelta]
    const EXPLODE_VECTORS = {
      "armor-head":       [0,    -108, -7,   0.04],
      "armor-chest":      [0,    -34,   0,   0.06],
      "armor-abdomen":    [0,     18,   0,   0.02],
      "armor-shoulder-l": [-106, -54, -18,   0.04],
      "armor-shoulder-r": [106,  -54,  18,   0.04],
      "armor-arm-l":      [-136, -6,  -22,   0.02],
      "armor-arm-r":      [136,  -12,  22,   0.02],
      "armor-hand-l":     [-156,  34, -26,   0],
      "armor-hand-r":     [152,   26,  24,   0],
      "armor-thigh-l":    [-84,   48, -10,   0.02],
      "armor-thigh-r":    [84,    48,  10,   0.02],
      "armor-shin-l":     [-114, 102, -14,   0],
      "armor-shin-r":     [114,  102,  14,   0],
      "weapon-katana":    [146,  -88,  24,   0.06],
      "stand-arm":        [0,     44,   0,   0],
      "stand-base":       [0,     62,   0,  -0.04]
    };

    function setPartTransform(name, tx, ty, rot, sc, op) {
      const el = parts[name];
      if (!el) return;
      el.style.setProperty("--tx", tx.toFixed(1) + "px");
      el.style.setProperty("--ty", ty.toFixed(1) + "px");
      el.style.setProperty("--rot", rot.toFixed(2) + "deg");
      el.style.setProperty("--sc", sc.toFixed(3));
      if (op !== undefined) el.style.setProperty("--op", op.toFixed(3));
    }

    function applyProgress(p) {
      root.style.setProperty("--m13-story-p", p.toFixed(4));

      // Disassembly envelope: rises 0.14..0.42, holds through 0.66, snaps back 0.66..0.85
      const explodeIn = smoothstep(0.14, 0.40, p);
      const reassembleOut = smoothstep(0.66, 0.85, p);
      const explode = clamp(explodeIn * (1 - reassembleOut), 0, 1);

      // Articulation inspection phase (Beat 2)
      const inspect = smoothstep(0.38, 0.52, p) * (1 - smoothstep(0.64, 0.76, p));

      // Lock-in overshoot pop right at reassembly completion
      const lockPulse = Math.sin(clamp(invLerp(0.80, 0.90, p), 0, 1) * Math.PI);
      if (p >= 0.82 && !reassemblyPulsed) {
        reassemblyPulsed = true;
        if(!reduced())arena?.pulse(.72,.42,.75);
      } else if (p < 0.72) {
        reassemblyPulsed = false;
      }
      if(usable){
        drawPose(p);
        return;
      }
      // Camera choreography (zoom, subtle orbit, vertical framing)
      const zoom = 1.04 - explode * 0.13 + inspect * 0.025 - smoothstep(0.86, 1.0, p) * 0.05 + lockPulse * 0.03;
      const camY = -inspect * 3 + smoothstep(0.86, 1.0, p) * 10;
      const camRx = (explode * 4.5 - inspect * 2.5);
      const camRy = (Math.sin(p * Math.PI * 2) * 8.5);

      if (camera) {
        camera.style.setProperty("--cam-zoom", zoom.toFixed(3));
        camera.style.setProperty("--cam-x", "0px");
        camera.style.setProperty("--cam-y", camY.toFixed(1) + "px");
        camera.style.setProperty("--cam-rx", camRx.toFixed(2) + "deg");
        camera.style.setProperty("--cam-ry", camRy.toFixed(2) + "deg");
      }

      // Apply individual part disassembly vectors + subtle articulation flex
      for (const [name, vec] of Object.entries(EXPLODE_VECTORS)) {
        const [vx, vy, vr, vs] = vec;
        let tx = vx * explode;
        let ty = vy * explode;
        let rot = vr * explode;
        const sc = 1 + vs * explode + lockPulse * 0.018;

        // Subtle joint articulation preview in Beat 2
        if (inspect > 0.01) {
          if (name === "armor-arm-r" || name === "armor-hand-r") rot -= inspect * 14;
          if (name === "armor-arm-l" || name === "armor-hand-l") rot += inspect * 10;
          if (name === "weapon-katana") {
            ty -= inspect * 12;
            rot -= inspect * 10;
          }
        }
        setPartTransform(name, tx, ty, rot, sc, 1);
      }

      // Inner endoskeleton & energy core illumination
      setPartTransform("endo-skeleton", 0, 0, 0, 1 + inspect * 0.03, 1);
      setPartTransform("core-glow", 0, 0, 0, 0.72 + explode * 0.55 + lockPulse * 0.25, 0.18 + explode * 0.82);
      setPartTransform("blueprint-rings", 0, 0, p * 26, 0.94 + explode * 0.1, clamp(explode * 1.1, 0, 1));
    }
    return {pose:applyProgress,requestAssembly};
  }
  const {pose,requestAssembly}=rig(stage);
  let lastPose=-1,raf=0,tween=0,gridMode="";
  const setProgress=p=>{
    if(p===lastPose)return;
    lastPose=p;
    pose(p);
  };
  function track(){
    raf=0;
    if(!active())return;
    const top=hero.getBoundingClientRect();
    if(!state.manual&&!tween){
      // Finish reassembly with the figure still in view, even on short phones.
      const distance=Math.max(120,Math.min(290,top.height*.61+15));
      setProgress(reduced()?0:clamp((window.scrollY-8)/distance,0,1));
    }
    const mode=top.bottom>100?"hero":"catalog";
    if(mode!==gridMode){gridMode=mode;arena?.setMood(mode);}
  }
  function schedule(){
    if(!active()||reduced())return;
    if(!raf)raf=requestAnimationFrame(track);
    arena?.scroll();
  }
  function toggleStudy(){
    state.manual=!state.manual;
    inspect.setAttribute("aria-pressed",String(state.manual));
    localize();
    cancelAnimationFrame(tween); tween=0;
    const start=performance.now(), target=state.manual ? .54 : 1;
    const from=state.manual?clamp(lastPose,0,.54):Math.max(.54,lastPose);
    const animate=now=>{
      if(!active()){tween=0;return;}
      const t=reduced()?1:clamp((now-start)/720,0,1);
      setProgress(lerp(from,target,smoothstep(0,1,t)));
      if(t<1)tween=requestAnimationFrame(animate);else tween=0;
    };
    animate(start);
  }
  inspect.addEventListener("click",toggleStudy);
  const grid=catalog.querySelector("#grid");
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
    cancelAnimationFrame(tween);tween=0;
    arena?.stop();
    const on=state.page==="shop";
    layer.hidden=!on||reduced();
    if(!on)return;
    localize();
    if(!active())return;
    if(!reduced()){
      requestAssembly();
      if(arena===undefined)arena=arenaLayer(canvas);
      arena?.resize();
    }
    setProgress(state.manual ? .54 : 0);
    track();
  }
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

export const motionStyle=`
/* Full-viewport field is inert, below the shop and its navigation. */
body[data-page] {isolation:isolate}
body[data-page] .m13-arena-layer{position:fixed;inset:0;overflow:hidden;z-index:-1;pointer-events:none;contain:strict}
#m13-arena-canvas,.m13-arena-atmosphere{width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
.m13-arena-atmosphere{background:radial-gradient(ellipse at calc(var(--m13-px,.48)*100%) calc(var(--m13-py,.4)*100%),rgba(var(--m13-mood-rgb,225,29,40),.07),transparent 47%),radial-gradient(ellipse at 90% 30%,rgba(var(--m13-mood-2-rgb,80,120,200),.04),transparent 54%)}
html[data-theme=light] .m13-arena-atmosphere{opacity:.32}
body[data-page=shop] #grid .card[data-sheen]::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(175px at var(--sheen-x) var(--sheen-y),#fff1,transparent);z-index:1}
body[data-page=shop] #grid .card{position:relative}
body[data-page=shop] .brand-hero{
  isolation:isolate;overflow:hidden;box-shadow:none;position:relative;border:0;border-radius:0;margin-inline:0;
  background:radial-gradient(ellipse 47% 92% at 74% 45%,#8d2d3755,transparent 80%),linear-gradient(96deg,#11121a00,#160f1736);
}
body[data-page=shop] .brand-hero::before,body[data-page=shop] .brand-hero>img{display:none}
body[data-page=shop] .brand-hero #intro{z-index:1;position:relative;margin-left:1%;max-width:52%}
.m13-rig-stage{
  --fig-primary:#e11d28;--fig-hi:#ff5861;--fig-dark:#870811;--fig-glow:rgba(225,29,40,.45);
  --m13-tilt-x:0deg;--m13-tilt-y:0deg;position:absolute;right:0;inset-block:0;width:51%;z-index:0;
  display:grid;place-items:center;pointer-events:none;perspective:900px;
}
.m13-rig-stage::before{content:"";position:absolute;inset:0;opacity:.5;
  background:linear-gradient(90deg,#94555f55 1px,transparent 1px) center/32px 32px,linear-gradient(180deg,#94555f55 1px,transparent 1px) center/32px 32px;
  mask-image:radial-gradient(ellipse at center,black 18%,transparent 72%)}
html[data-theme=light] body[data-page=shop] .brand-hero{background:radial-gradient(ellipse 48% 75% at 74% 45%,#ff969e36,transparent 86%)}
html[data-theme=light] body[data-page=shop] .brand-hero #intro :is(h1,.hero-lead){color:var(--text)}
html[data-theme=light] body[data-page=shop] .brand-hero #intro :is(small,h1 em,h1 b){color:#af1022}
html[data-theme=light] body[data-page=shop] .brand-hero .hero-ctas a:not(.cta){background:#fff;color:#161823;border-color:#9299a6}
.m13-rig-camera{position:absolute;inset-block:0;left:50%;height:100%;width:auto;aspect-ratio:6/7;translate:-50% 0;transform-style:preserve-3d;
  transform:scale(var(--cam-zoom,1)) translate3d(var(--cam-x,0px),var(--cam-y,0px),0) rotateX(calc(var(--cam-rx,0deg) + var(--m13-tilt-x))) rotateY(calc(var(--cam-ry,0deg) + var(--m13-tilt-y)))}
.m13-rig-svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 6px 8px #0006)}
.m13-part {
  transform-box: fill-box;
  transform-origin: center;
  transform: translate3d(var(--tx, 0px), var(--ty, 0px), 0) rotate(var(--rot, 0deg)) scale(var(--sc, 1));
  opacity: var(--op, 1);
}
body[data-page=shop] .m13-caption{position:absolute;top:14px;right:1%;font:700 11px/1.2 Chakra,sans-serif;letter-spacing:.1em;color:var(--muted)}
body[data-page=shop] .m13-explore{
 position:absolute;right:1%;bottom:16px;z-index:2;display:inline-flex;align-items:center;justify-content:center;gap:7px;
 min-height:44px;min-width:44px;border-radius:14px;border:1px solid #f2c8d13d;background:#170e16ec;color:#fff;cursor:pointer;
 font:700 12px/1.25 Inter,sans-serif;padding:0 14px}
body[data-page=shop] .m13-explore:hover,body[data-page=shop] .m13-explore[aria-pressed=true]{background:#53212d;border-color:#ff727f}
body[data-page=shop] .m13-explore svg{color:#ff8991}
@media(max-width:960px){
 body[data-page=shop] .m13-explore{padding:0;bottom:12px}
 body[data-page=shop] .m13-explore span{display:none}
}
@media(max-width:740px){
 body[data-page=shop] .brand-hero{min-height:220px;margin-bottom:12px;padding:14px 0 62px!important;align-items:center;display:flex}
 body[data-page=shop] .brand-hero #intro{position:static;max-width:64%;margin:0}
 body[data-page=shop] .brand-hero #intro small{font-size:9px;line-height:1.4;letter-spacing:.055em}
 body[data-page=shop] .brand-hero #intro h1{font-size:clamp(20px,6.3vw,43px);line-height:1.02;margin:9px 0 2px;text-wrap:balance}
 body[data-page=shop] .brand-hero .hero-ctas{position:absolute;bottom:7px;left:0;gap:7px;margin:0;z-index:2;right:52px;flex-wrap:nowrap}
 body[data-page=shop] .brand-hero .hero-ctas a{min-height:44px;white-space:nowrap;font-size:12px;padding:8px 10px}
 body[data-page=shop] .m13-rig-stage{right:-3%;width:49%;height:100%}
 body[data-page=shop] .m13-rig-camera{height:73%;top:0}
 body[data-page=shop] .m13-explore{bottom:7px;right:0}
 body[data-page=shop] .m13-caption{display:none}
}
@media(max-width:360px){
 body[data-page=shop] .brand-hero .hero-ctas a{font-size:11px;padding-inline:8px}
 body[data-page=shop] .brand-hero #intro h1{font-size:clamp(20px,6.15vw,25px)}
}
/* The assembly is drawn one tile at a time with no decoder or WebGL loop. */
.m13-rig-stage.has-assembly .m13-rig-camera{display:none}
.m13-assembly{position:absolute;top:0;left:50%;translate:-50% 0;height:100%;width:auto;aspect-ratio:1;
  z-index:1;filter:drop-shadow(0 8px 9px #0009)}
.m13-rig-stage.has-assembly::before{
  background:radial-gradient(closest-side,#8f9ab744,transparent 74%),
    repeating-radial-gradient(circle at 50% 51%,transparent 0 32px,#fe6b6422 32px 33px,transparent 33px 55px),
    linear-gradient(90deg,#ea7d773b 1px,transparent 1px) center/28px 28px,linear-gradient(0deg,#ea7d773b 1px,transparent 1px) center/28px 28px;
  opacity:.78
}
.m13-rig-stage.has-assembly::after{
  content:"";position:absolute;top:50%;left:50%;height:95%;aspect-ratio:1;translate:-50% -50%;
  transform:rotate(calc(var(--m13-story-p,0)*120deg));
  background:repeating-conic-gradient(#da939150 0 .6deg,transparent .6deg 5deg);
  mask-image:radial-gradient(circle closest-side,transparent 94%,#000 95% 99%,transparent 100%)
}
@media(max-width:740px){
  .m13-assembly{height:79%;top:-1%}
  .m13-rig-stage.has-assembly::after{height:75%;top:38%}
}
@media(prefers-reduced-motion:no-preference){
  @keyframes m13-travel{from{scale:0 1}to{scale:1 1}}
  @supports(animation-timeline:view()){
    body[data-page=shop] header::after{
      content:"";position:absolute;bottom:0;left:0;width:100%;height:2px;pointer-events:none;
      background:linear-gradient(90deg,#b81c27,#ff555a 80%,#ffc388);transform-origin:left;
      animation:m13-travel linear both;animation-timeline:scroll(root)
    }
  }
}
@media(prefers-reduced-motion:reduce){
  .m13-arena-layer{display:none}
  .m13-rig-camera{--m13-tilt-x:0deg!important;--m13-tilt-y:0deg!important}
  body[data-page] .card::after{display:none}
  body[data-page] *,body[data-page] *::before,body[data-page] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
`;
