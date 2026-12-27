// Interactive artwork for the review shop. The rig and stage originate in
// the studio's Arena prototype. No demo inventory, prices or order handlers.
// Everything below is scoped to the rendered page, with no external requests.
export function motion({api,hero,main,catalog}) {
  const {tr,lang,dialog,byId,setup,lineLimit}=api;
  const systemMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced=()=>systemMotion.matches;
  const state={locale:"",page:"",manual:false};
  const active=()=>state.page==="shop"&&!document.hidden&&!dialog.open;
  const palette={
    hero:{c1:[225,29,40], c2:[95,145,226], energy:1},
    catalog:{c1:[210,36,55], c2:[148,163,184], energy:.58},
    clash:{c1:[239,35,60], c2:[245,158,11], energy:1.18}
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
  // Decorative footage is optional. Keep the original JPEG visible until
  // playback actually starts, including when a browser declines autoplay.
  function installFilm(){
    const film=document.createElement("video");
    if(!film.canPlayType?.("video/mp4"))return ()=>{};
    film.className="m13-film";
    film.muted=film.defaultMuted=film.playsInline=film.loop=true;
    film.preload="none";
    film.disablePictureInPicture=true;
    film.setAttribute("aria-hidden","true");
    const toggle=document.createElement("button");
    toggle.type="button";toggle.className="m13-film-toggle";
    toggle.innerHTML='<svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true"><path class="pause" d="M4 3h4v14H4zM12 3h4v14h-4z"/><path class="play" d="M5 2 18 10 5 18Z"/></svg>';
    hero.insertBefore(film,stage);
    hero.append(toggle);
    const connection=navigator.connection;
    let visible=!("IntersectionObserver" in window), obscured=false;
    let manual=null, failed=false, requested=false,playId=0;
    function label(){
      const playing=requested&&!film.paused;
      const text=playing?tr("Pause the duel","Pausar el duelo"):tr("Play the duel","Reproducir el duelo");
      toggle.setAttribute("aria-label",text);
      toggle.title=text;
      toggle.classList.toggle("is-playing",playing);
    }
    function stop(){
      playId++;
      requested=false;
      film.pause();
      label();
    }
    function sync(hiddenByRig=obscured){
      obscured=hiddenByRig;
      toggle.hidden=obscured||state.manual||failed;
      const enabled=manual??(!reduced()&&!connection?.saveData);
      if(toggle.hidden||!active()||!visible||!enabled){
        if(requested)stop();else label();
        return;
      }
      if(!requested){
        requested=true;
        const token=++playId;
        if(!film.hasAttribute("src"))film.src="/assets/hero-duel.mp4";
        film.play().catch(()=>{
          if(!requested||token!==playId)return;
          manual=false;stop();
        });
      }
      label();
    }
    function preference(){
      if(reduced()||connection?.saveData){
        if(manual===true)manual=null;
        hero.classList.remove("m13-running");
      }
      sync();
    }
    film.addEventListener("playing",()=>{
      if(!requested){film.pause();return;}
      hero.classList.add("m13-running");
      label();
    });
    film.addEventListener("pause",()=>{
      if(requested&&film.paused)requested=false;
      label();
    });
    film.addEventListener("error",()=>{
      failed=true;
      hero.classList.remove("m13-running");
      sync();
    },{once:true});
    toggle.addEventListener("click",()=>{
      manual=film.paused;
      sync();
    });
    if(!visible){
      new IntersectionObserver(entries=>{
        visible=entries[entries.length-1].isIntersecting;
        sync();
      }).observe(hero);
    }
    systemMotion.addEventListener?.("change",preference);
    connection?.addEventListener?.("change",preference);
    window.addEventListener("pagehide",stop);
    return sync;
  }
  const filmState=installFilm();
  let rigCoversFilm=false;
  const clash=document.createElement("section");
  clash.setAttribute("aria-labelledby","arena-heading");clash.className="m13-clash";
  clash.innerHTML=`<div class="m13-clash-copy">
      <p class="pages-eyebrow"></p><h2 id="arena-heading"></h2>
      <p class="m13-scene-help"></p>
      <div class="m13-scene-actions">
        <button type="button" class="m13-replay"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2.5 9M3 4v6h6"/></svg><span></span></button>
        <button type="button" class="m13-open-base" hidden></button>
      </div>
    </div>
    <div class="m13-scene-view">
      <div class="m13-clash-stage" aria-hidden="true">
      <div class="m13-clash-camera">
      <div class="m13-clash-floor"></div>
      <svg class="m13-clash-svg" focusable="false" aria-hidden="true" viewBox="0 0 1000 440" xmlns="http://www.w3.org/2000/svg">
      <defs>
      <linearGradient id="m13ClashRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff5c66" />
      <stop offset="55%" stop-color="#e11d28" />
      <stop offset="100%" stop-color="#890d15" />
      </linearGradient>
      <linearGradient id="arena-rival-blade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="var(--rival-accent)" />
      <stop offset="100%" stop-color="#11131d" />
      </linearGradient>

      <radialGradient id="arena-impact-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="28%" stop-color="#fbbf24" />
      <stop offset="62%" stop-color="rgba(225,29,40,0.45)" />
      <stop offset="100%" stop-color="rgba(225,29,40,0)" />
      </radialGradient>
      </defs>

        <!-- Left Fighter: Rojo (Base 13) Lunge -->
      <g transform="translate(360 232)">
      <g class="m13-fighter-left">
      <!-- Dynamic motion arc -->
      <path d="M-90 -115 Q38 -92 142 -26" fill="none" stroke="rgba(255,92,102,0.4)" stroke-width="5" stroke-linecap="round" />
      <!-- Forward Katana Strike -->
      <polygon points="56,-22 178,-62 170,-46 58,-8" fill="#181c28" stroke="#ff5c66" stroke-width="2" />
      <!-- Legs -->
      <path d="M-12 20 L-58 76 L-82 134 L-52 138 L-34 86 L6 34 Z" fill="url(#m13ClashRed)" stroke="#ff828a" stroke-width="1.6" />
      <path d="M12 20 L48 68 L62 132 L36 136 L22 80 L-2 32 Z" fill="url(#m13ClashRed)" stroke="#ff828a" stroke-width="1.6" />
      <!-- Torso leaning forward -->
      <polygon points="-24,-62 28,-54 18,22 -20,20" fill="url(#m13ClashRed)" stroke="#ff828a" stroke-width="1.8" />
      <text x="2" y="-14" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="18" font-weight="800" font-family="Chakra, sans-serif">13</text>
      <!-- Arms -->
      <path d="M-22 -48 L-64 -26 L-50 8 L-32 0 L-42 -20 L-12 -32 Z" fill="url(#m13ClashRed)" stroke="#ff828a" stroke-width="1.5" />
      <path d="M22 -46 L68 -36 L76 -12 L52 -8 L50 -22 L14 -30 Z" fill="url(#m13ClashRed)" stroke="#ff828a" stroke-width="1.5" />
      <!-- Helmet -->
      <polygon points="-10,-98 22,-94 26,-64 6,-54 -14,-66" fill="url(#m13ClashRed)" stroke="#ff828a" stroke-width="1.8" />
      </g>
      </g>

        <!-- Right Fighter: Switchable Boss (Filo Oscuro / Unidad 9 / Aracno) -->
      <g transform="translate(650 232)">
      <g class="m13-fighter-right">
      <g class="m13-rival-body">
      <!-- Jagged Crimson/Obsidian Greatsword -->
      <path d="M-48 -10 L-156 -88 L-144 -56 L-168 -44 L-126 -14 L-140 2 L-56 12 Z" fill="url(#arena-rival-blade)" stroke="#fbbf24" stroke-width="1.7" />
      <line x1="-54" y1="-2" x2="-142" y2="-66" stroke="#ff5c66" stroke-width="2.5" opacity="0.85" />
      <!-- Legs -->
      <path d="M-12 16 L-46 74 L-58 136 L-28 138 L-16 82 L8 28 Z" fill="#14161f" stroke="#dc2626" stroke-width="1.7" />
      <path d="M18 16 L52 74 L70 136 L42 138 L24 82 L4 28 Z" fill="#14161f" stroke="#dc2626" stroke-width="1.7" />
      <!-- Knee Gold Trim -->
      <polygon points="-44,68 -24,62 -22,82 -42,84" fill="#f59e0b" />
      <polygon points="48,68 28,62 26,82 46,84" fill="#f59e0b" />
      <!-- Torso & Shoulder Pauldrons -->
      <polygon points="-32,-68 34,-68 24,18 -20,18" fill="#151721" stroke="#dc2626" stroke-width="2" />
      <polygon points="-18,-54 20,-54 12,-24 1,-16 -10,-24" fill="#dc2626" stroke="#fbbf24" stroke-width="1.6" />
      <polygon points="-50,-66 -22,-74 -18,-42 -48,-40" fill="#dc2626" stroke="#fbbf24" stroke-width="1.6" />
      <polygon points="54,-66 24,-74 20,-42 50,-40" fill="#dc2626" stroke="#fbbf24" stroke-width="1.6" />
      <!-- Arms -->
      <path d="M-28 -50 L-68 -24 L-54 14 L-34 6 L-44 -18 L-16 -36 Z" fill="#191b26" stroke="#fbbf24" stroke-width="1.4" />
      <path d="M32 -50 L66 -16 L52 28 L34 20 L44 -12 L20 -36 Z" fill="#191b26" stroke="#fbbf24" stroke-width="1.4" />
      <!-- Horned Samurai-Mech Helm -->
      <polygon points="-16,-106 18,-106 24,-74 1,-62 -22,-74" fill="#151721" stroke="#dc2626" stroke-width="1.9" />
      <polygon points="-14,-98 -54,-120 -18,-86" fill="#1a1c27" stroke="#dc2626" stroke-width="1.5" />
      <polygon points="16,-98 56,-120 20,-86" fill="#1a1c27" stroke="#dc2626" stroke-width="1.5" />
      <polygon points="1,-124 -9,-98 11,-98" fill="#dc2626" stroke="#fbbf24" stroke-width="1.3" />
      <path d="M-13 -84 L1 -78 L15 -84 L10 -75 L1 -72 L-8 -75 Z" fill="#fbbf24" />
      </g>
</g>
      </g>

        <!-- Center Kinetic Impact Flash & Energy Shockwave Rings -->
      <g transform="translate(500 186)">
      <g class="m13-clash-impact">
      <circle cx="0" cy="0" r="118" fill="url(#arena-impact-glow)" />
      <circle cx="0" cy="0" r="78" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="14 10" opacity="0.85" />
      <circle cx="0" cy="0" r="112" fill="none" stroke="var(--rival-accent)" stroke-width="1.6" opacity="0.65" />
      <polygon points="0,-78 9,-12 72,0 9,12 0,78 -9,12 -72,0 -9,-12" fill="#ffffff" opacity="0.92" />
      </g>
      </g>
      </svg>
      </div>
      </div>
      <div class="m13-scrub">
        <span aria-hidden="true">01</span>
        <input type="range" min="1" max="24" step="1" value="1">
        <span aria-hidden="true">24</span>
      </div>
    </div>`;
  catalog.after(clash);
  const scrub=clash.querySelector("input");
  const replay=clash.querySelector(".m13-replay");
  const baseButton=clash.querySelector(".m13-open-base");
  const base=byId.get(setup.baseId);
  // The shared product dialog restores its grid card. For this second entry
  // point that card can be several screens above the person using the keyboard.
  baseButton.addEventListener("click",()=>{
    if(baseButton.hidden||!baseButton.dataset.detail)return;
    dialog.addEventListener("close",()=>{
      if(!dialog.open&&state.page==="shop"&&!baseButton.hidden){
        baseButton.focus({preventScroll:true});
      }
    },{once:true});
  });
  function refreshBase(){
    // Hand off to the same delegated detail action as a real product card.
    // If the anchor product isn't saleable in this market, omit the action.
    const available=base && !base.conceptOnly && !base.separateTab && base.group!=="drafts" && lineLimit(base)>0;
    baseButton.hidden=!available;
    if(available){
      baseButton.dataset.detail=base.id;
      baseButton.textContent=tr("Explore ","Ver ")+base.title[lang()]+" ↗";
    }else delete baseButton.dataset.detail;
  }
  function localize(){
    const label=tr("Exploded view","Vista por piezas");
    const action=state.manual?tr("Reassemble","Armar"):label;
    inspect.setAttribute("aria-label",action);
    inspect.title=action;
    inspect.querySelector("span").textContent=action;
    stage.querySelector(".m13-caption").textContent=tr("Design study","Diseño conceptual");
    clash.querySelector(".pages-eyebrow").textContent=tr("Stop motion / 24 frames","Stop motion / 24 cuadros");
    clash.querySelector("h2").textContent=tr("Freeze the action","Congela la acción");
    clash.querySelector(".m13-scene-help").textContent=tr("Drag the slider to find a pose for your next scene.","Mueve el control para elegir una pose para tu próxima escena.");
    replay.querySelector("span").textContent=tr("Replay","Repetir");
    replay.hidden=reduced();
    scrub.setAttribute("aria-label",tr("Duel frame","Cuadro del duelo"));
    refreshBase();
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
      clash.style.setProperty("--m13-tilt-x",stage.style.getPropertyValue("--m13-tilt-x"));
      clash.style.setProperty("--m13-tilt-y",stage.style.getPropertyValue("--m13-tilt-y"));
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
  function duel(root) {
    const camera = root.querySelector(".m13-clash-camera");
    const left = root.querySelector(".m13-fighter-left");
    const right = root.querySelector(".m13-fighter-right");
    const impact = root.querySelector(".m13-clash-impact");
    let clashPulsed = false;

    function applyClash(c) {
      // Standoff (0..0.32) -> Clash lunge (0.32..0.56) -> Freeze spotlight (0.56..1.0)
      const lunge = smoothstep(0.10, 0.54, c);
      const settle = smoothstep(0.56, 0.95, c);
      const impactEnv = smoothstep(0.40, 0.54, c) * (1 - smoothstep(0.76, 1.0, c) * 0.42);

      const zoom = 0.96 + lunge * 0.10 - settle * 0.03;
      const flX = lerp(-140, -12, lunge) - settle * 8;
      const frX = lerp(140, 12, lunge) + settle * 8;
      const flY = Math.sin(lunge * Math.PI) * -14;
      const frY = Math.sin(lunge * Math.PI) * -10;
      const flRot = lerp(-9, 6, lunge);
      const frRot = lerp(9, -6, lunge);

      if (camera) camera.style.setProperty("--clash-zoom", zoom.toFixed(3));
      if (left) {
        left.style.setProperty("--fl-x", flX.toFixed(1) + "px");
        left.style.setProperty("--fl-y", flY.toFixed(1) + "px");
        left.style.setProperty("--fl-rot", flRot.toFixed(2) + "deg");
      }
      if (right) {
        right.style.setProperty("--fr-x", frX.toFixed(1) + "px");
        right.style.setProperty("--fr-y", frY.toFixed(1) + "px");
        right.style.setProperty("--fr-rot", frRot.toFixed(2) + "deg");
      }
      if (impact) {
        impact.style.setProperty("--impact-op", impactEnv.toFixed(3));
        impact.style.setProperty("--impact-sc", (0.45 + impactEnv * 0.72).toFixed(3));
        impact.style.setProperty("--impact-rot", (c * 34).toFixed(1) + "deg");
      }

      if (c >= 0.48 && c <= 0.62 && !clashPulsed) {
        clashPulsed = true;
        if(!reduced())arena?.pulse(.67,.52,.82);
      } else if (c < 0.36) {
        clashPulsed = false;
      }
    }
    return applyClash;
  }
  const {pose,requestAssembly}=rig(stage),fight=duel(clash);
  let lastPose=-1,lastFrame=-1,manualFrame=false,raf=0,tween=0,playId=0;
  function setProgress(p){
    if(p===lastPose)return;
    lastPose=p;
    const opacity=smoothstep(.025,.135,p)*(1-smoothstep(.905,1,p));
    if((opacity>.5)!==rigCoversFilm){
      rigCoversFilm=opacity>.5;
      filmState(rigCoversFilm);
    }
    hero.style.setProperty("--rig-alpha",opacity.toFixed(3));
    pose(p);
  }
  function setFrame(n){
    const num=Math.round(clamp(n,1,24));
    if(lastFrame===num)return;
    lastFrame=num;
    scrub.value=String(num);
    scrub.setAttribute("aria-valuetext",tr("Frame ","Cuadro ")+num+tr(" of 24"," de 24"));
    scrub.style.setProperty("--played",((num-1)*100/23).toFixed(2)+"%");
    fight((num-1)/23);
  }
  let gridMode="";
  const scrollFraction=r=>clamp((window.scrollY-32)/Math.max(140,Math.min(310,r.height*.72)),0,1);
  function track(){
    raf=0;
    if(!active())return;
    const top=hero.getBoundingClientRect(),bottom=clash.getBoundingClientRect();
    const height=window.innerHeight;
    if(!state.manual&&!tween)setProgress(reduced()?0:scrollFraction(top));
    if(!manualFrame&&!playId){
      const p=reduced() ? .56 : clamp((height-bottom.top)/Math.max(185,Math.min(bottom.height*1.05,height*.65)),0,1);
      setFrame(1+p*23);
    }
    const mode=bottom.top<height*.76?"clash":top.bottom>100?"hero":"catalog";
    if(mode!==gridMode){gridMode=mode;arena?.setMood(mode);}
  }
  function schedule(){
    if(!active()||reduced())return;
    if(!raf)raf=requestAnimationFrame(track);
    arena?.scroll();
  }
  function toggleStudy(){
    state.manual=!state.manual;
    filmState();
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
  function cancelReplay(){
    cancelAnimationFrame(playId);playId=0;
  }
  replay.addEventListener("click",()=>{
    if(!active()||reduced())return;
    cancelReplay();
    manualFrame=true;
    const start=performance.now();
    const play=now=>{
      if(!active()||reduced()){playId=0;return;}
      const n=1+Math.floor((now-start)*.013);
      setFrame(n);
      playId=n<24?requestAnimationFrame(play):0;
    };
    play(start);
  });
  scrub.addEventListener("input",()=>{
    cancelReplay();manualFrame=true;
    setFrame(Number(scrub.value));
  });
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
    cancelReplay();
    cancelAnimationFrame(raf);raf=0;
    cancelAnimationFrame(tween);tween=0;
    arena?.stop();
    const on=state.page==="shop";
    filmState();
    clash.hidden=!on;
    layer.hidden=!on||reduced();
    if(!on)return;
    localize();
    if(!active())return;
    if(!reduced()){
      requestAssembly();
      if(arena===undefined)arena=arenaLayer(canvas);
      arena?.resize();
    }
    lastFrame=-1;
    setProgress(state.manual ? .54 : 0);
    if(manualFrame)setFrame(Number(scrub.value));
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
  new MutationObserver(refreshBase).observe(grid,{childList:true});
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
.m13-rig-stage{
  --fig-primary:#e11d28;--fig-hi:#ff5861;--fig-dark:#870811;--fig-glow:rgba(225,29,40,.45);
  --m13-tilt-x:0deg;--m13-tilt-y:0deg;position:absolute;right:0;inset-block:0;width:60%;z-index:0;
  display:grid;place-items:center;pointer-events:none;perspective:900px;opacity:var(--rig-alpha,0);
  background:radial-gradient(ellipse at 51% 60%,#75132166,transparent 62%),linear-gradient(90deg,transparent 0%,#0b0a10 20%,#0b0a10 100%)
}
.m13-rig-stage::before{content:"";position:absolute;inset:0;opacity:.3;
  background:linear-gradient(90deg,#94555f55 1px,transparent 1px) center/32px 32px,linear-gradient(180deg,#94555f55 1px,transparent 1px) center/32px 32px;
  mask-image:radial-gradient(ellipse at center,black 18%,transparent 70%)}
body[data-page=shop] .brand-hero #intro{z-index:1;position:relative;}
body[data-page=shop] .brand-hero>img{opacity:calc(1 - var(--rig-alpha,0));transform:scale(calc(1 + .06 * var(--rig-alpha,0)))}
.m13-rig-camera{position:absolute;inset-block:0;left:50%;height:100%;width:auto;aspect-ratio:6/7;translate:-50% 0;transform-style:preserve-3d;
  transform:scale(var(--cam-zoom,1)) translate3d(var(--cam-x,0px),var(--cam-y,0px),0) rotateX(calc(var(--cam-rx,0deg) + var(--m13-tilt-x))) rotateY(calc(var(--cam-ry,0deg) + var(--m13-tilt-y)))}
.m13-rig-svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 6px 8px #0006)}
.m13-part {
  transform-box: fill-box;
  transform-origin: center;
  transform: translate3d(var(--tx, 0px), var(--ty, 0px), 0) rotate(var(--rot, 0deg)) scale(var(--sc, 1));
  opacity: var(--op, 1);
}
.m13-caption{position:absolute;top:18px;right:18px;text-transform:uppercase;letter-spacing:.12em;font-size:9px;color:#e4cfda}
body[data-page] .m13-explore,body[data-page] .m13-scene-actions button{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:700 13px/1.25 Inter,system-ui,sans-serif;min-height:44px;padding:10px 15px;background:#12141bee;color:#fff;border:1px solid #ffffff42;border-radius:12px;cursor:pointer}
body[data-page] .m13-explore{position:absolute;right:19px;bottom:19px;z-index:2;background:#0a0b10c9;backdrop-filter:blur(10px)}
body[data-page] .m13-explore:hover,body[data-page] .m13-explore[aria-pressed=true],body[data-page] .m13-replay:hover{background:#30252d;border-color:#ff797c}
body[data-page] .m13-explore svg{color:#ff737b}
.m13-clash{--m13-tilt-x:0deg;--m13-tilt-y:0deg;--rival-glow:#70400050;--rival-accent:#ffad57;
  margin:clamp(30px,5vw,70px) 0 0;display:grid;grid-template-columns:2fr 3fr;align-items:center;gap:14px;
  border:1px solid #31313d;border-radius:20px;overflow:hidden;color:white;background:linear-gradient(115deg,#10111bfa,#120e13e5)}
.m13-clash-copy{padding:clamp(20px,3.5vw,48px) 0 clamp(20px,3.5vw,48px) clamp(20px,3.5vw,48px)}
.m13-clash .pages-eyebrow{color:#ff777d}
body[data-page] .m13-clash h2{margin:14px 0;color:#fff;font:750 clamp(32px,3vw,48px)/.99 Chakra,Inter,system-ui,sans-serif;letter-spacing:-.045em;text-transform:uppercase;text-wrap:balance}
.m13-scene-help{max-width:35ch;font-size:15px;color:#c2c6d6;line-height:1.5;margin:0}
.m13-scene-actions{display:flex;flex-wrap:wrap;gap:8px;margin:21px 0 0}
body[data-page] .m13-scene-actions .m13-open-base{color:#0b0d11;background:#fff;border-color:white}
body[data-page] .m13-scene-actions .m13-open-base:hover{background:#ffdcd9}
.m13-scene-view{position:relative;min-width:0;padding:0 0 8px}
.m13-clash-stage{position:relative;overflow:hidden;perspective:1200px;pointer-events:none;mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.m13-clash-camera{position:relative;isolation:isolate;aspect-ratio:1000/440;
  background:radial-gradient(ellipse at 29% 50%,#ed132a30,transparent 56%),radial-gradient(ellipse at 70% 55%,var(--rival-glow),transparent 58%);
  transform:scale(var(--clash-zoom,1)) rotateX(calc(var(--m13-tilt-x)*.55)) rotateY(calc(var(--m13-tilt-y)*.55))}
.m13-clash-floor {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: -24%;
  height: 58%;
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0 1px, transparent 1px 44px),
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.06) 0 1px, transparent 1px 28px);
  transform: perspective(420px) rotateX(68deg);
  mask-image: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.9) 45%, transparent);
  -webkit-mask-image: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.9) 45%, transparent);
}

.m13-clash-svg {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: block;
}

.m13-fighter-left {
  transform-box: fill-box;
  transform-origin: center;
  transform: translate3d(var(--fl-x, -120px), var(--fl-y, 0px), 0) rotate(var(--fl-rot, -4deg)) scale(var(--fl-sc, 1));
}

.m13-fighter-right {
  transform-box: fill-box;
  transform-origin: center;
  transform: translate3d(var(--fr-x, 120px), var(--fr-y, 0px), 0) rotate(var(--fr-rot, 4deg)) scale(var(--fr-sc, 1));
}

.m13-clash-impact {
  transform-box: fill-box;
  transform-origin: center;
  opacity: var(--impact-op, 0);
  transform: scale(var(--impact-sc, 0.4)) rotate(var(--impact-rot, 0deg));
}
.m13-scrub{display:flex;align-items:center;gap:14px;max-width:80%;margin:-8px auto 0;position:relative;font:600 11px/1.1 Inter,system-ui;color:#cccdd8;font-variant-numeric:tabular-nums}
.m13-scrub input[type=range]{appearance:none;min-width:0;flex:1;height:44px;background:transparent;cursor:ew-resize;padding:0;accent-color:#ff4a51;border:none;box-shadow:none;touch-action:pan-y}
.m13-scrub input::-webkit-slider-runnable-track{height:4px;border-radius:3px;background:linear-gradient(90deg,#ff5861 var(--played,0%),#514b55 var(--played,0%))}
.m13-scrub input::-webkit-slider-thumb{appearance:none;border:none;background:#fff;box-shadow:0 0 0 4px #e3354466;border-radius:50%;height:14px;width:14px;margin-top:-5px}
.m13-scrub input::-moz-range-track{height:4px;border-radius:3px;background:#514b55}
.m13-scrub input::-moz-range-thumb{border:none;background:#fff;box-shadow:0 0 0 4px #e3354466;border-radius:50%;width:14px;height:14px}
@media(max-width:1079px){
  .m13-rig-stage{width:51%}
  .m13-caption{display:none}
  body[data-page] .m13-explore{right:10px;bottom:10px;min-height:40px;padding:8px 10px;font-size:12px}
}
@media(max-width:820px){
  .m13-clash{grid-template-columns:1fr;gap:0}
  .m13-clash-copy{padding:25px 22px 0}
  .m13-clash .m13-scene-help{max-width:none;font-size:14px}
  .m13-clash .m13-clash-stage{max-width:540px;margin:auto}
  .m13-clash .m13-scene-actions{margin-top:16px}
}
@media(max-width:740px){
  body[data-page] .m13-explore{top:7px;bottom:auto;right:7px;min-width:42px;min-height:42px;padding:9px}
  body[data-page] .m13-explore span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
  .m13-rig-stage{inset:0;width:100%;background:radial-gradient(ellipse,#601321a3,transparent 70%),#0b0b11}
  .m13-rig-camera{height:78%;top:-1%}
  body[data-page=shop] .brand-hero #intro :is(h1,small,.hero-lead){opacity:calc(1 - var(--rig-alpha,0))}
  body[data-page=shop] .brand-hero #intro{position:static}
  body[data-page=shop] .brand-hero .hero-ctas{position:relative;translate:0 calc(15px * var(--rig-alpha,0))}
  body[data-page] .m13-scene-actions button{font-size:12px;padding:10px}
}
/* Separate the moving subjects from the headline and preserve all hit targets. */
body[data-page] .m13-film{
  position:absolute;top:0;right:0;width:52%;height:100%;pointer-events:none;
  z-index:-2;object-fit:cover;object-position:50% 47%;opacity:0;
  mask-image:linear-gradient(to right,transparent 5%,#0002 12%,#000 23%);
}
body[data-page] .brand-hero.m13-running>img{opacity:0}
body[data-page] .m13-running>.m13-film{opacity:calc(1 - var(--rig-alpha,0))}
body[data-page] .m13-running::before{background:linear-gradient(90deg,#08090c 38%,#08090cc7 51%,transparent 62%),linear-gradient(0deg,#07070a55,transparent 25%)}
body[data-page] .m13-film-toggle{
  position:absolute;right:19px;top:19px;z-index:2;width:44px;height:44px;display:grid;place-items:center;
  color:#fff;border:1px solid #ffffff42;background:#0a0b10cf;backdrop-filter:blur(10px);cursor:pointer;border-radius:50%;padding:0
}
body[data-page] .m13-film-toggle:is(:hover,:focus-visible){background:#34232a;border-color:#ff797c}
body[data-page] .m13-film-toggle:focus-visible{outline:2px solid #fff;outline-offset:2px}
.m13-film-toggle.is-playing .play,.m13-film-toggle:not(.is-playing) .pause{display:none}
@media(max-width:1079px){
  body[data-page] .m13-film-toggle{right:10px;top:10px;width:42px;height:42px}
  body[data-page] .m13-film{width:54%}
  body[data-page] .m13-running::before{background:linear-gradient(90deg,#08090c 36%,#08090cb0 48%,transparent 66%)}
}
@media(max-width:740px){
  body[data-page] .m13-film-toggle{top:auto;right:7px;bottom:7px}
  body[data-page] .m13-film{width:65%;right:-4%;object-position:40% 46%}
  body[data-page] .m13-running::before{background:linear-gradient(90deg,#08090c 35%,#08090cbb 44%,transparent 61%),linear-gradient(0deg,#08090cd6,transparent 35%)}
  body[data-page] .brand-hero #intro h1{max-width:46vw;font-size:clamp(23px,6.75vw,36px);margin:13px 0 16px}
  body[data-page] .brand-hero #intro{width:94%;margin-right:0}
  body[data-page] .brand-hero .hero-ctas{padding-right:50px}
}
@media(max-width:410px){
  body[data-page] .brand-hero #intro h1{max-width:44vw}
  body[data-page] .brand-hero #intro .hero-ctas a{padding-inline:9px;font-size:11.75px}
}
@media(max-width:355px){
  body[data-page] .brand-hero #intro .hero-ctas{padding-right:43px;gap:5px}
  body[data-page] .brand-hero #intro .hero-ctas a{padding-inline:6px;font-size:11px;letter-spacing:-.025em}
  body[data-page] .brand-hero #intro h1{margin-top:12px;margin-bottom:20px}
  body[data-page] .m13-film{object-position:28% 46%}
}
/* The assembly is drawn one tile at a time with no decoder or WebGL loop. */
.m13-rig-stage.has-assembly .m13-rig-camera{display:none}
.m13-assembly{position:absolute;top:0;left:50%;translate:-50% 0;height:100%;width:auto;aspect-ratio:1;
  z-index:1;filter:drop-shadow(0 8px 9px #0009)}
.m13-rig-stage.has-assembly::before{
  background:radial-gradient(closest-side,#8f9ab744,transparent 74%),
    repeating-radial-gradient(circle at 50% 51%,transparent 0 32px,#fe6b6440 32px 33px,transparent 33px 55px),
    linear-gradient(90deg,#ea7d773b 1px,transparent 1px) center/28px 28px,linear-gradient(0deg,#ea7d773b 1px,transparent 1px) center/28px 28px;
  opacity:.78
}
.m13-rig-stage.has-assembly::after{
  content:"";position:absolute;top:50%;left:50%;height:95%;aspect-ratio:1;translate:-50% -50%;
  transform:rotate(calc(var(--m13-story-p,0)*120deg));
  background:repeating-conic-gradient(#e7c8bda8 0 .6deg,transparent .6deg 5deg);
  mask-image:radial-gradient(circle closest-side,transparent 94%,#000 95% 99%,transparent 100%)
}
@media(max-width:740px){
  .m13-assembly{height:79%;top:-1%}
  .m13-rig-stage.has-assembly::after{height:75%;top:38%}
}
@media(prefers-reduced-motion:no-preference){
  @keyframes m13-arrive{from{opacity:.68;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
  @keyframes m13-wave{from{transform:translateX(-105%) skew(-19deg)}to{transform:translateX(105%) skew(-19deg)}}
  @keyframes m13-travel{from{scale:0 1}to{scale:1 1}}
  @supports(animation-timeline:view()){
    body[data-page=shop] #grid>article .picture{
      animation:m13-arrive linear both;animation-timeline:view();animation-range:entry 0% entry 38%
    }
    body[data-page=shop] #grid>article .picture::after{
      content:"";position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(to right,transparent 30%,#ffffff20 50%,transparent 68%);
      animation:m13-wave linear both;animation-timeline:view();animation-range:entry 0% entry 80%
    }
    body[data-page=shop] header::after{
      content:"";position:absolute;bottom:0;left:0;width:100%;height:2px;pointer-events:none;
      background:linear-gradient(90deg,#b81c27,#ff555a 80%,#ffc388);transform-origin:left;
      animation:m13-travel linear both;animation-timeline:scroll(root)
    }
  }
}
@media(prefers-reduced-motion:reduce){
  .m13-arena-layer{display:none}
  .m13-rig-camera,.m13-clash-camera{--m13-tilt-x:0deg!important;--m13-tilt-y:0deg!important}
  body[data-page] .card::after{display:none}
  body[data-page] *,body[data-page] *::before,body[data-page] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
`;
