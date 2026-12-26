// Both Workers use the same D1. Only the preview host accepts new wishlist choices.
import { combinedPreview, renderFirstDrop, resolveDropOption } from "./first-drop.mjs";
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
  ["ref-04","Figure 04","Figura 04","9L3D","Sdc77d057333b4453b7845c6e874b700fg"]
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
  return {id:"new-capsule-03",type:"anime",tag:text("Anime · Fixed pose","Anime · Pose fija"),
    title:text("Capsule minis · 03","Minifiguras · Serie 03"),subtitle:single.subtitle,prices:single.prices,
    spec:single.spec,choices:[single,four],photos,photo:photos[0],linked:true,formatChoice:true,
    note:listingNotes(new URL(reviewHost+"/"),{"capsule-03":capsuleReview.source})?.["new-capsule-03"],
    ...(owner?{testCents:{single:433,four:1892},costCents:{single:425,four:1855},freightCents:199}:{})};
}
function checkoutStock(){
  if(!capsuleReview)return null;
  const red=sampleColors.find(c=>c[0]==="red");
  const cap=capsuleCard(true);
  const lines=[
    {en:"Assembled T13",es:"T13 armada",detail:"1 × Red · No stand",detalle:"1 × Roja · Sin soporte",photo:photoURL(red[4]),cents:red[3]},
    {en:"Capsule minis · 03",es:"Minifiguras · Serie 03",detail:"1 × Full set of 4 · 18+",detalle:"1 × Set de 4 · 18+",photo:cap.photos[0],cents:cap.testCents.four},
    {en:"Capsule minis · 03",es:"Minifiguras · Serie 03",detail:"1 × Random figure · 18+",detalle:"1 × Figura al azar · 18+",photo:cap.photos[1],cents:cap.testCents.single}
  ];
  if(!sampleLimit.red||lines.map(x=>x.cents).join()!=="484,1892,433")return null;
  return {store:"79961948326",match:"8244c26ddde3cfd9b00ca3fd28ceba05db0fdf1e1dc2a958254fc77e3c3f1fcc",lines};
}
function marketReview(owner){
  return {
    capsule:capsuleCard(owner),testOrder:checkoutStock(),
    characters:characterRecords.map(([code,en,es,format,media])=>({
      id:"new-"+code,title:{en,es},format,type:"anime",reviewOnly:true,choices:[],
      photo:photoURL(media),photos:[photoURL(media)],...(owner?{comparison:compareOptions(code)}:{})
    })),
    owner:!!owner,
    colors:owner?sampleColors.map(([code,en,es,cents,media])=>({code,en,es,cents,limit:sampleLimit[code],photo:photoURL(media)})):[]
  };
}
async function reviewRoute(req,url){
  if(!PREVIEW||url.origin!==reviewHost)return denyReview();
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
    return redirectReview(goto,setReviewCookie(ticket,604800));
  }
  if(req.method!=="GET")return denyReview();
  const session=await ownerSession(req);
  if(!session)return denyReview();
  if(url.pathname==="/try/leave"&&!url.search)return redirectReview("/#new",setReviewCookie("",0));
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
    const target=character>=0 && option==="default" ? session.records[character] : null;
    const r=target?{product:target[0],variant:target[1]}:resolveDropOption(slug,option);
    if(!r?.product||!r.variant||r.components)return denyReview();
    return redirectReview("https://admin.shopify.com/store/nmx7ht-xp/products/"+r.product+"/variants/"+r.variant);
  }
  return denyReview();
}

// Browser code used only in the first review build. It has no direct access to IDs, keys or orders.
function sampleUI({$,tr,lang,setup,show,dialog,resetLink,showDetails,wish,photoTag,refreshBag}){
  const {owner,colors:tints,characters,capsule}=setup;
  const minis=owner&&capsule?capsule.choices.map(c=>({code:c.code,en:c.label.en,es:c.label.es,units:c.count,
    photo:c.photo,cents:capsule.testCents[c.code],limit:Math.floor(9/c.count)})):[];
  const colors=[...tints,...minis];
  const USD=cents=>"US$"+(cents/100).toFixed(2);
  const pick=(n)=>colors[n]?.[lang()]||"";
  const open=(href,text,cls="sub-action")=>'<a class="'+cls+'" href="'+href+'" rel="noopener noreferrer" target="_blank">'+text+' ↗</a>';
  function capsuleLinks(p,code){
    if(!owner||p!==setup.capsule||!p.testCents||!["single","four"].includes(code))return "";
    const option="/try/capsule?option="+code+"&amp;lang="+lang()+"&amp;view=";
    const test=USD(p.testCents[code]);
    const landed=USD(p.costCents[code]+p.freightCents);
    return '<section class="cap-owner"><small>'+tr("Private · US cost check","Privado · Costos en EE. UU.")+'</small><p>'+
      tr("Supplier ","Proveedor ")+USD(p.costCents[code])+" + "+USD(p.freightCents)+tr(" shipping = "," de envío = ")+landed+
      tr(" before tax. Authenticity pending."," antes de impuestos. Autenticidad por verificar.")+'</p><div class="review-map">'+
      open(option+"product",tr("Shopify item","Ver en Shopify"))+open(option+"maker",tr("Maker’s catalog","Catálogo oficial"))+'</div>'+
      open(option+"checkout",tr("Private checkout · ","Compra privada · ")+test,"sample-cross")+
      '<p>'+tr("One selected option at the Shopify test price. Shipping and tax are separate. This does not purchase the preview bag.","Solo la opción elegida al precio de prueba de Shopify. Envío e impuestos aparte. La bolsa de prueba no se incluye.")+'</p></section>';
  }
  function records(p,choice){
    if(!owner||p===setup.capsule)return "";
    const codes=choice?.startsWith("pick.")?[...new Set(choice.slice(5).split("."))]:[choice||"default"];
    const stage=p.reviewOnly?tr("On hold","En espera"):p.id==="new-clone-8"?tr("Out of stock","Sin existencias"):tr("Draft","Borrador");
    return '<div class="review-map"><span>'+stage+'</span>'+codes.map(c=>open("/try/record?item="+p.id.slice(4)+"&amp;option="+c,"Shopify"+(codes.length>1?" · "+(p.choices.find(a=>a.code===c)?.label[lang()]||""):""))).join("")+'</div>';
  }
  const series=p=>p.id==="new-ref-04"?tr("Comics","Cómics"):"Anime";
  const sampleName=p=>({
    "new-ref-01":tr("14 cm · White hair","14 cm · Pelo blanco"),
    "new-ref-02":tr("Black uniform","Uniforme negro"),
    "new-ref-03":tr("Orange and blue suit","Traje naranja y azul"),
    "new-ref-04":tr("Red cape","Capa roja")
  })[p.id];
  const sampleTile=p=>'<article id="'+p.id+'" class="ref-card"><button class="card" data-detail="'+p.id+'"><span class="picture">'+photoTag(p.photo,p.title[lang()],false)+'</span><span class="desc"><small>'+series(p)+'</small><strong>'+p.title[lang()]+'</strong><span>'+sampleName(p)+'</span></span></button>'+wish(p)+
    '<div class="tile"><div class="review-label">'+tr("Unavailable","No disponible")+'</div><button class="cta wide" data-detail="'+p.id+'">'+tr("See details","Ver detalles")+' <span>↗</span></button></div></article>';
  function compare(p){
    if(!owner||!p.comparison)return "";
    const {model,links}=p.comparison;
    const rows=links.map(r=>open("/try/compare?item="+p.id.slice(4)+"&amp;source="+r.kind,
      '<span><b>'+r.store+'</b><small>'+r[lang()]+'</small></span><strong>'+r.price+'</strong>',"alt-row")).join("");
    return '<section class="alt-compare"><small>'+tr("OWNER · PRICE CHECK","PRIVADO · PRECIOS")+'</small><h3>'+model+'</h3><p>'+
      tr("Different figure from the one pictured. Retail prices only. No supplier cost or fulfillment confirmed.","Figura distinta de la foto. Precios al público. Costo y envío del proveedor sin confirmar.")+
      '</p>'+rows+'<p>'+tr("Checked Dec 26, 2026","Consulta del 26 dic 2026")+'</p></section>';
  }
  function showSample(p){
    const detail=sampleName(p);
    const others=characters.filter(x=>x.id!==p.id);
    show('<div class="gallery"><button type="button" class="picture" data-full id="enlarge" aria-label="'+tr("Enlarge image","Ampliar imagen")+'">'+photoTag(p.photo,p.title[lang()],true)+'<span class="expand" aria-hidden="true">⤢</span></button></div>'+
      '<div class="inner product"><small>'+series(p).toUpperCase()+' / '+tr("PREVIEW","VISTA PREVIA")+'</small><h2 id="panel-title">'+p.title[lang()]+'</h2>'+
      '<p class="intro-copy">'+tr("Articulated figure","Figura articulada")+" · "+detail+'</p><div class="review-label">'+tr("Not for sale · Resale rights unconfirmed","Sin venta · Derechos de venta sin confirmar")+'</div>'+records(p)+compare(p)+
      '<section class="spec"><h3>'+tr("More characters","Más personajes")+'</h3><div class="related-ref">'+others.map(o=>'<button data-related="'+o.id+'">'+photoTag(o.photo,"",false)+'<span>'+o.title[lang()]+'</span></button>').join("")+'</div></section>'+
      '<div class="actions"><button class="cta" data-back>'+tr("Back to the collection","Volver a la colección")+'</button>'+wish(p)+'</div></div>');
  }
  let counts=colors.map((_,i)=>i===0?1:0);
  const units=i=>colors[i]?.units||1;
  const count=()=>counts.reduce((a,b,i)=>a+b*units(i),0);
  const subtotal=()=>colors.reduce((a,c,i)=>a+counts[i]*c.cents,0);
  let guestRef="";
  const orderCount=()=>guestRef?setup.testOrder.lines.length:0;
  const guestButton=()=>'<div class="sample-tools"><button class="open-shop" data-reopen-order>'+tr("Checkout · 3 items","Pagar · 3 artículos")+' →</button></div>';
  // A Shopify shared order is one buyer's cart. Only the recipient's fragment contains
  // the invoice reference. Do not embed or log it, or reuse an order between shoppers.
  async function openGuestBag(ref){
    const shop="https://nmx7ht-xp.myshopify.com";
    showDetails(null);
    const bad=()=>show('<div class="inner shop-panel"><h2 id="panel-title">'+tr("Cart link incomplete","Enlace incompleto")+'</h2><p>'+tr("Open the full link from your order summary.","Abre el enlace completo del resumen de tu pedido.")+'</p><button class="cta wide" data-back>'+tr("Browse figures","Ver figuras")+'</button></div>');
    if(!setup.testOrder||!/^[a-f0-9]{32}$/.test(ref))return bad();
    const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ref));
    if(location.hash!=="#checkout/"+ref)return;
    if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("")!==setup.testOrder.match)return bad();
    guestRef=ref;
    refreshBag();
    const rows=setup.testOrder.lines;
    const cash=c=>"$"+(c/100).toFixed(2);
    const total=rows.reduce((s,r)=>s+r.cents,0);
    const order=shop+"/"+setup.testOrder.store+"/invoices/"+ref;
    if(!document.querySelector("[data-reopen-order]"))$("#extras").insertAdjacentHTML("afterbegin",guestButton());
    show('<div class="inner shop-panel checkout-summary"><small>MISIÓN13 &nbsp; / &nbsp; '+tr("TEST ORDER","PEDIDO DE PRUEBA")+'</small><h2 id="panel-title">'+tr("Your bag","Tu bolsa")+'</h2>'+
      rows.map(r=>'<div class="guest-line">'+photoTag(r.photo,"",true)+'<div><b>'+tr(r.en,r.es)+'</b><span>'+tr(r.detail,r.detalle)+'</span></div><strong>'+cash(r.cents)+'</strong></div>').join("")+
      '<p class="guest-info">'+tr("The random miniature will repeat one design in the set. Capsule authenticity is unverified.","La minifigura al azar repetirá un diseño del set. La autenticidad de las minifiguras está por verificar.")+'</p>'+
      '<div class="row guest-total"><b>'+tr("Subtotal · 3 items","Subtotal · 3 artículos")+'</b><strong>USD '+cash(total)+'</strong></div>'+
      '<p class="guest-info">'+tr("Shipping and taxes are calculated at checkout. Payment places a real order.","El envío y los impuestos se calculan al pagar. Al pagar harás un pedido real.")+'</p>'+
      '<a class="cta wide" rel="noreferrer nofollow" href="'+order+'">'+tr("Go to checkout","Ir al pago")+' →</a></div>');
  }
  const onShelf=()=>(guestRef?guestButton():"")+'<div class="sample-tools"><button data-ref-tab>'+tr("Anime + comics","Anime y cómics")+' <b>'+String(characters.length+(setup.capsule?1:0)).padStart(2,'0')+'</b></button>'+
   (owner?'<button class="open-shop" data-shop>'+tr("Buy samples","Comprar muestras")+' <span>↗</span></button>':"")+'</div>';
  function sampleBag(reset=true){
    if(!owner)return;
    showDetails(null);
    resetLink("samples",true);
    const total=count();
    const blocked=colors.some((c,i)=>counts[i]>c.limit);
    const status=c=>!c.limit?tr("Sold out","Agotada"):c.limit===1?tr("1 available","Queda 1"):"";
    const val=colors.flatMap((c,i)=>counts[i]?[c.code+"."+counts[i]]:[]).join(",");
    const target="/try/bag?lang="+lang()+"&amp;items="+val;
    const btn=(slug,name)=>'<button data-preset="'+slug+'">'+name+'</button>';
    const page='<div class="inner shop-panel"><small>'+tr("PRIVATE · SHOPIFY","PRIVADO · SHOPIFY")+'</small><h2 id="panel-title">'+tr("Build your sample set","Arma tu set de muestras")+'</h2><p>'+tr("Up to nine figures total. T13s arrive assembled without display stands.","Hasta nueve figuras en total. Las T13 vienen armadas y sin soporte.")+'</p>'+
      '<div class="sample-presets">'+btn("red",tr("One red","Una roja"))+btn("three",tr("Red, blue, black","Roja, azul y negra"))+btn("all",tr("All available colors","Colores disponibles"))+(minis.length?btn("mini",tr("1 capsule","1 cápsula"))+btn("four",tr("Set of 4","Set de 4")):"")+btn("clear",tr("Clear","Vaciar"))+'</div>'+
      '<div class="sample-rows">'+colors.map((c,i)=>(i===tints.length?'<div class="mini-head"><strong>'+capsule.title[lang()]+'</strong><small>'+tr("Fixed pose · 18+ · Authenticity pending","Pose fija · 18+ · Autenticidad por verificar")+'</small></div>':"")+'<div class="sample-row'+(counts[i]>c.limit?' limited':counts[i]?' picked':'')+'"><button class="sample-pic" data-photo="'+i+'" aria-label="'+tr("Enlarge ","Ampliar ")+pick(i)+'">'+photoTag(c.photo,"",true)+'</button><div><strong>'+pick(i)+'</strong><span>'+USD(c.cents)+'</span>'+(status(c)?'<span class="limit">'+status(c)+'</span>':'')+'</div><div class="qty"><button data-delta="-1" data-index="'+i+'" aria-label="'+tr("Remove ","Quitar ")+pick(i)+'" '+(counts[i]?"":"disabled")+'>−</button><b>'+counts[i]+'</b><button data-delta="1" data-index="'+i+'" aria-label="'+tr("Add ","Agregar ")+pick(i)+'" '+(total+units(i)>9||counts[i]>=c.limit?"disabled":"")+'>+</button></div></div>').join("")+'</div>'+
      '<div class="shop-total">'+(blocked?'<div class="stock-problem" role="alert">'+tr("Reduce the highlighted quantities to continue.","Reduce las cantidades marcadas para continuar.")+'</div>':'')+'<div class="row" aria-live="polite"><span>'+total+" "+(total===1?tr("figure","figura"):tr("figures","figuras"))+'</span><strong>'+USD(subtotal())+'</strong></div><p class="fine">'+tr("Real purchase. Shopify confirms prices, shipping and taxes before payment. Preview discounts don’t apply.","Compra real. Shopify confirma precios, envío e impuestos antes de pagar. Sin descuentos de prueba.")+'</p>'+
      (total&&!blocked?open(target,tr("Checkout with Shopify","Pagar con Shopify"),"cta wide"):'<button disabled class="cta wide">'+(blocked?tr("Adjust quantities","Ajusta las cantidades"):tr("Choose an item","Elige un artículo"))+'</button>')+'</div>'+
      '<button class="go-back" data-back>'+tr("Back to preview","Volver a la vista previa")+'</button></div>';
    const y=reset?0:dialog.scrollTop;show(page);dialog.scrollTop=y;
  }
  function jump(lines){
    if(!owner)return "";
    const refs=[];
    const entries=[...lines];
    if(!entries.length)return "";
    const onlyMini=entries.length===1&&entries[0][0].startsWith("new-capsule-03~")&&entries[0][1]===1;
    const direct=onlyMini?capsuleLinks(setup.capsule,entries[0][0].split("~")[1]):"";
    let hasFigures=false;
    for(const [key,q] of entries){
      const [id,selection]=key.split("~");
      if(id==="new-capsule-03"&&["single","four"].includes(selection)&&setup.capsule){
        for(let n=0;n<q;n++)refs.push(selection);
        continue;
      }
      if(id!=="new-figure-kit"||!selection){refs.length=0;break}
      const codes=selection.startsWith("pick.")?selection.slice(5).split("."):[selection];
      if(codes.some(c=>!tints.some(o=>o.code===c))){refs.length=0;break}
      hasFigures=true;
      for(let n=0;n<q;n++)refs.push(...codes);
    }
    const weight=refs.reduce((v,c)=>v+(c==="four"?4:1),0);
    const matches=weight>0&&weight<=9;
    const label=hasFigures&&refs.some(c=>c==="single"||c==="four")?tr("Review capsules + assembled figures · No stands","Revisar cápsulas y figuras armadas sin soporte"):hasFigures?tr("Use these colors for assembled samples · No stands","Usar estos colores en muestras armadas sin soporte"):
      tr("Review samples together","Revisar muestras juntas");
    const different=tr("Choose samples separately","Elegir muestras por separado");
    return direct+(weight>9?'<p class="fine">'+tr("Each private order can include up to nine figures.","Cada pedido privado admite hasta nueve figuras.")+'</p>':"")+
      '<button type="button" class="sample-cross" data-shop data-sample="'+(matches?refs.join("."):"")+'">'+(matches?label:different)+' ↗</button>';
  }
  function route(id){
    if(id==="checkout"||id==="samples"&&guestRef){
      const ref=id==="checkout"?location.hash.slice("#checkout/".length):guestRef;
      if(id==="samples")resetLink("checkout/"+ref,true);
      openGuestBag(ref);return true;
    }
    if(id==="samples"){
      if(owner)sampleBag();
      else{
        showDetails(null);
        show('<div class="inner shop-panel"><small>MISIÓN13</small><h2 id="panel-title">'+tr("Your bag","Tu bolsa")+'</h2><p>'+tr("Open your order link to review the items and pay as a guest.","Abre el enlace de tu pedido para revisarlo y pagar como invitado.")+'</p><button class="cta wide" data-back>'+tr("Browse figures","Ver figuras")+'</button></div>');
      }
      return true;
    }
    return false;
  }
  function click(el,present,openById,openFilter){
    const x=el.dataset;
    if("reopenOrder" in x&&guestRef){resetLink("checkout/"+guestRef,true);openGuestBag(guestRef);return true}
    if("refTab" in x){openFilter("anime");return true}
    if(x.related){openById(x.related);return true}
    if(!owner)return false;
    if("shop" in x){
      if("sample" in x){
        const picks=x.sample.split(".").filter(Boolean);
        counts=colors.map(c=>picks.filter(code=>code===c.code).length);
      }
      sampleBag();return true;
    }
    if(!present)return false;
    if(x.preset){
      const indexes=({red:[0],three:[0,1,2],all:tints.map((_,i)=>i),mini:[tints.length],four:[tints.length+1],clear:[]})[x.preset];
      counts=colors.map((c,i)=>Number(c.limit>0&&indexes.includes(i)));sampleBag(false);
      dialog.querySelector('[data-preset="'+x.preset+'"]')?.focus({preventScroll:true});return true;
    }
    if(x.delta){
      const i=Number(x.index),d=Number(x.delta);
      if(Number.isInteger(i)&&colors[i]&&((d===1&&count()+units(i)<=9&&counts[i]<colors[i].limit)||(d===-1&&counts[i]>0))){
        counts[i]+=d;sampleBag(false);
        const root=dialog.querySelectorAll(".sample-row")[i];
        (root.querySelector('[data-delta="'+d+'"]:enabled')||root.querySelector('button[data-delta]:enabled'))?.focus({preventScroll:true});
      }
      return true;
    }
    if(x.photo!==undefined&&colors[Number(x.photo)]){
      const v=$("#viewer"),i=Number(x.photo);
      v.innerHTML='<button type="button" aria-label="'+tr("Close enlarged image","Cerrar imagen ampliada")+'">×</button>'+photoTag(colors[i].photo,pick(i),true);
      v.onclose=()=>{v.onclick=v.onclose=null};v.onclick=()=>v.close();v.showModal();return true;
    }
    return false;
  }
  return {orderCount,onShelf,sampleTile,showSample,records,route,click,jump,sampleBag,capsuleLinks};
}

const sampleStyles=`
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
      "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' "+shopBase+"/cdn/shop/files/; font-src 'self'; connect-src 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"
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
