// Both Workers use the same D1. Only the preview host accepts new wishlist choices.
import { combinedPreview, renderFirstDrop, resolveDropOption, quoteUnit, offerEvents, firstDropItems, dropCards, trioPicks } from "./first-drop.mjs";
import { newCollection, collectionArt } from "./discover.js";
const PREVIEW = true;
const HOSTS = new Set(PREVIEW ? ["preview.mision13.com"] : ["mision13.com", "www.mision13.com"]);
const SKUS = new Set("688-H1 688-J2 3009-8 688-AK2 688-M1 688-M3 688-G1 688-B1 688-L11 688-L13 688-K1 688-Z101 688-A101 688-96 688-26 3009-2".split(" "));
const EVENTS = new Set("page_view click_youtube click_tiktok click_instagram click_episode select_squad switch_language open_faq click_email".split(" "));
const TARGETS = new Set("header bio_strip giveaway_hub footer faq es en faq_1 faq_2 faq_3 mbhdH_FcwjY RBx3NTSNVbM w7hNFUkl_4k red white pink yellow blue green".split(" "));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const noStore = {"Cache-Control":"no-store", "X-Robots-Tag":"noindex, nofollow"};
const reply = (status, value) => value === undefined ? new Response(null,{status,headers:noStore}) :
  Response.json(value,{status,headers:noStore});
const country = req => /^[A-Z]{2}$/.test(req.cf?.country || "") ? req.cf.country : "XX";
// Never echo a country, visitor header or arbitrary query value into HTML.
const MARKETS = new Map([["MX","MXN"],["US","USD"],["ES","EUR"],["CL","CLP"],["PE","PEN"]]);
// Only this review Worker receives the public listing URLs at deployment.
// The customer site and its private mobile shell never receive this table.
const listingURLs = /* PREVIEW_LISTING_URLS */ null;
export function listingNotes(url, urls=listingURLs) {
  if (!PREVIEW || url.origin!=="https://preview.mision13.com" ||
      !["/","/index.html"].includes(url.pathname) || combinedPreview(url) || !urls) return null;
  const result=Object.create(null);
  for(const [slug,href] of Object.entries(urls)){
    if(!/^[a-z0-9-]{3,32}$/.test(slug) || typeof href!=="string" ||
       !/^https:\/\/www\.aliexpress\.(?:us|com)\/item\/[0-9]{12,18}\.html$/.test(href))continue;
    const copy=(label,review)=>'<div data-review-only style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 8px;font:600 11px Inter,system-ui;color:#aeb1be">'+
      '<a href="'+href+'" target="_blank" rel="external noopener noreferrer nofollow" referrerpolicy="no-referrer" '+
      'style="display:inline-flex;align-items:center;gap:6px;border-radius:9px;background:#30282b;color:#ffb4af;border:1px solid #784249;padding:0 11px;min-height:42px;text-decoration:none;font:700 13px Inter,system-ui">'+label+' <span aria-hidden="true">↗</span></a><span>'+review+'</span></div>';
    result["new-"+slug]={en:copy("Original on AliExpress","Preview only"),es:copy("Original en AliExpress","Solo vista previa")};
  }
  return result;
}
// The storefront remains closed. Only this review host can issue private sample links.
// Neither a raw owner entry pass nor a Shopify Admin access token belongs in the repo.
const reviewHost="https://preview.mision13.com";
const digestExpected="d46feb16b8b91162efd83e8d4ffbe993fbdfed53a8de9ac281757a9bdad9cf8f";
const cookieName="__Host-m13-review";
const shopBase="https://nmx7ht-xp.myshopify.com";
const characterRecords=[
  ["ref-01","Figure 01","Figura 01","14 cm","S68a7318fcb534580a49ce3c617a8e8edo"],
  ["ref-02","Figure 02","Figura 02","9L3D","Sbb0f3203eb044411a30361b8f8ae5fb6O"],
  ["ref-03","Figure 03","Figura 03","9L3D","S32e9695b303f4092a4473f330e80689bq"],
  ["ref-04","Figure 04","Figura 04","9L3D","Sdc77d057333b4453b7845c6e874b700fg"],
  ["ref-05","Figure 05","Figura 05","Budget sample · Option 1","Sbef3c87b36c54eb4b83551d00d32473bj"]
];
// Public manufacturer and retail sources for separate products. Only the private review panel can open them.
// Each row is [shop, observed price, EN availability, ES availability, external public source].
const alternatives={
  "ref-01":{model:"Bandai 36982",links:{
    us:["Walmart","US$21.97","Sold out","Agotada","https://www.walmart.com/ip/1849961106"],
    mx:["Walmart MX","MX$1,059","Retail listing","Precio de tienda","https://www.walmart.com.mx/ip/figura-de-accion-bandai-anime-heroes-jujutsu-kaisen-gojo-satoru/00329658036982"],
    maker:["Bandai","US$23.99","US list price","Precio de lista en EE. UU.","https://www.bandai.com/brands/anime-heroes/anime-heroes-jujutsu-kaisen/satoru-gojo"]
  }},
  "ref-02":{model:"Bandai 36984",links:{
    us:["Walmart","US$21.97","Retail listing","Precio de tienda","https://www.walmart.com/ip/2338693663"],
    mx:["Walmart MX","MX$459.99","Sold out","Agotada","https://www.walmart.com.mx/ip/figura-megumi-fushigiro-bandai-namco-jujutsu-kaisen/00004555736984"],
    maker:["Bandai","US$21.99","US list price","Precio de lista en EE. UU.","https://www.bandai.com/fushiguro-megumi"]
  }},
  "ref-03":{model:"Bandai 36192",links:{
    us:["GameStop","US$17.98","Check local stock","Consulta la disponibilidad","https://www.gamestop.com/collectibles/figures/products/bandai-dragon-ball-super-dragon-stars-super-saiyan-goku-ver.-2-figure/417182.html"],
    mx:["Juguetibici","MX$859","Retail listing","Precio de tienda","https://juguetibici.com/collections/novedades/products/dragon-ball-super-saiyan-goku-version-2-dragon-stars"],
    maker:["Bandai","US$23.99","US list price","Precio de lista en EE. UU.","https://www.bandai.com/brands/dragon-ball-super/dragon-stars/super-saiyan-goku-version-2"]
  }},
  "ref-04":{model:"Jada Toys 36844",links:{
    us:["Entertainment Earth","US$29.99","Preorder · Mar 2027 estimate","Preventa · Entrega estimada en marzo de 2027","https://www.entertainmentearth.com/product/invincible-wave-1-invincible-6inch-scale-action-figure/jd36844"]
  }}
};
function compareOptions(code){
  const a=alternatives[code];
  if(!a)return null;
  return {model:a.model,links:Object.entries(a.links).map(([kind,[store,price,en,es]])=>({kind,store,price,en,es}))};
}
// Exact Shopify sample photos, without the display stand. They are distinct from the DIY kits.
const sampleColors=[
  ["red","Red","Roja",484,"Sbea3b8310e85402fa451ce903941ee4dg"],
  ["blue","Blue","Azul",481,"S75aef97917464ba7b30d1bf106f31432K"],
  ["black","Black","Negra",469,"S1a5f7797a81d46cf903f7eef1125c51ax"],
  ["white","White","Blanca",477,"S3ca97b87b64c4c6cb479353d7af74c54q"],
  ["green","Green","Verde",480,"S6920717cd0e947afaf26a737047ff0f0s"],
  ["yellow","Yellow","Amarilla",468,"Sa84075062111475b96570473b2030c7cW"]
];
// Dec 26 DSers readback, exact no-stand variants. Never substitute a stand or luminous finish.
const sampleLimit=Object.freeze({red:9,blue:9,black:9,white:1,green:0,yellow:9});
const photoURL=key=>shopBase+"/cdn/shop/files/"+key+".webp?width=832";
const reviewHeaders={...noStore,"Cache-Control":"private, no-store, no-transform","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Vary":"Cookie"};
const denyReview=()=>new Response(null,{status:404,headers:reviewHeaders});
const redirectReview=(location,extra={})=>new Response(null,{status:303,headers:{...reviewHeaders,"Location":location,...extra}});
async function verifyTicket(raw){
  if(typeof raw!=="string"||!/^[A-Za-z0-9_-]{200,1200}$/.test(raw))return null;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw))),b=>b.toString(16).padStart(2,"0")).join("");
  if(hash!==digestExpected)return null;
  const payload=JSON.parse(atob(raw.replaceAll("-","+").replaceAll("_","/")+"=".repeat((4-raw.length%4)%4)));
  return payload.v===1 && payload.colors?.length===sampleColors.length && payload.records?.length===4 &&
    [...payload.colors,...payload.records.flat(),payload.pack].every(v=>typeof v==="string"&&/^[1-9]\d{12,16}$/.test(v))?payload:null;
}
async function ownerSession(req){
  const matches=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).filter(s=>s.startsWith(cookieName+"="));
  return matches.length===1?verifyTicket(matches[0].slice(cookieName.length+1)):null;
}
const setReviewCookie=(pass,age)=>({"Set-Cookie":cookieName+"="+pass+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age});
export function sampleLines(lines,session){
  if(!session||typeof lines!=="string"||lines.length>90||!/^([a-z]{3,6}\.[1-9])(,[a-z]{3,6}\.[1-9]){0,7}$/.test(lines))return null;
  const seen=new Set(),pairs=[];
  let count=0;
  for(const pair of lines.split(",")){
    const [slug,q]=pair.split(".");
    if(seen.has(slug))return null;
    seen.add(slug);
    const capsule=capsuleReview&&(slug==="single"||slug==="four");
    const variant=capsule?capsuleReview[slug]:session.colors[sampleColors.findIndex(([c])=>c===slug)];
    if(!variant||(!capsule&&!(Number(q)<=sampleLimit[slug])))return null;
    count+=Number(q)*(capsule&&slug==="four"?4:1);
    pairs.push(variant+":"+q);
  }
  return count<=9 ? pairs.join(",") : null;
}
// Separate preview item. Its variant IDs and supplier reference stay out of customer bundles.
const capsuleReview = /* DROP01_CAPSULE_REVIEW */ null;
function capsuleCard(owner){
  if(!capsuleReview)return null;
  const text=(en,es)=>({en,es});
  const photos=["S72f396215b064fe798870033af54601bn","Scd6c2794cff8456b86214592eba2f433M","Se0cb982c47504fcaa6834d9d158633c2r","Safd76573387c48948964dca6ec882ed2G"].map(photoURL);
  const format=["Fixed-pose display miniature · 18+","Minifigura de exhibición con pose fija · 18+"];
  const single={
    code:"single",count:1,label:text("1 random figure","1 al azar"),photo:photos[0],
    subtitle:text("One of the four designs shown. The design is a surprise.","Recibes una de las cuatro figuras de la foto. El diseño es sorpresa."),
    spec:["1 miniature, chosen at random","1 minifigura al azar",...format,
      "You can’t choose the design. Separate singles may repeat.","No se puede elegir el diseño. Si compras varias, pueden repetirse."],
    prices:[15.99,292,15.99,14653,59.99]
  };
  const four={
    code:"four",count:4,label:text("Full set of 4","Set de 4"),photo:photos[0],
    subtitle:text("All four designs in one set, one of each.","Los cuatro diseños en un solo set, uno de cada uno."),
    spec:["4 different miniatures","4 minifiguras diferentes",...format,
      "A complete set with no duplicates.","El set completo incluye una de cada diseño."],
    prices:[47.99,866,47.99,45320,179.99]
  };
  return {id:"new-capsule-03",type:"anime",routing:"dsers",rightsPending:true,tag:text("Anime · Fixed pose · Rights pending","Anime · Pose fija · Derechos pendientes"),
    title:text("Capsule minis · 03","Minifiguras · Serie 03"),subtitle:single.subtitle,prices:single.prices,
    spec:single.spec,choices:[single,four],photos,photo:photos[0],linked:true,formatChoice:true,
    note:listingNotes(new URL(reviewHost+"/"),{"capsule-03":capsuleReview.source})?.["new-capsule-03"],
    ...(owner?{testCents:{single:433,four:1892},costCents:{single:425,four:1855},freightCents:199}:{})};
}
const previewVariants=/* DROP01_CART_VARIANTS */ null;
// Deployment injects this on the review host alone. Never serialize the path or record IDs.
const supply=/* DROP01_PREVIEW_SUPPLY */ null;
const extraMappings=/* DROP01_EXTRA_MAPPINGS */ null;
const reviewPath=supply?.path||"";
const pairKey=Symbol("server-only cart");
const stockByVariant=new Map(Object.values(supply?.rows||{}).map(r=>[r.variant,r]));
function pricingReview(){
  if(!supply)return {};
  const entries=Object.entries(supply.rows).map(([id,{unit,mxUnit,freight,mxFreight,basis,stock,sample,quote}])=>[id,{unit,mxUnit,freight,mxFreight,basis,stock,sample,quote}]);
  return {pricing:{date:supply.date,rows:Object.fromEntries(entries)}};
}
function storeRecord(slug,option){
  const key=slug+(option==="default"?"":"~"+option);
  const extra=extraMappings?.[key]||(slug==="ref-02"&&option==="default"?extraMappings?.["ref-02~dark"]:null);
  if(extra)return extra.product&&extra.variant?{product:extra.product,variant:extra.variant}:null;
  const record=supply?.rows[key];
  if(!record)return null;
  const id=slug.startsWith("ref-")?previewVariants?.[slug]:slug==="assembled"?previewVariants?.[option]:
    slug==="capsule-03"?capsuleReview?.[option]:resolveDropOption(slug,option)?.variant;
  return id===record.variant ? record : null;
}
const deliveryRates={USD:[5.99,33,2],MXN:[119,669,0],EUR:[4.99,33,2],CLP:[6000,31990,0],PEN:[20,125,2]};
function assembledCard(){
  const text=(en,es)=>({en,es});
  const choices=sampleColors.filter(([key])=>sampleLimit[key]).map(([code,en,es,,photo])=>({
    code,label:text(en,es),photo:photoURL(photo),photos:[photoURL(photo)],limit:sampleLimit[code]}));
  return {id:"new-assembled",type:"figures",routing:"dsers",title:text("Base 13 · Ready to pose","Base 13 · Lista para posar"),
    tag:text("Assembled","Armada"),subtitle:text("Choose a color. The figure comes assembled, without a stand.","Elige un color. La figura viene armada, sin soporte."),
    choices,prices:[26.49,492,23.99,22990,84.9],photo:choices[0].photo,photos:[choices[0].photo],
    spec:["1 figure","1 figura","Assembled · articulated","Armada · articulada","Stand sold separately. Green is currently out of stock.","No incluye soporte. El color verde está agotado."]};
}
function factoryCards(){
  const text=(en,es)=>({en,es});
  const note=["Owned factory stock · NextSmartShip fulfillment · 0 units received yet (awaiting warehouse receipt).","Inventario propio de fábrica · Envío NextSmartShip · 0 unidades recibidas aún (en tránsito al almacén)."];
  const choice=(code,en,es,photo,prices)=>({code,label:text(en,es),photo:"/"+photo,photos:["/"+photo],...(prices?{prices}:{})});
  const card=(slug,type,en,es,tagEn,tagEs,subEn,subEs,prices,photos,specStart,choices=[],packCount=1)=>({
    id:"new-"+slug,type,group:"factory",routing:"nss",factoryOwned:true,packCount,
    title:text(en,es),tag:text(tagEn,tagEs),subtitle:text(subEn,subEs),prices,
    photos:photos.map(f=>"/"+f),photo:"/"+photos[0],choices,
    spec:[...specStart,...note]
  });
  return [
    card("squad-base","figures","Base 13 · Factory Edition","Base 13 · Edición Fábrica","Factory · NextSmartShip","Fábrica · NextSmartShip",
      "Owned factory Base 13 in six colors. Routed to NextSmartShip (0 stock until warehouse receipt).",
      "Base 13 propia de fábrica en seis colores. Enrutada a NextSmartShip (0 existencias hasta recepción).",
      [26.49,369,23.99,22990,84.9],
      ["assets/squad-red.jpg","assets/squad-blue.jpg","assets/squad-green.jpg","assets/squad-white.jpg","assets/real-squad-dark.jpg","assets/squad-yellow.jpg"],
      ["1 owned factory figure","1 figura propia de fábrica","Assembled · NextSmartShip SKU","Armada · SKU NextSmartShip"],
      [choice("red","Red","Rojo","assets/squad-red.jpg"),choice("blue","Blue","Azul","assets/squad-blue.jpg"),choice("green","Green","Verde","assets/squad-green.jpg"),
       choice("white","White","Blanco","assets/squad-white.jpg"),choice("black","Black","Negro","assets/real-squad-dark.jpg"),choice("yellow","Yellow","Amarillo","assets/squad-yellow.jpg")]),
    card("pack-duo-base-13","packs","Base 13 Duo + Stand","Dúo Base 13 + Soporte","Factory Pack · NSS","Pack Fábrica · NSS",
      "Red + Blue Base 13 figures with one action stand. NextSmartShip warehouse SKU.",
      "Figuras Base 13 Roja y Azul con un soporte. SKU de almacén NextSmartShip.",
      [52.99,699,39.99,37990,149.9],["assets/squad-red.jpg","assets/squad-blue.jpg","assets/prod-real-stand13-hero.jpg"],
      ["2 figures + 1 stand","2 figuras + 1 soporte","Factory bundle · NextSmartShip","Pack de fábrica · NextSmartShip"],[],2),
    card("pack-trio-rgb","packs","RGB Trio + Stand","Trío RGB + Soporte","Factory Pack · NSS","Pack Fábrica · NSS",
      "Red, Blue and Green Base 13 figures with one action stand. NextSmartShip warehouse SKU.",
      "Figuras Base 13 Roja, Azul y Verde con un soporte. SKU de almacén NextSmartShip.",
      [65.99,899,49.99,47990,189.9],["assets/prod-real-trio-rgb.jpg"],
      ["3 figures + 1 stand","3 figuras + 1 soporte","Factory bundle · NextSmartShip","Pack de fábrica · NextSmartShip"],[],3),
    card("filo-oscuro","figures","Filo Oscuro","Filo Oscuro","Factory Boss · NSS","Jefe Fábrica · NSS",
      "Armored boss figure in three factory colorways. NextSmartShip warehouse SKU.",
      "Figura jefe con armadura en tres colores de fábrica. SKU de almacén NextSmartShip.",
      [40.99,569,35.99,36490,142.9],["assets/prod-real-filo-oscuro-hero.jpg"],
      ["1 boss figure","1 figura jefe","Factory boss · NextSmartShip","Jefe de fábrica · NextSmartShip"],
      [choice("redblk","Black / Red","Negro / Rojo","assets/prod-real-filo-oscuro-hero.jpg"),choice("whtred","White / Red","Blanco / Rojo","assets/prod-real-filo-oscuro-hero.jpg"),choice("whtblu","White / Blue","Blanco / Azul","assets/prod-real-filo-oscuro-hero.jpg")]),
    card("spider-mech","figures","Aracno Spider-Mech","Aracno Spider-Mech","Factory Boss · NSS","Jefe Fábrica · NSS",
      "Articulated spider-mech boss in three factory colors. NextSmartShip warehouse SKU.",
      "Jefe araña mecha articulado en tres colores de fábrica. SKU de almacén NextSmartShip.",
      [40.99,569,35.99,36490,142.9],["assets/prod-real-spidermech-hero.jpg"],
      ["1 spider-mech figure","1 figura araña mecha","Factory boss · NextSmartShip","Jefe de fábrica · NextSmartShip"],
      [choice("black","Matte Black","Negro Mate","assets/prod-real-spidermech-hero.jpg"),choice("red","Crimson Red","Rojo Carmesí","assets/prod-real-spidermech-hero.jpg"),choice("blue","Cobalt Blue","Azul Cobalto","assets/prod-real-spidermech-hero.jpg")]),
    card("dummy-9","figures","Unidad 9","Unidad 9","Factory Boss · NSS","Jefe Fábrica · NSS",
      "Translucent cyber-mecha figure in three factory finishes. NextSmartShip warehouse SKU.",
      "Figura mecha translúcida en tres acabados de fábrica. SKU de almacén NextSmartShip.",
      [40.99,569,35.99,36490,142.9],["assets/prod-real-dummy9-hero.jpg","assets/prod-real-dummy9-clear-hero.jpg"],
      ["1 cyber-mecha figure","1 figura cyber-mecha","Factory boss · NextSmartShip","Jefe de fábrica · NextSmartShip"],
      [choice("purple","Translucent Purple","Morado Translúcido","assets/prod-real-dummy9-hero.jpg"),choice("clear","Translucent Crystal","Cristal Translúcido","assets/prod-real-dummy9-clear-hero.jpg"),choice("red","Translucent Red","Rojo Translúcido","assets/prod-real-dummy9-hero.jpg")]),
    card("pack-boss-duel","packs","Boss Duel","Duelo Boss","Factory Pack · NSS","Pack Fábrica · NSS",
      "Red Base 13 + one boss rival + one stand. NextSmartShip warehouse SKU.",
      "Base 13 Rojo + un jefe rival + un soporte. SKU de almacén NextSmartShip.",
      [74.99,939,54.99,52990,209.9],["assets/prod-real-boss-duel-hero.jpg"],
      ["2 figures + 1 stand","2 figuras + 1 soporte","Factory bundle · NextSmartShip","Pack de fábrica · NextSmartShip"],
      [choice("y1","Red + Filo Oscuro","Rojo + Filo Oscuro","assets/prod-real-boss-duel-hero.jpg"),choice("65","Red + Aracno","Rojo + Aracno","assets/prod-real-boss-duel-hero.jpg"),choice("95","Red + Unidad 9","Rojo + Unidad 9","assets/prod-real-boss-duel-hero.jpg")],2),
    card("pack-squad-6","packs","Six-Figure Squad","Escuadrón de seis","Factory Pack · NSS","Pack Fábrica · NSS",
      "All six fixed Base 13 colors plus two action stands. NextSmartShip warehouse SKU.",
      "Los seis colores fijos de Base 13 más dos soportes. SKU de almacén NextSmartShip.",
      [129.99,1789,79.99,76990,299.9],["assets/prod-real-6pack-hero.jpg"],
      ["6 figures + 2 stands","6 figuras + 2 soportes","Factory bundle · NextSmartShip","Pack de fábrica · NextSmartShip"],[],6),
    card("pack-boss-vault","packs","Boss Vault 3 + 3","Bóveda Boss 3 + 3","Factory Pack · NSS","Pack Fábrica · NSS",
      "RGB Trio + three boss figures + two action stands. NextSmartShip warehouse SKU.",
      "Trío RGB + tres jefes + dos soportes. SKU de almacén NextSmartShip.",
      [159.99,2199,129.99,124990,486.9],["assets/prod-real-boss-vault-hero.jpg"],
      ["6 figures + 2 stands","6 figuras + 2 soportes","Factory bundle · NextSmartShip","Pack de fábrica · NextSmartShip"],[],6),
    card("action-stand-13","gear","Stop-Motion Stand 13","Soporte Stop-Motion 13","Factory Gear · NSS","Accesorio Fábrica · NSS",
      "Articulated stop-motion display stand. NextSmartShip warehouse SKU.",
      "Soporte articulado para stop-motion. SKU de almacén NextSmartShip.",
      [13.29,179,12.99,12990,47.9],["assets/prod-real-stand13-hero.jpg"],
      ["1 action stand","1 soporte articulado","Factory accessory · NextSmartShip","Accesorio de fábrica · NextSmartShip"],[],1)
  ];
}
function draftCards(){
  const text=(en,es)=>({en,es});
  const artSvg=k=>collectionArt(k).replace(/(\d+\.\d{2})\d+/g,"$1");
  const note=["Shopify Draft/Unlisted (DSers) · Stock & repeat shipping unverified · Private test route only.","Borrador/No listado en Shopify (DSers) · Existencias y envío habitual sin verificar · Solo ruta de prueba."];
  const choice=(code,en,es,photo)=>({code,label:text(en,es),photo:"/"+photo,photos:["/"+photo]});
  const draft=(slug,type,en,es,tagEn,tagEs,subEn,subEs,prices,photos,specStart,choices=[],extra={})=>({
    id:"new-"+slug,type,group:"drafts",routing:"dsers",draftOnly:true,
    title:text(en,es),tag:text(tagEn,tagEs),subtitle:text(subEn,subEs),prices,
    photos:photos.map(f=>"/"+f),photo:photos[0]?"/"+photos[0]:null,choices,
    spec:[...specStart,...note],...extra
  });
  const mapped=[
    draft("yellow-tactical","figures","Yellow tactical figure","Figura táctica amarilla","DSers Unlisted · Hold","DSers No listada · Espera",
      "Yellow armored tactical figure in Shopify (Unlisted). Repeat shipping & stock unverified.",
      "Figura táctica amarilla en Shopify (No listada). Envío habitual y stock sin verificar.",
      [41.49,772,37.99,37490,146.9],["assets/drop-photo-yellow.webp","assets/drop-photo-yellow-scene.webp"],
      ["1 yellow tactical figure","1 figura táctica amarilla","DSers supplier listing","Publicación de proveedor DSers"]),
    draft("bastion-knights","figures","Bastion knight · Gold","Caballero Bastión · Oro","DSers Draft · Hold","DSers Borrador · Espera",
      "Heavy medieval gold-armor knight in Shopify Draft. Stock & repeat shipping unverified.",
      "Caballero medieval dorado en borrador de Shopify. Stock y envío habitual sin verificar.",
      [40.99,759,35.99,36490,142.9],["assets/prod-knight.jpg"],
      ["1 gold knight kit","1 kit de caballero dorado","Shopify Draft · DSers","Borrador de Shopify · DSers"]),
    draft("skeleton","figures","Skeleton kit","Esqueleto para armar","DSers Draft · Hold","DSers Borrador · Espera",
      "Articulated skeleton kit in white or silver (Shopify Draft). Stock & repeat shipping unverified.",
      "Esqueleto articulado en blanco o plata (borrador de Shopify). Stock y envío sin verificar.",
      [32.99,599,29.99,28990,109.9],["assets/drop-photo-bones.webp","assets/drop-photo-bones-silver.webp"],
      ["1 skeleton kit","1 kit de esqueleto","Shopify Draft · DSers","Borrador de Shopify · DSers"],
      [choice("white","White","Blanco","assets/drop-photo-bones.webp"),choice("silver","Silver","Plata","assets/drop-photo-bones-silver.webp")]),
    draft("peg-stands","gear","Peg stand set (10 pcs)","Bases con espiga (10 pzs)","DSers Draft · Hold","DSers Borrador · Espera",
      "Ten 3 mm peg display stands in clear, black or mix (Shopify Draft). Fit & repeat shipping unverified.",
      "Diez bases con espiga de 3 mm en transparente, negro o mixto (borrador). Ajuste y envío sin verificar.",
      [14.99,279,13.99,13990,49.9],["assets/drop-photo-discs.webp","assets/drop-photo-discs-black.webp","assets/drop-photo-discs-mix.webp"],
      ["10 peg stands","10 bases con espiga","Shopify Draft · DSers","Borrador de Shopify · DSers"],
      [choice("clear","Clear (10 pcs)","Transparente (10 pzs)","assets/drop-photo-discs.webp"),choice("black","Black (10 pcs)","Negro (10 pzs)","assets/drop-photo-discs-black.webp"),choice("mix","Mix (10 pcs)","Mixto (10 pzs)","assets/drop-photo-discs-mix.webp")]),
    draft("black-bases","gear","Black display bases (10 pcs)","Bases negras (10 pzs)","DSers Draft · Hold","DSers Borrador · Espera",
      "Ten black round display bases (Shopify Draft). Fit & repeat shipping unverified.",
      "Diez bases redondas negras (borrador de Shopify). Ajuste y envío sin verificar.",
      [14.99,279,13.99,13990,49.9],["assets/drop-photo-black-bases.webp"],
      ["10 black bases","10 bases negras","Shopify Draft · DSers","Borrador de Shopify · DSers"]),
    draft("clear-bases","gear","Clear display bases (10 pcs)","Bases transparentes (10 pzs)","DSers Draft · Hold","DSers Borrador · Espera",
      "Ten clear peg display bases (Shopify Draft). Fit & repeat shipping unverified.",
      "Diez bases transparentes con espiga (borrador de Shopify). Ajuste y envío sin verificar.",
      [14.99,279,13.99,13990,49.9],["assets/drop-photo-clear-bases.webp"],
      ["10 clear bases","10 bases transparentes","Shopify Draft · DSers","Borrador de Shopify · DSers"]),
    draft("metal-bracket","gear","Metal posing arm","Brazo metálico","DSers Draft · Hold","DSers Borrador · Espera",
      "Adjustable metal posing arm bracket (Shopify Draft). Fit & repeat shipping unverified.",
      "Brazo metálico ajustable para exhibición (borrador de Shopify). Ajuste y envío sin verificar.",
      [16.99,319,15.99,15990,59.9],["assets/drop-photo-arm.webp","assets/drop-photo-bracket-detail.webp"],
      ["1 metal posing arm","1 brazo metálico","Shopify Draft · DSers","Borrador de Shopify · DSers"]),
    draft("t13-trio-sample","packs","T13 three-pack · RGB (no stand)","Trío T13 · RGB (sin soporte)","DSers Sample · Product ID pending","Muestra DSers · ID producto pendiente",
      "Red, green and black no-stand T13 three-pack. Variant mapped to private cart; Shopify Product ID pending Admin readback.",
      "Trío T13 rojo, verde y negro sin soporte. Variante mapeada a carrito privado; ID de producto pendiente.",
      [52.99,972,39.99,38990,149.9],[],
      ["3 figures · red, green, black","3 figuras · roja, verde y negra","DSers sample variant mapped","Variante de muestra DSers mapeada"],[],
      {packCount:3,productPending:true,diagram:artSvg("team")}),
    {id:"new-joint-kit",type:"figures",group:"drafts",routing:"dsers",unresolved:true,productOnly:true,
      title:text("Jointed model kit","Kit de articulaciones"),tag:text("Unresolved · Variant pending","Sin resolver · Variante pendiente"),
      subtitle:text("Shopify Draft product exists, but its Variant ID is unresolved. Cannot link to Shopify cart yet.","Existe producto borrador en Shopify, pero falta el ID de variante. Aún no enlaza al carrito."),
      prices:null,photos:[],photo:null,choices:[],diagram:artSvg("joint"),
      spec:["1 jointed model kit","1 kit de articulaciones","Shopify Draft (variant unresolved)","Borrador de Shopify (variante sin resolver)",
        "Unresolved: Variant ID and DSers mapping missing — cannot link to cart.","Sin resolver: falta ID de variante y mapeo DSers — no enlaza al carrito."]}
  ];
  const conceptSlugs=new Set(["diy","robot-keychain","transform-kit","arcane-sorcerer","crimson-pyromancer","fantasy-5pack","abyssal-reaper","gilded-claw","trident-seraph","alloy-sentinel"]);
  const concepts=newCollection().filter(c=>conceptSlugs.has(c.id.slice(4))).map(c=>({
    id:c.id,type:c.type,group:"drafts",conceptOnly:true,unresolved:true,routing:"unresolved",
    title:c.title,tag:text("Unresolved · No Shopify product","Sin resolver · Sin producto Shopify"),
    subtitle:c.subtitle,prices:null,photos:[],photo:null,choices:[],diagram:artSvg(c.art),
    spec:[c.title.en,c.title.es,"Research concept · not in Shopify","Concepto en estudio · sin ficha en Shopify",
      "No Shopify product or variant exists yet. Research backlog only.","Aún no existe producto ni variante en Shopify. Solo estudio."]
  }));
  return [...mapped,...concepts];
}
function marketReview(owner){
  const text=(en,es)=>({en,es});
  const ref02Photo=photoURL(characterRecords[1][4]);
  const ref02Choices=[
    ["dark","Dark uniform","Uniforme oscuro"],
    ["grey","Grey pants","Pantalón gris"],
    ["black","Black outfit","Traje negro"],
    ["black1","Black outfit · alt","Traje negro · alt"],
    ["split","Split edition","Edición dividida"]
  ].map(([code,en,es])=>({code,label:text(en,es),photo:ref02Photo,photos:[ref02Photo]}));
  return {
    capsule:capsuleCard(owner),stock:assembledCard(),rates:deliveryRates,
    factory:factoryCards(),
    drafts:draftCards(),
    characters:characterRecords.map(([code,en,es,format,media],i)=>{
      const [look,aspect]=[["White hair","Cabello blanco"],["9L3D · 5 mapped options","9L3D · 5 opciones mapeadas"],["Orange and blue","Naranja y azul"],["Red cape","Capa roja"],["Budget sample · Option 1","Muestra económica · Opción 1"]][i];
      const cmp=owner?compareOptions(code):null;
      const isRef02=code==="ref-02";
      return {
        id:"new-"+code,title:{en,es},format,type:"anime",routing:"dsers",testOnly:true,rightsPending:true,
        productPending:code==="ref-05",
        formatChoice:isRef02,
        choices:isRef02?ref02Choices:[],
        tag:{en:i===3?"Comics · Rights pending":i===4?"Sample · Rights pending":"Anime · Rights pending",es:i===3?"Cómics · Derechos pendientes":i===4?"Muestra · Derechos pendientes":"Anime · Derechos pendientes"},
        prices:code==="ref-05"?[19.99,369,17.99,16990,64.9]:[40.99,759,35.99,36490,142.9],
        subtitle:{en:look+" · "+format,es:aspect+" · "+format},
        spec:[look,aspect,format,format,
          code==="ref-05"?"Personal sample only · authenticity/resale rights, stock & repeat shipping unverified. Variant mapped; Shopify Product ID pending Admin readback.":"Personal sample only · authenticity/resale rights, stock & repeat shipping unverified. Private test cart only.",
          code==="ref-05"?"Solo muestra personal · derechos, stock y envío habitual sin verificar. Variante mapeada; ID de producto pendiente.":"Solo muestra personal · derechos, stock y envío habitual sin verificar. Solo carrito de prueba privado."],
        photo:photoURL(media),photos:[photoURL(media)],...(cmp?{comparison:cmp}:{})
      };
    }),
    ...pricingReview(),owner:!!owner,
    colors:owner?sampleColors.map(([code,en,es,cents,media])=>({code,en,es,cents,limit:sampleLimit[code],photo:photoURL(media)})):[]
  };
}
// Resolve the entire bag against the deployed Shopify catalog. This route has no
// customer fields, order-writing credentials, stock mutations or payment side effects.
export function testQuote({lines,currency,events,member},refs=previewVariants,index=undefined,extras=extraMappings){
  if(!Array.isArray(lines)||!lines.length||lines.length>100||!Object.hasOwn(deliveryRates,currency)||
     !Array.isArray(events)||events.length>offerEvents.length||typeof member!=="boolean")return null;
  const active=offerEvents.filter(ev=>events.includes(ev.id));
  if(active.length!==events.length)return null;
  const [fee,threshold,dec]=deliveryRates[currency],scale=10**dec;
  const slot=Object.keys(deliveryRates).indexOf(currency);
  const setup=marketReview(false);
  const catalog=[...dropCards(firstDropItems(false,index)),...setup.characters,setup.capsule,setup.stock,...setup.factory,...setup.drafts].filter(Boolean);
  const used=new Set(),variants=new Map(),shop=[],labels=new Map(),itemsByVariant=new Map(),extraVariants=new Set(),routes=new Set();
  let subtotal=0,pack=false,shopCents=0;
  for(const line of lines){
    if(!Array.isArray(line)||line.length!==2)return null;
    const [key,q]=line;
    if(typeof key!=="string"||used.has(key)||!Number.isInteger(q)||q<1||q>9)return null;
    used.add(key);
    const [id,code]=key.split("~"),slug=id.slice(4);
    const item=catalog.find(p=>p.id===id);
    if(!item||item.unresolved||!item.prices||key!==id+(code?"~"+code:""))return null;
    const opt=item.choices.find(c=>c.code===code);
    const picks=slug==="figure-kit"&&trioPicks(code,item.choices.filter(c=>!c.count),[2,3,6]);
    const ref02Default=slug==="ref-02"&&code===undefined;
    if(item.choices.length&&!ref02Default?!opt&&!picks:!item.choices.length&&code!==undefined)return null;
    const extraKey=slug==="ref-02"?"ref-02~"+(code||"dark"):slug+(code?"~"+code:"");
    let resolution,fromExtra=false;
    if(item.factoryOwned||item.draftOnly){
      const row=extras?.[extraKey];
      resolution=row?.variant?{variant:row.variant}:null;
      fromExtra=true;
    }else if(item.testOnly){
      const row=extras?.[extraKey];
      if(row?.variant){resolution={variant:row.variant};fromExtra=true;}
      else if(slug==="ref-02"&&(!code||code==="dark"))resolution={variant:refs?.["ref-02"]};
      else if(slug!=="ref-02")resolution={variant:refs?.[slug]};
    }else if(item===setup.stock){
      if(q>opt.limit)return null;
      resolution={variant:refs?.[code]};
      shop.push(code+"."+q);shopCents+=q*sampleColors.find(c=>c[0]===code)[3];
    }else if(item===setup.capsule){
      resolution={variant:capsuleReview[code]};
      shop.push(code+"."+q);shopCents+=q*(code==="four"?1892:433);
    }else resolution=resolveDropOption(slug,code||"default",index);
    if(!resolution)return null;
    routes.add(item.factoryOwned||id==="new-clone-8"?"nss":"dsers");
    for(const row of resolution.components||[resolution]){
      if(!/^[1-9]\d{12,16}$/.test(row.variant))return null;
      variants.set(row.variant,(variants.get(row.variant)||0)+q*(row.quantity||1));
      labels.set(row.variant,key);
      itemsByVariant.set(row.variant,item);
      if(fromExtra)extraVariants.add(row.variant);
    }
    const prices=picks?item.sizes[picks.length]:opt?.prices||item.prices;
    const prod={regular:{[currency]:prices[slot]},promoMarkets:[currency]};
    const quote=quoteUnit(prod,currency,active,member?"qualifying":"signed_out",{emailSignupPct:5,markets:{[currency]:{dec,threshold}}});
    subtotal+=Math.round(quote.finalPrice*scale)*q;
    pack ||= !!picks||opt?.count>1||item.packCount>1;
  }
  const shipping=pack||subtotal>=threshold*scale?0:Math.round(fee*scale);
  const routeList=[...routes].sort(),mixedRouting=routeList.length>1;
  if(supply){
    const blocked=[],pairs=[];
    for(const [variant,qty] of variants){
      const r=stockByVariant.get(variant),key=labels.get(variant),item=itemsByVariant.get(variant);
      if(!r&&!extraVariants.has(variant))return null;
      const isFactory=item?.factoryOwned||key.startsWith("new-clone-8~");
      const reason=item?.testOnly||key.startsWith("new-ref-")?"test":
        isFactory?"factory_oos":
        item?.draftOnly?"draft":
        key==="new-hoodie~black"||r?.stock===0?"stock":
        r?.stock!=null&&qty>r.stock?"quantity":null;
      if(reason)blocked.push({key,reason,available:isFactory||item?.testOnly||item?.draftOnly?0:r?.stock??0,routing:isFactory?"nss":"dsers"});
      pairs.push(variant+":"+qty);
    }
    const serialized=lines.map(([key,q])=>key+":"+q).join(",");
    const result={currency,lines,subtotal,shipping,total:subtotal+shipping,matched:variants.size,blocked,routes:routeList,mixedRouting};
    if(!blocked.length&&!mixedRouting)result.items=serialized;
    if(pairs.length){
      result.sampleItems=serialized;
      result[pairKey]=pairs.join(",");
    }
    return result;
  }
  const native=shop.length===lines.length&&sampleLines(shop.join(","),{colors:sampleColors.map(([c])=>refs?.[c])});
  return {currency,lines,subtotal,shipping,total:subtotal+shipping,matched:variants.size,routes:routeList,mixedRouting,
    ...(native?{shopCents,items:shop.join(",")}:{})};
}
async function orderPreview(req){
  if(req.method!=="POST"||req.headers.get("origin")!==reviewHost||req.headers.get("content-type")!=="application/json"||
     Number(req.headers.get("content-length"))>10000)return denyReview();
  const raw=await req.text();
  if(raw.length>10000)return denyReview();
  let body;
  try{body=JSON.parse(raw)}catch{return denyReview()}
  const result=body&&testQuote(body);
  if(!result||!["quote","finish"].includes(body.step)||result.total!==body.total)
    return new Response(null,{status:422,headers:reviewHeaders});
  if(body.step==="finish")result.receipt="TEST-"+crypto.randomUUID().slice(0,8).toUpperCase();
  return Response.json(result,{headers:reviewHeaders});
}
async function reviewRoute(req,url){
  if(!PREVIEW||url.origin!==reviewHost)return denyReview();
  if(url.pathname==="/try/preview-order"&&!url.search)return orderPreview(req);
  if(url.pathname==="/try/shopify"&&req.method==="GET"&&previewVariants&&url.searchParams.size===2){
    const locale=url.searchParams.get("lang");
    const items=url.searchParams.get("items");
    let pairs;
    if(supply){
      if(!items||items.length>6000||!/^new-[a-z0-9.~-]+:[1-9](?:,new-[a-z0-9.~-]+:[1-9])*$/.test(items))return denyReview();
      const lines=items.split(",").map(entry=>{const [key,n]=entry.split(":");return [key,Number(n)]});
      const quote=testQuote({lines,currency:"USD",events:[],member:false});
      if(!quote||quote.items!==items||quote.blocked.length||quote.mixedRouting)return denyReview();
      pairs=quote[pairKey];
    }else pairs=sampleLines(items,{colors:sampleColors.map(([c])=>previewVariants[c])});
    if(!pairs||!["es","en"].includes(locale))return denyReview();
    return redirectReview(shopBase+"/cart/"+pairs+"?locale="+locale);
  }
  if(url.pathname==="/try/sample-cart"&&req.method==="GET"&&supply&&url.searchParams.size===2){
    const locale=url.searchParams.get("lang");
    const items=url.searchParams.get("items");
    if(!items||items.length>6000||!/^new-[a-z0-9.~-]+:[1-9](?:,new-[a-z0-9.~-]+:[1-9])*$/.test(items)||!["es","en"].includes(locale))return denyReview();
    const lines=items.split(",").map(entry=>{const [key,n]=entry.split(":");return [key,Number(n)]});
    const quote=testQuote({lines,currency:"USD",events:[],member:false});
    if(!quote||quote.sampleItems!==items||!quote[pairKey])return denyReview();
    return redirectReview(shopBase+"/cart/"+quote[pairKey]+"?locale="+locale);
  }
  if(url.pathname==="/try/enter"&&req.method==="POST"&&!url.search){
    const origin=req.headers.get("Origin");
    if(!["null","http://127.0.0.1:56874",reviewHost].includes(origin)||
       req.headers.get("Content-Type")?.split(";")[0]!=="application/x-www-form-urlencoded"||
       !/^[1-9]\d{2,3}$/.test(req.headers.get("Content-Length")||"")||
       Number(req.headers.get("Content-Length"))>1800)return denyReview();
    const data=new URLSearchParams(await req.text());
    const ticket=data.get("ticket");
    if(data.getAll("ticket").length!==1||!await verifyTicket(ticket))return denyReview();
    const view=data.get("view");
    const goto=view==="anime"?"/?lang=en&currency=USD#anime":view==="es"?"/?lang=es&currency=USD#samples":"/?lang=en&currency=USD#samples";
    return redirectReview(reviewPath?reviewPath+goto.slice(1):goto,setReviewCookie(ticket,604800));
  }
  if(req.method!=="GET")return denyReview();
  const session=await ownerSession(req);
  if(!session&&!(supply&&url.pathname==="/try/record"))return denyReview();
  if(url.pathname==="/try/leave"&&!url.search)return redirectReview((reviewPath||"/")+"#new",setReviewCookie("",0));
  const qs=url.searchParams;
  if(url.pathname==="/try/bag"){
    if(qs.size!==2||!["en","es"].includes(qs.get("lang"))||qs.getAll("items").length!==1)return denyReview();
    const cart=sampleLines(qs.get("items"),session);
    if(!cart)return denyReview();
    return redirectReview(shopBase+"/cart/"+cart+"?locale="+qs.get("lang"));
  }
  if(url.pathname==="/try/capsule"){
    const option=qs.get("option"),view=qs.get("view"),lang=qs.get("lang");
    if(!capsuleReview||qs.size!==3||!["single","four"].includes(option)||!["en","es"].includes(lang))return denyReview();
    if(view==="maker")return redirectReview("https://gashapon.jp/products/detail.php?jan_code=4570118246608000");
    const variant=capsuleReview[option];
    if(view==="product")return redirectReview(shopBase+"/products/"+capsuleReview.handle+"?variant="+variant);
    if(view==="checkout")return redirectReview(shopBase+"/cart/"+variant+":1?locale="+lang);
    return denyReview();
  }
  if(url.pathname==="/try/compare"){
    const item=qs.get("item"),source=qs.get("source");
    if(qs.size!==2||!Object.hasOwn(alternatives,item)||!Object.hasOwn(alternatives[item].links,source))return denyReview();
    return redirectReview(alternatives[item].links[source][4]);
  }
  if(url.pathname==="/try/record"){
    const slug=qs.get("item"),option=qs.get("option");
    if(qs.size!==2||!slug||!option||!/^[a-z0-9-]{3,24}$/.test(slug)||!/^[a-z0-9.-]{1,12}$/.test(option))return denyReview();
    const character=characterRecords.findIndex(([id])=>id===slug);
    const target=character>=0 && option==="default" ? session?.records[character] : null;
    const r=supply?storeRecord(slug,option):target?{product:target[0],variant:target[1]}:resolveDropOption(slug,option);
    if(!r?.product||!r.variant||r.components)return denyReview();
    return redirectReview("https://admin.shopify.com/store/nmx7ht-xp/products/"+r.product+"/variants/"+r.variant);
  }
  return denyReview();
}

// Browser code used only in the first review build. It has no direct access to IDs, keys or orders.
function sampleUI({$,tr,panel,cart,bag,summary,review,footer,currency,lang,setup,show,dialog,resetLink,showDetails,wish,photoTag,refreshBag,byId,chosenText,render}){
  const {owner,characters,pricing}=setup;
  const cloneCard=byId.get("new-clone-8");
  if(cloneCard){cloneCard.group="factory";cloneCard.factoryOwned=true;cloneCard.routing="nss";}
  const route=pricing?location.pathname.replace(/\/$/,""):"";
  const open=(href,text,cls="sub-action")=>'<a class="'+cls+'" href="'+route+href+'" rel="noopener noreferrer" target="_blank">'+text+' ↗</a>';
  const extraTabs=()=>({factory:tr("Factory · NSS","Fábrica · NSS"),drafts:tr("Drafts / Hold","Borradores / Espera")});
  const usd=c=>"US$"+(c/100).toFixed(2);
  const parts=(p,code)=>code?.startsWith("pick.")?code.slice(5).split("."):[code||"default"];
  const lookup=(p,code)=>pricing?.rows[p.id.slice(4)+(code==="default"?"":"~"+code)];
  function selectedCost(p,code){
    const codes=parts(p,code),rows=codes.map(c=>lookup(p,c));
    if(!pricing?.date||rows.some(row=>!row))return null;
    const mx=currency()==="MXN",field=mx?"mxUnit":"unit";
    const unit=rows.every(r=>r[field])?rows.reduce((n,r)=>n+r[field],0):null;
    let basis=rows.every(r=>r.basis===rows[0].basis)?rows[0].basis:"feed";
    if(mx&&basis!=="owned"&&basis!=="pending")basis=unit?"mxList":"pending";
    const freight=rows.length===1?(currency()==="MXN"?rows[0].mxFreight:currency()==="USD"?rows[0].freight:null):null;
    const counts=new Map();
    for(const c of codes)counts.set(c,(counts.get(c)||0)+1);
    const stock=rows.every(r=>Number.isInteger(r.stock))?Math.min(...[...counts].map(([c,n])=>Math.floor(lookup(p,c).stock/n))):null;
    return {unit,basis,freight,counts,stock,quote:rows.length===1?rows[0].quote:null};
  }
  const caption=b=>({
    regular:tr("Regular item price","Precio habitual"),
    feed:tr("DSers item quote","Cotización DSers"),
    import:tr("Import estimate","Costo estimado"),
    list:tr("Regular listing reference","Referencia de lista"),
    mxList:tr("Mexico item reference","Referencia en México"),
    owned:tr("Our inventory","Inventario propio"),
    pending:tr("Repeat price pending","Precio habitual pendiente")
  })[b];
  const isFactory=p=>!!p.factoryOwned||p.id==="new-clone-8";
  const unavailable=(p,code)=>isFactory(p)||!!p.draftOnly||!!p.unresolved||(p.id==="new-hoodie"&&code==="black")||lookup(p,code)?.stock===0;
  const testBagOnly=(p,code)=>!!pricing&&(p.testOnly||unavailable(p,code));
  function cartStatus(p,code){
    if(!pricing)return "";
    if(p.unresolved)return '<div class="cart-status unresolved" data-review-only>'+tr("Unresolved · No Shopify variant yet","Sin resolver · Sin variante en Shopify")+'</div>';
    if(p.testOnly)return '<div class="cart-status test" data-review-only>'+tr("DSers · Personal sample · Rights pending","DSers · Muestra personal · Derechos pendientes")+'</div>';
    if(isFactory(p))return '<div class="cart-status unavailable" data-review-only>'+tr("NextSmartShip (Factory) · 0 stock","NextSmartShip (Fábrica) · 0 existencias")+'</div>';
    if(p.draftOnly)return '<div class="cart-status unavailable" data-review-only>'+tr("DSers Draft · Stock & repeat unverified","Borrador DSers · Stock y envío sin verificar")+'</div>';
    if(p.rightsPending)return '<div class="cart-status test" data-review-only>'+tr("DSers · Rights & MX repeat unverified","DSers · Derechos y envío MX sin verificar")+'</div>';
    if(unavailable(p,code))return '<div class="cart-status unavailable" data-review-only>'+tr("DSers · Out of stock","DSers · Sin existencias")+'</div>';
    if((p.id==="new-hoodie"&&code==="red")||(p.id==="new-multicolor"&&code==="surprise"))return '<div class="cart-status linked" data-review-only>'+tr("DSers · Shopify test · Repeat rate unverified","DSers · Prueba Shopify · Tarifa sin verificar")+'</div>';
    return '<div class="cart-status linked" data-review-only>'+tr("DSers · Shopify checkout","DSers · Pago en Shopify")+'</div>';
  }
  function costTag(p,code){
    const price=selectedCost(p,code);
    if(!price||p.testOnly||p.unresolved||(!price.unit&&unavailable(p,code)))return "";
    const landed=price.unit&&price.freight!=null;
    const label=landed?(price.basis==="regular"?tr("Regular + shipping","Habitual + envío"):
      price.basis==="feed"?tr("DSers + shipping","DSers + envío"):
      price.basis==="mxList"?tr("MX est. incl. shipping","Est. MX con envío"):tr("Est. incl. shipping","Est. con envío"))+" · "+usd(price.unit+price.freight):
      price.unit?caption(price.basis)+" · "+usd(price.unit)+(!["USD","MXN"].includes(currency())?tr(" (US)"," (EE. UU.)"):""):caption(price.basis);
    const current=landed&&price.quote&&currency()==="USD"?'<br>'+tr("DSers + shipping","DSers + envío")+" · "+usd(price.quote+price.freight):"";
    return '<div class="cost-tag" data-review-only>'+label+current+'</div>';
  }
  function records(p,choice){
    if(!pricing&&(!owner||p===setup.capsule||p===setup.stock))return "";
    if(p.unresolved){
      const msg=p.productOnly?tr("Shopify Draft product exists · Variant ID unresolved (cart link disabled).","Producto borrador en Shopify · ID de variante sin resolver (carrito desactivado)."):
        tr("No Shopify product or variant exists yet. Research backlog only.","Aún no existe producto ni variante en Shopify. Solo estudio.");
      return '<section class="supply-box" data-review-only><div class="supply-head"><b>'+tr("Unresolved catalog record","Ficha sin resolver")+'</b><span>'+tr("Hold","Espera")+'</span></div><p>'+msg+'</p></section>';
    }
    const price=selectedCost(p,choice),codes=[...new Set(parts(p,choice))];
    const routeTag=isFactory(p)?tr("NextSmartShip · Owned factory (0 stock)","NextSmartShip · Fábrica propia (0 stock)"):
      p.testOnly?tr("DSers · Personal sample · Rights pending","DSers · Muestra personal · Derechos pendientes"):
      p.draftOnly?tr("DSers · Shopify Draft / Hold","DSers · Borrador / Espera"):
      p.rightsPending?tr("DSers · Unlisted · Rights & MX repeat pending","DSers · No listado · Derechos y envío MX pendientes"):
      unavailable(p,choice)?tr("DSers · Out of stock","DSers · Sin existencias"):
      pricing?tr("DSers · Shopify Unlisted","DSers · Shopify solo con enlace"):tr("Draft","Borrador");
    const links=p.productPending?'<span>'+tr("Variant mapped to cart · Product ID pending Admin readback","Variante mapeada al carrito · ID de producto pendiente")+'</span>':
      codes.map(c=>open("/try/record?item="+p.id.slice(4)+"&amp;option="+c,tr("Shopify record","Ficha de Shopify")+
      (codes.length>1?" · "+(p.choices.find(a=>a.code===c)?.label[lang()]||""):""))).join("");
    const lineKey=p.id+(choice?"~"+choice:"")+":1";
    const directCart=pricing?open((testBagOnly(p,choice)?"/try/sample-cart":"/try/shopify")+"?lang="+lang()+"&amp;items="+encodeURIComponent(lineKey),
      testBagOnly(p,choice)?tr("Private Shopify sample cart (1×)","Carrito de prueba Shopify (1×)"):tr("Open Shopify cart (1×)","Abrir carrito Shopify (1×)")):"";
    const state='<div class="review-map"><span>'+routeTag+'</span>'+links+directCart+'</div>';
    if(!price)return '<section class="supply-box" data-review-only><div class="supply-head"><b>'+(isFactory(p)?tr("NextSmartShip · Factory SKU","NextSmartShip · SKU Fábrica"):tr("DSers · Shopify Linkage","DSers · Enlace Shopify"))+'</b><span>'+tr("Private test","Prueba privada")+'</span></div>'+state+'</section>';
    const {unit,freight,basis,counts,stock,quote}=price;
    const us=currency()==="USD",mx=currency()==="MXN",listed=basis==="list"||basis==="import"||basis==="mxList";
    const costLine=(label,num)=>'<div class="supply-row"><span>'+label+'</span><b>'+num+'</b></div>';
    const pending=tr("Unconfirmed","Sin confirmar");
    const rows=unit?costLine(caption(basis)+(us||mx?"":tr(" · US"," · EE. UU.")),usd(unit)):"";
    const totals=unit&&(us||mx)&&freight!=null?costLine(listed?tr("Budget with shipping","Presupuesto con envío"):tr("Item + shipping","Artículo + envío"),usd(unit+freight)):"";
    const compareRate=quote&&us?costLine(tr("Current DSers item quote","Cotización actual de DSers"),usd(quote))+
      (freight!=null?costLine(tr("DSers quote + shipping","Cotización DSers + envío"),usd(quote+freight)):""):"";
    const lane=mx?"Aguascalientes, MX":us?"Alabama, US":null;
    const shipping=costLine(lane?tr("Shipping to ","Envío a ")+lane:tr("Supplier shipping","Envío del proveedor"),freight!=null?usd(freight):pending);
    const breakdown=parts(p,choice).length>1?[...counts].map(([c,n])=>{const row=lookup(p,c),item=mx?row.mxUnit:row.unit;return (p.choices.find(a=>a.code===c)?.label[lang()]||"")+" × "+n+(item?" · "+usd(n*item):"")}).join(" / "):"";
    const stockNote=us&&!p.testOnly&&stock>0&&stock<10?tr("Last check · "+stock+" available","Última consulta · "+stock+" disponibles"):"";
    const caution=basis==="mxList"?tr("Mexico listing in USD. Excludes one-time deals and additional taxes. Confirm the DSers price when ordering.","Precio de lista en México en USD. Sin ofertas de primera compra ni impuestos adicionales. Confirma el precio en DSers al pedir."):
      basis==="regular"?tr("Before tax. No first-order offers.","Antes de impuestos. Sin ofertas de primera compra."):
      basis==="list"?tr("Welcome deal excluded. Confirm this option’s repeat rate.","Sin oferta de bienvenida. Falta confirmar el precio habitual de esta opción."):
      basis==="owned"?tr("Our warehouse variant. No supplier substitution.","Variante de nuestro almacén. Sin sustituciones."):
      basis==="import"?tr("Estimate from the imported cost. Regular price unconfirmed.","Estimación del costo importado. Precio habitual sin confirmar."):
      basis==="pending"?tr("No verified repeat quote for this option.","Sin cotización habitual verificada para esta opción."):
      tr("Supplier feed before tax. Repeat rate unconfirmed.","Costo del proveedor antes de impuestos. Precio habitual sin confirmar.");
    return '<section class="supply-box" data-review-only aria-live="polite">'+
      '<div class="supply-head"><b>'+(basis==="owned"?caption(basis):tr("AliExpress · Supplier cost","AliExpress · Costo del proveedor"))+'</b><span>'+pricing.date+'</span></div>'+
      (breakdown?'<p>'+breakdown+'</p>':"")+rows+(basis==="owned"?"":shipping+totals+compareRate)+
      '<p>'+caution+(!us&&!mx&&unit&&basis!=="owned"?" "+tr("US item price only. Local item price pending.","Precio del artículo en EE. UU. Falta el precio local."):"")+'</p>'+
      (freight!=null?'<p>'+tr("Tracked shipping for one listing unit. Final cost may vary.","Envío con rastreo de una unidad de la publicación. El costo final puede variar.")+'</p>':"")+
      (stockNote?'<p>'+stockNote+'</p>':"")+state+'</section>';
  }
  function compare(p){
    if(!owner||!p.comparison)return "";
    const {model,links}=p.comparison;
    const rows=links.map(r=>open("/try/compare?item="+p.id.slice(4)+"&amp;source="+r.kind,
      '<span><b>'+r.store+'</b><small>'+r[lang()]+'</small></span><strong>'+r.price+'</strong>',"alt-row")).join("");
    return '<section class="alt-compare"><small>'+tr("OWNER · PRICE CHECK","PRIVADO · PRECIOS")+'</small><h3>'+model+'</h3><p>'+
      tr("Different figure from the one pictured. Retail prices only. No supplier cost or fulfillment confirmed.","Figura distinta de la foto. Precios al público. Costo y envío del proveedor sin confirmar.")+
      '</p>'+rows+'<p>'+tr("Checked Dec 26, 2026","Consulta del 26 dic 2026")+'</p></section>';
  }
  // Owner-only local data is held in this tab's memory. No upload or persistent storage.
  const acceptsLocal=!!pricing&&!pricing.date;
  let localMessage="";
  const inputBox=()=>!acceptsLocal?"":pricing.date?
    '<button class="open-shop" data-hide-costs>'+tr("Hide costs","Ocultar costos")+' ×</button>':
    '<label class="load-costs">'+tr("Load costs","Cargar costos")+'<input type="file" accept=".json,application/json" data-local-costs></label>';
  const onShelf=()=>'<div class="sample-tools"><button data-ref-tab>'+tr("Anime + comics","Anime y cómics")+' <b>'+String(characters.length+(setup.capsule?1:0)).padStart(2,'0')+'</b></button>'+
    '<button data-factory-tab>'+tr("Factory · NSS","Fábrica · NSS")+' <b>'+String((setup.factory?.length||0)+1).padStart(2,'0')+'</b></button>'+
    '<button data-drafts-tab>'+tr("Drafts / Hold","Borradores")+' <b>'+String(setup.drafts?.length||0).padStart(2,'0')+'</b></button>'+inputBox()+'</div>'+
    (localMessage?'<p role="status" class="file-help">'+localMessage+'</p>':"");
  const keys=Object.keys(pricing?.rows||{});
  if(acceptsLocal)document.addEventListener("change",async e=>{
    if(!e.target?.matches?.("input[data-local-costs]"))return;
    const file=e.target.files?.[0];
    if(!file)return;
    try{
      if(file.size>65536)throw Error();
      const data=JSON.parse(await file.text());
      if(!/^\d{4}-\d\d-\d\d$/.test(data?.date)||typeof data.date!=="string"||
        !data.rows||Object.keys(data.rows).length!==keys.length)throw Error();
      const next={};
      for(const key of keys){
        const r=data.rows[key];
        if(!r||!["regular","feed","list","import","owned","pending"].includes(r.basis))throw Error();
        const clean={basis:r.basis};
        for(const f of ["unit","quote","freight","mxFreight","sample","mxUnit"]){
          if(f==="mxUnit"&&r[f]===undefined){clean[f]=null;continue;}
          if(r[f]!==null&&(!Number.isSafeInteger(r[f])||r[f]<0||r[f]>1000000))throw Error();
          clean[f]=r[f];
        }
        next[key]=clean;
      }
      pricing.rows=next;pricing.date=data.date;
      localMessage=tr("US and Mexico costs in USD · this tab only · ","Costos de EE. UU. y México en USD · solo en esta pestaña · ")+pricing.date;
    }catch{
      localMessage=tr("Choose the local M13_local_prices.json file for this collection.","Elige el archivo local M13_local_prices.json de esta colección.");
    }
    render();
  });
  function click(el,present,openById,openFilter){
    if(acceptsLocal&&"hideCosts" in el.dataset){
      pricing.date=null;pricing.rows=Object.fromEntries(keys.map(k=>[k,{}]));localMessage="";render();return true;
    }
    if("refTab" in el.dataset){openFilter("anime");return true;}
    if("factoryTab" in el.dataset){openFilter("factory");return true;}
    if("draftsTab" in el.dataset){openFilter("drafts");return true;}
    return false;
  }
  async function checkBag(bill,step){
    const response=await fetch(route+"/try/preview-order",{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({...bill.payload,step}),signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error();
    const result=await response.json();
    if(result.total!==bill.payload.total||result.currency!==currency()||JSON.stringify(result.lines)!==JSON.stringify([...cart]))throw Error();
    return result;
  }
  function bagCost(bill){
    if(!pricing?.date||!["USD","MXN"].includes(currency()))return "";
    const mx=currency()==="MXN";
    let items=0,shipping=0,units=0,quoted=true,current=0;
    for(const [key,q] of bill.payload.lines){
      const [id,code]=key.split("~"),p=byId.get(id);
      const price=p&&selectedCost(p,code);
      if(!price?.unit||testBagOnly(p,code)||price.stock===0)return "";
      items+=price.unit*q;
      current+=(mx?price.unit:price.quote||price.unit)*q;
      units+=q;
      if(price.freight==null)quoted=false;
      else shipping+=price.freight*q;
    }
    if(!items)return "";
    const exact=quoted&&units===1;
    const title=tr("Supplier budget","Presupuesto del proveedor")+" · "+(mx?"MX":"US");
    const feed=current!==items?'<p>'+tr("With current DSers rates","Con las tarifas actuales de DSers")+" · "+usd(current+(exact?shipping:0))+
      (exact?tr(" incl. shipping"," con envío"):tr(" for items only"," solo por los artículos"))+'</p>':"";
    const info=exact?tr("Items","Artículos")+" "+usd(items)+" + "+tr("tracked shipping","envío con rastreo")+" "+usd(shipping):
      tr("Items only. Confirm combined shipping before ordering.","Solo artículos. Confirma el envío combinado antes de pedir.");
    return '<section class="supply-box" data-review-only><div class="supply-head"><b>'+title+'</b><b>'+usd(items+(exact?shipping:0))+'</b></div><p>'+info+'</p>'+feed+'<p>'+
      tr("Before additional tax. One-time deals excluded.","Sin impuestos adicionales ni ofertas de primera compra.")+'</p></section>';
  }
  function sampleSubtotal(bill){
    if(!pricing?.date||currency()!=="USD")return null;
    let sum=0;
    for(const [key,q] of bill.payload.lines){
      const [id,code]=key.split("~"),p=byId.get(id);
      for(const c of parts(p,code)){
        const rate=lookup(p,c)?.sample;
        if(!rate)return null;
        sum+=rate*q;
      }
    }
    return sum;
  }
  async function showShopify(bill,button){
    if(!pricing&&!bill.payload.lines.every(([key])=>key.startsWith("new-assembled~")||key.startsWith("new-capsule-03~")))return;
    button.textContent=tr("Simulated test checkout","Simulación local")+" · "+bill.amount;
    const area=panel.querySelector(".totals");
    const insert=(html,cls="")=>area.insertAdjacentHTML("afterend",'<section class="direct-shop '+cls+'">'+html+'</section>');
    try{
      const result=await checkBag(bill,"quote");
      if(!button.isConnected)return;
      const routeLabel=result.mixedRouting?tr("Fulfillment: Mixed (NextSmartShip + DSers — separate locations!)","Envío: Mixto (NextSmartShip + DSers — almacenes distintos)"):
        result.routes?.[0]==="nss"?tr("Fulfillment: NextSmartShip (Owned factory · 0 stock)","Envío: NextSmartShip (Fábrica propia · 0 stock)"):
        tr("Fulfillment: DSers (AliExpress)","Envío: DSers (AliExpress)");
      if(!result.items){
        const issues=(result.blocked||[]).map(({key,reason,available})=>{
          const [id,code]=key.split("~"),p=byId.get(id),option=chosenText(p,code);
          const message=reason==="test"?tr("personal sample · rights & repeat shipping pending","muestra personal · derechos y envío sin verificar"):
            reason==="factory_oos"?tr("NextSmartShip factory · 0 stock received","fábrica NextSmartShip · 0 existencias recibidas"):
            reason==="draft"?tr("DSers Draft · stock & repeat shipping unverified","borrador DSers · stock y envío sin verificar"):
            reason==="stock"?tr("out of stock","sin existencias"):
            tr("only "+available+" available","disponibles "+available);
          return '<p><b>'+p.title[lang()]+(option?" · "+option:"")+'</b> — '+message+'</p>';
        }).join("");
        const mixNote=result.mixedRouting?'<p><b>'+tr("Mixed fulfillment basket","Bolsa con envío mixto")+'</b> — '+tr("Contains both NextSmartShip factory and DSers items (splits shipment / shipping rules).","Combina artículos de fábrica NextSmartShip y de DSers (divide envío).")+'</p>':"";
        const sampleLink=result.sampleItems?'<a class="cta wide sample-cart-btn" target="_blank" rel="noopener noreferrer" href="'+route+'/try/sample-cart?lang='+lang()+'&amp;items='+encodeURIComponent(result.sampleItems)+'">'+tr("Open private Shopify test/sample cart","Abrir carrito privado de prueba en Shopify")+' ↗</a>'+
          '<p>'+tr("Authorized testing / personal-sample route only · Store password required · Live Shopify prices & shipping apply · Stop before payment.","Solo ruta autorizada de prueba / muestra personal · Requiere contraseña de tienda · Aplican precios y envíos reales de Shopify · Detenerse antes del pago.")+'</p>':"";
        insert('<b>'+tr("Not publicly sellable — private test cart only","No disponible para venta pública — solo prueba privada")+'</b><p class="route-pill">'+routeLabel+'</p>'+mixNote+issues+sampleLink,"hold");
        return;
      }
      const target=route+"/try/shopify?lang="+lang()+"&amp;items="+encodeURIComponent(result.items);
      insert('<p class="route-pill">'+routeLabel+'</p><p>'+tr("Live Shopify line-item prices, shipping, and tax apply on the Shopify checkout page. Preview timers/discounts are simulated unless configured in Shopify Admin.","En la página de pago de Shopify aplican precios, envío e impuestos reales de Shopify. Los descuentos de la vista previa son simulados salvo configuración en Shopify.")+'</p>'+
        '<a class="cta wide" target="_blank" rel="noopener noreferrer" href="'+target+'">'+tr("Checkout with Shopify","Pagar con Shopify")+' ↗</a>'+
        '<p>'+tr("Store access required. Paying there places a real order — stop before payment during testing.","Requiere acceso a la tienda. Pagar ahí genera un pedido real — detente antes del pago al probar.")+'</p>');
    }catch{
      if(button.isConnected)insert('<p>'+tr("Couldn’t check Shopify. Reopen your bag to retry.","No se pudo consultar Shopify. Abre tu bolsa para reintentar.")+'</p>',"hold");
    }
  }
  function checkout(bill,result){
    resetLink("checkout",true);
    const dest=({USD:["United States","Estados Unidos","Test City","CA","90210"],MXN:["Mexico","México","Ciudad de México","CDMX","06000"],EUR:["Spain","España","Madrid","Madrid","28001"],CLP:["Chile","Chile","Santiago","RM","8320000"],PEN:["Peru","Perú","Lima","Lima","15001"]})[currency()];
    const field=(label,id,type="text")=>'<label>'+label+'<input id="test-'+id+'" type="'+type+'" required maxlength="100" autocomplete="off" '+(type==="text"?'pattern=".*\\S.*"':"")+'></label>';
    show('<div class="inner checkout shop-panel"><small>MISIÓN13 / '+tr("TEST","PRUEBA")+'</small><h2 id="panel-title">'+tr("Checkout","Finalizar compra")+'</h2>'+
      '<button class="edit" data-edit>← '+tr("Edit bag","Editar bolsa")+'</button>'+bill.rows+bill.totals+
      '<form id="delivery-test" autocomplete="off"><h3>'+tr("Contact and delivery","Contacto y envío")+'</h3><p class="fine">'+tr("Use sample details. They stay on this screen.","Usa datos de ejemplo. Solo se verán en esta pantalla.")+'</p>'+
      '<button type="button" class="edit" data-fill>'+tr("Fill sample address","Usar datos de ejemplo")+'</button>'+
      field(tr("Email","Correo electrónico"),"email","email")+field(tr("Full name","Nombre completo"),"name")+
      '<div class="dest">'+tr(dest[0],dest[1])+' · '+currency()+'</div>'+field(tr("Address","Dirección"),"street")+field(tr("City","Ciudad"),"city")+
      '<div class="split">'+field(tr("State / region","Estado / región"),"state")+field(tr("Postal code","Código postal"),"zip")+'</div>'+
      '<h3>'+tr("Payment","Pago")+'</h3><div class="test-card">✓ &nbsp;'+tr("Test card · No payment required","Tarjeta de prueba · Sin cobro")+'</div>'+
      footer()+'<button type="submit" class="cta wide">'+tr("Place test order","Confirmar pedido de prueba")+' · '+bill.amount+'</button></form></div>');
    panel.querySelector("[data-fill]").onclick=()=>{
      [tr("demo@mision13.com","prueba@mision13.com"),"Alex Demo",tr("123 Example St","Calle Ejemplo 123"),...dest.slice(2)].forEach((s,i)=>$("#test-"+["email","name","street","city","state","zip"][i]).value=s);
    };
    $("#delivery-test").onsubmit=e=>{e.preventDefault();runCart("finish",e.target.querySelector('[type="submit"]'),bill)};
  }
  let cartRun=0;
  async function runCart(step,btn,before){
    const bill=summary(),token=++cartRun;
    if((before&&JSON.stringify(before.payload)!==JSON.stringify(bill.payload))||String(bill.payload.total)!==panel.dataset.total){
      review();$("#cart-error").textContent=tr("Your total changed. Review your bag.","Cambió el total. Revisa tu bolsa.");return;
    }
    const label=btn.textContent;
    btn.disabled=true;btn.textContent=tr("Checking your bag…","Revisando tu bolsa…");
    try{
      const result=await checkBag(bill,step);
      if(token!==cartRun||!dialog.open||!btn.isConnected)return;
      if(step==="quote"){checkout(bill,result);return}
      if(!/^TEST-[0-9A-F]{8}$/.test(result.receipt))throw Error();
      const receipt='<div class="inner shop-panel checkout"><small>MISIÓN13 / '+result.receipt+'</small><h2 id="panel-title">'+tr("Test order confirmed","Pedido de prueba confirmado")+'</h2>'+
        '<p class="positive">'+tr("Nothing charged, shipped or emailed.","Sin cobro, envío ni correo.")+'</p>'+bill.rows+bill.totals+
        '<button class="cta wide" data-back>'+tr("Continue shopping","Seguir comprando")+'</button></div>';
      try{sessionStorage.setItem("m13-latest-test",JSON.stringify({receipt:result.receipt,...bill.payload}))}catch{}
      cart.clear();bag();resetLink("bag",true);show(receipt);
    }catch{
      if(btn.isConnected&&$("#cart-error"))$("#cart-error").textContent=tr("Couldn’t verify this bag. Your items are saved. Please retry.","No se pudo verificar la bolsa. Conservamos tus artículos. Vuelve a intentarlo.");
    }finally{btn.disabled=false;btn.textContent=label}
  }
  return {onShelf,extraTabs,costTag,cartStatus,testBagOnly,bagCost,showShopify,runCart,cancel:()=>{cartRun++},records:(p,c)=>records(p,c)+compare(p),click};
}

const sampleStyles=`
.load-costs{position:relative;display:inline-flex;align-items:center;padding:9px 13px;color:#abdbcb;border:1px solid #37564b;border-radius:12px;font:650 13px/1.45 system-ui;background:#13231f;overflow:hidden;cursor:pointer}
.load-costs input{position:absolute;inset:0;width:100%;height:100%;cursor:pointer;opacity:0}.load-costs:focus-within{outline:2px solid #81d8b4;outline-offset:3px}.file-help{color:#a4d5c3;font-size:13px;overflow-wrap:anywhere;margin:4px 0 10px}
.cart-status{display:flex;align-items:center;gap:6px;margin:6px 0 9px;color:#b7e6d0;font:600 12px/1.35 system-ui;overflow-wrap:anywhere}
.cart-status:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.cart-status.unavailable{color:#ffc688}.cart-status.test{color:#c9c7e7}.cart-status.unresolved{color:#fca5a5}
.route-pill{display:inline-block;padding:4px 9px;border-radius:8px;background:#19202b;border:1px solid #354155;color:#dbe4f3!important;font:650 12px/1.35 system-ui!important;margin:6px 0 8px!important}
.direct-shop.hold a.sample-cart-btn{background:#f5c16c;color:#1b1408;margin-top:10px}
.cost-tag{margin:6px 0 10px;color:#a6d6c1;font:600 11px/1.4 system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.supply-box{margin:10px 0 13px;padding:12px 14px 6px;background:#101c1c;border:1px solid #264b43;border-radius:14px;color:#dbede8;font:500 13px/1.45 system-ui;font-variant-numeric:tabular-nums}
.supply-row,.supply-head{display:flex;gap:5px 12px;flex-wrap:wrap;align-items:baseline;justify-content:space-between;margin:4px 0}
.supply-box .supply-head{color:#91e9c2;font-size:13px;margin-top:0}.supply-head span{font-size:11px;color:#adbec0}
.supply-box p{font-size:12px;color:#afc8c2;margin:5px 0;overflow-wrap:anywhere}
.supply-box .review-map{border-top:1px solid #ffffff1c;padding-top:8px;margin:8px 0 2px;justify-content:space-between}
.supply-box .sub-action{background:transparent;color:#b9f3df;border:1px solid #45625a;padding:8px 10px;border-radius:9px;text-decoration:none}
.direct-shop.hold{background:#211c18;border-color:#695435;color:#ffc78c}.direct-shop.hold p{color:#e2d6cb}
.direct-shop{background:#12231e;border:1px solid #306c56;border-radius:14px;padding:10px 14px;margin-top:20px}
.direct-shop a.cta{display:flex;text-decoration:none;background:#c6f8d4;color:#102319;box-sizing:border-box}
.direct-shop p{margin:10px 0;color:#cde5dc;line-height:1.4;font-size:13px}
.checkout .direct-shop .bill{font-size:14px;gap:8px;flex-wrap:wrap}

.checkout .variant,.checkout .dest{color:#c5c9d2;line-height:1.5;margin:4px 0;font-size:13px;overflow-wrap:anywhere}
.checkout .item>div:nth-child(2){min-width:0;flex:1}.checkout .item>b{white-space:nowrap}
.checkout .totals{margin:18px 0}.checkout .bill{font-variant-numeric:tabular-nums;justify-content:space-between;margin:8px 0;font-size:14px}
.checkout .positive{color:#80e7bc}.checkout .grand{padding-top:14px;border-top:1px solid #ffffff20;font-weight:700;font-size:19px}
.checkout h2{padding-right:24px}.checkout h3{margin:25px 0 10px;font-size:20px}.checkout .continue,.checkout .edit,.native summary{cursor:pointer;color:#eee;font-size:14px;background:none;border:none;min-height:40px;text-decoration:underline;text-underline-offset:4px;padding:6px 0}
.checkout .continue{display:block;margin:4px auto}.checkout .cta{justify-content:center;min-height:50px;width:100%;font-size:16px;line-height:1.3}
.checkout .cta:disabled{opacity:.65}.checkout label{display:block;font-size:13px;margin:10px 0;min-width:0}
.checkout input,.checkout .test-card,.checkout .dest{display:block;width:100%;box-sizing:border-box;padding:12px 13px;border-radius:10px;font:16px/1.4 system-ui;background:#101217;border:1px solid #454953;color:white;margin-top:5px}
.checkout input:focus{outline:2px solid #ff737e}.checkout .split{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.checkout .test-card{font-size:14px;border-color:#40745e;background:#142822;color:#adf5ce}
#cart-error:not(:empty){color:#ffb1ac;margin:14px 0}.checkout .fine,.native p{font-size:13px;color:#c6cbd3;line-height:1.5}.native{border-top:1px solid #ffffff20;padding-top:10px}.native[open]{padding-bottom:14px}

.checkout-summary{padding:clamp(16px,4vw,30px)}.guest-line{display:grid;grid-template-columns:clamp(48px,13vw,76px) 1fr auto;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #383c45;font-size:clamp(13px,3.5vw,16px)}
.guest-line img{display:block;width:100%;aspect-ratio:1;object-fit:contain;border-radius:10px;background:white}.guest-line span{display:block;font-size:13px;color:#bec2cb;line-height:1.35;margin-top:5px}.checkout-summary .guest-info{font:500 13px/1.45 Inter,sans-serif;color:#c2c5ce;margin:13px 0}.guest-total{padding-top:12px;border-top:1px solid #383c45}.checkout-summary a.cta{display:flex;align-items:center;justify-content:center;min-height:52px;font-size:17px}
.sample-tools,.review-map,.sample-presets,.sample-row,.related-ref{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sample-tools{margin:14px 0 12px}#mode[hidden]{display:none}.sample-tools button,.sub-action,.sample-presets button,.sample-cross,.go-back{font:650 13px Inter,system-ui;text-decoration:none;padding:10px 13px;border-radius:11px;border:1px solid #353946;background:#1e222d;color:#f9fafd;min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:7px}
.sample-tools button:hover,.sample-presets button:hover,.sample-cross:hover,.sub-action:hover{border-color:#f0747e}
.sample-tools b{font-size:11px;color:#ff8890}.sample-tools .open-shop,.sample-cross{background:#102e25;color:#aff6d0;border-color:#30624a}
.review-map{font:650 12px Inter,system-ui;margin:8px 0 10px;color:#b9c4d8}.sub-action{font-size:12px}
.cap-owner{margin:14px 0 6px;padding:14px 15px;background:#101f1b;border:1px solid #254b3c;border-radius:14px}.cap-owner small{color:#9ce6c0}.cap-owner p{font:500 12px/1.45 Inter,system-ui;color:#d3dfd9;margin:7px 0}.cap-owner .sample-cross{width:100%;text-align:center;margin:0}.cap-owner .review-map{margin:8px 0}
#grid .ref-card{background:linear-gradient(155deg,#1b1e27,#11141b);display:flex;flex-direction:column}
#grid .ref-card .card .picture{aspect-ratio:1.03}#grid .ref-card .picture img{background:#fff;object-fit:contain}
#grid .ref-card .tile{margin-top:auto}.review-label{color:#f9cc86;background:#2e241b;padding:12px;border-radius:10px;font:650 12px/1.4 Inter,system-ui;margin:8px 0 12px}
.ref-card .tile .cta{color:#eaedf5;background:#2e3341}.ref-card .tile .cta:hover{background:#41485a}
.alt-compare{margin:15px 0 8px;padding:14px;border-radius:14px;border:1px solid #333b4e;background:#171c26}.alt-compare h3{font-size:19px;letter-spacing:-.02em;margin:7px 0 0}.alt-compare p{color:#b4bed0;font:450 12px/1.4 Inter,system-ui;margin:6px 0 10px}.alt-compare p:last-child{margin:8px 0 0;font-size:11px}.alt-row{display:flex;align-items:center;gap:6px;min-height:46px;border-top:1px solid #313847;text-decoration:none;font:550 13px/1.35 Inter,system-ui;color:#f5f7fc;padding:7px 0}.alt-row>span{min-width:0;flex:1}.alt-row b{display:block}.alt-compare .alt-row small{display:block;font:450 11px/1.4 Inter,system-ui;text-transform:none;letter-spacing:0;color:#bcc7d6;margin:2px 0 0}.alt-row strong{color:#a8e7d0;white-space:nowrap;font-size:13px}.alt-row:hover b{text-decoration:underline}
.related-ref{align-items:start;flex-wrap:nowrap;gap:9px;margin:12px 0 22px}.related-ref button{flex:1;text-align:left;font-size:12px;line-height:1.25}
.related-ref img{width:100%;aspect-ratio:1;object-fit:contain;border-radius:9px;background:white;display:block;margin-bottom:7px}
.sample-cross,.go-back{width:100%;margin-top:10px}.sample-presets{margin-bottom:8px;gap:5px}.sample-presets button{font-size:12px;padding:8px 10px}
#panel:has(.shop-panel){display:block;width:100%}dialog:has(.shop-panel){width:min(95vw,590px)}.inner.shop-panel{padding:24px 22px 12px;width:100%;max-width:none}
.shop-panel p{font-size:14px;line-height:1.42;margin:10px 0 15px;color:#c0c4d1}
.mini-head{grid-column:1/-1;padding:9px 4px 4px;display:flex;align-items:baseline;flex-wrap:wrap;gap:5px 10px}.mini-head small{color:#c3cbd9;font:500 12px/1.4 Inter,system-ui}.sample-rows .sample-row>div:nth-child(2){min-width:0;overflow-wrap:anywhere}
.sample-row{flex-wrap:nowrap;gap:12px;padding:6px;border:1px solid transparent;border-bottom-color:#30323b;min-height:69px}
.sample-row.picked{border-radius:10px;background:#142921;border-color:#2b5846}.sample-row .qty{margin:0 0 0 auto;gap:8px;font-size:15px}.sample-row .qty b{min-width:15px;text-align:center}.sample-row .qty button{font-size:22px;background:#2d3442;min-width:42px;min-height:42px}.sample-row .qty button:disabled{opacity:.35}
.sample-row.limited{background:#392224;border-color:#d57176;border-radius:10px}.sample-row .limit,.stock-problem{color:#ffd18b;font-weight:700;line-height:1.3;font-size:12px}.stock-problem{margin-bottom:6px}.shop-total button:disabled{cursor:not-allowed;opacity:.65}
.sample-pic img{display:block;width:54px;height:54px;object-fit:contain;background:white;border-radius:8px;cursor:zoom-in}.sample-row strong{font-size:15px}.sample-row span{display:block;font-size:13px;color:#bcc6d2}
.shop-total{position:sticky;bottom:-1px;padding:13px 0 9px;background:var(--surface,#14161a);box-shadow:0 -8px 10px #10121827}.shop-total .row{justify-content:space-between;font-size:17px}.shop-total .row strong{font-size:21px}.shop-total .fine{font-size:12px;margin:6px 0 11px;line-height:1.35}.shop-total a.cta{background:#1b794b;color:white;width:100%;gap:10px}.shop-total a.cta:hover{background:#1e8d58}
@media(max-width:662px){.inner.shop-panel{padding:19px 12px 10px}.sample-pic img{width:45px;height:45px}.sample-row{gap:9px;min-height:60px}.sample-row .qty{gap:6px}.sample-row .qty button{min-width:39px;padding:4px}.sample-presets button{font-size:11px;padding:7px 9px}.sample-tools button{font-size:12px;padding:8px 10px}.sample-tools{margin-top:11px}.shop-panel h2{font-size:23px}.shop-panel p{font-size:13px}.shop-total .fine{font-size:12px}.sample-row strong{font-size:14px}.sample-row span{font-size:12px}#grid .ref-card .card .picture{aspect-ratio:1.25}}
@media(min-width:640px){dialog:has(.shop-panel){width:min(95vw,680px)}.sample-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.sample-row{gap:9px}.sample-row .qty{gap:6px}.sample-row .qty button{min-width:40px}.sample-pic img{width:60px;height:60px}}
@media(max-height:720px){.shop-total{position:static}}
@media(max-width:375px){.shop-panel .sample-row{gap:5px}.shop-panel .qty button{min-width:35px}}
#grid[data-anime=true]{grid-template-columns:repeat(2,minmax(0,1fr))}
#grid[data-anime=true] #new-capsule-03{grid-column:1/-1}
#grid #new-capsule-03 .card .picture{background:#fff}
#grid[data-anime=true] .cap-copy{display:block;line-height:1.5;color:#c6cbd3;font-size:14px;margin-top:9px;max-width:32ch}
@media(min-width:663px){
 #grid[data-anime=true] #new-capsule-03{display:grid;grid-template-columns:minmax(0,1fr) minmax(276px,34%);align-items:center}
 #grid[data-anime=true] #new-capsule-03 .tile{margin:0;padding:14px}
 #grid[data-anime=true] #new-capsule-03 .wish{left:12px;top:12px;right:auto}
 #grid[data-anime=true] #new-capsule-03 .card .picture{max-height:264px;aspect-ratio:auto;height:264px}
 #grid[data-anime=true] #new-capsule-03 .card{align-self:stretch;align-items:center;justify-content:center}
}
@media(min-width:957px){
 #grid[data-anime=true]{grid-template-columns:repeat(4,minmax(0,1fr))}
 #grid[data-anime=true] #new-capsule-03 .card{display:grid;grid-template-columns:minmax(270px,48%) minmax(0,1fr)}
 #grid[data-anime=true] #new-capsule-03 .card .picture{max-height:none;align-self:stretch;height:auto}
 #grid[data-anime=true] #new-capsule-03 .card .picture img{position:absolute;inset:0}
 #grid[data-anime=true] #new-capsule-03 .desc{padding:22px 20px;gap:10px}
 #grid[data-anime=true] #new-capsule-03 .desc strong{font-size:clamp(24px,2.35vw,35px);letter-spacing:-.04em}
 #grid[data-anime=true] #new-capsule-03 .desc>span{font-size:16px}
 #grid[data-anime=true] #new-capsule-03 .tile{padding:20px}
}
@media(max-width:956px){#grid[data-anime=true] .cap-copy{display:none}}
@media(max-width:662px){#grid[data-anime=true]{gap:10px}#grid[data-anime=true] .ref-card .card .picture{aspect-ratio:1}#grid[data-anime=true] .ref-card .card .desc{padding:9px;gap:5px}#grid[data-anime=true] .ref-card .card .desc strong{font-size:16px}#grid[data-anime=true] .ref-card .card .desc small{font-size:9px;letter-spacing:.02em}#grid[data-anime=true] .ref-card .tile{padding:0 7px 8px}#grid[data-anime=true] .ref-card .review-label{padding:8px;font-size:11px}#grid[data-anime=true] .ref-card .tile .cta{padding:8px 6px;font-size:12px}}`;
async function previewHome(req,env,url) {
  if (!combinedPreview(url)) {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
    const overlay=url.origin===reviewHost?{setup:marketReview(await ownerSession(req)),client:sampleUI,styles:sampleStyles}:null;
    const html = req.method === "HEAD" ? null : renderFirstDrop(nonce, url, country(req), req.headers.get("Accept-Language"),false,listingNotes(url),overlay);
    return new Response(html, {headers:{
      ...reviewHeaders, "Content-Type":"text/html; charset=utf-8",
      "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff", "X-Frame-Options":"DENY",
      "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
      "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' "+shopBase+"/cdn/shop/files/; font-src 'self'; connect-src https://preview.mision13.com"+reviewPath+"/try/preview-order; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"
    }});
  }
  // A cached conditional response could retain the previous visitor's market.
  const asset = await env.ASSETS.fetch(new Request(new URL("/",url.origin)));
  if (asset.status !== 200 || !asset.headers.get("Content-Type")?.includes("text/html")) {
    return reply(503);
  }
  const cc = country(req);
  const hint = MARKETS.get(cc) || (cc === "XX" ? "auto" : "other");
  const html = (await asset.text()).replace('data-market="auto"', 'data-market="'+hint+'"');
  return new Response(req.method === "HEAD" ? null : html, {headers:{
    ...noStore, "Content-Type":"text/html; charset=utf-8", "Referrer-Policy":"no-referrer",
    "X-Content-Type-Options":"nosniff", "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
    "X-Frame-Options":"DENY",
    "Content-Security-Policy":"default-src 'none'; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"
  }});
}
function device(req) {
  const ua = req.headers.get("User-Agent") || "";
  return /ipad|tablet|playbook|silk/i.test(ua) ? "tablet" : /mobi|android|iphone|ipod/i.test(ua) ? "mobile" : "desktop";
}
async function checked(stmt) {
  if ((await stmt.run()).success === false) throw Error("storage");
}
async function log(db, req, event, target, lang, path) {
  await checked(db.prepare("INSERT INTO events (event,target,lang,path,country,device,referrer_host) VALUES (?,?,?,?,?,?,?)")
    .bind(event,target,lang,path,country(req),device(req),""));
}
async function collector(req, env, ctx, url, id) {
  if (!["GET","HEAD"].includes(req.method)) return reply(405);
  // Use a fresh request. Conditional headers, ranges and the visitor query must never reach the asset lookup.
  const asset = await env.ASSETS.fetch(new Request(new URL("/qr/",url.origin)));
  if (asset.status !== 200 || !asset.headers.get("Content-Type")?.includes("text/html")) return reply(503);
  const html = await asset.text();
  if (!html.includes('id="collection"')) return reply(503);
  const script = html.match(/<script>([\s\S]+?)<\/script>/)?.[1];
  if (!script) return reply(503);
  const sha = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(script.replace(/\r\n?/g,"\n")));
  const scriptHash = btoa(String.fromCharCode(...new Uint8Array(sha)));
  const lang = url.searchParams.get("lang");
  const first = req.headers.get("Accept-Language") || "";
  const language = ["en","es"].includes(lang) ? lang : /^en\b/i.test(first) ? "en" : "es";
  const automated = /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse/i.test(req.headers.get("User-Agent") || "") ||
    ["purpose","sec-purpose","x-purpose"].some(k=>/prefetch|prerender|preview/i.test(req.headers.get(k)||""));
  if (id && req.method === "GET" && !automated && HOSTS.has(url.host) && !url.searchParams.has("qa")) {
    ctx.waitUntil(log(env.DB, req, "scan_qr", "qr_"+id, language, "/qr/"+id)
      .catch(()=>console.warn("QR counter unavailable")));
  }
  return new Response(req.method==="HEAD" ? null : html.replace('data-initial="es"', 'data-initial="'+language+'"'),{
    headers:{...noStore,"Content-Type":"text/html; charset=utf-8","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",
      "Cache-Control":"no-store, no-transform", "X-Frame-Options":"DENY",
      "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-"+scriptHash+"'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}
  });
}
let ready = false;
async function init(db) {
  if (ready) return;
  await checked(db.prepare("CREATE TABLE IF NOT EXISTS wishlist_votes (id INTEGER PRIMARY KEY AUTOINCREMENT,sku TEXT NOT NULL,action TEXT NOT NULL DEFAULT 'add',country TEXT,device TEXT,lang TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)"));
  await checked(db.prepare("CREATE TABLE IF NOT EXISTS wishlist_choices (vote_id TEXT PRIMARY KEY,sku TEXT NOT NULL,country TEXT NOT NULL,active INTEGER NOT NULL,added INTEGER NOT NULL)"));
  await checked(db.prepare("CREATE INDEX IF NOT EXISTS choices_counts ON wishlist_choices(sku,country,active,added)"));
  ready = true;
}
async function summary(db) {
  // Historical rows remain unchanged. One grouped result supplies all three totals.
  const rows = await db.prepare(`
    SELECT sku,country,MAX(0,SUM(CASE action WHEN 'add' THEN 1 WHEN 'remove' THEN -1 ELSE 0 END)) AS votes,
      SUM(CASE WHEN action='add' THEN 1 ELSE 0 END) AS clicks FROM wishlist_votes GROUP BY sku,country
    UNION ALL SELECT sku,country,SUM(active),SUM(added) FROM wishlist_choices GROUP BY sku,country`).all();
  if (!rows.results || rows.success === false) throw Error("storage");
  const totals = {}, clicks = {}, by_country = {};
  let total_votes = 0;
  for (const row of rows.results) {
    if (!SKUS.has(row.sku)) continue;
    const cc = /^[A-Z]{2}$/.test(row.country || "") ? row.country : "XX";
    const n = Number(row.votes);
    totals[row.sku] = (totals[row.sku]||0)+n;
    clicks[row.sku] = (clicks[row.sku]||0)+Number(row.clicks);
    total_votes += n;
    if (n) by_country[cc] = (by_country[cc]||0)+n;
  }
  // Retain the existing totals contract without exposing rare locations in the public API.
  const published = {};
  for (const [code,n] of Object.entries(by_country)) {
    const group = MARKETS.has(code) && n >= 10 ? code : "OTHER";
    published[group] = (published[group] || 0) + n;
  }
  return {totals,clicks,by_country:published,total_votes,updated_at:new Date().toISOString()};
}
async function wishlist(db, req, data) {
  const {sku,action,vote_id} = data;
  if (!SKUS.has(sku) || !["add","remove"].includes(action) || typeof vote_id!=="string" || !UUID.test(vote_id)) return reply(400);
  await init(db);
  // One token per selection. A remove also cancels a delayed initial request.
  const insert = "INSERT INTO wishlist_choices(vote_id,sku,country,active,added) VALUES (?,?,?,?,?) ";
  const add = action==="add" ? 1 : 0;
  const conflict = add ? "ON CONFLICT(vote_id) DO NOTHING" :
    "ON CONFLICT(vote_id) DO UPDATE SET active=0 WHERE sku=excluded.sku";
  await checked(db.prepare(insert+conflict).bind(vote_id,sku,country(req),add,add));
  const saved = await db.prepare("SELECT sku,active FROM wishlist_choices WHERE vote_id=?").bind(vote_id).first();
  if (saved?.sku!==sku || saved.active!==add) return reply(409,{error:"retired_selection"});
  const count = (await summary(db)).totals[sku]||0;
  return reply(200,{ok:true,sku,action,count});
}
async function api(req,env,url) {
  const wish = url.pathname==="/api/wishlist";
  if (!wish && (PREVIEW || url.pathname!=="/api/event")) return reply(404);
  if (wish && req.method==="GET") {
    await init(env.DB);
    return reply(200,await summary(env.DB));
  }
  if (req.method!=="POST" || (wish && !PREVIEW)) return reply(405);
  if (url.protocol!=="https:" || !HOSTS.has(url.host) || req.headers.get("Origin")!==url.origin) return reply(403);
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get("Content-Type")||"")) return reply(415);
  if (Number(req.headers.get("Content-Length"))>2048) return reply(413);
  let data;
  try {
    const reader=req.body.getReader();
    const chunks=[];
    let size=0;
    while (true) {
      const {value,done}=await reader.read();
      if (done) break;
      if ((size+=value.byteLength)>2048) { await reader.cancel(); return reply(413); }
      chunks.push(value);
    }
    data=JSON.parse(await new Blob(chunks).text());
  } catch { return reply(400); }
  if (!data || !["es","en"].includes(data.lang)) return reply(400);
  if (wish) return wishlist(env.DB,req,data);
  if (!EVENTS.has(data.event)) return reply(400);
  const path=["/privacy/","/terms/","/"].includes(data.path) ? data.path : "/";
  await log(env.DB,req,data.event,TARGETS.has(data.target)?data.target:"",data.lang,path);
  return reply(204);
}
export default {
  async fetch(req,env,ctx) {
    const url=new URL(req.url);
    if(PREVIEW&&supply){
      if(url.origin!==reviewHost)return denyReview();
      const path=url.pathname;
      const start=path.slice(0,reviewPath.length);
      if(start.toLowerCase()===reviewPath.toLowerCase()&&(!path[reviewPath.length]||path[reviewPath.length]==="/")){
        const local=path.slice(reviewPath.length);
        if(local==="/"||start!==reviewPath)return redirectReview(reviewPath+(local==="/"?"":local)+url.search);
        if(!local)url.pathname="/";
        else if(local.startsWith("/try/"))url.pathname=local;
        else return denyReview();
      }else if(!(path==="/try/enter"&&req.method==="POST")&&
        !/^\/assets\/(?:upcoming\/)?[\w.-]+\.(?:webp|png|jpe?g|svg|woff2|avif)$/i.test(path)&&
        !["/robots.txt","/app.js","/styles.css","/discover.js","/catalog-data.js","/api/wishlist"].includes(path)){
        return denyReview();
      }
    }
    if(url.pathname.startsWith("/try/"))return reviewRoute(req,url);
    if (url.pathname.startsWith("/api/")) {
      try { return await api(req,env,url); }
      catch { console.warn("API storage unavailable"); return reply(503,{error:"storage_unavailable"}); }
    }
    if (!PREVIEW && /^\/qr(?:\/|$)/.test(url.pathname)) {
      const route=url.pathname.match(/^\/qr(?:\/([1-6]))?\/?$/);
      if (!route) {
        if (!["GET","HEAD"].includes(req.method)) return reply(404);
        // A damaged or old print should still lead back to the brand, without logging a scan.
        const page = await env.ASSETS.fetch(new Request(new URL("/404",url.origin)));
        if (page.status !== 200 || !page.headers.get("Content-Type")?.includes("text/html")) return reply(404);
        return new Response(req.method === "HEAD" ? null : page.body, {status:404,headers:{
          ...noStore, "Cache-Control":"no-store, no-transform", "Content-Type":"text/html; charset=utf-8",
          "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff", "X-Frame-Options":"DENY",
          "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
          "Content-Security-Policy":"default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
        }});
      }
      return collector(req,env,ctx,url,route[1]);
    }
    if (PREVIEW && ["/","/index.html"].includes(url.pathname)) {
      if (!["GET","HEAD"].includes(req.method)) return reply(405);
      return previewHome(req,env,url);
    }
    const asset=await env.ASSETS.fetch(req);
    if (!PREVIEW) return asset;
    const response=new Response(asset.body,asset);
    response.headers.set("X-Robots-Tag","noindex, nofollow");
    return response;
  }
};
