// The launch preview has its own allowlist. A new product in the full collection
// cannot become part of this preview by accident. No order or account bindings.
import {newCollection, collectionArt} from "./discover.js";

export function combinedPreview(url) {
  const v=url.searchParams.getAll("version");
  return v.length===1 && v[0]==="combined";
}

const markets=["USD","MXN","EUR","CLP","PEN"];
const price={
  single:[19.99,369,19.99,18990,74.9],pair:[29.99,529,29.99,28990,109.9],
  trio:[39.99,729,39.99,37990,149.9],six:[79.99,1449,79.99,76990,299.9],
  boss:[30.99,569,30.99,29990,119.9],stand:[9.99,179,9.99,9990,37.9],
  gear:[14.99,269,14.99,14990,56.9],kit:[16.99,309,16.99,16990,64.9]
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
  ["robot-dog",null,null,"Companion","Compañero"],
  ["silver-knight","boss",null,"Armor","Armadura"],
  ["trail-bike",null,null,"Vehicle","Vehículo"],
  ["hoodie","gear",null,"Clothing","Ropa"],
  ["mech-stand","boss",null,"Display set","Con soporte"],
  ["bastion-knights","boss",null,"Armor","Armadura"],
  ["skeleton","single",null,"Assembly kit","Para armar"],
  ["cloak","boss",null,"Cape","Capa"],
  ["motion-stand","stand",null,"Display","Exhibición"],
  ["peg-stands","gear",null,"10 bases","10 bases"],
  ["black-bases","gear",null,"10 bases","10 bases"],
  ["clear-bases","gear",null,"10 bases","10 bases"],
  ["metal-bracket",null,null,"Display","Exhibición"]
];
export function firstDropItems(mobile=false) {
  const byId=new Map(newCollection().map(p=>[p.id,p]));
  return selection.map(([slug,tier,file,en,es])=>{
    const id="new-"+slug;
    const {type,art,title,subtitle}=byId.get(id);
    return {id,type,title,subtitle,tag:{en,es},prices:tier?price[tier]:null,
      photo:file?(mobile?"/catalog/":"/")+file:null,diagram:file?null:collectionArt(art)};
  });
}
export function renderFirstDrop(nonce,url,country="",accept="",mobile=false) {
  const requested=url.searchParams.get("currency");
  const lang=url.searchParams.get("lang");
  const currency=markets.includes(requested)?requested:({US:"USD",MX:"MXN",ES:"EUR",CL:"CLP",PE:"PEN"})[country] || "USD";
  const initial=["en","es"].includes(lang)?lang:/^es\b/i.test(accept||"") || currency!=="USD"?"es":"en";
  const prefix=mobile?"/catalog/":"/";
  const data=JSON.stringify({items:firstDropItems(mobile),markets,currency,lang:initial}).replaceAll("<","\\u003c");
  return '<!doctype html><html lang="'+initial+'" data-version="first" data-market="'+currency+'"><head>'+
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta name="robots" content="noindex,nofollow,noarchive,nosnippet"><meta name="theme-color" content="#0a0b0d">'+
    '<title>MISIÓN13 · Drop 01</title><link rel="icon" href="'+prefix+'assets/favicon.png">'+
    '<style>'+styles.replaceAll("ROOT/",prefix)+'</style></head><body>'+
    '<header><div class="wrap row"><a class="mark" href="#top"><img src="'+prefix+'assets/logo-13-white.png" alt="">MISIÓN13</a>'+
    '<div class="tools"><select id="market" aria-label="Currency">'+markets.map(c=>'<option>'+c+'</option>').join('')+'</select>'+
    '<button id="language"></button><button id="bag"></button></div></div></header>'+
    '<main class="wrap" id="top"><section class="hero"><img src="'+prefix+'assets/drop-hero.webp" fetchpriority="high" alt=""><div id="intro"></div></section>'+
    '<section id="new"><div id="heading" class="row"></div><nav id="filters"></nav><div id="grid"></div></section>'+
    '<footer><p id="note"></p><a target="_blank" rel="noopener noreferrer" href="https://www.lucky13toys.com/13-series">Dummy 13 by soozafone</a> · '+
    '<a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <span id="credit"></span></footer></main>'+
    '<dialog aria-labelledby="panel-title"><button id="close">×</button><div id="panel"></div></dialog>'+
    '<div role="status" id="status" aria-live="polite"></div><noscript>Activa JavaScript para ver la colección. Enable JavaScript to preview the collection.</noscript>'+
    '<script type="application/json" nonce="'+nonce+'" id="drop-data">'+data+'</script>'+
    '<script nonce="'+nonce+'">('+start.toString()+')()</script></body></html>';
}


function start(){
  const $=s=>document.querySelector(s);
  const {items,markets,lang,currency}=JSON.parse($("#drop-data").textContent);
  const byId=new Map(items.map(p=>[p.id,p]));
  const dialog=$("dialog"),panel=$("#panel");
  let l=lang,m=currency,filter="all",selected=null;
  const saved=new Set(), cart=new Map();
  const tr=(en,es)=>l==="en"?en:es;
  const icon=(path,active=false)=>'<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" fill="'+(active?"currentColor":"none")+'"><path d="'+path+'"/></svg>';
  const heart="M12 21 3.2 12C-2 6.5 6.2 -1 12 6 17.8 -1 26 6.5 20.8 12Z";
  const money=v=>({USD:"$",MXN:"MX$",EUR:"€",CLP:"CLP $",PEN:"S/ "})[m]+(v/100).toLocaleString(l==="es"?"es-MX":"en-US",{minimumFractionDigits:["MXN","CLP"].includes(m)?0:2,maximumFractionDigits:2});
  const cents=p=>p.prices?Math.round(p.prices[markets.indexOf(m)]*100):null;
  const amount=p=>!p.prices?tr("Price pending","Precio pendiente"):(p.id==="new-multicolor"?tr("From ","Desde "):"")+money(cents(p));
  const image=(p,eager=false)=>p.photo?'<img src="'+p.photo+'" loading="'+(eager?"eager":"lazy")+'" alt="">':p.diagram;
  const wish=p=>'<button class="wish" data-wish="'+p.id+'" aria-pressed="'+saved.has(p.id)+'" aria-label="'+(saved.has(p.id)?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+p.title[l]+'">'+icon(heart,saved.has(p.id))+'</button>';
  function bag(){
    let total=0,count=0;
    for(const [id,q] of cart){count+=q;total+=q*cents(byId.get(id))}
    $("#bag").innerHTML=icon("M4 8H20L21 21H3ZM8 9V7a4 4 0 0 1 8 0v2")+' '+count;
    $("#bag").ariaLabel=tr("Preview bag","Bolsa de prueba")+" ("+count+")";
    return total;
  }
  function list(){
    const tabs={all:tr("All","Todo"),figures:tr("Figures","Figuras"),packs:"Packs",gear:tr("Gear","Accesorios"),saved:tr("Saved","Guardados")};
    const subset=items.filter(p=>filter==="all" || p.type===filter || (filter==="saved" && saved.has(p.id)));
    $("#filters").innerHTML=Object.entries(tabs).map(([id,t])=>'<button data-filter="'+id+'" aria-pressed="'+(id===filter)+'">'+(id==="saved"?icon(heart,saved.size>0)+' ':'')+t+(id==="saved"?" "+saved.size:"")+'</button>').join("");
    $("#heading").innerHTML='<h2>'+tr("New arrivals","Novedades")+' <sup>'+subset.length+'</sup></h2><small>'+tr("Preview prices","Precios estimados")+' · '+m+'</small>';
    $("#grid").innerHTML=subset.map((p,i)=>'<article id="'+p.id+'"><button class="card" data-detail="'+p.id+'"><span class="picture">'+image(p,i<4)+'</span><span class="desc"><small>'+p.tag[l]+'</small><strong>'+p.title[l]+'</strong><span class="amount">'+amount(p)+'<i>↗</i></span></span></button>'+wish(p)+'</article>').join("") || '<p class="empty">'+tr("Tap the heart on a figure to save it here for this visit.","Toca el corazón de una figura para guardarla aquí durante tu visita.")+'</p>';
    bag();
  }
  function render(){
    document.documentElement.lang=l;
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
  function detail(p){
    selected=p;resetLink(p.id);
    show('<div class="picture">'+image(p,true)+'</div><div class="inner"><small>DROP 01 / '+p.tag[l]+'</small><h2 id="panel-title">'+p.title[l]+'</h2><strong class="price">'+amount(p)+'</strong><p>'+p.subtitle[l]+'</p><div class="actions">'+(p.prices?'<button class="cta" data-add="'+p.id+'">'+tr("Add to preview bag","Agregar a bolsa de prueba")+'</button>':'')+wish(p)+'</div><p class="fine">'+tr("Illustration · price and shipping unconfirmed. Preview only. No orders or payments.","Ilustración · precio y envío por confirmar. Solo vista previa, sin pedidos ni pagos.")+'</p></div>');
  }
  function review(){
    selected=null;resetLink("bag");
    const total=bag();
    show('<div class="inner"><small>DROP 01 / '+tr("PREVIEW","VISTA PREVIA")+'</small><h2 id="panel-title">'+tr("Your bag","Tu bolsa")+'</h2>'+
      [...cart].map(([id,q])=>{const p=byId.get(id);return '<div class="item"><div class="thumb">'+image(p,true)+'</div><div><strong>'+p.title[l]+'</strong><div class="qty"><button data-less="'+id+'" aria-label="'+tr("Remove one ","Quitar una unidad de ")+p.title[l]+'">−</button>'+q+'<button data-add="'+id+'" aria-label="'+tr("Add one ","Agregar una unidad de ")+p.title[l]+'" '+(q>=9?"disabled":"")+'>+</button></div></div><b>'+money(q*cents(p))+'</b></div>'}).join("")+
      (cart.size?'<p class="row"><span>'+tr("Est. subtotal","Subtotal estimado")+'</span><strong>'+money(total)+'</strong></p>':'<p>'+tr("Your preview bag is empty.","Tu bolsa de prueba está vacía.")+'</p>')+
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
      if(!byId.get(id)?.prices)return;
      if(q>0)cart.set(id,Math.min(9,q));else cart.delete(id);
      review();
    }
    if("back" in a)dialog.close();
  });
  render();locationChanged();window.addEventListener("hashchange",locationChanged);
}

const styles=`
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
@media(max-width:375px){.wrap{padding:0 10px}.mark{font-size:16px}.mark img{width:24px}.tools .tools button{padding:0 5px}nav button{padding:0 8px;font-size:11px}#grid{gap:8px}.desc{padding:10px}.inner{padding:16px}.inner h2{font-size:23px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
