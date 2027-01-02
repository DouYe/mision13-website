// Both Workers use the same D1. Only the preview host accepts new wishlist choices.
import { combinedPreview, renderFirstDrop, resolveDropOption, firstDropItems, dropCards, retailCatalog, trioPicks } from "./first-drop.mjs";
import {configuredCheckout,photoCheckout} from "./configured-cart.mjs";
import { newCollection, collectionArt } from "./discover.js";
import {memberPreview,googleFrame} from "./member-preview.mjs";
import {withShopPages,withShopHelp,withPreviewCollection} from "./preview-pages.mjs";
import {withFreeSpin} from "./free-spin.mjs";
// The free figure spin stays on preview.mision13.com until the owner turns it on
// for mision13.com. Set to true to show it on the public shop too.
const FREE_SPIN_LIVE = false;
// US shipping shown on preview.mision13.com only. The live shop keeps deliveryRates.
const PREVIEW_US_SHIPPING = 7;
import {shopFeatures,shopServices,servicePrefix} from "./shop-services.mjs";
import {attachPreviewMetrics,previewMetricsEnabled,previewMeasurementChoice,receivePreviewMetrics,previewHandoff,tallyEnabled} from "./preview-measure.mjs";
import {openingPage,receiveOpening,openingCheck,previewQuestion,previewReason,previewReport,enabled as countsEnabled} from "./opening-counts.mjs";
import {receiveSearch} from "./search-demand.mjs";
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
const publicShopOrigin="https://m13-storefront.internal";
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
// Keep the deployment marker for the paused Capsule collection. No retail
// page, bag, admin link or checkout is generated for these references.
const capsuleReview = /* DROP01_CAPSULE_REVIEW */ null;
const previewVariants=/* DROP01_CART_VARIANTS */ null;
// Deployment injects this on the review host alone. Never serialize the path or record IDs.
const supply=/* DROP01_PREVIEW_SUPPLY */ null;
const extraMappings=/* DROP01_EXTRA_MAPPINGS */ null;
const debugOps=/* DROP01_DEBUG_OPS */ null;
// Only public Storefront merchandise identifiers. Stock is tracked and enforced
// by Shopify at the fulfillment service. No warehouse BOM or manual fallback.
export function bindBuildingKit(ops){
  if(!ops?.variants)return;
  const product="16462902591654";
  for(const [code,variant] of [["prototype","59998300831910"],["test-subject","59998300799142"]]){
    ops.variants["prototype-1006~"+code]??={
      fallback:{product,variant,provider:"DSers",equivalentVerified:true,stock:null}
    };
  }
}
bindBuildingKit(debugOps);
// The public service binding also runs this Worker. Keep the direct-link
// assortment in a separate table, never in the shared product index.
const reviewFigures=[
  {
    slug:"skyline-sentinel",legendEdition:true,notice:true,
    title:["Skyline Sentinel","Skyline Sentinel","Skyline Sentinel"],
    edition:["Two sizes","Dos tamaños","Dois tamanhos"],
    // Search-only spellings. The card, variant names and checkout stay branded.
    aliases:[
      "spider|spiderman|spiderm|spiderma|spidey|spidy|spideyman|spidermann|espiderman|spaiderman|spidermanbrandnewday|brandnewday|spidermant13",
      "peter|parker|peterparker|peterbparker|peterbenjaminparker|piterparker|peterparkerspiderman|spidermanpeterparker|spiderpeterparker",
      "amazingspiderman|theamazingspiderman|marvelspiderman|marvelsspiderman|spidermanmarvel|friendlyneighborhoodspiderman|webslinger|wallcrawler",
      "arana|hombrearana|elhombrearana|hombrearanapeterparker|aranha|homemaranha|ohomemaranha|homemaranhapeterparker|miranha|teioso",
      "tomholland|spidermantomholland|tomhollandspiderman|tobeymaguire|tobymaguire|andrewgarfield",
      "skyline|sentinel|skylinesentinal|skylinesentinelshadow|skynet|skynetsentinel|skynetsentinelshadow"
    ].join("|"),
    related:[
      "miles|morales|milesmorales|spidermiles|spidermanmilesmorales|milesmoralesspiderman|spidermanmiles|milesspiderman",
      "spiderverse|spidermanintothespiderverse|spidermanacrossthespiderverse|spiderverso|universoaranha|aranhaverso",
      "spidergwen|gwenstacy|ghostspider|ironspider|spiderman2099|miguelohara|spidermannowayhome|spiderman2|spiderman3"
    ].join("|"),
    editions:[
      {
        code:"four",compact:true,product:"16464052650150",variant:"60016198811814",image:"Scbd7678b5ced4f52b2dbe0b2a18f7228s.webp",
        label:["4 in · 10 cm","10 cm · 4 pulg.","10 cm · 4 pol."],
        units:"4|4in|4inch|4inches|4pulgadas|4pulg|4polegadas|4pol|10cm",
        description:["A compact red-and-blue figure with white lenses and a low, wide stance. The black display base fits on a desk or a narrow shelf.",
          "Una figura compacta en rojo y azul, con lentes blancos y una postura baja. Su base negra cabe en un escritorio o una repisa angosta.",
          "Figura compacta em vermelho e azul, com lentes brancas e postura baixa. A base preta cabe na mesa ou em uma prateleira estreita."],
        contents:["One figure and a black display base","Una figura y una base negra","Uma figura e uma base preta"],
        format:["4 in · approx. 10 cm","4 pulgadas · aprox. 10 cm","4 polegadas · aprox. 10 cm"],
        detail:["Compact edition. Each size is sold separately.","Edición compacta. Cada tamaño se vende por separado.","Edição compacta. Cada tamanho é vendido separadamente."]
      },
      {
        code:"large",product:"16464066150566",variant:"60016217424038",image:"S97341e687ff241979219c6bbc7116e01y.webp",
        label:["18 cm · 7.1 in","18 cm · 7.1 pulg.","18 cm · 7,1 pol."],
        units:"18|18cm|7in|7inch|7inches|71in|71inch|71inches|7pulgadas|7polegadas|71pulg|71pol",
        description:["The taller edition stands upright in red and blue, with raised web lines and a black chest emblem. Move the arms to change the pose.",
          "La edición más alta luce un traje rojo y azul con telarañas en relieve y un emblema negro en el pecho. Mueve los brazos para cambiar la pose.",
          "A versão mais alta usa um traje vermelho e azul com teias em relevo e um emblema preto no peito. Mova os braços para mudar a pose."],
        contents:["One figure","Una figura","Uma figura"],
        format:["18 cm · approx. 7.1 in","18 cm · aprox. 7.1 pulgadas","18 cm · aprox. 7,1 polegadas"],
        detail:["Ships without a retail box or display base.","Se envía sin caja comercial ni base.","Enviado sem caixa de varejo ou base."]
      }
    ]
  },
  {
    slug:"ring-rush",legendEdition:true,notice:true,compact:true,product:"16464039870630",variant:"60016174792870",image:"Ring-Rush-Sprint.png",
    title:["Ring Rush","Ring Rush","Ring Rush"],
    edition:["Sprint edition","Edición carrera","Edição corrida"],
    description:["Red sneakers in mid-stride, a gold ring out front. This blue sprinter leans into the turn on a green and orange base.",
      "Con los tenis rojos en plena carrera y el aro dorado al frente, este velocista azul se inclina sobre una base verde y naranja.",
      "De tênis vermelhos e com o anel dourado à frente, o velocista azul faz a curva sobre uma base verde e laranja."],
    contents:["One figure on a display base","Una figura sobre una base de exhibición","Uma figura sobre uma base de exposição"],
    format:["Fixed running pose · approx. 11 cm","Pose fija de carrera · aprox. 11 cm","Pose fixa de corrida · aprox. 11 cm"],
    detail:["Ships without a retail box","Se envía sin caja comercial","Enviado sem caixa de varejo"],
    aliases:"ring|rush|sonik|soni|sonico|sonicbluehedgehog|sonic|sonicrunning|runningsonic|sonicrun|sonicrunner|soniccorriendo|soniccorrendo|sonicconanillo|soniccomanel|sonicring|sonic11cm|sonicthehedgehog|sonicthehedgehogrunning|sonicelerizo|sonicoourico|sonicazul|bluesonic|sonicblue|sonic3d|sonict13|sonichedgehog|erizoazul|ouricoazul|ringrushsprint",
    related:"sonic2|sonic3|shadow|shadowthehedgehog|sonicshadow|shadowsonic|knuckles|tails|amyrose|eggman|metalsonic|supersonic|sonicprime"
  },
  {
    slug:"backstage-bunny",legendEdition:true,product:"16463885467814",variant:"60015865626790",image:"M13-Backstage-Bunny.png",
    title:["Backstage Bunny","Conejo del Escenario","Coelho do Palco"],
    edition:["Guitar edition","Edición con guitarra","Edição com guitarra"],
    description:["A purple rabbit with a bright red bow tie. Swap the hands to change the way the figure holds its guitar.",
      "Un conejo morado con moño rojo. Cambia las manos para ajustar la forma en que sostiene la guitarra.",
      "Um coelho roxo com gravata-borboleta vermelha. Troque as mãos para mudar o jeito de segurar a guitarra."],
    contents:["One figure, a guitar and two extra hands","Una figura, una guitarra y dos manos extra","Uma figura, uma guitarra e duas mãos extras"],
    detail:["Purple rabbit with red guitar","Conejo morado con guitarra roja","Coelho roxo com guitarra vermelha"],
    aliases:"backstage|bunny|bonniebunny|bonnierabbit|bonniethebunnyrabbit|bonniefnaf1|fnaf1bonnie|bonithebunny|boni|bony|bonnie|bonny|bonni|bonnie1p|bonniethebunny|bonnieguitar|guitarbonnie|bonnieconguitarra|bonniecomguitarra|fnafbonnie|bonniefnaf|bonniepurple|purplebonnie|bonniemorado|bonnieroxo|fivenightsatfreddysbonnie",
    related:"fnaf|fnaf1|fnaf2|fnaf3|fnaf4|fnafsecuritybreach|fivenightsatfreddys|fivenightsatfreddy|5nightsatfreddys|cinconochesenfreddys|cinconochesconfreddy|cinconoitesnofreddy|freddyfazbear|freddy|chica|foxy|springtrap|nightmarebonnie|toybonnie"
  },
  {
    slug:"frostback",legendEdition:true,product:"16463725953190",variant:"60013235437734",image:"M13-Frostback.png",
    title:["Frostback","Lomo Glacial","Dorso Glacial"],
    edition:["Blue spines","Espinas azules","Espinhos azuis"],
    description:["A long curved tail balances a row of ice-blue plates. The textured charcoal scales extend from the snout to the tail.",
      "Una cola larga y curva equilibra la hilera de placas azul hielo. Las escamas color carbón van del hocico a la cola.",
      "A cauda longa e curva equilibra uma fileira de placas azul-gelo. As escamas cor de carvão vão do focinho até a cauda."],
    contents:["One monster figure","Una figura de monstruo","Uma figura de monstro"],
    detail:["24 cm edition with blue spines","Versión de 24 cm con espinas azules","Versão de 24 cm com espinhos azuis"],
    aliases:"frost|glacial|godz|godzi|godzil|godzill|zilla|gozilla|gozila|godzella|godzilla|godzila|gojira|godzillabluespines|bluegodzilla|godzillablue|godzillaazul|godzilla24cm|godzillakingofthemonsters|godzillareydelosmonstruos|godzillareidosmonstros|godzilla2019",
    related:"kaiju|monsterverse|godzillakong|gorilla|kingkong|kong|godzillavskong|godzillaxkong|godzillaminusone|shingodzilla|mechagodzilla|godzillaevolved|kingghidorah|mothra"
  }
];
function reviewOperations(base){
  if(!PREVIEW||!base?.variants)return base;
  const variants={...base.variants};
  for(const item of reviewFigures){
    for(const {code,product,variant} of item.editions||[item]){
      const key=item.slug+(code?"~"+code:"");
      if(!product||!variant||Object.hasOwn(variants,key))throw Error("Invalid preview product");
      variants[key]={fallback:{product,variant,provider:"DSers",equivalentVerified:true,stock:null}};
    }
  }
  return {...base,variants,reviewFigures};
}
const reviewOps=reviewOperations(debugOps);
const reviewBag=(lines,currency)=>resolveCanonicalBag(lines,currency,reviewOps);
const debugHash=/* DROP01_DEBUG_HASH */ "";
const debugCookieName="__Host-m13-debug";
const reviewPath=supply?.path||"";
const pairKey=Symbol("server-only cart");
async function sha256Hex(text){
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,"0")).join("");
}
function constEq(a,b){
  if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;
  let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}
async function expectedDebugToken(){
  return debugHash?sha256Hex("m13-debug-session:"+debugHash):"";
}
async function hasDebugAuth(req){
  if(await ownerSession(req))return true;
  const expected=await expectedDebugToken();
  if(!expected)return false;
  const matches=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).filter(s=>s.startsWith(debugCookieName+"="));
  return matches.length===1&&constEq(matches[0].slice(debugCookieName.length+1),expected);
}
const setDebugCookie=(tok,age)=>({"Set-Cookie":debugCookieName+"="+tok+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age});
const canonicalOrderLimits={
  "ref-05":1,"trail-bike":1,cloak:2,"mech-stand":2,"squad-base~white":1,"squad-base~green":0,"hoodie~black":0,"clone-8~black":0,"clone-8~white":0
};
export function computeOptionRoute(key,qty=1,ops=debugOps,pool=null,currency="USD"){
  const v=ops?.variants?.[key];
  if(!v)return {mode:"unavailable",limit:0,nssQty:0,dsersQty:0,variant:null,product:null,provider:null,reason:"No mapped fulfillment record"};
  const stockMap=pool||ops.nssComponents||{};
  const bom=v.bom&&Object.keys(v.bom).length?v.bom:null;
  let nssQty=0;
  if(v.primary?.variant&&bom){
    const caps=Object.entries(bom).map(([sku,need])=>Math.floor((Number(stockMap[sku])||0)/need));
    nssQty=caps.length?Math.max(0,Math.min(...caps)):0;
  }
  const fb=v.fallback;
  const fbStock=fb?.equivalentVerified&&fb?.variant?(fb.stock===null||fb.stock===undefined?null:Number(fb.stock)):0;
  // Keep conservative limits for missing stock. A positive restock re-enables a color.
  const maxOrder=fbStock==null?(canonicalOrderLimits[key]??9):9;
  const dsersCap=fb?.equivalentVerified&&fb?.variant?(fbStock===null?maxOrder:Math.min(maxOrder,Math.max(0,fbStock))):0;
  if(nssQty>=qty&&v.primary?.variant){
    return {mode:"nss_primary",limit:Math.min(9,nssQty),nssQty,dsersQty:fbStock,
      variant:v.primary.variant,product:v.primary.product,provider:v.primary.provider||"NSS",
      reason:"Primary NextSmartShip owned stock ("+nssQty+" available)"};
  }
  if(key.startsWith("clone-8~")&&currency==="MXN"&&fb?.aliexpressUrl?.includes("3256813212869977")){
    return {mode:"unavailable",limit:0,nssQty,dsersQty:fbStock,variant:null,product:null,provider:null,
      reason:"Mapped supplier 1005013399184729 (ZZZ Toy Store) returns 404 in Mexico; alternate Wall-E Store 1005013353881994 (all 6 colors, MX$168.90 + MX$198.98 shipping) verified MX-shippable, pending DSers mapping"};
  }
  if(dsersCap>=qty&&fb?.equivalentVerified&&fb?.variant){
    const isFallback=!!v.primary;
    return {mode:isFallback?"dsers_fallback":"dsers_direct",limit:dsersCap,nssQty,dsersQty:fbStock,
      variant:fb.variant,product:fb.product,provider:fb.provider||"DSers",
      reason:isFallback?"NSS owned stock=0 -> routed to vetted equivalent assembled DSers variant":"Direct DSers fulfillment"};
  }
  return {mode:"unavailable",limit:0,nssQty,dsersQty:fbStock,variant:null,product:null,provider:null,
    reason:v.primary?(fb?"NSS owned stock=0 and vetted DSers fallback stock=0 (no substitution)":"NSS owned stock=0; no vetted equivalent DSers fallback"):"Supplier stock=0"};
}
const canonicalPromoEvents=[
  {id:"launch_drop",pct:15,startUtc:"2026-12-26T18:51:00Z",endUtc:"2027-01-03T18:51:00Z",name:{es:"Lanzamiento",en:"Launch"}},
  {id:"new_year_eve",pct:10,startUtc:"2026-12-26T18:51:00Z",endUtc:"2027-01-03T18:51:00Z",name:{es:"Año Nuevo",en:"New Year"}}
];
const brandContent={
  socials:[
    {id:"youtube",name:"YouTube",num:"5.34M",sub:{en:"Subscribers · @mision13",es:"Suscriptores · @mision13"},href:"https://www.youtube.com/@mision13?sub_confirmation=1",primary:true},
    {id:"tiktok",name:"TikTok",num:"645K",sub:{en:"Followers · @mision13oficial",es:"Seguidores · @mision13oficial"},href:"https://www.tiktok.com/@mision13oficial"},
    {id:"instagram",name:"Instagram",num:"116K",sub:{en:"Followers · @mision13oficial",es:"Seguidores · @mision13oficial"},href:"https://www.instagram.com/mision13oficial/"}
  ],
  episodes:[
    {thumb:"/assets/episode-mbhdH_FcwjY.jpg",url:"https://www.youtube.com/shorts/mbhdH_FcwjY",tag:{en:"REAL FIGURES · 11.2M+ VIEWS",es:"FIGURAS REALES · 11.2M+ VISTAS"},title:{en:"Why Red Has a Black Arm",es:"La Razón por la que Rojo Tiene un Brazo de Negro"},blurb:{en:"One of @mision13's biggest hits — filmed with our real physical action figures.",es:"Uno de los capítulos más vistos de @mision13 grabado con nuestras figuras físicas reales."}},
    {thumb:"/assets/episode-RBx3NTSNVbM.jpg",url:"https://www.youtube.com/shorts/RBx3NTSNVbM",tag:{en:"REAL FIGURES · 6.7M+ VIEWS",es:"FIGURAS REALES · 6.7M+ VISTAS"},title:{en:"Blue's Story: The Origin of His Strength",es:"Historia de Azul: El Origen de Su Fuerza"},blurb:{en:"Watch Blue, Red & Yellow in real tabletop stop-motion action.",es:"Mira a Azul, Rojo y Amarillo en acción real stop-motion sobre escritorio."}},
    {thumb:"/assets/episode-w7hNFUkl_4k.jpg",url:"https://www.youtube.com/shorts/w7hNFUkl_4k",tag:{en:"REAL FIGURES · 3.5M+ VIEWS",es:"FIGURAS REALES · 3.5M+ VISTAS"},title:{en:"Green & Pink: A Misunderstood Story",es:"Verde y Rosa: Una Historia Mal Contada"},blurb:{en:"Real physical Green & Pink figures star in one of fans' all-time favorite stories.",es:"Las figuras físicas de Verde y Rosa protagonizan uno de los episodios favoritos de los fans."}}
  ],
  squad:[
    {id:"red",color:"#ef4444",img:"/assets/squad-red.jpg",overall:88,name:{en:"Red",es:"Rojo"},badge:{en:"BASE RGB · LEAD",es:"RGB BASE · PROTAGONISTA"},weapon:{en:"Breaker Greatsword",es:"Espada Rompe-Blindaje"},bio:{en:"The fan favorite. His sheer grit pushes him straight into fights against far stronger threats.",es:"El favorito de la comunidad. Su determinación lo hace enfrentarse a amenazas mucho más fuertes."},stats:[84,82,78]},
    {id:"white",color:"#f1f5f9",img:"/assets/squad-white.jpg",overall:81,name:{en:"White",es:"Blanco"},badge:{en:"ELITE · STRATEGIST",es:"ÉLITE · ESTRATEGA"},weapon:{en:"Precision Sidearm",es:"Pistola Táctica de Precisión"},bio:{en:"Calm, calculated, and always two steps ahead. Outclasses the base squad in tactics and control.",es:"Frío, calculador y siempre un paso adelante. Supera en control y táctica a los colores básicos."},stats:[78,80,85]},
    {id:"pink",color:"#ec4899",img:"/assets/squad-pink.jpg",overall:75,name:{en:"Pink",es:"Rosa"},badge:{en:"COMBO TIER · AGILE",es:"COMBINADO · ÁGIL"},weapon:{en:"Aerial Agility",es:"Agilidad Aérea"},bio:{en:"Confident and underestimated by rivals — until she enters the arena with combo-tier strike power.",es:"Confiada y subestimada por sus rivales... hasta que entra en combate y demuestra una fuerza superior."},stats:[75,79,71]},
    {id:"yellow",color:"#eab308",img:"/assets/squad-yellow.jpg",overall:74,name:{en:"Yellow",es:"Amarillo"},badge:{en:"COMBO TIER · VETERAN",es:"COMBINADO · VETERANO"},weapon:{en:"Combat Blade",es:"Espada de Combate"},bio:{en:"A disciplined fighter shaped by one of the squad's most intense chapters.",es:"Un luchador disciplinado marcado por una de las historias más intensas del escuadrón."},stats:[77,72,73]},
    {id:"blue",color:"#3b82f6",img:"/assets/squad-blue.jpg",overall:68,name:{en:"Blue",es:"Azul"},badge:{en:"BASE RGB · SPEEDSTER",es:"RGB BASE · VELOCISTA"},weapon:{en:"Dual Rapid Pistols",es:"Doble Pistola Rápida"},bio:{en:"The speedster of the base RGB trio. Every setback pushes Blue to come back faster.",es:"El velocista del trío RGB base. Cada derrota lo vuelve más rápido y peligroso."},stats:[66,75,65]},
    {id:"green",color:"#22c55e",img:"/assets/squad-green.jpg",overall:66,name:{en:"Green",es:"Verde"},badge:{en:"BASE RGB · WILDCARD",es:"RGB BASE · IMPREDECIBLE"},weapon:{en:"Instinct & Reflexes",es:"Instinto y Reflejos"},bio:{en:"Loyal, jumpy, and always caught in the middle of chaos — either the truest teammate or the perfect wildcard.",es:"Leal, nervioso y siempre atrapado en medio del caos. El compañero más inocente... o el comodín perfecto."},stats:[60,67,71]}
  ],
  faq:{
    en:[
      {q:"How do seasonal promotions and member discounts work?",a:"Seasonal discounts end on the dates shown. Eligible members keep 5% off every order. Sign in to Shopify at checkout to confirm the discount."},
      {q:"Assembled Base 13 vs. Kit + stand — what is the difference?",a:"Inside the Base 13 product page you can choose an Assembled figure (pre-assembled out of the box, no stand included), a DIY Kit + stand (ships unassembled with a posing stand and extra hands), or curated multi-figure Packs."},
      {q:"How do shipping, currency and taxes work?",a:"The header currency switcher shows local pricing across USD, MXN, EUR, CLP and PEN. Shopify confirms your final currency, shipping fee and taxes based on your shipping address at checkout."},
      {q:"Where do I see my orders and account profile?",a:"Use the Account button in the top menu to sign in to your Shopify customer account for order history, tracking and profile settings. Your heart-saved wishlist stays local in this browser."},
      {q:"What is Base 13 based on?",a:"Base 13 uses the Dummy 13 design by soozafone (CC BY 4.0)."},
      {q:"Need help with an order?",a:"Email mision13store@outlook.com with your order number and our team will help."}
    ],
    es:[
      {q:"¿Cómo funcionan las promociones de temporada y descuentos de miembros?",a:"Las promociones de temporada terminan en las fechas indicadas. Los miembros elegibles mantienen el 5 % de descuento en cada pedido. Inicia sesión en Shopify al pagar para confirmarlo."},
      {q:"Base 13 armada vs. Kit con soporte: ¿cuál es la diferencia?",a:"Dentro de la página de Base 13 puedes elegir una figura Armada (lista para posar, sin soporte), un Kit para armar con soporte y manos intercambiables, o Packs con varios colores."},
      {q:"¿Cómo funcionan el envío, la moneda y los impuestos?",a:"El selector superior muestra precios locales en USD, MXN, EUR, CLP y PEN. Shopify confirma la moneda final, el envío y los impuestos según tu dirección de entrega al pagar."},
      {q:"¿Dónde veo mis pedidos y mi perfil?",a:"Usa el botón Cuenta en el menú superior para entrar a tu cuenta de cliente en Shopify y revisar historial de pedidos, envíos y perfil. Los corazones guardados se mantienen solo en este navegador."},
      {q:"¿En qué se basa Base 13?",a:"Base 13 usa el diseño Dummy 13 de soozafone (CC BY 4.0)."},
      {q:"¿Necesitas ayuda con un pedido?",a:"Escríbenos a mision13store@outlook.com con tu número de pedido y te ayudaremos."}
    ]
  }
};
const canonicalPrices={
  single:[19.87,369,17.99,17242,63.67],clone:[31.12,579,28.49,28117,110.17],boss:[30.74,569,26.99,27367,107.17],
  bike:[44.99,829,43.49,43492,172.42],gear:[14.99,269,14.99,14992,56.92],stand:[9.97,179,9.74,9742,35.9],
  duo:[39.74,699,29.99,28492,112.42],trio:[49.49,899,37.49,35992,142.42],squad6:[79.99,1499,59.99,57742,224.92],
  duel:[56.24,939,41.24,39742,157.42],vault:[119.99,2199,97.49,93742,365.2],
  ref5:[14.99,279,13.49,12742,48.67]
};
export function canonicalCatalog(ops=debugOps){
  const text=(en,es)=>({en,es});
  const lim=k=>computeOptionRoute(k,1,ops).limit;
  const opt=(slug,code,en,es,photo,extra={})=>{
    const p=photo.startsWith("http")?photo:"/"+photo;
    return {code,label:text(en,es),photo:p,photos:[p],limit:lim(slug+"~"+code),...extra};
  };
  const card=(slug,type,en,es,tagEn,tagEs,subEn,subEs,prices,photos,spec,choices=[],extra={})=>{
    const pics=photos.map(f=>f.startsWith("http")?f:"/"+f);
    const list=[...choices].sort((a,b)=>Number(!a.limit)-Number(!b.limit));
    const limit=list.length?Math.max(...list.map(c=>c.limit)):lim(slug);
    return {id:"new-"+slug,type,title:text(en,es),tag:text(tagEn,tagEs),subtitle:text(subEn,subEs),
      prices,photos:pics,photo:list[0]?.photo||pics[0],choices:list,spec,limit,...extra};
  };
  const ref02Photos={
    dark:"assets/drop-collector-ref02-dark.webp",
    grey:"assets/drop-collector-ref02-grey.webp",
    black:"assets/drop-collector-ref02-black.webp",
    black1:"assets/drop-collector-ref02-black1.webp",
    split:"assets/drop-collector-ref02-split.webp"
  };
  const cloneMxBlocked=computeOptionRoute("clone-8~gray",1,ops,null,"MXN").limit===0;
  const prototype=shopBase+"/cdn/shop/files/01-Prototype-1006.png?width=832";
  const subject=shopBase+"/cdn/shop/files/02-Test-Subject.png?width=832";
  const views=[prototype,photoURL("S717a251e209440a9a91ed8228eed9c2fr"),
    photoURL("Sda5bb2800f574b908e8178ac882cd63au"),photoURL("S7a8006055bcc4509833c15305be838168")];
  const subjectViews=[subject,photoURL("S45b212b4160f4502beadf636e244256ax")];
  // Exact unit prices returned by Shopify in USD, MXN, EUR, CLP and PEN.
  // Keep these as the source of truth even when the seasonal offers end.
  // US member target $36.99 with both seasonal discounts and the 5% member offer.
  const regularPrices=[52.83,955.99,44.98,48694,167.76];
  const compactPrices=[47.11,852.49,40.11,42978,149.6];
  const campaignFor=prices=>prices.map((value,index)=>{
    const factor=index===3?1:100,cents=Math.round(value*factor);
    return (cents-canonicalPromoEvents.reduce((n,e)=>n+Math.floor(cents*e.pct/100),0))/factor;
  });
  const campaign=campaignFor(regularPrices);
  const arrivals=(ops?.reviewFigures||[]).map(f=>{
    const localized=([en,es,pt])=>({en,es,pt});
    const view=v=>{
      const regular=v.compact?compactPrices:regularPrices;
      const specs=[v.contents,v.format||["Articulated figure","Figura articulada","Figura articulada"],v.detail];
      return {photo:shopBase+"/cdn/shop/files/"+v.image+"?width=800",subtitle:localized(v.description),
        spec:specs.flatMap(s=>s.slice(0,2)),specPt:specs.map(s=>s[2]),
        regularPrices:regular.slice(),prices:campaignFor(regular)};
    };
    const choices=(f.editions||[]).map(v=>{
      const info=view(v);
      return opt(f.slug,v.code,v.label[0],v.label[1],info.photo,{...info,label:localized(v.label)});
    });
    const lead=choices.find(c=>c.limit)||choices[0]||view(f);
    return card(f.slug,f.legendEdition?"anime":"figures",f.title[0],f.title[1],f.edition[0],f.edition[1],
      lead.subtitle.en,lead.subtitle.es,lead.prices,[lead.photo],lead.spec,choices,{
        title:localized(f.title),tag:localized(f.edition),subtitle:lead.subtitle,
        specPt:lead.specPt,regularPrices:lead.regularPrices,formatChoice:true,
        ...(f.legendEdition?{legendEdition:true,supplierNotice:!!f.notice,sizeChoice:!!choices.length}:{}),
        arrivalSearch:{aliases:f.aliases.split("|"),related:f.related.split("|"),
          ...(f.editions?{sizes:f.editions.map(v=>[v.code,v.units.split("|")])}:{})}
      });
  });
  return [
    card("squad-base","figures","Base 13","Base 13","Choose your format","Elige la presentación",
      "Choose an assembled figure or build your own from a kit.",
      "Elige una figura armada o arma la tuya con un kit.",
      canonicalPrices.single,
      ["assets/squad-red.jpg","assets/squad-blue.jpg","assets/real-squad-dark.jpg","assets/squad-white.jpg","assets/squad-yellow.jpg","assets/squad-green.jpg"],
      ["1 assembled Base 13 figure","1 figura Base 13 armada","Approx. 14 cm · fully articulated","Aprox. 14 cm · totalmente articulada","Select your color. No stand included.","Elige tu color. No incluye soporte."],
      [opt("squad-base","red","Red","Rojo","assets/squad-red.jpg"),opt("squad-base","blue","Blue","Azul","assets/squad-blue.jpg"),
       opt("squad-base","black","Black","Negro","assets/real-squad-dark.jpg"),opt("squad-base","white","White","Blanco","assets/squad-white.jpg"),
       opt("squad-base","yellow","Yellow","Amarillo","assets/squad-yellow.jpg"),opt("squad-base","green","Green","Verde","assets/squad-green.jpg")]),
    ...(ops?.variants?.["prototype-1006~prototype"]?[card("prototype-1006","figures","Prototype 1006","Prototipo 1006","Building kit","Kit de construcción",
      "Build the Prototype with its long silver claws, or choose Test Subject for a black frame with pink and blue accents.",
      "Arma el Prototipo con sus largas garras plateadas o elige Sujeto de prueba, de estructura negra con detalles rosa y azul.",
      campaign,views,["One building kit in your chosen design","Un kit de construcción del diseño que elijas",
        "Assembly required","Requiere armado","Choose Prototype or Test Subject. Each is sold separately.",
        "Elige Prototipo o Sujeto de prueba. Se venden por separado."],
      [opt("prototype-1006","prototype","Prototype","Prototipo",prototype,{photos:views}),
       opt("prototype-1006","test-subject","Test Subject","Sujeto de prueba",subject,{photos:subjectViews})],
      {regularPrices,formatChoice:true})]:[]),
    ...arrivals,
    card("clone-8","figures","Clone 8","Clone 8","Tactical edition","Edición táctica",
      "Armored tactical figure with interchangeable gear. Choose your finish.",
      "Figura táctica con armadura y equipo intercambiable. Elige tu acabado.",
      canonicalPrices.clone,["assets/drop-photo-clone-gray.webp"],
      ["1 Clone 8 in the selected finish","1 Clone 8 en el acabado elegido","1:12 scale · pre-assembled & articulated","Escala 1:12 · armada y articulada","Original retail box included. Each color finish is sold separately.","Incluye caja original. Cada acabado se vende por separado."],
      [opt("clone-8","gray","Gray","Gris","assets/drop-photo-clone-gray.webp"),opt("clone-8","yellow","Yellow","Amarillo","assets/drop-photo-clone-yellow.webp"),
       opt("clone-8","blue","Blue","Azul","assets/drop-photo-clone-blue.webp"),opt("clone-8","red","Red","Rojo","assets/drop-photo-clone-red.webp"),
       opt("clone-8","black","Black","Negro","assets/drop-photo-clone-black.webp"),opt("clone-8","white","White","Blanco","assets/drop-photo-clone-white.webp")],
      cloneMxBlocked?{blockedMarkets:["MXN"]}:{}),
    card("filo-oscuro","figures","Filo Oscuro","Filo Oscuro","Boss edition","Edición jefe",
      "Armored boss figure with signature blade silhouette in three finishes.",
      "Figura jefe con armadura y espada en tres acabados.",
      canonicalPrices.boss,["assets/prod-real-filo-oscuro-hero.jpg"],
      ["1 Filo Oscuro boss figure","1 figura jefe Filo Oscuro","Approx. 14 cm · articulated","Aprox. 14 cm · articulada","Includes boss armor and blade accessories.","Incluye armadura de jefe y accesorios."],
      [opt("filo-oscuro","redblk","Black / Red","Negro / Rojo","assets/prod-real-filo-oscuro-hero.jpg"),
       opt("filo-oscuro","whtred","White / Red","Blanco / Rojo","assets/prod-real-filo-oscuro-hero.jpg"),
       opt("filo-oscuro","whtblu","White / Blue","Blanco / Azul","assets/prod-real-filo-oscuro-hero.jpg")]),
    card("spider-mech","figures","Aracno Spider-Mech","Aracno Spider-Mech","Boss edition","Edición jefe",
      "Articulated spider-mech boss with multi-limb back rig in three finishes.",
      "Jefe araña mecha articulado con brazos traseros en tres acabados.",
      canonicalPrices.boss,["assets/prod-real-spidermech-hero.jpg"],
      ["1 Aracno Spider-Mech figure","1 figura Aracno Spider-Mech","Articulated mech limbs","Extremidades mecha articuladas","Choose from Matte Black, Crimson Red or Cobalt Blue.","Elige entre Negro Mate, Rojo Carmesí o Azul Cobalto."],
      [opt("spider-mech","black","Matte Black","Negro Mate","assets/prod-real-spidermech-hero.jpg"),
       opt("spider-mech","red","Crimson Red","Rojo Carmesí","assets/prod-real-spidermech-hero.jpg"),
       opt("spider-mech","blue","Cobalt Blue","Azul Cobalto","assets/prod-real-spidermech-hero.jpg")]),
    card("dummy-9","figures","Unidad 9","Unidad 9","Translucent edition","Edición translúcida",
      "Translucent cyber-mecha figure engineered for glowing backlit poses.",
      "Figura mecha translúcida diseñada para poses con contraluz.",
      canonicalPrices.boss,["assets/prod-real-dummy9-hero.jpg","assets/prod-real-dummy9-clear-hero.jpg"],
      ["1 Unidad 9 translucent figure","1 figura translúcida Unidad 9","Translucent articulated armor","Armadura articulada translúcida","Available in Purple, Crystal Clear and Red.","Disponible en Morado, Cristal y Rojo."],
      [opt("dummy-9","purple","Translucent Purple","Morado Translúcido","assets/prod-real-dummy9-hero.jpg"),
       opt("dummy-9","clear","Translucent Crystal","Cristal Translúcido","assets/prod-real-dummy9-clear-hero.jpg"),
       opt("dummy-9","red","Translucent Red","Rojo Translúcido","assets/prod-real-dummy9-hero.jpg")]),
    card("pack-duo-base-13","packs","Base 13 Duo","Dúo Base 13","2 figures + stand","2 figuras + soporte",
      "Red and Blue Base 13 figures paired with one articulated action stand.",
      "Figuras Base 13 Roja y Azul con un soporte articulado.",
      canonicalPrices.duo,["assets/squad-red.jpg","assets/squad-blue.jpg","assets/prod-real-stand13-hero.jpg"],
      ["2 Base 13 figures (Red + Blue) + 1 stand","2 figuras Base 13 (Roja + Azul) + 1 soporte","Official bundle · assembled","Pack oficial · armadas","Includes both fixed colors plus one action stand.","Incluye ambos colores fijos y un soporte."],[],{packCount:2}),
    card("pack-trio-rgb","packs","RGB Trio","Trío RGB","3 figures + stand","3 figuras + soporte",
      "Red, Blue and Green Base 13 figures with an articulated action stand.",
      "Figuras Base 13 Roja, Azul y Verde con soporte articulado.",
      canonicalPrices.trio,["assets/prod-real-trio-rgb.jpg"],
      ["3 Base 13 figures (Red, Blue, Green) + 1 stand","3 figuras Base 13 (Roja, Azul, Verde) + 1 soporte","Official bundle · assembled","Pack oficial · armadas","Fixed RGB trio with one action stand included.","Trío RGB fijo con un soporte incluido."],[],{packCount:3}),
    card("pack-squad-6","packs","Six-Figure Squad","Escuadrón de seis","6 colors + 2 stands","6 colores + 2 soportes",
      "All six signature Base 13 colors together with two articulated action stands.",
      "Los seis colores Base 13 completos junto con dos soportes articulados.",
      canonicalPrices.squad6,["assets/prod-real-6pack-hero.jpg"],
      ["6 Base 13 figures (all 6 colors) + 2 stands","6 figuras Base 13 (los 6 colores) + 2 soportes","Complete squad · assembled","Escuadrón completo · armadas","All six fixed colors with two posing stands.","Los seis colores fijos con dos soportes."],[],{packCount:6}),
    card("pack-boss-duel","packs","Boss Duel","Duelo Boss","2 figures + stand","2 figuras + soporte",
      "Red Base 13 matched against your choice of boss rival plus an action stand.",
      "Base 13 Rojo frente al jefe rival que elijas más un soporte.",
      canonicalPrices.duel,["assets/prod-real-boss-duel-hero.jpg"],
      ["1 Red Base 13 + 1 boss figure + 1 stand","1 Base 13 Rojo + 1 figura jefe + 1 soporte","Official duel set","Set oficial de duelo","Choose Filo Oscuro, Aracno or Unidad 9 as the rival.","Elige Filo Oscuro, Aracno o Unidad 9 como rival."],
      [opt("pack-boss-duel","y1","Red + Filo Oscuro","Rojo + Filo Oscuro","assets/prod-real-boss-duel-hero.jpg"),
       opt("pack-boss-duel","65","Red + Aracno","Rojo + Aracno","assets/prod-real-boss-duel-hero.jpg"),
       opt("pack-boss-duel","95","Red + Unidad 9","Rojo + Unidad 9","assets/prod-real-boss-duel-hero.jpg")],{packCount:2}),
    card("pack-boss-vault","packs","Boss Vault 3 + 3","Bóveda Boss 3 + 3","6 figures + 2 stands","6 figuras + 2 soportes",
      "RGB Trio paired with all three boss figures and two articulated stands.",
      "Trío RGB junto con los tres jefes y dos soportes articulados.",
      canonicalPrices.vault,["assets/prod-real-boss-vault-hero.jpg"],
      ["3 Base 13 + 3 bosses + 2 stands","3 Base 13 + 3 jefes + 2 soportes","Ultimate collector vault","Bóveda completa de colección","Includes Red, Blue, Green, Filo Oscuro, Aracno, Unidad 9 and 2 stands.","Incluye Rojo, Azul, Verde, Filo Oscuro, Aracno, Unidad 9 y 2 soportes."],[],{packCount:6}),
    card("trail-bike","figures","Trail bike & rider","Moto con piloto","Rider included · 14+","Incluye piloto · 14+",
      "Red and black dirt bike with an articulated rider, rolling wheels and kickstand.",
      "Moto roja y negra con piloto articulado, ruedas giratorias y pata de apoyo.",
      canonicalPrices.bike,["assets/drop-photo-rider.webp","assets/drop-photo-trail.webp","assets/drop-photo-bike.webp","assets/drop-photo-bike-spec.webp"],
      ["1 motorcycle + 1 articulated rider","1 moto y 1 piloto articulado","Plastic · recommended ages 14+","Plástico · recomendado 14+","Turn the handlebars, roll the wheels or fold out the kickstand.","Gira el manubrio, mueve las ruedas y despliega el soporte."]),
    card("cloak","figures","Cloaked reaper","Segador con capa","Black / red","Negro / rojo",
      "Hooded articulated figure with black armor, red accents and a scythe.",
      "Figura articulada con capucha, armadura negra, detalles rojos y guadaña.",
      canonicalPrices.boss,["assets/drop-photo-cloak.webp","assets/drop-photo-cloak-kit.webp"],
      ["1 black and red reaper","1 segador negro y rojo","Approx. 14 cm · assembly required","Aprox. 14 cm · para armar","Includes hooded cloak and scythe weapon.","Incluye capa con capucha y guadaña."]),
    card("silver-knight","figures","Silver skeleton knight","Caballero esqueleto","Silver armor","Armadura plateada",
      "Articulated skeleton figure with removable silver armor and dark cape.",
      "Esqueleto articulado con armadura plateada desmontable y capa oscura.",
      canonicalPrices.boss,["assets/drop-photo-silver.webp","assets/drop-photo-silver-kit.webp"],
      ["1 skeleton knight kit","1 kit de caballero esqueleto","Removable silver armor","Armadura plateada desmontable","Includes cape and removable armor pieces.","Incluye capa y armadura desmontable."]),
    card("mech-stand","figures","Winged mech & stand","Mecha alado con soporte","Mecha Nova · Red","Mecha Nova · Rojo",
      "Red winged mech kit mounted on an included round display stand.",
      "Mecha rojo con alas y base redonda de exhibición incluida.",
      canonicalPrices.boss,["assets/drop-photo-mech.webp","assets/drop-photo-mech-size.webp","assets/drop-photo-mech-pose.webp"],
      ["1 red mech kit with stand","1 mecha rojo con soporte","Approx. 14 × 4.5 × 2 cm · assembly required","Aprox. 14 × 4.5 × 2 cm · para armar","One red winged model with round stand included.","Modelo rojo con alas y soporte redondo incluido."]),
    card("robot-dog","figures","Blue robot dog","Perro robot azul","Companion","Compañero",
      "Articulated quadruped robot companion with jointed legs and tail.",
      "Compañero robot cuadrúpedo con patas y cola articuladas.",
      canonicalPrices.single,["assets/drop-photo-dog.webp"],
      ["1 blue robot dog","1 perro robot azul","Jointed body and tail","Cuerpo y cola articulados","Humanoid figure shown in scenes is sold separately.","La figura humanoide se vende por separado."]),
    card("hoodie","gear","Mini hoodie","Sudadera mini","Figure apparel","Ropa para figura",
      "Tailored miniature fabric hoodie sized for 14 cm articulated figures.",
      "Sudadera de tela en miniatura a medida para figuras articuladas de 14 cm.",
      canonicalPrices.gear,["assets/drop-photo-hoodie-red.webp","assets/drop-photo-hoodie-black.webp","assets/drop-photo-hoodie.webp","assets/drop-photo-hoodie-size.webp"],
      ["1 miniature fabric hoodie","1 sudadera en miniatura","Fabric · approx. 10.2 × 7.2 cm","Tela · aprox. 10.2 × 7.2 cm","Figures are shown for fit only.","Las figuras solo muestran el ajuste."],
      [opt("hoodie","red","Red","Roja","assets/drop-photo-hoodie-red.webp"),opt("hoodie","black","Black","Negra","assets/drop-photo-hoodie-black.webp")]),
    card("action-stand-13","gear","Stop-Motion Stand 13","Soporte Stop-Motion 13","Posing stand","Soporte de pose",
      "Articulated display and stop-motion posing arm with weighted base.",
      "Brazo articulado de exhibición y stop-motion con base estable.",
      canonicalPrices.stand,["assets/prod-real-stand13-hero.jpg"],
      ["1 articulated action stand","1 soporte articulado","Compatible with 14 cm figures","Compatible con figuras de 14 cm","Holds aerial jumps, kicks and stop-motion frames.","Sostiene saltos aéreos, patadas y tomas stop-motion."]),
    card("ref-01","anime","Infinity Sorcerer · 14 cm","Hechicero Infinito · 14 cm","Collector Series · 14 cm","Serie Coleccionista · 14 cm",
      "White-hair sorcerer collector figure in articulated 14 cm scale.",
      "Figura coleccionable de hechicero de cabello blanco en escala articulada de 14 cm.",
      canonicalPrices.boss,[photoURL(characterRecords[0][4])],
      ["1 articulated collector figure","1 figura articulada de colección","14 cm scale","Escala 14 cm","Poseable limbs and display accessories included.","Incluye extremidades articuladas y accesorios."]),
    card("ref-02","anime","Cursed Duelists · 5 Editions","Duelistas Malditos · 5 Ediciones","Collector Series · 5 Editions","Serie Coleccionista · 5 Ediciones",
      "Articulated sorcerer collector lineup with five distinct outfit editions.",
      "Línea coleccionable articulada con cinco ediciones de atuendo distintas.",
      canonicalPrices.boss,[ref02Photos.dark,ref02Photos.grey,ref02Photos.black,ref02Photos.black1,ref02Photos.split],
      ["1 articulated figure in selected edition","1 figura articulada en la edición elegida","Approx. 14 cm","Aprox. 14 cm","Select your preferred edition before adding to bag.","Elige tu edición preferida antes de agregar a la bolsa."],
      [opt("ref-02","dark","Shadow Summoner · Dark Uniform","Invocador Sombra · Uniforme Oscuro",ref02Photos.dark),
       opt("ref-02","grey","Infinity Sorcerer · Grey Pants","Hechicero Infinito · Pantalón Gris",ref02Photos.grey),
       opt("ref-02","black","Infinity Sorcerer · Black Uniform","Hechicero Infinito · Uniforme Negro",ref02Photos.black),
       opt("ref-02","black1","Infinity Sorcerer · Black Alt","Hechicero Infinito · Negro Alt",ref02Photos.black1),
       opt("ref-02","split","Infinity Sorcerer · Split Edition","Hechicero Infinito · Edición Dividida",ref02Photos.split)],{formatChoice:true}),
    card("ref-03","anime","Solar Striker · Martial Edition","Guerrero Solar · Edición Marcial","Collector Series · Martial","Serie Coleccionista · Marcial",
      "Golden-hair martial arts collector figure in orange and blue gi.",
      "Figura coleccionable de artes marciales en uniforme naranja y azul.",
      canonicalPrices.boss,["assets/drop-collector-ref03.webp"],
      ["1 articulated collector figure","1 figura articulada de colección","Approx. 14 cm","Aprox. 14 cm","Fully articulated for dynamic martial arts battle stances.","Totalmente articulada para poses dinámicas de combate."]),
    card("ref-04","anime","Apex Vanguard · Cape Edition","Vanguardia Apex · Edición Capa","Collector Series · Hero","Serie Coleccionista · Héroe",
      "Red-cape hero collector figure engineered for aerial display poses.",
      "Figura coleccionable de héroe con capa roja diseñada para poses aéreas.",
      canonicalPrices.boss,["assets/drop-collector-ref04.webp"],
      ["1 articulated collector figure","1 figura articulada de colección","Approx. 14 cm","Aprox. 14 cm","Articulated superhero figure with signature red cape.","Figura articulada de superhéroe con capa roja."]),
    card("ref-05","anime","Pocket Striker · Compact Edition","Striker Compacto · Edición Mini","Collector Series · Compact","Serie Coleccionista · Compacta",
      "Compact articulated collector figure for desk display and posing.",
      "Figura coleccionable articulada compacta para escritorio y poses.",
      canonicalPrices.ref5,[photoURL(characterRecords[4][4])],
      ["1 articulated collector figure","1 figura articulada de colección","Compact scale","Escala compacta","Ready for tabletop display and action posing.","Lista para exhibición de escritorio y poses."])
  ];
}
// Keep the assembled figure, kits and pack presets on one product page.
// These two selections use the existing, independently verified kit mappings.
// They do not substitute an assembled figure for a kit, or draw on warehouse kits.
function baseFormats(ops){
  if(!supply)return [];
  const group=dropCards(firstDropItems()).filter(p=>["new-figure-kit","new-multicolor"].includes(p.id));
  return retailCatalog(group,pricingReview(ops)).filter(p=>p.limit);
}
export function resolveCanonicalBag(lines,currency,ops=debugOps){
  if(!ops||!Array.isArray(lines)||!lines.length||lines.length>100||
     typeof currency!=="string"||!Object.hasOwn(deliveryRates,currency))return null;
  const catalog=canonicalCatalog(ops);
  const [fee,threshold,dec]=deliveryRates[currency],scale=10**dec;
  const slot=Object.keys(deliveryRates).indexOf(currency);
  const pool={...(ops.nssComponents||{})};
  const used=new Set(),variants=new Map(),eligible=[],blocked=[],routed=[];
  let formats=null;
  let subtotal=0;
  for(const line of lines){
    if(!Array.isArray(line)||line.length!==2)return null;
    const [key,q]=line;
    if(typeof key!=="string"||used.has(key)||!Number.isInteger(q)||q<1||q>9)return null;
    used.add(key);
    const [id,code]=key.split("~"),slug=id.slice(4);
    if(key!==id+(code?"~"+code:""))return null;
    if(slug==="capsule-03"&&(code==="single"||code==="four")){
      blocked.push({key,reason:"unavailable"});continue;
    }
    if(slug==="figure-kit"||slug==="multicolor"){
      // Resolve the same edition, quantity and stock snapshot the buyer saw.
      formats??=retailCatalog(dropCards(firstDropItems()),pricingReview(ops));
      const pack=retailBag([line],currency,formats);
      if(!pack)return null;
      if(!pack.lines.length){blocked.push(...pack.blocked);continue}
      const groups=pack[pairKey].split(",").map(entry=>entry.split(":"));
      const components=code?.startsWith("pick.")?code.split(".").slice(1):[code];
      const refs=components.map(c=>ops.variants?.[slug+"~"+c]?.fallback).filter(Boolean);
      if(groups.some(([variant,n])=>refs.some(f=>f.variant===variant&&f.stock!=null&&
          Number(n)+(variants.get(variant)||0)>f.stock))){
        blocked.push({key,reason:"quantity"});continue;
      }
      for(const [variant,count] of groups){
        variants.set(variant,(variants.get(variant)||0)+Number(count));
        routed.push({key,opKey:key.slice(4),qty:Number(count),mode:"dsers_direct",provider:"DSers",variant,reason:"Selected kit or preset"});
      }
      subtotal+=pack.subtotal;
      eligible.push(line);continue;
    }
    const active=slug==="assembled"?"squad-base":slug;
    const item=catalog.find(p=>p.id==="new-"+active);
    if(!item)return null;
    const opt=item.choices.find(c=>c.code===code);
    if(item.choices.length?!opt:code!==undefined)return null;
    const opKey=active+(code?"~"+code:"");
    const route=computeOptionRoute(opKey,q,ops,pool,currency);
    if(route.mode==="unavailable"||!route.variant){blocked.push({key,reason:"unavailable"});continue}
    const vRec=ops.variants[opKey];
    if(route.mode==="nss_primary"&&vRec?.bom){
      for(const [sku,need] of Object.entries(vRec.bom))pool[sku]=(pool[sku]||0)-need*q;
    }else if(route.dsersQty!=null&&(variants.get(route.variant)||0)+q>route.dsersQty){
      blocked.push({key,reason:"quantity"});continue;
    }
    variants.set(route.variant,(variants.get(route.variant)||0)+q);
    const prices=opt?.prices||item.prices;
    subtotal+=Math.round(prices[slot]*scale)*q;
    eligible.push(line);
    routed.push({key,opKey,qty:q,mode:route.mode,provider:route.provider,variant:route.variant,reason:route.reason});
  }
  const shipping=!eligible.length||subtotal>=threshold*scale?0:Math.round(fee*scale);
  return {currency,lines:eligible,subtotal,shipping,total:subtotal+shipping,matched:variants.size,blocked,routed,
    items:eligible.map(([key,q])=>key+":"+q).join(","),
    [pairKey]:Array.from(variants,([variant,q])=>variant+":"+q).join(",")};
}
function pricingReview(ops=null){
  if(!supply)return {};
  const entries=Object.entries(supply.rows).filter(([key])=>!key.startsWith("capsule-03~")).map(([id,{unit,mxUnit,freight,mxFreight,basis,stock,sample,quote}])=>[id,{unit,mxUnit,freight,mxFreight,basis,stock,sample,quote}]);
  const rows=Object.fromEntries(entries);
  if(ops)for(const [id,row] of Object.entries(rows)){
    if(!/^(figure-kit|multicolor)~/.test(id))continue;
    const fb=ops.variants?.[id]?.fallback;
    if(!fb)continue;
    const verified=fb.equivalentVerified&&fb.variant===supply.rows[id].variant;
    row.stock=verified?(fb.stock??row.stock):0;
  }
  return {pricing:{date:supply.date,rows}};
}
function storeRecord(slug,option){
  if(slug==="capsule-03")return null;
  const key=slug+(option==="default"?"":"~"+option);
  const extra=extraMappings?.[key]||(slug==="ref-02"&&option==="default"?extraMappings?.["ref-02~dark"]:null);
  if(extra)return extra.product&&extra.variant?{product:extra.product,variant:extra.variant}:null;
  const record=supply?.rows[key];
  if(!record)return null;
  const id=slug.startsWith("ref-")?previewVariants?.[slug]:slug==="assembled"?previewVariants?.[option]:
    resolveDropOption(slug,option)?.variant;
  return id===record.variant ? record : null;
}
const deliveryRates={USD:[5.99,29,2],MXN:[119,669,2],EUR:[4.99,33,2],CLP:[6000,31990,0],PEN:[20,125,2]};
function assembledCard(){
  const text=(en,es)=>({en,es});
  const choices=sampleColors.filter(([key])=>supply||sampleLimit[key]).map(([code,en,es,,photo])=>({
    code,label:text(en,es),photo:photoURL(photo),photos:[photoURL(photo)],limit:sampleLimit[code]}));
  return {id:"new-assembled",type:"figures",title:text("Base 13","Base 13"),
    tag:text("Assembled","Armada"),subtitle:text("Choose a color. The figure comes assembled, without a stand.","Elige un color. La figura viene armada, sin soporte."),
    choices,prices:[26.49,492,23.99,22990,84.9],photo:choices[0].photo,photos:[choices[0].photo],
    spec:["1 figure","1 figura","Assembled · articulated","Armada · articulada","No stand included.","No incluye soporte."]};
}
function factoryCards(){
  const text=(en,es)=>({en,es});
  const note=["Owned factory stock · NextSmartShip fulfillment · 0 units received yet (awaiting warehouse receipt).","Inventario propio de fábrica · Envío NextSmartShip · 0 unidades recibidas aún (en tránsito al almacén)."];
  const choice=(code,en,es,photo,prices)=>({code,label:text(en,es),photo:"/"+photo,photos:["/"+photo],...(prices?{prices}:{})});
  const card=(slug,type,en,es,tagEn,tagEs,subEn,subEs,prices,photos,specStart,choices=[],packCount=1)=>({
    id:"new-"+slug,type,group:"factory",routing:"nss",factoryOwned:true,separateTab:slug==="squad-base",packCount,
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
  const note=["Availability and shipping are still being checked.","Estamos verificando las existencias y el envío."];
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
function marketReview(owner,ops=debugOps){
  if(ops){
    return {
      canonical:true,
      heroImage:"/assets/hero-clash.jpg",
      accountBase:shopBase,
      previewMember:true,
      promoEvents:canonicalPromoEvents,
      shopifyPromoSynced:true,
      memberRule:"repeat-v1",
      officialOpening:"2026-12-27T18:51:00Z",
      brand:brandContent,
      catalog:canonicalCatalog(ops),
      baseId:"new-squad-base",baseFormats:baseFormats(ops),
      rates:deliveryRates,
      debugAvailable:!!(debugHash||owner),
      owner:!!owner
    };
  }
  const text=(en,es)=>({en,es});
  const ref02Choices=[
    ["dark","Dark uniform","Uniforme oscuro","Sbb0f3203eb044411a30361b8f8ae5fb6O"],
    ["grey","Grey pants","Pantalón gris","Sa29573657908413c93391bf1ecf75ef68"],
    ["black","Black outfit","Traje negro","S12af9b3db27b4679aec71f908f19c9c0I"],
    ["black1","Black outfit · alt","Traje negro · alt","Sc3308a664fba41dc97ff951873988609x"],
    ["split","Split edition","Edición dividida","S29f5b6f3bf20474cb2b3949212ce8fd29"]
  ].map(([code,en,es,stem])=>({code,label:text(en,es),photo:photoURL(stem),photos:[photoURL(stem)]}));
  return {
    capsule:null,stock:assembledCard(),rates:deliveryRates,
    factory:factoryCards(),
    drafts:draftCards().filter(p=>p.id!=="new-yellow-tactical"),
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
          "Unavailable while rights and stock are being verified.","No disponible mientras se verifican los derechos y las existencias."],
        photo:photoURL(media),photos:[photoURL(media)],...(cmp?{comparison:cmp}:{})
      };
    }),
    ...pricingReview(),owner:!!owner,
    colors:owner?sampleColors.map(([code,en,es,,media])=>({code,en,es,limit:sampleLimit[code],photo:photoURL(media)})):[]
  };
}
// The browser sends only offer keys and quantities. Retail amounts and Shopify
// variants are derived independently. Unavailable lines stay out of the payment.
export function retailBag(lines,currency,formats=null){
  if(!supply||!Array.isArray(lines)||!lines.length||lines.length>100||
     typeof currency!=="string"||!Object.hasOwn(deliveryRates,currency))return null;
  const setup=formats?null:marketReview(false,null);
  const catalog=formats||retailCatalog(dropCards(firstDropItems()),setup).concat(setup.stock,setup.characters,setup.factory,setup.drafts);
  const [fee,threshold,dec]=deliveryRates[currency],scale=10**dec;
  const slot=Object.keys(deliveryRates).indexOf(currency);
  const used=new Set(),variants=new Map(),eligible=[],blocked=[];
  let subtotal=0;
  for(const line of lines){
    if(!Array.isArray(line)||line.length!==2)return null;
    const [key,q]=line;
    if(typeof key!=="string"||used.has(key)||!Number.isInteger(q)||q<1||q>9)return null;
    used.add(key);
    const [id,code]=key.split("~"),slug=id.slice(4);
    const item=catalog.find(p=>p.id===id);
    if(!item||key!==id+(code?"~"+code:""))return null;
    const opt=item.choices.find(c=>c.code===code);
    const picks=slug==="figure-kit"&&trioPicks(code,item.choices.filter(c=>!c.count),[2,3,6]);
    if(item.choices.length?!opt&&!picks:code!==undefined)return null;
    const components=picks||[code||"default"];
    const unavailable=item.testOnly||item.factoryOwned||item.draftOnly||item.unresolved||item.rightsPending||components.some(name=>{
      const c=item.choices.find(o=>o.code===name);
      const limit=c?.limit??item.limit;
      return !limit||q>limit;
    });
    if(unavailable){blocked.push({key,reason:"unavailable"});continue}
    const resolved=components.map(name=>storeRecord(slug,name));
    if(resolved.some(r=>!r))return null;
    const deltas=new Map();
    for(const row of resolved)deltas.set(row.variant,(deltas.get(row.variant)||0)+q);
    if(resolved.some(({stock,variant})=>stock!=null&&(variants.get(variant)||0)+deltas.get(variant)>stock)){
      blocked.push({key,reason:"quantity"});continue;
    }
    for(const [variant,amount] of deltas)variants.set(variant,(variants.get(variant)||0)+amount);
    const prices=picks?item.sizes[picks.length]:opt?.prices||item.prices;
    subtotal+=Math.round(prices[slot]*scale)*q;
    eligible.push(line);
  }
  const shipping=!eligible.length||subtotal>=threshold*scale?0:Math.round(fee*scale);
  return {currency,lines:eligible,subtotal,shipping,total:subtotal+shipping,matched:variants.size,blocked,
    items:eligible.map(([key,q])=>key+":"+q).join(","),
    [pairKey]:Array.from(variants,([variant,q])=>variant+":"+q).join(",")};
}
// Only the bound storefront proxy chooses the release. URL parameters, cookies
// and client-supplied headers never grant access to the preview environment.
function unavailableSelection(locale){
  const text=locale==="pt"?"Alguns itens não estão mais disponíveis. Volte à loja e confira sua sacola.":
    locale==="es"?"Algunos artículos ya no están disponibles. Vuelve a la tienda y revisa tu bolsa.":
    "Some items are no longer available. Return to the shop and review your cart.";
  return new Response(text,{status:409,headers:{"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8","Content-Language":locale==="pt"?"pt-BR":locale}});
}
function shelfShop(req,url){
  return url.origin===publicShopOrigin&&req.headers.get("X-M13-Shop-Edition")==="shelves-2";
}
function orbitShop(req,url){
  return shelfShop(req,url)||(url.origin===publicShopOrigin&&req.headers.get("X-M13-Shop-Edition")==="orbit-1");
}
async function publicShop(req,env,url){
  if(!debugOps)return new Response("Shop temporarily unavailable",{status:503});
  const shelves=shelfShop(req,url);
  if(shelves&&url.pathname==="/api/selected-bag"){
    const origin=req.headers.get("Origin");
    if(!["https://mision13.com","https://www.mision13.com"].includes(origin))return denyReview();
    const release=req.headers.get("X-M13-Component-Guard")==="v1";
    return configuredCheckout(req,{host:origin,serviceOrigin:publicShopOrigin,photoOrder:true,markets:MARKETS,
      ...(release?{stockCaps:env.M13_MANUAL_CAPS}:{previousProxy:true}),bom:key=>debugOps.variants?.[key]?.bom,
      setup:marketReview(false,reviewOps),resolve:reviewBag});
  }
  if(orbitShop(req,url)&&["/api/opening-counts","/api/opening-counts-qa"].includes(url.pathname))
    return receiveOpening(req,env,url.pathname.endsWith("-qa")?"qa":"shop");
  if(shelves&&["/api/search-demand","/api/search-demand-qa"].includes(url.pathname))
    return receiveSearch(req,countsEnabled(env)?env.OPENING_DB:null,url.pathname.endsWith("-qa")?"qa":"shop");
  const member=(FREE_SPIN_LIVE?/^\/api\/member\/(session|register|login|logout|challenge|google|spin)$/:/^\/api\/member\/(session|register|login|logout|challenge|google)$/).exec(url.pathname);
  const frame=/^\/api\/member\/button\/(en|es|pt)$/.exec(url.pathname);
  if(!url.search&&(member||frame||url.pathname==="/account-member-google.js")){
    const origin=req.headers.get("X-M13-Account-Origin");
    if(!["https://mision13.com","https://www.mision13.com"].includes(origin))return denyReview();
    if(member)return memberPreview(req,env.DB,member[1],origin);
    if(frame)return googleFrame(req,frame[1],"/account-member-google.js");
    if(req.method==="GET")return env.ASSETS.fetch(new Request(reviewHost+"/account-preview-google.js"));
    return denyReview();
  }
  if(!["GET","HEAD"].includes(req.method))return new Response(null,{status:405});
  if(url.pathname==="/try/shopify"){
    const qs=url.searchParams,locale=qs.get("lang"),currency=qs.get("currency"),items=qs.get("items");
    const cc=Array.from(MARKETS).find(([,code])=>code===currency)?.[0];
    if(req.method!=="GET"||qs.size!==3||!["es","en","pt"].includes(locale)||!cc||!items||items.length>6000||
       !/^new-[a-z0-9.~-]+:[1-9](?:,new-[a-z0-9.~-]+:[1-9])*$/.test(items))return denyReview();
    const lines=items.split(",").map(entry=>{const [key,n]=entry.split(":");return [key,Number(n)]});
    const bill=resolveCanonicalBag(lines,currency,shelves?reviewOps:debugOps);
    if(!bill?.[pairKey]||bill.blocked.length||bill.lines.length!==lines.length)
      return unavailableSelection(locale);
    return redirectReview(shopBase+"/buy/"+bill[pairKey]+"?ucp/version=2026-08-25&context/address_country="+cc+"&context/language="+(locale==="pt"?"pt-BR":locale));
  }
  if(/^\/assets\/(?:upcoming\/)?[\w.-]+\.(?:webp|png|jpe?g|svg|woff2|avif)$/i.test(url.pathname)){
    return env.ASSETS.fetch(new Request(new URL(url.pathname,reviewHost),{method:req.method}));
  }
  if(!["/","/index.html"].includes(url.pathname))return denyReview();
  const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const setup={...marketReview(false,shelves?reviewOps:debugOps),publicStore:true,previewMember:true,debugAvailable:false,owner:false};
  // Manual kits use the same market quotes as the matching family. Keep
  // these choices available for pricing without granting native stock.
  const kits=new Set(shelves?["new-squad-base","new-clone-8","new-filo-oscuro","new-spider-mech","new-dummy-9","new-action-stand-13"]:[]);
  // The Legends selection uses a separate manually fulfilled Shopify variant for each edition.
  if(shelves)setup.catalog=setup.catalog.map(p=>/^new-ref-0[1-5]$/.test(p.id)?{...p,limit:9,choices:p.choices.map(c=>({...c,limit:9}))}:p);
  setup.catalog=setup.catalog.filter(p=>p.limit>0||p.id===setup.baseId||kits.has(p.id))
    .map(p=>({...p,choices:p.choices.filter(c=>c.limit>0||kits.has(p.id))}));
  const geo=req.headers.get("X-M13-Country")||"XX";
  url.searchParams.delete("version");
  const overlay={setup,client:canonicalUI,styles:sampleStyles};
  const pages=withFreeSpin(orbitShop(req,url)?withShopPages(overlay,{},true,null,shelves):withShopHelp(overlay),{live:FREE_SPIN_LIVE});
  let html=req.method==="HEAD"?null:renderFirstDrop(nonce,url,geo,req.headers.get("Accept-Language"),false,null,orbitShop(req,url)?openingPage(pages,req,env):pages);
  if(html&&pages.finishLegends)html=pages.finishLegends(html,nonce);
  return new Response(html,{headers:{
    "Cache-Control":"no-store","Content-Type":"text/html; charset=utf-8","Referrer-Policy":"strict-origin","X-Content-Type-Options":"nosniff",
    "X-Frame-Options":"DENY","Cross-Origin-Opener-Policy":"same-origin-allow-popups","Permissions-Policy":"geolocation=(), camera=(), microphone=()",
    "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"' https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/; style-src 'self' 'unsafe-inline'; img-src 'self' "+(orbitShop(req,url)?"data: ":"")+shopBase+"/cdn/shop/files/; font-src 'self'; connect-src 'self' https://cloudflareinsights.com"+(shelves?" "+shopBase+"/api/2026-10/graphql.json":"")+"; frame-src 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"
  }});
}
async function reviewRoute(req,url,diagnostic,openingReport=false,stockCaps){
  if(!PREVIEW||url.origin!==reviewHost)return denyReview();
  if(["/try/preview-order","/try/bag","/try/capsule"].includes(url.pathname))return denyReview();
  if(debugOps&&url.pathname==="/try/photo-plan"){
    return photoCheckout(req,{host:reviewHost,shop:shopBase,markets:MARKETS,
      stockCaps,bom:key=>debugOps.variants?.[key]?.bom,
      setup:marketReview(false),resolve:resolveCanonicalBag});
  }
  if(debugOps&&["/try/selected-bag","/try/legend-bag"].includes(url.pathname)){
    return configuredCheckout(req,{host:reviewHost,shop:shopBase,markets:MARKETS,photoOrder:url.pathname==="/try/legend-bag",
      stockCaps,bom:key=>debugOps.variants?.[key]?.bom,
      setup:marketReview(false,reviewOps),resolve:reviewBag});
  }
  if(debugOps&&url.pathname==="/try/debug-auth"){
    if(req.method!=="POST"||url.search||req.headers.get("Origin")!==reviewHost)return denyReview();
    if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get("Content-Type")||"")||Number(req.headers.get("Content-Length")||0)>512)return reply(400,{ok:false});
    let body;try{body=await req.json();}catch{return reply(400,{ok:false});}
    const pass=typeof body?.passcode==="string"?body.passcode.trim():"";
    if(!pass||!debugHash||!constEq(await sha256Hex(pass),debugHash))return new Response(JSON.stringify({ok:false}),{status:403,headers:{...reviewHeaders,"Content-Type":"application/json"}});
    const tok=await expectedDebugToken();
    return new Response(JSON.stringify({ok:true}),{status:200,headers:{...reviewHeaders,"Content-Type":"application/json",...setDebugCookie(tok,43200)}});
  }
  if(debugOps&&url.pathname==="/try/debug-logout"){
    if(req.method!=="POST"||url.search||req.headers.get("Origin")!==reviewHost)return denyReview();
    return new Response(JSON.stringify({ok:true}),{status:200,headers:{...reviewHeaders,"Content-Type":"application/json",...setDebugCookie("",0)}});
  }
  if(debugOps&&url.pathname==="/try/debug-data"){
    if(req.method!=="GET"||url.search)return denyReview();
    if(!await hasDebugAuth(req))return new Response(JSON.stringify({error:"auth_required"}),{status:401,headers:{...reviewHeaders,"Content-Type":"application/json"}});
    const correctedFreshness="2026-12-26 10:35 PT · Suteng 888081745588 signed 12:10 Dec 26 CST (6 cartons), not yet physically received into NSS stock (NSS sellable=0)";
    const rawFresh=String(debugOps.nssFreshness||"");
    const nssFreshness=/12:00 PT|in transit/i.test(rawFresh)?correctedFreshness:rawFresh;
    const fixBlocker=b=>String(b).replace(/NSS=0 \(in transit\)|NSS=0 \(Suteng 888081745588 in transit\)/gi,"NSS=0 (888081745588 signed 12:10 Dec 26 CST, pending NSS warehouse receipt)");
    const outVariants={};
    for(const [k,v] of Object.entries(debugOps.variants||{})){
      const cleaned={...v,blockers:(v.blockers||[]).map(fixBlocker)};
      if(k.startsWith("clone-8~")&&cleaned.fallback){
        const fb={...cleaned.fallback};
        if(fb.aliexpressUrl?.includes("3256813212869977")){
          if(k.endsWith("~gray"))fb.usLanded="$8.99 Choice (+$1.99 <$10) = ~$10.98 US (ZZZ Toy Store 1005013399184729)";
          else if(k.endsWith("~yellow")||k.endsWith("~red"))fb.usLanded="$8.85 Choice (+$1.99 <$10) = ~$10.84 US (ZZZ Toy Store 1005013399184729)";
          else if(k.endsWith("~blue"))fb.usLanded="$8.92 Choice (+$1.99 <$10) = ~$10.91 US (ZZZ Toy Store 1005013399184729)";
          fb.mxLanded="MX 404 on 1005013399184729 · Alt Wall-E 1005013353881994: MX$168.90 + MX$198.98 = MX$367.88 (all 6 colors, pending DSers map)";
          fb.shippingStatus="US Choice (Jan 7–15) · MX blocked on 1005013399184729 (404)";
        }
        cleaned.fallback=fb;
        if(!cleaned.blockers.some(x=>x.includes("1005013353881994")))cleaned.blockers.push("MX blocked on 1005013399184729 (404); alternate Wall-E 1005013353881994 verified MX-shippable");
      }
      outVariants[k]={...cleaned,route:computeOptionRoute(k,1,debugOps,null,"USD"),mxRoute:computeOptionRoute(k,1,debugOps,null,"MXN")};
    }
    return new Response(JSON.stringify({
      updatedAt:"2026-12-26T11:10:00-08:00",nssFreshness,rightsNotice:debugOps.rightsNotice,
      promoSyncStatus:"Launch 15% and New Year 10% end Jan 3, 2027 at 10:51 AM PST. Member 5% has no scheduled end date. Shopify confirms eligibility and final totals.",
      dsersPortal:debugOps.dsersPortal,nssComponents:debugOps.nssComponents,variants:outVariants,
      debugOnlyCatalog:debugOps.debugOnlyCatalog||[],openingReport
    }),{status:200,headers:{...reviewHeaders,"Content-Type":"application/json"}});
  }
  if(url.pathname==="/try/sample-cart"){
    if(!debugOps||req.method!=="GET"||!await hasDebugAuth(req))return denyReview();
    const qs=url.searchParams;
    const locale=qs.get("lang"),currency=qs.get("currency")||"USD",items=qs.get("items"),layer=qs.get("layer")||"primary";
    const cc=Array.from(MARKETS).find(([,code])=>code===currency)?.[0];
    if(!["es","en","pt"].includes(locale)||!cc||!["primary","fallback"].includes(layer)||!items||items.length>2000||
       !/^new-[a-z0-9.~-]+:[1-9](?:,new-[a-z0-9.~-]+:[1-9])*$/.test(items))return denyReview();
    const pairs=[];
    for(const entry of items.split(",")){
      const [key,n]=entry.split(":"),opKey=key.slice(4),rec=debugOps.variants?.[opKey]?.[layer];
      if(!rec?.variant)return denyReview();
      pairs.push(rec.variant+":"+n);
    }
    return redirectReview(shopBase+"/buy/"+pairs.join(",")+"?ucp/version=2026-08-25&context/address_country="+cc+"&context/language="+(locale==="pt"?"pt-BR":locale));
  }
  if((supply||debugOps)&&url.pathname==="/try/shopify"){
    const qs=url.searchParams;
    const locale=qs.get("lang"),currency=qs.get("currency"),items=qs.get("items");
    const cc=Array.from(MARKETS).find(([,code])=>code===currency)?.[0];
    if(req.method!=="GET"||qs.size!==3||!["es","en","pt"].includes(locale)||!cc||
       !items||items.length>6000||!/^new-[a-z0-9.~-]+:[1-9](?:,new-[a-z0-9.~-]+:[1-9])*$/.test(items))return denyReview();
    const lines=items.split(",").map(entry=>{const [key,n]=entry.split(":");return [key,Number(n)]});
    const quote=debugOps?reviewBag(lines,currency):retailBag(lines,currency);
    // Compare submitted lines before Shopify merges repeated variants or expands kits.
    // A stale bag must be reviewed in full, even if some items could still ship.
    if(!quote?.[pairKey]||quote.blocked.length||quote.lines.length!==lines.length)
      return unavailableSelection(locale);
    // Shopify's advertised cart permalink format selects presentment currency by destination.
    return redirectReview(shopBase+"/buy/"+quote[pairKey]+"?ucp/version=2026-08-25&context/address_country="+cc+"&context/language="+(locale==="pt"?"pt-BR":locale));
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
  const dbgAuthed=debugOps?await hasDebugAuth(req):false;
  if(!session&&!(debugOps?dbgAuthed:(supply&&url.pathname==="/try/record")))return denyReview();
  if(url.pathname==="/try/leave"&&!url.search)return redirectReview((reviewPath||"/")+"#new",setReviewCookie("",0));
  const qs=url.searchParams;
  if(url.pathname==="/try/compare"){
    const item=qs.get("item"),source=qs.get("source");
    if(qs.size!==2||!Object.hasOwn(alternatives,item)||!Object.hasOwn(alternatives[item].links,source))return denyReview();
    return redirectReview(alternatives[item].links[source][4]);
  }
  if(url.pathname==="/try/record"){
    const slug=qs.get("item"),option=qs.get("option"),layer=qs.get("layer");
    const validSize=(qs.size===2&&!qs.has("layer"))||(qs.size===3&&["primary","fallback"].includes(layer));
    if(!validSize||!slug||!option||!/^[a-z0-9-]{3,24}$/.test(slug)||!/^[a-z0-9.-]{1,12}$/.test(option))return denyReview();
    let r=null;
    if(debugOps){
      const opKey=slug+(option==="default"?"":"~"+option);
      const v=debugOps.variants?.[opKey];
      if(v){
        const chosen=layer?v[layer]:(computeOptionRoute(opKey,1,debugOps).mode==="nss_primary"?v.primary:(v.fallback||v.primary));
        if(chosen?.product&&chosen?.variant)r={product:chosen.product,variant:chosen.variant};
      }else{
        const hidden=(debugOps.debugOnlyCatalog||[]).find(x=>x.id===slug);
        if(hidden?.product&&hidden?.variant)r={product:hidden.product,variant:hidden.variant};
      }
    }else{
      const character=characterRecords.findIndex(([id])=>id===slug);
      const target=character>=0 && option==="default" ? session?.records[character] : null;
      r=supply?storeRecord(slug,option):target?{product:target[0],variant:target[1]}:resolveDropOption(slug,option);
    }
    if(!r?.product||!r.variant||r.components)return denyReview();
    return redirectReview("https://admin.shopify.com/store/nmx7ht-xp/products/"+r.product+"/variants/"+r.variant);
  }
  return denyReview();
}

// Owner-authenticated canonical storefront overlay. Operational details load ONLY after server auth.
function canonicalUI({tr,panel,dialog,currency,lang,markets,setPreferences,setup,items,show,render,detailById,refreshDetail,getClock,setClock,getIdentity,setIdentity,quoteItem,promoRegular,money,lineLimit,help}){
  const route=setup.publicStore?"":location.pathname.replace(/\/$/,"");
  let debugOn=false,promoPreview=false,debugData=null,debugErr="",busy=false,squadIdx=0;
  const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const opKey=(p,code)=>p.id.slice(4)+(code?"~"+code:"");
  const accountUrl=()=>(setup.accountBase||"")+"/"+lang()+"/account";
  const recLink=(slug,opt,layer,label)=>'<a class="dbg-link" href="'+route+'/try/record?item='+encodeURIComponent(slug)+'&amp;option='+encodeURIComponent(opt||'default')+'&amp;layer='+layer+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  const extLink=(href,label)=>'<a class="dbg-link" href="'+esc(href)+'" target="_blank" rel="external noopener noreferrer nofollow" referrerpolicy="no-referrer">'+esc(label)+' ↗</a>';
  const modeMeta=m=>({
    nss_primary:{cls:"ok",txt:"PRIMARY"},
    dsers_fallback:{cls:"warn",txt:"FALLBACK"},
    dsers_direct:{cls:"info",txt:"DIRECT"},
    unavailable:{cls:"bad",txt:"UNAVAILABLE"}
  })[m]||{cls:"bad",txt:"UNAVAILABLE"};
  const activeRoute=v=>(currency()==="MXN"&&v?.mxRoute)?v.mxRoute:(v?.route||{});
  async function loadDebugData(){
    const r=await fetch(route+"/try/debug-data",{credentials:"same-origin"});
    if(r.status===200){debugData=await r.json();debugOn=true;debugErr="";return true;}
    return false;
  }
  function openDebugPrompt(){
    show('<div class="inner dbg-modal"><small>OWNER DEBUG</small><h2 id="panel-title">'+tr("Owner Debug Mode","Modo Debug del dueño")+'</h2>'+
      '<p>'+tr("Authenticate with the server to inspect live fulfillment routing, inventory freshness, store links, landed costs and blockers. Nothing is sent in customer HTML.","Autentícate con el servidor para ver el enrutamiento, inventario, enlaces, costos y bloqueos. Nada se envía en el HTML público.")+'</p>'+
      '<label class="dbg-lbl" for="dbg-pass">'+tr("Debug passcode","Código de acceso")+'</label>'+
      '<input type="password" id="dbg-pass" class="dbg-input" autocomplete="off" spellcheck="false" placeholder="'+tr("Enter owner passcode","Ingresa el código")+'">'+
      '<p id="dbg-err" class="dbg-err" role="alert">'+esc(debugErr)+'</p>'+
      '<div class="dbg-actions"><button type="button" class="cta" data-debug-submit>'+tr("Unlock Debug","Desbloquear Debug")+'</button>'+
      '<button type="button" class="continue" data-back>'+tr("Cancel","Cancelar")+'</button></div></div>');
    setTimeout(()=>panel.querySelector("#dbg-pass")?.focus(),20);
  }
  // Website accounts never imply Shopify account identity or checkout eligibility.
  let member=null, memberMode="register", memberChecked=false;
  const memberLabel=()=>member?.provider==="google"&&member.name?member.name:member?.email||"";
  const memberPath=setup.publicStore?"/api/member/":"/api/preview-member/";
  const memberApi=async(action,body={})=>{
    const r=await fetch(memberPath+action,{method:"POST",credentials:"same-origin",cache:"no-store",
      headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:JSON.stringify(body)});
    return {ok:r.ok,data:await r.json()};
  };
  async function refreshMember(reopen=false){
    if(!setup.previewMember)return;
    try{
      const r=await memberApi("session");
      member=r.ok&&r.data.signedIn===true?r.data:null;
    }catch{member=null}
    memberChecked=true;
    render();
    if(reopen){if(member){if(dialog.open)dialog.close();location.hash="account";renderAccountPage();}else if(location.hash==="#account"){location.hash="new";}else openMember();}
  }
  function accountSettings(){
    const options=(values,current)=>values.map(([v,label])=>'<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(label)+'</option>').join("");
    return '<section class="member-account-card member-settings"><small>'+tr("PREFERENCES","PREFERENCIAS")+'</small><h2>'+tr("Account settings","Configuración de cuenta")+'</h2><div class="member-setting-row"><label for="member-language">'+tr("Language","Idioma")+'</label><select id="member-language">'+options([["en","English"],["es","Español"]],lang())+'</select></div><div class="member-setting-row"><label for="member-currency">'+tr("Currency","Moneda")+'</label><select id="member-currency">'+options(markets.map(v=>[v,v]),currency())+'</select></div><p>'+tr("Initially based on your location. Your choices are remembered on this device.","Inicialmente según tu ubicación. Tus preferencias se guardan en este dispositivo.")+'</p></section>';
  }
  document.addEventListener("change",e=>{if(setup.previewMember&&["member-language","member-currency"].includes(e.target.id))setPreferences(e.target.id==="member-language"?e.target.value:lang(),e.target.id==="member-currency"?e.target.value:currency());});
  function renderAccountPage(){
    if(!setup.previewMember)return false;
    const main=document.querySelector("main#top");
    if(!main)return false;
    let pg=document.querySelector("#member-account-page");
    const active=location.hash==="#account";
    if(!pg){pg=document.createElement("section");pg.id="member-account-page";pg.className="member-account-page";main.prepend(pg);}
    pg.hidden=!active;
    for(const el of main.children)if(el!==pg)el.hidden=active;
    document.body.classList.toggle("on-member-page",active);
    if(!active)return false;
    if(!memberChecked){
      pg.innerHTML='<p class="fine">'+tr("Checking your account…","Comprobando tu cuenta…")+'</p>';
    }else if(!member){
      pg.innerHTML='<div class="member-account-card"><small>MISIÓN13</small><h1>'+tr("Your account","Tu cuenta")+'</h1><p>'+tr("Create an account or sign in to see your member benefits.","Crea una cuenta o inicia sesión para ver tus beneficios.")+'</p><button class="cta" data-member-mode="register">'+tr("Create account","Crear cuenta")+'</button> <a href="#new">'+tr("Back to shop","Volver a la tienda")+'</a></div>'+accountSettings();
    }else{
      pg.innerHTML='<div class="member-account-head"><div><small>MISIÓN13 · '+tr("MEMBER ACCOUNT","CUENTA DE MIEMBRO")+'</small><h1>'+esc(memberLabel())+'</h1><p>'+esc(member.email)+'</p></div><button type="button" class="member-signout" data-member-logout>'+tr("Sign out","Cerrar sesión")+'</button></div>'+
        '<div class="member-account-grid"><section class="member-account-card"><small>'+tr("MEMBER BENEFIT","BENEFICIO DE MIEMBRO")+'</small><h2>'+tr("Extra 5%","5% adicional")+'</h2><p>'+(setup.publicStore?tr("Eligible members save 5% on every order. Sign in to Shopify at checkout to confirm your discount.","Los miembros elegibles ahorran un 5 % en cada pedido. Inicia sesión en Shopify al pagar para confirmar tu descuento."):tr("Your member price is an estimate. Shopify confirms eligibility at checkout.","Tu precio de miembro es una estimación. Shopify confirma si calificas al pagar."))+'</p><span class="signup-confirmed-pill">'+tr("Shopify verification required","Requiere verificación en Shopify")+'</span></section>'+
        '<section class="member-account-card"><small>'+tr("ORDERS","PEDIDOS")+'</small><h2>'+tr("Order history","Historial de pedidos")+'</h2><p>'+(setup.publicStore?tr("Your Shopify orders are managed separately. View your actual orders, tracking and returns in Shopify.","Tus pedidos se gestionan por separado. Consulta tus pedidos, seguimiento y devoluciones en Shopify."):tr("Your Shopify orders aren't synced to this preview account yet. View actual orders, tracking and returns in Shopify.","Tus pedidos de Shopify aún no se sincronizan con esta cuenta de prueba. Consulta tus pedidos, seguimiento y devoluciones en Shopify."))+'</p><a class="cta wide" href="'+esc(accountUrl())+'" target="_blank" rel="noopener noreferrer">'+tr("View orders in Shopify","Ver pedidos en Shopify")+' →</a></section></div>'+accountSettings()+
        '<a class="member-back" href="#new">← '+tr("Back to shop","Volver a la tienda")+'</a>';
    }
    document.title="MISIÓN13 · "+tr("My account","Mi cuenta");
    return true;
  }
  function openMember(mode=memberMode){
    memberMode=mode;
    if(member){if(dialog.open)dialog.close();location.hash="account";renderAccountPage();return;}
    const registering=mode==="register";
    show('<div class="inner member-panel"><small>MISIÓN13 · '+(setup.publicStore?tr("MEMBER ACCOUNT","CUENTA DE MIEMBRO"):tr("PREVIEW ACCOUNT","CUENTA DE PRUEBA"))+'</small><h2 id="panel-title">'+(registering?tr("Create your account","Crea tu cuenta"):tr("Sign in","Iniciar sesión"))+'</h2><p>'+(setup.publicStore?tr("Create a MISIÓN13 account or continue as a guest. Shopify manages checkout and order history separately.","Crea una cuenta MISIÓN13 o continúa como invitado. Shopify gestiona el pago y los pedidos por separado."):tr("Use your MISIÓN13 account or continue as a guest. Test accounts are separate from live checkout.","Usa tu cuenta MISIÓN13 o continúa como invitado. Las cuentas de prueba están separadas del pago real."))+'</p>'+
      '<iframe id="member-google" title="'+tr("Sign in with Google","Acceder con Google")+'" src="'+memberPath+'button/'+lang()+'" allow="identity-credentials-get" referrerpolicy="strict-origin" style="width:100%;height:58px;border:0"></iframe>'+
      '<div class="fine" style="text-align:center;margin:6px 0">'+tr("or use email","o usa correo")+'</div>'+
      '<label for="member-email">'+tr("Email","Correo electrónico")+'</label><input id="member-email" class="dbg-input" inputmode="email" autocomplete="email" maxlength="254" placeholder="'+tr("Email address","Correo electrónico")+'">'+
      '<label for="member-password">'+tr("Password","Contraseña")+'</label><input id="member-password" class="dbg-input" type="password" autocomplete="'+(registering?"new-password":"current-password")+'" minlength="12" maxlength="128" placeholder="'+tr("At least 12 characters","Al menos 12 caracteres")+'">'+
      '<p id="member-status" class="fine" role="status"></p><button type="button" class="cta wide" data-member-submit="'+mode+'">'+(registering?tr("Create account","Crear cuenta"):tr("Sign in","Iniciar sesión"))+'</button>'+
      '<button type="button" class="continue member-switch" style="font-size:12px;font-weight:500;margin:8px auto;min-height:36px" data-member-mode="'+(registering?"login":"register")+'">'+(registering?tr("Already have an account? Sign in here","¿Ya tienes cuenta? Inicia sesión aquí"):tr("Create an account","Crear una cuenta"))+'</button>'+
      '<button type="button" class="continue" data-back>'+tr("Continue shopping","Seguir comprando")+'</button><p class="fine">'+(setup.publicStore?tr("Use a unique password. Email ownership is not verified yet. See our ","Usa una contraseña única. El correo aún no está verificado. Consulta nuestra ")+'<a href="/privacy/?lang='+lang()+'">'+tr("privacy policy","política de privacidad")+'</a>':tr("Use a unique test password. Do not reuse a real password.","Usa una contraseña de prueba única. No reutilices una contraseña real."))+'</p></div>');
  }
  async function submitMember(mode){
    const email=panel.querySelector("#member-email")?.value.trim()||"",input=panel.querySelector("#member-password");
    const password=input?.value||"",status=panel.querySelector("#member-status"),button=panel.querySelector("[data-member-submit]");
    if(!button||button.disabled)return;
    if(!email||password.length<12){status.textContent=tr("Enter an email and a password of at least 12 characters.","Introduce un correo y una contraseña de al menos 12 caracteres.");return;}
    button.disabled=true;status.textContent=tr("Working…","Procesando…");
    try{
      const r=await memberApi(mode,{email,password});
      input.value="";
      if(r.ok&&r.data.signedIn){await refreshMember(true);return;}
      status.textContent=tr("Could not sign in or create account. Try again later or use a different email.","No se pudo entrar o crear la cuenta. Intenta de nuevo más tarde o usa otro correo.");
    }catch{input.value="";status.textContent=tr("Connection unavailable.","Conexión no disponible.");}
    finally{button.disabled=false;}
  }
  if(setup.previewMember){
    window.addEventListener("message",e=>{
      const frame=panel.querySelector("#member-google");
      if(e.origin===location.origin&&frame&&e.source===frame.contentWindow&&e.data?.type==="m13-google"){
        if(e.data.state==="complete")refreshMember(true);
        if(e.data.state==="failure"){const status=panel.querySelector("#member-status");if(status)status.textContent=tr("Google sign-in could not complete. Try email or retry.","No se pudo acceder con Google. Intenta con correo o reintenta.");}
      }
    });
    panel.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target?.id==="member-password"){e.preventDefault();submitMember(memberMode);}});
    // Let the main renderer finish constructing its state before refreshing.
    queueMicrotask(()=>refreshMember());
  }
  function openWelcomeOffer(idn){
    if(setup.previewMember&&!promoPreview){openMember();return;}
    const acc=accountUrl();
    const simButtons=debugOn&&promoPreview&&!setup.shopifyPromoSynced?
      '<div class="dbg-qa-row" style="margin:12px 0"><span>'+tr("Preview eligibility state:","Simular estado de elegibilidad:")+'</span>'+
      [["qualifying",tr("Signed-in member (−30%)","Miembro con sesión iniciada (−30%)")],["pending",tr("Unverified email","Correo sin verificar")],["redeemed",tr("Returning member","Miembro recurrente")],["signed_out",tr("Signed out (−25%)","Sin sesión (−25%)")]]
        .filter(([k])=>k!==idn).map(([k,lbl])=>'<button type="button" data-identity="'+k+'" class="profile'+(k==="qualifying"?" cta":"")+'">'+lbl+'</button>').join("")+'</div>':"";
    show('<div class="inner"><small>'+tr("MEMBER OFFER · EXTRA −5%","OFERTA PARA MIEMBROS · −5% EXTRA")+'</small><h2 id="panel-title">'+tr("Member discount","Descuento para miembros")+'</h2>'+
      '<p>'+(setup.publicStore&&!setup.shopifyPromoSynced?tr("Sign in to your Shopify account now, then return here to shop. The member offer is scheduled, not active yet.","Inicia sesión en Shopify y vuelve a la tienda. La oferta para miembros está programada y aún no está activa."):tr("Sign in to your Shopify customer account for an extra 5% on every eligible order, even after seasonal offers end. No first-order restriction or email subscription is required. If prompted, sign in again at checkout.","Inicia sesión en tu cuenta de Shopify para recibir un 5% adicional en cada pedido elegible, incluso después de las promociones de temporada. No es necesario que sea tu primera compra ni suscribirte al correo. Si se solicita, inicia sesión al pagar."))+'</p>'+
      simButtons+
      '<p class="fine">'+tr("Note: Your Shopify customer account (order history & eligibility) is separate from your local heart-saved wishlist.","Nota: Tu cuenta de cliente en Shopify (pedidos y elegibilidad) es independiente de tu lista local de favoritos.")+'</p>'+
      (setup.accountBase?'<a class="cta wide" href="'+esc(acc)+'" target="_blank" rel="noopener noreferrer">'+tr("Sign in / Create Shopify Account","Entrar / Crear cuenta en Shopify")+' ↗</a>':"")+
      '<button type="button" class="continue" data-back>'+tr("Continue shopping","Seguir comprando")+'</button></div>');
  }
  async function submitPasscode(){
    if(busy)return;
    const inp=panel.querySelector("#dbg-pass");
    const val=(inp?.value||"").trim();
    if(!val){debugErr=tr("Enter the passcode.","Ingresa el código.");const e=panel.querySelector("#dbg-err");if(e)e.textContent=debugErr;return;}
    busy=true;
    try{
      const r=await fetch(route+"/try/debug-auth",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({passcode:val})});
      if(r.status===200&&await loadDebugData()){
        if(dialog.open)dialog.close();
        render();
      }else{
        debugErr=tr("Invalid passcode.","Código incorrecto.");
        const e=panel.querySelector("#dbg-err");if(e)e.textContent=debugErr;
      }
    }catch{
      debugErr=tr("Connection error.","Error de conexión.");
      const e=panel.querySelector("#dbg-err");if(e)e.textContent=debugErr;
    }finally{busy=false;}
  }
  panel.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target?.id==="dbg-pass"){e.preventDefault();submitPasscode();}});
  function mountHeader(tools,nav){
    if(nav){
      nav.innerHTML='<a href="#new">'+tr("Shop","Tienda")+'</a><a href="#videos">'+tr("Videos","Videos")+'</a><a href="#squad">'+tr("Squad","Escuadrón")+'</a><a href="#faq">'+tr("FAQ","Preguntas")+'</a>';
    }
    if(nav&&!setup.publicStore)nav.insertAdjacentHTML("beforeend",'<a href="#game">'+tr("Game","Juego")+'</a><a href="#fan-clips">'+tr("Fan clips","Clips de fans")+'</a><a href="#feedback">'+tr("Feedback","Contacto")+'</a><a href="#experience-lab">'+tr("Experiences","Experiencias")+'</a>');
    if(nav&&!setup.publicStore){
      const header=nav.closest("header");let jumps=header?.querySelector(".preview-jumps");
      if(header&&!jumps){jumps=document.createElement("nav");jumps.className="preview-jumps";jumps.setAttribute("aria-label",tr("Preview sections","Secciones de vista previa"));header.appendChild(jumps);}
      if(jumps)jumps.innerHTML='<a href="#new">'+tr("Shop","Tienda")+'</a><a href="#game">'+tr("Game","Juego")+'</a><a href="#fan-clips">'+tr("Fan clips","Clips de fans")+'</a><a href="#feedback">'+tr("Feedback","Contacto")+'</a><a href="#experience-lab">'+tr("Experiences","Experiencias")+'</a>';
    }
    if(!tools)return;
    if(setup.previewMember){tools.querySelector("#market").style.display="none";tools.querySelector("#language").style.display="none";}
    if(setup.accountBase){
      let acc=tools.querySelector("#account-link");
      if(!acc){
        acc=document.createElement("a");
        acc.id="account-link";acc.className="tool-link";acc.target="_blank";acc.rel="noopener noreferrer";
        const bagBtn=tools.querySelector("#bag");
        tools.insertBefore(acc,bagBtn||null);
      }
      acc.href=setup.previewMember?"#account":accountUrl();
      if(setup.previewMember){acc.removeAttribute("target");acc.onclick=e=>{e.preventDefault();if(dialog.open)dialog.close();location.hash="account";renderAccountPage();window.scrollTo(0,0);};}
      acc.setAttribute("aria-label",setup.previewMember?tr("MISIÓN13 Account","Cuenta MISIÓN13"):tr("Shopify Account & Orders","Cuenta y pedidos en Shopify"));
      acc.title=setup.previewMember&&member?memberLabel():tr("Account & Orders","Cuenta y pedidos");
      acc.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span class="acc-txt">'+(setup.previewMember&&member?esc(memberLabel()):tr("Account","Cuenta"))+'</span>';
    }
    if(!setup.debugAvailable)return;
    let btn=tools.querySelector("#debug-toggle");
    if(!btn){
      btn=document.createElement("button");
      btn.id="debug-toggle";btn.type="button";btn.dataset.debugToggle="1";
      tools.appendChild(btn);
    }
    btn.setAttribute("aria-pressed",String(debugOn));
    btn.className="dbg-toggle"+(debugOn?" is-on":"");
    btn.textContent=debugOn?"Debug ON":"Debug";
    btn.title=debugOn?tr("Turn Debug OFF","Apagar Debug"):tr("Owner Debug Mode","Modo Debug");
  }
  let labMode="reyes",labIndex=0;
  function mountVisualLab(host,b){
    if(setup.publicStore||!host)return;
    const section=document.createElement("section");
    section.id="experience-lab";section.className="brand-sec m13-lab";
    const modes=[["reyes","01","Día de Reyes","Día de Reyes"],["command","02","Command Center","Centro de mando"],["arena","03","Energy Arena","Arena de energía"]];
    section.innerHTML='<div class="lab-head"><div><p class="sec-kicker">MISIÓN13 / EXPERIENCE LAB</p><h2>'+tr("Three worlds. One mission.","Tres mundos. Una misión.")+'</h2></div><span>'+tr("PREVIEW EXPERIMENT","EXPERIMENTO DE VISTA PREVIA")+'</span></div><div class="lab-tabs" role="group">'+modes.map(([id,n,en,es])=>'<button type="button" data-lab-mode="'+id+'" aria-pressed="false"><small>'+n+'</small>'+tr(en,es)+'</button>').join("")+'</div><div class="lab-stage" tabindex="0" role="region" aria-label="'+tr("Interactive showcase","Demostración interactiva")+'"><canvas aria-hidden="true"></canvas><div class="lab-grid"></div><div class="lab-ring"><i></i><i></i><i></i></div><div class="lab-art"><img alt=""></div><div class="lab-copy"><p class="lab-kicker"></p><h3></h3><p class="lab-desc"></p><button type="button" class="lab-action"></button></div><div class="lab-hud"><span>13 / LIVE FX</span><span class="lab-readout">00.00</span></div><div class="lab-beam"></div></div><p class="lab-note">'+tr("Move your pointer or tilt the visual by touch. Tap the action button or press Space when the showcase is focused.","Mueve el cursor o desliza sobre la escena. Pulsa el botón o Espacio con la escena enfocada.")+'</p>';
    host.insertBefore(section,host.firstChild);
    const stage=section.querySelector(".lab-stage"),canvas=stage.querySelector("canvas"),ctx=canvas.getContext("2d"),art=stage.querySelector("img");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const data={
      reyes:{k:tr("JAN 06 / FESTIVAL DE ESTRELLAS","06 ENE / FESTIVAL DE ESTRELLAS"),title:tr("Follow the star.","Sigue la estrella."),desc:tr("A celebration of imagination, wonder and the figures that come to life.","Una celebración de imaginación, magia y figuras que cobran vida."),action:tr("Reveal the gift","Revelar la sorpresa"),color:"#ffca60"},
      command:{k:tr("MISSION CONTROL / AUTHORIZED ACCESS","CONTROL DE MISIÓN / ACCESO AUTORIZADO"),title:tr("Deploy your squad.","Despliega tu escuadrón."),desc:tr("A holographic tactical briefing. Scan the next character to explore the roster.","Una central táctica holográfica. Escanea al siguiente personaje."),action:tr("Cycle character","Cambiar personaje"),color:"#32ddff"},
      arena:{k:tr("CORE SYSTEM / ENERGY UNSTABLE","SISTEMA CENTRAL / ENERGÍA INESTABLE"),title:tr("Unleash the core.","Libera el núcleo."),desc:tr("Charge the energy field and watch the particles react to your movement.","Carga el campo de energía y observa cómo las partículas reaccionan."),action:tr("Pulse the core","Activar el núcleo"),color:"#fa4056"}
    };
    let px=.5,py=.5,burst=0,frame=0,w=0,h=0,t=0,isVisible=true;
    const particles=Array.from({length:85},(_,i)=>({x:Math.sin(i*12.71)*.5+.5,y:Math.cos(i*5.17)*.5+.5,s:1+(i%4)*.5,phase:i*.618}));
    function select(mode,cycle=false){
      labMode=mode;const d=data[mode];stage.dataset.lab=mode;stage.style.setProperty("--lab-accent",d.color);
      section.querySelectorAll("[data-lab-mode]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.labMode===mode)));
      const ch=b.squad[labIndex%b.squad.length]||b.squad[0];
      art.src=ch.img;art.alt=ch.name[lang()];
      stage.querySelector(".lab-kicker").textContent=d.k;stage.querySelector("h3").textContent=d.title;
      stage.querySelector(".lab-desc").textContent=d.desc;stage.querySelector(".lab-action").textContent=d.action;
      stage.classList.remove("lab-pulse");if(cycle)trigger(false);if(reduced)draw();
    }
    function trigger(advance=true){
      if(advance&&labMode==="command"){labIndex=(labIndex+1)%b.squad.length;select(labMode);}
      burst=1;stage.classList.remove("lab-pulse");void stage.offsetWidth;stage.classList.add("lab-pulse");
      if(labMode==="reyes")stage.querySelector(".lab-desc").textContent=tr("Your surprise: meet the squad. Happy Día de Reyes!","Tu sorpresa: conoce al escuadrón. ¡Feliz Día de Reyes!");
      if(reduced)draw();
    }
    function draw(){
      if(!ctx)return;
      ctx.clearRect(0,0,w,h);const d=data[labMode],cx=w*px,cy=h*py;
      for(const p of particles){
        const a=p.phase+t*.006, force=bursty();let x,y;
        if(labMode==="arena"){const r=(35+p.x*Math.min(w,h)*.61)*(1+force*.38);x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r*.7;}
        else if(labMode==="reyes"){x=((p.x*w+Math.sin(a)*35+w)%w);y=((p.y*h+t*(.2+p.s*.08)+h)%h);}
        else{x=p.x*w+Math.sin(a)*12;y=p.y*h+Math.cos(a)*9;}
        ctx.globalAlpha=.28+p.s*.12;ctx.fillStyle=d.color;ctx.beginPath();ctx.arc(x,y,p.s+force*1.3,0,Math.PI*2);ctx.fill();
        if(labMode==="arena"&&p.s>2){ctx.strokeStyle=d.color;ctx.globalAlpha=.11;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.stroke();}
      }
      ctx.globalAlpha=1;
    }
    function bursty(){return burst;}
    function resize(){const rect=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);w=rect.width;h=rect.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
    function loop(){if(!stage.isConnected)return;if(isVisible&&!document.hidden){t++;burst*=.97;draw();if(t%12===0)stage.querySelector(".lab-readout").textContent=String(Math.round(px*100)).padStart(2,"0")+"."+String(Math.round(py*100)).padStart(2,"0");}frame=requestAnimationFrame(loop);}
    stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();px=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));py=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));stage.style.setProperty("--mx",px*100+"%");stage.style.setProperty("--my",py*100+"%");stage.style.setProperty("--rx",(py-.5)*-8+"deg");stage.style.setProperty("--ry",(px-.5)*12+"deg");if(reduced)draw();});
    stage.addEventListener("pointerleave",()=>{stage.style.setProperty("--rx","0deg");stage.style.setProperty("--ry","0deg");});
    stage.addEventListener("keydown",e=>{if(e.target===stage&&(e.key===" "||e.key==="Enter")){e.preventDefault();trigger();}});
    section.querySelector(".lab-action").addEventListener("click",()=>trigger());
    section.querySelectorAll("[data-lab-mode]").forEach(btn=>btn.addEventListener("click",()=>select(btn.dataset.labMode,true)));
    if("IntersectionObserver" in window){const io=new IntersectionObserver(entries=>{isVisible=entries[0].isIntersecting;if(!stage.isConnected)io.disconnect();});io.observe(stage);}
    if("ResizeObserver" in window){const ro=new ResizeObserver(()=>{if(stage.isConnected)resize();else ro.disconnect();});ro.observe(stage);}
    select(labMode);resize();if(!reduced)frame=requestAnimationFrame(loop);
  }
  function mountPackLadder(p,host){
    if(setup.publicStore||!host||p.id!==setup.baseId)return;
    const ladder=document.createElement("section");ladder.className="community-preview pack-ladder";
    const prices=[19.87,29.81,39.74,49.49,59.49,69.55];
    ladder.innerHTML='<p class="sec-kicker">'+tr("PACK DEALS · PROPOSAL","OFERTAS POR PAQUETE · PROPUESTA")+'</p><h3>'+tr("Build a squad of 1–6","Arma un escuadrón de 1–6")+'</h3><p class="community-note">'+tr("USD draft prices before membership, shipping and tax. Demo only; not checkout prices.","Precios de prueba en USD antes de membresía, envío e impuestos. No son precios de pago.")+'</p><div class="ladder-choices">'+prices.map((price,i)=>'<button type="button" data-ladder-count="'+(i+1)+'" aria-pressed="'+(i===0)+'"><strong>'+(i+1)+' ×</strong><b>$'+price.toFixed(2)+'</b><small>$'+(price/(i+1)).toFixed(2)+' / '+tr("each","unidad")+'</small></button>').join("")+'</div><div class="ladder-colors"></div><p class="ladder-total" aria-live="polite"></p>';
    host.insertBefore(ladder,host.querySelector(".actions")||null);
    const colors=p.choices.filter(c=>/^(red|blue|green|white|black|yellow)$/.test(c.code));let count=1,chosen=[];
    const total=()=>{const remaining=new Map(colors.map(c=>[c.code,c.limit||0]));const sufficient=chosen.slice(0,count).every(code=>{const n=remaining.get(code)||0;remaining.set(code,n-1);return n>0;});ladder.querySelector(".ladder-total").textContent=tr("Pack ","Paquete ")+"$"+prices[count-1].toFixed(2)+" · "+tr("Save ","Ahorra ")+"$"+(19.87*count-prices[count-1]).toFixed(2)+" · "+(sufficient?tr("Selection fits displayed stock","Selección dentro de existencias indicadas"):tr("Selection unavailable","Selección no disponible"));};
    const draw=()=>{ladder.querySelectorAll("[data-ladder-count]").forEach(el=>el.setAttribute("aria-pressed",String(Number(el.dataset.ladderCount)===count)));
      const area=ladder.querySelector(".ladder-colors");area.replaceChildren();for(let i=0;i<count;i++){const label=document.createElement("label"),sel=document.createElement("select");label.textContent=tr("Figure ","Figura ")+(i+1);colors.forEach(c=>{const opt=document.createElement("option");opt.value=c.code;opt.textContent=(c.label?.[lang()]||c.code)+(c.limit?"":" · "+tr("unavailable","no disponible"));if(!c.limit)opt.disabled=true;sel.append(opt);});sel.value=chosen[i]||(colors.find(c=>c.limit)?.code||"");chosen[i]=sel.value;sel.addEventListener("change",()=>{chosen[i]=sel.value;total();});label.append(sel);area.append(label);}total();};
    ladder.querySelectorAll("[data-ladder-count]").forEach(el=>el.addEventListener("click",()=>{count=Number(el.dataset.ladderCount);draw();}));draw();
  }
  function mountCommunityPreview(host){
    if(setup.publicStore||!host)return;
    const localNote=tr("PREVIEW ONLY · No real submissions or claims.","SOLO VISTA PREVIA · Sin envíos ni reclamaciones reales.");
    const block=(id,k,title,body)=>'<section class="brand-sec community-preview" id="'+id+'"><p class="sec-kicker">'+k+'</p><h2>'+title+'</h2>'+body+'<p class="community-note">'+localNote+'</p></section>';
    host.insertAdjacentHTML("beforeend",
      block("game",tr("MISIÓN13 GAME · IN DEVELOPMENT","JUEGO MISIÓN13 · EN DESARROLLO"),tr("Enter the MISIÓN13 universe","Entra en el universo MISIÓN13"),'<div class="community-game"><img src="/assets/card-game.jpg" alt="'+tr("MISIÓN13 game artwork","Arte del juego MISIÓN13")+'" loading="lazy"><div><b>'+tr("Closed testing","Pruebas cerradas")+'</b><p>'+tr("Discover the digital side of MISIÓN13. The mobile game is in testing; public download is not available yet.","Descubre el lado digital de MISIÓN13. El juego móvil está en pruebas; aún no está disponible al público.")+'</p><div class="community-reward"><small>'+tr("PLANNED · NOT ACTIVE","PRÓXIMAMENTE · NO ACTIVO")+'</small><h3>'+tr("Complete the game. Unlock a mystery real-world reward.","Completa el juego. Desbloquea una recompensa misteriosa en el mundo real.")+'</h3></div></div></div>')+
      block("fan-clips",tr("CREATOR CHALLENGE · PLANNED","RETO DE CREADORES · PRÓXIMAMENTE"),tr("Show us your best clip","Muéstranos tu mejor clip"),'<p>'+tr("We are exploring a fan stop-motion contest. No purchase necessary. Entries and prizes are not open yet; official rules will come before launch.","Estamos preparando un concurso de stop-motion para fans. No se requiere compra. La convocatoria y los premios aún no están disponibles; publicaremos reglas antes del lanzamiento.")+'</p><div class="community-form" data-local-form role="group"><label>'+tr("Clip title","Título del clip")+'<input required maxlength="100"></label><label>'+tr("Choose a video to test (stays on this device)","Elige un video de prueba (permanece en este dispositivo)")+'<input type="file" required accept="video/*"></label><label class="community-check"><input type="checkbox" required>'+tr("I own or have permission to share the clip and every element in it, including any music and recognizable people.","Soy titular o tengo permiso para compartir el clip y todos sus elementos, incluida cualquier música y personas reconocibles.")+'</label><label class="community-check"><input type="checkbox" required>'+tr("I grant MISIÓN13 a non-exclusive, royalty-free license to edit, display, and repost my submitted clip on its website and social channels for the contest and promotion, with attribution when practical. I keep ownership.","Concedo a MISIÓN13 una licencia no exclusiva y sin regalías para editar, mostrar y republicar mi clip en su sitio y redes para el concurso y su promoción, con crédito cuando sea posible. Conservo la titularidad.")+'</label><button class="cta" type="button" data-local-submit>'+tr("Test submission","Probar envío")+'</button><output aria-live="polite"></output></div>')+
      block("feedback",tr("WE WANT TO HEAR FROM YOU","QUEREMOS ESCUCHARTE"),tr("Feedback & contact","Comentarios y contacto"),'<p>'+tr("Tell us what you love, what could be better, or what figure you want next. This form is a preview, not a live support channel.","Cuéntanos qué te gusta, qué mejorarías o qué figura quieres ver. Este formulario es una prueba, no un canal de soporte activo.")+'</p><div class="community-form" data-local-form role="group"><label>'+tr("Topic","Tema")+'<select><option>'+tr("Store feedback","Opinión sobre la tienda")+'</option><option>'+tr("Figure suggestion","Sugerencia de figura")+'</option><option>'+tr("Game feedback","Opinión del juego")+'</option><option>'+tr("Contact / support","Contacto / soporte")+'</option></select></label><label>'+tr("Message","Mensaje")+'<textarea required maxlength="1000" rows="4" placeholder="'+tr("Test message only","Solo mensaje de prueba")+'"></textarea></label><button class="cta" type="button" data-local-submit>'+tr("Test send","Probar envío")+'</button><output aria-live="polite"></output></div>'));
    host.querySelectorAll("[data-local-form]").forEach(form=>form.querySelector('[data-local-submit]').addEventListener("click",e=>{
      e.preventDefault();if(![...form.querySelectorAll('input,textarea,select')].every(el=>el.reportValidity()))return;
      const f=form.querySelector('input[type="file"]');
      if(f&&(!f.files[0]||!f.files[0].type.startsWith("video/"))){form.querySelector("output").textContent=tr("Choose a valid video file.","Elige un archivo de vídeo válido.");return;}
      form.querySelectorAll('input,textarea').forEach(el=>{if(el.type==='checkbox')el.checked=false;else el.value='';});form.querySelectorAll('select').forEach(el=>el.selectedIndex=0);form.querySelector("output").textContent=tr("Test successful. Nothing was uploaded or sent.","Prueba correcta. No se ha cargado ni enviado nada.");
    }));
  }
  function mountReviews(p,host){
    if(setup.publicStore||!host||!p)return;
    const reviews=document.createElement("section");reviews.className="community-preview review-preview";
    reviews.innerHTML='<p class="sec-kicker">'+tr("PRODUCT REVIEWS · TEST ONLY","RESEÑAS · SOLO PRUEBA")+'</p><h3>'+tr("Reviews & photos","Reseñas y fotos")+'</h3><p class="community-note">'+tr("Sample content for testing; not genuine customer feedback.","Contenido de ejemplo; no son opiniones reales de clientes.")+'</p><div class="review-example"><b>★★★★★</b><strong>'+tr("Test sample","Ejemplo de prueba")+'</strong><p>'+tr("Example: the articulation looks great in stop-motion poses.","Ejemplo: la articulación se ve genial en poses de stop-motion.")+'</p></div><div class="review-local-list"></div><div class="community-form" role="group"><label>'+tr("Rating","Calificación")+'<select required><option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option><option value="3">★★★☆☆ (3)</option><option value="2">★★☆☆☆ (2)</option><option value="1">★☆☆☆☆ (1)</option></select></label><label>'+tr("Test review","Reseña de prueba")+'<textarea required maxlength="400" rows="3"></textarea></label><label>'+tr("Optional test photo (local preview only)","Foto de prueba opcional (solo local)")+'<input type="file" accept="image/*"></label><button type="button" class="cta" data-local-submit>'+tr("Post test review","Publicar reseña de prueba")+'</button><output aria-live="polite"></output></div>';
    host.insertBefore(reviews,host.querySelector(".actions")||null);
    const form=reviews.querySelector(".community-form"),key="m13-qa-reviews-"+p.id;
    let entries=[];try{const v=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(v))entries=v.filter(x=>x&&Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5&&typeof x.text==="string").slice(0,5);}catch{}
    const draw=()=>{const list=reviews.querySelector(".review-local-list");list.replaceChildren();entries.forEach(entry=>{const row=document.createElement("div");row.className="review-example";const stars=document.createElement("b"),label=document.createElement("strong"),text=document.createElement("p");stars.textContent="★".repeat(entry.rating)+"☆".repeat(5-entry.rating);label.textContent=tr("Your test review","Tu reseña de prueba");text.textContent=entry.text;row.append(stars,label,text);list.append(row);});};draw();
    form.querySelector('[data-local-submit]').addEventListener("click",e=>{e.preventDefault();if(![...form.querySelectorAll('input,textarea,select')].every(el=>el.reportValidity()))return;const f=form.querySelector('input[type="file"]').files[0];if(f&&(!f.type.startsWith("image/")||f.size>5*1024*1024)){form.querySelector("output").textContent=tr("Choose an image under 5 MB.","Elige una imagen de menos de 5 MB.");return;}
      entries.unshift({rating:Number(form.querySelector("select").value),text:form.querySelector("textarea").value.trim()});entries=entries.slice(0,5);try{localStorage.setItem(key,JSON.stringify(entries));}catch{}draw();if(f){const img=document.createElement("img");img.className="review-local-photo";img.alt=tr("Test photo","Foto de prueba");const reader=new FileReader();reader.onload=()=>{img.src=reader.result;reviews.querySelector(".review-local-list").firstChild?.append(img);};reader.readAsDataURL(f);}form.querySelectorAll('input,textarea').forEach(el=>{if(el.type==='checkbox')el.checked=false;else el.value='';});form.querySelectorAll('select').forEach(el=>el.selectedIndex=0);form.querySelector("output").textContent=tr("Saved only on this device. No real review published.","Guardado solo en este dispositivo. No se publicó una reseña real.");});
  }
  function renderBrand(host){
    const b=setup.brand;
    if(!host||!b)return;
    const L=lang();
    const sq=b.squad[squadIdx]||b.squad[0];
    host.innerHTML=
      '<section class="brand-sec bio-sec" id="links"><div class="bio-box"><p class="sec-kicker">'+tr("OFFICIAL CHANNELS · 6.1M+ COMMUNITY","CANALES OFICIALES · +6.1M COMUNIDAD")+'</p><div class="bio-grid">'+
      b.socials.map(s=>'<a class="bio-card'+(s.primary?' is-primary':'')+'" href="'+esc(s.href)+'" target="_blank" rel="noopener noreferrer"><div><div class="bio-top"><strong>'+esc(s.name)+'</strong><b>'+esc(s.num)+'</b></div><span>'+esc(s.sub[L])+'</span></div><i>↗</i></a>').join("")+
      '</div></div></section>'+
      '<section class="brand-sec" id="videos"><div class="sec-head"><p class="sec-kicker">'+tr("REAL FIGURES IN ACTION · @MISION13","FIGURAS REALES EN ACCIÓN · @MISION13")+'</p><h2>'+tr("Watch the real figures in our episodes","Mira las figuras reales en nuestros episodios")+'</h2><p>'+tr("Stop-motion chapters filmed with real physical figures — tap any episode to open it on YouTube.","Capítulos stop-motion grabados con figuras físicas reales — toca cualquier episodio para abrirlo en YouTube.")+'</p></div><div class="ep-grid">'+
      b.episodes.map(ep=>'<a class="ep-card" href="'+esc(ep.url)+'" target="_blank" rel="noopener noreferrer"><div class="ep-thumb"><img src="'+esc(ep.thumb)+'" loading="lazy" decoding="async" alt="'+esc(ep.title[L])+'"><span>▶</span></div><div class="ep-body"><small>'+esc(ep.tag[L])+'</small><strong>'+esc(ep.title[L])+'</strong><p>'+esc(ep.blurb[L])+'</p><em>'+tr("Watch on YouTube →","Ver en YouTube →")+'</em></div></a>').join("")+
      '</div></section>'+
      '<section class="brand-sec" id="squad"><div class="sec-head"><p class="sec-kicker">'+tr("CHARACTER FILES · FROM THE SERIES","FICHAS DE PERSONAJES · DE LA SERIE")+'</p><h2>'+tr("Meet the Squad","Conoce al Escuadrón")+'</h2><p>'+tr("Select a character from the @mision13 series to inspect their signature gear and stats.","Elige un personaje de la serie @mision13 para ver su equipo y estadísticas.")+'</p></div>'+
      '<div class="sq-shell"><div class="sq-photo"><img src="'+esc(sq.img)+'" loading="lazy" decoding="async" alt="'+esc(sq.name[L])+'"><div class="sq-rating"><small>'+tr("RATING","NIVEL")+'</small><b>'+sq.overall+'</b></div><span class="sq-badge">'+esc(sq.badge[L])+'</span></div>'+
      '<div class="sq-info"><div class="sq-tabs" role="group" aria-label="'+tr("Choose character","Elegir personaje")+'">'+
      b.squad.map((c,i)=>'<button type="button" data-squad="'+i+'" aria-pressed="'+(i===squadIdx)+'"><i style="background:'+c.color+'"></i>'+esc(c.name[L])+'</button>').join("")+
      '</div><h3>'+esc(sq.name[L])+'</h3><div class="sq-gear">'+tr("SIGNATURE GEAR","EQUIPO PRINCIPAL")+': <strong>'+esc(sq.weapon[L])+'</strong></div><p class="sq-bio">'+esc(sq.bio[L])+'</p>'+
      '<div class="sq-meters">'+[tr("POWER","PODER"),tr("SPEED","VELOCIDAD"),tr("CONTROL","CONTROL")].map((lbl,j)=>'<div class="sq-meter"><span>'+lbl+'</span><div class="sq-track"><div style="width:'+sq.stats[j]+'%;background:'+sq.color+'"></div></div><b>'+sq.stats[j]+'</b></div>').join("")+'</div>'+
      '<button type="button" class="cta sq-cta" data-detail="new-squad-base">'+tr("Shop Base 13","Ver Base 13 en tienda")+' →</button></div></div></section>'+
      '<section class="brand-sec" id="faq"><div class="sec-head"><p class="sec-kicker">'+tr("STRAIGHT ANSWERS","RESPUESTAS CLARAS")+'</p><h2>'+tr("Frequently Asked Questions","Preguntas Frecuentes")+'</h2></div><div class="faq-list">'+
      (b.faq[L]||[]).map((item,i)=>'<details class="faq-item"'+(i===0?' open':'')+'><summary>'+esc(item.q)+'</summary><p>'+esc(item.a)+'</p></details>').join("")+
      '</div></section>';
    // Switching characters rebuilds the FAQ outside the main page render.
    if(setup.publicStore)help?.faq();
    else{mountVisualLab(host,b);mountCommunityPreview(host);}
  }
  const banner=()=>!debugOn?"":(promoPreview&&!setup.shopifyPromoSynced?
    tr("OWNER CAMPAIGN PREVIEW (#3+#5) · Customer mode & live checkout still charge current catalog prices until synced","VISTA PREVIA DE CAMPAÑA (#3+#5) · El modo cliente y el pago actual mantienen los precios vigentes hasta sincronizar"):
    tr("OWNER DEBUG MODE · Server-authenticated operational overlay (OFF = clean customer store)","MODO DEBUG · Capa operativa autenticada (OFF = tienda limpia de clientes)"));
  function onShelf(){
    if(!debugOn||!debugData)return "";
    const clk=getClock?.()||"live",idn=getIdentity?.()||"signed_out";
    const clkBtns=[["live","Live UTC"],["both","Active Event (−25% / −30%)"],["expired","Post-Expiry (Regular)"]].map(([k,lbl])=>'<button type="button" class="dbg-btn'+(clk===k?' active':'')+'" data-dbg-clock="'+k+'">'+lbl+'</button>').join("");
    const idBtns=[["signed_out","Signed out (−25%)"],["qualifying","Subscribed (−30%)"],["pending","Pending"],["redeemed","Redeemed"]].map(([k,lbl])=>'<button type="button" class="dbg-btn'+(idn===k?' active':'')+'" data-dbg-ident="'+k+'">'+lbl+'</button>').join("");
    const syncNote=debugData.promoSyncStatus||"";
    return '<div class="dbg-bar"><div><strong>'+tr("Owner Debug Active","Debug del dueño activo")+'</strong> · <span>'+esc(debugData.nssFreshness)+'</span>'+
      (debugData.openingReport?'<a class="dbg-btn" href="/metrics" target="_blank" rel="noopener noreferrer">'+tr("Opening report ↗","Informe de la animación ↗")+'</a>':'')+
      '<div class="dbg-sub">'+esc(debugData.rightsNotice)+'</div>'+
      (syncNote?'<div class="dbg-sub">'+esc(syncNote)+'</div>':'')+
      '<div class="dbg-qa-row"><button type="button" class="dbg-btn'+(promoPreview?' active':'')+'" data-dbg-promo="1">Campaign Preview (#3+#5): '+(promoPreview?'ON':'OFF')+'</button>'+
      (promoPreview?'<span>QA Clock:</span>'+clkBtns+'<span>Eligibility:</span>'+idBtns:'')+'</div></div>'+
      '<div class="dbg-bar-acts">'+(debugData.dsersPortal?extLink(debugData.dsersPortal,"Mapping Portal"):"")+
      '<button type="button" class="dbg-btn" data-debug-toggle="1">'+tr("Turn Debug OFF","Apagar Debug")+'</button>'+
      '<button type="button" class="dbg-btn warn" data-debug-logout="1">'+tr("Lock session","Cerrar sesión")+'</button></div></div>';
  }
  const extraTabs=()=>debugOn&&debugData?{debug_hidden:tr("Debug · Hidden / Unavailable","Debug · Ocultos / No disponibles")}:{};
  const isDebug=()=>debugOn;
  const isPromoPreview=()=>debugOn&&promoPreview;
  function cartStatus(p,code){
    if(!debugOn)return "";
    const lim=lineLimit?.(p,code)??((p.choices?.length?p.choices.find(c=>c.code===code)?.limit:p.limit)??0);
    return lim===0?'<div class="cart-status unavailable">'+tr("Unavailable","No disponible")+'</div>':"";
  }
  function costTag(p,code){
    if(!debugOn||!debugData)return "";
    const k=opKey(p,code),v=debugData.variants?.[k];
    if(!v)return "";
    const r=activeRoute(v),meta=modeMeta(r.mode);
    const land=currency()==="MXN"?(v.fallback?.mxLanded||"MX rate pending"):currency()==="USD"?(v.fallback?.usLanded||"US rate pending"):"See US and MX reference costs";
    const dq=r.dsersQty==null?"unconfirmed":r.dsersQty;
    const pName=r.provider||meta.txt;
    return '<div class="dbg-chip-row"><span class="dbg-pill '+meta.cls+'">'+esc(pName)+' · '+meta.txt+'</span>'+
      '<span class="dbg-mini">Owned:'+esc(r.nssQty??0)+' · Backup:'+esc(dq)+'</span>'+
      (v.fallback?'<div class="dbg-mini-cost">'+esc(land)+'</div>':"")+(v.fallback?.aliexpressUrl?'<div class="dbg-links">'+extLink(v.fallback.aliexpressUrl,"AliExpress · Original listing")+'<span class="dbg-mini">'+esc(v.fallback.supplierOption||"")+'</span></div>':"")+'</div>';
  }
  function records(p,code){
    if(!debugOn||!debugData)return "";
    const slug=p.id.slice(4),opt=code||"default",k=opKey(p,code),v=debugData.variants?.[k];
    if(p.id==="new-figure-kit"&&code?.startsWith("pick.")){
      const counts=new Map();
      for(const part of code.split(".").slice(1))counts.set(part,(counts.get(part)||0)+1);
      return [...counts].map(([part,n])=>'<div class="dbg-subhead">'+esc(part)+' × '+n+'</div>'+records(p,part)).join("");
    }
    if(!v)return '<section class="dbg-box"><div class="dbg-head"><b>DEBUG · UNMAPPED</b></div><p>No operational row for '+esc(k)+'</p></section>';
    const r=activeRoute(v),meta=modeMeta(r.mode),pri=v.primary,fb=v.fallback;
    const q=quoteItem?.(p,code);
    const plannedReg=q&&promoRegular?promoRegular(q.target??q.finalPrice):null;
    const promoRow=q?'<div class="dbg-row"><span>Shopify Parity &amp; Planned #3+#5 ('+currency()+')</span><b>Live Shopify '+esc(money(q.target??q.finalPrice))+(plannedReg?' · Planned Reg '+esc(money(plannedReg))+' (−30% → '+esc(money(q.target??q.finalPrice))+')':'')+(promoPreview?' · Previewing '+esc(money(q.finalPrice))+' (−'+q.totalPct+'%)':'')+'</b></div>':"";
    const bomTxt=v.bom&&Object.keys(v.bom).length?Object.entries(v.bom).map(([s,n])=>s+"×"+n+" (qty="+(debugData.nssComponents?.[s]??0)+")").join(", "):"None";
    const priRow=pri?'<div class="dbg-row"><span>Primary ('+esc(pri.provider)+')</span><b>'+esc(pri.product||"—")+' / '+esc(pri.variant||"—")+' · '+esc(pri.status)+'</b></div>'+
      '<div class="dbg-links">'+(pri.product&&pri.variant?recLink(slug,opt,"primary","Primary Shopify Record"):"")+
      (pri.variant?'<a class="dbg-link" href="'+route+'/try/sample-cart?lang='+lang()+'&amp;currency='+currency()+'&amp;items='+encodeURIComponent(p.id+(code?"~"+code:"")+':1')+'&amp;layer=primary" target="_blank" rel="noopener noreferrer">Test Primary Cart ↗</a>':"")+'</div>':
      '<div class="dbg-row"><span>Primary Owned Record</span><b>None</b></div>';
    const fbRow=fb?'<div class="dbg-row"><span>Fallback / Supplier ('+esc(fb.provider)+')</span><b>'+esc(fb.product||"Product ID pending")+' / '+esc(fb.variant||"—")+' · '+esc(fb.status)+'</b></div>'+
      '<div class="dbg-row"><span>Mapping Status &amp; SKU</span><b>'+esc(fb.dsersStatus)+' · '+esc(fb.sku||"—")+'</b></div>'+
      '<div class="dbg-row"><span>Supplier Option</span><b>'+esc(fb.supplierOption||"—")+'</b></div>'+
      '<div class="dbg-row"><span>Regular Landed (US / MX)</span><b>'+esc(fb.usLanded)+' | '+esc(fb.mxLanded)+'</b></div>'+
      '<div class="dbg-row"><span>Shipping Status</span><b>'+esc(fb.shippingStatus)+'</b></div>'+
      '<div class="dbg-row"><span>Checkout Parity</span><b>'+esc(fb.shopifyParity)+'</b></div>'+
      '<div class="dbg-links">'+(fb.product&&fb.variant?recLink(slug,opt,"fallback","Fallback Shopify Record"):"")+
      (debugData.dsersPortal?extLink(debugData.dsersPortal,"Mapping Portal"):"")+
      (fb.aliexpressUrl?extLink(fb.aliexpressUrl,"AliExpress · Original listing"):"")+'</div>':
      '<div class="dbg-row"><span>Vetted Equivalent Fallback</span><b>None (no substitution)</b></div>';
    const blk=(v.blockers||[]).length?'<ul class="dbg-blks">'+v.blockers.map(b=>'<li>'+esc(b)+'</li>').join("")+'</ul>':'<p class="dbg-ok">Zero open blockers.</p>';
    return '<section class="dbg-box" aria-live="polite"><div class="dbg-head"><b>OWNER DEBUG · '+esc(k)+'</b><span class="dbg-pill '+meta.cls+'">'+esc(r.provider||"HOLD")+' · '+meta.txt+'</span></div>'+
      '<div class="dbg-row"><span>Selected Route &amp; Reason</span><b>'+esc(r.reason)+'</b></div>'+
      promoRow+
      '<div class="dbg-row"><span>Owned Sellable Qty &amp; BOM</span><b>'+esc(r.nssQty??0)+' · '+esc(bomTxt)+'</b></div>'+
      '<div class="dbg-row"><span>Inventory Freshness</span><b>'+esc(debugData.nssFreshness)+'</b></div>'+
      priRow+fbRow+
      '<div class="dbg-row"><span>Last Checked</span><b>'+esc(v.lastChecked)+(v.rightsConfirmed?' · Owner rights confirmed (2026-12-26)':'')+'</b></div>'+
      '<div class="dbg-subhead">Blockers</div>'+blk+'</section>';
  }
  function renderDebugCatalog(){
    const L=lang();
    const hiddenCards=(items||[]).filter(p=>!(lineLimit?.(p)>0));
    const cardHtml=hiddenCards.map(p=>{
      const opt=p.choices?.[0]?.code||"",k=opKey(p,opt),v=debugData?.variants?.[k],r=activeRoute(v);
      return '<article class="dbg-hidden-card"><div class="dbg-hc-inner"><div class="dbg-head"><b>'+esc(p.id)+'</b><span class="dbg-pill bad">HIDDEN IN CUSTOMER MODE</span></div>'+
        '<h3>'+esc(p.title[L])+'</h3><p>'+esc(r?.reason||"Unavailable in "+currency())+'</p>'+
        '<div class="dbg-row"><span>Owned Qty</span><b>'+esc(r?.nssQty??0)+' (auto-reappears when stock &gt; 0)</b></div>'+
        '<div class="dbg-links"><button type="button" class="dbg-btn" data-detail="'+esc(p.id)+'">Inspect full Debug panel ↗</button></div></div></article>';
    }).join("");
    const rows=debugData?.debugOnlyCatalog||[];
    const draftHtml=rows.map(x=>'<article class="dbg-hidden-card"><div class="dbg-hc-inner"><div class="dbg-head"><b>'+esc(x.id)+'</b><span class="dbg-pill warn">'+esc(x.routing)+'</span></div>'+
      '<h3>'+esc(x.title)+'</h3><p>'+esc(x.status)+'</p>'+
      '<div class="dbg-row"><span>Shopify Product</span><b>'+esc(x.product||"None")+'</b></div>'+
      '<div class="dbg-row"><span>Shopify Variant</span><b>'+esc(x.variant||(x.variants?x.variants+" variants":"None"))+'</b></div>'+
      '<div class="dbg-links">'+(x.product&&x.variant?recLink(x.id,"default","fallback","Shopify Record"):"")+
      (x.aliexpressUrl?extLink(x.aliexpressUrl,"AliExpress · Original listing"):"")+
      (debugData.dsersPortal?extLink(debugData.dsersPortal,"Mapping Portal"):"")+'</div></div></article>').join("");
    return {count:hiddenCards.length+rows.length,html:cardHtml+draftHtml};
  }
  function bagDebug(bill){
    if(!debugOn||!debugData||!bill?.payload?.lines?.length)return "";
    const pool={...(debugData.nssComponents||{})};
    const detailLines=bill.payload.lines.flatMap(([key,q])=>{
      if(!key.startsWith("new-figure-kit~pick."))return [[key,q]];
      const counts=new Map();
      for(const part of key.split(".").slice(1))counts.set(part,(counts.get(part)||0)+q);
      return [...counts].map(([part,n])=>["new-figure-kit~"+part,n]);
    });
    const rows=detailLines.map(([key,q])=>{
      const op=key.slice(4),v=debugData.variants?.[op],bom=v?.bom&&Object.keys(v.bom).length?v.bom:null,r=activeRoute(v);
      let mode=r?.mode||"unavailable",variant=r?.variant||"—",reason=r?.reason||"";
      if(v?.primary?.variant&&bom&&Object.entries(bom).every(([s,n])=>(pool[s]||0)>=n*q)){
        for(const [s,n] of Object.entries(bom))pool[s]-=n*q;
        mode="nss_primary";variant=v.primary.variant;reason="Allocated from primary owned stock";
      }else if(r?.variant){
        mode=r.mode;variant=r.variant;
      }
      const meta=modeMeta(mode);
      return '<div class="dbg-bag-row"><span><b>'+esc(op)+' ×'+q+'</b><small>'+esc(reason)+'</small></span><span class="dbg-pill '+meta.cls+'">'+meta.txt+' · '+esc(variant)+'</span></div>';
    }).join("");
    return '<section class="dbg-box"><div class="dbg-head"><b>DEBUG · BAG FULFILLMENT ROUTING</b><span>Repeated colors combine at checkout</span></div>'+rows+'</section>';
  }
  function shopLink(bill){
    if(!bill?.payload?.lines?.length)return "";
    const items=bill.payload.lines.map(([key,q])=>key+":"+q).join(",");
    const target=route+"/try/shopify?lang="+lang()+"&amp;currency="+currency()+"&amp;items="+encodeURIComponent(items);
    return '<a class="cta wide shop-checkout" data-checkout rel="noreferrer" href="'+target+'">'+tr("Checkout with Shopify","Pagar con Shopify")+' <span aria-hidden="true">→</span></a>';
  }
  function click(el){
    if(setup.previewMember){
      if("memberMode" in el.dataset){openMember(el.dataset.memberMode);return true;}
      if("memberSubmit" in el.dataset){submitMember(el.dataset.memberSubmit);return true;}
      if("memberLogout" in el.dataset){el.disabled=true;memberApi("logout").then(r=>{if(!r.ok)throw Error();return refreshMember(true);}).catch(()=>{el.disabled=false;el.textContent=tr("Retry sign out","Reintentar cerrar sesión");});return true;}
    }
    if("squad" in el.dataset){
      squadIdx=Number(el.dataset.squad)||0;
      renderBrand(document.querySelector("#brand-sections"));
      return true;
    }
    if("dbgPromo" in el.dataset&&debugOn){
      promoPreview=!promoPreview;
      if(!promoPreview){setClock?.("live");setIdentity?.("signed_out");}
      else{
        const startMs=Date.parse(setup.promoEvents?.[0]?.startUtc||0);
        if(startMs&&Date.now()<startMs)setClock?.("both");
        else{render();refreshDetail?.();}
      }
      return true;
    }
    if("dbgClock" in el.dataset&&debugOn){setClock?.(el.dataset.dbgClock);return true;}
    if("dbgIdent" in el.dataset&&debugOn){setIdentity?.(el.dataset.dbgIdent);return true;}
    if("debugToggle" in el.dataset){
      if(debugOn){debugOn=false;promoPreview=false;debugData=null;setClock?.("live");setIdentity?.("signed_out");render();refreshDetail?.();return true;}
      loadDebugData().then(ok=>{if(ok){render();refreshDetail?.();}else openDebugPrompt();}).catch(()=>openDebugPrompt());
      return true;
    }
    if("debugSubmit" in el.dataset){submitPasscode();return true;}
    if("debugLogout" in el.dataset){
      fetch(route+"/try/debug-logout",{method:"POST",credentials:"same-origin"}).finally(()=>{debugOn=false;promoPreview=false;debugData=null;setClock?.("live");setIdentity?.("signed_out");render();refreshDetail?.();});
      return true;
    }
    return false;
  }
  return {mountHeader,renderBrand,mountReviews,mountPackLadder,renderAccountPage,openWelcomeOffer,isMember:()=>setup.previewMember&&!!member,banner,onShelf,extraTabs,isDebug,isPromoPreview,renderDebugCatalog,costTag,cartStatus,bagCost:()=>"",bagDebug,shopLink,records,click};
}

// Browser code used only in the first review build. It has no direct access to IDs, keys or orders.
function sampleUI({tr,currency,lang,setup,byId,render}){
  const {owner,characters,pricing}=setup;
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
  const isFactory=p=>!!p.factoryOwned;
  const unavailable=(p,code)=>isFactory(p)||p.testOnly||p.rightsPending||p.draftOnly||p.unresolved||
    p.limit===0||parts(p,code).some(name=>p.choices?.find(c=>c.code===name)?.limit===0||lookup(p,name)?.stock===0);
  function cartStatus(p,code){
    if(!pricing||!unavailable(p,code))return "";
    const title=p.testOnly||p.unresolved||p.draftOnly?tr("Unavailable","No disponible"):tr("Sold out","Agotado");
    return '<div class="cart-status unavailable">'+title+'</div>';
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
    const routeTag=isFactory(p)?tr("Awaiting warehouse stock","En espera de inventario"):
      p.rightsPending?tr("Pending rights review","Derechos por verificar"):
      p.draftOnly?tr("Shopify draft","Borrador de Shopify"):
      unavailable(p,choice)?tr("Sold out","Agotado"):tr("Shopify","Shopify");
    const links=p.productPending?"":      codes.map(c=>open("/try/record?item="+p.id.slice(4)+"&amp;option="+c,tr("Shopify record","Ficha de Shopify")+
      (codes.length>1?" · "+(p.choices.find(a=>a.code===c)?.label[lang()]||""):""))).join("");
    const state='<div class="review-map"><span>'+routeTag+'</span>'+links+'</div>';
    if(!price)return state;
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
      basis==="regular"?tr("Before tax. No member offers.","Antes de impuestos. Sin ofertas para miembros."):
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
  const onShelf=()=>'<div class="sample-tools">'+inputBox()+'</div>'+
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
  function bagCost(bill){
    if(!pricing?.date||!["USD","MXN"].includes(currency()))return "";
    const mx=currency()==="MXN";
    let items=0,shipping=0,units=0,quoted=true,current=0;
    for(const [key,q] of bill.payload.lines){
      const [id,code]=key.split("~"),p=byId.get(id);
      const price=p&&selectedCost(p,code);
      if(!price?.unit||unavailable(p,code)||price.stock===0)return "";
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
  function shopLink(bill){
    if(!pricing||!bill.payload.lines.length)return "";
    const items=bill.payload.lines.map(([key,q])=>key+":"+q).join(",");
    const target=route+"/try/shopify?lang="+lang()+"&amp;currency="+currency()+"&amp;items="+encodeURIComponent(items);
    return '<a class="cta wide shop-checkout" data-checkout rel="noreferrer" href="'+target+'">'+tr("Checkout with Shopify","Pagar con Shopify")+' <span aria-hidden="true">→</span></a>';
  }
  return {onShelf,extraTabs,costTag,cartStatus,bagCost,shopLink,records:(p,c)=>records(p,c)+compare(p),click};
}

const sampleStyles=`


.community-preview h2{font-size:clamp(25px,4vw,38px);margin:10px 0}.community-preview p{max-width:78ch;line-height:1.5}.community-note{font-size:12px!important;color:#a0a7b5!important}.community-game{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:center;padding:16px;border:1px solid #343946;border-radius:14px;background:#151820;color:#e7eaf0}.community-game img{width:100%;border-radius:8px}.community-reward{border:1px solid #e63946;border-radius:12px;padding:15px;background:#301923}.community-reward small{color:#ff8694;font-size:10px;font-weight:800}.community-reward h3{font-size:18px;line-height:1.35;margin:8px 0}.community-form{max-width:720px;display:grid;gap:12px;background:#151820;padding:16px;border:1px solid #373e4b;border-radius:12px;color:#f5f6fa}.community-form label{display:grid;gap:5px;font-size:14px}.community-form input:not([type=checkbox]),.community-form select,.community-form textarea{min-width:0;width:100%;border:1px solid #3e4554;border-radius:6px;background:#0f1218;color:#fff;padding:9px;font:inherit}.community-form .community-check{display:grid;grid-template-columns:20px 1fr;align-items:start;line-height:1.45;font-size:13px}.community-form input[type=checkbox]{width:17px;height:17px;accent-color:#e63946}.community-form output{color:#91e5b0;font-size:13px}.community-form .cta{justify-self:start}.review-preview{margin:14px 0;padding:12px 0;border-top:1px solid #454b55}.review-example{display:grid;gap:4px;border:1px solid #444954;border-radius:8px;padding:10px;margin:8px 0}.review-example b{color:#ffc95d;font-size:18px;letter-spacing:2px}.review-example strong{font-size:13px}.review-example p{margin:0;font-size:13px;overflow-wrap:anywhere}.review-local-photo{width:100%;max-width:160px;max-height:160px;object-fit:contain}.review-preview .community-form{padding:10px}.review-preview .community-note{font-size:11px!important}@media(max-width:600px){.community-game{grid-template-columns:1fr}.community-form{padding:12px}.community-form .cta{width:100%}}

.preview-jumps{display:flex;gap:6px;overflow-x:auto;white-space:nowrap;margin:0;padding:5px 10px 8px;scrollbar-width:thin}.preview-jumps a{flex:0 0 auto}.preview-jumps a{font-size:12px}.preview-jumps~*{min-width:0}.preview-jumps a{font-weight:750;padding:10px 13px;border:1px solid var(--border-hi);border-radius:8px;color:var(--text);text-decoration:none;background:var(--surface-2)}.ladder-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.ladder-choices button{display:grid;gap:4px;background:var(--surface-2);border:1px solid var(--border-hi);border-radius:8px;padding:9px;color:var(--text);text-align:left}.ladder-choices button[aria-pressed=true]{border-color:#e83646;box-shadow:inset 0 0 0 1px #e83646}.ladder-choices small{font-size:10px;color:var(--muted)}.ladder-colors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.ladder-colors label{display:grid;gap:4px;font-size:11px}.ladder-colors select{width:100%;padding:8px;background:var(--surface-2);color:var(--text);border:1px solid var(--border-hi);border-radius:6px}.ladder-total{font-size:12px;color:var(--text)}@media(min-width:1251px){.preview-jumps{display:none}}
/* Preview-only experience lab: section does not exist in production. */
.m13-lab{margin:28px 0 42px;color:#f7f8fb}.lab-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}.lab-head h2{font-size:clamp(26px,4vw,42px);margin:5px 0 12px}.lab-head>span{color:#aab0be;font:600 10px ui-monospace,monospace;letter-spacing:.1em}
.lab-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 12px}.lab-tabs button{padding:12px 9px;display:flex;gap:8px;align-items:center;text-align:left;min-width:0;background:#151820;color:#e8eaf0;border:1px solid #393e4b;border-radius:8px;font-weight:800;font-size:clamp(11px,1.4vw,14px)}.lab-tabs small{font:700 11px ui-monospace,monospace;color:#8d96a5}.lab-tabs [aria-pressed="true"]{border-color:#e43243;background:#421b25;color:white}.lab-tabs [aria-pressed="true"] small{color:#ff7f8c}
.lab-stage{--lab-accent:#ffca60;--mx:50%;--my:50%;--rx:0deg;--ry:0deg;min-height:380px;position:relative;isolation:isolate;overflow:hidden;border:1px solid var(--lab-accent);border-radius:18px;background:radial-gradient(ellipse at var(--mx) var(--my),color-mix(in srgb,var(--lab-accent) 27%,#0a0c13),#07090f 68%);transition:border-color .35s;background-color:#090b13;container-type:inline-size}
.lab-stage canvas,.lab-grid,.lab-beam{position:absolute;inset:0;pointer-events:none}.lab-stage canvas{width:100%;height:100%;z-index:1}.lab-grid{opacity:.22;background:linear-gradient(90deg,transparent 95%,var(--lab-accent) 96%),linear-gradient(transparent 95%,var(--lab-accent) 96%);background-size:36px 36px;mask-image:radial-gradient(ellipse,black,transparent 78%)}.lab-stage[data-lab="reyes"] .lab-grid{background:repeating-radial-gradient(circle at 65% 45%,transparent 0 22px,#ffc960 23px 24px,transparent 25px 55px);opacity:.2}.lab-stage[data-lab="arena"] .lab-grid{background:repeating-conic-gradient(from 0deg at var(--mx) var(--my),transparent 0 12deg,#ff4360 13deg 14deg,transparent 15deg 25deg)}
.lab-ring{position:absolute;left:62%;top:50%;width:min(48%,380px);aspect-ratio:1;transform:translate(-50%,-50%) rotateX(var(--rx)) rotateY(var(--ry));pointer-events:none}.lab-ring i{position:absolute;border:1px solid var(--lab-accent);inset:0;border-radius:50%;opacity:.5;box-shadow:0 0 26px color-mix(in srgb,var(--lab-accent) 35%,transparent);animation:lab-spin 13s linear infinite;border-left-color:transparent;border-right-color:transparent}.lab-ring i:nth-child(2){inset:11%;animation-direction:reverse;animation-duration:8s;border-style:dashed}.lab-ring i:nth-child(3){inset:24%;animation-duration:18s;border-top:3px solid var(--lab-accent);border-bottom-color:transparent}.lab-stage[data-lab="reyes"] .lab-ring{filter:drop-shadow(0 0 12px #edab43)}.lab-art{position:absolute;right:3%;top:12%;bottom:10%;width:55%;display:grid;place-items:center;pointer-events:none;z-index:2;transform:perspective(700px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .18s ease}.lab-art img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 20px color-mix(in srgb,var(--lab-accent) 58%,transparent));mask-image:radial-gradient(ellipse,black 35%,transparent 78%);animation:lab-float 5s ease-in-out infinite}.lab-copy{position:relative;z-index:3;padding:clamp(24px,5vw,60px);max-width:62%;min-height:380px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-shadow:0 2px 20px #07090f}.lab-kicker{font:700 11px ui-monospace,monospace;letter-spacing:.14em;color:var(--lab-accent)}.lab-copy h3{font-size:clamp(40px,7vw,76px);line-height:.92;letter-spacing:-.07em;margin:12px 0;color:#fff}.lab-desc{color:#e7e9f0;font-size:clamp(13px,1.7vw,18px);max-width:34ch;text-shadow:0 1px 4px #101017}.lab-action{border:1px solid var(--lab-accent);border-radius:6px;padding:12px 19px;background:var(--lab-accent);color:#101018;font-weight:900;cursor:pointer;box-shadow:0 0 25px color-mix(in srgb,var(--lab-accent) 35%,transparent)}.lab-action:hover{filter:brightness(1.15)}.lab-hud{position:absolute;inset:auto 14px 12px;display:flex;justify-content:space-between;font:700 10px ui-monospace,monospace;letter-spacing:.15em;color:var(--lab-accent);z-index:3}.lab-beam{z-index:4;background:linear-gradient(0deg,transparent 45%,var(--lab-accent) 50%,transparent 55%);opacity:0}.lab-pulse .lab-beam{animation:lab-scan .9s ease-out}.lab-pulse .lab-art{animation:lab-pop .65s ease-out}.lab-note{color:#aab0be;font-size:12px;margin:10px 0}.lab-stage:focus-visible,.lab-tabs button:focus-visible,.lab-action:focus-visible{outline:3px solid white;outline-offset:3px}
@keyframes lab-spin{to{transform:rotate(360deg)}}@keyframes lab-float{50%{transform:translateY(-9px)}}@keyframes lab-scan{0%{transform:translateY(-60%);opacity:.05}40%{opacity:.4}100%{transform:translateY(60%);opacity:0}}@keyframes lab-pop{35%{transform:scale(1.08)}}
@media(max-width:600px){.lab-head{align-items:flex-start;flex-direction:column}.lab-tabs button{flex-direction:column;align-items:flex-start;gap:3px}.lab-stage{min-height:480px}.lab-art{width:82%;height:55%;top:0;right:9%;bottom:auto}.lab-ring{width:66%;left:50%;top:29%}.lab-copy{max-width:none;min-height:480px;padding:245px 20px 34px;justify-content:flex-end}.lab-copy h3{font-size:42px}.lab-desc{margin:4px 0 12px}.lab-kicker{font-size:9px}}
@media(prefers-reduced-motion:reduce){.lab-stage *, .lab-stage{animation:none!important;transition:none!important}}

#mode[hidden],#preview-label[hidden]{display:none}
#preview-label.is-debug{background:#0e2e24;border-bottom:1px solid #2b6554;color:#a7f3d0}
#preview-label.is-promo-preview{background:#47290d;border-bottom:1px solid #b45309;color:#fde68a}
.top-nav{display:flex;align-items:center;gap:clamp(14px,2.2vw,30px);padding:0;margin:0 auto 0 24px}
.top-nav a{font-size:14px;font-weight:650;color:#d2d6e0;text-decoration:none;padding:8px 0;white-space:nowrap}
.top-nav a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}
.tool-link{display:inline-flex;align-items:center;gap:6px;text-decoration:none;color:#f5f6fa;white-space:nowrap}
.tool-link:hover{background:#242834;color:#fff}
.brand-hero{min-height:clamp(340px,36vw,460px);height:auto!important;padding:34px 0;border:1px solid #282a34}
.brand-hero img{width:64%!important;object-position:50% 42%!important}
.brand-hero #intro{max-width:560px;z-index:2}
.brand-hero #intro small{display:inline-flex;align-items:center;gap:8px;color:#ff6a73}
.brand-hero #intro small i{display:inline-block;width:20px;height:3px;background:#ff3f42;transform:skew(-28deg)}
.brand-hero h1 em{font-style:normal;color:#ff414d}
.brand-hero .hero-lead{color:#d0d3dc;font-size:clamp(14px,1.2vw,16px);line-height:1.5;max-width:430px;margin:0 0 20px}
.hero-ctas{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.cta.ghost{background:#161820cc;border:1px solid #484c5c;color:#f5f6fa}
.cta.ghost:hover{background:#232735;border-color:#7d8398}
.parity-note{margin:10px 0 12px;padding:10px 12px;border-radius:11px;background:#231b12;border:1px solid #6b4e24;font-size:12px;line-height:1.45;color:#f4d9ad}
.parity-note strong{display:block;color:#fcd34d;margin-bottom:3px;font-size:12.5px}
.parity-note p{margin:0!important;color:#e7cfa6!important;font-size:11.5px!important}
.brand-sec{margin-top:52px;scroll-margin-top:84px}
.sec-kicker{font-size:11px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;color:#ff6a73;margin:0 0 6px}
.sec-head{margin-bottom:20px}.sec-head h2{margin:0 0 8px;font-family:Chakra,Inter,sans-serif;text-transform:uppercase}.sec-head p:not(.sec-kicker){color:#aeb4c2;font-size:14.5px;max-width:640px;margin:0}
.bio-box{background:#12141b;border:1px solid #272b36;border-radius:18px;padding:18px 20px}
.bio-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:10px}
.bio-card{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:13px;background:#191c25;border:1px solid #2d3240;text-decoration:none;transition:border-color .16s,transform .16s}
.bio-card:hover{border-color:#ff5a65;transform:translateY(-1px)}
.bio-card.is-primary{background:linear-gradient(135deg,#2a1218,#191c25);border-color:#7c2430}
.bio-top{display:flex;align-items:baseline;gap:8px}.bio-top strong{font-size:16px;font-weight:700}.bio-top b{font-family:Chakra,Inter,sans-serif;font-size:19px;color:#ff646e}
.bio-card span{display:block;font-size:12px;color:#aeb4c2;margin-top:2px}.bio-card i{font-style:normal;font-size:17px;color:#aeb4c2}
.ep-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.ep-card{display:flex;flex-direction:column;background:#13161f;border:1px solid #262a35;border-radius:16px;overflow:hidden;text-decoration:none;transition:border-color .16s,transform .16s}
.ep-card:hover{border-color:#ff5a65;transform:translateY(-2px)}
.ep-thumb{position:relative;aspect-ratio:16/10;background:#07080b;overflow:hidden}
.ep-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.ep-thumb span{position:absolute;right:12px;bottom:12px;width:40px;height:40px;border-radius:50%;background:#dc1f2ce8;color:#fff;display:grid;place-items:center;font-size:15px}
.ep-body{padding:15px 16px 17px;display:flex;flex-direction:column;gap:6px;flex:1}
.ep-body small{color:#ff747d;font-size:10.5px}.ep-body strong{font-family:Chakra,Inter,sans-serif;font-size:18px;line-height:1.2}
.ep-body p{font-size:13px;color:#aeb4c2;line-height:1.45;margin:0}.ep-body em{font-style:normal;font-size:12.5px;font-weight:700;color:#ff7c86;margin-top:auto;padding-top:6px}
.sq-shell{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:24px;background:#13161f;border:1px solid #282c38;border-radius:20px;padding:20px;align-items:center}
.sq-photo{position:relative;border-radius:14px;overflow:hidden;background:#0a0b0f;aspect-ratio:4/5;max-height:420px;width:100%}
.sq-photo img{width:100%;height:100%;object-fit:cover;display:block}
.sq-rating{position:absolute;top:12px;right:12px;background:#0c0e14e8;border:1px solid #3c4252;border-radius:11px;padding:6px 11px;text-align:center}
.sq-rating small{display:block;font-size:9px;color:#aeb4c2}.sq-rating b{font-family:Chakra,Inter,sans-serif;font-size:24px;line-height:1;color:#fff}
.sq-badge{position:absolute;left:12px;bottom:12px;background:#0c0e14eb;border:1px solid #3c4252;border-radius:8px;padding:5px 10px;font-size:10.5px;font-weight:700;letter-spacing:.08em;color:#f5f6fa}
.sq-tabs{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}
.sq-tabs button{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 12px;border-radius:999px;background:#1b1f2b;border:1px solid #343948;font-size:12.5px;font-weight:650;color:#e3e6ee}
.sq-tabs button[aria-pressed=true]{background:#fff;color:#0e1015;border-color:#fff}
.sq-tabs i{width:10px;height:10px;border-radius:50%;border:1px solid #ffffff55;display:inline-block}
.sq-info h3{margin:0 0 6px;font-family:Chakra,Inter,sans-serif;font-size:28px;text-transform:uppercase}
.sq-gear{font-size:13px;color:#aeb4c2;margin-bottom:10px}.sq-gear strong{color:#fff}
.sq-bio{color:#d0d4de;font-size:14px;line-height:1.5;margin:0 0 16px}
.sq-meters{display:grid;gap:9px;margin-bottom:18px}
.sq-meter{display:grid;grid-template-columns:82px 1fr 30px;gap:10px;align-items:center;font-size:11.5px;font-weight:700;color:#aeb4c2}
.sq-track{height:8px;border-radius:999px;background:#232836;overflow:hidden}.sq-track div{height:100%;border-radius:999px}
.sq-meter b{color:#fff;text-align:right;font-variant-numeric:tabular-nums}
.sq-cta{min-height:44px}
.faq-list{display:grid;gap:10px}
.faq-item{background:#13161f;border:1px solid #262a35;border-radius:13px;padding:0 16px}
.faq-item summary{cursor:pointer;padding:15px 0;font-weight:650;font-size:15px;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:12px}
.faq-item summary::after{content:"+";font-size:20px;color:#ff646e;flex-shrink:0}
.faq-item[open] summary::after{content:"−"}
.faq-item p{margin:0 0 15px;font-size:13.5px;line-height:1.55;color:#bcc1cf}
.dbg-qa-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px}
.dbg-qa-row>span{font-size:11px;font-weight:700;color:#9cc9bc;margin-right:2px}
.dbg-btn.active{background:#1b5e46;border-color:#6ee7b7;color:#fff}
.on-member-page main#top> [hidden],.member-account-page[hidden]{display:none!important}.member-account-page{max-width:960px;margin:36px auto 60px;padding:0 16px}.member-account-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:24px}.member-signout{flex:none;min-height:44px;padding:10px 18px;border:1px solid #ff5865;border-radius:10px;color:#ff6672;background:#3a1820;font-weight:750;white-space:nowrap}.member-settings{margin-top:16px}.member-setting-row{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--border);padding:12px 0}.member-setting-row select{border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);padding:10px 14px;border-radius:9px;min-width:120px}.member-account-head h1{font-size:clamp(26px,4vw,44px);overflow-wrap:anywhere;margin:8px 0}.member-account-head p{color:var(--muted);overflow-wrap:anywhere}.member-account-grid{display:grid;grid-template-columns:1fr 1.4fr;gap:16px}.member-account-card{border:1px solid var(--border);border-radius:18px;background:var(--surface-2);padding:24px;min-width:0}.member-account-card h2{margin:10px 0}.member-account-card p{line-height:1.55;color:var(--muted)}.member-back{display:inline-block;margin:22px 0;color:var(--text)}.on-member-page #sticky-cart,.on-member-page #mobile-cart{display:none!important}.on-member-page main#top{width:100%;max-width:1100px;margin:auto}.tools .acc-txt{max-width:145px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media(max-width:640px){.member-account-grid{grid-template-columns:1fr}.member-account-head{flex-wrap:wrap}.member-account-card{padding:18px}.member-account-page{padding:0 8px}}@media(max-width:860px){.top-nav{display:none}.bio-grid,.ep-grid,.sq-shell{grid-template-columns:1fr}.acc-txt{display:none}}
@media(max-width:662px){.brand-hero{height:auto!important;min-height:240px;padding:24px 0}.brand-hero img{width:85%!important;right:-10%!important;opacity:.7}.brand-hero .hero-lead{font-size:13px;margin-bottom:14px}.hero-ctas .cta{font-size:12.5px;padding:9px 12px;min-height:40px}.sq-photo{max-height:290px}}
.dbg-toggle{background:#181b23!important;border:1px solid #303645!important;color:#9aa3b5!important;font-size:11px!important;padding:0 9px!important;min-width:auto!important}
@media(max-width:460px){header .row{gap:4px}.tools{min-width:0;flex-wrap:nowrap}.tools .tool-link{min-width:32px;padding:0 6px}.tools .dbg-toggle{padding:0 5px!important;font-size:10px!important}.mark{min-width:0;white-space:nowrap}.mark img{flex-shrink:0}}
.dbg-toggle.is-on{background:#102e25!important;border-color:#34d399!important;color:#86efac!important}
.dbg-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 16px;padding:12px 14px;border-radius:14px;background:#0e1d1a;border:1px solid #2b6554;font-size:12px;color:#d6eee7}
.dbg-bar strong{color:#86efac}.dbg-bar .dbg-sub{color:#9cc9bc;margin-top:4px;font-size:11.5px;line-height:1.35}
.dbg-bar-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dbg-btn,.dbg-link{display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:0 10px;border-radius:8px;border:1px solid #3d6357;background:#152c26;color:#b8f3dd;font:650 11.5px Inter,system-ui;text-decoration:none;cursor:pointer}
.dbg-btn.warn{border-color:#7c3a44;background:#2a161b;color:#fda4af}
.dbg-chip-row{margin:6px 0 8px;padding:7px 9px;border-radius:10px;background:#0f1720;border:1px solid #29384a;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11px;color:#cbd5e1}
.dbg-mini{font-family:ui-monospace,SFMono-Regular,monospace;font-size:10.5px;color:#94a3b8}
.dbg-mini-cost{width:100%;font-size:11px;color:#a7f3d0;font-variant-numeric:tabular-nums}
.dbg-pill{display:inline-flex;align-items:center;padding:2px 7px;border-radius:6px;font:700 10px/1.4 Inter,system-ui;letter-spacing:.03em}
.dbg-pill.ok{background:#123828;color:#6ee7b7;border:1px solid #2d7a58}
.dbg-pill.warn{background:#3a2810;color:#fcd34d;border:1px solid #8c6220}
.dbg-pill.info{background:#122947;color:#93c5fd;border:1px solid #2c5f9e}
.dbg-pill.bad{background:#3c161d;color:#fca5a5;border:1px solid #8a2c3a}
.dbg-box{margin:12px 0;padding:13px 14px;border-radius:14px;background:#0d161b;border:1px solid #295264;color:#d6e9f2;font:500 12px/1.45 Inter,system-ui}
.dbg-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-size:12px;color:#7dd3fc}
.dbg-row{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid #ffffff14;font-size:11.5px;align-items:baseline}
.dbg-row span{color:#94a3b8;flex-shrink:0}.dbg-row b{text-align:right;overflow-wrap:anywhere;color:#f1f5f9;font-weight:600}
.dbg-links{display:flex;flex-wrap:wrap;gap:6px;margin:7px 0 4px}
.dbg-subhead{margin:8px 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#fcd34d}
.dbg-blks{margin:0;padding-left:16px;color:#fde68a;font-size:11.5px}.dbg-ok{color:#86efac;margin:4px 0 0}
.dbg-hidden-card{grid-column:span 1;background:#111722!important;border-color:#2c3a50!important}
.dbg-hc-inner{padding:14px;display:flex;flex-direction:column;gap:6px;height:100%}
.dbg-hc-inner h3{margin:0;font-size:15px;line-height:1.25}.dbg-hc-inner p{margin:0;font-size:12px;color:#cbd5e1;line-height:1.4}
.dbg-bag-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #ffffff16;font-size:11.5px}
.dbg-bag-row small{display:block;color:#94a3b8;font-size:10.5px}
.dbg-modal .dbg-lbl{display:block;margin:12px 0 6px;font-size:13px;font-weight:650}
.dbg-input{width:100%;min-height:44px;padding:10px 12px;border-radius:10px;border:1px solid #485063;background:#0e1016;color:#fff;font-size:15px}
.dbg-err{color:#fca5a5!important;min-height:18px;font-size:13px!important;margin:8px 0!important}
.dbg-actions{display:flex;flex-direction:column;gap:8px;margin-top:8px}
.retail-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:8px 0 13px;line-height:1;font-variant-numeric:tabular-nums}
.retail-price strong{font:700 clamp(24px,2.2vw,30px)/1.1 Chakra,Inter,sans-serif;letter-spacing:-.04em}
.retail-price span{font-size:12px;color:#b7bfce;font-weight:600;line-height:1.2}
.formats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.formats.multi{grid-template-columns:repeat(3,minmax(0,1fr))}
.formats button{display:flex;align-items:center;justify-content:center;min-height:45px;padding:7px 8px;border:1px solid #444956;color:#e9edf5;background:#20232d;border-radius:11px;font-size:14px;font-weight:650}
.formats button[aria-pressed=true]{border-color:#ff5964;background:#431b26;color:white;box-shadow:inset 0 0 0 1px #ff5964}
.formats+.selected-desc{margin:8px 0 13px;font-size:13px;color:#c3c7d3}
.sizes button:disabled,.actions .cta:disabled{background:#242730;color:#adb4bf;border-color:#383f4c;cursor:default;box-shadow:none}
.destination{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:14px;font-weight:650;margin:15px 0 5px}
.destination select{font-size:14px;max-width:100%;min-height:44px;background:#222631;border:1px solid #484d59;color:#fafafa;border-radius:10px;padding:0 10px}
.checkout .item>div:not(.thumb){min-width:0;overflow-wrap:anywhere}.checkout .item b{flex-shrink:0}
.checkout .shop-checkout{display:flex;gap:12px;justify-content:center;align-items:center;min-height:52px;margin:18px 0 10px;text-decoration:none;text-align:center;font-weight:700}
.checkout .address-note{margin:12px 0 4px;line-height:1.45}
.line-limit{font-size:12px;line-height:1.4;color:#d9dce3;margin-top:4px}
.held-items{margin-top:18px;padding:16px;border:1px solid #46454b;border-radius:14px}
.held-items h3{font-size:16px;margin:0}.held-items p{font-size:13px;margin:6px 0 0}.held-items .item{border:none;padding-bottom:0}
.held-items .thumb{opacity:.56}.held-items b{font-size:12px;color:#ffc688}.remove-line{font-size:13px;color:#f1f3f9;background:transparent;padding:0;min-height:36px;border:0;text-decoration:underline}
@media(max-width:662px){
  .tile-actions{grid-template-columns:1fr;gap:5px}
  .tile-actions .sub-add,.tile-actions .cta{min-width:0;white-space:normal;min-height:42px;padding:9px 6px;font-size:13px}
  .tile .retail-price{gap:5px;margin:5px 0 9px}
  .tile .retail-price strong{font-size:clamp(19px,5.6vw,25px)}
  .tile .retail-price span{font-size:10px}
  .formats button{font-size:13px}
}

.load-costs{position:relative;display:inline-flex;align-items:center;padding:9px 13px;color:#abdbcb;border:1px solid #37564b;border-radius:12px;font:650 13px/1.45 system-ui;background:#13231f;overflow:hidden;cursor:pointer}
.load-costs input{position:absolute;inset:0;width:100%;height:100%;cursor:pointer;opacity:0}.load-costs:focus-within{outline:2px solid #81d8b4;outline-offset:3px}.file-help{color:#a4d5c3;font-size:13px;overflow-wrap:anywhere;margin:4px 0 10px}
.cart-status{display:flex;align-items:center;gap:6px;margin:6px 0 9px;color:#b7e6d0;font:600 12px/1.35 system-ui;overflow-wrap:anywhere}
.cart-status:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.cart-status.unavailable{color:#ffc688}.cart-status.test{color:#c9c7e7}.cart-status.unresolved{color:#fca5a5}
.route-pill{display:inline-block;padding:4px 9px;border-radius:8px;background:#19202b;border:1px solid #354155;color:#dbe4f3!important;font:650 12px/1.35 system-ui!important;margin:6px 0 8px!important}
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
@media(min-width:957px){#grid[data-anime=true]{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:956px){#grid[data-anime=true] .cap-copy{display:none}}
@media(max-width:662px){#grid[data-anime=true]{gap:10px}#grid[data-anime=true] .ref-card .card .picture{aspect-ratio:1}#grid[data-anime=true] .ref-card .card .desc{padding:9px;gap:5px}#grid[data-anime=true] .ref-card .card .desc strong{font-size:16px}#grid[data-anime=true] .ref-card .card .desc small{font-size:9px;letter-spacing:.02em}#grid[data-anime=true] .ref-card .tile{padding:0 7px 8px}#grid[data-anime=true] .ref-card .review-label{padding:8px;font-size:11px}#grid[data-anime=true] .ref-card .tile .cta{padding:8px 6px;font-size:12px}}`;
const heroFilm="/assets/hero-duel.mp4";
// The static asset binding returns the entire MP4 even for Safari's initial
// two-byte probe. Slice only this fixed, hash-checked preview clip (< 800 KB).
async function previewFilm(req,env){
  const range=req.method==="GET"&&/^bytes=(\d*)-(\d*)$/i.exec((req.headers.get("Range")||"").trim());
  const partial=range&&(range[1]||range[2]);
  const asset=await env.ASSETS.fetch(partial?new Request(reviewHost+heroFilm,{headers:{"Accept-Encoding":"identity"}}):req);
  const headers=new Headers(asset.headers);
  headers.set("X-Robots-Tag","noindex, nofollow");
  const full=()=>new Response(asset.body,{status:asset.status,headers});
  if(asset.status!==200||!/^video\/mp4\b/i.test(headers.get("Content-Type")||""))return full();
  headers.set("Accept-Ranges","bytes");
  if(!partial)return full();
  const validator=req.headers.get("If-Range");
  if(validator&&(validator.startsWith("W/")||
    (validator!==headers.get("ETag")&&validator!==headers.get("Last-Modified"))))return full();
  const data=await asset.arrayBuffer(),size=data.byteLength;
  const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
  const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
  if(start>=size||start>end){
    headers.set("Content-Range","bytes */"+size);
    headers.delete("Content-Length");
    return new Response(null,{status:416,headers});
  }
  headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
  headers.set("Content-Length",String(end-start+1));
  return new Response(new Uint8Array(data,start,end-start+1),{status:206,headers});
}
// Only the customer catalog shell is eligible. It contains escaped catalog
// data and a fresh nonce. Account state is fetched separately. Use the actual
// browser's encoding preference, not a normalized edge-to-origin header.
// Workers encodes the uncompressed string on the way out. Keep no-transform
// so intermediary rewrites cannot change scripts, links or styles.
function catalogDelivery(req,setup){
  if(!setup?.canonical||setup.owner||req.method!=="GET")return {};
  const headers={Vary:"Cookie, Accept-Encoding"};
  const accept=req.cf?.clientAcceptEncoding??req.headers.get("Accept-Encoding")??"";
  if(accept.length>512)return headers;
  const list=accept.split(",").map(v=>v.trim()).filter(v=>/^gzip\b/i.test(v));
  if(list.length===1&&/^gzip(?:\s*;\s*q\s*=\s*(?:1(?:\.0{0,3})?|0\.(?=\d*[1-9])\d{1,3}))?$/i.test(list[0]))
    headers["Content-Encoding"]="gzip";
  return headers;
}
async function previewHome(req,env,url) {
  if (!combinedPreview(url)) {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
    const overlay=url.origin===reviewHost?{setup:marketReview(await ownerSession(req),reviewOps),client:debugOps?canonicalUI:sampleUI,styles:sampleStyles}:null;
    // Preview only: show the owner's proposed $7 US shipping. Shopify checkout keeps its own rate.
    if(overlay?.setup?.rates)overlay.setup.rates={...overlay.setup.rates,USD:[PREVIEW_US_SHIPPING,...overlay.setup.rates.USD.slice(1)]};
    const notes=debugOps?null:listingNotes(url);
    if(overlay&&!debugOps&&notes?.["new-assembled"])overlay.setup.stock.note=notes["new-assembled"];
    // publicShop() above serves the production service binding. Decorate only
    // the canonical storefront reached through the review hostname.
    const pages = overlay?.setup.canonical ? withFreeSpin(withPreviewCollection(overlay,url.searchParams.has("qa")?{}:shopFeatures(env),req)) : overlay;
    const measuring=pages?.setup.canonical&&!pages.setup.owner&&!url.searchParams.has("qa")&&previewMetricsEnabled(env);
    const measured=measuring?attachPreviewMetrics(pages,tallyEnabled(env)):openingPage(pages,req,env,true,reviewPath||"");
    const view=PREVIEW&&debugOps&&url.origin===reviewHost?previewQuestion(measured,req,env,reviewPath||"",
      (req.headers.get("Cookie")||"").split(";").some(part=>[debugCookieName,cookieName].includes(part.trim().split("=",1)[0]))):measured;
    let html = req.method === "HEAD" ? null : renderFirstDrop(nonce, url, country(req), req.headers.get("Accept-Language"),false,notes,view);
    if(html&&pages?.finishReviewLegends)html=pages.finishReviewLegends(html,nonce);
    const dbgBase=reviewHost+(reviewPath||"");
    const connectSrc=debugOps?(dbgBase+"/try/legend-bag "+dbgBase+"/try/selected-bag "+shopBase+"/api/2026-10/graphql.json "+dbgBase+"/try/debug-auth "+dbgBase+"/try/debug-data "+dbgBase+"/try/debug-logout "+reviewHost+"/api/preview-member/"+(measuring?" "+dbgBase+"/try/measure":measured!==pages?" "+dbgBase+"/try/opening-counts":"")+(view!==measured&&!url.searchParams.has("qa")?" "+dbgBase+"/try/purchase-reason":"")):"'none'";
    return new Response(html, {headers:{
      ...reviewHeaders,...catalogDelivery(req,pages?.setup), "Content-Type":"text/html; charset=utf-8",
      "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff", "X-Frame-Options":"DENY",
      "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
      "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' data: "+shopBase+"/cdn/shop/files/; "+(overlay?.setup.canonical?"media-src "+reviewHost+heroFilm+"; ":"")+"font-src 'self'; connect-src "+connectSrc+"; frame-src 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"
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
    // The public shop forwards /shop-assets/ to this Worker's asset binding.
    if(url.pathname===heroFilm&&(url.origin!==reviewHost||!["GET","HEAD"].includes(req.method)))return denyReview();
    // Preview game screens and collectible fronts stay off the public proxy.
    // Only allow the nine animation assets in the published edition.
    if(url.origin!==reviewHost){
      if(/^\/assets\/(?:game-(?:action|figure|upgrades)\.png|collection-0[1-6]\.webp)$/i.test(url.pathname))return denyReview();
      if(orbitShop(req,url)&&/^\/assets\/(?:card-game|game-mystery-box)\.jpg$/i.test(url.pathname))return denyReview();
      if(/^\/assets\/(?:hero-assembly(?:-start)?|gray-assembly|assembly-(?:(?:red|gray)-final|(?:phone|wide)(?:-start)?))\.webp$/i.test(url.pathname)&&!orbitShop(req,url))return denyReview();
    }
    if(url.origin===publicShopOrigin)return publicShop(req,env,url);
    if(url.origin===reviewHost&&debugOps){
      if(url.pathname.startsWith(servicePrefix))return shopServices(req,env,{origin:reviewHost,path:reviewPath,
        pickList:()=>canonicalCatalog(debugOps).filter(p=>p.limit>0&&!p.draftOnly&&!p.testOnly&&!p.rightsPending).map(p=>p.id)});
      const member=/^\/api\/preview-member\/(session|register|login|logout|challenge|google|spin)$/.exec(url.pathname);
      const frame=/^\/api\/preview-member\/button\/(en|es|pt)$/.exec(url.pathname);
      if(member&&!url.search)return memberPreview(req,env.DB,member[1]);
      if(frame&&!url.search)return googleFrame(req,frame[1]);
      if(url.pathname==="/account-preview-google.js"&&req.method==="GET")return env.ASSETS.fetch(req);
    }
    // The owner's metrics report also opens at preview.mision13.com/metrics,
    // with the same owner debug sign-in as the review path's copy.
    if(PREVIEW&&debugOps&&url.origin===reviewHost&&url.pathname==="/metrics"){
      if(req.method!=="GET"||url.search||!await hasDebugAuth(req))return denyReview();
      try{return await previewReport(env)}catch{return reply(503)}
    }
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
        path!==heroFilm&&
        !/^\/assets\/(?:upcoming\/)?[\w.-]+\.(?:webp|png|jpe?g|svg|woff2|avif)$/i.test(path)&&
        !["/robots.txt","/app.js","/styles.css","/discover.js","/catalog-data.js","/api/wishlist"].includes(path)){
        return denyReview();
      }
    }
    if(debugOps&&url.origin===reviewHost&&url.pathname==="/try/opening-counts")
      return receiveOpening(req,env,"lab");
    if(PREVIEW&&debugOps&&url.origin===reviewHost&&url.pathname==="/try/purchase-reason")
      return previewReason(req,env);
    if(PREVIEW&&debugOps&&url.origin===reviewHost&&url.pathname==="/try/opening-check"){
      if(url.search||!await hasDebugAuth(req))return denyReview();
      return openingCheck(req,env);
    }
    if(debugOps&&url.origin===reviewHost&&url.pathname==="/try/opening-report"){
      if(req.method!=="GET"||url.search||!await hasDebugAuth(req))return denyReview();
      try{return await previewReport(env)}catch{return reply(503)}
    }
    if(debugOps&&url.origin===reviewHost&&url.pathname==="/try/measurement-choice")
      return previewMeasurementChoice(req,env);
    if(debugOps&&url.origin===reviewHost&&url.pathname==="/try/measure")
      return receivePreviewMetrics(req,env,()=>marketReview(false));
    if(debugOps&&url.origin===reviewHost&&url.pathname==="/try/shopify"&&url.searchParams.has("m13_stats"))
      return previewHandoff(req,url,env,ctx,diagnostic=>reviewRoute(req,url,diagnostic));
    if(url.pathname.startsWith("/try/"))return reviewRoute(req,url,undefined,!!env.OPENING_DB,env.M13_MANUAL_CAPS);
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
    if(PREVIEW&&url.pathname===heroFilm)return previewFilm(req,env);
    const asset=await env.ASSETS.fetch(req);
    if (!PREVIEW) return asset;
    const response=new Response(asset.body,asset);
    response.headers.set("X-Robots-Tag","noindex, nofollow");
    return response;
  }
};
