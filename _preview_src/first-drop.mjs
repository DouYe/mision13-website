// The launch preview has its own allowlist. A new product in the full collection
// cannot become part of this preview by accident. No order or account bindings.
import {newCollection} from "./discover.js";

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

export function promoRegular(target, dec) {
  const factor = 10 ** dec;
  const targetUnits = Math.round(target * factor);
  const base = Math.round(targetUnits / 0.7);
  const at30 = u => u - Math.round(u * 15 / 100) - Math.round(u * 10 / 100) - Math.round(u * 5 / 100);
  const tieFree = u => [15, 10, 5].every(p => (u * p) % 100 !== 50);
  const cands = [0, 1, -1, 2, -2, 3, -3].map(d => base + d).filter(u => at30(u) === targetUnits);
  const pick = cands.find(tieFree) ?? cands[0] ?? base;
  return pick / factor;
}

export function guestCampaignRegular(target,dec) {
  const f=10**dec,t=Math.round(target*f),base=Math.round(t/0.75);
  const candidates=[0,1,-1,2,-2,3,-3,4,-4].map(d=>base+d).filter(u=>u-Math.round(u*15/100)-Math.round(u*10/100)===t);
  return (candidates.find(u=>[15,10,5].every(p=>(u*p)%100!==50))??candidates[0]??base)/f;
}

export function quoteUnit(prod, currency, live, status, data) {
  const market = data.markets[currency];
  const factor = 10 ** market.dec;
  const regular = prod.regular[currency];
  const units = Math.round(regular * factor);
  const eligible = prod.promoMarkets.includes(currency);
  const promos = eligible ? live : [];
  const emailApplied = eligible && (promos.length > 0 || data.repeatMember === true) && status === "qualifying";
  const off = pct => data.shopifyFloor?Math.floor(units*pct/100):Math.round(units * pct / 100);
  const rows = promos.map(ev => ({ ev, pct: ev.pct, off: off(ev.pct)/factor }));
  const emailUnits = emailApplied ? off(data.emailSignupPct) : 0;
  const saved = promos.reduce((v,ev) => v + off(ev.pct), emailUnits);
  const totalPct = promos.reduce((v,ev) => v + ev.pct, emailApplied ? data.emailSignupPct : 0);
  const finalPrice = (units - saved) / factor;
  // Shop Pay can recognize a customer even if the shop has no local session.
  // Shopify applies membership to the same base as the other order discounts.
  const memberPrice=eligible&&data.repeatMember&&data.shopifyFloor&&!emailApplied&&status==="signed_out"&&off(data.emailSignupPct)>0
    ?(units-saved-off(data.emailSignupPct))/factor:null;
  return { regular, finalPrice, memberPrice, eligible, promoActive: !!promos.length, emailApplied, emailOff: emailUnits/factor,
    authState: status, rows, totalOff: saved/factor, totalPct, shipsFree: prod.isPack ||
      (units-saved+(data.repeatMember===true?emailUnits:0))/factor >= market.threshold };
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
  "clone-8":["1 Clone 8 in the selected finish","1 Clone 8 en el acabado elegido","1:12 scale · articulated","Escala 1:12 · articulada","The photo shows the selected finish. Other colors are sold separately.","La foto muestra el acabado elegido. Cada color se vende por separado."],
  "mono-3pack":["3 figure kits","3 kits de figuras","Approx. 14 cm each · assembly required","Aprox. 14 cm cada una · para armar","Each preset has fixed colors. Pick 3 combines three individual kits.","Las combinaciones fijas traen los colores indicados. Un trío personalizado reúne tres kits individuales."],
  "figure-kit":["1 figure kit with stand","1 kit de figura con soporte","Approx. 14 cm · assembly required","Aprox. 14 cm · requiere armado","The seller lists 3 hand styles and 7 accessories. Fit the joints before posing.","El vendedor indica 3 tipos de manos y 7 accesorios. La figura llega desarmada."],
  "trail-bike":["1 motorcycle + 1 articulated rider","1 moto y 1 piloto articulado","Plastic · seller recommends ages 14+","Plástico · el vendedor recomienda 14 años en adelante","The scenery is for display. The seller gives no exact dimensions.","El paisaje es decorativo. El vendedor no indica las medidas exactas."],
  "motion-trio":["3 unassembled figures","3 figuras sin armar","ABS · approx. 13.7 cm · assembly required","ABS · aprox. 13.7 cm · para armar","You get three random colors. The poses and colors in the photos are examples.","Recibes tres colores al azar. Las fotos muestran ejemplos de poses y colores."],
  "multicolor":["Choose a pack size","Elige el tamaño","ABS · approx. 14 cm · assembly required","ABS · aprox. 14 cm · requiere armado","The selection sets the colors. Photos of larger scenes are examples.","El pack determina los colores. Las escenas de grupo son ejemplos."],
  "random-6pack":["6 practice figures","6 figuras de práctica","Random colors · duplicates possible","Colores al azar · pueden repetirse","Models and packaging vary. Assembly may be required. Stands are not guaranteed.","Los modelos y el empaque varían. Puede requerir armado. No se garantizan soportes."],
  "motion-stand":["1 black figure + stand","1 figura negra y soporte","Figure 14 cm · base 9 × 8 cm","Figura de 14 cm · base de 9 × 8 cm","Assembly required. The seller lists a 12 cm stand. Other figures in the pose examples are separate.","Requiere armado. El vendedor indica un soporte de 12 cm. Las demás figuras de ejemplo se venden por separado."],
  "mech-stand":["1 red kit with stand","1 kit rojo con soporte","Approx. 14 × 4.5 × 2 cm · DIY","Aprox. 14 × 4.5 × 2 cm · para armar","One red model with wings and a round stand. Blue figure shown for comparison.","Un modelo rojo con alas y base redonda. La figura azul solo aparece como referencia."],
  "hoodie":["1 miniature hoodie","1 sudadera en miniatura","Fabric · about 10.2 × 7.2 cm","Tela · aprox. 10.2 × 7.2 cm","The width is measured sleeve to sleeve. Figures are shown for fit only.","El ancho se mide de manga a manga. Las figuras solo muestran el ajuste."],
  "robot-dog":["1 blue robot dog","1 perro robot azul","Jointed body and tail","Cuerpo y cola articulados","A separate humanoid figure is not included.","La figura humanoide se vende por separado."],
  "silver-knight":["Skeleton knight kit","Kit de caballero esqueleto","Removable silver armor","Armadura plateada desmontable","Shield and sword shown for reference. Final contents may vary.","Escudo y espada de referencia. El contenido final puede variar."],
  "cloak":["1 black and red reaper","1 segador negro y rojo","Approx. 14 cm · assembly required","Aprox. 14 cm · para armar","The photos show the selected black and red version from two angles.","Las fotos muestran la opción negra y roja desde dos ángulos."],
};
const offers={
  // Model prices, exclusively for this no-checkout scenario. Never write compare-at prices.
  single:[26.49,492,23.99,22990,84.9],pair:[39.99,706,31.99,30990,119.9],
  trio:[52.99,972,39.99,38990,149.9],six:[104.99,1932,69.99,66990,259.9],
  nine:[154.99,2892,104.99,98990,389.9],boss:[40.99,759,35.99,36490,142.9],
  clone:[41.49,772,37.99,37490,146.9],gear:[19.99,359,19.99,19990,75.9],
  bike:[59.99,1106,57.99,57990,229.9]
};
const selection=[
  {"slug":"figure-kit","tier":"single","tag":{"en":"6 colors · DIY","es":"6 colores · para armar"},"photos":["assets/drop-photo-pose-red.webp","assets/drop-photo-unit-red.webp"],"subtitle":{"en":"Pick a color for your figure. The kit comes in pieces, with a stand and interchangeable hands.","es":"Elige un color para tu figura. El kit viene para armar e incluye un soporte y manos intercambiables."},"sameProductAs":"mono-3pack","type":"figures","title":{"en":"Poseable figure kit","es":"Figura articulada"},"choices":[{"code":"red","label":{"en":"Red","es":"Roja"},"file":"assets/drop-photo-unit-red.webp","tier":"single"},{"code":"blue","label":{"en":"Blue","es":"Azul"},"file":"assets/drop-photo-unit-blue.webp","tier":"single"},{"code":"black","label":{"en":"Black","es":"Negra"},"file":"assets/drop-photo-unit-black.webp","tier":"single"},{"code":"white","label":{"en":"White","es":"Blanca"},"file":"assets/drop-photo-unit-white.webp","tier":"single"},{"code":"gray","label":{"en":"Gray","es":"Gris"},"file":"assets/drop-photo-unit-gray.webp","tier":"single"},{"code":"duo","label":{"en":"Blue + orange","es":"Azul y naranja"},"file":"assets/drop-photo-unit-duo.webp","tier":"single"}]},
  {"slug":"mono-3pack","tier":"trio","tag":{"en":"Pick 3 colors","es":"Elige 3 colores"},"photos":["assets/drop-photo-mono.webp","assets/drop-photo-mono-poses.webp"],"subtitle":{"en":"Choose a ready-made color set or pick all three yourself. Each figure needs assembly.","es":"Elige una combinación o personaliza las tres figuras. Cada figura viene para armar."},"title":{"en":"Build your trio","es":"Arma tu trío"},"choices":[{"code":"mono","label":{"en":"Monochrome","es":"Monocromo"},"file":"assets/drop-photo-mono.webp","tier":"trio","description":{"en":"Black, white and gray","es":"Negra, blanca y gris"}},{"code":"mix","label":{"en":"Mixed","es":"Mixto"},"file":"assets/drop-photo-trio-mix.webp","tier":"trio","description":{"en":"Blue-orange, red and white","es":"Azul con naranja, roja y blanca"}}]},
  {"slug":"multicolor","tier":"pair","tag":{"en":"2 / 3 / 9","es":"2 / 3 / 9"},"photos":["assets/drop-photo-team.webp","assets/drop-photo-team-pose.webp"],"subtitle":{"en":"Each pack has its own colors. The group shots are pose examples. These figures arrive unassembled.","es":"Cada pack tiene su combinación de colores. Las fotos de grupo muestran ejemplos de poses. Las figuras vienen para armar."},"choices":[{"code":"2","label":{"en":"2 figures","es":"2 figuras"},"file":"assets/drop-photo-team-two.webp","tier":"pair","description":{"en":"Clear + translucent blue","es":"Transparente y azul translúcido"}},{"code":"3","label":{"en":"3 figures","es":"3 figuras"},"file":"assets/drop-photo-team-red.webp","tier":"trio","description":{"en":"Red, black and glow blue","es":"Rojo, negro y azul luminiscente"}},{"code":"9","label":{"en":"9 figures","es":"9 figuras"},"file":"assets/drop-photo-team-nine.webp","tier":"nine","description":{"en":"9-color assortment","es":"Surtido de 9 colores"}}]},
  {"slug":"motion-stand","tier":"single","tag":{"en":"Figure + stand","es":"Figura + soporte"},"photos":["assets/drop-photo-stand.webp","assets/drop-photo-stand-demo.webp"],"title":{"en":"Black figure & stand","es":"Figura negra con soporte"},"subtitle":{"en":"A black jointed figure with a matching support arm. The second photo shows posing examples.","es":"Una figura negra articulada con brazo de soporte. La segunda foto muestra ejemplos de poses."}},
  {"slug":"motion-trio","tier":"trio","tag":{"en":"3 × DIY","es":"3 para armar"},"photos":["assets/drop-photo-trio.webp","assets/drop-photo-trio-options.webp","assets/drop-photo-trio-pose.webp"],"subtitle":{"en":"Three unassembled figures in random colors. Build the joints first, then pose the team.","es":"Tres figuras para armar en colores al azar. Ensambla las articulaciones y crea tu escena."}},
  {"slug":"random-6pack","tier":"six","tag":{"en":"6 random colors","es":"6 al azar"},"photos":["assets/drop-photo-six.webp","assets/drop-photo-six-detail.webp","assets/drop-photo-six-motion.webp"],"subtitle":{"en":"Six figures for group scenes. Colors are a surprise and may repeat.","es":"Seis figuras para escenas en grupo. Los colores son sorpresa y pueden repetirse."}},
  {"slug":"clone-8","type":"figures","tier":"clone","tag":{"en":"Tactical edition","es":"Edición táctica"},"photos":["assets/drop-photo-clone-gray.webp"],"title":{"en":"Clone 8","es":"Clone 8"},"subtitle":{"en":"Choose the color of your armored figure. See each finish in its original box.","es":"Elige el color de tu figura con armadura. Mira cada acabado en su caja original."},"choices":[{"code":"gray","label":{"en":"Gray","es":"Gris"},"file":"assets/drop-photo-clone-gray.webp","tier":"clone"},{"code":"yellow","label":{"en":"Yellow","es":"Amarillo"},"file":"assets/drop-photo-clone-yellow.webp","tier":"clone"},{"code":"blue","label":{"en":"Blue","es":"Azul"},"file":"assets/drop-photo-clone-blue.webp","tier":"clone"},{"code":"red","label":{"en":"Red","es":"Rojo"},"file":"assets/drop-photo-clone-red.webp","tier":"clone"},{"code":"black","label":{"en":"Black","es":"Negro"},"file":"assets/drop-photo-clone-black.webp","tier":"clone"},{"code":"white","label":{"en":"White","es":"Blanco"},"file":"assets/drop-photo-clone-white.webp","tier":"clone"}]},
  {"slug":"trail-bike","tier":"bike","tag":{"en":"Rider included · 14+","es":"Incluye piloto · 14+"},"photos":["assets/drop-photo-rider.webp","assets/drop-photo-trail.webp","assets/drop-photo-bike.webp","assets/drop-photo-bike-spec.webp"],"subtitle":{"en":"The red and black dirt bike comes with an articulated rider. Turn the handlebars, roll the wheels or fold out the kickstand.","es":"La moto roja y negra incluye un piloto articulado. Gira el manubrio, mueve las ruedas y despliega la pata de apoyo."},"title":{"en":"Trail bike & rider","es":"Moto con piloto"}},
  {"slug":"cloak","tier":"boss","tag":{"en":"Black / red","es":"Negro / rojo"},"photos":["assets/drop-photo-cloak.webp","assets/drop-photo-cloak-kit.webp"],"title":{"en":"Cloaked reaper","es":"Segador con capa"},"subtitle":{"en":"A hooded figure with black armor, red details and a scythe.","es":"Figura con capucha, armadura negra, detalles rojos y guadaña."}},
  {"slug":"silver-knight","tier":"boss","tag":{"en":"Silver","es":"Plateado"},"photos":["assets/drop-photo-silver.webp","assets/drop-photo-silver-kit.webp"],"subtitle":{"en":"An articulated skeleton with removable silver armor and a dark cape.","es":"Esqueleto articulado con armadura plateada desmontable y capa oscura."}},
  {"slug":"mech-stand","tier":"boss","tag":{"en":"Mecha Nova · Red","es":"Mecha Nova · Rojo"},"photos":["assets/drop-photo-mech.webp","assets/drop-photo-mech-size.webp","assets/drop-photo-mech-pose.webp"],"subtitle":{"en":"Build a red winged mech and mount it on the included display stand.","es":"Arma el mecha rojo con alas y colócalo en el soporte incluido."},"title":{"en":"Winged mech & stand","es":"Mecha alado con soporte"}},
  {"slug":"robot-dog","tier":"single","tag":{"en":"Companion","es":"Compañero"},"photos":["assets/drop-photo-dog.webp"],"title":{"en":"Blue robot dog","es":"Perro robot azul"},"subtitle":{"en":"A small quadruped with a jointed tail. The blue option includes the dog alone.","es":"Un compañero de cuatro patas con cola articulada. La opción azul incluye solo el perro."}},
  {"slug":"hoodie","tier":"gear","tag":{"en":"Clothing","es":"Ropa"},"photos":["assets/drop-photo-hoodie.webp","assets/drop-photo-hoodie-size.webp"],"subtitle":{"en":"A miniature hoodie in two colors. Choose the garment to see its exact photo.","es":"Sudadera en miniatura en dos colores. Elige la prenda para ver su foto."},"choices":[{"code":"black","label":{"en":"Black","es":"Negra"},"file":"assets/drop-photo-hoodie-black.webp","tier":"gear"},{"code":"red","label":{"en":"Red","es":"Roja"},"file":"assets/drop-photo-hoodie-red.webp","tier":"gear"}]}
];
// The deployment supplies a server-only snapshot of Shopify drafts. No tokens, shop
// domains, inventory or wholesale prices belong here. Offline review uses fixture data.
const storeIndex=/* DROP01_BINDING */ null;

// A custom set resolves to individual kits, including repeats.
export function trioPicks(code, colors, allowed=[3]) {
  if(typeof code!=="string" || !code.startsWith("pick."))return null;
  const parts=code.split(".").slice(1);
  return allowed.includes(parts.length) && parts.every(k=>colors.some(c=>c.code===k))?parts:null;
}
export function resolveDropOption(slug, option="default", index=storeIndex) {
  if(typeof slug!=="string"||typeof option!=="string")return null;
  if(Object.hasOwn(sourceFor,slug)&&Object.hasOwn(sourceFor[slug],option)){
    const [base,code]=sourceFor[slug][option];
    return resolveDropOption(base,code,index);
  }
  if((slug==="mono-3pack"||slug==="figure-kit")&&option.startsWith("pick.")){
    const parts=trioPicks(option,selection.find(x=>x.slug==="figure-kit").choices,slug==="figure-kit"?[2,3,6]:[3]);
    if(!index||!Object.hasOwn(index,slug)||!parts)return null;
    const selected=parts.map(c=>resolveDropOption("figure-kit",c,index));
    if(selected.some(row=>!row||row.product!==index[slug]?.product))return null;
    const components=[];
    for (const {product,variant} of selected){
      const prior=components.find(c=>c.variant===variant);
      if(prior)prior.quantity++;
      else components.push({product,variant,quantity:1});
    }
    return {components,checkout:false};
  }
  if (!index || !Object.hasOwn(index,slug)) return null;
  const row=selection.find(p=>p.slug===slug);
  if(!row || !(row.choices?row.choices.some(c=>c.code===option):option==="default"))return null;
  const {product,variants}=index[slug]||{};
  if (!variants || !Object.hasOwn(variants,option)) return null;
  const variant=variants[option];
  if(![product,variant].every(v=>typeof v==="string" && /^\d{10,18}$/.test(v)))return null;
  return {product,variant,checkout:false};
}

export function firstDropItems(mobile=false,index=storeIndex) {
  const byId=new Map(newCollection().map(p=>[p.id,p]));
  const prefix=mobile?"/catalog/":"/";
  return selection.flatMap(row=>{
    const {slug,tier,tag}=row,id="new-"+slug,prev=byId.get(id);
    const opts=row.choices||[{code:"default"}];
    const linked=!!index&&opts.every(o=>!!resolveDropOption(slug,o.code,index))&&
      (!row.sameProductAs||index[slug]?.product===index[row.sameProductAs]?.product);
    if(index&&!linked)return [];
    const photos=row.photos.map(s=>prefix+s);
    const choices=row.choices?.map(o=>({code:o.code,label:o.label,description:o.description,
      photo:prefix+o.file,prices:offers[o.tier]}))||[];
    return [{id,type:row.type||(slug==="motion-stand"?"figures":prev.type),title:row.title||prev.title,
      subtitle:row.subtitle,tag,prices:offers[tier],spec:spec[slug],choices,
      photos,photo:photos[0],linked}];
  });
}
// Keep supplier options distinct behind two shopper-facing Base 13 cards.
// A change of source must change the image, seller link, description and SKU together.
const sourceFor = {
  "figure-kit": {rig:["motion-stand","default"]},
  multicolor: {mono:["mono-3pack","mono"],mix:["mono-3pack","mix"],surprise:["motion-trio","default"],"6":["random-6pack","default"]}
};
export function dropCards(rows) {
  const lookup=new Map(rows.map(p=>[p.id.slice(4),p]));
  const absorbed=new Set(Object.values(sourceFor).flatMap(group=>Object.values(group).map(([slug])=>slug)));
  const cards=rows.filter(p=>!absorbed.has(p.id.slice(4))).map(p=>({...p,choices:[...p.choices]}));
  const build=cards.find(p=>p.id==="new-figure-kit");
  const packs=cards.find(p=>p.id==="new-multicolor");
  const copy=(en,es)=>({en,es});
  function append(card,code,count,en,es,description){
    if(!card)return;
    const [slug,variant]=sourceFor[card.id.slice(4)][code],source=lookup.get(slug);
    if(!source)return;
    const option=source.choices.find(c=>c.code===variant);
    const photos=code==="mix"?[option.photo]:source.photos;
    card.choices.push({code,count,label:copy(en,es),description:description||option?.description,
      photo:option?.photo||source.photo,photos,prices:option?.prices||source.prices,spec:source.spec,
      subtitle:source.subtitle,note:source.note||null});
    card.linked=card.linked&&source.linked;
  }
  if(build){
    build.title=copy("Base 13 · Build your own","Base 13 a tu gusto");
    build.tag=copy("Choose every color","Elige cada color");
    build.subtitle=copy("Pick a size, then choose a color for each figure. Every kit comes ready to assemble.","Elige la cantidad y el color de cada figura. Cada kit viene para armar.");
    build.sizes={1:offers.single,2:offers.pair,3:offers.trio,6:offers.six};
    append(build,"rig",1,"Black + posing arm","Negra con brazo",copy("Includes a 12 cm posing arm and a 9 × 8 cm base.","Incluye brazo de 12 cm y base de 9 × 8 cm."));
  }
  if(packs){
    packs.title=copy("Base 13 · Packs","Packs Base 13");
    packs.tag=copy("Sets of 2, 3, 6 or 9","Sets de 2, 3, 6 o 9");
    packs.subtitle=copy("Choose a ready-made color combination or a surprise set. Assembly required.","Elige una combinación de colores o un pack sorpresa. Requiere armado.");
    packs.choices=packs.choices.map(c=>({...c,count:Number(c.code),
      label:({2:copy("Translucent duo","Dúo translúcido"),3:copy("Glow trio","Trío luminoso"),9:copy("Nine colors","Nueve colores")})[c.code]}));
    append(packs,"mono",3,"Monochrome","Monocromo");
    append(packs,"mix",3,"Mixed trio","Trío mixto");
    append(packs,"surprise",3,"Surprise trio","Trío sorpresa",copy("Three colors chosen at random.","Tres colores al azar."));
    append(packs,"6",6,"Surprise six","Seis sorpresa",copy("Six random colors. Repeats are possible.","Seis colores al azar. Pueden repetirse."));
    packs.photo=packs.choices[0].photo;
  }
  return cards;
}

// Fixed selling prices in Shopify Markets, in the same order as markets.
// Each custom kit is a separate Shopify unit. Only predefined sets have set pricing.
const retailPrices={
  single:[19.87,369,17.99,17242,63.67], pair:[29.99,529,23.99,23242,89.92],
  trio:[39.74,729,29.99,29242,112.42], nine:[116.24,2169,78.74,74242,292.42],
  six:[78.74,1449,52.49,50242,194.92], bike:[44.99,829,43.49,43492,172.42],
  boss:[30.74,569,26.99,27367,107.17], gear:[14.99,269,14.99,14992,56.92],
  clone:[31.12,579,28.49,28117,110.17]
};
// Limits are per order. Shopify checks live stock again before payment.
const orderLimits={
  "trail-bike":1,cloak:2,"mech-stand":2,"multicolor~3":1,"multicolor~9":8,
  "assembled~white":1,"assembled~green":0,"hoodie~black":0,
  "clone-8~black":0,"clone-8~white":0
};
export function retailCatalog(cards,setup){
  if(!setup?.pricing)return cards;
  const limit=key=>{
    const row=setup.pricing.rows[key];
    if(!row || key.startsWith("ref-"))return 0;
    return Math.min(orderLimits[key]??9,row.stock??9);
  };
  for(const p of [...cards,setup.stock].filter(Boolean)){
    const slug=p.id.slice(4);
    const tier=slug==="assembled"?"single":selection.find(r=>r.slug===slug)?.tier;
    p.prices=retailPrices[tier];
    if(!p.prices)throw new Error("Retail price missing");
    for(const c of p.choices){
      c.limit=limit(slug+"~"+c.code);
      c.prices=slug==="multicolor"?retailPrices[({2:"pair",3:"trio",6:"six",9:"nine"})[c.count]]:p.prices;
    }
    p.choices.sort((a,b)=>Number(!a.limit)-Number(!b.limit));
    p.limit=p.choices.length?Math.max(...p.choices.map(c=>c.limit)):limit(slug);
    if(p.sizes){
      p.title={en:"Base 13",es:"Base 13"};
      p.tag={en:"Kit or assembled",es:"Kit o armada"};
      p.subtitle={en:"Build yours with a stand or choose an assembled figure without a stand.",es:"Arma tu figura con soporte o elige una figura armada sin soporte."};
      for(const n of Object.keys(p.sizes))p.sizes[n]=p.prices.map(x=>Math.round(x*100)*Number(n)/100);
    }
  }
  return cards;
}

export function canonicalDrop(id,size=""){
  if(id==="new-mono-3pack"){
    if(size==="pick"||size.startsWith("pick."))return ["new-figure-kit",size==="pick"?"pick.red.blue.white":size];
    return ["new-multicolor",size==="mix"?"mix":"mono"];
  }
  const aliases={"new-yellow-tactical":["new-clone-8","yellow"],"new-motion-trio":["new-multicolor","surprise"],
    "new-random-6pack":["new-multicolor","6"],"new-motion-stand":["new-figure-kit","rig"]};
  return Object.hasOwn(aliases,id)?aliases[id]:[id,size];
}

export function renderFirstDrop(nonce,url,country="",accept="",mobile=false,notes=null,extra=null) {
  const requested=url.searchParams.get("currency");
  const requestedLanguage=(url.searchParams.get("lang")||"").toLowerCase();
  const lang=/^pt(?:[-_]br)?$/.test(requestedLanguage)?"pt":requestedLanguage;
  const currency=markets.includes(requested)?requested:new Map([["US","USD"],["MX","MXN"],["ES","EUR"],["CL","CLP"],["PE","PEN"]]).get(country) || "USD";
  const initial=extra?.ptBR&&(lang==="pt"||!lang&&/^pt\b/i.test(accept||""))?"pt":
    ["en","es"].includes(lang)?lang:/^es\b/i.test(accept||"") || currency!=="USD"?"es":"en";
  const prefix=mobile?"/catalog/":"/";
  const items=firstDropItems(mobile);
  // Only the dedicated review host can furnish optional detail annotations.
  if(!mobile && notes && url.origin==="https://preview.mision13.com" && !combinedPreview(url)){
    for(const item of items)if(Object.hasOwn(notes,item.id))item.note=notes[item.id];
  }
  const publicStore=!!extra?.setup?.publicStore&&url.origin==="https://m13-storefront.internal";
  const addon=!mobile && (url.origin==="https://preview.mision13.com"||publicStore) && ["/","/index.html"].includes(url.pathname) && !combinedPreview(url) ? extra : null;
  const isCanonical=!!addon?.setup?.canonical;
  const activeEvents=isCanonical?(addon?.setup?.promoEvents||[]):addon?.setup?.pricing?[]:offerEvents;
  const data=JSON.stringify({items:isCanonical?[]:retailCatalog(dropCards(items),addon?.setup),markets,currency,lang:initial,events:activeEvents,setup:addon?.setup,ptBR:addon?.ptBR}).replaceAll("<","\\u003c");
  const heroSrc=isCanonical&&addon?.setup?.heroImage?addon.setup.heroImage:prefix+'assets/drop-photo-team.webp';
  // The published edition explicitly opts into the shared catalog controls.
  const controller=isCanonical&&(!publicStore||addon.publicPages===true)&&addon.adaptCatalog?addon.adaptCatalog(start):start.toString();
  return '<!doctype html><html lang="'+(initial==="pt"?"pt-BR":initial)+'" data-version="first" data-market="'+currency+'"><head>'+
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    (publicStore?'':'<meta name="robots" content="noindex,nofollow,noarchive,nosnippet">')+'<meta name="theme-color" content="#0a0b0d">'+
    '<title>'+(isCanonical?'MISIÓN13':'MISIÓN13 · Drop 01')+'</title><link rel="icon" href="'+prefix+'assets/favicon.png">'+
    '<style>'+styles.replaceAll("ROOT/",prefix)+(addon?.styles||'')+(isCanonical?'.brand-hero{height:auto!important;min-height:clamp(330px,38vw,520px);padding:36px 0!important}.brand-hero #intro{min-width:0;max-width:min(53%,620px);margin-right:20px}.brand-hero h1{font-size:clamp(32px,4.9vw,73px);line-height:1.02;overflow-wrap:normal}.brand-hero .hero-ctas{flex-wrap:wrap}.brand-hero .hero-ctas a{flex:none;white-space:nowrap}.campaign-pending{display:block;margin:6px 2px 0;text-transform:none;letter-spacing:0;font-size:11px;line-height:1.3;color:var(--grey)}@media(max-width:740px){.brand-hero{min-height:270px;padding:22px 0!important}.brand-hero #intro{max-width:90%;margin-right:12px}.brand-hero h1{font-size:clamp(30px,7vw,48px)}.brand-hero .hero-ctas a{font-size:12px;padding:9px 11px}}':'')+(isCanonical?cartLayoutStyles+(publicStore?'':'html[data-theme=light]{--bg:#f0f2f5;--surface:#fff;--surface-2:#f7f8fa;--border:rgba(25,31,46,.12);--border-hi:rgba(25,31,46,.22);--text:#172033;--muted:#526078;--dim:#637189;--red-hi:#b62031;--red:#cf2031;--red-bg:#fce6e9;--col-red:#f9d9de;--col-total:#b31b2a;--col-muted:#e5e8ee;--frame-bg:#f9e6e9;--green:#17763a;--green-bg:#e2f5e9;--amber:#875c05;--shadow:0 10px 24px rgba(30,40,60,.10);color-scheme:light}html[data-theme=light] body{color:var(--text);background:var(--bg)}html[data-theme=light] header{background:#171a24;color:#fff}html[data-theme=light] .brand-hero{color:#fff}html[data-theme=light] .bio-box,html[data-theme=light] .faq-item,html[data-theme=light] .ep-card,html[data-theme=light] .sq-shell{background:var(--surface);color:var(--text)}html[data-theme=light] .m13-lab .lab-head,html[data-theme=light] .m13-lab .lab-note{color:var(--text)}html[data-theme=light] .m13-lab .lab-stage{color:#fff}#theme-toggle{min-width:38px;min-height:38px;padding:5px 8px;line-height:1}html[data-theme=light] .tools button,html[data-theme=light] .tools select{color:#f5f6fa;background:#252a36;border-color:#4d5667}html[data-theme=light] .tools #bag{background:#c91d2b;color:#fff}.brand-sec{scroll-margin-top:100px} @media(max-width:1250px){header:has(.preview-jumps) .top-nav{display:none!important}}'):'')+'</style></head><body>'+
    '<div id="preview-label"'+(isCanonical?' hidden':'')+'></div><header><div class="wrap row"><a class="mark" href="#top"><img src="'+prefix+'assets/logo-13-white.png" alt="">MISIÓN13</a>'+
    (isCanonical?'<nav id="top-nav" class="top-nav" aria-label="Main"></nav>':'')+
    '<div class="tools"><select id="market" aria-label="Currency">'+markets.map(c=>'<option>'+c+'</option>').join('')+'</select>'+
    '<button id="language"></button><button id="bag"></button></div></div></header>'+
    '<main class="wrap" id="top"><section class="hero'+(isCanonical?' brand-hero':'')+'"><img src="'+heroSrc+'" fetchpriority="high" alt=""><div id="intro"></div></section>'+
    '<section id="new">'+(addon?'<div id="extras"></div>':'')+'<div id="mode"></div><div id="heading" class="row"></div><nav id="filters"></nav><div id="grid"></div></section>'+
    (isCanonical?'<div id="brand-sections"></div>':'')+
    '<footer><p id="note"></p><a target="_blank" rel="noopener noreferrer" href="https://www.lucky13toys.com/13-series">Dummy 13 by soozafone</a> · '+
    '<a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <span id="credit"></span>'+(publicStore&&addon.publicPages!==true?' · <a href="/privacy/">Privacy / Privacidad</a> · <a href="/terms/">Terms / Términos</a>':'')+'</footer></main>'+
    (isCanonical?'<aside id="sticky-cart" aria-label="Shopping cart"></aside><div id="mobile-cart"></div>':"")+
    '<dialog aria-labelledby="panel-title"><button id="close">×</button><div id="panel"></div></dialog>'+
    '<dialog id="viewer" aria-label="Zoom"></dialog>'+
    '<div role="status" id="status" aria-live="polite"></div><noscript>Activa JavaScript para ver la colección. Enable JavaScript to view the collection. Ative o JavaScript para ver a coleção.</noscript>'+
    '<script type="application/json" nonce="'+nonce+'" id="drop-data">'+data+'</script>'+
    '<script nonce="'+nonce+'">('+controller+')('+quoteUnit.toString()+','+promoRegular.toString()+','+guestCampaignRegular.toString()+','+trioPicks.toString()+','+canonicalDrop.toString()+','+(addon?addon.client.toString():'null')+')</script></body></html>';
}


function start(quote,promoRegular,guestCampaignRegular,trioPicks,canonicalDrop,extend){
  const $=s=>document.querySelector(s);
  const {items:rawItems,markets,lang,currency,events,setup,ptBR}=JSON.parse($("#drop-data").textContent);
  const canonical=!!(extend&&setup?.canonical&&Array.isArray(setup.catalog));
  const items=canonical?[...setup.catalog]:[...rawItems];
  const retail=canonical||!!(extend&&setup?.pricing);
  const built=canonical?items.find(p=>p.id===setup.baseId):retail?setup.stock:null;
  if(extend&&setup&&!canonical){
    items.push(...setup.characters,...(setup.factory||[]),...(setup.drafts||[]));
    if(!retail&&setup.stock)items.push(setup.stock);
  }
  const byId=new Map(items.map(p=>[p.id,p]));
  if(built)byId.set(built.id,built);
  if(canonical)for(const p of setup.baseFormats||[])byId.set(p.id,p);
  const normalizeId=id=>canonical&&built&&id==="new-assembled"?built.id:id;
  let baseActive=built?.limit&&(canonical||!byId.get("new-figure-kit")?.limit)?built:null;
  const dialog=$("dialog"),panel=$("#panel");
  let l=lang,m=currency,filter="all",selected=null;
  const saved=new Set(), cart=new Map();
  const wishKey="m13-drop-saved-v1";
  try{
    const ids=JSON.parse(localStorage.getItem(wishKey)||"[]");
    if(Array.isArray(ids))for(const id of ids)if(typeof id==="string"&&byId.has(normalizeId(id)))saved.add(normalizeId(id));
  }catch{}
  function persistWish(){try{localStorage.setItem(wishKey,JSON.stringify([...saved]));}catch{}}
  // Product keys, SKU codes and prices stay independent of the display language.
  const ptText=en=>typeof en==="string"&&Object.hasOwn(ptBR,en)?ptBR[en]:en;
  function localize(node){
    if(!node||typeof node!=="object")return;
    if(typeof node.en==="string"&&typeof node.es==="string"){
      node.pt??=ptText(node.en);
      return;
    }
    for(const child of Object.values(node))localize(child);
  }
  if(ptBR){
    localize(items);localize(setup.baseFormats);localize(setup.brand);localize(events);
  }
  const tr=(en,es,pt)=>l==="pt"?(pt??ptText(en)):l==="en"?en:es;
  const qaKey="m13-internal-qa",ua=navigator.userAgent||"";
  let internalQA=false;
  if(canonical&&setup.publicStore){try{const q=new URL(location.href).searchParams;if(q.get("qa")==="1")sessionStorage.setItem(qaKey,"1");internalQA=q.get("qa")==="1"||sessionStorage.getItem(qaKey)==="1";}catch{}}
  let shopStage="browse";
  function shopEvent(event,target=""){
    if(!canonical||!setup.publicStore||!setup.analyticsPath||internalQA||navigator.webdriver||/bot|crawler|spider|headless|lighthouse|preview/i.test(ua))return;
    try{fetch(setup.analyticsPath,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event,target,lang:l,path:"/"}),keepalive:true}).catch(()=>{});}catch{}
  }
  function setStage(stage){const rank={browse:0,product:1,cart:2,checkout:3};if(rank[stage]>rank[shopStage])shopStage=stage;}
  if(canonical&&setup.publicStore){shopEvent("page_view");window.addEventListener("pagehide",()=>shopEvent("shop_exit",shopStage));}
  function mountTheme(){
    if(!canonical||(setup.publicStore&&!ext?.paged))return;
    const media=window.matchMedia?.("(prefers-color-scheme: light)");
    let manual="";try{manual=localStorage.getItem("m13-theme")||"";}catch{}
    const tools=$(".tools");if(!tools)return;
    let button=tools.querySelector("#theme-toggle");if(!button){button=document.createElement("button");button.id="theme-toggle";button.type="button";tools.insertBefore(button,$("#bag"));}
    const set=()=>{const active=manual==="light"||manual==="dark"?manual:media?.matches?"light":"dark";document.documentElement.dataset.theme=active;button.textContent=active==="light"?"☾":"☀";button.title=active==="light"?tr("Dark mode","Modo oscuro"):tr("Light mode","Modo claro");button.setAttribute("aria-label",button.title);};
    button.onclick=()=>{manual=document.documentElement.dataset.theme==="light"?"dark":"light";try{localStorage.setItem("m13-theme",manual);}catch{}set();};
    if(!button.dataset.media&&media?.addEventListener){media.addEventListener("change",set);button.dataset.media="1";}set();
  }
  const icon=(path,active=false)=>'<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" fill="'+(active?"currentColor":"none")+'"><path d="'+path+'"/></svg>';
  const heart="M12 21 3.2 12C-2 6.5 6.2 -1 12 6 17.8 -1 26 6.5 20.8 12Z";
  const precision={USD:2,MXN:setup?.shopifyPromoSynced?2:0,EUR:2,CLP:0,PEN:2};
  // The storefront estimates eligibility. Only Shopify applies the order discount.
  const repeatMember=canonical&&setup?.shopifyPromoSynced===true&&setup?.memberRule==="repeat-v1";
  const promoData={emailSignupPct:5,repeatMember,shopifyFloor:!!setup?.shopifyPromoSynced,markets:Object.fromEntries(markets.map(c=>[c,{dec:precision[c],threshold:Infinity}]))};
  const clockOrigins={both:"2026-12-27T19:01:00Z",launch:"2026-12-27T18:42:00Z",later:"2027-01-03T18:42:00Z",expired:"2027-01-03T18:55:00Z",live:null};
  let clock=canonical?"live":"both",identity="signed_out",startTime=Date.now(),activeImage=0;
  const sizes=new Map();
  if(canonical){
    try{
      const params=new URL(location.href).searchParams;
      if(setup.previewMember){const pref=JSON.parse(localStorage.getItem("m13-preview-preferences")||"null");if(pref){if(!params.has("lang")&&(pref.lang==="pt"&&ptBR||["en","es"].includes(pref.lang)))l=pref.lang;if(!params.has("currency")&&markets.includes(pref.currency))m=pref.currency;}}
      const savedCur=setup.previewMember?null:sessionStorage.getItem("m13-cur");
      if(!new URL(location.href).searchParams.get("currency")&&savedCur&&markets.includes(savedCur))m=savedCur;
    }catch{}
  }
  if(extend&&setup?.pricing&&byId.get("new-hoodie")?.choices.some(v=>v.code==="red"))sizes.set("new-hoodie","red");
  const now=()=>clock==="live"?Date.now():Date.parse(clockOrigins[clock])+Date.now()-startTime;
  const current=()=>!canonical&&clock==="live"?[]:events.filter(e=>now()>=Date.parse(e.startUtc)&&now()<Date.parse(e.endUtc));
  const timer=iso=>{
    const seconds=Math.max(0,Math.floor((Date.parse(iso)-now())/1000));
    const pad=x=>String(Math.floor(x)).padStart(2,"0");
    return Math.floor(seconds/86400)+"d "+pad(seconds%86400/3600)+":"+pad(seconds%3600/60)+":"+pad(seconds%60);
  };
  const money=v=>({USD:l==="pt"?"US$ ":"$",MXN:"MX$",EUR:"€",CLP:"CLP $",PEN:"S/ "})[m]+v.toLocaleString(l==="pt"?"pt-BR":l==="es"?"es-MX":"en-US",{minimumFractionDigits:precision[m],maximumFractionDigits:precision[m]});
  const visibleChoices=p=>canonical&&!ext?.isDebug?.()?p.choices.filter(c=>c.limit!==0):p.choices;
  const chosen=p=>{
    const opts=visibleChoices(p);
    if(!opts.length)return p.choices.length?(sizes.get(p.id)||p.choices[0].code):"";
    const cur=sizes.get(p.id);
    if(cur&&(opts.some(c=>c.code===cur)||p===single&&trio(p,cur)))return cur;
    return opts[0].code;
  };
  const choice=(p,code=chosen(p))=>p.choices.find(c=>c.code===code);
  const single=byId.get("new-figure-kit"),packs=byId.get("new-multicolor");
  const palette=single?.choices.filter(c=>!c.count)||[];
  const trio=(p,code=chosen(p))=>p===single?trioPicks(code,palette,[2,3,6]):null;
  const unit=c=>palette.find(o=>o.code===c);
  const selectedUnits=(p,s=chosen(p))=>trio(p,s)?.map(unit);
  let picks=["red","blue","white","gray","black","duo"],slot=0,lastThree="3",lastSingle="red";
  const packCount=(p,size=chosen(p))=>trio(p,size)?.length||choice(p,size)?.count||p.packCount||1;
  const quantityLabel=n=>n+tr(n===1?" figure":" figures",n===1?" figura":" figuras");
  const lineLimit=(p,code=chosen(p))=>{
    if(!p?.prices||p.unresolved||p.factoryOwned||p.draftOnly||p.testOnly||p.rightsPending)return 0;
    if(p.blockedMarkets?.includes(m))return 0;
    const selection=selectedUnits(p,code);
    if(selection){
      if(selection.some(c=>c.limit===0))return 0;
      // Count repeated picks against the stock for their color.
      return Math.min(9,...selection.map(c=>c.limit==null||c.limit>=9?9:Math.floor(c.limit/selection.filter(x=>x===c).length)));
    }
    return choice(p,code)?.limit??p.limit??(canonical?0:9);
  };
  const family=p=>!!p&&!!built&&(p===single||p===built||canonical&&p===packs);
  const baseAnchor=canonical?built:single;
  const activeProduct=p=>p===baseAnchor?
    (canonical&&filter==="packs"&&packs?packs:
      canonical&&filter==="figures"&&baseActive===packs?(built.limit?built:single||built):
      baseActive||single||p):p;
  const region=code=>({
    USD:tr("United States","Estados Unidos"),MXN:tr("Mexico","México"),EUR:tr("Spain","España"),
    CLP:"Chile",PEN:tr("Peru","Perú")
  })[code];
  const unavailableLabel=p=>p.blockedMarkets?.includes(m)?tr("Unavailable for this destination","No disponible para este destino"):p.testOnly||p.draftOnly||p.unresolved?tr("Unavailable","No disponible"):tr("Sold out","Agotado");
  const chosenText=(p,code=chosen(p))=>{
    const custom=selectedUnits(p,code);
    if(custom)return quantityLabel(custom.length)+" · "+custom.map(c=>c.label[l]).join(" / ");
    const c=choice(p,code);
    const prefix=p===packs?quantityLabel(c.count)+" · ":p===built?tr("Assembled · ","Armada · "):p===single&&retail?"Kit · ":"";
    return c?prefix+c.label[l]:"";
  };
  const heroPhoto=(p,size=chosen(p))=>{
    const custom=selectedUnits(p,size);
    if(custom)return custom[0].photo;
    if(p===single&&size==="red")return p.photo;
    return choice(p,size)?.photo||p.photo;
  };
  const key=(p,s=chosen(p))=>p.id+(s?"~"+s:"");
  const previewPricing=()=>!!setup.previewMember&&!setup.publicStore&&!setup.shopifyPromoSynced&&!ext?.isPromoPreview?.();
  const pricingEvents=()=>previewPricing()?events.filter(e=>Date.now()<Date.parse(e.endUtc)):current();
  const pricingIdentity=()=>((previewPricing()||setup?.shopifyPromoSynced)&&!ext?.isPromoPreview?.())?(ext?.isMember?.()?"qualifying":"signed_out"):identity;
  const promoMode=()=>!canonical?true:(!!setup.shopifyPromoSynced||previewPricing()||!!(ext?.isDebug?.()&&ext?.isPromoPreview?.()));
  function quoteItem(p,size=chosen(p)){
    const amounts=p===single&&trio(p,size)?p.sizes[packCount(p,size)]:choice(p,size)?.prices||p.prices;
    const target=amounts[markets.indexOf(m)];
    // A synchronized catalog stores campaign targets. Preserve the current regular-price
    // conversion even when old campaign rows are removed. Never rebase to a sale price.
    if(canonical&&(events.length||repeatMember)&&promoMode()){
      const reg=guestCampaignRegular(target,precision[m]);
      const q=quote({regular:{[m]:reg},promoMarkets:markets},m,pricingEvents(),pricingIdentity(),promoData);
      return {...q,target};
    }
    if(retail){
      return {regular:target,finalPrice:target,target,rows:[],emailOff:0,promoActive:false,totalPct:0,totalOff:0};
    }
    return quote({regular:{[m]:target},promoMarkets:markets},m,current(),identity,promoData);
  }
  const badge=(text,kind="")=>'<span class="signup-confirmed-pill '+kind+'">'+text+'</span>';
  const amount=p=>money(quoteItem(p).finalPrice);
  function controls(){
    if(canonical){
      const live=current();
      const dbgBanner=ext?.banner?.();
      const promoBanner=!dbgBanner&&!previewPricing()&&promoMode()&&live.length?tr("Launch −15% + New Year −10% · Ends in ","Lanzamiento −15% + Año Nuevo −10% · Termina en ")+'<time data-end="'+live[0].endUtc+'">'+timer(live[0].endUtc)+'</time>':"";
      const early=setup.publicStore&&setup.officialOpening&&now()<Date.parse(setup.officialOpening)?
        tr("Early access · We are still preparing the store. Shop before the official opening in ","Acceso anticipado · Seguimos preparando la tienda. Compra antes de la apertura oficial en ")+'<time data-end="'+setup.officialOpening+'">'+timer(setup.officialOpening)+'</time>':"";
      const simulation=previewPricing()?tr("Campaign preview · prices are simulated until Shopify sync","Vista previa de campaña · precios simulados hasta sincronizar Shopify"):"";
      const html=dbgBanner||early||promoBanner||simulation;
      $("#preview-label").hidden=!html;
      $("#preview-label").className=dbgBanner?(ext?.isPromoPreview?.()?"is-debug is-promo-preview":"is-debug"):early?"early-access":"";
      $("#preview-label").innerHTML=html;
      $("#mode").hidden=true;
      return;
    }
    if(retail){
      $("#preview-label").textContent=tr("Preview · Real orders on Shopify","Vista previa · Pedidos reales en Shopify");
      $("#mode").hidden=true;
      return;
    }
    $("#preview-label").textContent=tr("Preview only · ordering closed","Vista previa · pedidos cerrados");
    $("#mode").innerHTML='<label for="scenario">'+tr("Preview","Simulación")+'</label><select id="scenario">'+
      Object.keys(clockOrigins).filter(k=>k!=="expired").map((k,i)=>'<option value="'+k+'" '+(k===clock?'selected':'')+'>'+[tr("Launch + New Year","Lanzamiento + Año Nuevo"),tr("Launch only","Solo lanzamiento"),tr("New Year only","Solo Año Nuevo"),tr("Today · offers off","Hoy · sin ofertas")][i]+'</option>').join("")+'</select>'+
      '<button data-auth>'+({signed_out:tr("Try signup","Probar registro"),qualifying:tr("Signed in","Sesión activa"),pending:tr("Pending","Pendiente"),redeemed:tr("Redeemed","Canjeado")})[identity]+'</button>';
  }
  function memberHint(q){
    if(!q||!repeatMember||!Number.isFinite(q.memberPrice)||q.memberPrice>=q.finalPrice)return "";
    return '<span class="member-hint">'+tr("Member","Miembro","Membro")+' <b>'+money(q.memberPrice)+'</b></span>';
  }
  function priceHead(price,regular,label,planned=false,quote=null){
    return '<div class="final-frame"><div class="price-pair"><strong class="final-num">'+money(price)+'</strong>'+
      (regular!=null&&regular>price?'<span class="price-reference">'+'<s>'+money(regular)+'</s>'+(planned?'<small>'+tr("Planned","Previsto")+'</small>':'')+'</span>':'')+
      '</div>'+(canonical?memberHint(quote):'<span class="final-lbl">'+label+'</span>')+'</div>';
  }
  function offerBox(p){
    if(canonical&&!setup.shopifyPromoSynced&&!promoMode()&&events.length&&lineLimit(p)){
      const q=quoteItem(p), planned=events.filter(e=>Date.now()<Date.parse(e.endUtc));
      const liveMemberEstimate=!!(setup.publicStore&&setup.previewMember&&ext?.isMember?.());
      const centScale=10**precision[m];
      const memberEstimate=(Math.round(q.finalPrice*centScale)-Math.round(q.finalPrice*centScale*0.05))/centScale;
      const memberPriceDisplay=()=>'<small class="campaign-pending">'+tr("Member price · confirm your Shopify account at checkout","Precio de miembro · confirma tu cuenta de Shopify al pagar")+'</small>'+priceHead(memberEstimate,q.finalPrice,tr("Proposed member price","Precio de miembro previsto"))+'<small class="campaign-pending">'+tr("Guest price: ","Precio sin iniciar sesión: ")+money(q.finalPrice)+'</small>';
      if(planned.length){
        const regular=guestCampaignRegular(q.finalPrice,precision[m]);
        const memberPreview=setup.previewMember&&!setup.publicStore&&ext?.isMember?.();
        const plannedQuote=quote({regular:{[m]:regular},promoMarkets:markets},m,planned,(memberPreview||liveMemberEstimate)?"qualifying":"signed_out",promoData);
        return '<div class="price-wrap"><div class="ct-table">'+
          planned.map(e=>'<div class="ct-row"><span class="ct-name">'+e.name[l]+'</span><time class="ct-timer" data-end="'+e.endUtc+'">'+timer(e.endUtc)+'</time><span class="ct-pct">−'+e.pct+'%</span></div>').join("")+
          '<div class="ct-row ct-email"><span class="ct-name">'+tr("Member discount","Descuento de miembro")+'</span><span class="ct-act">'+(ext?.isMember?.()?badge(setup.publicStore?tr("Signed in","Sesión iniciada"):tr("Member · preview","Miembro · prueba")):'<button class="signup-cta-btn" data-auth="'+p.id+'">'+tr("Sign in","Iniciar sesión")+'</button>')+'</span><span class="ct-pct'+((memberPreview||liveMemberEstimate)?'':' is-muted')+'">−5%</span></div>'+
          '<div class="ct-row ct-total"><span class="ct-name">'+tr("Planned total discount","Descuento total previsto")+'</span><strong class="ct-pct is-total">−'+plannedQuote.totalPct+'%</strong></div></div>'+
           '<small class="campaign-pending">'+(memberPreview?tr("Preview member price: ","Precio de miembro de prueba: ")+money(plannedQuote.finalPrice)+tr(" · checkout price below"," · precio real abajo"):tr("Seasonal offers scheduled; member discount is live in Shopify.","Ofertas de temporada programadas; el descuento de miembro está activo en Shopify."))+'</small>'+(liveMemberEstimate?memberPriceDisplay():priceHead(q.finalPrice,regular,tr("Current price","Precio actual"),true))+'</div>';
      }
    }
    if(retail&&!(canonical&&(events.length||repeatMember)&&promoMode())){
      if(!lineLimit(p))return "";
      const caption=trio(p)?tr("Total · individual kits","Total · kits individuales"):m;
      return canonical?priceHead(quoteItem(p).finalPrice,null,caption):'<div class="retail-price"><strong>'+amount(p)+'</strong><span>'+caption+'</span></div>';
    }
    if(!p.prices)return '<div class="price-wrap"><div class="final-frame is-regular"><strong class="final-num">—</strong><span class="final-lbl">'+tr("Price pending","Precio pendiente")+'</span></div></div>';
    if(canonical&&!lineLimit(p)&&!ext?.isDebug?.())return "";
    const q=quoteItem(p);
    const active=q.promoActive||q.emailApplied;
    const memberOnly=repeatMember&&q.eligible&&!q.promoActive;
    const auth=pricingIdentity()==="signed_out"?'<button class="signup-cta-btn" data-auth="'+p.id+'">'+tr("Sign in","Iniciar sesión")+'</button>':
      badge(q.emailApplied?(canonical&&setup.shopifyPromoSynced?tr("At checkout","Al pagar"):tr("Applied","Aplicado")):identity==="redeemed"?tr("Used","Canjeado"):tr("Pending","Pendiente"),q.emailApplied?"":"muted");
    const synced=!!setup.shopifyPromoSynced;
    const regLabel=canonical&&synced?tr("Regular price","Precio regular"):tr("Regular · preview","Regular · simulación");
    const finalLabel=canonical&&synced?(active?(q.emailApplied?tr("Member estimate","Estimación de miembro"):tr("With active offers","Con descuentos")):tr("Regular price","Precio regular")):(active?tr("Preview price","Precio simulado"):tr("Regular · preview","Precio estimado"));
    return '<div class="price-wrap">'+(active||memberOnly?
      '<div class="ct-table">'+(canonical?"":'<div class="ct-row ct-reg"><span class="ct-name">'+regLabel+'</span><s class="ct-reg-val">'+money(q.regular)+'</s></div>')+
      q.rows.map(({ev,pct})=>'<div class="ct-row"><span class="ct-name">'+ev.name[l]+'</span><time class="ct-timer" data-end="'+ev.endUtc+'">'+timer(ev.endUtc)+'</time><span class="ct-pct">−'+pct+'%</span></div>').join("")+
      '<div class="ct-row ct-email'+(q.emailApplied?" is-active":"")+'"><span class="ct-name">'+tr("Member discount","Descuento de miembro")+'</span><span class="ct-act">'+auth+'</span><span class="ct-pct'+(q.emailApplied?'':' is-muted')+'">−5%</span></div>'+
      (active?'<div class="ct-row ct-total"><span class="ct-name">'+tr("Total discount","Descuento total")+'</span><strong class="ct-pct is-total">−'+q.totalPct+'%</strong></div>':"")+'</div>':"")+
      (canonical?priceHead(q.finalPrice,active?q.regular:null,finalLabel,false,q)+
       (memberOnly?'<small class="campaign-pending">'+(q.emailApplied?
         tr("Member estimate. Shopify confirms your 5% at checkout.","Precio estimado para miembros. Shopify confirma el 5 % al pagar."):
         tr("Eligible Shopify customers save 5% on every order.","Con una cuenta de Shopify elegible, ahorras un 5 % en cada pedido."))+'</small>':"")+
       (previewPricing()&&active?'<small class="campaign-pending">'+tr("Preview price · Shopify checkout currently ","Precio de prueba · Precio actual en Shopify ")+money(q.target)+'</small>':""):'<div class="final-frame'+(active?"":" is-regular")+'"><strong class="final-num">'+amount(p)+'</strong><span class="final-lbl">'+finalLabel+'</span></div>')+'</div>';
  }
  function login(){
    if(canonical){
      if(ext?.openWelcomeOffer){ext.openWelcomeOffer(identity,clock);return;}
    }
    show('<div class="inner"><small>'+tr("Simulation only","Solo simulación")+'</small><h2 id="panel-title">'+tr("Try the welcome offer","Prueba el descuento")+'</h2><p>'+tr("Test a verified first signup for another 5% during the event. No real address is collected.","Prueba el 5% extra con un primer registro verificado durante el evento. No se recopila ningún correo real.")+'</p>'+
      [["qualifying",tr("Verified first signup","Descuento de miembro verificado")],["pending",tr("Unverified email","Correo sin verificar")],["redeemed",tr("Already redeemed","Ya canjeado")],["signed_out",tr("Sign out of demo","Salir de la prueba")]].filter(([id])=>id!==identity).map(([id,name])=>'<button data-identity="'+id+'" class="profile '+(id==="qualifying"?"cta":"")+'">'+name+'</button>').join("")+'</div>');
  }
  function details(p){
    const opt=choice(p),custom=selectedUnits(p);
    const titles=[tr("Contents","Contenido"),tr("Format","Formato"),tr("Before choosing","Antes de elegir")];
    const ptSpec=opt?.specPt||p.specPt;
    const spec=l==="pt"&&ptSpec?ptSpec.flatMap(text=>[text,text]):opt?.spec||p.spec;
    const contents=custom?quantityLabel(custom.length)+tr(" · individual kits with stands"," · kits individuales con soportes"):
      p===packs?chosenText(p):tr(spec[0],spec[1]);
    const data=[contents,tr(spec[2],spec[3]),p===packs&&opt?.description?opt.description[l]:tr(spec[4],spec[5])];
    return '<section class="spec"><h3>'+tr("Specifications","Especificaciones")+'</h3><dl>'+
      (p!==packs&&(opt||custom)?'<div><dt>'+tr("Selection","Selección")+'</dt><dd>'+chosenText(p)+'</dd></div>':"")+
      titles.map((label,i)=>'<div><dt>'+label+'</dt><dd>'+data[i]+'</dd></div>').join("")+
      '<div><dt>'+tr("Delivery","Envío")+'</dt><dd>'+(retail?tr("Shipping and taxes calculated by Shopify.","Shopify calcula el envío y los impuestos."):tr("Rates and delivery dates pending for this destination.","Costo y fecha de entrega por confirmar para este destino."))+'</dd></div></dl></section>';
  }
  function clonePhoto(file,name){
    const [x,w]=file.endsWith("-yellow.webp")?[158,214]:file.endsWith("-white.webp")?[214,165]:[203,230];
    return '<svg class="finish-photo" viewBox="0 0 800 800" role="img" aria-label="'+name+'"><image width="800" height="800" href="'+file+'"/>'+
      '<rect x="'+x+'" y="663" width="'+w+'" height="63" fill="#101216" rx="4"/><text x="'+(x+w/2)+'" y="702" text-anchor="middle" font-size="19" font-family="Arial,sans-serif" font-weight="700" fill="#fff">XINGDIJIA · 08</text></svg>';
  }
  // Frame the full-body panel of the supplier's multi-view photo. The
  // original image stays intact and the same view is used in the bag.
  const photoTag=(file,name="",eager=false)=>file.includes("/Scbd7678b5ced4f52b2dbe0b2a18f7228s.webp")?
    '<svg class="finish-photo sentinel-view" viewBox="0 0 354 524" role="img" aria-label="'+name+'"><svg width="354" height="524" viewBox="50 169 354 524" overflow="hidden"><image width="800" height="800" href="'+file+'"/></svg></svg>':
    file.includes("/drop-photo-clone-")?clonePhoto(file,name):file.includes("/drop-clone-")?
    '<svg class="finish-photo" viewBox="0 0 655 1040" role="img" aria-label="'+name+'"><svg width="655" height="1040" viewBox="825 106 655 1040" overflow="hidden"><image width="1500" height="1200" href="'+file+'"/></svg></svg>':
    '<img src="'+file+'" decoding="async" fetchpriority="'+(eager&&selected&&name?"high":"auto")+'" loading="'+(eager?"eager":"lazy")+'" alt="'+name+'">';
  const cellPhoto=c=>'<span class="unit-cut">'+photoTag(c.photo,c.label[l],true)+'</span>';
  const stripOfThree=colors=>'<span class="trio-pics line-'+colors.length+'">'+colors.map(cellPhoto).join("")+'</span>';
  const image=(p,eager=false,size=chosen(p))=>{
    if(p.diagram)return p.diagram;
    const custom=selectedUnits(p,size);
    return custom?stripOfThree(custom):photoTag(heroPhoto(p,size),"",eager);
  };
  function photos(p){
    if(p.diagram)return [];
    const custom=selectedUnits(p);
    if(custom)return custom.map(c=>c.photo);
    const c=choice(p);
    if(c?.photos)return c.photos;
    if(p===single&&chosen(p)!=="red"||p.id==="new-clone-8")return [c.photo];
    return [...new Set([heroPhoto(p),...p.photos,c?.photo].filter(Boolean))];
  }
  const swatch=c=>({yellow:"#f3cf24",red:"#ec273b",blue:"#1e69ed",green:"#22c55e",purple:"#8b5cf6",gray:"#797e8a",grey:"#797e8a",dark:"#1e293b",black1:"#2b2e38",split:"linear-gradient(115deg,#101218 50%,#f8fafc 50%)",redblk:"linear-gradient(115deg,#111216 50%,#dc2626 50%)",whtred:"linear-gradient(115deg,#f8fafc 50%,#dc2626 50%)",whtblu:"linear-gradient(115deg,#f8fafc 50%,#2563eb 50%)",duo:"linear-gradient(115deg,#125ace 50%,#ff9139 50%)",black:"#0e0f14",white:"#fcfcff",silver:"#b9c0c9",clear:"linear-gradient(135deg,#f7fafc,#8ca2b1)",mix:"linear-gradient(90deg,#17171e 50%,#fff 50%)"})[c];
  const dot=c=>swatch(c)?'<i aria-hidden="true" style="background:'+swatch(c)+'"></i>':"";
  function formatSwitch(p){
    if(!family(p)||!single)return "";
    const variants=[[built,tr("Assembled","Armada")],[single,tr("Kit + stand","Kit con soporte")]];
    if(canonical&&packs)variants.push([packs,tr("Packs","Packs")]);
    return '<div class="option-label">'+tr("Format","Presentación")+'</div><div class="formats'+(variants.length===3?' multi':'')+'">'+
      variants.map(([v,label])=>
        '<button type="button" data-format="'+v.id+'" aria-pressed="'+(v===p)+'">'+label+'</button>').join("")+'</div>'+
      (p===packs?"":'<p class="selected-desc">'+(p===built?tr("Comes assembled. No stand included.","Viene armada. No incluye soporte."):tr("Assembly required. Includes a stand.","Requiere armado. Incluye soporte."))+'</p>');
  }
  function chooser(p){
    if(!p.choices.length)return "";
    const c=choice(p),custom=selectedUnits(p);
    const active=packCount(p);
    const countButtons=(values,label)=>'<div class="option-label">'+label+'</div><div class="pack-count">'+
       values.map(n=>'<button data-count="'+n+'" aria-label="'+quantityLabel(n)+'" aria-pressed="'+(active===n)+'">'+n+'</button>').join("")+'</div>';
    const buttons=(options,swatches)=>{
      const shown=canonical&&!ext?.isDebug?.()?options.filter(v=>v.limit!==0):options;
      return '<div class="sizes">'+shown.map(v=>'<button data-size="'+v.code+'" aria-pressed="'+(chosen(p)===v.code)+'"'+(v.limit===0&&p.limit>0&&!ext?.isDebug?.()?' disabled':'')+'>'+(swatches?dot(v.code):"")+v.label[l]+(v.limit===0?' · '+tr("Sold out","Agotado"):"")+'</button>').join("")+'</div>';
    };
    const summary=c?.description?'<p class="selected-desc" aria-live="polite">'+c.description[l]+'</p>':"";
    if(p===packs){
      const sets=p.choices.filter(v=>v.count===active);
      return countButtons([2,3,6,9].filter(n=>p.choices.some(o=>o.count===n)),tr("Pack size","Tamaño del pack"))+
        (sets.length>1?'<div class="option-label">'+tr("Choose a set","Elige un set")+'</div>'+buttons(sets,false):
        '<div class="set-name">'+c.label[l]+'</div>')+summary+
        (active!==9&&single?'<button class="alternative" data-configure="'+active+'">'+tr("Pick my own colors","Elegir mis colores")+' ↗</button>':"");
    }
    if(p.sizeChoice)return '<div class="option-label">'+tr("Choose a size","Elige un tamaño","Escolha um tamanho")+'</div>'+
      '<div class="sizes figure-sizes">'+visibleChoices(p).map(v=>'<button type="button" data-size="'+v.code+'" aria-pressed="'+(chosen(p)===v.code)+'"'+
        (!lineLimit(p,v.code)?' disabled':"")+'><span>'+v.label[l]+'</span><b>'+money(quoteItem(p,v.code).finalPrice)+'</b></button>').join("")+'</div>';
    if(p.formatChoice)return '<div class="option-label">'+tr("Choose a format","Elige una presentación")+'</div>'+buttons(p.choices,false);
    const color='<div class="option-label">'+tr("Color","Color")+'</div>';
    if(p!==single)return color+buttons(p.choices,true)+summary;
    const mode=countButtons([1,2,3,6],tr("How many figures?","¿Cuántas figuras?"));
    if(!custom)return mode+color+buttons(palette,true)+
      (p.choices.some(v=>v.code==="rig")?'<div class="sizes arm-choice"><button data-size="rig" aria-pressed="'+(chosen(p)==="rig")+'">'+dot('black')+tr("Black with posing arm","Negra con brazo articulado")+'</button></div>':"")+summary;
    const slots=custom.map((v,i)=>'<button data-slot="'+i+'" aria-label="'+tr("Figure ","Figura ")+(i+1)+' · '+v.label[l]+'" aria-pressed="'+(i===slot)+'"><b>'+(i+1)+'</b><span>'+v.label[l]+'</span></button>').join("");
    const colors=palette.map(v=>'<button data-pick="'+v.code+'" title="'+v.label[l]+'" aria-label="'+v.label[l]+'" aria-pressed="'+(v.code===picks[slot])+'">'+dot(v.code)+'</button>').join("");
    return mode+(retail?'<p class="hint">'+tr("Each kit is priced separately. Choose a preset pack for a lower total.","Cada kit se cobra por separado. Elige un pack prediseñado para pagar menos.")+'</p>':"")+'<div class="slot-row line-'+active+'">'+slots+'</div><div class="choose-now" aria-live="polite">'+tr("Figure ","Figura ")+(slot+1)+' · '+custom[slot].label[l]+'</div><div class="palette">'+colors+'</div><p class="hint">'+tr("Tap a figure, then a color. Repeats are OK.","Toca una figura y luego un color. Puedes repetir.")+'</p>'+
      (packs?'<button class="alternative" data-sets="'+active+'">'+tr("See preset packs","Ver packs prediseñados")+' ↗</button>':"");
  }
  const wish=target=>{const p=family(target)?baseAnchor:target;return '<button class="wish" data-wish="'+p.id+'" aria-pressed="'+saved.has(p.id)+'" aria-label="'+(saved.has(p.id)?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+p.title[l]+'">'+icon(heart,saved.has(p.id))+'</button>'};
  const ext=extend?.({$,tr,panel,dialog,currency:()=>m,lang:()=>l,markets,setPreferences:(nextLang,nextCurrency)=>{if(["en","es","pt"].includes(nextLang))l=nextLang;if(markets.includes(nextCurrency))m=nextCurrency;try{localStorage.setItem("m13-preview-preferences",JSON.stringify({lang:l,currency:m}));}catch{}resetLink(location.hash.slice(1));render();},setup,byId,items,show,render,detailById:id=>{const p=byId.get(id);if(p)detail(p);},refreshDetail:()=>selected&&detail(selected,false),getClock:()=>clock,setClock:v=>{if(Object.hasOwn(clockOrigins,v)){clock=v;startTime=Date.now();render();if(selected)detail(selected,false);}},getIdentity:()=>identity,setIdentity:v=>{if(["signed_out","qualifying","pending","redeemed"].includes(v)){identity=v;render();if(selected)detail(selected,false);}},quoteItem,promoRegular:(t)=>promoRegular(t,precision[m]),money,lineLimit});
  function bag(){
    let total=0,count=0;
    for(const [id,q] of cart){const [slug,size]=id.split("~");if(!lineLimit(byId.get(slug),size))continue;count+=q;total+=q*Math.round(100*quoteItem(byId.get(slug),size).finalPrice)}
    if(extend)try{sessionStorage.setItem(storageKey,JSON.stringify({lines:[...cart],clock,identity}))}catch{}
    $("#bag").innerHTML=icon("M4 8H20L21 21H3ZM8 9V7a4 4 0 0 1 8 0v2")+' '+count;
    $("#bag").ariaLabel=tr("Your bag","Tu bolsa")+" ("+count+")";
    if(canonical)renderSideCart();
    return total;
  }
  // A storefront edition has a real, individual Shopify line. It uses the
  // ordinary dialog and bag, never the concept or set builders.
  function renderEdition(p,i,code=chosen(p)){
    const size=choice(p,code);
    if(!p.legendEdition||!lineLimit(p,code)||p.sizeChoice&&!size)return "";
    const q=quoteItem(p,code),price=money(q.finalPrice);
    const old=q.regular>q.finalPrice?'<s>'+money(q.regular)+'</s>':"";
    const name=p.title[l],label=p.sizeChoice?tr("Choose size","Elegir tamaño","Escolher tamanho"):tr("View details","Ver detalles","Ver detalhes");
    const open=' data-detail="'+p.id+'"'+(size?' data-figure-size="'+size.code+'"':"");
    const spoken=[name,size?.label[l],price].filter(Boolean).join(" · ");
    return '<article id="'+p.id+'" data-preview-legend><button type="button" class="card"'+open+' aria-label="'+spoken+'">'+
      '<span class="picture">'+image(p,i<4,code)+'</span><span class="desc"><strong>'+name+'</strong><span class="lp-unit">'+old+price+'</span></span></button>'+wish(p)+
      '<div class="tile">'+(p.sizeChoice||p.supplierNotice?
        '<button type="button" class="cta wide"'+open+' aria-label="'+label+' · '+spoken+'">'+label+'</button>':
        '<button type="button" class="cta wide" data-add="'+key(p,code)+'" aria-label="'+tr("Add to bag","Agregar a la bolsa","Adicionar à sacola")+' · '+spoken+'">'+tr("+ Add to bag","+ Agregar","+ Adicionar")+'</button>')+'</div></article>';
  }
  function supplierNotice(p){
    if(!p.supplierNotice)return "";
    return '<p class="figure-notice">'+tr(
      "⚠ WARNING: This product can expose you to chemicals including phthalates (DEHP), which is known to the State of California to cause cancer and birth defects or other reproductive harm.",
      "⚠ ADVERTENCIA: Este producto puede exponerle a sustancias químicas, incluidos ftalatos (DEHP), que el estado de California reconoce como causantes de cáncer y defectos de nacimiento u otros daños reproductivos.",
      "⚠ AVISO: Este produto pode expor você a substâncias químicas, incluindo ftalatos (DEHP), que o estado da Califórnia reconhece como causadores de câncer e defeitos congênitos ou outros danos reprodutivos.")+
      ' <a href="https://www.P65Warnings.ca.gov/" target="_blank" rel="noreferrer">www.P65Warnings.ca.gov</a></p>';
  }
  function list(){
    const extraTabs=ext?.extraTabs?.()||{};
    if(!Object.hasOwn(extraTabs,filter)&&!["all","anime","figures","packs","gear","saved"].includes(filter))filter="all";
    const buyablePool=canonical?items.filter(p=>lineLimit(p)>0):items;
    const hasPacks=canonical?(buyablePool.some(p=>p.type==="packs")||(!!built&&!!packs&&lineLimit(packs)>0)):true;
    const hasGear=canonical?buyablePool.some(p=>p.type==="gear"):true;
    const hasAnime=canonical?buyablePool.some(p=>p.type==="anime"):true;
    const tabs=canonical?
      {all:tr("All","Todo"),figures:tr("Figures","Figuras"),...(hasPacks?{packs:tr("Bundles","Packs")}:{}),...(hasAnime?{anime:tr("Anime","Anime")}:{}),...(hasGear?{gear:tr("Accessories","Accesorios")}:{}),...extraTabs,saved:tr("Saved","Guardados")}:
      {all:tr("All","Todo"),...(ext?{anime:tr("Anime + comics","Anime y cómics")}:{}),...extraTabs,figures:tr("Figures","Figuras"),packs:"Packs",gear:tr("Gear","Accesorios"),saved:tr("Saved","Guardados")};
    if(!Object.hasOwn(tabs,filter))filter="all";
    if(canonical&&filter==="debug_hidden"&&ext?.renderDebugCatalog){
      const view=ext.renderDebugCatalog();
      $("#filters").innerHTML=Object.entries(tabs).map(([id,t])=>'<button data-filter="'+id+'" aria-pressed="'+(id===filter)+'">'+(id==="saved"?icon(heart,saved.size>0)+'<span class="saved-label">'+t+'</span> '+saved.size:t)+'</button>').join("");
      $("#heading").innerHTML='<h2>'+tabs[filter]+' <sup>'+view.count+'</sup></h2><small>'+m+'</small>';
      $("#grid").dataset.anime="false";
      $("#grid").innerHTML=view.html;
      bag();
      return;
    }
    const subset=items.filter(p=>{
      if(filter==="saved")return saved.has(p.id);
      if(filter==="drafts"||filter==="factory")return p.group===filter;
      if(p.group==="drafts"||p.conceptOnly||p.separateTab)return false;
      if(canonical&&!lineLimit(p))return false;
      return filter==="all"||p.type===filter||canonical&&p===built&&packs&&filter==="packs";
    }).map(activeProduct).sort((a,b)=>Number(!lineLimit(a))-Number(!lineLimit(b)));
    $("#filters").innerHTML=Object.entries(tabs).map(([id,t])=>'<button data-filter="'+id+'" aria-pressed="'+(id===filter)+'">'+(id==="saved"?icon(heart,saved.size>0)+'<span class="saved-label">'+t+'</span> '+saved.size:t)+'</button>').join("");
    $("#heading").innerHTML=canonical?
      '<h2>'+(filter==="all"?tr("Shop the Collection","Explora la colección"):tabs[filter])+' <sup>'+subset.length+'</sup></h2><small>'+m+'</small>':
      (filter==="anime"||Object.hasOwn(extraTabs,filter))?'<h2>'+tabs[filter]+' <sup>'+subset.length+'</sup></h2><small>'+tr("Preview","Vista previa")+' · '+m+'</small>':'<h2>'+tr("New arrivals","Novedades")+' <sup>'+subset.length+'</sup></h2><small>'+(retail?region(m):tr("Preview prices","Precios estimados"))+' · '+m+'</small>';
    if(ext){
      $("#mode").hidden=retail||filter==="anime"&&!setup.capsule;
      $("#grid").dataset.anime=String(!canonical&&filter==="anime");
    }
    const renderTile=(p,i)=>{
      if(p.legendEdition&&lineLimit(p))return renderEdition(p,i);
      const visOpts=visibleChoices(p);
      const quickAdd=ext&&lineLimit(p)?(canonical?'<button class="cta wide" data-add="'+key(p)+'"><span>'+tr("+ Add to bag","+ Agregar a la bolsa")+'</span></button>':
        '<div class="tile-actions"><button class="cta" data-add="'+key(p)+'">'+tr("+ Add to bag","+ Agregar")+'</button><button class="sub-add" data-detail="'+p.id+'">'+tr("Details","Detalles")+' ↗</button></div>'):
        '<button class="cta wide" data-detail="'+p.id+'">'+(p.unresolved?tr("View status","Ver estado"):tr("See details","Ver detalles"))+' <span>↗</span></button>';
      return '<article id="'+p.id+'"><button class="card" data-detail="'+p.id+'"><span class="picture'+(p.diagram?' diagram-stage':'')+'">'+image(p,i<4)+'</span><span class="desc"><small>'+p.tag[l]+'</small><strong>'+p.title[l]+'</strong><span>'+(p===single&&retail||p===built?chosenText(p):p===single?quantityLabel(packCount(p))+" · "+tr("6 colors to mix","6 colores a elegir"):p===packs||p.formatChoice?chosenText(p):visOpts.length>1?chosenText(p)+' · '+visOpts.length+tr(" options"," opciones"):visOpts.length===1?chosenText(p):tr(p.spec[0],p.spec[1]))+'</span>'+(p.formatChoice&&filter==="anime"&&!canonical?'<span class="cap-copy">'+(choice(p)?.subtitle||p.subtitle)[l]+'</span>':"")+'</span></button>'+wish(p)+
      '<div class="tile">'+offerBox(p)+(ext?.cartStatus?.(p,chosen(p))||"")+(ext?.costTag?.(p,chosen(p))||"")+quickAdd+'</div></article>';
    };
    $("#grid").innerHTML=subset.map(renderTile).join("") || '<p class="empty">'+tr("Tap the heart on a figure to save it here for this visit.","Toca el corazón de una figura para guardarla aquí durante tu visita.")+'</p>';
    // Keep a single copy of each arrival. Search in the Legends-only view
    // can reuse the same tile, item key and price without another shelf.
    const arrivals=items.filter(p=>p.arrivalSearch&&lineLimit(p));
    for(const item of arrivals)if(!item.legendEdition)document.getElementById(item.id)?.setAttribute("data-preview-figure","");
    if(filter==="anime"&&canonical){
      const kit=byId.get("new-prototype-1006");
      const searchable=kit&&lineLimit(kit)?[kit,...arrivals]:arrivals;
      if(searchable.length){
        const template=document.createElement("template");
        template.dataset.kitSearch="";
        template.innerHTML=searchable.map(p=>renderTile(activeProduct(p),6)).join("");
        $("#grid").append(template);
      }
    }
    bag();
  }
  function render(){
    controls();document.documentElement.lang=l==="pt"?"pt-BR":l;mountTheme();
    if(ext){$("#extras").innerHTML=ext.onShelf();ext.mountHeader?.($(".tools"),$("#top-nav"));ext.renderBrand?.($("#brand-sections"))}
    document.documentElement.dataset.market=m;
    $("#market").value=m;$("#market").ariaLabel=tr("Currency","Moneda");
    $("#market").title=m;
    $("#language").textContent=tr("ES","EN","PT");$("#language").ariaLabel=tr("Español","English","Idioma");$("#close").ariaLabel=tr("Close","Cerrar");
    if(canonical){
      document.title="MISIÓN13 · "+tr("Official Store","Tienda Oficial");
      const heroImg=$(".hero img");if(setup.heroImage&&heroImg&&!heroImg.dataset.c){heroImg.src=setup.heroImage;heroImg.dataset.c="1"}
      $("#intro").innerHTML='<small><i></i>'+tr("MISIÓN13 OFFICIAL STORE","TIENDA OFICIAL MISIÓN13")+'</small><h1>'+tr("FROM THE SCREEN<br><em>TO YOUR SHELF</em>","DE LA PANTALLA<br><em>A TU REPISA</em>")+'<b>.</b></h1><p class="hero-lead">'+tr("Articulated collector figures from the @mision13 stop-motion universe — built to pose, animate, and display.","Figuras articuladas de colección del universo stop-motion @mision13 — hechas para posar, animar y exhibir.")+'</p><div class="hero-ctas"><a class="cta" href="#new">'+tr("Shop collection","Ver tienda")+' &nbsp;↓</a><a class="cta ghost" href="#videos">'+tr("Watch episodes","Ver episodios")+'</a></div>';
    }else{
      $("#intro").innerHTML='<small>DROP 01 &nbsp; / &nbsp; '+tr("PREVIEW","VISTA PREVIA")+'</small><h1>'+tr("Build your<br>crew","Arma tu<br>equipo")+'<b>.</b></h1><a class="cta" href="#new">'+tr("Explore the drop","Ver colección")+' &nbsp;↓</a>';
    }
    $("#note").textContent=tr("Photos and product illustrations come from the original listings. Check the selected option for what’s included. Prices and delivery are under review. Orders are closed.","Fotos e ilustraciones de las publicaciones originales. Revisa la opción elegida para ver qué incluye. Precios y envíos por confirmar. Pedidos cerrados.");
    if(ext)$("#note").textContent=testNote();
    const modelAuthor=document.querySelector('footer a[href="https://www.lucky13toys.com/13-series"]');
    if(modelAuthor)modelAuthor.textContent=tr("Dummy 13 by soozafone","Dummy 13 de soozafone");
    $("#credit").textContent=tr("Design credit for the articulated model.","Crédito del diseño de la figura articulada.");
    list();
    ext?.renderAccountPage?.();
  }
  function resetLink(hash="",open=false){
    const u=new URL(location.href);u.hash=hash;u.searchParams.set("lang",l);u.searchParams.set("currency",m);
    const push=open&&!dialog.open&&!fromHistory;
    const where=u.pathname+u.search+u.hash;
    if(push){restoreY=window.scrollY;history.pushState({dropPanel:true},"",where)}
    else history.replaceState(open?history.state:null,"",where);
  }
  function show(html){
    panel.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function detail(p,reset=true){
    if(reset){activeImage=0;slot=0;setStage("product");shopEvent("shop_product",p.id)}
    selected=p;
    if(family(p)){
      const next=p===single?null:p;
      if(baseActive!==next){baseActive=next;list()}
    }
    const custom=selectedUnits(p);
    if(custom){custom.forEach((v,i)=>{picks[i]=v.code});slot=Math.min(slot,custom.length-1)}
    const option=choice(p);
    if(p===packs&&option.count===3)lastThree=option.code;
    if(p===single&&!custom&&option.code!=="rig")lastSingle=option.code;
    const selection=chosen(p),link=p.id+(selection?"/"+selection:"");
    const addLabel=tr("Add to bag","Agregar a la bolsa");
    resetLink(link,true);
    const pictures=photos(p);
    if(activeImage>=pictures.length)activeImage=0;
    const showsGroup=(p.formatChoice&&option?.count===1)||(p===packs&&(option.code==="surprise"||option.code==="6"||!option.photos&&activeImage>0))||
      (p.id==="new-hoodie"&&activeImage>0)||(p===single&&chosen(p)==="rig"&&activeImage>0)||(p.id==="new-mech-stand"&&activeImage>0);
    const caption=p.diagram?tr("Reference diagram","Diagrama de referencia"):p.formatChoice&&option?.count===1?tr("1 of 4 · random","1 de 4 · al azar"):showsGroup?tr("For reference","Referencia"):tr("Product photo","Foto del producto");
    const g=custom||p.diagram?"":'<div class="strip">'+(pictures.length>1?pictures.map((file,i)=>'<button aria-label="'+tr("View ","Vista ")+(i+1)+'" data-slide="'+i+'" aria-pressed="'+(i===activeImage)+'">'+photoTag(file,"",true)+'</button>').join(""):"")+'<span>'+caption+'</span></div>';
    const stage=p.diagram?'<div class="picture diagram-stage">'+p.diagram+'</div>':custom?'<div class="trio-stage line-'+custom.length+'">'+custom.map((c,i)=>'<button class="pose" data-slot="'+i+'" aria-pressed="'+(i===slot)+'" aria-label="'+tr("Select figure ","Elegir figura ")+(i+1)+'">'+cellPhoto(c)+'<b>'+(i+1)+'</b></button>').join("")+'<button class="zoom-pick expand" data-full aria-label="'+tr("Enlarge image","Ampliar imagen")+'">⤢</button></div>':
      '<button type="button" class="picture" data-full id="enlarge" aria-label="'+tr("Enlarge image","Ampliar imagen")+'">'+photoTag(pictures[activeImage],p.title[l],true)+'<span class="expand" aria-hidden="true">⤢</span></button>';
    const optionHint=canonical&&lineLimit(p)?memberHint(quoteItem(p)):"";
    const actionBtn=!lineLimit(p)?'<button class="cta" disabled>'+unavailableLabel(p)+'</button>':
      '<button class="cta" data-add="'+key(p)+'" aria-label="'+addLabel+(optionHint?' · '+amount(p)+' · '+tr("Member","Miembro","Membro")+' '+money(quoteItem(p).memberPrice):"")+'"><span>'+addLabel+'</span><strong>'+amount(p)+optionHint+'</strong></button>';
    show('<div class="gallery">'+stage+g+'</div>'+
      '<div class="inner product"><small>'+(canonical?'MISIÓN13':'DROP 01')+' / '+p.tag[l]+'</small><h2 id="panel-title">'+p.title[l]+'</h2>'+
      (canonical&&(p===built||p===single)?'<p class="intro-copy edition-note">'+tr(
        "We use higher-quality materials and a refined manufacturing process for this edition.",
        "En esta edición usamos materiales de mayor calidad y mejoramos el proceso de fabricación.",
        "Nesta edição, usamos materiais de melhor qualidade e aprimoramos o processo de fabricação.")+'</p>':'')+
      formatSwitch(p)+(custom||built&&(p===built||p===single)&&!option?.subtitle?'':'<p class="intro-copy">'+(option?.subtitle||p.subtitle)[l]+'</p>')+
      chooser(p)+
      supplierNotice(p)+offerBox(p)+details(p)+((option?.note||p.note)?.[l]||"")+(ext?.records(p,selection)||"")+'<p class="fine">'+(ext?testNote():tr("Preview only. Prices, images and specifications are provisional. No orders or payments.","Vista previa. Precios, imágenes y detalles provisionales. Sin pedidos ni pagos."))+'</p>'+
      '<div class="actions">'+actionBtn+wish(p)+'</div>'+'</div>');
    if(canonical&&!setup.publicStore){ext?.mountPackLadder?.(p,panel.querySelector(".inner.product"));ext?.mountReviews?.(p,panel.querySelector(".inner.product"));}
  }
  const storageKey="m13-drop-bag-v3";
  if(extend){
    try{
      const state=JSON.parse(sessionStorage.getItem(storageKey));
      if(state&&Array.isArray(state.lines)){
        for(const entry of state.lines){
          if(!Array.isArray(entry)||typeof entry[0]!=="string")continue;
          const [oldKey,q]=entry,parts=oldKey.split("~");
          if(parts.length>2)continue;
          const [legacy,size]=canonicalDrop(parts[0],parts[1]);
          const slug=normalizeId(legacy),p=byId.get(slug),k=slug+(size?"~"+size:"");
          if(!p||!Number.isInteger(q)||q<1||q>9)continue;
          if(p.choices.length?(!size||!choice(p,size)&&!trio(p,size)):!!size)continue;
          if(key(p,size)===k)cart.set(k,Math.min(q+(cart.get(k)||0),lineLimit(p,size)||9));
        }
        if(!canonical&&Object.hasOwn(clockOrigins,state.clock))clock=state.clock;
        if(!canonical&&["signed_out","qualifying","pending","redeemed"].includes(state.identity))identity=state.identity;
      }
    }catch{}
  }
  function summary(){
    const [fee,threshold,dec]=setup.rates[m],scale=10**dec;
    let subtotal=0,regularSub=0,targetSub=0,emailOff=0;
    const eventOff=new Map();
    const lines=[],held=[];
    for(const [id,q] of cart){
      const [slug,size]=id.split("~"),p=byId.get(slug);
      if(!lineLimit(p,size)){held.push([id,q]);continue}
      const qr=quoteItem(p,size);
      subtotal+=q*Math.round(qr.finalPrice*scale);
      regularSub+=q*Math.round(qr.regular*scale);
      targetSub+=q*Math.round((qr.target??qr.finalPrice)*scale);
      if(qr.emailApplied)emailOff+=q*Math.round(qr.emailOff*scale);
      for(const r of qr.rows||[])eventOff.set(r.ev.id,(eventOff.get(r.ev.id)||0)+q*Math.round(r.off*scale));
      lines.push([id,q]);
    }
    const activeEv=canonical&&promoMode()?pricingEvents():[];
    if(canonical&&promoMode()&&(activeEv.length||repeatMember)&&lines.length){
      eventOff.clear();
      let savedOrder=0;
      for(const ev of activeEv){
        const d=setup.shopifyPromoSynced?Math.floor(regularSub*ev.pct/100):Math.round(regularSub*ev.pct/100);
        eventOff.set(ev.id,d);
        savedOrder+=d;
      }
      emailOff=pricingIdentity()==="qualifying"?(setup.shopifyPromoSynced?Math.floor(regularSub*promoData.emailSignupPct/100):Math.round(regularSub*promoData.emailSignupPct/100)):0;
      savedOrder+=emailOff;
      subtotal=regularSub-savedOrder;
    }
    // Add back only the member allocation, once per order in minor units. Seasonal
    // discounts continue to reduce the qualifying amount. Held items never enter it.
    const shippingBasis=subtotal+(repeatMember?emailOff:0);
    const shipping=!lines.length||shippingBasis>=Math.round(threshold*scale)?0:Math.round(fee*scale);
    const total=subtotal+shipping;
    const row=(name,amount,cls="")=>'<div class="row bill '+cls+'"><span>'+name+'</span><strong>'+amount+'</strong></div>';
    const plannedOnly=canonical&&setup.publicStore&&!setup.shopifyPromoSynced&&lines.length&&events.some(e=>Date.now()<Date.parse(e.endUtc));
    const plannedRegular=plannedOnly?lines.reduce((v,[id,q])=>{const [slug,size]=id.split("~");return v+q*Math.round(guestCampaignRegular(quoteItem(byId.get(slug),size).target,dec)*scale)},0):0;
    const plannedEvents=plannedOnly?events.filter(e=>Date.now()<Date.parse(e.endUtc)):[];
    const plannedMember=plannedOnly&&ext?.isMember?.();
    const plannedSeason=plannedEvents.reduce((v,e)=>v+Math.round(plannedRegular*e.pct/100),0);
    const plannedMemberOff=plannedMember?Math.round(plannedRegular*5/100):0;
    const plannedSubtotal=plannedRegular-plannedSeason-plannedMemberOff;
    const memberCurrent=plannedOnly&&plannedMember?Math.round(targetSub*5/100):0;
    const plannedRows=plannedOnly?'<section class="parity-note"><strong>'+tr("Planned offers","Ofertas previstas")+'</strong>'+
       row(tr("Regular subtotal","Subtotal regular"),money(plannedRegular/scale))+
       plannedEvents.map(e=>row(e.name[l]+" (-"+e.pct+"%)","-"+money(Math.round(plannedRegular*e.pct/100)/scale),"positive")).join("")+
       (plannedMember?row(tr("Member discount (-5%)","Descuento de miembro (-5%)"),"-"+money(plannedMemberOff/scale),"positive"):"")+
       row(tr("Total discount","Descuento total"),"-"+(plannedEvents.reduce((a,e)=>a+e.pct,0)+(plannedMember?5:0))+"%","positive")+
       row(tr("Planned subtotal","Subtotal previsto"),money(plannedSubtotal/scale))+
       '<small>'+tr("Not yet applied at checkout. Current payable subtotal below.","Aún no se aplica al pagar. Subtotal actual a continuación.")+'</small></section>':"";
    const hasPromo=canonical&&regularSub>subtotal;
    const discRows=hasPromo?
      row(tr("Regular subtotal","Subtotal regular"),money(regularSub/scale))+
      events.filter(e=>eventOff.get(e.id)).map(e=>row(e.name[l]+" (−"+e.pct+"%)","−"+money(eventOff.get(e.id)/scale),"positive")).join("")+
      (emailOff?row(tr("Member discount (−5%)","Descuento de miembro (−5%)"),"−"+money(emailOff/scale),"positive"):""):"";
    const lineSum=lines.reduce((v,[id,q])=>{const [slug,size]=id.split("~");return v+q*Math.round(quoteItem(byId.get(slug),size).finalPrice*scale)},0);
    const roundingNote=canonical&&lineSum!==subtotal?'<p class="cart-fine">'+tr("Line prices are estimates; offers are rounded on the order subtotal.","Los precios individuales son estimados; los descuentos se redondean sobre el subtotal.")+'</p>':"";
    const totals='<div class="totals">'+roundingNote+plannedRows+discRows+(hasPromo?row(tr("Total discount","Descuento total"),"-"+(activeEv.reduce((v,e)=>v+e.pct,0)+(emailOff?5:0))+"%","positive"):"")+row(tr("Subtotal","Subtotal"),money(subtotal/scale))+(memberCurrent?row(tr("Member discount now (-5%)","Descuento actual de miembro (-5%)"),"-"+money(memberCurrent/scale),"positive")+row(tr("Member subtotal","Subtotal de miembro"),money((subtotal-memberCurrent)/scale),"positive")+'<p class="cart-fine">'+tr("Shopify confirms membership and final shipping at checkout.","Shopify confirma la membresía y el envío final al pagar.")+'</p>':"")+
      row(tr("Estimated shipping","Envío estimado"),shipping?money(fee):tr("Free","Gratis"),"shipping-bill")+
      row((repeatMember&&lines.length&&!emailOff?tr("Guest total","Total sin membresía","Total sem desconto de membro"):tr("Estimated total","Total estimado"))+" · "+m,money(total/scale),"grand")+'</div>';
    return {held,totals,targetSub,shippingBasis,payload:{lines,currency:m,subtotal,regularSub,targetSub,shipping,total}};
  }
  const testNote=()=>retail?tr("Shopify confirms shipping, taxes and availability before payment.","Shopify confirma el envío, los impuestos y la disponibilidad antes del pago."):tr("Preview only. Ordering is closed.","Solo vista previa. Pedidos cerrados.");
  function bagRow([id,q],held=false){
    const [slug,size]=id.split("~"),p=byId.get(slug),limit=lineLimit(p,size);
    const cap=!held&&limit<9?'<div class="line-limit">'+tr("Limit of "+limit+" per order","Máximo "+limit+" por pedido","Limite de "+limit+" por pedido")+'</div>':"";
    const edit=held?'<button class="remove-line" data-remove="'+id+'">'+tr("Remove","Quitar")+'</button>':
      '<div class="qty"><button data-less="'+id+'" aria-label="'+tr("Remove one ","Quitar una unidad de ")+p.title[l]+'">−</button>'+q+
      '<button data-add="'+id+'" aria-label="'+tr("Add one ","Agregar una unidad de ")+p.title[l]+'" '+(q>=limit?"disabled":"")+'>+</button></div>';
    return '<div class="item'+(held?' held':'')+'"><div class="thumb">'+image(p,true,size)+'</div><div><strong>'+p.title[l]+'</strong><div class="variant">'+
      chosenText(p,size)+'</div>'+edit+cap+'</div><b>'+(held?unavailableLabel(p):money(q*quoteItem(p,size).finalPrice))+'</b></div>';
  }
  function heldNotice(bill){
    if(!bill?.held?.length)return "";
    return '<section class="held-items" role="status"><strong>'+tr("Unavailable for this destination","No disponibles para este destino")+'</strong><p>'+tr("These items are retained in your cart but excluded from checkout. Change destination or remove them.","Estos artículos siguen en tu carrito, pero no se incluyen en el pago. Cambia el destino o quítalos.")+'</p>'+bill.held.map(line=>bagRow(line,true)).join("")+'</section>';
  }
  function renderSideCart(){
    const side=$("#sticky-cart"),mobile=$("#mobile-cart");
    if(!side||!mobile||!ext?.shopLink)return;
    const bill=summary(),{lines,total,shipping}=bill.payload;
    const [fee,threshold,dec]=setup.rates[m],scale=10**dec;
    const count=lines.reduce((n,[,q])=>n+q,0);
    const remaining=Math.max(0,Math.round(threshold*scale)-bill.shippingBasis);
    const progress=lines.length?Math.min(100,bill.shippingBasis/Math.round(threshold*scale)*100):0;
    const shippingText=lines.length&&!remaining?tr("Your order qualifies for free shipping","Tu pedido tiene envío gratis"):
      lines.length?tr("Add "+money(remaining/scale)+" for free shipping","Agrega "+money(remaining/scale)+" para envío gratis","Faltam "+money(remaining/scale)+" para o frete grátis"):tr("Free shipping from "+money(threshold),"Envío gratis desde "+money(threshold),"Frete grátis a partir de "+money(threshold));
    const status='<div class="cart-shipping'+(!remaining&&count?' qualified':'')+'"><strong>'+shippingText+'</strong>'+(count?'<div class="cart-shipping-fee"><span>'+tr("Estimated shipping","Envío estimado")+'</span><b>'+(shipping?money(shipping/scale):tr("Free","Gratis"))+'</b></div>':"")+'<progress class="cart-progress" max="100" value="'+progress+'"></progress></div>';
    const parity=promoMode()&&!setup.shopifyPromoSynced?'<p class="cart-fine">'+tr("Preview totals only. Shopify checkout currently charges "+money(bill.payload.targetSub/scale)+" before shipping and tax.","Totales de prueba. Shopify cobra actualmente "+money(bill.payload.targetSub/scale)+" antes de envío e impuestos.")+'</p>':"";
    side.innerHTML='<div class="cart-head"><strong>'+tr("Your cart","Tu carrito")+' ('+count+')</strong><button data-open-bag>'+tr("View","Ver")+'</button></div>'+
      status+((count||bill.held.length)?'<div class="side-lines">'+lines.map(line=>bagRow(line)).join("")+heldNotice(bill)+'</div>': '<p class="side-empty">'+tr("Your cart is empty.","Tu carrito está vacío.")+'</p>')+
      (count?'<div class="side-bottom checkout">'+bill.totals+'<p class="cart-fine">'+tr("Final currency, shipping, taxes and membership confirmed at checkout","Moneda, envío, impuestos y membresía confirmados al pagar")+'</p>'+parity+ext.shopLink(bill)+'</div>':"");
    // A bundle's list subtotal can exceed its taxable, discountable base.
    const memberBase=bill.legends?.gross??bill.gross??bill.payload.regularSub;
    const possibleOff=repeatMember&&count&&bill.payload.subtotal===bill.shippingBasis&&pricingIdentity()==="signed_out"?
      Math.floor(memberBase*promoData.emailSignupPct/100):0;
    const mobileMember=possibleOff>0&&possibleOff<total?'<small>'+tr("Member","Miembro","Membro")+' '+money((total-possibleOff)/scale)+'</small>':"";
    mobile.innerHTML='<button data-open-bag class="mobile-cart-btn"><span><strong>'+tr("Cart","Carrito")+' ('+count+')</strong><small>'+(bill.held.length?tr(bill.held.length+" unavailable · View cart",bill.held.length+" no disponibles · Ver carrito",bill.held.length+" indisponíveis · Ver sacola"):shippingText)+'</small></span><b>'+(count?money(total/scale)+mobileMember:tr("View cart","Ver carrito"))+'</b></button>';
  }
  function review(){
    selected=null;resetLink("bag",true);
    const total=bag(),bill=retail?summary():null;
    const lines=bill?bill.payload.lines:[...cart];
    const destination=!retail||canonical?"":'<label class="destination" for="bag-market">'+tr("Ship to","Enviar a")+
      '<select id="bag-market">'+markets.map(code=>'<option value="'+code+'" '+(m===code?'selected':'')+'>'+region(code)+' · '+code+'</option>').join("")+'</select></label>';
    const parityNotice=canonical&&promoMode()&&bill&&lines.length&&!setup.shopifyPromoSynced?
      '<div class="parity-note"><strong>'+tr("Preview pricing — Live checkout subtotal: ","Vista previa de campaña — Subtotal actual en tienda: ")+money(bill.payload.targetSub/(10**setup.rates[m][2]))+'</strong><p>'+tr("These preview totals are not yet applied at Shopify checkout. Real shipping and tax are confirmed there.","Estos totales de prueba aún no se aplican al pagar en Shopify. El envío real y los impuestos se confirman allí.")+'</p></div>':"";
    const pay=bill&&lines.length?bill.totals+parityNotice+ext.shopLink(bill)+
      '<p class="fine address-note">'+(canonical?tr("Final currency, shipping and taxes are confirmed by your shipping address at Shopify checkout.","La moneda final, el envío y los impuestos se confirman según tu dirección de envío en Shopify."):tr("Shipping to "+region(m)+"? Pay in "+m+". If Shop Pay uses a different address, update it at checkout to see the right currency.","¿Envío a "+region(m)+"? Paga en "+m+". Si Shop Pay usa otra dirección, cámbiala al pagar para ver la moneda correcta."))+'</p>':
      lines.length?'<p class="row"><span>'+tr("Est. subtotal","Subtotal estimado")+'</span><strong>'+money(total/100)+'</strong></p>':
      !cart.size?'<p>'+tr("Your bag is empty.","Tu bolsa está vacía.")+'</p>':"";
    const held=heldNotice(bill);
    show('<div class="inner checkout"><small>'+(canonical?'MISIÓN13':'DROP 01 / MISIÓN13')+'</small><h2 id="panel-title">'+tr("Your bag","Tu bolsa")+'</h2>'+
      destination+lines.map(line=>bagRow(line)).join("")+held+pay+
      '<button class="'+(lines.length?"continue":"cta")+'" data-back>'+tr("Continue shopping","Seguir comprando")+'</button>'+
      (bill&&lines.length?(ext.bagDebug?.(bill)||ext.bagCost(bill)):"")+'</div>');
    if(bill)panel.dataset.total=String(bill.payload.total);
  }
  let historyClose=false,fromHistory=false,opener=null,restoreY=null;
  function locationChanged(){
    const [legacy,size]=canonicalDrop(...location.hash.slice(1).split("/"));
    const id=normalizeId(legacy),p=byId.get(id);
    const u=new URL(location.href);
    if(u.searchParams.get("currency")!==m||u.searchParams.get("lang")!==l){
      u.searchParams.set("currency",m);u.searchParams.set("lang",l);history.replaceState(history.state,"",u.pathname+u.search+u.hash);
    }
    fromHistory=true;
    try{
      if(ext?.renderAccountPage?.())return;
      if(ext&&(id==="checkout"||id==="samples")){review();return}
      if(p){
        if(size&&(choice(p,size)||trio(p,size)))sizes.set(id,size);
        if(size==="pick"&&p===single&&palette.length)sizes.set(id,"pick."+picks.slice(0,3).join("."));
        if(size)list();
        detail(p);
      }else if(id==="bag")review();
      else{
        if($("#viewer").open)$("#viewer").close();
        if(dialog.open){historyClose=true;dialog.close()}
        if(restoreY!==null){
          const y=restoreY;restoreY=null;
          requestAnimationFrame(()=>window.scrollTo(0,y));
        }else if(ext&&["anime","factory","drafts"].includes(id)){filter=id;list();$("#new").scrollIntoView()}
        else if(id==="pack-builder"){filter="packs";list();$("#new").scrollIntoView()}
        else if(id==="shop"||id==="new"||id==="collection"){if(["anime","factory","drafts","debug_hidden"].includes(filter)){filter="all";list()}$("#new").scrollIntoView()}
      }
    }finally{fromHistory=false}
  }
  function dismissDialog(){
    historyClose=true;
    if(dialog.open)dialog.close();
    const target=["anime","factory","drafts","debug_hidden"].includes(filter)?filter:"new";
    if(location.hash==="#bag"||location.hash.startsWith("#checkout")||location.hash==="#samples"||location.hash.startsWith("#new-"))resetLink(target);
  }
  $("#language").onclick=()=>{l=tr("es","en");resetLink(location.hash);render()};
  $("#market").onchange=e=>{m=e.target.value;try{sessionStorage.setItem("m13-cur",m)}catch{}resetLink(location.hash);render()};
  $("#bag").onclick=review;
  $("#close").onclick=dismissDialog;
  dialog.onclose=()=>{
    // A second selection may already have reopened the panel.
    if(dialog.open){historyClose=false;return}
    if(panel.querySelector(".checkout"))panel.replaceChildren();
    selected=null;
    if(historyClose)historyClose=false;
    else if(history.state?.dropPanel)history.back();
    else if(location.hash==="#bag"||location.hash.startsWith("#checkout")||location.hash==="#samples"||location.hash.startsWith("#new-")){resetLink(["anime","factory","drafts","debug_hidden"].includes(filter)?filter:"new");$("#new").scrollIntoView()}
    if(opener)document.querySelector('button.card[data-detail="'+opener+'"]')?.focus({preventScroll:true});
    opener=null;
  };
  document.addEventListener("click",e=>{
    if(e.target.closest?.("[data-checkout]")){setStage("checkout");shopEvent("shop_checkout");}
    if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissDialog();return}
    const el=e.target.closest("button");if(!el)return;
    const a=el.dataset;
    if(ext?.click(el,!!panel.querySelector(".shop-panel"),id=>detail(byId.get(id)),f=>{filter=f;resetLink(f);list();$("#new").scrollIntoView()}))return;
    if("openBag" in a){setStage("cart");shopEvent("shop_cart");review();return}
    if(a.remove){shopEvent("shop_remove",a.remove.split("~")[0]);cart.delete(a.remove);if(canonical&&el.closest("#sticky-cart"))bag();else review();return}
    if(a.format&&family(selected)){
      const target=byId.get(a.format);
      if(target===selected||!family(target))return;
      const y=dialog.scrollTop;
      const code=chosen(selected);
      if(selected!==packs&&target!==packs&&choice(target,code)?.limit)sizes.set(target.id,code);
      if(!lineLimit(target)&&target.limit)sizes.set(target.id,target.choices.find(c=>c.limit)?.code);
      detail(target);list();dialog.scrollTop=y;
      panel.querySelector('[data-format="'+target.id+'"]')?.focus({preventScroll:true});return;
    }
    if("auth" in a){login();return}
    if(a.identity){
      identity=a.identity;render();if(selected)detail(selected,false);else dialog.close();return;
    }
    if("full" in a&&selected){
      const big=$("#viewer");
      const gallery=photos(selected);
      let pos=activeImage;
      const source=selected;
      const closeViewer=()=>big.close();
      big.onclose=()=>{
        big.onclose=big.onkeydown=big.ontouchstart=big.ontouchend=big.onclick=null;
        if(!dialog.open||source!==selected||activeImage===pos)return;
        const y=dialog.scrollTop;
        activeImage=pos;if(trio(selected))slot=pos;
        detail(selected,false);dialog.scrollTop=y;
        panel.querySelector("[data-full]")?.focus({preventScroll:true});
      };
      const viewerShow=()=>{
        big.innerHTML='<button type="button" aria-label="'+tr("Close enlarged image","Cerrar imagen ampliada")+'">×</button>'+photoTag(gallery[pos],selected.title[l],true)+
          (gallery.length>1?'<div class="pagination"><button data-turn="-1" aria-label="'+tr("Previous photo","Foto anterior")+'">‹</button><span>'+ (pos+1)+' / '+gallery.length+'</span><button data-turn="1" aria-label="'+tr("Next photo","Foto siguiente")+'">›</button></div>':"");
      };
      const turn=d=>{pos=(pos+d+gallery.length)%gallery.length;viewerShow();big.querySelector('[data-turn="'+d+'"]')?.focus({preventScroll:true})};
      big.onclick=ev=>{const btn=ev.target.closest("[data-turn]");if(btn)turn(Number(btn.dataset.turn));else if(!ev.target.closest(".pagination"))closeViewer()};
      big.onkeydown=ev=>{if(ev.key==="ArrowLeft"||ev.key==="ArrowRight"){ev.preventDefault();turn(ev.key==="ArrowLeft"?-1:1)}};
      let origin;
      big.ontouchstart=ev=>{origin=ev.touches.length===1?[ev.touches[0].clientX,ev.touches[0].clientY]:null};
      big.ontouchend=ev=>{
        if(!origin||!ev.changedTouches.length)return;
        const point=ev.changedTouches[0],dx=point.clientX-origin[0],dy=point.clientY-origin[1];origin=null;
        if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4&&gallery.length>1)turn(dx>0?-1:1);
      };
      viewerShow();big.showModal();return;
    }
    if(a.slide!==undefined&&selected){
      activeImage=Number(a.slide);detail(selected,false);return;
    }
    if(selected&&(a.count||a.configure||a.sets)){
      const n=Number(a.count||a.configure||a.sets);
      const target=a.configure?single:a.sets?packs:selected;
      const old=chosen(selected);
      if(!target)return;
      let next=null;
      if(target===single&&[1,2,3,6].includes(n)){
        if(selected===single&&unit(old))picks[0]=old;
        next=n===1?lastSingle:"pick."+picks.slice(0,n).join(".");
      }else if(target===packs&&[2,3,6,9].includes(n)){
        next=n===3?lastThree:String(n);
      }
      if(!next||(!choice(target,next)&&!trio(target,next)))return;
      const previous=dialog.scrollTop;
      const switching=selected!==target;
      sizes.set(target.id,next);slot=0;activeImage=0;list();detail(target,false);
      dialog.scrollTop=switching||previous<90?0:previous;
      if(!switching)panel.querySelector('[data-count="'+n+'"]')?.focus({preventScroll:true});
      return;
    }
    if(selected&&trio(selected)&&(a.slot!==undefined||a.pick)){
      const y=dialog.scrollTop;
      if(a.pick&&unit(a.pick)){
        const n=packCount(selected);picks[slot]=a.pick;sizes.set(selected.id,"pick."+picks.slice(0,n).join("."));
        list();
      }else if(/^[0-5]$/.test(a.slot)&&Number(a.slot)<packCount(selected))slot=Number(a.slot);
      else return;
      activeImage=slot;detail(selected,false);dialog.scrollTop=y;
      const target=a.pick?'[data-pick="'+a.pick+'"]':(el.classList.contains("pose")?".pose":".slot-row button")+'[data-slot="'+slot+'"]';
      panel.querySelector(target)?.focus({preventScroll:true});
      return;
    }
    if(a.size&&selected&&choice(selected,a.size)){
      activeImage=0;
      const pos=dialog.scrollTop;sizes.set(selected.id,a.size);list();detail(selected,false);dialog.scrollTop=pos;
      panel.querySelector('[data-size="'+a.size+'"]')?.focus({preventScroll:true});return;
    }
    if(a.filter){filter=a.filter;if(ext)resetLink(["anime","factory","drafts","debug_hidden"].includes(filter)?filter:"new");list();$('[data-filter="'+filter+'"]').focus({preventScroll:true})}
    if(a.figureSize&&a.detail){
      const p=byId.get(a.detail);
      if(!p?.sizeChoice||!choice(p,a.figureSize)||!lineLimit(p,a.figureSize))return;
      sizes.set(p.id,a.figureSize);
    }
    if(a.detail){opener=a.detail;detail(byId.get(a.detail))}
    if(a.wish){
      const yes=saved.has(a.wish);
      if(yes)saved.delete(a.wish);else saved.add(a.wish);persistWish();
      $("#status").textContent=yes?tr("Removed","Eliminado"):tr("Saved","Guardado");
      list();if(selected){const y=dialog.scrollTop;detail(selected,false);dialog.scrollTop=y}
      (selected?panel:document).querySelector('[data-wish="'+a.wish+'"]')?.focus({preventScroll:true});
    }
    if(a.add||a.less){
      const id=a.add||a.less,q=(cart.get(id)||0)+(a.add?1:-1);
      if(!byId.get(id.split("~")[0])?.prices)return;
      const [slug,code]=id.split("~"),limit=lineLimit(byId.get(slug),code);
      if(!limit)return;
      if(q>0)cart.set(id,Math.min(limit,q));else cart.delete(id);setStage("cart");shopEvent(a.add?"shop_add":"shop_remove",slug);
      if(canonical&&!el.closest("dialog .checkout")){if(dialog.open)dismissDialog();bag();$("#status").textContent=tr("Cart updated","Carrito actualizado");}else review();
    }
    if("back" in a)dismissDialog();
  });
  document.addEventListener("change",e=>{
    if(e.target.id==="bag-market"&&markets.includes(e.target.value)){
      m=e.target.value;render();review();panel.querySelector("#bag-market")?.focus({preventScroll:true});return;
    }
    if(e.target.id==="scenario"&&Object.hasOwn(clockOrigins,e.target.value)){
      clock=e.target.value;startTime=Date.now();render();
    }
  });
  let swipe=null;
  panel.addEventListener("touchstart",e=>{swipe=e.touches.length===1&&e.target.closest("[data-full]")?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  panel.addEventListener("touchend",e=>{
    if(!swipe||!selected||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-swipe[0],dy=e.changedTouches[0].clientY-swipe[1];swipe=null;
    if(Math.abs(dx)<44 || Math.abs(dx)<=Math.abs(dy)*1.35)return;
    const total=photos(selected).length;
    if(total>1){activeImage=(activeImage+total+(dx>0?-1:1))%total;if(trio(selected))slot=activeImage;detail(selected,false)}
  },{passive:true});
  let visibleEvents=()=>promoMode()+":"+pricingEvents().map(e=>e.id).join(",")+":"+(setup?.publicStore&&events[0]?now()<Date.parse(events[0].startUtc):false);
  let previous=visibleEvents();
  setInterval(()=>{
    const live=visibleEvents();
    if(live!==previous){
      previous=live;controls();list();
      if(dialog.open&&!panel.querySelector("[data-identity],.shop-panel,.dbg-modal,.member-panel"))selected?detail(selected,false):review();
    }
    document.querySelectorAll("[data-end]").forEach(el=>el.textContent=timer(el.dataset.end));
  },1000);
  render();locationChanged();window.addEventListener("hashchange",locationChanged);
}

const cartLayoutStyles=`
#preview-label.early-access{background:#151820;color:#b9c2d2;font-size:11px;font-weight:500;padding:7px 12px}#preview-label.early-access time{color:#fff;font-weight:700;font-variant-numeric:tabular-nums}
.price-pair{display:flex;align-items:baseline;gap:9px;flex-wrap:nowrap;min-width:0;width:100%}
.final-frame:has(>.member-hint){display:flex;align-items:flex-start;flex-direction:column;gap:4px}
.member-hint{display:block;font:600 12px/1.3 Inter,sans-serif;letter-spacing:0;color:var(--green,#38d895);font-variant-numeric:tabular-nums}
.member-hint b{font:inherit;font-weight:750;white-space:nowrap}
.actions .cta .member-hint{font-size:11.5px;color:inherit;text-align:right;margin-top:2px}
.actions .cta:has(.member-hint){min-height:52px;height:auto;white-space:normal}
#mobile-cart .mobile-cart-btn b:has(small){display:grid;text-align:right;padding:6px 10px}
#mobile-cart .mobile-cart-btn b small{color:inherit;margin-top:2px;line-height:1.2}
.price-reference{display:inline-flex;align-items:baseline;gap:4px;color:var(--muted);font-size:13px;font-weight:650;line-height:1.1;white-space:nowrap}
.price-reference small{text-transform:none;letter-spacing:0;font-size:9px;font-weight:500;color:var(--muted);margin:0}
.price-reference s{text-decoration-thickness:1.5px}
.final-frame{padding:5px 0 2px;justify-content:space-between;gap:5px;background:none;border:0;border-radius:0}.final-frame .final-num{color:#52d78c;font-size:clamp(23px,2.3vw,30px)}.price-wrap{gap:4px}.campaign-pending{margin:1px 0;font-size:10px}.ct-row{min-height:27px}.ct-name,.ct-reg-val,.ct-timer{padding-top:4px;padding-bottom:4px}.signup-cta-btn{min-height:25px}.cart-shipping-fee{display:flex;justify-content:space-between;gap:6px;margin-top:5px;color:var(--muted)}.cart-shipping-fee b{color:var(--text)}#sticky-cart .shipping-bill{display:none}
.ship-label{font-size:11.5px;font-weight:650;color:var(--muted);white-space:nowrap;padding:4px 7px;border:1px solid var(--border-hi);border-radius:15px}
.ship-label.free{color:#52d78c;background:#113424;border-color:#276745}
#sticky-cart,#mobile-cart{display:none}
.cart-shipping{color:var(--muted);font-size:12px;line-height:1.4}
.held-items{padding:10px;border:1px solid #715326;background:#241e16;border-radius:10px;margin:8px 0;color:#f4d9ad;font-size:12px;overflow-wrap:anywhere}.held-items p{line-height:1.4;margin:6px 0}.held-items .item{display:grid;grid-template-columns:42px minmax(0,1fr);gap:6px}.held-items .item b{grid-column:2;white-space:normal;color:#f4d9ad}.held-items .remove-line{color:#fff;text-decoration:underline}.cart-shipping.qualified{color:#52d78c}.cart-progress{height:5px;margin-top:8px;background:var(--border-hi);overflow:hidden;border-radius:9px}
.cart-progress{display:block;width:100%;border:0;accent-color:#52d78c}.cart-progress::-webkit-progress-bar{background:var(--border-hi)}.cart-progress::-webkit-progress-value{background:#52d78c;border-radius:9px}
@media(min-width:1050px){
 main.wrap{width:calc(100% - 310px);margin-left:max(0px, calc((100% - 310px - 1270px)/2));margin-right:310px;padding-left:24px;padding-right:24px}
 #grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #sticky-cart{display:flex;flex-direction:column;position:fixed;right:0;top:76px;bottom:0;width:300px;padding:16px;z-index:2;background:var(--surface);border-left:1px solid var(--border-hi);gap:12px;overflow:auto;overscroll-behavior:contain}
 .cart-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:17px}.cart-head button{text-decoration:underline;color:var(--muted);font-size:12px}
 .side-empty{padding:20px 0;color:var(--muted);font-size:13px}.side-lines{overflow:auto;flex:1;min-height:0}
 .side-lines .item{font-size:12px;gap:8px;align-items:flex-start}.side-lines .item .thumb{width:48px}
 .side-lines .item>div:not(.thumb){min-width:0;overflow-wrap:anywhere}.side-lines .item b{white-space:nowrap;font-size:12px}.side-lines .variant{font-size:11px;color:var(--muted)}.side-lines .qty button{min-height:26px;min-width:26px}
 .side-bottom{flex:none}.side-bottom .totals{margin:0}.side-bottom .shop-checkout{margin:8px 0 0;font-size:13px;width:100%;padding:10px}
 .cart-fine{font-size:11px;color:var(--muted);line-height:1.3}
}
@media(min-width:1400px){#grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:1049px){body{padding-bottom:calc(69px + env(safe-area-inset-bottom))}#mobile-cart{display:block;position:fixed;bottom:0;left:0;right:0;z-index:3;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--border-hi)}
.mobile-cart-btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;font-size:14px}.mobile-cart-btn small{display:block;text-transform:none;letter-spacing:0;font-size:11px;font-weight:500;color:var(--muted);margin-top:3px}.mobile-cart-btn b{background:#c91d2b;color:white;padding:10px 16px;border-radius:9px;white-space:nowrap}
}
@media(max-width:380px){.price-reference{font-size:12px}.ship-label{font-size:10.5px;padding:3px 5px}}
`;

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
.mark img{width:40px;height:40px;object-fit:contain}.tools{gap:6px}.tools button,.tools select,.tools a.tool-link,.qty button,.wish,#close{min-height:42px;min-width:42px;background:#191b20;padding:0 11px;justify-content:center;border-radius:12px;font-size:13px;font-weight:700}.tools select{padding:10px 8px;height:auto;line-height:1.2}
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
.tile-actions{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:10px}.tile-actions .cta{margin-top:0;padding:10px 12px;font-size:13px}.tile-actions .sub-add{background:#1e232e;border:1px solid #3c4252;color:#f5f6fa;padding:10px 12px;border-radius:12px;font-weight:700;font-size:13px;min-height:46px;white-space:nowrap}.tile-actions .sub-add:hover{border-color:#ff5660}
.diagram-stage{padding:16px;background:radial-gradient(ellipse at 50% 60%,#28374a, #0e1118 82%)!important}.diagram-stage svg{width:100%;height:100%;max-height:210px}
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
@media(max-width:460px){#filters{flex-wrap:wrap;gap:4px}#filters button{padding:0 clamp(6px,2vw,10px);gap:3px}#filters [data-filter=saved]{min-width:39px}#filters .saved-label{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}}
.hero:before{background:linear-gradient(90deg,#09090b 29%,#09090bca 38%,#09090b22 65%,transparent)}
.card .picture{position:relative;isolation:isolate;aspect-ratio:1.24}

.card .picture img{background:transparent;object-fit:contain;height:100%;width:100%;min-height:0;min-width:0}
.card .picture:has(img){background:#141416}
#enlarge{cursor:zoom-in;position:relative;touch-action:pan-y pinch-zoom}
#enlarge img{object-fit:contain;width:100%;height:100%}
.expand{position:absolute;bottom:9px;right:10px;color:#fff;font-size:22px;width:36px;height:36px;border:1px solid #ffffff36;border-radius:11px;background:#18181cca}
.strip span{font-size:11px;line-height:1.3;text-align:right}.strip img{object-fit:contain}.strip button{flex-shrink:0}
#viewer[open]{inset:0;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;display:grid;place-items:center;background:#050507;color:white;border:0;border-radius:0;margin:0;cursor:zoom-out;touch-action:pinch-zoom}
#viewer img{width:100%;height:100dvh;object-fit:contain;touch-action:pinch-zoom}
#viewer button{position:absolute;right:15px;top:max(12px,env(safe-area-inset-top));color:#fff;width:46px;height:46px;font-size:28px;border-radius:50%;background:#14141bda;z-index:3}
.option-label{font-weight:650;font-size:13px;margin-bottom:8px}.sizes{gap:8px}.sizes button{min-height:41px;display:flex;align-items:center;gap:6px}.sizes i{width:17px;height:17px;flex-shrink:0;border-radius:50%;border:1px solid #ffffff68}
.sizes [aria-pressed=true]{background:#321d25}.inner .selected-desc{font-size:13px;color:white;margin:-3px 0 12px}.item>div:nth-child(2){min-width:0}.item b{white-space:nowrap}
@media(min-width:860px){.gallery{margin-top:1px}.inner.product{padding-right:24px}.gallery .picture{aspect-ratio:1}}
@media(max-width:662px){.card .picture{height:clamp(188px,60vw,298px)}.desc small{top:calc(clamp(188px,60vw,298px) * -1 + 11px);text-shadow:0 1px 2px #770810}.hero:before{background:linear-gradient(90deg,#08090c 26%,#08090c9a 46%,transparent 74%)}.hero img{right:-3%;width:74%}#panel .gallery .picture{height:clamp(201px,32dvh,320px)}.sizes button{min-height:43px}.strip{overflow-x:auto}.inner.product{padding-top:11px}}

/* Store photography and configurable kits */
#grid .card .picture{aspect-ratio:1;isolation:isolate;background:#111318}
#grid .card .picture img{object-fit:contain}
#grid .card .picture:has(.trio-pics){background:#fff}
#grid #new-trail-bike .card .picture img{object-fit:cover;object-position:center}
#grid #new-clone-8 .card .picture img{object-fit:contain}
#grid #new-robot-dog .card .picture img{object-fit:cover}
#grid .card .picture:hover img{transform:none}
#grid .card .desc small{position:static;background:none;letter-spacing:.08em;padding:0;color:#ff7c86;text-shadow:none;line-height:1.3}
#grid .card .desc{padding:13px 15px 12px}
#grid .card .desc strong{line-height:1.16}
#grid .card .desc>span{line-height:1.3}
#panel .product>.option-label{margin:12px 0 9px}
#panel .trio-tabs{display:grid;grid-template-columns:1.22fr .9fr 1fr;gap:6px}
#panel .trio-tabs button{min-width:0;justify-content:center;padding:5px;font-size:12px}
#panel .trio-tabs [data-custom]:not([aria-pressed=true]){background:#fff;color:#191a1f}
.trio-stage,.trio-pics,.slot-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;position:relative}
.trio-stage,.trio-pics{width:100%;height:100%;background:white}
.unit-cut{display:block;position:relative;width:100%;aspect-ratio:1/1.96;overflow:hidden}
.unit-cut img,#grid .unit-cut img,.thumb .unit-cut img{display:block;position:absolute;inset:0 auto 0 0;width:200%;height:100%;object-fit:contain}
.trio-stage{padding:48px 12px 28px;height:clamp(216px,44dvh,440px);gap:3px}
.trio-stage .pose{position:relative;display:grid;justify-items:center;align-items:center;min-width:0;min-height:0;height:100%;border-radius:11px;padding:2px 0 9px;background:white}
.trio-stage .pose[aria-pressed=true]{box-shadow:0 0 0 2px #de3442}
.trio-stage .pose b{position:absolute;bottom:-12px;font:700 13px Inter,system-ui;background:#242531;color:white;border-radius:50%;padding:5px;width:25px;height:25px;display:grid;place-items:center}
.trio-stage .pose[aria-pressed=true] b,.slot-row [aria-pressed=true] b{background:#d81d31;color:white}
.trio-stage .unit-cut{max-width:min(16dvh,166px);align-self:center}
.zoom-pick.expand{top:10px;right:auto;left:12px;width:38px;height:38px}
.slot-row{gap:6px}.slot-row button{position:relative;display:flex;align-items:center;gap:5px;border:1px solid var(--line);min-width:0;padding:7px 6px;min-height:47px;font:600 12px/1.1 Inter,system-ui;border-radius:10px;background:#242630;text-align:left}
.slot-row b{background:#383948;display:grid;place-items:center;border-radius:50%;width:20px;height:20px;flex-shrink:0}
.slot-row button[aria-pressed=true]{border-color:#fa5260;background:#30191e}
.slot-row i{display:none}
@media(max-width:370px){#mode{display:grid;grid-template-columns:1fr}#mode select,#mode button{width:100%;min-height:40px}#mode button{margin-left:0}}
@media(max-width:400px){#panel .trio-tabs button{font-size:11.5px;padding-inline:2px}.slot-row button{padding-inline:4px;gap:4px;font-size:11.5px}.palette{gap:4px}}
.choose-now{margin:13px 0 7px;font-weight:680;font-size:13px}
.palette{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.palette button{flex:1;display:grid;place-items:center;min-width:34px;height:43px;border-radius:10px;background:#20222c;border:1px solid #ffffff22}
.palette button[aria-pressed=true]{box-shadow:0 0 0 1.5px #ff5361;background:#331c23}
.palette i{display:block;border:1px solid #ffffff59;width:27px;height:27px;border-radius:50%}
.inner .hint{font-size:12px;margin:7px 0 13px;color:#d3d4de}
#viewer .pagination{position:absolute;inset:auto 0 max(20px,env(safe-area-inset-bottom));margin:auto;display:flex;align-items:center;justify-content:center;gap:12px;width:fit-content;border-radius:30px;background:#111116eb;font-size:14px;font-weight:600}
#viewer .pagination button{position:static;background:none;font-size:34px;line-height:1;padding:0 0 4px}
#viewer .pagination button:hover{background:#ffffff28}
#viewer img{height:100%;min-height:0}#viewer[open]{grid-template-rows:minmax(0,1fr)}
@media(max-width:859px){.trio-stage{height:clamp(200px,31dvh,325px);padding:21px 22px 28px;gap:8px}.trio-stage .pose{padding-bottom:0}.trio-stage .unit-cut{max-width:min(11.4dvh,140px)}}
@media(max-width:662px){
 #grid .card .picture{aspect-ratio:1/1;height:auto;max-height:min(96vw,57dvh);background:#0a0b0d}
 #grid .card .picture img{min-height:0}
 #grid .card .desc strong{font-size:21px}
 #grid .card .desc small{font-size:11px}
 #panel .gallery .picture{height:clamp(222px,37dvh,385px)}
 .sizes button{min-height:44px}
 .strip{padding-inline:12px;gap:6px}.strip span{font-size:10px}
 #panel .inner.product{padding-bottom:0}
}
@media(min-width:861px){.trio-stage{padding-top:24px;height:clamp(246px,51dvh,441px)}.trio-stage .unit-cut{max-width:min(19dvh,154px)}}
@media(max-width:374px){#panel .trio-tabs button{font-size:11px;padding:4px 1px}.slot-row button{font-size:11px}.strip button{width:43px}.palette{gap:4px}}
.actions .cta{gap:8px;justify-content:space-between;font-size:13px;padding:12px 14px;line-height:1.2}.actions .cta strong{font-weight:770;font-size:16px;white-space:nowrap}
.actions .cta span:before{content:"+";margin-right:5px;font-size:15px}
@media(max-width:374px){.actions .cta{padding:11px 10px;font-size:12px;gap:4px}.actions .cta strong{font-size:14px}.actions .cta span:before{margin-right:3px}}
.pack-count{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:0 0 13px}
.pack-count button{min-height:44px;border:1px solid #3d3f48;border-radius:10px;background:#21232b;color:#e3e4ea;font-weight:750;font-size:16px}
.pack-count button[aria-pressed=true]{background:#402026;border-color:#ff6270;color:#fff}
.inner .set-name{margin-bottom:8px;font-size:15px;font-weight:700}
.inner .selected-desc{margin:0 0 9px;color:#e1e4ef;line-height:1.4}
#panel .arm-choice{margin-top:-5px}
#panel .alternative{width:100%;min-height:42px;background:#ffffff09;border:1px solid #ffffff24;color:#ff9fa8;border-radius:10px;font-size:13px;font-weight:700;margin-bottom:10px}
.line-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.line-6:not(.slot-row){grid-template-rows:repeat(2,minmax(0,1fr))}
.line-6 .unit-cut{max-height:100%;margin:auto}
.trio-stage.line-6{padding:10px 22px 25px;gap:6px;height:clamp(270px,43dvh,460px)}
.trio-stage.line-6 .unit-cut{max-width:min(8.3dvh,98px)}
.trio-stage.line-6 .pose b{bottom:5px;left:4px;width:22px;height:22px;font-size:12px;padding:0}
.trio-stage.line-6 .pose{height:100%;min-height:0;padding:1px}
@media(max-width:859px){
 .trio-stage.line-6{height:clamp(212px,33dvh,360px);padding:10px 55px 12px;gap:14px 6px}
 .trio-stage.line-6 .unit-cut{max-width:clamp(39px,calc(8.25dvh - 13px),78px)}
 .trio-stage.line-6 .pose b{left:calc(50% - 9.5px);bottom:-8px;width:19px;height:19px;font-size:11px}
 .trio-stage.line-6 .pose{padding:0 0 7px}
 #panel .product:has(.slot-row)>small{display:none}
 #panel .product:has(.slot-row) h2{margin:0 0 5px}
 #panel .product:has(.slot-row)>.option-label{margin:7px 0}
 #panel .product:has(.slot-row) .choose-now{margin:8px 0 6px}
 #panel .slot-row button{min-height:44px}
 #panel .palette button{height:44px}
}
@media(max-width:859px) and (max-height:675px){
 #panel .product:has(.slot-row) .actions{position:relative;bottom:auto}
}
@media(max-width:360px){
 #panel .product:has(.slot-row) h2+div>a{padding-inline:7px!important;font-size:12px!important}
 #panel .product:has(.slot-row) h2+div>span{font-size:10px}
 #panel .product:has(.slot-row) .pack-count{margin-bottom:7px}
}
.trio-pics .unit-cut{display:block;margin:auto;max-height:100%;max-width:100%}
.trio-pics.line-2 .unit-cut{width:90%}
.trio-pics.line-6 .unit-cut{width:72%}
.slot-row button span{overflow-wrap:anywhere}
#grid .picture:has(.finish-photo),#panel .picture:has(.finish-photo),.strip button:has(.finish-photo),.thumb:has(.finish-photo){background:white}
svg.finish-photo,#grid svg.finish-photo,#viewer svg.finish-photo{display:block;width:100%;height:100%;max-height:100%;min-height:0;overflow:hidden}
#viewer svg.finish-photo{height:94dvh}
@media (max-width:662px){#panel:has(.pack-count) .gallery .picture{height:clamp(190px,29dvh,280px)}#panel:has(.pack-count) .inner h2{font-size:23px}#panel:has(.pack-count) .intro-copy{font-size:13px;line-height:1.35;margin:7px 0}.inner .pack-count{margin-bottom:9px}.slot-row button{min-height:43px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
