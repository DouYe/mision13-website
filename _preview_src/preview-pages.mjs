import {ptBR} from "./pt-br.mjs";
import {publicCollection,wheelDeck,publicGiftStyle} from "./shop-gifts-public.mjs";
import {holidayStore,holidayPreview} from "./shop-holiday.mjs";
import {finishLegends} from "./legend-live.mjs";
// Share the catalog, motion and navigation shell. Only the preview gets
// development pages, private service adapters and community experiments.
import {withLegendPreview} from "./legend-shelf.mjs";
import {galleryRequest,galleryView} from "./catalog-gallery.mjs";
import {designRequest,layoutComparison,cardGridStyle} from "./catalog-study.mjs";
import {adaptSelection,selectionShelves,selectionStyle,saleTime,figurePlanner,colorPlan,compareFigures,setAmount,storefrontAdapter} from "./catalog-select.mjs";
import {pageStyle,studioStyle,arrivalStyle} from "./preview-style.mjs";
import {motion, motionStyle, armorStudy, firstLook} from "./preview-motion.mjs";
import {installPreviewGift} from "./shop-gift-ui.mjs";
import {customerTools,storeTools,contactEditor} from "./shop-client.mjs";
import {clipLesson,clipIntake} from "./shop-clips-ui.mjs";
import {cardGallery,redemption} from "./shop-rewards-ui.mjs";
import {communityPicks} from "./shop-picks-ui.mjs";

// Only the static contact controls and styles are shared. The preview renderer,
// experiments and order data never become part of the public help component.
export function withShopHelp(overlay) {
  if(!overlay?.setup?.canonical)return overlay;
  const client=`api=>{
    const help=(${storeHelp})(api);
    const core=(${overlay.client})({...api,help});
    return {...core,
      mountHeader(...args){core.mountHeader(...args);help.mount();}
    };
  }`;
  return {...overlay,client,styles:overlay.styles+helpStyle};
}

function storeHelp({$,tr,lang,setup}) {
  // Recipient and subject contain no cart, order, account or URL data.
  const mailbox="mision13store@outlook.com";
  const icon=d=>`<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const actions=()=>{
    const subject=encodeURIComponent(tr("[MISIÓN13] Store help","[MISIÓN13] Ayuda con la tienda"));
    const orders=setup.accountBase+"/"+lang()+"/account";
    return `<div class="help-actions">
      <section>
        <h3>${tr("Where’s my order?","¿Dónde está mi pedido?")}</h3>
        <p>${tr("Sign in to Shopify with the email you used at checkout. Select your order to see its status and tracking when available.","Entra a Shopify con el correo que usaste al pagar. Elige tu pedido para ver su estado y el rastreo cuando esté disponible.")}</p>
        <a class="help-action" href="${orders}" target="_blank" rel="noopener noreferrer">${icon("M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4v4")}${tr("Track my order","Rastrear mi pedido")}<span aria-hidden="true">↗</span><span class="help-sr">${tr(" (opens Shopify in a new tab)"," (abre Shopify en otra pestaña)")}</span></a>
      </section>
      <section>
        <h3>${tr("Contact MISIÓN13","Contacta a MISIÓN13")}</h3>
        <p>${tr("For order questions, include your order number. Never send card details, passwords or sign-in codes.","Si tienes dudas sobre una compra, incluye el número de pedido. No envíes datos de tu tarjeta, contraseñas ni códigos de acceso.")}</p>
        <a class="help-action help-email" href="mailto:${mailbox}?subject=${subject}">${icon("M3 5h18v14H3zM3 6l9 7 9-7")}${tr("Email us","Escríbenos por correo")}</a>
        <div class="help-address"><span dir="ltr">${mailbox}</span><button type="button" data-copy-help aria-label="${tr("Copy email address","Copiar dirección de correo")}">${tr("Copy","Copiar")}</button></div>
        <div class="help-result" role="status" aria-live="polite"></div>
      </section></div>`;
  };
  const box=document.createElement("dialog");
  box.id="store-help";
  box.setAttribute("aria-labelledby","store-help-title");
  document.body.append(box);
  const entry=document.createElement("button");
  entry.id="help-button";
  entry.type="button";
  entry.setAttribute("aria-haspopup","dialog");
  entry.setAttribute("aria-controls",box.id);
  const foot=entry.cloneNode(false);
  foot.id="help-footer";
  const title=()=>tr("Help & contact","Ayuda y contacto");
  const open=()=>{
    if(box.open||document.querySelector("dialog[open]"))return;
    box.innerHTML=`<div class="help-head"><h2 id="store-help-title">${title()}</h2><button type="button" autofocus aria-label="${tr("Close help","Cerrar ayuda")}">${icon("M6 6l12 12M6 18L18 6")}</button></div>${actions()}`;
    box.querySelector("button").onclick=()=>box.close();
    box.showModal();
    box.scrollTop=0;
  };
  entry.onclick=foot.onclick=open;
  box.addEventListener("click",e=>{
    if(e.target!==box)return;
    const b=box.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)box.close();
  });
  box.addEventListener("close",()=>{
    if(location.hash==="#help")history.replaceState(history.state,"",location.pathname+location.search);
    if(document.activeElement===document.body)entry.focus({preventScroll:true});
  });
  const route=()=>{
    if(location.hash==="#help")open();
    else if(box.open)box.close();
  };
  window.addEventListener("hashchange",()=>queueMicrotask(route));
  document.addEventListener("click",async e=>{
    const copy=e.target.closest?.("button[data-copy-help]");
    if(!copy)return;
    const card=copy.closest(".help-actions");
    const status=card.querySelector(".help-result");
    try{
      await navigator.clipboard.writeText(mailbox);
      status.textContent=tr("Email address copied.","Dirección de correo copiada.");
    }catch{
      const address=card.querySelector(".help-address span");
      window.getSelection()?.selectAllChildren?.(address);
      status.textContent=tr("Select the address and copy it manually.","Selecciona la dirección y cópiala manualmente.");
    }
  });
  let locale;
  function mount() {
    if(!entry.isConnected){
      const tools=$("header .tools");
      if(!tools)return;
      tools.insertBefore(entry,tools.querySelector("#account-link,#bag"));
      $("main footer")?.prepend(foot);
      queueMicrotask(route);
    }
    if(lang()===locale)return;
    locale=lang();
    entry.title=foot.textContent=title();
    entry.setAttribute("aria-label",title());
    entry.innerHTML=icon("M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 2.8c-.8.35-1 1-1 2M12 17h.01")+`<span>${tr("Help","Ayuda")}</span>`;
  }
  function faq() {
    if(!setup.publicStore)return;
    const list=$("#faq .faq-list");
    if(!list||list.querySelector(".help-faq"))return;
    const button=foot.cloneNode(true);
    button.removeAttribute("id");
    button.className="help-faq";
    button.textContent=tr("Track an order or contact us","Rastrea tu pedido o contáctanos")+" →";
    button.onclick=open;
    list.prepend(button);
  }
  return {actions,mount,faq};
}

const helpStyle=`
header .tools #help-button{border-radius:12px;flex:none;min-width:44px;min-height:44px;gap:6px;padding:0 11px;color:#fff;background:#20232c;border:1px solid #393f4b}
#help-button:hover,#store-help .help-head button:hover{background:#373d4d}
#help-footer,.help-faq{display:flex;min-height:44px;align-items:center;justify-content:center;color:var(--red-hi,#ff848c);font:700 14px Inter,sans-serif;text-decoration:underline;text-underline-offset:4px}
#help-footer{margin:0 auto 6px}.help-faq{justify-self:start}
#store-help{width:min(460px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:0;overflow:auto;overscroll-behavior:contain;border:1px solid #404553;border-radius:22px;box-shadow:0 22px 90px #0007;background:#151820;color:#fafaff}
#store-help::backdrop{background:#03050bc7}
#store-help{scroll-padding-block:80px 10px}
#store-help .help-actions :focus-visible{scroll-margin-block:6px}
html:has(#store-help[open]){overflow:hidden}
#store-help .help-head{position:sticky;z-index:1;top:0;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px 12px 24px;background:#151820;border-bottom:1px solid #343946}
#store-help h2{font:700 24px/1.15 Chakra,Inter,sans-serif;letter-spacing:-.03em;color:white}
#store-help .help-head button{flex:none;width:44px;height:44px;display:grid;place-items:center;background:#252936;border-radius:50%;color:#fff}
.help-contact{max-width:650px;margin:0 auto}.help-contact .help-actions{border-radius:18px;border:1px solid var(--border,#343946);background:var(--surface,#151820);color:var(--text,#fafaff)}
.help-actions{--help-accent:#ff959b;--help-info:#c6ccda;--help-line:#353b48}
html[data-theme=light] body[data-page] .help-actions{--help-accent:#a51a2b;--help-info:#42506a;--help-line:#ccd1dc}
html[data-theme=light] body[data-page] #store-help .help-head{background:var(--surface);border-color:var(--line)}
html[data-theme=light] body[data-page] #store-help h2{color:var(--ink)}
html[data-theme=light] body[data-page] #store-help .help-head button,html[data-theme=light] body[data-page] #help-button{background:#eef1f6;border:1px solid #ccd1dc;color:#172033}
html[data-theme=light] body[data-page] #help-footer{color:#a51a2b}
.help-actions section{min-width:0;margin:0;padding:21px 24px;display:grid;gap:10px}
.help-actions section+section{border-top:1px solid var(--help-line);padding-bottom:14px}
.help-actions h3{font:730 18px/1.25 Inter,sans-serif;letter-spacing:-.03em;margin:0;color:inherit}
.help-actions p,.help-result{font:450 14px/1.5 Inter,sans-serif;color:var(--help-info);margin:0}
.help-actions .help-action{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;border:1px solid var(--help-line);border-radius:12px;font:700 15px/1.35 Inter,sans-serif;min-height:46px;padding:10px 8px;color:inherit;text-align:center;text-decoration:none;margin-top:3px}
.help-actions .help-email{background:#c41d30;border-color:#c41d30;color:#fff}
.help-actions .help-action:hover{border-color:var(--help-accent);text-decoration:underline;text-underline-offset:3px}
.help-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.help-address{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 6px;font:570 13px/1.55 Inter,sans-serif}
.help-address span{user-select:all;-webkit-user-select:all;overflow-wrap:anywhere}
.help-address button{color:var(--help-accent);font:700 13px Inter,sans-serif;min-height:44px;min-width:44px;padding:0;background:transparent;text-decoration:underline;text-underline-offset:3px}
.help-result:empty{margin-top:-10px}
.help-practice{margin-top:24px}.help-practice summary{cursor:pointer;font-size:14px;color:var(--muted);padding:14px 0}
#help-button:focus-visible,#help-footer:focus-visible,.help-faq:focus-visible,#store-help button:focus-visible,.help-actions :focus-visible,.help-practice summary:focus-visible{outline:3px solid #67bbff;outline-offset:3px}
html[data-theme=light] body[data-page] :is(#help-button,#help-footer,#store-help button,.help-actions a,.help-actions button,.help-practice summary):focus-visible{outline-color:#184ea8}
@media(max-width:1240px){header .tools #help-button{padding:0}#help-button span{display:none}}
@media(max-width:520px){#store-help .help-head{padding:10px 10px 10px 16px}#store-help h2{font-size:21px}.help-actions section{padding:17px 16px}.help-actions p{font-size:13.5px}.help-address{font-size:12px}}
`;

const profiles = [
  // Public profile display values checked 2026-12-27. These audiences overlap.
  {id:"youtube", name:"YouTube", count:["5.36M","5.36 M"], handle:"@mision13", href:"https://www.youtube.com/@mision13"},
  {id:"tiktok", name:"TikTok", count:["642.7K","642.7 mil"], handle:"@mision13oficial", href:"https://www.tiktok.com/@mision13oficial"},
  {id:"instagram", name:"Instagram", count:["115K","115 mil"], handle:"@mision13oficial", href:"https://www.instagram.com/mision13oficial/"}
];
// A cross-tab notice only invalidates the view. The same-origin session
// endpoint is the sole authority for the replacement account. A delayed
// earlier session read must never repaint a signed-out page.
export function watchAccountTabs(invalidate,refresh) {
  let channel=null,revision=0,pending=false,paused=false;
  function recheck(external=false){
    revision++;
    invalidate(external);
    pending=paused||document.hidden;
    if(!pending)refresh();
  }
  function connect(){
    try{
      channel=new BroadcastChannel("m13-preview-account-v1");
      channel.onmessage=e=>{if(e.data==="changed"&&!paused)recheck(true)};
    }catch{channel=null}
  }
  connect();
  document.addEventListener("visibilitychange",()=>{
    if(paused||document.hidden)return;
    if(pending){pending=false;refresh()}
    else if(!channel)recheck();
  });
  window.addEventListener("pagehide",()=>{
    paused=true;revision++;
    channel?.close();channel=null;
  });
  window.addEventListener("pageshow",e=>{
    if(e.persisted){paused=false;connect();recheck()}
  });
  return changed=>{
    const version=++revision;
    pending=false;
    if(changed){
      try{channel?.postMessage("changed")}catch{}
    }
    return ()=>!paused&&version===revision;
  };
}

// The shared storefront controller is serialized verbatim for the public
// site. Omit its retired lab, prototype upload controls, mock review writer
// and proposed pack prices from the routed preview. Keep its return shape.
// This transformation runs on trusted function source, never request data.
function routedController(controller){
  const source=String(controller);
  const start=source.indexOf('let labMode="reyes",labIndex=0;');
  const end=source.indexOf("const banner=()=>!debugOn",start);
  if(start<0||end<start)return source;
  const legacy=source.slice(start,end);
  if(!["mountVisualLab","mountPackLadder","mountCommunityPreview","mountReviews","renderBrand"]
    .every(name=>legacy.includes("function "+name+"(")))return source;
  // A product explicitly offers "Sign in". Do not let a prior visit to
  // registration change the action attached to that label.
  const signIn='if(setup.previewMember&&!promoPreview){openMember();return;}';
  // The router owns navigation. Do not ship dormant legacy hash links.
  const navStart=source.indexOf("    if(nav){",source.indexOf("function mountHeader(tools,nav){"));
  const navEnd=source.indexOf("    if(!tools)return;",navStart);
  const shell=navStart>0&&navEnd>navStart&&navEnd<start?source.slice(0,navStart)+source.slice(navEnd,start):source.slice(0,start);
  const client=shell+"const mountPackLadder=null,mountReviews=null,renderBrand=()=>{};\n"+source.slice(end);
  const startRefresh="async function refreshMember(reopen=false){";
  const check='const r=await memberApi("session");';
  const paint="memberChecked=true;";
  if([signIn,startRefresh,check,paint].some(s=>client.split(s).length!==2))return client;
  return client
    .replace(signIn,'if(setup.previewMember&&!promoPreview){openMember("login");return;}')
    .replace(paint,`memberChecked=true;
      if(member&&dialog.open&&panel.querySelector(".member-panel"))dialog.close();
      if(wasSigned!==!!member)refreshPrices();`)
    .replace(startRefresh,()=>`
      function refreshPrices(){
        if(dialog.open&&panel.querySelector(".product,.checkout"))refreshDetail?.();
      }
      const accountRead=setup.previewMember?(${watchAccountTabs})((external)=>{
        // A tab switch to retrieve a password is not a session change.
        if(external&&dialog.open&&panel.querySelector(".member-panel"))dialog.close();
        if(!member)return;
        member=null;memberChecked=true;render();refreshPrices();
      },()=>refreshMember()):null;
      ${startRefresh}
        const currentRead=accountRead?.(reopen),wasSigned=!!member;
    `)
    .replace(check,`const r=await memberApi("session").catch(()=>({ok:false}));
      if(!currentRead?.())return;`);
}

// Shopify receives the individual variants of a build-your-own kit. A preset
// is one sellable variant with its own regular price. Combine integer minor
// units first, then let the existing order-level campaign math run once.
export function componentRegular(colors,slot,dec,regular) {
  const scale=10**dec;
  if(!Array.isArray(colors)||![2,3,6].includes(colors.length))return null;
  let amount=0;
  for(const color of colors){
    const target=color?.prices?.[slot];
    if(!Number.isFinite(target)||target<=0)return null;
    amount+=Math.round(regular(target,dec)*scale);
  }
  return amount/scale;
}

// This listener never clicks a heart, posts a vote or shares the bag between
// tabs. Read the latest value again in case several writes arrived together.
function watchLocalSaves({wishKey,saved,normalizeId,byId,list,panel,dialog,wish,readSaved}){
  const refresh=()=>{
    let ids;
    try{ids=JSON.parse(localStorage.getItem(wishKey)||"[]")}catch{return}
    if(!Array.isArray(ids))return;
    const next=readSaved?new Set(ids.map(v=>readSaved(v)?.id).filter(Boolean)):
      new Set(ids.filter(id=>typeof id==="string").map(normalizeId).filter(id=>byId.has(id)));
    if(next.size===saved.size&&[...saved].every(id=>next.has(id)))return;
    saved.clear();for(const id of next)saved.add(id);
    const focus=document.activeElement;
    const controls=["savedKey","openChoice","wish","filter","detail","packOption","add","browse"];
    const key=controls.find(prop=>focus?.dataset?.[prop]);
    const value=key&&focus.dataset[key];
    list();
    // Leave the open dialog, zoom, selected options and any inputs in place.
    if(dialog.open){
      for(const button of panel.querySelectorAll("button[data-wish]")){
        const row=readSaved?.(button.dataset.savedKey);
        const item=row?.p||byId.get(button.dataset.wish);
        if(!item)continue;
        const temp=document.createElement("div");temp.innerHTML=wish(item,row?.id);
        const source=temp.firstElementChild;
        for(const name of ["aria-pressed","aria-label"])button.setAttribute(name,source.getAttribute(name));
        button.replaceChildren(...source.childNodes);
      }
    }
    if(key&&focus&&!focus.isConnected)requestAnimationFrame(()=>{
      if(document.activeElement!==document.body||dialog.open)return;
      const match=[...document.querySelectorAll("#grid button,#filters button,#shop-lead button,#shop-lead a")]
        .find(node=>node.dataset[key]===value);
      (match||document.querySelector('#filters [aria-pressed="true"]'))?.focus({preventScroll:true});
    });
  };
  window.addEventListener("storage",event=>{
    if(event.key===wishKey||event.key===null)refresh();
  });
  window.addEventListener("pageshow",event=>{if(event.persisted)refresh()});
}

// Show this explanation only if the member allocation would otherwise take the
// order below the free standard shipping threshold. It never changes eligibility.
export function memberDeliveryNote(subtotal,regular,applied,fee,threshold,pct,tr) {
  if(![subtotal,regular,applied,fee,threshold,pct].every(n=>Number.isSafeInteger(n)&&n>=0)
    ||!pct||pct>=100||!threshold||!fee||subtotal+applied>regular)return "";
  const basis=subtotal+applied,saving=applied||Math.floor(regular*pct/100);
  if(!saving||basis<threshold||basis-saving>=threshold||basis<saving)return "";
  const sentence=applied?
    tr("You keep free standard shipping with your "+pct+"% member discount.",
       "Conservas el envío estándar gratis con tu descuento de miembro del "+pct+" %.","Você mantém o frete padrão grátis com o desconto de "+pct+"% de membro."):
    tr("The "+pct+"% member discount keeps your free standard shipping.",
       "Con el descuento de miembro del "+pct+" % conservas el envío estándar gratis.","O desconto de "+pct+"% de membro mantém seu frete padrão grátis.");
  return '<p class="member-delivery-note">'+sentence+'</p>';
}

// Same active rows as the product table, including a possible partial window.
// Preserve configured ordering but count down to the earliest ending offer.
export function offerHeadline(active,language,timer) {
  if(!active.length)return "";
  const titles=[],ends=new Set();
  for(const offer of active){
    const name=offer.name?.[language],end=Date.parse(offer.endUtc);
    if(!name||typeof name!=="string"||!(offer.pct>0&&offer.pct<=100)||
        !Number.isFinite(offer.pct)||!Number.isFinite(end))return "";
    ends.add(end);
    const safe=name.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    titles.push(safe+" −"+offer.pct+"%");
  }
  const earliest=Math.min(...ends);
  const iso=new Date(earliest).toISOString();
  const label=language==="pt"?(ends.size>1?"A próxima oferta termina em":"Termina em"):
    language==="es"?(ends.size>1?"La próxima oferta termina en":"Termina en"):
    (ends.size>1?"Next offer ends in":"Ends in");
  return titles.join(" + ")+" · "+label+' <time data-end="'+iso+'">'+timer(iso)+'</time>';
}

// Resolve an unavailable or retired option before the normal picker can
// replace it with the first active color. A partial or unknown URL is never
// rendered or reused as an option. Choosing an alternative opens its details.
export function optionRecovery({p,code,related,format,formats=[],lang,market,limit,photo,tr}){
  if(!code||!p.choices?.length)return null;
  const requested=p.choices.find(x=>x.code===code);
  if(requested&&(requested.limit??p.limit)>0)return null;
  const other=related?.choices.find(x=>x.code===code);
  const safe=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const blocked=p.blockedMarkets?.includes(market);
  const options=p.choices.filter(x=>limit(p,x.code)>0);
  const variant=requested||other;
  const label=variant?safe(variant.label[lang]):"";
  const title=[format,requested?label:""].filter(Boolean).join(" · ");
  const canSwitch=code==="choose"&&formats.length>1;
  const picker=canSwitch?'<div class="saved-formats" role="group" aria-label="'+tr("Format","Presentación")+'">'+
    formats.map(([item,text])=>'<button type="button" data-select-format="'+safe(item.id)+'" aria-pressed="'+(p===item)+'">'+safe(text)+'</button>').join("")+'</div>':"";
  const reason=blocked?
    tr("This product is unavailable for this destination.","Este producto no está disponible para este destino."):
    requested?tr("This option is currently unavailable.","Esta opción no está disponible por ahora."):
    other?tr(label+" isn’t available in this format.",label+" no está disponible en esta presentación.",label+" não está disponível neste formato."):
    canSwitch?tr("Choose a format and an option.","Elige una presentación y una opción."):
    code==="choose"?tr("Choose an option for this saved item.","Elige una opción para este artículo guardado."):
    tr("This link no longer matches an option.","Este enlace ya no corresponde a una opción.");
  const button=(item,x,returning=false)=>{
    const previous=related?.id==="new-figure-kit"?tr("View kit","Ver kit"):tr("View assembled figure","Ver figura armada");
    const text=returning?previous+" · "+safe(x.label[lang]):safe(x.label[lang])+(x.count>1?" · "+Number(x.count)+tr(" figures"," figuras"):"");
    const shown=x.photo?'<span class="choice-thumb">'+photo(x.photo,"",true)+'</span>':"";
    return '<button type="button" data-available-for="'+safe(item.id)+'" data-size="'+safe(x.code)+'">'+shown+'<span>'+text+'</span></button>';
  };
  const canReturn=other&&limit(related,other.code)>0;
  return {
    route:p.id+"/"+(requested||other?variant.code:"choose"),
    html:'<div class="inner product choose-panel"><h2 id="panel-title">'+safe(p.title[lang])+'</h2>'+
      '<div class="choice-summary">'+(requested?.photo?'<div class="picture">'+photo(requested.photo,"",true)+'</div>':"")+
      '<div>'+(canSwitch?"":'<b class="set-name">'+title+'</b>')+'<p role="status" tabindex="-1">'+reason+'</p></div></div>'+picker+
      (options.length?'<h3>'+tr("Choose an available option","Elige una opción disponible")+'</h3><div class="sizes choice-grid">'+
      options.map(x=>button(p,x)).join("")+'</div>':"")+
      (canReturn?'<div class="choice-return">'+button(related,other,true)+'</div>':"")+
      '<button type="button" class="continue" data-back>'+tr("Back to shop","Volver a la tienda")+'</button></div>'
  };
}

// A single kit and a mix of colors use the same individual variants. A preset
// pack or an assembled figure is independent. Nine is the UI ceiling and may
// stand for unbounded stock. Count exact shared stock only below that ceiling.
export function previewBagLimits(cart,getLine,previous=new Set()){
  const reserved=new Map(),held=new Set(),limited=new Set(),accepted=new Map();
  const info=id=>{
    const {cap,units}=getLine(id),needs=new Map();
    for(const c of units||[]){
      if(c.limit==null||c.limit>=9)continue;
      const need=needs.get(c.code)||{code:c.code,max:c.limit,n:0};
      need.n++;needs.set(c.code,need);
    }
    return {cap,needs};
  };
  const room=(line,own=0)=>{
    let max=line.cap;
    for(const part of line.needs.values()){
      const left=part.max-(reserved.get(part.code)||0)+own*part.n;
      const count=Math.floor(left/part.n);
      max=Math.min(max,Math.max(0,count));
    }
    return max;
  };
  // Keep a stale quantity intact and outside the charge. It must never become
  // payable merely because a different line was removed or the tab reloaded.
  for(const [id,q] of cart){
    const line=info(id);
    if(previous.has(id)||q>room(line)){
      held.add(id);
      if(previous.has(id)||line.cap>0||[...line.needs.values()].some(n=>n.max>0&&n.n>n.max))limited.add(id);
      continue;
    }
    accepted.set(id,line);
    for(const n of line.needs.values())reserved.set(n.code,(reserved.get(n.code)||0)+n.n*q);
  }
  const check=id=>{
    if(held.has(id))return {full:true,max:0};
    const own=accepted.has(id)?cart.get(id):0;
    const max=room(accepted.get(id)||info(id),own);
    const tooMany=!own&&accepted.size>=100;
    return {full:tooMany||own>=max,max,tooMany};
  };
  const left=c=>c.limit==null||c.limit>=9?Infinity:Math.max(0,c.limit-(reserved.get(c.code)||0));
  const conflict=parts=>parts?.findIndex((c,i)=>parts.slice(0,i+1).filter(x=>x.code===c.code).length>left(c))??-1;
  const canPick=(parts,slot,color)=>parts.filter((c,i)=>i!==slot&&c.code===color.code).length<left(color);
  return {check,held,limited,left,conflict,canPick};
}

function previewQuantityEdits(){
  return [
    ['const storageKey="m13-drop-bag-v3";',`
      let pausedLines=new Set();
      function planBag(){
        const read=id=>{
          const [slug,code]=id.split("~"),p=byId.get(slug);
          const units=p===single&&p?(selectedUnits(p,code)||[choice(p,code)].filter(Boolean)):[];
          return {cap:lineLimit(p,code),units};
        };
        return (${previewBagLimits})(cart,read,pausedLines);
      }
      function limitLink(){
        return tr("Limit reached · View bag","Límite alcanzado · Ver bolsa");
      }
      function labelFullChoices(plan){
        for(const b of document.querySelectorAll(".tile button[data-add]")){
          const capped=plan.check(b.dataset.add).full;
          if(capped===b.hasAttribute("data-bag-limit"))continue;
          b.toggleAttribute("data-bag-limit",capped);
          const text=b.querySelector("span")||b;
          const name=capped?limitLink():tr("+ Add to bag","+ Agregar a la bolsa");
          const prior=text.textContent;
          text.textContent=name;
          if(b.ariaLabel&&b.ariaLabel.startsWith(prior))b.ariaLabel=name+b.ariaLabel.slice(prior.length);
        }
      }
      const storageKey="m13-drop-bag-v3";`],
    ['if(key(p,size)===k)cart.set(k,Math.min(q+(cart.get(k)||0),lineLimit(p,size)||9));',
     `if(key(p,size)===k){
            cart.set(k,Math.min(q+(cart.get(k)||0),9));
            if(Array.isArray(state.limited)&&state.limited.includes(k))pausedLines.add(k);
          }`],
    ['let total=0,count=0;',`let total=0,count=0;
      const plan=planBag();pausedLines=plan.limited;
      labelFullChoices(plan);`],
    ['if(!lineLimit(byId.get(slug),size))continue;','if(plan.held.has(id))continue;'],
    ['JSON.stringify({lines:[...cart],clock,identity})','JSON.stringify({lines:[...cart],clock,identity,limited:[...pausedLines]})'],
    ['const lines=[],held=[];','const lines=[],held=[],plan=planBag();'],
    ['if(!lineLimit(p,size)){held.push([id,q]);continue}', 'if(plan.held.has(id)){held.push([id,q]);continue}'],
    ['function bagRow([id,q],held=false){','function bagRow([id,q],held=false,plan=planBag()){'],
    ['p=byId.get(slug),limit=lineLimit(p,size);','p=byId.get(slug),limit=plan.check(id).max;'],
    ['tr("Limit of "+limit+" per order","Máximo "+limit+" por pedido","Limite de "+limit+" por pedido")',
     '(limit<lineLimit(p,size)?tr("Up to "+limit+" with this mix","Máximo "+limit+" con esta selección","Até "+limit+" com esta combinação"):tr("Limit of "+limit+" per order","Máximo "+limit+" por pedido","Limite de "+limit+" por pedido"))'],
    ['+(held?unavailableLabel(p):money(q*quoteItem(p,size).finalPrice))',
     '+(held&&plan.limited.has(id)?tr("On hold ×","En espera ×")+q:held?unavailableLabel(p):money(q*quoteItem(p,size).finalPrice))'],
    ['if(!bill?.held?.length)return "";',`if(!bill?.held?.length)return "";
      if(bill.plan.limited.size){
        const byStock=bill.held.filter(([id])=>bill.plan.limited.has(id));
        const rest=bill.held.filter(([id])=>!bill.plan.limited.has(id));
        return '<section class="held-items" role="status"><strong>'+tr("Quantity on hold","Cantidad en espera")+'</strong><p>'+
          tr("These quantities exceeded the limit. They’re excluded from checkout. Remove them and select a new quantity or mix.",
             "Estas cantidades superaron el límite y no se incluyen en el pago. Quítalas y elige otra cantidad o combinación.")+
          '</p>'+byStock.map(line=>bagRow(line,true,bill.plan)).join("")+'</section>'+
          (rest.length?heldNotice({held:rest,plan:{limited:new Set()}}):"");
      }`],
    ['lines.map(line=>bagRow(line)).join("")+heldNotice(bill)','lines.map(line=>bagRow(line,false,bill.plan,bill.lineTotals)).join("")+heldNotice(bill)'],
    ['destination+lines.map(line=>bagRow(line)).join("")+held+pay','destination+lines.map(line=>bagRow(line,false,bill?.plan,bill?.lineTotals)).join("")+held+pay'],
    ['const actionBtn=!lineLimit(p)?',`const inventory=planBag(),room=inventory.check(key(p)),problem=inventory.conflict(custom);
      const actionBtn=problem>=0?'<button class="cta" data-slot="'+problem+'" data-fix-mix>'+tr("Change figure ","Cambia la figura ")+(problem+1)+'</button>':
        room.full&&lineLimit(p)?'<button class="cta" data-open-bag>'+limitLink()+'</button>':!lineLimit(p)?`],
    ['if("openBag" in a){setStage("cart");shopEvent("shop_cart");review();return}',
     `if("openBag" in a){
        const fromDetail=dialog.open&&el.closest(".product");
        setStage("cart");shopEvent("shop_cart");review();
        if(fromDetail)$("#close")?.focus({preventScroll:true});
        return;
      }`],
    ['const [slug,code]=id.split("~"),limit=lineLimit(byId.get(slug),code);',
     `const [slug,code]=id.split("~"),step=planBag().check(id),limit=step.max;
      if(a.add&&(step.full||q>limit)){
        setStage("cart");review();
        $("#status").textContent=tr("Limit reached. Quantity unchanged.","Límite alcanzado. La cantidad no cambió.");
        return;
      }`],
    ['p.choices.some(v=>v.code==="rig")','p.choices.some(v=>v.code==="rig"&&v.limit!==0)'],
    ['const colors=palette.map(v=>',`const inventory=planBag(),problem=inventory.conflict(custom);
      const extra=problem<0?null:inventory.left(custom[problem]);
      const issue=problem>=0?'<p class="mix-issue" role="status">'+custom[problem].label[l]+' · '+
        (extra===0?tr("None left to add.","No quedan más para agregar."):
          tr("You can add up to "+extra+".","Puedes agregar hasta "+extra+".","Você pode adicionar até "+extra+"."))+
        ' '+tr("Change the color of figure ","Cambia el color de la figura ")+(problem+1)+'.</p>':"";
      const colors=palette.map(v=>`],
    ['+v.code+\'" title="\'+v.label[l]',`+v.code+'" '+(inventory.canPick(custom,slot,v)?"":"disabled ")+'title="'+v.label[l]`],
    ['+slots+\'</div><div class="choose-now"',`+slots+'</div>'+issue+'<div class="choose-now"`],
    ['tr("Tap a figure, then a color. Repeats are OK.","Toca una figura y luego un color. Puedes repetir.")',
     'tr("Tap a figure, then a color. You can repeat available colors.","Toca una figura y elige un color. Puedes repetir los colores disponibles.")'],
    ['panel.querySelector(target)?.focus({preventScroll:true});',
     `panel.querySelector(target)?.focus({preventScroll:true});
      if("fixMix" in a)panel.querySelector(".choose-now")?.scrollIntoView({block:"center",behavior:"instant"});`]
  ];
}

// The heart remembers the exact sellable choice in this browser. Keep the
// catalog's family id separate for optional, per-product community counts.
// This building kit uses normal variant pricing and fulfillment, even when
// discovered from the character search. Related queries are not extra SKUs.
export function matchBuildingKit(query){
  let q=String(query??"").normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
  if(!q||q.length>64)return "";
  const series=/^(?:poppy|popy|pop)playtime/.test(q);
  q=q.replace(/^(?:poppy|popy|pop)playtime(?=.{2})/,"")
     .replace(/^(?:figura(?:del|de)?|muneco(?:de)?|boneco(?:de)?|juguete(?:de)?|brinquedo(?:de)?)(?=.{3})/,"")
     .replace(/^(?:the|el|o)(?=proto|exper)/,"")
     .replace(/(.{3,})(?:figure|figura|muneco|boneco|buildingkit|buildingblocks|toy|juguete|brinquedo)$/,"$1");
  const prefix=names=>q.length>=3&&names.some(name=>name.startsWith(q));
  if(prefix(["prototype","prototipo","testsubject","sujetodeprueba","cobaia","sujeitodeteste"])||
    /^(?:(?:experiment|experimento|exp)?1006|prototype1006|prototipo1006|1006prototype|1006prototipo|kitdeconstruccion|kitdemontagem|buildingkit|buildingblocks)$/.test(q))return "exact";
  if(prefix(["poppyplaytime","playtime","catnap","huggywuggy","kissymissy","dogday"]))return "series";
  return series||/^(?:playtime|poppy|catnapp?|dogday|huggywuggy|huggy|huggiewuggie|huggywugy|kissymissy|kissy|mommylonglegs|daddylonglegs|babylonglegs|smilingcritters|nightmarecritters|boxyboo|pjpugapillar|missdelight|yarnaby|doey|doeythedoughman|drsawyer|harleysawyer|bobbybearhug|craftycorn|bubbabubbaphant|hoppyhopscotch|kickinchicken|pickypiggy|bunzobunny|bunzo|ollie|theodoregrambell|pianosaurus|lilylovebraids|playtimeco|projectplaytime|poppydoll)$/.test(q)?"series":"";
}
export function matchArrival(query,items){
  const fold=value=>String(value??"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g,"");
  // Recognize search-only names before ASCII folding. The card and product
  // detail continue to use their localized store titles.
  let q=fold(String(query??"")
    .replace(/\u8718\u86db[\u4fa0\u4fe0]/g,"spiderman")
    .replace(/\u54e5\u65af\u62c9|\u679c\u5b50\u62c9|\u30b4\u30b8\u30e9/g,"godzilla")
    .replace(/(?:\u523a\u732c)?\u7d22\u5c3c\u514b/g,"sonic")
    .replace(/\u90a6[\u5c3c\u59ae]|\u30dc\u30cb\u30fc/g,"bonnie"));
  if(q.length<2||q.length>72)return null;
  q=q.replace(/^(?:figuras?(?:deaccion|deacao)?(?:del|de)?|munecos?(?:de)?|bonecos?(?:do|de)?|brinquedos?(?:do|de)?|juguetes?(?:de)?|actionfigure)(?=.{3})/,"")
    .replace(/(.{3,})(?:actionfigures?|figures?|figuras?|munecos?|bonecos?|juguetes?|brinquedos?|toys?)$/,"$1");
  // Exact names and explicit editions win even when a prefix matches an
  // earlier card. Use the shortest completion so "fna" stays a series match.
  let related=null,prefix=null,remaining=Infinity;
  function suggest(stem,labels,id,kind,code){
    if(stem.length<3||!/^[a-z]+$/.test(stem))return;
    for(const label of labels){
      const n=label.length-stem.length;
      if(n<1||n>=remaining||!label.startsWith(stem))continue;
      prefix=code?{id,kind,code}:{id,kind};
      remaining=n;
    }
  }
  for(const p of items){
    const a=p.arrivalSearch;
    if(!a)continue;
    const titles=Object.values(p.title).map(fold);
    const stems=[...a.aliases,...titles];
    if(a.sizes){
      for(const [code,units] of a.sizes){
        for(const unit of units){
          const name=q.endsWith(unit)?q.slice(0,-unit.length):q.startsWith(unit)?q.slice(unit.length):"";
          if(!name)continue;
          if(stems.includes(name))return {id:p.id,kind:"exact",code};
          suggest(name,stems,p.id,"exact",code);
        }
      }
    }
    if(stems.includes(q)||fold(p.title.en+p.tag.en)===q)return {id:p.id,kind:"exact"};
    if(!related&&a.related.includes(q))related={id:p.id,kind:"series"};
    suggest(q,stems,p.id,"exact");
    suggest(q,a.related,p.id,"series");
  }
  return related||prefix;
}
function kitResult(query,match,tr,arrivals,items,renderChoice){
  const original=match(query);
  const target=original?{id:"new-prototype-1006",kind:original}:arrivals(query,items);
  if(!target)return null;
  const {id,kind}=target;
  // A previous search can detach the original cards. Rebuild the exact
  // selected edition from the catalog, without mutating the bag or choices.
  const markup=renderChoice?.(id,target.code);
  let source;
  if(markup){
    const tile=document.createElement("template");
    tile.innerHTML=markup;
    source=tile.content.firstElementChild;
  }else if(!target.code)source=document.getElementById(id)||document.querySelector("template[data-kit-search]")?.content.getElementById(id);
  if(!source)return null;
  const hit=source.cloneNode(true);
  hit.removeAttribute("id");
  hit.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));
  hit.dataset.kitHit=kind;
  if(kind==="series"){
    const hint=document.createElement("span");
    hint.className="kit-series";
    hint.textContent=tr("From the same series","De la misma serie","Da mesma série");
    hit.querySelector(".picture")?.append(hint);
  }
  return hit;
}
export function savedChoice(value,byId,normalizeId,trio){
  if(typeof value!=="string"||value.length>120||!/^new-[a-z0-9-]+(?:~[a-z0-9.-]+)?$/.test(value))return null;
  const [raw,code=""]=value.split("~"),p=byId.get(normalizeId(raw));
  // The Worker can omit the entire kit or preset format during a stockout.
  // Keep only known format tokens, with no price, photo or route to checkout.
  if(!p){
    const formats=raw==="new-figure-kit"?["red","blue","black","white","gray","duo","rig"]:
      raw==="new-multicolor"?["2","3","6","9","mix","mono","surprise"]:null;
    const picks=raw==="new-figure-kit"&&code.startsWith("pick.")?code.split(".").slice(1):[];
    if(!formats||code&&!formats.includes(code)&&
      !([2,3,6].includes(picks.length)&&picks.every(c=>c!=="rig"&&formats.includes(c))))return null;
    return {id:value,missing:raw};
  }
  const exact=p.choices.some(c=>c.code===code)||!!trio(p,code);
  if(!code&&!p.choices.length)return {p,id:p.id,code:"",choose:false};
  if(!exact){
    // Family-only legacy saves have no color. A removed option is no longer a
    // purchase instruction either. Never transfer its old code into markup.
    if(!p.choices.length)return null;
    return {p,id:p.id,code:"",choose:true};
  }
  return {p,id:p.id+"~"+code,code,choose:false};
}

function previewSavedEdits(){
  return [
    ['const wishKey="m13-drop-saved-v1";','const wishKey="m13-drop-saved-options-v2";let previousSaves=[];'],
    ['const ids=JSON.parse(localStorage.getItem(wishKey)||"[]");',
     'const ids=JSON.parse(localStorage.getItem(wishKey)??localStorage.getItem("m13-drop-saved-v1")??"[]");'],
    ['if(Array.isArray(ids))for(const id of ids)if(typeof id==="string"&&byId.has(normalizeId(id)))saved.add(normalizeId(id));',
     'if(Array.isArray(ids))previousSaves=ids;'],
    ['function persistWish(){try{localStorage.setItem(wishKey,JSON.stringify([...saved]));}catch{}}',
     'function persistWish(){try{localStorage.setItem(wishKey,JSON.stringify([...saved]));return true}catch{return false}}'],
    ['const chosen=p=>{','let drawingSave=null;const chosen=p=>{if(drawingSave?.p===p)return drawingSave.code;'],
    ['const wish=target=>{const p=family(target)?baseAnchor:target;return',`
      const readSaved=value=>(${savedChoice})(value,byId,normalizeId,trio);
      for(const raw of previousSaves){const row=readSaved(raw);if(row)saved.add(row.id)}
      previousSaves=[];
      function renderSaved(row,i){
        const {p,code,id,choose}=row;
        if(row.missing){
          const format=row.missing==="new-figure-kit"?tr("Kit + stand","Kit con soporte"):tr("Pack","Pack");
          return '<article class="missing-format"><span aria-hidden="true">'+icon(heart,true)+'</span><strong>Base 13 · '+format+'</strong>'+
            '<p>'+tr("This option is unavailable. Your selection is still saved on this device.","Esta opción no está disponible. Tu selección sigue guardada en este dispositivo.")+'</p>'+
            '<button type="button" class="continue" aria-pressed="true" data-wish="missing" data-saved-key="'+id+'">'+tr("Remove from Saved","Quitar de Guardados")+'</button></article>';
        }
        const buyable=!choose&&lineLimit(p,code)>0;
        const label=choose?tr("Choose an option","Elige una opción"):
          chosenText(p,code)||tr(p.spec?.[0],p.spec?.[1])||p.tag[l];
        const open='data-detail="'+p.id+'" data-open-choice="'+id+'"';
        const examples=choose?p.choices.filter(v=>v.photo&&lineLimit(p,v.code)>0).slice(0,3):[];
        const picture=choose?(examples.length>1?'<span class="saved-range">'+examples.map(v=>photoTag(v.photo,"",i<4)).join("")+'</span>':photoTag(examples[0]?.photo||p.photo,"",i<4)):image(p,i<4,code);
        let offer="";
        // Reuse the exact existing price presentation for this saved option.
        // Never replace the current shopper selection or an open dialog.
        if(buyable){
          drawingSave=row;
          try{offer=offerBox(p);}finally{drawingSave=null}
        }
        const call=buyable?'<button class="cta wide" data-add="'+id+'"><span>'+tr("+ Add to bag","+ Agregar a la bolsa")+'</span></button>':
          '<button class="cta wide" '+open+'>'+(choose?label:tr("See details","Ver detalles"))+' <span aria-hidden="true">↗</span></button>';
        return '<article data-saved-item="'+p.id+'" data-saved-choice="'+id+'"><button class="card" '+open+'><span class="picture">'+picture+'</span>'+
          '<span class="desc"><small>'+p.tag[l]+'</small><strong>'+p.title[l]+'</strong><span>'+label+'</span></span></button>'+wish(p,id)+
          '<div class="tile">'+(buyable||choose?offer:'<p class="held-choice">'+unavailableLabel(p)+'</p>')+call+'</div></article>';
      }
      const wish=(target,id=key(target))=>{
        const p=family(target)?baseAnchor:target;
        const row=readSaved(id),active=saved.has(id);
        const description=row&&!row.choose&&row.code?chosenText(row.p,row.code):"";
        const name=(active?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+target.title[l]+(description?" · "+description:"");
        return`],
    [`data-wish="'+p.id+'" aria-pressed="'+saved.has(p.id)+'" aria-label="'+(saved.has(p.id)?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+p.title[l]+'">'+icon(heart,saved.has(p.id))`,
     `data-wish="'+p.id+'" data-saved-key="'+id+'" aria-pressed="'+active+'" aria-label="'+name.replaceAll('"',"&quot;")+'">'+icon(heart,active)`],
    ['const subset=items.filter(p=>{',`const orderable=row=>!!row.p&&!row.choose&&lineLimit(row.p,row.code)>0;
      const subset=filter==="saved"?Array.from(saved,readSaved).filter(Boolean).sort((a,b)=>Number(orderable(b))-Number(orderable(a))):items.filter(p=>{`],
    ['if(filter==="saved")return saved.has(p.id);',''],
    ['const renderTile=(p,i)=>{','const renderTile=(p,i)=>{if(filter==="saved")return renderSaved(p,i);'],
    ['if(a.detail){opener=a.detail;detail(byId.get(a.detail))}',`if(a.openChoice){
        const row=readSaved(a.openChoice);
        if(!row?.p||!saved.has(row.id))return;
        const {p,code,choose}=row;
        if(recoverOption(p,choose?"choose":code))return;
        if(choose)return;
        if(code)sizes.set(p.id,code);
        detail(p);return;
      }
      if(a.detail){opener=a.detail;detail(byId.get(a.detail))}`],
    ['const yes=saved.has(a.wish);',`const row=readSaved(a.savedKey);
      if(!row)return;
      const yes=saved.has(row.id);`],
    ['if(yes)saved.delete(a.wish);else saved.add(a.wish);persistWish();',
     'if(yes)saved.delete(row.id);else if(row.p){if(row.code){saved.delete(row.p.id);saved.delete(a.wish);}saved.add(row.id);}const stored=persistWish();'],
    ['$("#status").textContent=yes?tr("Removed","Eliminado"):tr("Saved","Guardado");',
     '$("#status").textContent=!stored?tr("Changed in this tab only","Cambio solo en esta pestaña"):yes?tr("Removed","Eliminado"):tr("Saved","Guardado");'],
    [`(selected?panel:document).querySelector('[data-wish="'+a.wish+'"]')?.focus({preventScroll:true});`,
     `(selected?panel:document).querySelector('[data-saved-key="'+row.id+'"]')?.focus({preventScroll:true});`]
  ];
}

// Work with trusted source in the same way as routedController. Only replace
// complete, unique anchors. Never feed query strings or shopper data to this.
// Missing anchors keep the legacy implementation and fail the release tests.
function adaptCatalog(start) {
  const parts=[
    ...previewQuantityEdits(),
    ...previewSavedEdits(),
    // A deep product link opens over the shop footer. Keep the attribution
    // and the license accessible inside that dialog for every Base 13 format.
    ["offerBox(p)+details(p)+",`offerBox(p)+details(p)+(family(p)?
      '<p class="model-credit"><a href="https://www.lucky13toys.com/13-series" target="_blank" rel="noopener noreferrer">'+
      tr("Dummy 13 by soozafone","Dummy 13 de soozafone")+'</a> · '+
      '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a><br>'+
      tr("MISIÓN13 adapted the pose, colors and animation.","MISIÓN13 adaptó la pose, los colores y la animación.")+'</p>':"")+`],
    ["function resetLink(hash=\"\",open=false){",
     `function recoverOption(p,code){
        if(!code||code!=="choose"&&ext?.isDebug?.()||trio(p,code)||code==="pick"&&p===single&&palette.length)return false;
        const related=p===built?single:p===single?built:null;
        const format=p===built?tr("Assembled","Armada"):p===single?tr("Kit + stand","Kit con soporte"):p===packs?"Packs":"";
        const formats=code==="choose"&&family(p)?[
          [built,tr("Assembled","Armada")],[single,tr("Kit + stand","Kit con soporte")],[packs,"Packs"]
        ].filter(([item])=>item&&(p===item||item.choices.some(c=>lineLimit(item,c.code)>0))):[];
        const data=(${optionRecovery})({p,code,related,format,formats,lang:l,market:m,limit:lineLimit,photo:photoTag,tr});
        if(!data)return false;
        selected=null;
        resetLink(data.route,true);
        show(data.html);
        panel.querySelector(".choose-panel [role=status]")?.focus({preventScroll:true});
        return true;
      }
      function resetLink(hash="",open=false){`],
    ["if(size&&(choice(p,size)||trio(p,size)))sizes.set(id,size);",
     "if(recoverOption(p,size))return;if(size&&(choice(p,size)||trio(p,size)))sizes.set(id,size);"],
    ["if(a.format&&family(selected)){",
     `if(a.selectFormat&&el.closest(".choose-panel")){
        const target=byId.get(a.selectFormat);
        if(family(target))recoverOption(target,"choose");
        return;
      }
      if(a.availableFor&&a.size&&el.closest(".choose-panel")){
        const item=byId.get(a.availableFor);
        if(!item||!choice(item,a.size)||!lineLimit(item,a.size))return;
        sizes.set(item.id,a.size);list();detail(item);
        $("#close")?.focus({preventScroll:true});return;
      }
      if(a.format&&family(selected)){`],
    ["if(selected!==packs&&target!==packs&&choice(target,code)?.limit)sizes.set(target.id,code);",
     `if(selected!==packs&&target!==packs&&choice(selected,code)&&recoverOption(target,code))return;
      if(selected!==packs&&target!==packs&&choice(target,code)?.limit)sizes.set(target.id,code);`],
    ['!panel.querySelector("[data-identity],.shop-panel,.dbg-modal,.member-panel")',
     '!panel.querySelector("[data-identity],.shop-panel,.dbg-modal,.member-panel,.choose-panel")'],
    ["refreshDetail:()=>selected&&detail(selected,false)",
     'refreshDetail:()=>dialog.open&&panel.querySelector(".checkout")?review():selected&&detail(selected,false)'],
    ["tr(\"Launch −15% + New Year −10% · Ends in \",\"Lanzamiento −15% + Año Nuevo −10% · Termina en \")+'<time data-end=\"'+live[0].endUtc+'\">'+timer(live[0].endUtc)+'</time>'",`(${offerHeadline})(live,l,timer)`],
    ["function renderSideCart(){",
     `function checkoutGuide(){
        const country=region(m)+" ("+m+")";
        const estimate=tr(country+" · Check the delivery country in Shopify or Shop Pay. Your address sets currency, shipping and taxes.",
          country+" · Revisa el país de entrega en Shopify o Shop Pay. Tu dirección determina la moneda, el envío y los impuestos.",country+" · Confira o país de entrega na Shopify ou no Shop Pay. Seu endereço define a moeda, o frete e os impostos.");
        return estimate+(setup.shopifyPromoSynced&&pricingIdentity()==="qualifying"&&(pricingEvents().length||repeatMember)?
          tr(" Sign in to your eligible Shopify account to confirm the 5% discount."," Inicia sesión en tu cuenta elegible de Shopify para confirmar el 5 % de descuento."):"");
      }
      function renderSideCart(){`],
    ["tr(\"Final currency, shipping, taxes and membership confirmed at checkout\",\"Moneda, envío, impuestos y membresía confirmados al pagar\")","checkoutGuide()"],
    ["tr(\"Final currency, shipping and taxes are confirmed by your shipping address at Shopify checkout.\",\"La moneda final, el envío y los impuestos se confirman según tu dirección de envío en Shopify.\")","checkoutGuide()"],
    ["panel.innerHTML=html;","panel.innerHTML=html;ext?.syncPanelHeading?.();ext?.syncBagGift?.();"],
    ['canonical&&filter==="figures"&&baseActive===packs?',
     'canonical&&(filter==="figures"||filter==="all")&&baseActive===packs?'],
    // Read the same option that supplied the photo, even when unavailable
    // items lack a buy button. The hook never affects price or eligibility.
    ["quoteItem,promoRegular:(t)=>",`kitResult:q=>(${kitResult})(q,${matchBuildingKit},tr,${matchArrival},byId.values(),(id,code)=>{const p=byId.get(id);return p?.legendEdition?renderEdition(p,0,code):""}),displayedKey:id=>byId.has(id)?key(byId.get(id)):null,quoteItem,promoRegular:(t)=>`],
    ['history.pushState({dropPanel:true},"",where)',
     'history.pushState({dropPanel:true,...ext?.packOrigin?.()},"",where)'],
    ["if(restoreY!==null){",
     "if(restoreY===null)restoreY=ext?.priorPackY?.()??null;if(restoreY!==null){"],
    ["requestAnimationFrame(()=>window.scrollTo(0,y));",
     'requestAnimationFrame(()=>{if(!ext?.returnToPack?.(y))window.scrollTo({top:y,behavior:"instant"})});'],
    ["return {held,totals,targetSub,shippingBasis,payload:",
     `const note=repeatMember&&lines.length
        &&["signed_out","qualifying"].includes(pricingIdentity())
        ?(${memberDeliveryNote})(subtotal,regularSub,emailOff,Math.round(fee*scale),Math.round(threshold*scale),
          promoData.emailSignupPct,tr):"";
      return {plan,held,totals:totals+note,targetSub,shippingBasis,payload:`],
    ["const reg=guestCampaignRegular(target,precision[m]);",
     `const reg=choice(p,size)?.regularPrices?.[markets.indexOf(m)]??p.regularPrices?.[markets.indexOf(m)]??(setup.shopifyPromoSynced&&p===single? (${componentRegular})(selectedUnits(p,size),markets.indexOf(m),precision[m],guestCampaignRegular):null)??guestCampaignRegular(target,precision[m]);`],
    ['const caption=p.diagram?',
     'const caption=p===packs&&activeImage===0&&["2","3"].includes(option.code)?tr("1 of "+option.count+" shown","1 de "+option.count+" en foto","1 de "+option.count+" na foto"):p.diagram?'],
    ["if(a.detail){opener=a.detail;detail(byId.get(a.detail))}",
     `if(a.packOption&&packs&&choice(packs,a.packOption)&&lineLimit(packs,a.packOption)){
        sizes.set(packs.id,a.packOption);opener=null;detail(packs);return;
      }
      if(a.detail){opener=a.detail;detail(byId.get(a.detail))}`],
    ['render();locationChanged();window.addEventListener("hashchange",locationChanged);',
     `(${watchLocalSaves})({wishKey,saved,normalizeId,byId,list,panel,dialog,wish,readSaved});
      render();locationChanged();window.addEventListener("hashchange",locationChanged);`]
  ];
  let text=String(start);
  for(const [anchor,replacement] of parts){
    if(text.split(anchor).length!==2)return String(start);
    text=text.replace(anchor,()=>replacement);
  }
  return text;
}

// Rebrand only the browser's presentation copy. Keep the original identifiers,
// catalog snapshots, stock checks, stored bag lines and Shopify routing intact.
export function previewLabels(setup){
  const rename=label=>typeof label==="string"?label.replaceAll("Base 13","Dummy 13"):label;
  for(const p of [...setup.catalog,...(setup.baseFormats||[])]){
    if(p.id==="new-multicolor"){
      const nine=p.choices.find(v=>v.code==="9");
      if(nine){
        nine.label={en:"Full Team 9",es:"Equipo completo 9"};
        nine.description={en:"Nine figures.",es:"Nueve figuras."};
        p.title=nine.label;p.subtitle=nine.description;
      }
    }
    for(const field of [p.title,p.subtitle,p.tag,p.spec]){
      if(field)for(const key of Object.keys(field))field[key]=rename(field[key]);
    }
    // The edition is our product name. Preserve the designer's model credit,
    // component identifiers, separate kits and all existing bag links.
    if(["new-squad-base","new-assembled","new-figure-kit"].includes(p.id)){
      for(const key of Object.keys(p.title||{}))if(p.title[key]==="Dummy 13")p.title[key]="Dummy 13 3.0";
    }
  }
  for(const list of Object.values(setup.brand?.faq||{})){
    if(Array.isArray(list))for(const entry of list){
      entry.q=rename(entry.q);entry.a=rename(entry.a);
    }
  }
}

function previewCatalog(start){
  const marker='$("#bag").ariaLabel=tr("Your bag","Tu bolsa")+" ("+count+")";';
  // Always offer Accessories in the preview, including markets in which
  // only the new stand can be viewed. The purchase filter remains intact.
  return adaptSelection(adaptCatalog(start).replace('const hasGear=canonical?buyablePool.some(p=>p.type==="gear"):true;', 'const hasGear=true;').replace(marker,()=>marker+`
    if($("#bag").title)$("#bag").title=$("#bag").ariaLabel;`))
    .replaceAll("Base 13","Dummy 13")
    .replace("const items=canonical?",()=>`if(canonical)(${previewLabels})(setup);
  const items=canonical?`)
    // Retire the duplicate from browsing and old product links, leaving any
    // pre-existing cart entry attached to its own product, never to Unidad 9.
    .replace("const subset=filter===", 'const retired=p=>p?.id==="new-mech-stand"&&!ext?.isDebug?.();const subset=filter===')
    .replace("Array.from(saved,readSaved).filter(Boolean).sort", "Array.from(saved,readSaved).filter(r=>r&&!retired(r.p)).sort")
    .replace('if(p.group==="drafts"||p.conceptOnly||p.separateTab)', 'if(retired(p)||p.group==="drafts"||p.conceptOnly||p.separateTab)')
    .replace('const id=normalizeId(legacy),p=byId.get(id);','const id=normalizeId(legacy),p=id==="new-mech-stand"&&!ext?.isDebug?.()?null:byId.get(id);');
}

// Use the same scroll, card and checkout controls in both released shelves and preview.
function previewShelves(classic,cards){
  const mount="presentFirst(cards,browsing);";
  return selectionShelves(String(shopPages)
    .replace("const extra=extend?.({tr,",()=>`const planner=(${figurePlanner})(api,escape,(${arrivalCollection}),(${colorPlan}),(${compareFigures}),(${setAmount}),(${storefrontAdapter})());
    const extra=extend?.({planner,tr,`)
    .replace("mountHeader,mountPackLadder:null","mountHeader,planner,mountPlanner:planner.mount,shopLink:bill=>bill.combo?planner.checkout(bill):core.shopLink(bill),mountPackLadder:null")
    .replace("const options=packs.choices.filter(v=>v.count&&v.photo", 'const options=packs.choices.filter(v=>(core.isDebug()||v.code==="9")&&v.count&&v.photo')
    .replace(/const result=\[\];\s*for\(const v of options\)\{/, "const result=core.isDebug()?[]:planner.cards();for(const v of options){")
    .replace("The DIY kit needs assembly and includes a stand and extra hands. Check the selected format and contents before adding it to your bag.",
      "Both kits require assembly. Kit + stand includes a stand and extra hands. For the Single kit, the stand is sold separately.")
    .replace("El kit para armar incluye soporte y manos adicionales. Revisa la presentación y el contenido antes de agregarla a tu bolsa.",
      "Los dos kits requieren armado. El Kit con soporte incluye el soporte y manos adicionales. En el Kit individual, el soporte se vende por separado.")
    .replace("name=groupLabel(id);",'name=id==="arrivals"?extra.names().arrivals:groupLabel(id);')
    .replace("grouped[key].push(card);",`// On Home the arrivals shelf already lists Clone 8. Preserve other views.
      if(browsing&&card.id==="new-clone-8"&&grid.querySelector('[data-catalog-kit="clone"]')){
        card.remove();
        continue;
      }
      grouped[key].push(card);`)
    .replace(mount,()=>mount+`
    if(!core.isDebug()){
      extra.merchandise(currentFilter,browsing,grid,fillShelf);
      extra.refreshArrivalPrices();
      catalogUpdates.takeRecords();
    }`),classic,cards);
}

// A second tap on the header can land on the newly opened modal's backdrop.
// Keep only the opening time. Close, Back and taps elsewhere stay immediate.
export function guardBagPress(button,dialog){
  if(!button||!dialog)return;
  let opened=-Infinity;
  button.addEventListener("click",e=>{opened=e.detail>0?e.timeStamp:-Infinity},true);
  dialog.addEventListener("close",()=>{if(!dialog.open)opened=-Infinity});
  dialog.addEventListener("click",e=>{
    const elapsed=e.timeStamp-opened;
    if(e.target!==dialog||!dialog.open||!e.detail||elapsed<0||elapsed>320||location.hash!=="#bag")return;
    const r=button.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)e.stopPropagation();
  });
}

export function withShopPages(overlay,features={},publicPages=false,request=null,shelves=false,gifts=false) {
  if (!overlay?.setup?.canonical || !!overlay.setup.publicStore!==publicPages) return overlay;
  // Serialize only trusted functions selected on the server. An empty public
  // feature set cannot be extended by visiting an unfinished page directly.
  const shared=`contactEditor:(${contactEditor}),clipLesson:(${clipLesson})`;
  const addons=publicPages?shared:`${shared},communityPicks:${features.picks?`(${communityPicks})`:"null"},clipIntake:${features.clips?`(${clipIntake})`:"null"},cardGallery:(${cardGallery}),redemption:${features.cards||features.credit?`(${redemption})`:"null"}`;
  const selected=!publicPages||shelves;
  const published=publicPages&&shelves&&gifts;
  const development=published?`opts=>(${publicCollection})(opts,(${wheelDeck}))`:publicPages?"null":`(${developmentSections})`;
  const extensions=!selected?"null":`opts=>(${studioSections})({...opts,collection:opts.planner.collection,quoteArrival:(slug,key)=>(${arrivalQuote})(api,slug,key),arrivalTimer:iso=>(${saleTime})(iso,Date.now())},${development})`;
  const mode=publicPages||overlay.setup.owner?null:designRequest(request);
  const gallery=publicPages?null:galleryRequest(request);
  const classic=!!gallery||!!mode&&mode.arm!=="B";
  const cards=selected&&!gallery&&!mode?.trial;
  const effects=classic?"()=>null":`opts=>(${motion})({...opts,opening:(${firstLook}),illustrate:(${armorStudy})})`;
  const client = `api=>{const base=(${routedController(overlay.client)})((${memberView})(api));(${guardBagPress})(api.$("#bag"),api.dialog);return (${selected?previewShelves(classic,cards):shopPages})(api,base,${effects},tools=>(${publicPages?storeTools:customerTools})({...tools,${addons}}),${extensions});}`;
  const brand = {...overlay.setup.brand, socials:profiles};
  const setup={...overlay.setup,heroImage:"/assets/squad-red.jpg",brand};
  if(publicPages)delete setup.services;
  else if(Object.keys(features).length)setup.services=features;
  const sceneStyle=classic?motionStyle.split("\n").filter(s=>!s.includes("#opening-")&&!s.includes("data:image/")).join("\n"):motionStyle;
  const styles=overlay.styles+sceneStyle+pageStyle+`
  .shop-language{max-width:100%;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:9px;min-height:44px;padding:6px 10px}
  .shop-language option{color:CanvasText;background:Canvas}
  #grid .picture:has(.sentinel-view),#panel .picture:has(.sentinel-view),.thumb:has(.sentinel-view){background:#242427!important}
  #grid [data-preview-legend] .picture img{width:100%;height:100%;object-fit:contain!important}
  #panel .figure-sizes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  #panel .figure-sizes button{display:grid;justify-items:start;gap:5px;min-width:0;min-height:60px;padding:10px 12px;text-align:left;border-radius:12px;white-space:normal;font-size:13px}
  #panel .figure-sizes button b{font-size:16px;font-variant-numeric:tabular-nums}
  #panel .figure-notice{font:500 12px/1.45 system-ui;color:var(--muted);margin:12px 0;overflow-wrap:anywhere}
  #panel .figure-notice a{color:inherit;text-decoration:underline}
  :is(#new-prototype-1006,[data-preview-figure],[data-kit-hit]) .picture{position:relative;background:#0c0e13}
  :is(#new-prototype-1006,[data-preview-figure],[data-kit-hit]) .picture img{object-fit:contain}
  [data-kit-hit] .kit-series{position:absolute;bottom:6px;left:6px;right:6px;z-index:2;padding:4px 7px;border-radius:6px;background:#171920ed;color:#fff;font-size:11px;font-weight:680;line-height:1.22;text-align:left}
  dialog.shop-policy{box-sizing:border-box;width:min(96%,620px);max-height:88dvh;overflow:auto;overscroll-behavior:contain;line-height:1.55;overflow-wrap:anywhere;padding:0;background:var(--surface);color:var(--ink)}
  .shop-policy .policy-heading{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;padding:12px 18px;background:var(--surface);border-bottom:1px solid var(--line)}
  .shop-policy .policy-heading button{min-width:44px;min-height:44px;color:inherit;font-size:26px}
  .shop-policy article{padding:10px 20px calc(22px + env(safe-area-inset-bottom));text-align:left;font-size:16px}
  .shop-policy article :is(p,li){margin:12px 0}
  .shop-policy article :is(h2,h3){font-size:18px;margin:20px 0 8px}
  .shop-policy article a{text-decoration:underline;color:inherit}
  #top-nav .shop-language{display:none}
  @media(max-width:1080px){body[data-page] #top-nav .shop-language{display:block;width:100%;flex-shrink:0;font-size:16px}}
  :lang(pt-BR) .account-options label{min-width:0}
  :lang(pt-BR) .account-options select{min-width:0;max-width:100%}
  `+(selected?(publicPages?arrivalStyle:studioStyle)+selectionStyle+(cards&&!classic?cardGridStyle:""):"")+(published?publicGiftStyle:"");
  const view=withShopHelp({...overlay,ptBR,client,publicPages,adaptCatalog:selected?previewCatalog:adaptCatalog,styles,setup});
  const result=gallery?galleryView(view,gallery):mode?layoutComparison(view,mode):view;
  if(published)result.decorateStore=holidayStore;
  if(publicPages&&shelves&&setup.catalog?.some(p=>p.type==="anime"&&p.id.startsWith("new-ref-"))){
    const legends=withLegendPreview({...result,client:result.client.replaceAll("Base 13","Dummy 13")},setAmount);
    if(legends.client.includes("const legendShelf="))return {...legends,finishLegends,...(published?{decorateStore:holidayStore}:{})};
  }
  return !selected?result:{...result,client:result.client.replaceAll("Base 13","Dummy 13")};
}

// Decorate only the customer preview entry point after the regular catalog is
// built. The production renderer and the two comparison views use their own
// unchanged controllers and neither receives the character index.
export function withPreviewCollection(overlay,features,request){
  const base=withShopPages(overlay,features,false,request);
  if(!request?.url||new URL(request.url).origin!=="https://preview.mision13.com"||
     !base?.setup?.canonical||base.setup.publicStore||(base.setup.owner&&!features.singleGift)||
     !base.setup.catalog?.some(p=>p.type==="anime"&&p.id.startsWith("new-ref-"))||
     galleryRequest(request)||designRequest(request))return base;
  // Use the photo catalog and individual Shopify checkout from the current
  // shop. Preserve the preview-only routes, membership and other experiments.
  const setup={...base.setup,catalog:base.setup.catalog.map(p=>Array.isArray(p.choices)&&/^new-ref-0[1-5]$/.test(p.id)?
    {...p,limit:p.id==="new-ref-05"?(p.limit||1):9,choices:p.choices.map(c=>({...c,limit:9}))}:p)};
  const next=withLegendPreview({...base,setup},setAmount);
  if(!next.client.includes("const legendShelf="))throw Error("Missing review shelf");
  return {...next,finishReviewLegends:(html,nonce)=>{
    const shelf=finishLegends(html.replaceAll("\r\n","\n"),nonce,true);
    const review=features.singleGift?installPreviewGift(shelf):shelf;
    return holidayPreview(review,nonce,new URL(request.url),request.cf?.country);
  }};
}

// The incoming kits have their own presentation and no commerce key.
// Borrow only the matching finish's shop quote, including member status,
// campaign expiry, market rounding and currency. Never borrow its buy action.
export function arrivalQuote(api,slug,key){
  const id={base:"new-squad-base",clone:"new-clone-8",filo:"new-filo-oscuro",aracno:"new-spider-mech",unidad:"new-dummy-9",stand:"new-action-stand-13"}[slug];
  const market=api.currency();
  if(!id||!["USD","MXN","EUR","CLP","PEN"].includes(market))return "";
  if(slug==="clone"&&!["white","black","gray"].includes(key))return "";
  const product=api.setup.catalog.find(p=>p.id===id);
  if(!product||(slug==="stand"?key!=="black"||product.choices.length:!product.choices.some(c=>c.code===key)))return "";
  const index=api.markets?.indexOf(market)??-1;
  const prices=product.choices.find(c=>c.code===key)?.prices||product.prices;
  if((api.markets||!["USD","MXN"].includes(market))&&!(index>=0&&Number.isFinite(prices?.[index])&&prices[index]>0))return "";
  const q=api.quoteItem(product,product.choices.length?key:undefined);
  if(!Number.isFinite(q.regular)||q.regular<=0)return "";
  const sale=(q.promoActive||q.emailApplied)&&Number.isFinite(q.finalPrice)&&q.finalPrice>0&&
    q.finalPrice<q.regular&&Number.isFinite(q.totalPct)&&q.totalPct>0&&q.totalPct<=100;
  const rows=sale?(q.rows||[]).map(({ev,pct})=>({name:ev.name[api.lang()],pct,end:ev.endUtc})):[];
  if(sale&&q.emailApplied)rows.push({name:api.tr("Member discount","Descuento de miembro"),pct:q.totalPct-rows.reduce((sum,row)=>sum+row.pct,0)});
  return {price:api.money(sale?q.finalPrice:q.regular),original:sale?api.money(q.regular):"",pct:sale?q.totalPct:0,rows,
    ...(Number.isFinite(q.memberPrice)?{memberPrice:api.money(q.memberPrice)}:{})};
}

// An editorial collection, intentionally separate from purchase IDs, stock,
// checkout and saved items. The bag validates each selection before checkout.
export function arrivalCollection(tr){
  const palette={
    red:tr("Red","Rojo"),blue:tr("Blue","Azul"),green:tr("Green","Verde"),
    white:tr("White","Blanco"),black:tr("Black","Negro"),gray:tr("Gray","Gris"),
    yellow:tr("Yellow","Amarillo"),purple:tr("Purple","Morado"),clear:tr("Clear","Cristal"),
    redblk:tr("Red / Black","Rojo / Negro"),whtred:tr("White / Red","Blanco / Rojo"),whtblu:tr("White / Blue","Blanco / Azul")
  };
  function item(slug,name,summary,pictures,category="figures"){
    const colors=Object.entries(pictures).map(([key,image])=>({key,label:palette[key],image}));
    return {slug,name,summary,category,colors};
  }
  return [
    item("base",tr("Dummy 13 3.0 · Single kit","Dummy 13 3.0 · Kit individual"),tr("We use higher-quality materials and a refined manufacturing process for this edition. Build your figure in your chosen color. Includes weapons and three pairs of hands. Stand sold separately.",
      "En esta edición usamos materiales de mayor calidad y mejoramos el proceso de fabricación. Arma tu figura del color que elijas. Incluye armas y tres pares de manos. El soporte se vende por separado."),{
        red:"/assets/squad-red.jpg",blue:"/assets/squad-blue.jpg",green:"/assets/squad-green.jpg",
        white:"/assets/squad-white.jpg",black:"/assets/real-squad-dark.jpg",yellow:"/assets/squad-yellow.jpg"}),
    item("filo","Filo Oscuro",tr("Build a swordsman in layered armor. Choose a two-tone finish and pose the blade for your next scene.",
      "Arma un espadachín con armadura por capas. Elige una combinación de dos colores y coloca la espada para tu próxima escena."),{
        redblk:"/assets/prod-real-filo-oscuro-hero.jpg",whtred:"/assets/arrival-filo-white-red.jpg",whtblu:"/assets/arrival-filo-white-blue.jpg"}),
    item("aracno","Aracno Spider-Mech",tr("A poseable figure with a spider rig on its back. Spread the legs wide or fold them in for a compact silhouette.",
      "Una figura articulada con un módulo de araña en la espalda. Extiende las patas o recógelas para cambiar la silueta."),{
        black:"/assets/prod-real-spidermech-hero.jpg",red:"/assets/arrival-aracno-red.jpg",blue:"/assets/arrival-aracno-blue.jpg"}),
    item("unidad","Unidad 9",tr("Pose the translucent figure in flight with the included wings, scythe and display stand.",
      "Coloca la figura translúcida en una pose de vuelo con las alas, la guadaña y el soporte incluidos."),{
        purple:"/assets/prod-real-dummy9-hero.jpg",clear:"/assets/prod-real-dummy9-clear-hero.jpg",red:"/assets/arrival-unidad-red.jpg"}),
    item("clone",tr("Clone 8 · Kit","Clone 8 · Kit"),tr("Assemble a tactical figure in white, black or gray. The images show the figure after assembly.",
      "Arma una figura táctica en blanco, negro o gris. Las imágenes muestran la figura armada."),{
        white:"/assets/drop-photo-clone-white.webp",black:"/assets/drop-photo-clone-black.webp",gray:"/assets/drop-photo-clone-gray.webp"}),
    item("stand",tr("Stop-Motion Stand 13","Soporte Stop-Motion 13"),tr("Build a black stand with a jointed arm and waist clip to hold a figure in midair between shots. Figure sold separately.",
      "Arma un soporte negro con brazo articulado y pinza para sujetar una figura en el aire entre tomas. La figura se vende por separado."),{
        black:"/assets/prod-real-stand13-hero.jpg"},"gear")
  ];
}

// This entire module stays out of the public controller, including in the
// footer, direct routes, account and clip challenge links.
function studioSections({planner,tr,content,services,link,escape,lead,external,collection,quoteArrival,arrivalTimer},development){
  const arrivalTitle=()=>tr("New arrivals","Novedades");
  const groupName=key=>key==="gear"?tr("Accessories","Accesorios"):key==="figures"?tr("Figures","Figuras"):tr("All","Todo");
  const choices=new Map(),pendingPhotos=new Map();
  let category="all";
  const arrow='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
  // Fit this route into the existing Catalog menu without widening the bar.
  const nav=document.querySelector("#top-nav"),filters=document.querySelector("#filters");
  function menuLink(){
    const box=nav.querySelector("#catalog-links");
    if(!box||box.querySelector('[data-page-link="arrivals"]'))return;
    const entry=nav.querySelector(':scope > [data-page-link="arrivals"]');
    if(entry)entry.remove();
    box.insertAdjacentHTML("afterbegin",link("arrivals",arrivalTitle()+arrow,"arrival-link"));
    if(document.body.dataset.page==="arrivals")box.firstElementChild.setAttribute("aria-current","page");
  }
  new MutationObserver(menuLink).observe(nav,{childList:true,subtree:true});
  const home=filters.closest("#new");
  const viewer=document.createElement("div");
  viewer.className="page-arrivals kit-viewer";
  viewer.innerHTML='<dialog class="arrival-view" aria-labelledby="kit-title"></dialog>';
  home.append(viewer);
  const homeDialog=viewer.firstElementChild;
  homeDialog.addEventListener("close",()=>{if(!homeDialog.open)homeDialog.replaceChildren()});
  document.addEventListener("click",e=>{
    if(e.target.closest?.('[data-page-link="arrivals"]'))chooseGroup("all");
  },true);
  document.addEventListener("m13:page",()=>{
    if(homeDialog.open)homeDialog.close();
    for(const job of pendingPhotos.values())job.cancel();
    // A selection made on the dedicated collection should also be current
    // when the shopper returns to a previously mounted shelf.
    for(const p of collection(tr)){
      const card=home.querySelector(`[data-catalog-kit="${p.slug}"]`);
      if(!card)continue;
      const c=selection(p);
      if(card.querySelector("[data-finish][aria-pressed=true]")?.dataset.finish!==c.key||
        card.querySelector("[data-waiting]"))card.innerHTML=tile(p);
    }
  });
  const kitType=p=>p.category==="gear"?tr("Accessory","Accesorio"):tr("Figure kit","Kit para armar");
  const availableLater=()=>tr("Just arrived","Recién llegado");
  const selection=p=>p.colors.find(c=>c.key===choices.get(p.slug))||p.colors[0];
  function priceText(p,chosen,detail=false){
    const q=quoteArrival(p.slug,chosen.key);
    if(!q)return "";
    const amount='<strong class="arrival-amount">'+escape(q.price)+'</strong>';
    const member=q.memberPrice?'<span class="member-hint">'+tr("Member","Miembro","Membro")+' <b>'+escape(q.memberPrice)+'</b></span>':"";
    if(!q.pct)return amount+member;
    const pair=amount+'<span class="price-reference"><s>'+escape(q.original)+'</s></span>'+
      '<span class="ct-pct is-total arrival-off">−'+q.pct+'%</span>'+member;
    if(!detail)return pair;
    const ends=q.rows.map(row=>Date.parse(row.end)).filter(Number.isFinite);
    const iso=ends.length?new Date(Math.min(...ends)).toISOString():"";
    const clock=iso?'<span class="arrival-expiry">'+(new Set(ends).size>1?
      tr("Next offer ends in","La próxima oferta termina en"):tr("Sale ends in","La oferta termina en"))+
      '<time role="timer" aria-live="off" data-end="'+iso+'">'+arrivalTimer(iso)+'</time></span>':"";
    return pair+clock+q.rows.map(row=>'<span class="arrival-saving">'+escape(row.name)+'<b>−'+row.pct+'%</b></span>').join("");
  }
  function finishes(p,detail=false){
    const chosen=selection(p);
    return `<div class="arrival-finish" role="group" aria-label="${escape(p.name)} · Color">${p.colors.map(c=>
      `<button type="button" data-finish="${c.key}" aria-label="${c.label}" title="${c.label}" aria-pressed="${chosen===c}"><i></i></button>`).join("")}</div>
      <div class="arrival-color" aria-live="polite"><b>${chosen.label}</b><span data-arrival-price>${priceText(p,chosen,detail)}</span></div>`;
  }
  const picture=(p,c=selection(p))=>`<picture class="arrival-image"><img src="${c.image}" loading="lazy" decoding="async" width="600" height="600" alt="${escape(p.name)} · ${c.label}"></picture>`;
  const addLabel=(p,c)=>tr("Add to bag","Agregar a la bolsa")+" · "+p.name+" · "+c.label;
  function tile(p){
    const color=selection(p);
    return `<article class="arrival-tile" data-arrival="${p.slug}">
      <button type="button" data-enlarge aria-haspopup="dialog" aria-label="${tr("Details","Detalles")} · ${escape(p.name)}">${picture(p)}<span>${availableLater()}</span></button>
      <div class="arrival-info"><small>${kitType(p)}</small><h2>${p.name}</h2>${finishes(p)}
      <button type="button" data-arrival-buy class="arrival-more" aria-haspopup="dialog" aria-label="${escape(addLabel(p,color))}" ${quoteArrival(p.slug,color.key)?"":"disabled"}>+ ${tr("Add to bag","Agregar a la bolsa")}</button></div></article>`;
  }
  // The selected kit is added through the configuration planner, never via
  // another product's regular Add button or a matching color name.
  function merchandise(active,browsing,grid,fillShelf){
    if(!["all","figures","gear"].includes(active)||grid.querySelector("[data-catalog-kit]"))return;
    const same={clone:"new-clone-8",filo:"new-filo-oscuro",aracno:"new-spider-mech",unidad:"new-dummy-9",stand:"new-action-stand-13"};
    const cards=[];
    for(const p of collection(tr)){
      if(active!=="all"&&p.category!==active)continue;
      const original=same[p.slug]&&grid.querySelector("#"+same[p.slug]);
      if(original){
        // Existing variants keep their price, selection and purchase action.
        // The kit also gets its own card beside Dummy 13 on the arrivals shelf.
        if(!original.querySelector("[data-related]")){
          const title=(p.slug==="clone"?tr("Kit · 3 colors","Kit · 3 colores"):kitType(p))+" · "+availableLater();
          original.insertAdjacentHTML("beforeend",`<button type="button" class="kit-related" data-related="${p.slug}" data-enlarge aria-haspopup="dialog" aria-label="${escape(p.name)} · ${availableLater()}">${title}${arrow}</button>`);
        }
        if(p.slug!=="clone"||active!=="all")continue;
      }
      const wrap=document.createElement("div");
      wrap.className="page-arrivals";
      wrap.dataset.catalogKit=p.slug;
      wrap.innerHTML=tile(p);
      if(p.slug==="clone"&&active==="all")cards.splice(1,0,wrap);
      else cards.push(wrap);
    }
    if(!cards.length)return;
    const count=home.querySelector("#heading h2 sup");
    if(count&&/^\d+$/.test(count.textContent))count.textContent=String(Number(count.textContent)+cards.length);
    grid.querySelector(":scope>.empty")?.remove();
    if(browsing){
      const figures=cards.filter(card=>card.dataset.catalogKit!=="stand");
      const featured=Array.from(grid.children||[]).filter(el=>el.id==="new-prototype-1006"||el.hasAttribute("data-preview-figure"));
      figures.splice(1,0,...featured);
      const gear=cards.filter(card=>card.dataset.catalogKit==="stand");
      if(figures.length)fillShelf("arrivals",figures);
      if(gear.length)fillShelf("gear",gear);
    }else grid.append(...cards);
    for(const [slug,job] of pendingPhotos){
      if(job.section===home)photoStatus(home,collection(tr).find(p=>p.slug===slug),job.chosen,"pending");
    }
  }
  // The shop may reprice while a kit dialog or the dedicated arrivals
  // page remains open. Use the existing render tick, including at expiry.
  function refreshArrivalPrices(){
    const all=collection(tr);
    for(const root of [homeDialog,content])for(const el of root.querySelectorAll("[data-arrival]")){
      const p=all.find(item=>item.slug===el.dataset.arrival);
      const line=el.querySelector("[data-arrival-price]");
      if(!p||!line)continue;
      const chosen=pendingPhotos.get(p.slug)?.chosen||selection(p);
      const markup=priceText(p,chosen,el.classList.contains("arrival-detail"));
      if(line.innerHTML!==markup)line.innerHTML=markup;
    }
  }
  const credit=()=>`<p class="arrival-credit"><a href="https://www.lucky13toys.com/13-series"${external}>Dummy 13 v1.0 © 2024 Gabriel Rosiak (soozafone), Lucky 13 Toys</a> · <a href="https://creativecommons.org/licenses/by/4.0/"${external}>CC BY 4.0</a>. ${tr("MISIÓN13 adapted the pose and colors of Base 13.","MISIÓN13 adaptó la pose y los colores de Base 13.")}</p>`;
  const tiles=()=>collection(tr).filter(p=>category==="all"||p.category===category).map(tile).join("");
  // Only change the shown product after its new photo can be painted.
  function photoStatus(section,p,chosen,state,next){
    const panels=[...section.querySelectorAll(`[data-arrival="${p.slug}"]`)];
    const visible=panels.find(el=>el.closest("dialog[open]"))||panels[0];
    for(const el of panels){
      const frame=el.querySelector(".arrival-image");
      if(next)frame.replaceChildren(el===visible?next:next.cloneNode(false));
      if(state==="pending")frame.dataset.waiting=tr("Showing ","Se muestra ")+selection(p).label;
      else delete frame.dataset.waiting;
      const active=state==="error"?selection(p):chosen;
      const add=el.querySelector("[data-arrival-buy]");
      if(add){
        add.disabled=state==="pending"||!quoteArrival(p.slug,active.key);
        add.setAttribute("aria-label",addLabel(p,active));
      }
      const line=el.querySelector(".arrival-color");
      line.querySelector("b").textContent=active.label;
      line.querySelector("[data-arrival-price]").innerHTML=priceText(p,active,el.classList.contains("arrival-detail"));
      if(state!=="pending"&&el.classList.contains("arrival-detail"))planner.arrival(el,p.slug,active.key);
      line.querySelector("[data-photo-note]")?.remove();
      if(state==="pending"){
        const progress=document.createElement("small");
        progress.dataset.photoNote="";
        progress.textContent=tr("Loading…","Cargando…");
        line.append(progress);
      }
      if(state==="error"){
        const note=document.createElement("small");
        note.dataset.photoNote="";
        note.textContent=tr("Could not load ","No se pudo cargar ")+chosen.label+tr(". Try again.",". Inténtalo de nuevo.");
        line.append(note);
      }
      el.querySelectorAll("[data-finish]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.finish===active.key)));
    }
  }
  function changePhoto(section,p,chosen,event){
    const prev=pendingPhotos.get(p.slug);
    if(prev?.section===section&&prev.chosen.key===chosen.key)return;
    prev?.cancel();
    if(selection(p).key===chosen.key){
      const shown=section.querySelector(`[data-arrival="${p.slug}"] img`);
      if(shown&&(!shown.complete||shown.naturalWidth)){photoStatus(section,p,chosen,"ready");return}
    }
    const next=new Image(600,600);
    next.alt=p.name+" · "+chosen.label;
    next.decoding="async";
    const job={section,chosen,cancel(){
      clearTimeout(job.timeout);
      pendingPhotos.delete(p.slug);
      next.onload=next.onerror=null;
      next.removeAttribute("src");
    }};
    const settle=ok=>{
      if(pendingPhotos.get(p.slug)!==job)return;
      clearTimeout(job.timeout);
      pendingPhotos.delete(p.slug);
      next.onload=next.onerror=null;
      if(!ok)next.removeAttribute("src");
      if(!section.isConnected)return;
      if(!ok||!next.naturalWidth){photoStatus(section,p,chosen,"error");return}
      choices.set(p.slug,chosen.key);
      photoStatus(section,p,chosen,"ready",next);
      planner.kitAction?.(event,"select",p.slug,chosen.key);
      planner.kitAction?.(null,"scan");
    };
    pendingPhotos.set(p.slug,job);
    photoStatus(section,p,chosen,"pending");
    job.timeout=setTimeout(()=>settle(false),12000);
    next.onerror=()=>settle(false);
    if(!next.decode)next.onload=()=>settle(true);
    next.src=chosen.image;
    if(next.decode){
      try{next.decode().then(()=>settle(true),()=>settle(false))}
      catch{settle(false)}
    }
  }
  function chooseGroup(next){
    if(category===next)return;
    for(const job of pendingPhotos.values())job.cancel();
    category=next;
    const section=content.querySelector(".page-arrivals");
    if(!section)return;
    section.querySelectorAll("[data-arrival-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.arrivalFilter===category)));
    const rail=section.querySelector(".arrival-grid");
    rail.innerHTML=tiles();rail.scrollLeft=0;
  }
  function arrivals(){
    return `<div class="arrival-head">${lead(arrivalTitle(),tr("Explore the latest figures and accessories.","Descubre las nuevas figuras y accesorios."))}
      <div role="group" aria-label="${tr("Category","Categoría")}" class="arrival-filters">${["all","figures","gear"].map(k=>
       `<button type="button" data-arrival-filter="${k}" aria-pressed="${category===k}">${groupName(k)}</button>`).join("")}</div></div>
      <div class="arrival-grid" role="region" tabindex="0" aria-label="${arrivalTitle()}">${tiles()}</div>
      <dialog class="arrival-view" aria-labelledby="arrival-title"></dialog>
      <div class="arrival-bottom">${link("shop",tr("Back to shop","Volver a la tienda")+arrow)}${credit()}</div>`;
  }
  function selectKit(e){
    const inShop=home.contains(e.target);
    const section=inShop?home:e.target.closest(".page-arrivals");
    if(!section)return;
    const modal=section.querySelector(".arrival-view");
    if(e.target.closest("[data-arrival-close]")||e.target===modal){modal.close();return}
    const filter=e.target.closest("[data-arrival-filter]");
    if(filter){chooseGroup(filter.dataset.arrivalFilter);planner.kitAction?.(null,"scan");return}
    const slug=e.target.closest("[data-related]")?.dataset.related||e.target.closest("[data-arrival]")?.dataset.arrival;
    if(!slug)return;
    const p=collection(tr).find(p=>p.slug===slug);
    if(!p)return;
    const add=e.target.closest("[data-arrival-buy]");
    if(add){
      if(add.disabled||pendingPhotos.has(slug))return;
      if(planner.addArrival(slug,selection(p).key,e))return;
    }
    if(add||e.target.closest("[data-enlarge]")){
      modal.innerHTML=`<div class="arrival-detail" data-arrival="${slug}">
        <button type="button" data-arrival-close autofocus aria-label="${tr("Close","Cerrar")}">×</button>
        ${picture(p)}<div class="arrival-info"><small>${kitType(p)} · ${availableLater()}</small>
        <h2 id="${inShop?"kit-title":"arrival-title"}">${p.name}</h2>${finishes(p,true)}<p>${p.summary}</p>
        <strong>${tr("Assembly required","Requiere armado")}</strong><p class="mix-unavailable">${tr("Ordering is currently unavailable.","Pedidos no disponibles por el momento.")}</p>${slug==="base"?credit():""}</div></div>`;
      planner.arrival(modal,slug,selection(p).key);
      modal.showModal();modal.scrollTop=0;
      planner.kitAction?.(e,"open",slug,selection(p).key);
      const job=pendingPhotos.get(slug);
      if(job?.section===section)photoStatus(section,p,job.chosen,"pending");
      return;
    }
    const key=e.target.closest("[data-finish]")?.dataset.finish;
    const chosen=p.colors.find(c=>c.key===key);
    if(!chosen)return;
    changePhoto(section,p,chosen,e);
  }
  home.addEventListener("click",selectKit);
  content.addEventListener("click",selectKit);
  const paths={arrivals:"M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"};
  if(development)return development({tr,content,services,link,escape,lead,external,paths,arrivalTitle,arrivals,merchandise,refreshArrivalPrices});
  return {paths,badge:()=>"",merchandise,refreshArrivalPrices,
    names:()=>({arrivals:arrivalTitle()}),menu:["arrivals","fan-clips"],renderers:{arrivals}};
}

// Kept out of the public script entirely, even on an old preview deep link.
function developmentSections({tr,content,services,link,escape,lead,external,paths:basePaths,arrivalTitle,arrivals,merchandise,refreshArrivalPrices}){
  function game() {
    const screens=[
      ["game-action",tr("Dodge the lasers","Esquiva los láseres"),tr("Red dodges enemy fire on the desk","Rojo esquiva disparos sobre el escritorio")],
      ["game-figure",tr("Build your squad","Arma tu equipo"),tr("Red at the workbench","Rojo en la mesa de trabajo")],
      ["game-upgrades",tr("Pick an upgrade","Elige una mejora"),tr("Choices include a bow and a drone swarm","Puedes elegir un arco o un enjambre de drones")]
    ];
    return `<div class="game-stage"><div class="game-story">${lead(tr("Your desk is the arena","Tu escritorio es la arena"),
      tr("Build a Dummy 13 squad, dodge lasers and choose upgrades to take on three bosses.","Arma tu equipo de figuras Dummy 13, esquiva láseres y elige mejoras para vencer a tres jefes."),
      tr("MISIÓN13 / Mobile game","MISIÓN13 / Juego móvil"))}
      <span class="game-testing">${tr("In private testing on Android and iPhone","En pruebas privadas para Android y iPhone")}</span>
      <aside class="game-reward" aria-labelledby="game-reward-status">
        <div>
          <small id="game-reward-status">${tr("Planned · Not redeemable","En proyecto · Aún no se puede canjear")}</small>
          <h2>${tr("Complete the game. Unlock a mystery real-world reward.","Completa el juego. Desbloquea una recompensa misteriosa en el mundo real.")}</h2>
        </div>
        <svg aria-hidden="true" focusable="false" width="84" height="84" viewBox="0 0 84 84">
          <path fill="#ef3448" d="m11 26 38 9v43L11 66z"/>
          <path fill="#9e1025" d="M49 35 73 20v42L49 78z"/>
          <path fill="#ff7480" d="M8 20 34 7l42 9-27 15z"/>
          <path fill="#590c1c" d="m11 28 38 11 24-15v6L49 44 11 33z"/>
          <path fill="#ff4a5b" d="m8 20 41 11v10L8 30z"/>
          <path fill="#bf142d" d="m49 31 27-15v10L49 41z"/>
          <path fill="#571120" d="m21 13 40 11 6-3-40-11zM60 36l5-3v34l-5 4z"/>
          <path fill="none" stroke="white" stroke-width="4.5" stroke-linecap="round" d="M23 45c0-6 13-5 13 3 0 6-7 4-7 9m0 6v.4"/>
          <path fill="currentColor" d="m8 3 1.6 5.4L15 10l-5.4 1.6L8 17l-1.6-5.4L1 10l5.4-1.6zM73 64l2.2 6.8L82 73l-6.8 2.2L73 82l-2.2-6.8L64 73l6.8-2.2z"/>
        </svg>
      </aside>
      <div class="game-scenes" role="group" aria-label="${tr("Gameplay gallery","Galería del juego")}">${screens.map(([id,text],i)=>
        `<button type="button" data-scene="${id}" aria-pressed="${i===0}" aria-controls="game-screens"><span>0${i+1}</span>${text}</button>`).join("")}</div></div>
      <figure id="game-screens">${screens.map(([id,,alt],i)=>`<img width="540" height="1170" data-frame="${id}" src="${({
        "game-action":"/assets/game-action.png","game-figure":"/assets/game-figure.png","game-upgrades":"/assets/game-upgrades.png"
      })[id]}" alt="${escape(alt)}"${i?" hidden":""}>`).join("")}
      <figcaption aria-live="polite">${tr("Gameplay preview","Vista previa del juego")} · <span>1 / 3</span></figcaption></figure></div>
      <p class="game-credit">${tr("An independent game by MISIÓN13. We adapted the model, colors and animations of","Juego independiente de MISIÓN13. Adaptamos el modelo, los colores y las animaciones de")} <a href="https://www.lucky13toys.com/"${external}>Dummy 13 v1.0 © 2024 Gabriel Rosiak (soozafone), Lucky 13 Toys</a> · <a href="https://creativecommons.org/licenses/by/4.0/"${external}>CC BY 4.0</a>. ${tr("MISIÓN13 is not affiliated with or endorsed by Lucky 13 Toys.","Lucky 13 Toys no participa en el desarrollo ni patrocina este juego.")}</p>`;
  }
  content.addEventListener("click",e=>{
    const scene=e.target.closest("[data-scene]");
    if(scene) {
      const frames=[...content.querySelectorAll("[data-frame]")];
      frames.forEach(f=>f.hidden=f.dataset.frame!==scene.dataset.scene);
      content.querySelectorAll("[data-scene]").forEach(b=>b.setAttribute("aria-pressed",String(b===scene)));
      content.querySelector("figcaption span").textContent=(frames.findIndex(f=>!f.hidden)+1)+" / "+frames.length;
    }
  });
  const paths={
    ...basePaths,
    game:"M7 6h10c3 0 4 5 5 10 0 3-3 4-5 1l-2-2H9l-2 2c-2 3-5 2-5-1 1-5 2-10 5-10ZM6 11h4m-2-2v4m7-1h.1M18 10h.1",
    "free-figures":"M3 8h18v4H3zM5 12v9h14v-9m-7-4v13m0-13C2 8 5-2 10 4l2 4c10 0 7-10 2-4z",
  };
  function badge(key){
    if(key==="arrivals"||!Object.hasOwn(paths,key))return "";
    const status=tr("In development","En desarrollo");
    return `<sup class="studio-mark" title="${status}" role="img" aria-label="${status}">*</sup>`;
  }
  return {paths,badge,merchandise,refreshArrivalPrices,
    names:()=>({arrivals:arrivalTitle(),game:tr("Game","Juego"),"free-figures":tr("Free figures","Figuras gratis")}),
    menu:["arrivals","game","fan-clips","free-figures"],
    renderers:{arrivals,game,"free-figures":()=>services.rewards(link,lead)}
  };
}

// Use the existing account endpoints, OAuth frame and login handlers. Never
// infer Shopify order access from a storefront password.
function memberView(api) {
  const {panel,tr,dialog}=api;
  function clearAccountPanel(){
    const form=panel.querySelector(".member-panel");
    if(!form)return;
    for(const field of form.querySelectorAll("input"))field.value="";
    form.remove();
  }
  // A rapid reopen can precede the previous dialog's async close event.
  dialog.addEventListener("close",()=>{if(!dialog.open)clearAccountPanel()});
  window.addEventListener("pagehide",()=>{
    if(!panel.querySelector(".member-panel"))return;
    clearAccountPanel();
    if(dialog.open)dialog.close();
  });
  return {...api, show(html){
    const switching=dialog.open&&!!panel.querySelector(".member-panel");
    api.show(html);
    const field=panel.querySelector("#member-email"),form=field?.closest(".member-panel");
    if(!form)return;
    field.autocapitalize="none";field.spellcheck=false;
    field.addEventListener("keydown",e=>{
      if(e.key!=="Enter"||e.isComposing)return;
      e.preventDefault();form.querySelector("#member-password")?.focus();
    });
    if(switching){
      const heading=form.querySelector("h2");
      heading.tabIndex=-1;heading.focus({preventScroll:true});
    }
    form.querySelector("small").textContent=tr("MISIÓN13 · MEMBER ACCOUNT","MISIÓN13 · CUENTA DE MIEMBRO");
    form.querySelector("h2 + p").textContent=tr("Sign in here or shop as a guest. Shopify verifies your identity separately before displaying orders.","Inicia sesión aquí o compra como invitado. Shopify verifica tu identidad por separado antes de mostrar tus pedidos.");
    const note=form.querySelector("p.fine:last-child");
    if(note)note.innerHTML=tr("Use a unique password. Creating a password does not verify your email. ","Usa una contraseña única. Crear una contraseña no verifica tu correo. ")+'<a href="https://mision13.com/privacy/?lang='+(api.lang?.()||"es")+'" target="_blank" rel="noopener noreferrer">'+tr("Privacy policy","Política de privacidad")+'</a>';
  }};
}

function shopPages(api, core, startMotion, createTools, extend) {
  const {$,tr,setup,lang,currency,markets,dialog} = api;
  if (!setup.canonical) return core;
  // A QA visit stays excluded across direct links and restores in this tab,
  // even when no analytics module is present on the initial response.
  try{
    if(setup.owner||new URL(location.href).searchParams.has("qa")){
      sessionStorage.setItem("m13-internal-qa","1");
      sessionStorage.removeItem("m13-touch-v1");
      sessionStorage.removeItem("m13-stats-opt-in-v1");
      sessionStorage.removeItem("m13-shop-session-v1");
    }
  }catch{}
  const escape = value=>String(value??"").replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const main = $("main#top"), hero = $(".brand-hero"), catalog = $("#new"), content = $("#brand-sections");
  const header = $("header"),nav = $("#top-nav"),tools = $(".tools"),footer = $("main footer");
  const services=createTools({api,core,content,escape});
  // Keep the native close button and the original heading/label relationship.
  // One opaque header spans the sheet so a tap on a color or pack can't also
  // land on the close button. Read only public product and cart titles.
  const dismiss=$("#close");
  const bar=document.createElement("div");
  bar.className="panel-topline";
  const repeat=document.createElement("div");
  repeat.className="panel-summary";
  const label=document.createElement("strong"),selection=document.createElement("span");
  label.setAttribute("aria-hidden","true");
  selection.id="sheet-choice";
  repeat.append(label,selection);
  dismiss.before(bar);
  bar.append(repeat,dismiss);
  function syncPanelHeading(){
    const title=api.panel.querySelector(".inner:is(.product,.checkout) > #panel-title");
    label.textContent=title?.textContent?.trim()||"";
    bar.classList.toggle("is-titled",!!label.textContent);
    const product=title?.closest(".product");
    if(!product){selection.textContent="";return;}
    const pressed=group=>product.querySelector(group+' button[aria-pressed="true"]');
    const size=pressed(".pack-count")?.getAttribute("aria-label");
    const format=(pressed(".formats")||pressed(".saved-formats"))?.textContent.trim();
    const variant=pressed(".sizes")||product.querySelector(".set-name");
    const slots=Array.from(product.querySelectorAll(".slot-row button span"),node=>node.textContent.trim());
    const hint=slots.length?slots.join(" · "):variant?.textContent.trim();
    selection.textContent=[size||format,hint].filter(Boolean).join(" · ");
    const action=product.querySelector(".actions :is([data-add],[data-open-bag],[data-fix-mix])");
    if(action&&selection.textContent)action.setAttribute("aria-describedby",selection.id);
  }
  if(typeof ResizeObserver!=="undefined"){
    new ResizeObserver(entries=>{
      const height=Math.ceil(entries[0]?.target.offsetHeight||0);
      if(height)dialog.style.setProperty("--panel-top",height+"px");
    }).observe(bar);
  }
  const links = document.createElement("aside");
  links.className = "channel-ribbon";
  main.insertBefore(links,hero);
  // A single product entry. Its image, chosen option, price and cart controls
  // come from the catalog renderer on every change of market or selection.
  const leadCard=document.createElement("section");
  leadCard.id="shop-lead";leadCard.hidden=true;
  main.insertBefore(leadCard,links);
  main.tabIndex = -1;
  const menu = document.createElement("button");
  menu.id="pages-toggle"; menu.type="button";
  menu.setAttribute("aria-controls",nav.id);menu.setAttribute("aria-expanded","false");
  menu.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"/></svg>';
  header.querySelector(".row").prepend(menu);
  const skip = document.createElement("a");
  catalog.tabIndex = -1;
  skip.className = "pages-skip"; skip.href="#top";
  skip.addEventListener("click",e=>{e.preventDefault();main.focus();});
  document.body.prepend(skip);
  const footerNav = document.createElement("nav");
  footerNav.className = "pages-footer";
  footer.prepend(footerNav);
  const external=' target="_blank" rel="noopener noreferrer"';
  const kicker = label=>`<p class="pages-eyebrow">${label}</p>`;
  const lead = (title,sub,section="MISIÓN13")=>`<div class="pages-lead">${kicker(section)}<h1>${title}</h1>${sub?'<p>'+sub+'</p>':""}</div>`;
  const extra=extend?.({tr,content,services,link,escape,lead,external});
  const destinations = ["shop","videos",...(extra?.menu||["fan-clips"]),"faq","feedback","account"];
  const names=()=>({
    shop:tr("Shop","Tienda"),videos:tr("Videos","Videos"),faq:tr("FAQ","Preguntas"),
    ...extra?.names(),"fan-clips":tr("Fan clips","Clips de fans"),
    feedback:tr("Contact","Contacto"),account:tr("Account","Cuenta")
  });
  const paths={
    ...extra?.paths,
    shop:"M3 10h18L19 4H5l-2 6Zm2 0v10h14V10m-9 10v-6h4v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0",
    catalog:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    videos:"M3 5h18v14H3zM10 9l5 3-5 3z",
    "fan-clips":"M3 7h12v12H3zM15 11l6-3v10l-6-3M5 3h8",
    faq:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4.6 2.5c-1.1.7-1.6 1-1.6 2.5M12 17h.1",
    feedback:"M3 4h18v13H9l-5 4v-4H3zM7 9h10m-10 4h6",
    account:"M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 1 1 16 0",
    down:"m6 9 6 6 6-6",next:"m9 5 7 7-7 7",prev:"m15 5-7 7 7 7",
    saved:"M12 21 4 13C-3 6 6-1 12 6c6-7 15 0 8 7Z",
    find:"M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5",
    box:"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M8 5l9 4v4",
    truck:"M2 5h12v12H8m-4 0H2V5m12 4h4l4 5v3h-2m-4 0h-2M8 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    moon:"M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
    bolt:"M14 2 4 14h7l-1 8 10-12h-7z"
  };
  const glyph=key=>`<svg class="page-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
  const catalogMenu=()=>`<div class="nav-catalog"><button class="catalog-toggle" type="button" aria-expanded="false" aria-controls="catalog-links">${glyph("catalog")}${tr("Catalog","Catálogo")}${glyph("down")}</button><div id="catalog-links" hidden></div></div>`;
  function showCatalog(open,refocus=false){
    const trigger=nav.querySelector(".catalog-toggle"),box=nav.querySelector("#catalog-links");
    if(!trigger||!box)return;
    trigger.setAttribute("aria-expanded",String(open));box.hidden=!open;
    if(refocus)trigger.focus({preventScroll:true});
  }
  function hideCatalogOutside(target){
    if(!target.closest?.(".nav-catalog"))showCatalog(false);
  }
  const titleFor = p=>p==="shop"?tr("Official Store","Tienda oficial"):names()[p];
  const href = (key,hash="")=>{
    const q = new URLSearchParams({lang:lang(),currency:currency()});
    // Keep the explicit test-traffic exclusion without propagating arbitrary
    // query data into navigation, account links or checkout.
    if(new URLSearchParams(location.search).get("qa")==="1")q.set("qa","1");
    if(key!=="shop")q.set("page",key);
    return location.pathname+"?"+q.toString()+(hash?"#"+hash:"");
  };
  function link(key,label=names()[key],cls="") {
    if(!destinations.includes(key))return "";
    const mark=extra?.badge(key)||"";
    return `<a class="${cls}" href="${escape(href(key))}" data-page-link="${key}">${label}${mark}</a>`;
  }
  // The shared help dialog remains usable as-is on the public storefront.
  // Add an entry to the composer only when the routed store is running.
  const helpDialog=$("#store-help");
  function openContactLink(){
    if(!helpDialog?.open||readPage()==="feedback"||helpDialog.querySelector("[data-page-link]"))return;
    helpDialog.querySelector(".help-email")?.insertAdjacentHTML("beforebegin",
      link("feedback",tr("Write a message","Escribir un mensaje")+" →","help-action help-compose"));
  }
  if(helpDialog){
    new MutationObserver(openContactLink).observe(helpDialog,{attributes:true,attributeFilter:["open"]});
    openContactLink();
  }
  const icons={
    youtube:'<path fill="currentColor" d="M23 6.5A3.1 3.1 0 0 0 20.8 4C18.9 3.5 12 3.5 12 3.5S5.1 3.5 3.2 4A3.1 3.1 0 0 0 1 6.5a38 38 0 0 0 0 11A3.1 3.1 0 0 0 3.2 20c1.9.5 8.8.5 8.8.5s6.9 0 8.8-.5a3.1 3.1 0 0 0 2.2-2.5 38 38 0 0 0 0-11Z"/><path fill="white" d="M10 8v8l6-4Z"/>',
    tiktok:'<path fill="currentColor" d="M14 2h3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.7V16a7 7 0 1 1-7-7v3.4a3.6 3.6 0 1 0 3.5 3.6V2Z"/>',
    instagram:'<g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.1"/></g><circle fill="currentColor" cx="17.6" cy="6.6" r="1.2"/>'
  };
  function channels() {
    const heading=tr("Follow MISIÓN13","Sigue a MISIÓN13");
    links.setAttribute("aria-label",tr("Official channels","Canales oficiales"));
    links.innerHTML=`<div class="channel-intro"><b>${heading}</b><p>${tr("See new episodes and announcements about future community giveaways.","Descubre nuevos episodios y avisos de futuros sorteos de la comunidad.")}</p></div>
      <div class="channel-list">${setup.brand.socials.map(s=>{
        const n=tr(...s.count), unit=s.id==="youtube"?tr("subscribers","suscriptores"):tr("followers","seguidores");
        const title=escape(s.name+" · "+s.handle+" · "+n+" "+unit);
        return `<a class="social-${s.id}" href="${escape(s.href)}"${external} aria-label="${title}" title="${title}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[s.id]}</svg><span>${s.name}<b>${n}</b></span><i aria-hidden="true">↗</i></a>`;
      }).join("")}</div>`;
  }
  function closeOptions(){
    nav.querySelector("[data-more]")?.setAttribute("aria-expanded","false");
  }
  function themeLabel(){
    const choice=nav.querySelector("[data-appearance]");
    if(choice)choice.innerHTML=glyph("moon")+(document.documentElement.dataset.theme==="light"?tr("Dark mode","Modo oscuro"):tr("Light mode","Modo claro"));
  }
  new MutationObserver(themeLabel).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  function toggleMenu(open,refocus=false) {
    closeOptions();showCatalog(false);
    menu.setAttribute("aria-expanded",String(open));
    menu.setAttribute("aria-label",open?tr("Close menu","Cerrar menú"):tr("Open menu","Abrir menú"));
    menu.querySelector("path").setAttribute("d",open?"M5 5l14 14M19 5 5 19":"M3 5h18M3 12h18M3 19h18");
    header.classList.toggle("pages-open",open);
    if(refocus)menu.focus({preventScroll:true});
  }
  menu.addEventListener("click",()=>{
    const open=!header.classList.contains("pages-open");
    toggleMenu(open);
    if(open){nav.scrollTop=0;nav.querySelector("a")?.focus({preventScroll:true});}
  });
  nav.addEventListener("click",e=>{
    const trigger=e.target.closest(".catalog-toggle");
    if(trigger){
      closeOptions();
      showCatalog(trigger.getAttribute("aria-expanded")!=="true");
      return;
    }
    const more=e.target.closest("[data-more]");
    if(more){
      more.setAttribute("aria-expanded",String(more.getAttribute("aria-expanded")!=="true"));
      return;
    }
    if(e.target.closest("[data-appearance]")){
      tools.querySelector("#theme-toggle")?.click();
      themeLabel();
    }else if(e.target.closest("[data-debug-toggle],a"))toggleMenu(false);
  });
  document.addEventListener("keydown",e=>{
    const disclosure=nav.querySelector('.catalog-toggle[aria-expanded="true"]');
    if(disclosure&&e.key==="Escape"){e.preventDefault();showCatalog(false,true);return;}
    if(e.key==="ArrowDown"&&e.target.matches?.(".catalog-toggle")){
      e.preventDefault();showCatalog(true);nav.querySelector("#catalog-links a")?.focus();return;
    }
    const more=nav.querySelector('[data-more][aria-expanded="true"]');
    if(e.key==="Escape"&&more){e.preventDefault();closeOptions();more.focus({preventScroll:true});return;}
    if(e.key==="Escape"&&header.classList.contains("pages-open")){e.preventDefault();toggleMenu(false,true);}
  });
  document.addEventListener("pointerdown",e=>{
    hideCatalogOutside(e.target);
    if(!nav.contains(e.target)&&!menu.contains(e.target))toggleMenu(false);
  });
  document.addEventListener("focusin",e=>{
    hideCatalogOutside(e.target);
    if(!header.contains(e.target))toggleMenu(false);
    else if(!e.target.closest(".nav-options"))closeOptions();
  });
  window.matchMedia?.("(min-width: 1081px)")?.addEventListener?.("change",()=>toggleMenu(false));
  let lastHeader="",current="",stamp="",memberName="",mounted=false,fx;
  let returnToShop=false;
  // When the announcement scrolls away the sticky header moves up. Read the
  // two heights only at layout changes, then move the cart by that same amount.
  const cartPanel=$("#sticky-cart"),promo=$("#preview-label");
  let headerHeight=0,promoHeight=0,cartTop=-1;
  function dockCart(){
    if(current!=="shop")return;
    const top=Math.ceil(headerHeight+Math.max(0,promoHeight-Math.max(0,window.scrollY)));
    if(top===cartTop)return;
    cartTop=top;
    cartPanel.style.setProperty("--cart-top",top+"px");
  }
  function measureHeader(){
    headerHeight=header.getBoundingClientRect().height;
    leadCard.style.setProperty("--head-gap",Math.ceil(headerHeight)+"px");
    catalog.style.setProperty("--top-h",Math.ceil(headerHeight)+"px");
    promoHeight=promo.getBoundingClientRect().height;
    dockCart();
  }
  if(typeof ResizeObserver!=="undefined"){
    const sizes=new ResizeObserver(measureHeader);
    sizes.observe(header);sizes.observe(promo);
  }else window.addEventListener("resize",measureHeader);
  window.addEventListener("scroll",dockCart,{passive:true});
  // The existing cart renders both colors with the same button name. Give
  // each control the visible variant and retain keyboard focus when quantities
  // repaint the row. No changes to the cart's item keys, values or handlers.
  // Keep the selected variant in reach after an existing quantity handler
  // replaces the whole sheet. A deleted last row returns to shopping.
  function nextCartControl(rows,index,key,id){
    const row=rows.find(r=>r.querySelector(".qty button[data-less]")?.dataset.less===id)
      ||rows[Math.min(index,rows.length-1)];
    return row?.querySelector(".qty button[data-"+key+"]:enabled")
      ||row?.querySelector(".qty button:enabled,button[data-remove]:enabled");
  }
  for(const host of [cartPanel,api.panel]){
    const variantLabels=()=>{
      for(const row of host.querySelectorAll(".item")){
        const variant=row.querySelector(".variant")?.textContent.trim();
        if(!variant)continue;
        const remove=row.querySelector("button[data-remove]");
        if(remove){
          const name=row.querySelector("strong")?.textContent.trim();
          remove.setAttribute("aria-label",[remove.textContent,name,variant].filter(Boolean).join(" · "));
        }
        for(const b of row.querySelectorAll(".qty button[aria-label]")){
          const label=b.getAttribute("aria-label");
          if(!label.endsWith(" · "+variant))b.setAttribute("aria-label",label+" · "+variant);
        }
      }
    };
    new MutationObserver(variantLabels).observe(host,{childList:true});
    variantLabels();
    host.addEventListener("click",e=>{
      const control=e.target.closest(".qty button,.item button[data-remove]");
      if(!control)return;
      const sheet=host===api.panel;
      const key=control.hasAttribute("data-add")?"add":control.hasAttribute("data-less")?"less":"remove";
      const id=control.dataset[key],y=control.getBoundingClientRect().top;
      const index=[...host.querySelectorAll(".item")].indexOf(control.closest(".item"));
      requestAnimationFrame(()=>{
        if(control.isConnected||!id||index<0||sheet!==dialog.open)return;
        if(sheet&&!host.querySelector(".checkout"))return;
        const focused=document.activeElement;
        if(focused&&focused!==document.body&&focused!==dialog&&focused!==host)return;
        const rows=[...host.querySelectorAll(".item")];
        const next=nextCartControl(rows,index,key,id);
        if(next){
          const lines=sheet?null:host.querySelector(".side-lines");
          const whole=lines&&getComputedStyle(lines).overflowY==="visible";
          const viewport=sheet?dialog:whole?host:lines;
          if(viewport){
            const bounds=viewport.getBoundingClientRect(),item=next.getBoundingClientRect();
            const min=bounds.top+(sheet?bar.offsetHeight:0)+3;
            const pinned=whole&&host.querySelector(".shop-checkout");
            const max=bounds.bottom-item.height-(pinned?pinned.offsetHeight+16:3);
            viewport.scrollTop+=item.top-Math.max(min,Math.min(y,max));
          }
        }
        (next||(sheet?host.querySelector(".checkout [data-back]")||dismiss:$("#bag")))?.focus({preventScroll:true});
      });
    });
  }
  function mountHeader() {
    // Reuse the existing session and Debug controls without constructing the
    // legacy anchors or mobile jump list. Never copy identity into the URL.
    core.mountHeader(tools,null);
    const account=$("#account-link");
    const signedOut=memberName&&!core.isMember()&&current==="account";
    memberName=core.isMember()?account?.querySelector(".acc-txt")?.textContent||"":"";
    if(signedOut)queueMicrotask(()=>{
      // The legacy account flow automatically opens registration on logout.
      // On the routed account page the guest actions are already present.
      if(current!=="account"||core.isMember())return;
      if(dialog.open&&dialog.querySelector(".member-panel"))dialog.close();
      content.querySelector("h1")?.focus({preventScroll:true});
      $("#status").textContent=tr("Signed out","Sesión cerrada");
    });
    if(account){
      account.onclick=null;account.removeAttribute("target");account.href=href("account");account.dataset.pageLink="account";
      account.setAttribute("aria-label",tr("Account and orders","Cuenta y pedidos"));
      account.title=account.getAttribute("aria-label");
      account.querySelector(".acc-txt").textContent=names().account;
    }
    if(lastHeader===lang()+currency())return;
    lastHeader=lang()+currency();
    skip.textContent=tr("Skip to content","Saltar al contenido");
    const mark=header.querySelector(".mark");
    mark.href=href("shop");mark.dataset.pageLink="shop";
    nav.setAttribute("aria-label",tr("Main","Principal"));
    nav.innerHTML=destinations.map(p=>link(p,glyph(p)+names()[p],p==="account"?"nav-account":"")+(p==="shop"?catalogMenu():"")).join("")+
      '<button type="button" data-appearance></button>'+
      (setup.debugAvailable?'<div class="nav-options"><button type="button" data-more aria-expanded="false" aria-controls="nav-debug" aria-label="'+
        tr("More options","Más opciones")+'"><svg width="22" height="6" viewBox="0 0 22 6" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="2"/><circle cx="11" cy="3" r="2"/><circle cx="19" cy="3" r="2"/></svg></button>'+
        '<button type="button" id="nav-debug" data-debug-toggle>Debug</button></div>':"");
    themeLabel();
    footerNav.setAttribute("aria-label",tr("More at MISIÓN13","Más de MISIÓN13"));
    footerNav.innerHTML=destinations.map(p=>link(p)).join("")+policyLinks();
    const picker=document.createElement("select");
    picker.className="shop-language";
    picker.setAttribute("aria-label",tr("Language","Idioma"));
    for(const [code,label] of [["es","Español"],["en","English"],["pt","Português (Brasil)"]]){
      const option=document.createElement("option");
      option.value=code;option.textContent=label;option.selected=lang()===code;picker.append(option);
    }
    picker.onchange=()=>{api.setPreferences(picker.value,currency());footerNav.querySelector(".shop-language")?.focus({preventScroll:true})};
    footerNav.append(picker);
    const compact=picker.cloneNode(true);
    compact.value=lang();
    compact.onchange=()=>{api.setPreferences(compact.value,currency());menu.focus({preventScroll:true})};
    nav.append(compact);
    channels();toggleMenu(false);syncCatalogLinks();
  }
  const policyLinks=()=>[
    ["https://nmx7ht-xp.myshopify.com/policies/shipping-policy",tr("Shipping","Envíos"),"shippingPolicy"],
    ["https://nmx7ht-xp.myshopify.com/policies/refund-policy",tr("Returns","Devoluciones"),"refundPolicy"],
    ["https://mision13.com/privacy/?lang="+lang()+"&amp;currency="+currency(),tr("Privacy","Privacidad")],
    ["https://mision13.com/terms/?lang="+lang()+"&amp;currency="+currency(),tr("Terms","Términos")]
  ].map(([url,text,field])=>{
    const prefix=lang()==="pt"?"/pt/":lang()==="en"?"/en/":"/";
    return '<a href="'+url.replace("/policies/",prefix+"policies/")+'"'+(field?' data-read-policy="'+field+'"':'')+external+'>'+text+'</a>';
  }).join("");
  // Shopify's hosted policy pages can redirect based on browser language.
  // Ask for the merchant's current translation explicitly, only on a normal click.
  // Keep a native policy link if the network or a browser feature isn't available.
  footerNav.addEventListener("click",async event=>{
    const a=event.target.closest("a[data-read-policy]");
    if(!a||event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||
      !setup.publicStore||!setup.accountBase||typeof HTMLDialogElement==="undefined"||!HTMLDialogElement.prototype.showModal)return;
    const field=a.dataset.readPolicy, language=lang()==="pt"?"PT_BR":lang().toUpperCase();
    if(!["shippingPolicy","refundPolicy"].includes(field)||!["EN","ES","PT_BR"].includes(language))return;
    const modal=document.createElement("dialog");
    modal.className="shop-policy";
    modal.setAttribute("aria-label",a.textContent);
    const head=document.createElement("div"),dismiss=document.createElement("button"),article=document.createElement("article");
    head.className="policy-heading"; head.textContent=a.textContent;
    dismiss.setAttribute("aria-label",tr("Close","Cerrar"));
    dismiss.type="button";dismiss.textContent="×";dismiss.onclick=()=>modal.close();
    head.append(dismiss);article.setAttribute("aria-live","polite");article.textContent=tr("Loading…","Cargando…");
    modal.append(head,article);document.body.append(modal);
    try{modal.showModal()}catch{modal.remove();return}
    event.preventDefault();
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),9000);
    modal.addEventListener("close",()=>{stop.abort();clearTimeout(timer);modal.remove()},{once:true});
    try{
      const response=await fetch(setup.accountBase+"/api/2026-10/graphql.json",{
        method:"POST",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:stop.signal,
        headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify({query:"query StorePolicy($language:LanguageCode!) @inContext(language:$language){localization{language{isoCode}} shop{"+field+"{body}}}",variables:{language}})
      });
      if(!response.ok)throw Error();
      const {data}=await response.json(),html=data?.shop?.[field]?.body;
      if(data?.localization?.language?.isoCode!==language||typeof html!=="string"||!html.trim()||html.length>100000)throw Error();
      if(!modal.open)return;
      // Never insert Shopify HTML into the active document. Rebuild text and basic
      // structure only. Only merchant support email links are interactive.
      const template=document.createElement("template");
      template.innerHTML=html;
      const copy=(parent,source)=>{
        for(const node of source.childNodes){
          if(node.nodeType===3){parent.append(node.data);continue}
          if(node.nodeType!==1||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|IFRAME|FORM|OBJECT)$/.test(node.tagName))continue;
          const tag=node.localName;
          const mail=tag==="a"&&node.getAttribute("href")?.toLowerCase()==="mailto:mision13store@outlook.com";
          if(!mail&&!["h2","h3","h4","p","div","strong","em","ul","ol","li","hr","br"].includes(tag)){copy(parent,node);continue}
          const el=document.createElement(tag);
          if(mail)el.href="mailto:mision13store@outlook.com";
          copy(el,node);parent.append(el);
        }
      };
      const contents=document.createDocumentFragment();copy(contents,template.content);
      if(!contents.textContent.trim())throw Error();
      article.replaceChildren(contents);
    }catch{
      if(modal.open){
        const fallback=a.cloneNode(true);fallback.removeAttribute("data-read-policy");
        fallback.textContent=tr("Open on Shopify","Abrir en Shopify","Abrir na Shopify")+" ↗";
        article.replaceChildren(fallback);
      }
    }finally{clearTimeout(timer)}
  });
  function videos() {
    const episodes=[
      [tr("Red’s black arm","El brazo negro de Rojo"),tr("Why does Red have one arm that belongs to Black?","¿Por qué Rojo tiene un brazo de Negro?")],
      [tr("Blue’s origin","El origen de Azul"),tr("See how Blue got his strength.","Descubre de dónde viene la fuerza de Azul.")],
      [tr("Green and Pink","Verde y Rosa"),tr("Two sides of the same story.","Dos versiones de la misma historia.")]
    ];
    return lead(tr("Watch the series","Mira la serie"),tr("Three stories from the MISIÓN13 tabletop. Watch each Short on YouTube.","Tres historias en la mesa de MISIÓN13. Cada Short se abre en YouTube."),tr("Stop motion","Stop motion"))+
      '<div class="film-grid">'+setup.brand.episodes.map((ep,i)=>{
        const [name,sub]=episodes[i]||[ep.title[lang()],ep.blurb[lang()]];
        return `<a class="film-card" href="${escape(ep.url)}"${external}><div><img src="${escape(ep.thumb)}" alt="" decoding="async"><span aria-hidden="true">▶</span></div>
          <small>MISIÓN13 / 0${i+1}</small><h2>${name}</h2><p>${sub}</p><b>${tr("Watch on YouTube","Ver en YouTube")} ↗</b></a>`;
      }).join("")+'</div>'+
      `<a class="pages-more" href="${escape(setup.brand.socials[0].href)}"${external}>${tr("More on our YouTube channel","Más videos en nuestro canal de YouTube")} ↗</a>`;
  }
  function faq() {
    const groups=[tr("Ordering","Compras"),tr("Delivery","Envíos"),tr("After delivery","Después de la entrega"),tr("Figures","Figuras")];
    const answers=[
      [1,tr("How can I track my order?","¿Cómo rastreo mi pedido?"),
       tr("Open ","Abre ")+link("account")+tr(" and choose View orders on Shopify. Sign in with the email used at checkout. Select the order to see its status and tracking when the carrier provides it."," y elige Ver pedidos en Shopify. Entra con el correo que usaste al pagar. Elige tu pedido para ver el estado y el rastreo cuando la paquetería lo proporcione.")],
      [1,tr("How much will shipping cost?","¿Cuánto cuesta el envío?"),
       tr("Free standard shipping is based on your subtotal after seasonal offers and before your 5% member discount. Check your bag for an estimate. Enter your address at checkout to confirm shipping and taxes. Some international carriers collect import charges separately.","El envío estándar gratis se calcula sobre el subtotal después de las promociones de temporada y antes del descuento de miembro del 5 %. Revisa la estimación en el carrito. Ingresa tu dirección al pagar para confirmar el envío y los impuestos. Algunas paqueterías internacionales cobran los gastos de importación por separado.")],
      [1,tr("When will my figures arrive?","¿Cuándo llegarán mis figuras?"),
       tr("Timing depends on the item, destination and carrier. Check the delivery estimate at checkout when one is shown. After shipping, use the tracking link in your shipping email or Shopify order. If there is no update, ","El plazo depende del producto, el destino y la paquetería. Revisa la fecha estimada al pagar si aparece. Después del envío, consulta el enlace de rastreo en tu correo o pedido de Shopify. Si no hay novedades, ")+link("feedback",tr("contact us","contáctanos"))+"."],
      [1,tr("Why is an item missing after I switch markets?","¿Por qué desapareció una figura al cambiar de mercado?"),
       tr("Some variants can only ship to certain destinations. Check the selected currency and your delivery address. The cart flags items that can’t be checked out so you can still buy available items.","Algunas variantes solo se envían a ciertos destinos. Revisa la moneda y tu dirección de entrega. El carrito señala los artículos no disponibles para que puedas comprar los demás.")],
      [0,tr("Can I change or cancel my order?","¿Puedo cambiar o cancelar mi pedido?"),
       tr("Contact us as soon as possible with your order number and the change you need. We’ll check its status. Changes may no longer be possible once preparation or shipping has started.","Escríbenos cuanto antes con el número de pedido y el cambio que necesitas. Revisaremos el estado. Una vez que empiece la preparación o el envío, quizá ya no podamos hacer cambios.")],
      [0,tr("How does the 5% member discount work?","¿Cómo funciona el descuento del 5 % para miembros?"),
       setup.shopifyPromoSynced&&setup.memberRule==="repeat-v1"?
         tr("Eligible members save 5% on every order, even after seasonal offers end. Prices here are estimates. Sign in to your Shopify account at checkout and check the discount before you pay. Signing in to MISIÓN13 alone doesn't confirm eligibility.",
            "Los miembros elegibles ahorran un 5 % en cada pedido, incluso después de que terminen las promociones de temporada. Los precios son estimados. Inicia sesión en Shopify al pagar y revisa el descuento antes de confirmar. Iniciar sesión en MISIÓN13 por sí solo no garantiza el descuento."):
         tr("When the 5% offer is active, the shop shows an estimate. Sign in to your eligible Shopify account at checkout and check the discount before paying. Your MISIÓN13 login alone doesn't confirm eligibility.","Cuando la oferta del 5 % está activa, la tienda muestra una estimación. Al pagar, inicia sesión en tu cuenta elegible de Shopify y comprueba el descuento. Iniciar sesión en MISIÓN13 por sí solo no garantiza el descuento.")],
      [0,tr("Can I choose my currency and language?","¿Puedo elegir la moneda y el idioma?"),
       tr("Open ","Abre ")+link("account")+tr(" to select English, Spanish or Brazilian Portuguese and USD, MXN, EUR, CLP or PEN. You can change both while signed out. If the currency changes at checkout, check the delivery country in Shopify and any address saved in Shop Pay."," para elegir español, inglés o portugués de Brasil y USD, MXN, EUR, CLP o PEN. Puedes cambiar ambos sin iniciar sesión. Si cambia la moneda al pagar, revisa el país de entrega en Shopify y la dirección guardada en Shop Pay.")],
      [0,tr("Where are my saved figures?","¿Dónde veo mis figuras guardadas?"),
       tr("Tap a heart to save a figure in this browser. Find your list under Catalog → Saved. Clearing site data can erase it.","Toca el corazón para guardar una figura en este navegador. Abre Catálogo → Guardados para ver tu lista. Si borras los datos del sitio, se puede perder.")],
      [2,tr("What if a figure arrives damaged or a part is missing?","¿Qué hago si la figura llega dañada o le falta una pieza?"),
       tr("For damage, defects or missing items, ","Si hay daños, defectos o artículos faltantes, ")+link("feedback",tr("contact us","escríbenos"))+tr(" within 30 days of delivery to request a free replacement or full refund. Include the order number and a photo or short video of the issue. Keep faces, addresses and payment details out of the image."," dentro de los 30 días posteriores a la entrega para solicitar un reemplazo sin costo o un reembolso completo. Incluye el número de pedido y una foto o video corto del problema, sin rostros, direcciones ni datos de pago.")],
      [2,tr("Can I return a figure if I change my mind?","¿Puedo devolver una figura si cambio de opinión?"),
       tr("Yes. You can return unopened items in their original packaging within 30 days of delivery. Contact us for instructions before shipping anything back. Approved refunds go to your original payment method and usually take 5–10 business days.","Sí. Puedes devolver los artículos sin abrir en su empaque original dentro de los 30 días posteriores a la entrega. Pídenos instrucciones antes de enviarlos. El reembolso aprobado se realiza al método de pago original y suele tardar de 5 a 10 días hábiles.")],
      [3,tr("Does Base 13 come assembled?","¿Base 13 viene armada?"),
       tr("The assembled figure comes without a stand. The DIY kit needs assembly and includes a stand and extra hands. Check the selected format and contents before adding it to your bag.","La figura armada está lista para posar y viene sin soporte. El kit para armar incluye soporte y manos adicionales. Revisa la presentación y el contenido antes de agregarla a tu bolsa.")],
      [3,tr("Can I choose the colors in a bundle?","¿Puedo elegir los colores de un pack?"),
       tr("Preset packs contain the colors shown in their description. Where a kit lets you mix colors, choose each slot and review the list and total before adding it. Each custom kit is priced individually.","Los packs prediseñados traen los colores de la descripción. Cuando un kit permita combinar colores, elige cada espacio y revisa la lista y el total antes de agregarlo. Cada kit personalizado se cobra por separado.")],
      [3,tr("How should I pose and care for a figure?","¿Cómo cuido y coloco la figura?"),
       tr("Hold the parts on both sides of a joint and move it gently. Stop if it resists. Follow the assembly guide, wipe with a soft cloth and keep loose pieces together.","Sujeta las piezas a ambos lados de la articulación y muévela con cuidado. Si se atora, no la fuerces. Sigue la guía de armado, limpia con un paño suave y guarda las piezas sueltas juntas.")],
      [3,tr("What age is each figure for?","¿Para qué edad es cada figura?"),
       tr("Check the exact item and the warnings on its packaging with an adult. Age guidance varies by model. Keep small parts away from young children.","Revisa con un adulto el producto y las advertencias del empaque. La edad recomendada varía según el modelo. Mantén las piezas pequeñas fuera del alcance de los niños pequeños.")]
    ];
    return lead(tr("Frequently asked questions","Preguntas frecuentes"),"",tr("Shop help","Ayuda de la tienda"))+
      `<div class="answer-tools"><label>${glyph("find")}<input type="search" id="answer-search" autocomplete="off" maxlength="80" aria-label="${tr("Search answers","Buscar respuestas")}" placeholder="${tr("Search shipping, returns, colors…","Busca envíos, cambios, colores…")}"></label>
        <div role="group" aria-label="${tr("Topics","Temas")}">${[tr("All","Todo"),...groups].map((name,i)=>`<button type="button" data-topic="${i-1}" aria-pressed="${!i}">${name}</button>`).join("")}</div>
        <p class="answer-count" role="status" aria-live="polite"></p></div>
      <div class="pages-faq">${answers.map(([id,q,a])=>`<details data-answer="${id}"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`+
      link("feedback",tr("Still need help? Contact us","¿Necesitas ayuda? Contáctanos")+' →',"pages-more");
  }
  function findAnswers(topic){
    const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const field=$("#answer-search");
    if(!field)return;
    const words=norm(field.value).trim().split(/\s+/),selected=topic?.dataset.topic??$(".answer-tools [aria-pressed=true]")?.dataset.topic;
    let n=0;
    for(const chip of content.querySelectorAll("[data-topic]"))chip.setAttribute("aria-pressed",String(chip.dataset.topic===selected));
    for(const el of content.querySelectorAll("details[data-answer]")){
      const text=norm(el.textContent);
      el.hidden=(selected!=="-1"&&selected!==el.dataset.answer)||!words.every(w=>text.includes(w));
      if(!el.hidden)n++;
    }
    $(".answer-count").textContent=n===1?tr("1 answer","1 respuesta"):n?tr(n+" answers",n+" respuestas",n+" respostas"):tr("No match. Try another word or contact us below.","Sin resultados. Prueba otra palabra o escríbenos aquí abajo.");
  }
  content.addEventListener("input",e=>{if(e.target.id==="answer-search")findAnswers()});
  function contact(clips){
    if(!clips)return '<div class="help-contact">'+lead(tr("Help & contact","Ayuda y contacto"),"",tr("Customer support","Atención al cliente"))+services.composer()+api.help.actions()+'</div>';
    return services.lesson(link,lead);
  }
  function account() {
    const select = (key,label,options,v)=>`<label>${label}<select id="member-${key}">${options.map(([k,text])=>`<option value="${escape(k)}"${v===k?" selected":""}>${escape(text)}</option>`).join("")}</select></label>`;
    const url=setup.accountBase+"/"+lang()+"/account";
    return `<div class="account-box">
      <div class="account-top"><div>${kicker(tr("MISIÓN13 account","Cuenta MISIÓN13"))}<h1 tabindex="-1">${memberName?escape(memberName):tr("Your account","Tu cuenta")}</h1></div>
      ${core.isMember()?`<button type="button" class="pages-quiet" data-member-logout>${tr("Sign out","Cerrar sesión")}</button>`:
        `<div class="account-actions"><button type="button" class="cta" data-member-mode="login">${tr("Sign in","Iniciar sesión")}</button><button class="pages-quiet" type="button" data-member-mode="register">${tr("Create account","Crear cuenta")}</button></div>`}</div>
      ${services.orderPanel?.()||""}
      <a class="account-orders" href="${escape(url)}"${external}><div><h2>${tr("Order history","Historial de pedidos")}</h2><p>${tr("View orders on Shopify","Ver pedidos en Shopify")}</p></div><span aria-hidden="true">↗</span></a>
      ${services.accountGift?.(link)||""}
      <a class="account-saved" href="${escape(categoryHref("saved"))}" data-browse="saved">
        ${glyph("saved")} <span>${tr("Saved in this browser","Guardados en este navegador")}</span><strong data-local-total>${localSavedCount()}</strong> ${glyph("next")}</a>
      <div class="account-options">${select("language",tr("Language","Idioma"),[["en","English"],["es","Español"],["pt","Português (Brasil)"]],lang())}
      ${select("currency",tr("Currency","Moneda"),markets.map(c=>[c,c]),currency())}</div></div>`;
  }
  const renderers={videos,faq,account,...extra?.renderers,"fan-clips":()=>contact(true),feedback:()=>contact(false)};
  function announce(page){
    document.dispatchEvent(new CustomEvent("m13:page",{detail:{page,lang:lang()}}));
  }
  // Query routes remain valid at the same protected entry path, including on
  // reload. Product / bag fragments remain exclusively owned by first-drop.
  function readPage() {
    const url=new URL(location.href), frag=url.hash.slice(1);
    const oldPage=destinations.includes(frag)?frag:["squad","experience-lab","links","top"].includes(frag)?"shop":null;
    const requested=oldPage||url.searchParams.get("page")||"shop";
    const product=frag.startsWith("new-")||["pack-builder","collection","anime","factory","drafts"].includes(frag);
    const page=!product&&destinations.includes(requested)?requested:"shop";
    if(oldPage||(page!=="shop"&&frag==="new"))url.hash="";
    if(page==="shop")url.searchParams.delete("page");else url.searchParams.set("page",page);
    url.searchParams.set("lang",lang());url.searchParams.set("currency",currency());
    if(url.href!==location.href)history.replaceState(history.state,"",url.pathname+url.search+url.hash);
    return page;
  }
  const filters=$("#filters"),shelves=["figures","packs","gear","anime","saved"];
  // The shared grid uses the same placeholder for an empty wishlist and for
  // no stock. Only invite shoppers to save an item on the Saved tab.
  const grid=$("#grid");
  function labelEmptyGrid(){
    const note=grid.querySelector(":scope > .empty");
    if(!note)return;
    const active=filters.querySelector('[aria-pressed="true"]')?.dataset.filter;
    if(active==="saved"){
      note.textContent=tr("Tap the heart on a figure to save it in this browser.","Toca el corazón de una figura para guardarla en este navegador.");
    }else if(["all","figures","packs","gear","anime"].includes(active)){
      note.textContent=active==="all"
        ?tr("No items are available right now. Please check back later.","Por ahora no hay productos disponibles. Vuelve más tarde.")
        :tr("No items are available in this category right now. Try another category.","Por ahora no hay productos en esta categoría. Prueba con otra.");
    }
  }
  new MutationObserver(labelEmptyGrid).observe(grid,{childList:true});
  labelEmptyGrid();
  // Removing a saved card also removes its focused heart from the document.
  grid.addEventListener("click",e=>{
    const pressed=e.target.closest?.("button[data-wish]");
    if(!pressed||!filters.querySelector('[data-filter="saved"][aria-pressed="true"]'))return;
    const hearts=()=>[...grid.querySelectorAll("button[data-wish]")];
    const at=hearts().indexOf(pressed),keyboard=e.detail===0;
    requestAnimationFrame(()=>{
      if(dialog.open||current!=="shop"||document.activeElement!==document.body)return;
      const left=hearts();
      if(!keyboard&&left.length)return;
      const target=left[Math.min(at,left.length-1)]||filters.querySelector('[data-filter="saved"]');
      if(!target)return;
      target.focus({preventScroll:true});
      const box=target.getBoundingClientRect();
      if(keyboard&&(box.top<header.getBoundingClientRect().bottom||box.bottom>window.innerHeight))target.scrollIntoView({block:"center",behavior:"instant"});
    });
  });
  // Keep the existing catalog's orderability checks, options, prices and event
  // delegation. Each real item appears once. The only extra tile links to the
  // built-in preset pack picker and has no independent price or add action.
  const rackPositions=new Map();
  const shelfObserver=typeof ResizeObserver==="undefined"?null:new ResizeObserver(entries=>{
    for(const {target} of entries)if(target.isConnected)measureShelf(target);
  });
  const groupLabel=key=>({
    all:tr("All items","Todo"),featured:tr("Featured","Destacados"),figures:tr("Figures","Figuras"),
    anime:tr("Legends","Leyendas"),packs:tr("Bundles","Packs"),gear:tr("Accessories","Accesorios"),
    shadow:tr("Shadow squad","Escuadrón sombra"),saved:tr("Saved","Guardados")
  })[key];
  const enabledFilter=id=>Array.from(filters.querySelectorAll("button[data-filter]")).find(b=>b.dataset.filter===id);
  const viewFor=slug=>slug==="anime"?"legends":slug;
  const categoryHref=key=>{
    const u=new URL(href("shop","new"),location.origin);
    if(key!=="all")u.searchParams.set("collection",viewFor(key));
    return u.pathname+u.search+u.hash;
  };
  // Read the storefront's own current count, including changes while storage
  // is disabled. Never combine this browser's list with aggregate picks.
  function localSavedCount(){
    const text=enabledFilter("saved")?.textContent||"";
    return Number(text.match(/\d+\s*$/)?.[0])||0;
  }
  function savedName(){
    const n=localSavedCount();
    return groupLabel("saved")+(n?" ("+n+")":"");
  }
  let catalogMarkup="";
  function syncCatalogLinks(){
    const links=nav.querySelector("#catalog-links");
    if(!links)return;
    const items=["all","figures","packs","anime","gear","saved"].filter(id=>enabledFilter(id));
    const next=items.map(id=>`<a href="${escape(categoryHref(id))}" data-browse="${id}">${id==="saved"?savedName():groupLabel(id)}${glyph(id==="saved"?"saved":"next")}</a>`).join("");
    if(next!==catalogMarkup||!links.firstChild){
      links.innerHTML=next;
      catalogMarkup=next;
    }
  }
  // The grid observer moves the first figure into (or out of) a tall sticky
  // scene. Scrolling before that mutation lands midway down short collections.
  // Only finish the most recent navigation, after layout and before paint.
  let pendingCatalog=0;
  function alignCatalog(){
    const destination=location.href;
    cancelAnimationFrame(pendingCatalog);
    pendingCatalog=requestAnimationFrame(()=>{
      if(location.href!==destination||current!=="shop"||dialog.open)return;
      const target=filters.querySelector('[data-filter][aria-pressed="true"]');
      centerFilter(target);
      catalog.scrollIntoView({block:"start",behavior:"instant"});
      history.replaceState({...history.state,pagesY:window.scrollY},"",destination);
    });
  }
  function visitCategory(key){
    if(!enabledFilter(key))key="all";
    const url=categoryHref(key);
    if(location.pathname+location.search+location.hash!==url){
      history.replaceState({...history.state,pagesY:window.scrollY},"",location.href);
      history.pushState({pagesY:0},"",url);
    }
    toggleMenu(false);renderPage();
    catalog.focus({preventScroll:true});
    alignCatalog();
  }
  function measureShelf(row){
    const area=row.closest(".catalog-group");
    if(!area)return;
    const max=row.scrollWidth-row.clientWidth,pos=row.scrollLeft;
    area.querySelector("[data-slide=prev]").disabled=pos<2;
    area.querySelector("[data-slide=next]").disabled=max-pos<2;
    area.querySelector(".shelf-controls").hidden=max<2;
    row.tabIndex=max>1?0:-1;
    area.classList.toggle("has-more",max-pos>1);
    area.classList.toggle("has-earlier",pos>1);
    if(row.clientWidth)rackPositions.set(row.id,pos);
  }
  function jumpShelf(row,direction){
    const stops=Array.from(row.children,card=>Math.round(card.getBoundingClientRect().left-row.getBoundingClientRect().left+row.scrollLeft));
    const stop=direction>0?stops.find(x=>x>row.scrollLeft+4):stops.reverse().find(x=>x<row.scrollLeft-4);
    row.scrollTo({left:stop??(direction>0?row.scrollWidth:0),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  function fillShelf(id,cards){
    const section=document.createElement("section"),name=groupLabel(id);
    section.className="catalog-group";section.dataset.shelf=id;
    const heading="shelf-title-"+id,rowId="shelf-"+id;
    section.setAttribute("aria-labelledby",heading);
    section.innerHTML=`<div class="shelf-heading"><h2 id="${heading}">${name}</h2>
      <div class="shelf-controls" hidden>${["prev","next"].map(nav=>`<button type="button" aria-label="${name} · ${nav==="prev"?tr("Previous","Anterior"):tr("Next","Siguiente")}" aria-controls="${rowId}" data-slide="${nav}">${glyph(nav)}</button>`).join("")}</div></div>
      <div id="${rowId}" role="group" aria-labelledby="${heading}" class="shelf-items"></div>`;
    const row=section.querySelector(".shelf-items");
    row.append(...cards);
    grid.append(section);
    if(id==="packs"&&cards.some(c=>c.dataset.packOption)){
      const browse=document.createElement("a");
      browse.href=categoryHref("packs");browse.dataset.browse="packs";browse.className="all-packs";
      browse.textContent=tr("All sets","Todos los packs");
      section.querySelector(".shelf-heading h2").after(browse);
    }
    row.addEventListener("scroll",()=>measureShelf(row),{passive:true});
    row.addEventListener("keydown",e=>{
      if(e.target!==row||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();
      if(e.key==="Home"||e.key==="End")row.scrollLeft=e.key==="Home"?0:row.scrollWidth;
      else jumpShelf(row,e.key==="ArrowRight"?1:-1);
    });
    section.querySelectorAll("[data-slide]").forEach(b=>b.addEventListener("click",()=>jumpShelf(row,b.dataset.slide==="next"?1:-1)));
    row.scrollLeft=rackPositions.get(row.id)||0;
    measureShelf(row);
    shelfObserver?.observe(row);
  }
  function packOptions(compact){
    const packs=api.byId.get("new-multicolor");
    if(!packs||!enabledFilter("packs"))return [];
    const options=packs.choices.filter(v=>v.count&&v.photo&&api.lineLimit(packs,v.code))
      .sort((a,b)=>a.count-b.count);
    const [fee,threshold,dec]=setup.rates[currency()],scale=10**dec,seen=new Set();
    const result=[];
    for(const v of options){
      if(compact&&seen.has(v.count))continue;
      seen.add(v.count);
      const q=api.quoteItem(packs,v.code);
      const basis=Math.round(q.finalPrice*scale)+(setup.shopifyPromoSynced&&setup.memberRule==="repeat-v1"?Math.round((q.emailOff||0)*scale):0);
      const ship=basis<Math.round(threshold*scale)?fee:0;
      const shipText=ship?tr("Est. shipping +","Envío est. +")+api.money(ship):tr("Est. free shipping","Envío gratis estimado");
      const button=document.createElement("button");
      button.type="button";button.className="bundle-option";button.dataset.packOption=v.code;
      const description=v.description?.[lang()]||"";
      const formats=tr(" kits to build"," kits para armar");
      const palette={"2":["clear","ice"],"3":["red","black","glow"],mono:["black","white","gray"],mix:["split","red","white"]}[v.code];
      const dots=palette?`<i class="bundle-colors" aria-hidden="true">${palette.map(hue=>`<i class="sw-${hue}"></i>`).join("")}</i>`:"";
      const sample=["2","3"].includes(v.code)?`<span class="one-shown">${tr("1 of "+v.count+" shown","1 de "+v.count+" en foto","1 de "+v.count+" na foto")}</span>`:"";
      const price=api.money(q.finalPrice);
      button.innerHTML=`<span class="bundle-visual"><img width="320" height="320" src="${escape(v.photo)}" alt="" loading="lazy" decoding="async">
        <span aria-hidden="true">×${v.count}</span></span>
        <span class="bundle-info">
          <small>${v.count}${formats}</small><strong>${escape(v.label[lang()])}</strong>
          ${dots}<span>${escape(description)}</span>${sample}
        </span>
        <span class="bundle-bill"><span class="bundle-price">${price}${q.regular>q.finalPrice?`<s>${api.money(q.regular)}</s>`:""}</span>
          ${Number.isFinite(q.memberPrice)?`<span class="member-hint">${tr("Member","Miembro","Membro")} <b>${api.money(q.memberPrice)}</b></span>`:""}
          <span>${shipText}</span></span>
        <b>${tr("View set","Ver pack")} ${glyph("next")}</b>`;
      result.push(button);
    }
    return result;
  }
  // A format change replaces the product tile. Keep only a catalog ID and
  // which of its two buttons opened the sheet, never a detached DOM node.
  let lastPack="",lastItem="",lastChoice="",fromOptions=false,packY=0;
  function rememberOrigin(state){
    if(!state?.dropPanel)return;
    const {preset,openedY,tile,options}=state;
    const validY=Number.isFinite(openedY)&&openedY>=0;
    lastPack=validY&&api.byId.get("new-multicolor")?.choices?.some(v=>v.code===preset)?preset:"";
    lastItem=!lastPack&&validY&&api.byId.has(tile)?tile:"";
    lastChoice=lastItem&&typeof state.choice==="string"&&/^new-[a-z0-9-]+(?:~[a-z0-9.-]+)?$/.test(state.choice)?state.choice:"";
    fromOptions=!!lastItem&&options===true;
    packY=lastPack||lastItem?openedY:0;
  }
  rememberOrigin(history.state);
  const packOrigin=()=>lastPack?{preset:lastPack,openedY:packY}:lastItem?{tile:lastItem,choice:lastChoice,options:fromOptions,openedY:packY}:{};
  const priorPackY=()=>lastPack||lastItem?packY:null;
  main.addEventListener("click",event=>{
    if(dialog.open)return;
    const option=event.target.closest?.("button[data-pack-option],button[data-detail]");
    lastPack=option?.dataset.packOption||"";
    lastItem=option?.dataset.detail||"";
    lastChoice=option?.dataset.openChoice||"";
    fromOptions=!!option?.classList.contains("lead-options");
    packY=window.scrollY;
  },true);
  function findTile(id,options,choice){
    const base=[setup.baseId,"new-figure-kit","new-multicolor"];
    const cards=[...leadCard.querySelectorAll("button.card[data-detail]"),...grid.querySelectorAll("button.card[data-detail]")];
    if(choice)return cards.find(b=>b.dataset.openChoice===choice)||
      filters.querySelector('[data-filter="saved"][aria-pressed="true"]');
    const tile=cards.find(b=>b.dataset.detail===id)||(base.includes(id)&&cards.find(b=>base.includes(b.dataset.detail)));
    if(tile)return options&&leadCard.contains(tile)?leadCard.querySelector(".lead-options")||tile:tile;
    // If the last entry was unsaved from the Saved view, its tile no longer exists.
    return filters.querySelector('[data-filter="saved"][aria-pressed="true"]');
  }
  // The original hash router restores one Y position when leaving a panel.
  // Clamp that same scroll once, after the filtered catalog has rebuilt.
  function packScroll(requested,top,height,head,foot,screen){
    const start=Math.max(0,top-head-12);
    const end=Math.max(0,top+height+foot+12-screen);
    return Math.min(start,Math.max(requested,end));
  }
  function returnToPack(y){
    const code=lastPack,item=lastItem,choice=lastChoice,options=fromOptions;
    lastPack=lastItem=lastChoice="";fromOptions=false;
    if(!(code||item)||current!=="shop"||dialog.open||history.state?.dropPanel)return false;
    const pack=code?[...grid.querySelectorAll("[data-pack-option]")].find(el=>el.dataset.packOption===code):findTile(item,options,choice);
    const active=document.activeElement;
    // Back may close the modal one animation frame before the browser blurs
    // its last button. Preserve intentional focus elsewhere on the page.
    if(!pack||(![document.body,catalog,pack].includes(active)&&!dialog.contains(active)&&
      !(item&&active?.dataset?.detail===item&&grid.contains(active))&&
      !(item&&leadCard.contains(active)&&leadCard.contains(pack)&&active.matches("[data-detail]"))))return false;
    const shelf=pack.closest(".shelf-items");
    if(shelf){
      const r=shelf.getBoundingClientRect(),tile=pack.getBoundingClientRect();
      if(tile.left<r.left-1||tile.right>r.right+1)
        shelf.scrollTo({left:shelf.scrollLeft+tile.left-r.left,behavior:"instant"});
    }
    const rect=pack.getBoundingClientRect(),mobile=$("#mobile-cart");
    const foot=getComputedStyle(mobile).position==="fixed"?mobile.getBoundingClientRect().height:0;
    const dest=packScroll(y,rect.top+window.scrollY,rect.height,Math.ceil(header.getBoundingClientRect().height),Math.ceil(foot),innerHeight);
    window.scrollTo({top:dest,behavior:"instant"});
    pack.focus({preventScroll:true});
    return true;
  }
  function presentFirst(cards,browsing){
    const first=browsing?cards.find(c=>c.id===setup.baseId)||cards.find(c=>c.id==="new-figure-kit"||c.id==="new-multicolor"):null;
    const anchor=first?.id;
    const open=first&&first.querySelector("button.card[data-detail]");
    const photo=open?.querySelector(".picture > img, .picture > .trio-pics");
    const title=open?.querySelector(".desc strong");
    const buy=first&&first.querySelector("button[data-add]:not(:disabled)");
    const save=first&&first.querySelector("button[data-wish]");
    const prev=leadCard.querySelector("button:focus,a:focus");
    const focus=prev?.classList.contains("wish")?".wish":prev?.classList.contains("card")?".card":prev?.hasAttribute("data-add")?"[data-add]":prev?.classList.contains("lead-options")?".lead-options":null;
    leadCard.replaceChildren();leadCard.hidden=true;
    if(!photo||!title||!save||!buy||open.dataset.detail!==anchor||!buy.dataset.add.startsWith(anchor+"~"))return;
    cards.splice(cards.indexOf(first),1);
    const copy=open.querySelector(".desc"),tile=first.querySelector(".tile");
    const heading=document.createElement("h1");
    heading.id="lead-title";heading.textContent=title.textContent;
    title.replaceWith(heading);
    const selection=copy.querySelector(":scope > span")?.textContent||"";
    const built=anchor===setup.baseId;
    const scene=built&&buy.dataset.add===anchor+"~red"&&photo.getAttribute("src")==="/assets/squad-red.jpg";
    const detail=copy.querySelector(":scope > span");
    const contents=built?tr("No stand included","Sin soporte"):anchor==="new-figure-kit"?tr("Stand included","Con soporte"):"";
    if(detail&&contents)detail.append(" · "+contents);
    if(scene){
      const original=photo.getAttribute("src");
      photo.dataset.final="red";
      photo.addEventListener("error",()=>{
        photo.removeAttribute("data-final");
        photo.parentElement?.querySelector(".art-note")?.remove();
        photo.src=original;
      },{once:true});
      photo.src="/assets/assembly-red-final.webp?v=gaze8";
      const marker=document.createElement("span");
      marker.className="art-note";marker.textContent=tr("3D view","Vista 3D");photo.after(marker);
    }
    const details=anchor==="new-multicolor"?tr("Bundle options","Ver opciones"):scene?tr("Photos & colors","Fotos y colores"):tr("Details & colors","Detalles y colores");
    open.setAttribute("aria-label",[details,heading.textContent,selection,contents].filter(Boolean).join(" · "));
    if(photo.tagName==="IMG"){photo.loading="eager";photo.fetchPriority="high"}
    const run=document.createElement("div");run.className="rig-run";
    const mount=document.createElement("div");mount.className="rig-hinge";
    const caption=document.createElement("div");caption.className="rig-caption";caption.setAttribute("aria-hidden","true");
    caption.innerHTML=`<span>${tr("Scroll to assemble","Desliza para armar")} <i>↓</i></span><span>${tr("Product photo","Foto del producto")}</span><b></b>`;
    mount.append(open,save,caption);run.append(mount);
    const sheet=document.createElement("div");sheet.className="lead-offer";
    const options=document.createElement("button");
    options.type="button";options.className="lead-options";options.dataset.detail=anchor;
    options.innerHTML=details+" "+glyph("next");
    sheet.append(copy,options,tile);
    first.replaceChildren(run,sheet);
    const top=document.createElement("div");top.className="lead-jump";
    const savedLink=localSavedCount()?`<a href="${escape(categoryHref("saved"))}" data-browse="saved">${glyph("saved")} ${savedName()}</a>`:`<b>${groupLabel("featured")}</b>`;
    top.innerHTML=`${savedLink}<a data-browse="all" href="${escape(categoryHref("all"))}">${tr("Browse all","Ver catálogo")} ${glyph("next")}</a>`;
    leadCard.setAttribute("aria-labelledby","lead-title");
    leadCard.append(top,first);
    leadCard.hidden=false;
    if(scene)run.dataset.portrait="base";
    if(focus&&!dialog.open&&current==="shop")leadCard.querySelector(focus)?.focus({preventScroll:true});
  }
  function arrangeCatalog(){
    if(grid.querySelector(":scope>.catalog-group"))return;
    shelfObserver?.disconnect();
    const active=filters.querySelector('[aria-pressed="true"]');
    if(!active)return;
    const currentFilter=active.dataset.filter;
    const legend=enabledFilter("anime");
    if(legend)legend.textContent=groupLabel("anime");
    if(currentFilter==="anime"){
      const label=$("#heading h2")?.firstChild;
      if(label?.nodeType===3)label.textContent=groupLabel("anime")+" ";
    }
    syncCatalogLinks();
    const localTotal=content.querySelector("[data-local-total]");
    if(localTotal)localTotal.textContent=String(localSavedCount());
    filters.setAttribute("aria-label",tr("Catalog filters","Filtros del catálogo"));
    const cards=Array.from(grid.querySelectorAll(":scope>article"));
    const browsing=currentFilter==="all"&&cards.length>0&&!core.isDebug();
    grid.classList.toggle("shelves",browsing);
    catalog.classList.toggle("catalog-home",browsing);
    for(const card of cards){
      const item=api.byId.get(card.dataset.savedItem||card.id);
      if(!item)continue;
      const label=card.querySelector(".desc strong")?.textContent;
      const add=card.querySelector("button[data-add]");
      if(label&&add)add.setAttribute("aria-label",add.textContent.trim()+" · "+label+" · "+(card.querySelector(".desc>span")?.textContent||""));
      if(item.type==="packs"||item.id==="new-multicolor")card.dataset.bundle="";
      if(card.id==="new-clone-8"&&add?.dataset.add==="new-clone-8~gray"&&!add.disabled&&
        card.querySelector('.finish-photo image[href="/assets/drop-photo-clone-gray.webp"]')){
        card.dataset.grayArt="";
        const picture=card.querySelector(".card .picture");
        if(picture&&!picture.querySelector(".gray-final")){
          const still=new Image(),note=document.createElement("span");
          still.className="gray-final";still.alt="";still.loading="lazy";still.decoding="async";
          note.className="art-note";note.textContent=tr("3D illustration","Ilustración 3D");
          still.onerror=()=>{delete card.dataset.grayArt;still.remove();note.remove()};
          still.src="/assets/assembly-gray-final.webp?v=2";
          picture.append(still,note);
        }
      }
    }
    presentFirst(cards,browsing);
    services.picks?.redraw();
    if(!browsing){
      const bundle=cards.find(c=>c.id==="new-multicolor");
      if(currentFilter==="packs"&&!core.isDebug()&&bundle){
        const options=packOptions(false);
        if(options.length){
          bundle.replaceWith(...options);
          const count=$("#heading h2 sup");
          if(count)count.textContent=String(cards.length-1+options.length);
          catalogUpdates.takeRecords();
        }
      }
      return;
    }
    const focused=grid.contains(document.activeElement)?document.activeElement:null;
    const grouped={anime:[],packs:[],featured:[],shadow:[],gear:[]};
    for(const card of cards){
      const item=api.byId.get(card.id);
      const key=item?.type==="anime"?"anime":item?.type==="packs"?"packs":item?.type==="gear"?"gear":
        ["new-cloak","new-silver-knight","new-filo-oscuro","new-spider-mech"].includes(card.id)?"shadow":"featured";
      if((card.id==="new-prototype-1006"||item?.arrivalSearch)&&card.closest("#shelf-arrivals"))continue;
      grouped[key].push(card);
    }
    if(!cards.some(c=>c.id==="new-multicolor"))grouped.packs.unshift(...packOptions(true));
    for(const [id,row] of Object.entries(grouped))if(row.length)fillShelf(id,row);
    // Do not process our own card moves as a new list. This also handles a
    // region with a single available figure and no remaining horizontal rows.
    catalogUpdates.takeRecords();
    if(focused&&focused.isConnected)focused.focus({preventScroll:true});
  }
  const catalogUpdates=new MutationObserver(arrangeCatalog);
  catalogUpdates.observe(grid,{childList:true});
  if(!shelfObserver)window.addEventListener("resize",()=>grid.querySelectorAll(".shelf-items").forEach(measureShelf));
  document.addEventListener("click",e=>{
    const link=e.target.closest?.("a[data-browse]");
    if(!link||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();visitCategory(link.dataset.browse);
  });
  // Preserve the section URL even when the underlying item renderer resets
  // the fragment. Existing external #anime and #pack-builder links still work.
  let restoring=false;
  function centerFilter(active){
    if(!active)return;
    const box=filters.getBoundingClientRect(),pill=active.getBoundingClientRect();
    const x=pill.left-box.left+filters.scrollLeft, w=filters.clientWidth;
    // Keep the first chips whole when this category already fits on screen.
    if(x+pill.width+8<=w){filters.scrollLeft=0;return}
    if(filters.scrollWidth-x+8<=w){filters.scrollLeft=filters.scrollWidth;return}
    filters.scrollLeft=x-(w-pill.width)/2;
  }
  // Late font and scrollbar changes can clip the active chip on a deep link.
  // Reposition only on layout or content changes, never while the user swipes.
  function revealActiveFilter(){
    if(current!=="shop"||!filters.clientWidth)return;
    const active=filters.querySelector('button:focus')||filters.querySelector('button[aria-pressed="true"]');
    if(!active)return;
    const rail=filters.getBoundingClientRect(),r=active.getBoundingClientRect();
    if(r.left<rail.left||r.right>rail.right)centerFilter(active);
  }
  if(typeof ResizeObserver!=="undefined"){
    const chips=new ResizeObserver(revealActiveFilter);
    const watchChips=()=>{
      chips.disconnect();
      chips.observe(filters);
      for(const node of filters.children)chips.observe(node);
    };
    watchChips();
    new MutationObserver(watchChips).observe(filters,{childList:true});
  }else window.addEventListener("resize",revealActiveFilter);
  document.fonts?.ready?.then(revealActiveFilter);
  filters.addEventListener("click",e=>{
    const filter=e.target.closest("button[data-filter]")?.dataset.filter;
    if(restoring||!filter||!["all",...shelves].includes(filter))return;
    const url=categoryHref(filter);
    if(location.pathname+location.search+location.hash!==url){
      history.replaceState({...history.state,pagesY:window.scrollY},"",location.href);
      history.pushState({pagesY:window.scrollY},"",url);
    }
  });
  window.addEventListener("click",e=>{
    const filter=e.target.closest?.("button[data-filter]")?.dataset.filter;
    if(restoring||!filter||!e.composedPath().includes(filters)||!["all",...shelves].includes(filter))return;
    history.replaceState({pagesY:window.scrollY},"",categoryHref(filter));
    alignCatalog();
  });
  function restoreShelf(){
    const url=new URL(location.href),key=url.searchParams.get("collection");
    if(dialog.open||url.hash&&!/^#(?:new(?:-.*)?|collection|bag)$/.test(url.hash))return;
    const id=key==="legends"?"anime":key;
    const target=shelves.includes(id)&&enabledFilter(id)?id:"all", button=enabledFilter(target);
    if(!button||button.getAttribute("aria-pressed")==="true")return;
    const prior=history.state;
    restoring=true;
    try{button.click()}finally{restoring=false;history.replaceState(prior,"",url.href)}
    centerFilter(enabledFilter(target));
  }
  function renderPage() {
    const page=readPage(), shopping=page==="shop";
    const key=JSON.stringify([page,lang(),currency(),page==="account"||page==="fan-clips"||extra?.renderers[page]?memberName:""]);
    const changing=current!==page;
    // The base sign-in dialog may have just finished returning to #account.
    // Normalize its temporary account view before displaying our own page.
    const legacy=$("#member-account-page");
    if(legacy){ legacy.remove(); document.body.classList.remove("on-member-page"); }
    if(changing || !mounted || legacy) {
      hero.hidden=catalog.hidden=links.hidden=!shopping;
      content.hidden=shopping;footer.hidden=false;
      document.body.dataset.page=page;
      $("#sticky-cart").hidden=$("#mobile-cart").hidden=!shopping;
    }
    if(key!==stamp || legacy){
      services.close();
      if(shopping)content.replaceChildren();
      else content.innerHTML=`<section class="page-sheet page-${page}" aria-label="${escape(names()[page])}">${renderers[page]()}</section>`;
      stamp=key;services.mount();
      if(mounted&&changing && !dialog.open)main.focus({preventScroll:true});
    }
    document.title="MISIÓN13 · "+titleFor(page);
    const credit=$("#credit"),note=tr("MISIÓN13 adapted the pose, colors and animation of the Base 13 model.","MISIÓN13 adaptó la pose, los colores y la animación del modelo Base 13.");
    if(credit&&credit.textContent!==note)credit.textContent=note;
    for(const a of document.querySelectorAll("[data-page-link]")){
      a.href=href(a.dataset.pageLink);
      if(a.dataset.pageLink===page&&!a.classList.contains("mark"))a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    const watch=hero.querySelector('a[href="#videos"]');
    if(watch){watch.textContent=tr("Videos","Videos");watch.href=href("videos");watch.dataset.pageLink="videos";}
    const browse=hero.querySelector('a[href="#new"],a[data-catalog-link]');
    if(browse){browse.href=href("shop","new");browse.dataset.catalogLink="";}
    const label=$("#preview-label");
    label.classList.toggle("off-shop",!shopping&&!core.isDebug());
    const bag=$("#bag");bag.title=bag.getAttribute("aria-label")||tr("Cart","Carrito");
    const side=$("#sticky-cart");side.setAttribute("aria-label",tr("Shopping cart","Carrito"));
    if(changing)toggleMenu(false);
    current=page;
    if(shopping&&(changing||!location.hash||location.hash==="#new"||location.hash.startsWith("#new-")))restoreShelf();
    if(changing&&shopping)measureHeader();
    if(!mounted){mounted=true;fx=startMotion({api,main,leadCard});}
    if(changing||fx?.locale!==lang())announce(page);
    return false;
  }
  function navigate(page,{replacePanel=false,toCatalog=false}={}) {
    if(!destinations.includes(page))return;
    const target=href(page,toCatalog?"new":"");
    if(location.pathname+location.search+location.hash!==target) {
      if(replacePanel)history.replaceState({pagesY:0},"",target);
      else {
        // After leaving Shop, the opening passage is retired for this visit.
        const travel=current==="shop"&&page!=="shop"?($("#opening-travel")?.offsetHeight||0):0;
        history.replaceState({...history.state,pagesY:Math.max(0,window.scrollY-travel)},"",location.href);
        history.pushState({pagesY:0},"",target);
      }
    }
    toggleMenu(false);renderPage();
    if(toCatalog){
      catalog.focus({preventScroll:true});
      alignCatalog();
      return;
    }
    window.scrollTo({top:0,behavior:"instant"});
    main.focus({preventScroll:true});
  }
  document.addEventListener("click",e=>{
    const back=e.target.closest?.("button[data-back]");
    if(back&&current!=="shop"&&back.closest("dialog .checkout, dialog .member-panel")){
      // X and Escape dismiss in place. Continue shopping returns to the store.
      returnToShop=true;
    }
    const a=e.target.closest?.("a[data-page-link],a[data-catalog-link]");
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    if(helpDialog?.open&&a.closest("#store-help")===helpDialog)helpDialog.close();
    if(a.hasAttribute("data-catalog-link"))navigate("shop",{toCatalog:true});
    else navigate(a.dataset.pageLink);
  });
  window.addEventListener("popstate",e=>{
    // A product history transition is handled by the existing hash router.
    rememberOrigin(e.state);
    const old=current;
    renderPage();
    // A page change can modify both search and fragment with no hashchange.
    // Restore a direct Help arrival, and close it again on Forward.
    if(helpDialog){
      if(location.hash==="#help"){
        if(!helpDialog.open)$("#help-button")?.click();
      }else if(helpDialog.open)helpDialog.close();
    }
    if(old!==current||(!dialog.open&&current==="shop"&&location.hash==="#new")){
      const destination=current;
      requestAnimationFrame(()=>{
        if(destination!==current||dialog.open||lastPack||lastItem)return;
        if(old===current&&location.hash==="#new")catalog.scrollIntoView({block:"start",behavior:"instant"});
        else if(Number.isFinite(e.state?.pagesY))window.scrollTo({top:e.state.pagesY,behavior:"instant"});
        else if(current==="shop"&&location.hash==="#new")catalog.scrollIntoView({block:"start",behavior:"instant"});
        else window.scrollTo({top:0,behavior:"instant"});
      });
    }
  });
  // A dialog opened locally pushes a history entry. Its stock close button
  // then replaces that entry with #new. Consuming just that entry keeps Back
  // and Forward meaningful. Direct arrivals and Escape use the normal router.
  let closingPanel="";
  dialog.addEventListener("beforetoggle",e=>{
    closingPanel=e.newState==="closed"&&history.state?.dropPanel===true&&/^#(?:bag$|new-)/.test(location.hash)
      ?location.hash:"";
  });
  dialog.addEventListener("close",()=>{
    const panelHash=closingPanel;
    closingPanel="";
    const resetByShop=!dialog.open&&/^#(?:new|anime|factory|drafts|debug_hidden)$/.test(location.hash);
    const pushed=Boolean(panelHash&&resetByShop&&!history.state?.dropPanel);
    if(returnToShop){
      returnToShop=false;
      if(!dialog.open){navigate("shop",{replacePanel:pushed});return;}
    }
    if(pushed){
      history.replaceState({dropPanel:true,...packOrigin()},"",location.pathname+location.search+panelHash);
      history.back();
      return;
    }
    // Dismissing a purchase panel can replace #bag with #new. On a content
    // page the shop anchor has no meaning and must not hijack refresh.
    if(resetByShop&&current!=="shop"){
      history.replaceState(history.state,"",href(current));
    }
  });
  content.addEventListener("click",e=>{
    const topic=e.target.closest("button[data-topic]");
    if(topic)findAnswers(topic);
  });
  content.addEventListener("change",e=>{
    if(["member-language","member-currency"].includes(e.target.id)){
      const id=e.target.id;
      requestAnimationFrame(()=>document.getElementById(id)?.focus({preventScroll:true}));
    }
  });
  // Only supported formats use the purchase dialog. The old sample review
  // editor and simulated price ladder have no place in a shopping flow.
  return {...core,paged:true,syncPanelHeading,syncBagGift:services.bagGift,returnToPack,packOrigin,priorPackY,mountHeader,mountPackLadder:null,mountReviews:null,renderBrand(){},renderAccountPage:renderPage};
}
