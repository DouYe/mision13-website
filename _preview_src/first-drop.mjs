// The launch preview has its own allowlist. A new product in the full collection
// cannot become part of this preview by accident. No order or account bindings.
import {newCollection, collectionArt} from "./discover.js";

export function combinedPreview(url) {
  const v=url.searchParams.getAll("version");
  return v.length===1 && v[0]==="combined";
}

export const offerEvents = [
    {
      id: "launch_drop",
      pct: 15,
      startUtc: "2026-12-27T18:41:00Z",
      endUtc: "2027-01-03T18:41:00Z",
      name: { es: "Lanzamiento", en: "Launch" },
    },
    {
      id: "new_year_eve",
      pct: 10,
      startUtc: "2026-12-27T19:00:00Z",
      endUtc: "2027-01-03T19:00:00Z",
      name: { es: "Año Nuevo", en: "New Year" },
    },
  ];

export function quoteUnit(prod, currency, live, status, data) {
  const market = data.markets[currency];
  const factor = 10 ** market.dec;
  const regular = prod.regular[currency];
  const units = Math.round(regular * factor);
  const eligible = prod.promoMarkets.includes(currency);
  const promos = eligible ? live : [];
  const emailApplied = promos.length > 0 && status === "qualifying";
  const off = pct => Math.round(units * pct / 100);
  const rows = promos.map(ev => ({ ev, pct: ev.pct, off: off(ev.pct)/factor }));
  const emailUnits = emailApplied ? off(data.emailSignupPct) : 0;
  const saved = promos.reduce((v,ev) => v + off(ev.pct), emailUnits);
  const totalPct = promos.reduce((v,ev) => v + ev.pct, emailApplied ? data.emailSignupPct : 0);
  const finalPrice = (units - saved) / factor;
  return { regular, finalPrice, eligible, promoActive: !!promos.length, emailApplied, emailOff: emailUnits/factor,
    authState: status, rows, totalOff: saved/factor, totalPct, shipsFree: prod.isPack || finalPrice >= market.threshold };
}

export const couponStyles = `
.ct-table{border:1px solid var(--border-hi);border-radius:12px;overflow:hidden;background:var(--surface-2)}
.ct-row{display:grid;grid-template-columns:minmax(0,1fr) auto 70px;align-items:stretch;border-top:1px solid var(--border);min-height:36px}
.ct-row:first-child{border-top:none}
.ct-row.ct-reg{grid-template-columns:minmax(0,1fr) auto}
.ct-row.ct-total{grid-template-columns:minmax(0,1fr) 70px;border-top:1px solid var(--border-hi)}
.ct-name{padding:8px 8px 8px 11px;font-size:12.5px;font-weight:500;color:var(--text);display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ct-reg .ct-name{color:var(--muted);font-size:12px}
.ct-reg-val{padding:8px 11px;font-size:13px;font-weight:600;color:var(--muted);display:flex;align-items:center;justify-content:flex-end;font-variant-numeric:tabular-nums}
.ct-timer{padding:8px 9px 8px 4px;font-family:'Inter',ui-monospace,SFMono-Regular,monospace;font-size:11.5px;color:var(--muted);display:flex;align-items:center;justify-content:flex-end;white-space:nowrap;font-variant-numeric:tabular-nums}
.ct-act{padding:5px 8px 5px 4px;display:flex;align-items:center;justify-content:flex-end}
.ct-pct{background:var(--col-red);color:var(--red-hi);font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums;border-left:1px solid var(--border)}
.ct-pct.is-muted{background:var(--col-muted);color:var(--dim);text-decoration:line-through;text-decoration-thickness:1.6px;font-weight:700}
.ct-pct.is-total{background:var(--col-total);color:#fff;font-size:13.5px;font-weight:800;border-left-color:transparent}
.ct-email .ct-name{color:var(--dim)}
.ct-email.is-active .ct-name{color:var(--text)}
.ct-total .ct-name{font-weight:700;color:var(--text)}
.signup-cta-btn{min-height:28px;padding:0 10px;border-radius:7px;border:none;background:var(--red);color:#fff;font:700 11.5px 'Inter',sans-serif;cursor:pointer;white-space:nowrap}
.signup-confirmed-pill{display:inline-flex;align-items:center;min-height:26px;padding:0 9px;border-radius:7px;border:1px solid var(--green-bd);background:var(--green-bg);color:var(--green);font:700 11px 'Inter',sans-serif;white-space:nowrap;user-select:none}
.signup-muted-pill{display:inline-flex;align-items:center;min-height:26px;padding:0 8px;border-radius:7px;border:1px solid var(--border-hi);background:var(--surface);color:var(--muted);font:700 10.5px 'Inter',sans-serif;white-space:nowrap;user-select:none}
.signup-muted-pill.is-pend{border-color:var(--amber-bd);background:var(--amber-bg);color:var(--amber)}
.final-frame{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 13px;border-radius:12px;background:var(--frame-bg);border:1px solid var(--red-bd)}
.final-frame.is-regular{background:var(--surface-2);border-color:var(--border-hi)}
.final-num{font-family:'Chakra Petch',sans-serif;font-size:31px;font-weight:700;line-height:1;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--text)}
.final-lbl{font-size:11.5px;color:var(--muted);text-align:right;line-height:1.25}
`;

const markets=["USD","MXN","EUR","CLP","PEN"];
// Each row names the selected specification, the format, and a material limitation.
// These are presentation labels only. Nothing in a browser can enable ordering.
const spec={
  "motion-trio":["3 articulated figures","3 figuras articuladas","DIY assembly","Para armar","Colors are illustrative. The exact mix and extras are unconfirmed.","Colores ilustrativos. La combinación y los extras están por confirmar."],
  "red-figure":["1 red figure","1 figura roja","Preassembled · articulated","Armada · articulada","Red option without a stand. Accessories may vary.","Opción roja sin soporte. Los accesorios pueden variar."],
  "random-6pack":["6 practice figures","6 figuras de práctica","Random colors · duplicates possible","Colores al azar · pueden repetirse","Assembly varies by batch. A stand is not guaranteed.","El armado varía por lote. No se garantiza un soporte."],
  "mono-3pack":["3 figures","3 figuras","1 black · 1 white · 1 gray","1 negra · 1 blanca · 1 gris","Fixed set. Assembly and accessories still need checking.","Combinación fija. Faltan por confirmar el armado y los accesorios."],
  "yellow-tactical":["1 yellow figure","1 figura amarilla","Jointed tactical model","Modelo táctico articulado","Stand, assembly and optional equipment are unconfirmed.","Soporte, armado y equipo opcional por confirmar."],
  "diy":["1 model kit","1 kit de figura","3D-printed parts · assembly required","Piezas impresas en 3D · requiere armado","Color choices and accessory assortment depend on the kit.","Los colores y accesorios dependen del kit."],
  "multicolor":["2, 3 or 9 figures","2, 3 o 9 figuras","Multicolor assortment","Surtido de colores","Choose a size to preview its price. Colors may repeat.","Elige una cantidad para ver el precio. Los colores pueden repetirse."],
  "joint-kit":["Articulated model kit","Kit de modelo articulado","Movable joints","Articulaciones móviles","Exact part count and assembly level are pending review.","Falta confirmar la cantidad de piezas y el nivel de armado."],
  "robot-dog":["Robot dog concept","Modelo de perro robot","Jointed companion","Compañero articulado","Some options show the figure separately. Set contents need confirmation.","En algunas opciones la figura aparece por separado. Contenido por confirmar."],
  "silver-knight":["Skeleton knight kit","Kit de caballero esqueleto","Removable silver armor","Armadura plateada desmontable","Shield and sword shown for reference. Final contents may vary.","Escudo y espada de referencia. El contenido final puede variar."],
  "trail-bike":["1 miniature dirt bike","1 moto de montaña en miniatura","1:12 scale · rolling wheels","Escala 1:12 · ruedas móviles","Bike only. Rider fit and seat dimensions are unconfirmed.","Solo la moto. Ajuste y dimensiones del asiento por confirmar."],
  "hoodie":["1 miniature hoodie","1 sudadera en miniatura","1:12 clothing","Prenda a escala 1:12","Clothing only. Check shoulder and hood clearance before fitting.","Solo la prenda. Hay que comprobar el ajuste de hombros y capucha."],
  "mech-stand":["Mech kit with stand","Kit de mecha con soporte","Buildable armor","Armadura para armar","The final accessory selection may differ from the illustration.","Los accesorios finales pueden variar respecto a la ilustración."],
  "bastion-knights":["1 knight model","1 modelo de caballero","Medieval armor · DIY","Armadura medieval · para armar","18+ listing. Collector model. Final parts under review.","Producto para coleccionistas de 18 años o más. Piezas por confirmar."],
  "skeleton":["1 skeleton kit","1 kit de esqueleto","Articulated · DIY","Articulado · para armar","Final height and joint range are unconfirmed.","Altura y rango de movimiento por confirmar."],
  "cloak":["1 skeleton model","1 modelo de esqueleto","Cape and scythe design","Diseño con capa y guadaña","Cape fabric and assembly method are unconfirmed.","Material de la capa y tipo de armado por confirmar."],
  "motion-stand":["1 posing stand","1 soporte para poses","Adjustable arm","Brazo ajustable","Figure shown for scale only. Grip compatibility is unconfirmed.","La figura es una referencia de escala. Compatibilidad de la pinza por confirmar."],
  "peg-stands":["10 display bases","10 bases de exhibición","3 mm peg","Espiga de 3 mm","Check the figure’s foot socket. Fit varies by model.","Revisa el orificio del pie. El ajuste varía según el modelo."],
  "black-bases":["10 black round bases","10 bases negras redondas","32 mm diameter · plastic","Diámetro de 32 mm · plástico","Figures sold separately. Foot attachment is unconfirmed.","Figuras aparte. Tipo de fijación al pie por confirmar."],
  "clear-bases":["10 transparent bases","10 bases transparentes","Plastic · peg attachment","Plástico · fijación con espiga","18+ listing. Check socket diameter before pairing.","Para mayores de 18 años. Revisa el diámetro del orificio del pie."],
  "metal-bracket":["1 posing arm","1 brazo articulado","Adjustable stainless steel","Acero inoxidable ajustable","Check maximum height and clamp opening. Small-figure fit is unconfirmed.","Revisa altura y apertura de la pinza. Ajuste para figuras pequeñas por confirmar."]
};
const offers={
  // Model prices, exclusively for this no-checkout scenario. Never write compare-at prices.
  single:[26.49,492,26.49,25320,99.9],pair:[39.99,706,39.99,38650,146.5],
  trio:[52.99,972,52.99,50650,199.9],six:[104.99,1932,104.99,102650,399.9],
  nine:[154.99,2892,154.99,153320,589.9],boss:[40.99,759,40.99,39990,159.9],
  stand:[13.29,239,13.29,13320,50.5],gear:[19.99,359,19.99,19990,75.9],
  kit:[22.49,412,22.49,22650,86.5]
};
const extraDetail={
  "motion-trio":"assets/drop-joint-closeup.webp",
  "red-figure":"assets/drop-joint-closeup.webp"
};
const selection=[
  ["motion-trio","trio","assets/drop-motion-trio.webp","3 × DIY","3 para armar"],
  ["red-figure","single","assets/drop-red.webp","Red","Rojo"],
  ["random-6pack","six","assets/drop-random-6pack.webp","6 random colors","6 al azar"],
  ["mono-3pack","trio","assets/drop-mono-3pack.webp","3 fixed colors","3 colores fijos"],
  ["yellow-tactical","boss","assets/drop-yellow-tactical.webp","Tactical","Táctica"],
  ["diy","kit","assets/drop-diy.webp","Assembly kit","Para armar"],
  ["multicolor","pair","assets/drop-multicolor.webp","2 / 3 / 9","2 / 3 / 9"],
  ["joint-kit","kit","assets/drop-joint-kit.webp","Assembly kit","Para armar"],
  ["robot-dog","single",null,"Companion","Compañero"],
  ["silver-knight","boss",null,"Armor","Armadura"],
  ["trail-bike","boss",null,"Vehicle","Vehículo"],
  ["hoodie","gear",null,"Clothing","Ropa"],
  ["mech-stand","boss",null,"Display set","Con soporte"],
  ["bastion-knights","boss",null,"Armor","Armadura"],
  ["skeleton","single",null,"Assembly kit","Para armar"],
  ["cloak","boss",null,"Cape","Capa"],
  ["motion-stand","stand",null,"Display","Exhibición"],
  ["peg-stands","gear",null,"10 bases","10 bases"],
  ["black-bases","gear",null,"10 bases","10 bases"],
  ["clear-bases","gear",null,"10 bases","10 bases"],
  ["metal-bracket","single",null,"Display","Exhibición"]
];
export function firstDropItems(mobile=false) {
  const byId=new Map(newCollection().map(p=>[p.id,p]));
  return selection.map(([slug,tier,file,en,es])=>{
    const id="new-"+slug;
    const {type,art,title,subtitle}=byId.get(id);
    const base=mobile?"/catalog/":"/";
    return {id,type,title,subtitle,tag:{en,es},prices:offers[tier],spec:spec[slug],
      extra:extraDetail[slug]?base+extraDetail[slug]:null,
      sizes:slug==="multicolor"?{"2":offers.pair,"3":offers.trio,"9":offers.nine}:null,
      photo:file?(mobile?"/catalog/":"/")+file:null,diagram:file?null:collectionArt(art)};
  });
}
export function renderFirstDrop(nonce,url,country="",accept="",mobile=false) {
  const requested=url.searchParams.get("currency");
  const lang=url.searchParams.get("lang");
  const currency=markets.includes(requested)?requested:new Map([["US","USD"],["MX","MXN"],["ES","EUR"],["CL","CLP"],["PE","PEN"]]).get(country) || "USD";
  const initial=["en","es"].includes(lang)?lang:/^es\b/i.test(accept||"") || currency!=="USD"?"es":"en";
  const prefix=mobile?"/catalog/":"/";
  const data=JSON.stringify({items:firstDropItems(mobile),markets,currency,lang:initial,events:offerEvents}).replaceAll("<","\\u003c");
  return '<!doctype html><html lang="'+initial+'" data-version="first" data-market="'+currency+'"><head>'+
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta name="robots" content="noindex,nofollow,noarchive,nosnippet"><meta name="theme-color" content="#0a0b0d">'+
    '<title>MISIÓN13 · Drop 01</title><link rel="icon" href="'+prefix+'assets/favicon.png">'+
    '<style>'+styles.replaceAll("ROOT/",prefix)+'</style></head><body>'+
    '<div id="preview-label"></div><header><div class="wrap row"><a class="mark" href="#top"><img src="'+prefix+'assets/logo-13-white.png" alt="">MISIÓN13</a>'+
    '<div class="tools"><select id="market" aria-label="Currency">'+markets.map(c=>'<option>'+c+'</option>').join('')+'</select>'+
    '<button id="language"></button><button id="bag"></button></div></div></header>'+
    '<main class="wrap" id="top"><section class="hero"><img src="'+prefix+'assets/drop-hero.webp" fetchpriority="high" alt=""><div id="intro"></div></section>'+
    '<section id="new"><div id="mode"></div><div id="heading" class="row"></div><nav id="filters"></nav><div id="grid"></div></section>'+
    '<footer><p id="note"></p><a target="_blank" rel="noopener noreferrer" href="https://www.lucky13toys.com/13-series">Dummy 13 by soozafone</a> · '+
    '<a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <span id="credit"></span></footer></main>'+
    '<dialog aria-labelledby="panel-title"><button id="close">×</button><div id="panel"></div></dialog>'+
    '<div role="status" id="status" aria-live="polite"></div><noscript>Activa JavaScript para ver la colección. Enable JavaScript to preview the collection.</noscript>'+
    '<script type="application/json" nonce="'+nonce+'" id="drop-data">'+data+'</script>'+
    '<script nonce="'+nonce+'">('+start.toString()+')('+quoteUnit.toString()+')</script></body></html>';
}


function start(quote){
  const $=s=>document.querySelector(s);
  const {items,markets,lang,currency,events}=JSON.parse($("#drop-data").textContent);
  const byId=new Map(items.map(p=>[p.id,p]));
  const dialog=$("dialog"),panel=$("#panel");
  let l=lang,m=currency,filter="all",selected=null;
  const saved=new Set(), cart=new Map();
  const tr=(en,es)=>l==="en"?en:es;
  const icon=(path,active=false)=>'<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" fill="'+(active?"currentColor":"none")+'"><path d="'+path+'"/></svg>';
  const heart="M12 21 3.2 12C-2 6.5 6.2 -1 12 6 17.8 -1 26 6.5 20.8 12Z";
  const precision={USD:2,MXN:0,EUR:2,CLP:0,PEN:2};
  const promoData={emailSignupPct:5,markets:Object.fromEntries(markets.map(c=>[c,{dec:precision[c],threshold:Infinity}]))};
  const clockOrigins={both:"2026-12-27T19:01:00Z",launch:"2026-12-27T18:42:00Z",later:"2027-01-03T18:42:00Z",live:null};
  let clock="both",identity="signed_out",startTime=Date.now(),activeImage=0;
  const sizes=new Map();
  const now=()=>clock==="live"?Date.now():Date.parse(clockOrigins[clock])+Date.now()-startTime;
  const current=()=>clock==="live"?[]:events.filter(e=>now()>=Date.parse(e.startUtc)&&now()<Date.parse(e.endUtc));
  const timer=iso=>{
    const seconds=Math.max(0,Math.floor((Date.parse(iso)-now())/1000));
    const pad=x=>String(Math.floor(x)).padStart(2,"0");
    return Math.floor(seconds/86400)+"d "+pad(seconds%86400/3600)+":"+pad(seconds%3600/60)+":"+pad(seconds%60);
  };
  const money=v=>({USD:"$",MXN:"MX$",EUR:"€",CLP:"CLP $",PEN:"S/ "})[m]+v.toLocaleString(l==="es"?"es-MX":"en-US",{minimumFractionDigits:precision[m],maximumFractionDigits:precision[m]});
  const chosen=p=>p.sizes?(sizes.get(p.id)||"2"):"";
  const key=(p,s=chosen(p))=>p.id+(s?"~"+s:"");
  function quoteItem(p,size=chosen(p)){
    const amounts=p.sizes?p.sizes[size]:p.prices;
    return quote({regular:{[m]:amounts[markets.indexOf(m)]},promoMarkets:markets},m,current(),identity,promoData);
  }
  const badge=(text,kind="")=>'<span class="signup-confirmed-pill '+kind+'">'+text+'</span>';
  const amount=p=>money(quoteItem(p).finalPrice);
  function controls(){
    $("#preview-label").textContent=clock==="live"?tr("Preview only · ordering closed","Vista previa · pedidos cerrados"):tr("Price simulation · no live offers or orders","Simulación de precios · sin ofertas ni pedidos reales");
    $("#mode").innerHTML='<label for="scenario">'+tr("Preview","Simulación")+'</label><select id="scenario">'+
      Object.keys(clockOrigins).map((k,i)=>'<option value="'+k+'" '+(k===clock?'selected':'')+'>'+[tr("Launch + New Year","Lanzamiento + Año Nuevo"),tr("Launch only","Solo lanzamiento"),tr("New Year only","Solo Año Nuevo"),tr("Today · offers off","Hoy · sin ofertas")][i]+'</option>').join("")+'</select>'+
      '<button data-auth>'+({signed_out:tr("Try signup","Probar registro"),qualifying:tr("Signed in","Sesión activa"),pending:tr("Pending","Pendiente"),redeemed:tr("Redeemed","Canjeado")})[identity]+'</button>';
  }
  function offerBox(p){
    const q=quoteItem(p);
    const active=q.promoActive;
    const auth=identity==="signed_out"?'<button class="signup-cta-btn" data-auth="'+p.id+'">'+tr("Sign up","Regístrate")+'</button>':
      badge(q.emailApplied?tr("Applied","Aplicado"):identity==="redeemed"?tr("Used","Canjeado"):tr("Pending","Pendiente"),q.emailApplied?"":"muted");
    return '<div class="price-wrap">'+(active?
      '<div class="ct-table"><div class="ct-row ct-reg"><span class="ct-name">'+tr("Regular · preview","Regular · simulación")+'</span><s class="ct-reg-val">'+money(q.regular)+'</s></div>'+
      q.rows.map(({ev,pct})=>'<div class="ct-row"><span class="ct-name">'+ev.name[l]+'</span><time class="ct-timer" data-end="'+ev.endUtc+'">'+timer(ev.endUtc)+'</time><span class="ct-pct">−'+pct+'%</span></div>').join("")+
      '<div class="ct-row ct-email'+(q.emailApplied?" is-active":"")+'"><span class="ct-name">'+tr("First email","Primer registro")+'</span><span class="ct-act">'+auth+'</span><span class="ct-pct'+(q.emailApplied?'':' is-muted')+'">−5%</span></div>'+
      '<div class="ct-row ct-total"><span class="ct-name">'+tr("Total discount","Descuento total")+'</span><strong class="ct-pct is-total">−'+q.totalPct+'%</strong></div></div>':"")+
      '<div class="final-frame'+(active?"":" is-regular")+'"><strong class="final-num">'+amount(p)+'</strong><span class="final-lbl">'+(active?tr("Preview price","Precio simulado"):tr("Regular · preview","Precio estimado"))+'</span></div></div>';
  }
  function login(){
    show('<div class="inner"><small>'+tr("Simulation only","Solo simulación")+'</small><h2 id="panel-title">'+tr("Try the welcome offer","Prueba el descuento")+'</h2><p>'+tr("Test a verified first signup for another 5% during the event. No real address is collected.","Prueba el 5% extra con un primer registro verificado durante el evento. No se recopila ningún correo real.")+'</p>'+
      [["qualifying",tr("Verified first signup","Primer registro verificado")],["pending",tr("Unverified email","Correo sin verificar")],["redeemed",tr("Already redeemed","Ya canjeado")],["signed_out",tr("Sign out of demo","Salir de la prueba")]].filter(([id])=>id!==identity).map(([id,name])=>'<button data-identity="'+id+'" class="profile '+(id==="qualifying"?"cta":"")+'">'+name+'</button>').join("")+'</div>');
  }
  function details(p){
    const titles=[tr("Contents","Contenido"),tr("Format","Formato"),tr("Before choosing","Antes de elegir")];
    return '<section class="spec"><h3>'+tr("Specifications","Especificaciones")+'</h3><dl>'+
      titles.map((label,i)=>'<div><dt>'+label+'</dt><dd>'+p.spec[2*i+(l==="es"?1:0)]+'</dd></div>').join("")+
      '<div><dt>'+tr("Delivery","Envío")+'</dt><dd>'+tr("Rates and delivery dates pending for this destination.","Costo y fecha de entrega por confirmar para este destino.")+'</dd></div></dl></section>';
  }
  const image=(p,eager=false)=>p.photo?'<img src="'+p.photo+'" loading="'+(eager?"eager":"lazy")+'" alt="">':p.diagram;
  const wish=p=>'<button class="wish" data-wish="'+p.id+'" aria-pressed="'+saved.has(p.id)+'" aria-label="'+(saved.has(p.id)?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+p.title[l]+'">'+icon(heart,saved.has(p.id))+'</button>';
  function bag(){
    let total=0,count=0;
    for(const [id,q] of cart){const [slug,size]=id.split("~");count+=q;total+=q*Math.round(100*quoteItem(byId.get(slug),size).finalPrice)}
    $("#bag").innerHTML=icon("M4 8H20L21 21H3ZM8 9V7a4 4 0 0 1 8 0v2")+' '+count;
    $("#bag").ariaLabel=tr("Preview bag","Bolsa de prueba")+" ("+count+")";
    return total;
  }
  function list(){
    const tabs={all:tr("All","Todo"),figures:tr("Figures","Figuras"),packs:"Packs",gear:tr("Gear","Accesorios"),saved:tr("Saved","Guardados")};
    const subset=items.filter(p=>filter==="all" || p.type===filter || (filter==="saved" && saved.has(p.id)));
    $("#filters").innerHTML=Object.entries(tabs).map(([id,t])=>'<button data-filter="'+id+'" aria-pressed="'+(id===filter)+'">'+(id==="saved"?icon(heart,saved.size>0)+'<span class="saved-label">'+t+'</span> '+saved.size:t)+'</button>').join("");
    $("#heading").innerHTML='<h2>'+tr("New arrivals","Novedades")+' <sup>'+subset.length+'</sup></h2><small>'+tr("Preview prices","Precios estimados")+' · '+m+'</small>';
    $("#grid").innerHTML=subset.map((p,i)=>'<article id="'+p.id+'"><button class="card" data-detail="'+p.id+'"><span class="picture">'+image(p,i<4)+'</span><span class="desc"><small>'+p.tag[l]+'</small><strong>'+p.title[l]+'</strong><span>'+(p.sizes?chosen(p)+' '+tr("figures","figuras"):p.spec[l==="es"?1:0])+'</span></span></button>'+wish(p)+
    '<div class="tile">'+offerBox(p)+'<button class="cta wide" data-detail="'+p.id+'">'+tr("See details","Ver detalles")+' <span>↗</span></button></div></article>').join("") || '<p class="empty">'+tr("Tap the heart on a figure to save it here for this visit.","Toca el corazón de una figura para guardarla aquí durante tu visita.")+'</p>';
    bag();
  }
  function render(){
    controls();document.documentElement.lang=l;
    $("#market").value=m;$("#market").ariaLabel=tr("Currency","Moneda");
    $("#language").textContent=tr("ES","EN");$("#language").ariaLabel=tr("Español","English");$("#close").ariaLabel=tr("Close","Cerrar");
    $("#intro").innerHTML='<small>DROP 01 &nbsp; / &nbsp; '+tr("PREVIEW","VISTA PREVIA")+'</small><h1>'+tr("Build your<br>crew","Arma tu<br>equipo")+'<b>.</b></h1><a class="cta" href="#new">'+tr("Explore the drop","Ver colección")+' &nbsp;↓</a>';
    $("#note").textContent=tr("Illustrations for preview only. Prices, colors and delivery are under review. Orders are closed. Saved items and your test bag last for this visit.","Imágenes ilustrativas. Precios, colores y envíos por confirmar. Pedidos cerrados. Tus favoritos y la bolsa duran solo esta visita.");
    $("#credit").textContent=tr("Adapted poses, colors and accessories.","Poses, colores y accesorios adaptados.");
    list();
  }
  function resetLink(hash=""){
    const u=new URL(location.href);u.hash=hash;u.searchParams.set("lang",l);u.searchParams.set("currency",m);
    history.replaceState(null,"",u.pathname+u.search+u.hash);
  }
  function show(html){
    panel.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function detail(p,reset=true){
    if(reset)activeImage=0;
    selected=p;resetLink(p.id);
    const pictures=[image(p,true),...(p.extra?['<img src="'+p.extra+'" alt="">']:[]),...(p.photo?['<div class="zoom">'+image(p,true)+'</div>']:[])];
    const g=pictures.length>1?'<div class="strip">'+pictures.map((photo,i)=>'<button aria-label="'+tr("View ","Vista ")+(i+1)+'" data-slide="'+i+'" aria-pressed="'+(i===activeImage)+'">'+photo+'</button>').join("")+'<span>'+tr("Illustrations","Imágenes ilustrativas")+'</span></div>':'';
    show('<div class="gallery"><div class="picture" id="enlarge">'+pictures[activeImage]+'</div>'+g+'</div>'+
      '<div class="inner product"><small>DROP 01 / '+p.tag[l]+'</small><h2 id="panel-title">'+p.title[l]+'</h2><p class="intro-copy">'+p.subtitle[l]+'</p>'+
      (p.sizes?'<div class="sizes">'+Object.keys(p.sizes).map(s=>'<button data-size="'+s+'" aria-pressed="'+(chosen(p)===s)+'">'+s+' '+tr("figures","figuras")+'</button>').join('')+'</div>':"")+
      offerBox(p)+details(p)+'<p class="fine">'+tr("Preview only. Prices, images and specifications are provisional. No orders or payments.","Vista previa. Precios, imágenes y detalles provisionales. Sin pedidos ni pagos.")+'</p>'+
      '<div class="actions"><button class="cta" data-add="'+key(p)+'">'+tr("Add to preview bag","Agregar a bolsa de prueba")+'</button>'+wish(p)+'</div></div>');
  }
  function review(){
    selected=null;resetLink("bag");
    const total=bag();
    show('<div class="inner"><small>DROP 01 / '+tr("PREVIEW","VISTA PREVIA")+'</small><h2 id="panel-title">'+tr("Your bag","Tu bolsa")+'</h2>'+
      [...cart].map(([id,q])=>{const [slug,size]=id.split("~"),p=byId.get(slug);return '<div class="item"><div class="thumb">'+image(p,true)+'</div><div><strong>'+p.title[l]+(size?" × "+size:"")+'</strong><div class="qty"><button data-less="'+id+'" aria-label="'+tr("Remove one ","Quitar una unidad de ")+p.title[l]+'">−</button>'+q+'<button data-add="'+id+'" aria-label="'+tr("Add one ","Agregar una unidad de ")+p.title[l]+'" '+(q>=9?"disabled":"")+'>+</button></div></div><b>'+money(q*quoteItem(p,size).finalPrice)+'</b></div>'}).join("")+
      (cart.size?'<p class="row"><span>'+tr("Est. subtotal","Subtotal estimado")+'</span><strong>'+money(total/100)+'</strong></p>':'<p>'+tr("Your preview bag is empty.","Tu bolsa de prueba está vacía.")+'</p>')+
      '<p class="fine">'+tr("Shipping and taxes are unconfirmed. Checkout is closed. Nothing will be charged.","Envíos e impuestos por confirmar. Tienda cerrada. No se hará ningún cobro.")+'</p><button class="cta" data-back>'+tr("Keep browsing","Seguir explorando")+'</button></div>');
  }
  function locationChanged(){
    const id=location.hash.slice(1);
    if(byId.has(id))detail(byId.get(id));
    else if(id==="bag")review();
    else if(id==="pack-builder"){filter="packs";list();$("#new").scrollIntoView()}
    else if(id==="new")$("#new").scrollIntoView();
  }
  $("#language").onclick=()=>{l=tr("es","en");resetLink(location.hash);render()};
  $("#market").onchange=e=>{m=e.target.value;resetLink(location.hash);render()};
  $("#bag").onclick=review;
  $("#close").onclick=()=>dialog.close();
  dialog.onclose=()=>{selected=null;resetLink()};
  document.addEventListener("click",e=>{
    if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();return}
    const el=e.target.closest("button");if(!el)return;
    const a=el.dataset;
    if("auth" in a){login();return}
    if(a.identity){
      identity=a.identity;render();if(selected)detail(selected,false);else dialog.close();return;
    }
    if(a.slide!==undefined&&selected){
      activeImage=Number(a.slide);detail(selected,false);return;
    }
    if(a.size&&selected?.sizes?.[a.size]){
      const pos=dialog.scrollTop;sizes.set(selected.id,a.size);list();detail(selected,false);dialog.scrollTop=pos;return;
    }
    if(a.filter){filter=a.filter;list();$('[data-filter="'+filter+'"]').focus({preventScroll:true})}
    if(a.detail)detail(byId.get(a.detail));
    if(a.wish){
      const yes=saved.has(a.wish);
      if(yes)saved.delete(a.wish);else saved.add(a.wish);
      $("#status").textContent=yes?tr("Removed","Eliminado"):tr("Saved","Guardado");
      list();if(selected)detail(selected);
      (selected?panel:document).querySelector('[data-wish="'+a.wish+'"]')?.focus({preventScroll:true});
    }
    if(a.add||a.less){
      const id=a.add||a.less,q=(cart.get(id)||0)+(a.add?1:-1);
      if(!byId.get(id.split("~")[0])?.prices)return;
      if(q>0)cart.set(id,Math.min(9,q));else cart.delete(id);
      review();
    }
    if("back" in a)dialog.close();
  });
  document.addEventListener("change",e=>{
    if(e.target.id==="scenario"&&Object.hasOwn(clockOrigins,e.target.value)){
      clock=e.target.value;startTime=Date.now();render();
    }
  });
  let visibleEvents=()=>current().map(e=>e.id).join(",");
  let previous=visibleEvents();
  setInterval(()=>{
    const live=visibleEvents();
    if(live!==previous){
      previous=live;list();
      if(dialog.open&&!panel.querySelector("[data-identity]"))selected?detail(selected,false):review();
    }
    document.querySelectorAll("[data-end]").forEach(el=>el.textContent=timer(el.dataset.end));
  },1000);
  render();locationChanged();window.addEventListener("hashchange",locationChanged);
}

const styles=`
:root{
  --bg:#0b0d12;--surface:#13161f;--surface-2:#1a1e2a;--border:rgba(255,255,255,.10);--border-hi:rgba(255,255,255,.18);
  --text:#f5f6fa;--muted:#9aa3b5;--dim:#768096;--red:#dc1f2c;--red-hi:#ff5a65;--red-bg:rgba(220,31,44,.14);--red-bd:rgba(220,31,44,.46);
  --col-red:#451720;--col-total:#c91d2b;--col-muted:#1e2330;--frame-bg:#241319;
  --amber:#fbbf24;--amber-bg:rgba(245,158,11,.14);--amber-bd:rgba(245,158,11,.42);
  --green:#4ade80;--green-bg:rgba(34,197,94,.16);--green-bd:rgba(34,197,94,.42);--shadow:0 10px 28px rgba(0,0,0,.42);
}
${couponStyles}
@media(max-width:360px){
  .ct-row{grid-template-columns:minmax(0,1fr) auto 58px;min-height:34px}
  .ct-row.ct-total{grid-template-columns:minmax(0,1fr) 58px}
  .ct-name{padding:7px 4px 7px 8px;font-size:11.5px}
  .ct-timer{padding:7px 6px 7px 3px;font-size:10.5px}
  .ct-act{padding:4px 6px 4px 3px}
  .signup-cta-btn,.signup-confirmed-pill,.signup-muted-pill{padding:0 7px;font-size:10.5px;min-height:25px}
  .ct-pct{font-size:12px}
  .ct-pct.is-total{font-size:12.5px}
  .final-num{font-size:27px}
  .final-lbl{font-size:10.5px}
}
@font-face{font-family:Inter;src:url(ROOT/assets/inter-latin-wght-normal.woff2);font-weight:100 900;font-display:swap}
@font-face{font-family:Chakra;src:url(ROOT/assets/chakra-petch-latin-700-normal.woff2);font-weight:700;font-display:swap}
*{box-sizing:border-box}body{margin:0;background:#0a0b0d;color:#fbfbfc;color-scheme:dark;font:15px Inter,system-ui,sans-serif;--red:#ff414d;--line:#292b30;--grey:#afb3bd}
body:has(dialog[open]){overflow:hidden}a{color:inherit}button,select{background:transparent;color:inherit;font:inherit;border:0;cursor:pointer;padding:0}button:disabled{opacity:.4}
a:focus-visible,select:focus-visible,button:focus-visible{outline:3px solid #feae44;outline-offset:-3px}.wrap{max-width:1270px;padding:0 32px;margin:auto}
header{background:#0a0b0df7;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:3;backdrop-filter:blur(14px)}
.row,.mark,.tools,.tools button,nav,nav button,.wish,.amount,.actions,.qty,.item{display:flex;align-items:center;gap:10px}
.row,.amount{justify-content:space-between}header .row{height:70px}.mark{font:700 24px Chakra,Inter,sans-serif;text-decoration:none;letter-spacing:-1px}
.mark img{width:40px;height:40px;object-fit:contain}.tools{gap:6px}.tools button,.tools select,.qty button,.wish,#close{min-height:42px;min-width:42px;background:#191b20;padding:0 11px;justify-content:center;border-radius:12px;font-size:13px;font-weight:700}.tools select{padding:0 6px}
.hero{background:#000;display:flex;align-items:center;position:relative;isolation:isolate;border-radius:24px;overflow:hidden;height:clamp(275px,31vw,412px);margin:24px auto 36px}
.hero img{height:100%;width:68%;object-fit:cover;object-position:50% 48%;position:absolute;right:0;z-index:-2}
.hero:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#000 32%,transparent 58%);z-index:-1}
#intro{margin-left:5%}small{font-size:11px;font-weight:750;letter-spacing:1.3px;text-transform:uppercase;color:var(--grey)}
#intro small,.inner>small{color:#ff5a60}h1,h2,p{margin:0}h1{font:700 clamp(48px,6.7vw,89px)/.94 Chakra,Inter,sans-serif;letter-spacing:-.06em;text-transform:uppercase;margin:14px 0 25px}h1 b{color:var(--red)}
.cta{color:white;background:#db2030;display:inline-flex;align-items:center;justify-content:center;padding:14px 21px;border-radius:12px;text-decoration:none;font-weight:740;font-size:14px;min-height:46px}.cta:hover{background:#f1283a}
h2{font-size:clamp(22px,3vw,32px);letter-spacing:-.04em;line-height:1.2}sup{color:var(--red);font-size:13px;letter-spacing:0}
section,article,main{scroll-margin-top:88px}nav{padding:17px 0 21px;gap:8px;flex-wrap:wrap}nav button{font-size:14px;font-weight:630;min-height:42px;border-radius:30px;border:1px solid #383a40;padding:0 18px;gap:6px}
nav [aria-pressed=true]{color:#0e1114;background:white;border-color:white}
#grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}article{position:relative;border:1px solid #24262b;border-radius:19px;background:#14161a;overflow:hidden}article:hover{border-color:#656770}
.card{display:flex;flex-direction:column;text-align:left;height:100%;width:100%}
.picture,.thumb{display:grid;place-items:center;background:radial-gradient(ellipse at 50% 100%,#283447,black 76%);width:100%;aspect-ratio:8/7;overflow:hidden}
.picture img,.thumb img,.thumb svg{display:block;width:100%;height:100%;object-fit:cover}.picture svg{width:84%}.desc{padding:16px 17px 17px;display:flex;flex-direction:column;flex:1;gap:6px;width:100%}
.desc strong{font-size:17px;font-weight:640;letter-spacing:-.035em}.amount{font-weight:760;margin-top:auto;padding-top:8px;font-size:17px;letter-spacing:-.035em}
.amount i{font-style:normal;color:#fa6570}.wish,#close{border-radius:50%;border:1px solid #ffffff24;background:#13141ada;display:flex;padding:0;align-items:center;justify-content:center}
article .wish,#close{position:absolute;right:10px;top:10px}.wish[aria-pressed=true]{color:var(--red)}
footer,.empty,.inner p{color:var(--grey);line-height:1.55}.empty{grid-column:1/-1;min-height:120px}footer{border-top:1px solid var(--line);margin-top:40px;padding:24px 0 40px;font-size:13px}footer p{margin-bottom:12px}
dialog{width:min(94%,445px);max-width:100%;border:1px solid #383c45;background:#17191e;color:inherit;margin:auto;padding:0;border-radius:24px;max-height:90dvh;overscroll-behavior:contain}
dialog::backdrop{background:#020308db}#close{font-size:26px;z-index:1}.inner{padding:26px}.inner small{display:block;margin:4px 30px 12px 0}.inner h2{font-size:27px;margin-right:15px}
.inner p{margin:16px 0}.inner .fine{font-size:13px;margin-bottom:12px}.price{display:block;margin-top:10px;font-size:23px}.actions .cta{flex:1}.item{font-size:14px;padding:14px 0;border-bottom:1px solid #ffffff20}.item b{margin-left:auto}.thumb{width:65px;flex-shrink:0;border-radius:9px}.qty{margin-top:7px}.qty button{min-height:36px;min-width:36px;background:#2c2f38}
#status{position:fixed;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
@media(min-width:761px){.card .picture>*{transition:transform .3s}.card:hover .picture>*{transform:scale(1.045)}}
@media(max-width:990px){#grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.wrap{padding:0 20px}}
@media(max-width:740px){#grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.wrap{padding:0 14px}.mark{font-size:18px;gap:4px}.mark img{width:29px;height:30px}.tools button,.tools select{font-size:12px;padding:0 7px;min-width:38px}.tools{gap:4px}header .row{height:60px}
.hero{border-radius:17px;margin:14px 0 24px;height:clamp(206px,53vw,294px)}.hero img{width:75%;right:-10%;object-position:50% 52%}.hero:before{background:linear-gradient(90deg,#000 34%,#0009 47%,transparent 68%)}
h1{font-size:clamp(30px,8.6vw,53px);margin:10px 0 17px;line-height:1}#intro small{font-size:9px;letter-spacing:.8px}#intro .cta{font-size:12px;min-height:40px;padding:9px 12px}
nav{gap:5px;padding:13px 0 15px}nav button{padding:0 10px;font-size:12px;min-height:39px;gap:3px}nav button svg{width:15px}.desc{padding:11px;gap:5px}.desc strong,.amount{font-size:14px}.desc small,#heading small{font-size:9px;letter-spacing:.5px}#heading small{text-align:right;max-width:41%}
article{border-radius:14px}article .wish{right:4px;top:4px;min-width:36px;min-height:36px}.wish svg{width:17px}.inner{padding:20px}.item{font-size:12px;gap:7px}.thumb{width:49px}.qty{gap:6px}section,article,main{scroll-margin-top:73px}}
@media(max-width:375px){.wrap{padding:0 10px}.mark{font-size:16px}.mark img{width:24px}.tools button{padding:0 5px}nav button{padding:0 8px;font-size:11px}#grid{gap:8px}.desc{padding:10px}.inner{padding:16px}.inner h2{font-size:23px}}
#preview-label{font-size:11px;font-weight:700;letter-spacing:.025em;background:#b91827;text-align:center;padding:6px 9px}
#mode{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--border);border-radius:14px;margin:0 0 17px;padding:10px}
#mode label{margin:0 5px;font-size:13px;font-weight:650;color:var(--muted)}
#mode button,#mode select,.sizes button,.profile{min-height:40px;padding:8px 12px;border-radius:9px;background:var(--surface-2);font:650 13px Inter,system-ui,sans-serif;border:1px solid var(--border-hi)}
#mode select{min-width:0;max-width:100%}#mode button{margin-left:auto;color:#ff737d}#bag{background:#cd1c2a}
.profile{display:block;width:100%;margin-top:9px}.profile.cta{background:#cd1c2a}.muted{color:#c5cad4;border-color:var(--line);background:transparent}
article{background:var(--surface);display:flex;flex-direction:column}.card{height:auto}.desc{padding:13px 15px 10px;gap:5px}
.desc small{color:#ff747d;font-size:10px}.desc strong,.inner h2,.spec h3,.final-num{font-family:Chakra,Inter,sans-serif;font-weight:700;letter-spacing:-.025em}.desc strong{font-size:20px;line-height:1.1}.desc>span{color:var(--grey);font-size:13px}
.tile{margin-top:auto;padding:0 14px 14px}.tile .wide{width:100%;margin-top:10px;display:flex;justify-content:space-between}
.price-wrap{display:grid;gap:8px;min-width:0}.ct-row{min-height:31px;grid-template-columns:minmax(0,1fr) auto 58px}.ct-row.ct-total{grid-template-columns:minmax(0,1fr) 58px}
.ct-name,.ct-reg-val,.ct-timer,.ct-act{padding-top:5px;padding-bottom:5px}.ct-act{padding-top:3px;padding-bottom:3px}
.ct-timer{font-size:11px;font-variant-numeric:tabular-nums;letter-spacing:-.02em}.ct-reg-val{font-size:13px}
.ct-pct{font-size:13px}.ct-email .ct-name{color:#c4c9d4}.ct-email .ct-pct.is-muted{color:#abb1c1}
.signup-cta-btn{background:#c81b2a;min-height:32px}.final-num{font-size:28px;white-space:nowrap}.final-frame{padding:10px 11px}
.final-lbl{font-weight:600;color:#d9bbc0}.cta.wide{background:#c91d2b}
#grid{grid-template-columns:repeat(3,minmax(0,1fr))}.card .picture{aspect-ratio:1.52}.card .picture img{object-fit:contain;background:#050507}
#panel .picture{max-height:42dvh;background:#050507}.gallery .picture img{object-fit:contain}.gallery .picture>*{min-height:0}.zoom{height:100%;width:100%;display:grid;place-items:center;overflow:hidden}.zoom img{transform:scale(1.75)}
.strip,.sizes{display:flex;align-items:center;padding:10px 14px 0;gap:7px}.strip button{width:51px;height:44px;background:#050507;border-radius:8px;overflow:hidden;border:1px solid var(--border-hi)}.strip img{height:100%;width:100%;object-fit:cover}.strip span{font-size:11px;color:var(--muted);margin-left:auto}
.sizes{margin:0 0 12px;padding:0;flex-wrap:wrap}.sizes button{padding:6px 9px;font-size:12px}
.strip [aria-pressed=true],.sizes [aria-pressed=true]{border-color:#ff5660;box-shadow:0 0 0 1px #ff5660}
.inner.product{padding:15px 17px 0}.product h2{font-size:23px}.inner .intro-copy{font-size:13px;margin:8px 0 13px}
.spec h3{font-size:20px;margin:18px 0 10px}.spec dl{margin:0}.spec dl>div{display:grid;grid-template-columns:32% minmax(0,1fr);gap:8px;padding:10px 0;font-size:13px;line-height:1.45;border-top:1px solid var(--line)}
.spec dt{color:#adb3c1}.spec dd{margin:0}.actions{position:sticky;bottom:0;z-index:1;padding:11px 0 max(12px,env(safe-area-inset-bottom));background:#17191e;border-top:1px solid var(--line)}
dialog{max-height:94dvh}#close{position:sticky;top:10px;margin:0 10px -42px auto;display:flex;z-index:2}
@media(min-width:860px){dialog:has(.gallery){width:min(92vw,930px)}#panel:has(.gallery){display:grid;grid-template-columns:1.1fr 1fr;align-items:start}.gallery{position:sticky;top:0}.inner.product{padding-top:28px}.product h2{font-size:26px;margin-right:35px}#panel .gallery .picture{max-height:67dvh}}
@media(min-width:1160px){#grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.ct-name{font-size:12px;padding:6px}.tile{padding:0 10px 10px}}
@media(max-width:956px){#grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:662px){#grid{grid-template-columns:1fr;gap:17px}#mode{gap:6px;padding:7px}#mode label{display:none}#mode button,#mode select{font-size:12px;min-height:39px;padding:6px;flex-shrink:0}#mode select{flex:1;flex-shrink:1}
  .card .picture{height:clamp(174px,47vw,238px);aspect-ratio:auto}.card .picture img{object-fit:cover;object-position:50% 48%;min-height:0}.card .picture:has(img){background:#000}.card .picture img{object-fit:contain}.desc{position:relative}.desc small{position:absolute;top:calc(clamp(174px,47vw,238px) * -1 + 10px);left:10px;color:white;padding:5px 8px;border-radius:7px;background:#a7101dee;font-size:10px}
  .desc strong{font-size:19px}.ct-timer{font-size:11.5px}.ct-name{font-size:12px}.ct-row{min-height:30px}.final-frame{padding:7px 10px}.final-num{font-size:28px}
  #heading small{font-size:10px}.hero{margin-bottom:14px;height:174px}.hero img{width:70%;right:-5%;object-position:49% 45%}#intro{margin-left:4%}#intro .cta{padding:8px 11px}h1{margin:7px 0 13px;font-size:clamp(30px,8.5vw,40px)}
  nav{padding:10px 0 14px;gap:4px}nav button{padding:0 8px}nav button:last-child{margin-left:auto}article .wish{right:8px;top:7px;width:42px;height:42px}
  dialog{width:min(100%,460px);margin:auto auto 0;border:0;border-radius:20px 20px 0 0}#panel .gallery .picture{height:clamp(175px,28dvh,268px);aspect-ratio:auto}
}
@media(max-width:379px){.ct-name{font-size:11px;padding:6px 4px 6px 7px}.ct-timer{font-size:10px;padding-left:2px;padding-right:5px}.ct-act{padding:3px 5px}.signup-cta-btn{padding:0 7px;font-size:10.5px}.ct-row{grid-template-columns:minmax(0,1fr) auto 54px}.ct-row.ct-total{grid-template-columns:minmax(0,1fr) 54px}.final-num{font-size:25px}.tile{padding:0 10px 10px}.hero img{right:-10%;width:78%}nav button{font-size:11px;padding:0 6px}nav button svg{display:block}.actions .cta{font-size:13px;padding:10px 9px}}
@media(max-width:460px){#filters{flex-wrap:nowrap;gap:4px}#filters button{padding:0 clamp(4px,1.6vw,8px);gap:2px}#filters [data-filter=saved]{min-width:39px}#filters .saved-label{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
