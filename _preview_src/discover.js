// Shared, display-only collection. No inventory identifiers, order buttons or external media.
// Amounts are proposed shelf prices in the stated market. Null means undecided.
export function newCollection() {
  const items = [];
  function add(id, type, art, en, es, info, nota, usd, mxn, extra) {
    const usdLabel = usd ? "USD $" + usd.toFixed(2) : null;
    items.push({
      id: "new-" + id, type, art, title: {en, es}, subtitle: {en:info, es:nota},
      prices: { USD:usd || null, MXN:mxn || null }, extra: extra || null,
      priceLabel: {en: usdLabel ? usdLabel+(extra ? " / $" + extra.USD.toFixed(2) : "") : "Price pending",
        es: usdLabel ? usdLabel+(extra ? " / $" + extra.USD.toFixed(2) : "") : "Precio por confirmar"}
    });
  }
  add("random-6pack","packs","random","Random six-pack","Pack sorpresa de seis",
    "Six practice figures. Colors are random and may repeat. Stands and assembly are unconfirmed.",
    "Seis figuras de práctica. Los colores son al azar y pueden repetirse. Soportes y armado por confirmar.",79.99,1499);
  add("robot-dog","figures","dog","Robot dog & figure","Perro robot y figura",
    "An articulated companion and a matching figure. We’re checking which pieces come together.",
    "Un compañero articulado con figura a juego. Estamos revisando qué piezas incluye el set.");
  add("mono-3pack","packs","mono","Monochrome trio","Trío monocromo",
    "One black, one white and one gray figure. This set has fixed colors. Accessories and assembly are pending review.",
    "Una figura negra, una blanca y una gris. Colores fijos. Accesorios y armado por confirmar.",49.99,909);
  add("trail-bike","gear","bike","Trail bike","Moto de montaña",
    "A miniature dirt bike with rolling wheels. Fit on a Base 13 figure still needs testing.",
    "Moto de campo en miniatura con ruedas móviles. Falta probar el ajuste con Base 13.");
  add("silver-knight","figures","shield","Silver skeleton knight","Caballero esqueleto",
    "A buildable skeleton with silver armor, shield and sword. Final pieces may change.",
    "Esqueleto para armar con armadura plateada, escudo y espada. Las piezas finales pueden variar.",37.99,699);
  add("hoodie","gear","hoodie","Mini hoodie","Sudadera mini",
    "A streetwear layer for a small figure. Clothing only. Size and fit are under review.",
    "Sudadera para figuras pequeñas. Solo la prenda. Talla y ajuste por confirmar.");
  add("yellow-tactical","figures","yellow","Yellow tactical figure","Figura táctica amarilla",
    "A yellow tactical build. We’re checking assembly and included accessories.",
    "Modelo táctico amarillo. Armado y accesorios por confirmar.");
  add("diy","figures","kit","Build-your-own figure","Figura para armar",
    "A jointed model supplied as parts. Color range and gear are still under review.",
    "Modelo articulado en piezas. Colores y equipamiento por confirmar.");
  add("red-figure","figures","red","Red articulated figure","Figura articulada roja",
    "Single red model, planned without a stand. Assembly to be confirmed on a sample.",
    "Modelo rojo individual, previsto sin soporte. Falta confirmar el armado con una muestra.");
  add("mech-stand","figures","mech","Armored mech & stand","Mecha con soporte",
    "An armor kit with a display stand. The sample will confirm what’s in the box.",
    "Kit de armadura con soporte de exhibición. Falta confirmar el contenido de la caja.");
  add("multicolor","packs","team","Multicolor team","Equipo multicolor",
    "Assortments of two, three or nine figures are under review. Colors and duplicates are unconfirmed.",
    "Evaluamos grupos de dos, tres o nueve figuras. Colores y posibles repeticiones por confirmar.");
  add("motion-trio","packs","motion","Stop-motion trio","Trío de animación",
    "Three figures to assemble and pose for a scene. Final colors are still open.",
    "Tres figuras para armar y posar en una escena. Colores por definir.");
  add("joint-kit","figures","joint","Jointed model kit","Kit de articulaciones",
    "A compact articulated model. Piece count and assembly are still being checked.",
    "Modelo articulado compacto. Número de piezas y armado por confirmar.");
  add("bastion-knights","figures","knight","Bastion knight","Caballero Bastión",
    "A heavy armor build with a medieval silhouette. Final accessories may vary.",
    "Modelo para armar con armadura medieval pesada. Los accesorios finales pueden variar.",37.99,699);
  add("skeleton","figures","skeleton","Skeleton kit","Esqueleto para armar",
    "An articulated skeleton in kit form. We’re checking its joints and scale.",
    "Esqueleto articulado en piezas. Estamos comprobando la movilidad y la escala.");
  add("cloak","figures","cloak","Cloaked skeleton","Esqueleto con capa",
    "A skeleton with a long cape and scythe. Assembly and materials may change.",
    "Esqueleto con capa larga y guadaña. Materiales y armado por confirmar.");
  add("motion-stand","gear","stand","Motion stand kit","Kit de soporte móvil",
    "An adjustable arm for holding a pose between frames. Figure compatibility pending.",
    "Brazo ajustable para mantener una pose entre fotogramas. Compatibilidad por confirmar.");
  add("peg-stands","gear","pegs","Peg stand set","Bases con espiga",
    "Ten peg stands. We’re testing which figure feet fit the 3 mm pegs.",
    "Diez bases. Falta comprobar qué figuras encajan en las espigas de 3 mm.");
  add("black-bases","gear","black","Black display bases","Bases negras",
    "Ten black round bases for arranging a lineup. Proposed diameter is 32 mm.",
    "Diez bases negras redondas para exhibir un equipo. Diámetro previsto de 32 mm.");
  add("clear-bases","gear","clear","Clear display bases","Bases transparentes",
    "Ten transparent bases with a peg for each figure. Fit is still under review.",
    "Diez bases transparentes con espiga para cada figura. Ajuste por confirmar.");
  add("metal-bracket","gear","arm","Metal posing arm","Brazo metálico",
    "An adjustable metal bracket for display. Height and grip still need testing.",
    "Soporte metálico ajustable para exhibición. Altura y agarre por comprobar.");
  add("robot-keychain","gear","chain","Robot keychain","Llavero robot",
    "Mini articulated metal charm. Planned as a box add-on or a separate item plus shipping.",
    "Mini robot metálico articulado. Previsto como extra en la caja o por separado con envío.",7.99,159,{USD:9.99,MXN:199});
  add("transform-kit","gear","helm","Transformation kit","Kit de transformación",
    "A proposed set of two helmets, three armor plates and three pairs of hands. Fit pending.",
    "Propuesta con dos cascos, tres placas de armadura y tres pares de manos. Ajuste por confirmar.",9.99,199,{USD:12.99,MXN:249});
  add("arcane-sorcerer","figures","sorcerer","Arcane Sorcerer","Hechicero arcano",
    "A blue-armored fantasy figure. Design under review.",
    "Figura de fantasía con armadura azul. Diseño en revisión.",37.99,699);
  add("crimson-pyromancer","figures","flame","Crimson Pyromancer","Piromante carmesí",
    "A crimson figure with flame-shaped equipment. Design under review.",
    "Figura carmesí con equipo en forma de llamas. Diseño en revisión.",37.99,699);
  add("fantasy-5pack","packs","fantasy","Fantasy five-pack","Cinco héroes de fantasía",
    "Sorcerer, Pyromancer, Paladin, Seraph and Shadow Archer. This lineup may change.",
    "Hechicero, Piromante, Paladín, Serafín y Arquero Sombrío. La selección puede variar.",89.99,1649);
  add("abyssal-reaper","figures","reaper","Abyssal Reaper","Segador abisal",
    "A winged fantasy figure with a scythe. Design and sample under review.",
    "Figura de fantasía con alas y guadaña. Diseño y muestra en revisión.",38.99,719);
  add("gilded-claw","packs","claw","Gilded Claw duo","Dúo Garra Dorada",
    "A two-piece mech concept with back-mounted claws. Final contents may change.",
    "Propuesta de dos piezas con garras dorsales. El contenido final puede variar.",38.99,719);
  add("trident-seraph","figures","wings","Trident Seraph","Serafín del tridente",
    "A winged figure with a trident and interchangeable gear. Assembly pending.",
    "Figura alada con tridente y equipo intercambiable. Armado por confirmar.",29.99,549);
  add("alloy-sentinel","figures","sentinel","Alloy Sentinel","Centinela de aleación",
    "A metal and plastic armor concept. The final materials and weight may change.",
    "Propuesta de armadura de metal y plástico. Materiales y peso por definir.",38.99,719);
  return items;
}


// Original diagrams, never an unrelated product photograph. No external requests.
export function collectionArt(type) {
  const blue="#63caff", red="#ff575e", gold="#ffcc65", white="#e3e9f2", purple="#b8a0ff", mint="#7af1c5";
  const accents = {random:red,mono:white,team:mint,motion:blue,fantasy:purple,dog:gold,bike:red,helm:mint,
    chain:gold,yellow:gold,red,kit:blue,knight:gold,mech:mint,shield:white,flame:red,hoodie:purple,claw:gold,
    wings:blue,reaper:purple,sorcerer:blue,cloak:mint,sentinel:gold,skeleton:white,arm:purple,pegs:mint,black:white};
  const tone = accents[type] || blue;
  const g = (x,y,k,d,c=tone) => '<g transform="translate('+x+' '+y+') scale('+k+')" color="'+c+'">'+d+'</g>';
  const path = (d,fill="none") => '<path d="'+d+'" fill="'+fill+'"/>';
  const circle = (x,y,r,fill="#141a24") => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const both = d => d+'<g transform="scale(-1 1)">'+d+'</g>';
  const fig = (x,y,k,c=tone,style="") => {
    const ghost = ["shield","skeleton","cloak","reaper"].includes(style);
    const crown = ["knight","shield","mech","sorcerer","flame","sentinel","claw"].includes(style);
    const wings = ["reaper","wings","claw"].includes(style);
    const cloak = ["cloak","reaper","sorcerer"].includes(style);
    const sword = ["shield","knight","wings","reaper","cloak","sorcerer"].includes(style);
    return g(x,y,k,
      (wings ? both(path("M6 -13L44 -34 40 -23 25 -12 38 -18 34 -8 19 -4 30 -7 23 1 9 5Z","#253540")):"") +
      (cloak?path("M-10 -17L-33 29 -16 23 -11 32 0 25 14 32 19 23 30 28 10 -17Z","#232537"):"") +
      (sword?path("M23 9L32 -35M31 -29L27 -36M31 -29L38 -35"):"") +
      (["reaper","cloak"].includes(style)?path("M32 -33Q13 -49 -5 -34Q19 -41 31 -25Z","currentColor"):"") +
      (style==="flame"?both(path("M20 5Q4 -4 21 -15L20 -5 28 -13Q35 1 20 5Z","currentColor")):"")+
      both(path("M8 -12L17 -8 22 4M4 6L9 19 14 33")+
        circle(16,-7,3)+circle(9,19,3)+circle(21,4,3)+
        path("M2 7L7 6 12 15 6 17Z M7 23L13 21 16 30 10 32Z M11 33L16 32 20 36 9 36Z","#2e3b4a")+
        path("M8 -16L15 -16 18 -11 12 -8 7 -11Z M16 -3L21 -6 24 -1 19 2Z","currentColor"))+
      path("M-11 -16L0 -18 11 -16 8 -6 4 -3 6 4 0 9 -6 4 -4 -3 -8 -6Z","#162132")+
      (ghost?path("M-8 -12H8M-7 -9H7M-5 -6H5M0 -15V0"):path("M-9 -13L0 -9 9 -13 5 -6 0 -4 -5 -6Z","currentColor"))+
      path("M-4 0H4M-4 3H4")+
      path("M-7 -28L-4 -32H4L7 -28 6 -21 2 -18H-2L-6 -21Z","#243242")+
      (ghost?both(circle(3,-25,1.8,"currentColor")):path("M-5 -26L0 -25 5 -26 3 -23H-3Z","currentColor"))+
      (crown ? both(path("M0 -27L-11 -36 -8 -28 0 -23Z","currentColor")) : "")+
      (["shield","knight"].includes(style)?path("M-33 -8L-20 -13 -9 -8 -11 8 -20 16 -31 8Z","#192031")+path("M-20 -9V11M-27 -1H-13"):""),
      c);
  };
  const disk=(x,y,peg=false)=>g(x,y,1,'<ellipse rx="13" ry="5" fill="'+(type==="black"?"#080910":"#283644")+'"/>'+path("M-13 0V4A13 5 0 0 0 13 4V0")+
    (peg?path("M-1 0V-6H1V0","currentColor"):""));
  const bike = both(circle(35,17,17)+circle(35,17,11)+circle(35,17,3,"currentColor"))+
    path("M-35 17L-10 -6 15 -9 -3 18Z M35 17L17 -23H8M-47 -10L-28 -4H-12L-4 -11H18L7 4H-13Z","currentColor")+
    path("M-14 0L0 6 14 -1 6 16H-1Z","#1b2636")+path("M20 -10L35 -12 53 -3 29 -5Z")+circle(-3,11,5);
  let shape;
  if (["random","mono","team","fantasy","motion"].includes(type)) {
    const colors = type==="mono"?["#778498",white,"#a1acb8"]:type==="fantasy"?[purple,red,gold,blue,mint]:
      type==="motion"?[blue,mint,purple]:type==="team"?[purple,mint,gold,blue]:[blue,red,mint,purple,gold,white];
    const mid=(colors.length-1)/2;
    shape = colors.map((color,i)=>fig((i-mid)*(colors.length>4?24:34),Math.abs(i-mid)*-3,
      (colors.length>4?.7:.98)-Math.abs(i-mid)*.08,color,type==="fantasy"?"sentinel":"")).join("");
  } else if (type==="dog") {
    shape=fig(-23,-3,1.04,white)+g(20,12,1,
      path("M-11 -2L-20 -10 -21 -6 -13 3M-9 2L-14 14 -12 20H-5M12 2L9 20H17M0 2L1 16H6M18 0L21 15H27")+
      path("M-13 -6H9L15 -13 21 -10 15 5H-9L-14 1Z","#35404c")+
      path("M12 -11L17 -20 21 -16 25 -19 26 -12 34 -8 31 -3H19Z","currentColor")+
      circle(23,-10,1.4,"#141a24")+path("M-7 -2H6")+circle(-9,2,3)+circle(12,2,3));
  } else if (type==="bike") shape=g(0,-4,1.12,bike);
  else if (type==="hoodie") shape=path("M-14 -18Q-19 -36 0 -37Q19 -36 14 -18L24 -14 38 16 28 22 16 3 18 32H-18L-16 3 -28 22 -38 16 -24 -14Z","#332949")+
      path("M-12 -18L0 -9 12 -18 M-3 -10V2 M3 -10V-1 M-9 10H9L14 23H-14Z M-17 27H17 M-12 -21Q0 -37 12 -21");
  else if (type==="chain") shape=circle(0,-26,13)+circle(0,-26,10)+circle(0,-12,4)+fig(0,13,.68);
  else if (["black","clear","pegs"].includes(type)) shape=Array.from({length:10},(_,i)=>disk(((i%5)-2)*29,(i<5?-11:12),type!=="black")).join("");
  else if (type==="arm"||type==="stand") shape=g(-10,0,1.3,disk(-5,20)+path("M-8 17L-20 -2 2 -20H16L22 -25M14 -20L19 -15M-5 17L-16 -2 3 -17H14")+
    circle(-18,-2,3,"currentColor")+circle(2,-19,3,"currentColor"))+(type==="stand"?fig(21,1,.7,white):"");
  else if (type==="helm") shape=both(g(22,-3,1.2,path("M0 -20L13 -15 15 -4 12 15 5 19 0 16 -5 19 -12 15 -15 -4 -13 -15Z","#304253")+
    path("M-13 -5L0 0 13 -5 11 2 2 6 0 14 -2 6 -11 2Z","currentColor")));
  else if(type==="claw") shape=fig(-22,0,.94,gold,"claw")+fig(19,0,.94,white,"claw");
  else shape=fig(0,0,1.07,tone,type)+(["kit","joint","mech"].includes(type)?both(path("M31 -25H48V25H31M31 0H48")+circle(39,-12,6)+circle(39,12,4)):"");
  return '<svg class="nc-diagram" viewBox="-84 -49 168 98" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" style="color:'+tone+'">'+
    '<ellipse cy="35" rx="64" ry="8" opacity=".19" stroke-dasharray="2 3"/>'+shape+'</svg>';
}

// The rail stays visible on first load. Expansion never touches a cart or an account.
export function mountCollection(root, items, draw, saved = new Set()) {
  root.classList.add("nc");
  const css=document.createElement("style");
  css.textContent = `
    .nc{--nc-bd:color-mix(in srgb,currentColor 18%,transparent);min-width:0;scroll-margin-top:75px;padding:12px 0 14px;text-align:left}
    .nc[hidden],.nc [hidden]{display:none!important}
    .nc-head,.nc-row,.nc-actions{display:flex;gap:8px;align-items:center;justify-content:space-between}
    .nc-head{margin-bottom:9px;flex-wrap:wrap}
    .nc-expanded .nc-head{position:sticky;top:var(--new-top,55px);padding:7px 0;background:var(--bg,#111);z-index:6;box-shadow:0 5px 6px -6px #0005}
    .nc-expanded .nc-card{scroll-margin-top:calc(var(--new-top,55px) + 65px)}
    .nc-head h2{font:700 clamp(17px,3vw,22px)/1.2 'Chakra Petch',system-ui,sans-serif;letter-spacing:-.025em;color:inherit;margin:0;text-transform:none}
    .nc-head h2 span{margin-left:7px;font:700 11px system-ui;border:1px solid var(--nc-bd);border-radius:30px;display:inline-block;padding:3px 7px;vertical-align:middle;letter-spacing:0}
    .nc button{font:inherit;color:inherit;cursor:pointer;letter-spacing:0;text-transform:none;line-height:1.25;min-width:0}
    .nc .nc-more,.nc .nc-arrow,.nc .nc-filter{background:none;border:1px solid var(--nc-bd);border-radius:30px;min-height:38px;padding:0 12px;font:700 12px/1.2 system-ui}
    .nc .nc-arrow{min-width:38px;padding:0;font:600 20px system-ui}
    .nc .nc-more,.nc .nc-filter[aria-pressed="true"]{background:#c92136;border-color:#c92136;color:white}
    .nc .nc-more:hover,.nc .nc-filter:hover,.nc .nc-arrow:hover{border-color:#ed4256}
    .nc .nc-row{justify-content:flex-start;flex-wrap:wrap;margin-bottom:12px;gap:5px}
    .nc p{color:inherit;opacity:.78;font:500 12px/1.45 'Inter',system-ui,sans-serif;margin:0 0 10px}
    .nc-deck{display:grid;grid-auto-flow:column;grid-auto-columns:clamp(145px,44%,198px);gap:10px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scrollbar-width:thin;scrollbar-color:#9b4752 transparent;padding-bottom:5px}
    .nc-card{position:relative;min-width:0;border:1px solid var(--nc-bd);border-radius:15px;overflow:hidden;scroll-snap-align:start;background:color-mix(in srgb,currentColor 3%,transparent);display:flex;flex-direction:column;scroll-margin-top:88px}
    .nc .nc-tile{padding:0;display:flex;flex-direction:column;width:100%;color:inherit;background:none;border:0;text-align:left;flex:1}
    .nc .nc-face{display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;aspect-ratio:1.88;width:100%;background-color:#121723;background-image:radial-gradient(ellipse at 50% 60%,#3d536777,transparent 82%),linear-gradient(#bacdff0c 1px,transparent 1px),linear-gradient(90deg,#bacdff0c 1px,transparent 1px);background-size:100% 100%,18px 18px,18px 18px;border-bottom:1px solid var(--nc-bd)}
    .nc-diagram{display:block;width:93%;height:94%;max-height:150px;transition:transform .18s ease}
    .nc .nc-tile:hover .nc-diagram{transform:scale(1.05)}
    .nc .nc-title{display:flex;align-items:flex-start;justify-content:space-between;gap:3px;padding:9px 10px;font:750 13px/1.25 'Inter',system-ui,sans-serif;letter-spacing:-.02em;width:100%;overflow-wrap:anywhere}
    .nc .nc-title i{color:#e14151;font:700 14px/1 system-ui}
    .nc .nc-preview-price{font:600 11px/1.3 system-ui;color:inherit;opacity:.78;padding:0 10px 10px;margin-top:auto}
    .nc .nc-full{grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:repeat(auto-fill,minmax(min(100%,231px),1fr));overflow:visible}
    .nc .nc-full .nc-title{font-size:16px;padding:13px 14px 5px}
    .nc .nc-full .nc-face{aspect-ratio:2.15}
    .nc .nc-info{padding:0 14px 12px;display:flex;flex:1;flex-direction:column;gap:9px}
    .nc .nc-info p{margin:0;font-size:13px}
    .nc .nc-info .nc-price{opacity:1;font-weight:730;margin-top:auto}
    .nc .nc-save{background:transparent;border:1px solid var(--nc-bd);min-height:38px;font:650 12px/1.15 system-ui;border-radius:10px;padding:7px 8px}
    .nc .nc-save[aria-pressed="true"]{background:#b72135;color:white;border-color:transparent}
    .nc .nc-info small{font-size:11px;font-weight:600;opacity:.76}
    .nc button:focus-visible,.nc-card:focus-visible{outline:3px solid #fa536a;outline-offset:-3px}
    .nc .nc-footnote{margin:12px 0 0}
    @media(max-width:600px){.nc .nc-arrow{display:none}.nc .nc-filter{font-size:11px;padding:0 9px}.nc .nc-more{padding:0 11px}.nc-head{gap:4px}}
    @media(prefers-reduced-motion:reduce){.nc .nc-diagram{transition:none}}
  `;
  document.head.appendChild(css);
  let lang="es", currency="USD", expanded=false, group="all", signature="";
  let pinned="";
  const storageKey="m13_new_arrivals_in_tab_1";
  const matches=id=>items.some(item=>item.id===id);
  const isRoute=hash=>hash==="#new" || matches(hash.slice(1));
  const jump=()=> {
    const id=location.hash.slice(1);
    // Keep a directly linked product in the first row, even across a phone rotation.
    pinned=matches(id)?id:"";
    if(pinned)render(true);
    const card=pinned ? root.querySelector('[data-new-id="'+id+'"]') : null;
    if(card)changeFocus(card,true);
    else root.scrollIntoView({block:"start"});
  };
  function markLocation(id="") {
    if(expanded)try {history.replaceState(null,"",location.pathname+location.search+"#"+(matches(id)?id:"new"));} catch {}
  }
  try {
    const last=JSON.parse(sessionStorage.getItem(storageKey));
    if(Array.isArray(last)) last.filter(matches).forEach(id=>saved.add(id));
  } catch {}
  const messages = {
    es:{title:"Novedades",open:"Ver todo →",close:"← Volver",all:"Todo",figures:"Figuras",packs:"Packs",gear:"Accesorios",saved:"Guardados",
      note:"Ilustraciones de referencia · Aún no se venden",pending:"Precio por confirmar",estimate:"Estimado",addon:"extra",alone:"individual",
      save:"♡ Guardar",unsave:"♥ Guardado",only:"Solo en esta pestaña",wait:"Sin fecha de venta",empty:"Guarda una novedad con el corazón para verla aquí.",
      next:"Siguiente",prev:"Anterior",more:"Ver detalles",foot:"Cinco muestras más siguen en revisión de derechos y no se muestran."},
    en:{title:"New arrivals",open:"View all →",close:"← Back",all:"All",figures:"Figures",packs:"Packs",gear:"Gear",saved:"Saved",
      note:"Concept illustrations · Not yet for sale",pending:"Pricing pending",estimate:"Estimate",addon:"add-on",alone:"standalone",
      save:"♡ Save",unsave:"♥ Saved",only:"Saved in this tab only",wait:"Release date pending",empty:"Tap a heart to save a new arrival here.",
      next:"Next",prev:"Previous",more:"See details",foot:"Five more samples are hidden while their rights are reviewed."}
  };
  const txt = v => String(v).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function changeFocus(target,scroll=false) {
    if (!target) return;
    if (scroll) target.scrollIntoView({block:"start",inline:"nearest"});
    target.focus({preventScroll:true});
  }
  function render(force=false) {
    const mark=[lang,currency,expanded,group].join("/");
    if (!force && signature===mark) return;
    signature=mark;
    const c=messages[lang];
    const useMX = currency==="MXN";
    const currencyKey = useMX ? "MXN" : "USD";
    const priceText = n => useMX ? "MX$"+n.toLocaleString("es-MX") : "US$"+n.toFixed(2);
    const show = group==="all"?items:items.filter(x=>group==="saved"?saved.has(x.id):x.type===group);
    const ordered=expanded && pinned && group==="all" ? [items.find(x=>x.id===pinned),...show.filter(x=>x.id!==pinned)] : show;
    const deck = ordered.map(item=>{
      const name=txt(item.title[lang]), id=txt(item.id), active=saved.has(id);
      const amount = item.prices[currencyKey];
      let price = amount ? c.estimate+" · "+priceText(amount) : c.pending;
      if(item.extra) price+=" "+c.addon+" / "+priceText(item.extra[currencyKey])+" "+c.alone;
      const face='<span class="nc-face">'+draw(item.art)+'</span><span class="nc-title">'+name+(expanded?"":'<i aria-hidden="true">↗</i>')+'</span>';
      const details='<div class="nc-info"><p>'+txt(item.subtitle[lang])+'</p><p class="nc-price">'+txt(price)+'</p><small>'+c.wait+'</small>'+
        '<button type="button" class="nc-save" data-nc-save="'+id+'" aria-label="'+(active?c.unsave:c.save)+' · '+name+'" aria-pressed="'+active+'">'+(active?c.unsave:c.save)+'</button></div>';
      return '<article class="nc-card new-card" tabindex="-1" data-new-id="'+id+'">'+(expanded ? face+details:
        '<button type="button" class="nc-tile" data-nc-open="'+id+'" aria-label="'+c.more+' · '+name+'">'+face+'<span class="nc-preview-price">'+txt(amount ? c.estimate+" · "+priceText(amount)+(item.extra?" "+c.addon:"") : c.pending)+'</span></button>')+'</article>';
    }).join("");
    root.classList.toggle("nc-expanded",expanded);
    root.setAttribute("aria-label",c.title);
    const filters = ["all","figures","packs","gear","saved"].map(k=>'<button class="nc-filter" type="button" data-nc-filter="'+k+'" aria-pressed="'+(k===group)+'">'+c[k]+'</button>').join("");
    root.innerHTML='<div class="nc-head"><h2 id="new-sec-title">'+c.title+'<span>'+items.length+'</span></h2><div class="nc-actions">'+
      (expanded?"":'<button type="button" class="nc-arrow" data-nc-dir="-1" aria-label="'+c.prev+'">‹</button><button type="button" class="nc-arrow" data-nc-dir="1" aria-label="'+c.next+'">›</button>')+
      '<button type="button" class="nc-more" data-nc-open="" aria-expanded="'+expanded+'" aria-controls="new-arrivals-grid">'+(expanded?c.close:c.open)+'</button></div></div>'+
      '<p id="new-sec-lead">'+c.note+(expanded?' · '+c.only:'')+'</p>'+(expanded?'<div class="nc-row">'+filters+'</div>':"")+
      '<div class="nc-deck'+(expanded?' nc-full':'')+'" id="new-arrivals-grid">'+(deck||'<p role="status">'+c.empty+'</p>')+'</div>'+
      (expanded?'<p class="nc-footnote" id="rights-pending-banner">'+c.foot+'</p>':"");
  }
  function set(nextLang,nextCurrency,full,reset=false) {
    lang=nextLang; currency=nextCurrency;
    if (reset || full!==expanded) {group="all"; pinned="";}
    expanded=full; render(reset);
  }
  root.addEventListener("click",e=>{
    const btn=e.target.closest("button");
    if(!btn || !root.contains(btn))return;
    const ds=btn.dataset;
    if (ds.ncDir) {
      const deck=root.querySelector(".nc-deck");
      deck.scrollBy({left:Number(ds.ncDir)*Math.max(151,deck.clientWidth*.78),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
    } else if(ds.ncOpen!==undefined) {
      const item=ds.ncOpen;
      if (typeof root.onCollectionToggle==="function") root.onCollectionToggle(!expanded);
      else set(lang,currency,!expanded,true);
      if (item) { markLocation(item); changeFocus(root.querySelector('[data-new-id="'+item+'"]'),true); }
      else { root.scrollIntoView({block:"start"}); changeFocus(root.querySelector(".nc-more")); }
    } else if(ds.ncFilter){
      group=ds.ncFilter; pinned=""; markLocation(); render(true); changeFocus(root.querySelector('[data-nc-filter="'+group+'"]'));
    } else if(ds.ncSave){
      const id=ds.ncSave;
      if (!items.some(x=>x.id===id)) return;
      if(saved.has(id))saved.delete(id);else saved.add(id);
      try {sessionStorage.setItem(storageKey,JSON.stringify([...saved].filter(matches)));} catch {}
      render(true);
      changeFocus(root.querySelector('[data-nc-save="'+id+'"]') || root.querySelector('[data-nc-filter="saved"]'));
    }
  });
  return {set,isRoute,jump};
}

// The classic preview works with physical components. A mix only exists in this
// browser. Never use a preconfigured bundle SKU for a different list of parts.
export function previewPacks(products, bySku) {
  const find = id=>products.find(p=>p.id===id);
  const colors = find("squad-base").variants.map(v=>v.sku);
  const stand = find("action-stand-13").variants[0].sku;
  const rivals = ["M13-688-Y1-REDBLK","M13-688-65-BLACK","M13-688-95-PURPLE","M13-688-91-CLEAR"];
  const bundles = products.filter(p=>p.category==="bundles");
  function options(item){
    const choices = item.product.variants[0].components.filter(s=>colors.includes(s)).map(()=>colors);
    if (item.product.id==="pack-boss-duel") choices.push(rivals);
    if (item.product.id==="pack-boss-vault") choices.push([rivals[0]],[rivals[1]],rivals.slice(2));
    return choices;
  }
  function define(product, components) {
    if(!bundles.includes(product) || !Array.isArray(components)) return null;
    const choices=options({product});
    const count=product.variants[0].components.length-choices.length;
    const bare=components.length===choices.length;
    if (bare && !product.bare || !bare && components.length!==choices.length+count) return null;
    const positions=choices.map((choices,i)=>choices.indexOf(components[i]));
    if (positions.some(i=>i<0) || Array.from(components.slice(choices.length)).some(k=>k!==stand) ||
      components.some(k=>!bySku.has(k))) return null;
    const original=product.variants.find(v=>v.components.join("/")===components.join("/"));
    if(original)return bySku.get(original.sku);
    const sku=["mix",product.id,...positions,bare?0:count].join(".");
    if(!bySku.has(sku)) bySku.set(sku,{sku,product,components:[...components],custom:true,bare});
    return bySku.get(sku);
  }
  function restore(sku){
    if (bySku.has(sku))return bySku.get(sku);
    if(typeof sku!=="string" || sku.length>110 || !/^mix\.[a-z0-9-]+(?:\.[0-5]){2,7}$/.test(sku)) return null;
    const [,id,...digits]=sku.split(".");
    const product=bundles.find(p=>p.id===id);
    if(!product)return null;
    const choices=options({product});
    const stands=Number(digits.pop());
    if (digits.length!==choices.length || stands>2) return null;
    const parts=choices.map((opt,i)=>opt[Number(digits[i])]).concat(Array(stands).fill(stand));
    const match=define(product,parts);
    return match?.sku===sku ? match : null;
  }
  function change(item,index,pick) {
    if (!item || !item.components || !Number.isInteger(index)) return null;
    if (index===-1) return bySku.get(item.product.variants[0].sku);
    const choices=options(item);
    const pieces=item.components.slice();
    if(index===choices.length && item.product.bare && ["0","1"].includes(pick)) {
      pieces.length=choices.length;
      if(pick==="1")pieces.push(...item.product.variants[0].components.slice(choices.length));
    } else if (choices[index]?.includes(pick)) pieces[index]=pick;
    else return null;
    return define(item.product,pieces);
  }
  return {options,restore,change,colors,bundles,stand};
}
