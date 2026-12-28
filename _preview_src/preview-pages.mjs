// The preview page router and motion stay isolated from the public shop.
// The contact adapter below also works without the preview router.
import {pageStyle} from "./preview-style.mjs";
import {motion, motionStyle} from "./preview-motion.mjs";

// Only the static contact controls and styles are shared. The preview renderer,
// experiments and order data never become part of the public help component.
export function withShopHelp(overlay) {
  if(!overlay?.setup?.canonical)return overlay;
  const client=`api=>{
    const help=(${storeHelp})(api);
    const core=(${overlay.client})({...api,help});
    return {...core,
      mountHeader(...args){core.mountHeader(...args);help.mount();},
      renderBrand(...args){core.renderBrand(...args);help.faq();}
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
    const orders=setup.accountBase+(lang()==="es"?"/es/account":"/en/account");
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

export function withShopPages(overlay) {
  if (!overlay?.setup?.canonical || overlay.setup.publicStore) return overlay;
  // Compose trusted functions only. The renderer serializes catalog data
  // separately as escaped JSON. No customer or query values enter script source.
  const client = `api=>{const base=(${overlay.client})(api);return (${shopPages})(api,base,(${motion}));}`;
  const brand = {...overlay.setup.brand, socials:profiles};
  return withShopHelp({...overlay, client, styles:overlay.styles+motionStyle+pageStyle, setup:{...overlay.setup,brand}});
}

function shopPages(api, core, startMotion) {
  const {$,tr,setup,lang,currency,markets,dialog} = api;
  if (setup.publicStore || !setup.canonical) return core;
  const escape = value=>String(value??"").replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const main = $("main#top"), hero = $(".brand-hero"), catalog = $("#new"), content = $("#brand-sections");
  const header = $("header"),nav = $("#top-nav"),tools = $(".tools"),footer = $("main footer");
  const links = document.createElement("aside");
  links.className = "channel-ribbon";
  main.insertBefore(links,hero);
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
  const destinations = ["shop","videos","game","fan-clips","faq","feedback","account"];
  const names=()=>({
    shop:tr("Shop","Tienda"),videos:"Videos",game:tr("Game","Juego"),faq:tr("FAQ","Preguntas"),
    "fan-clips":tr("Fan clips","Clips de fans"),feedback:tr("Feedback & contact","Contacto y opiniones"),account:tr("Account","Cuenta")
  });
  const external=' target="_blank" rel="noopener noreferrer"';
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
    return `<a class="${cls}" href="${escape(href(key))}" data-page-link="${key}">${label}</a>`;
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
    if(choice)choice.textContent=document.documentElement.dataset.theme==="light"?tr("Dark mode","Modo oscuro"):tr("Light mode","Modo claro");
  }
  new MutationObserver(themeLabel).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  function toggleMenu(open,refocus=false) {
    closeOptions();
    menu.setAttribute("aria-expanded",String(open));
    menu.setAttribute("aria-label",open?tr("Close menu","Cerrar menú"):tr("Open menu","Abrir menú"));
    header.classList.toggle("pages-open",open);
    if(refocus)menu.focus({preventScroll:true});
  }
  menu.addEventListener("click",()=>toggleMenu(!header.classList.contains("pages-open")));
  nav.addEventListener("click",e=>{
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
    const more=nav.querySelector('[data-more][aria-expanded="true"]');
    if(e.key==="Escape"&&more){e.preventDefault();closeOptions();more.focus({preventScroll:true});return;}
    if(e.key==="Escape"&&header.classList.contains("pages-open")){e.preventDefault();toggleMenu(false,true);}
  });
  document.addEventListener("pointerdown",e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggleMenu(false);});
  document.addEventListener("focusin",e=>{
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
  for(const host of [cartPanel,api.panel]){
    const variantLabels=()=>{
      for(const row of host.querySelectorAll(".item")){
        const variant=row.querySelector(".variant")?.textContent.trim();
        if(!variant)continue;
        for(const b of row.querySelectorAll(".qty button[aria-label]")){
          const label=b.getAttribute("aria-label");
          if(!label.endsWith(" · "+variant))b.setAttribute("aria-label",label+" · "+variant);
        }
      }
    };
    new MutationObserver(variantLabels).observe(host,{childList:true});
    variantLabels();
    host.addEventListener("click",e=>{
      const control=e.target.closest(".qty button");
      if(!control||e.detail!==0)return;
      const key=control.hasAttribute("data-add")?"add":"less",id=control.dataset[key];
      const index=[...host.querySelectorAll(".item")].indexOf(control.closest(".item"));
      requestAnimationFrame(()=>{
        if(control.isConnected||!id||host===api.panel&&!dialog.open)return;
        const rows=[...host.querySelectorAll(".item")];
        const row=rows.find(r=>r.querySelector(".qty button")?.dataset.less===id)||rows[Math.min(index,rows.length-1)];
        const next=row?.querySelector(".qty button[data-"+key+"]:enabled")||row?.querySelector(".qty button:enabled");
        (next||(dialog.open?$("#close"):$("#bag")))?.focus({preventScroll:true});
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
      account.onclick=null;account.href=href("account");account.dataset.pageLink="account";
      account.setAttribute("aria-label",tr("Account and orders","Cuenta y pedidos"));
      account.querySelector(".acc-txt").textContent=names().account;
    }
    if(lastHeader===lang()+currency())return;
    lastHeader=lang()+currency();
    skip.textContent=tr("Skip to content","Saltar al contenido");
    const mark=header.querySelector(".mark");
    mark.href=href("shop");mark.dataset.pageLink="shop";
    nav.setAttribute("aria-label",tr("Main","Principal"));
    nav.innerHTML=destinations.map(p=>link(p,p==="feedback"?tr("Contact","Contacto"):names()[p],p==="account"?"nav-account":"")).join("")+
      '<button type="button" data-appearance></button>'+
      (setup.debugAvailable?'<div class="nav-options"><button type="button" data-more aria-expanded="false" aria-controls="nav-debug" aria-label="'+
        tr("More options","Más opciones")+'"><svg width="22" height="6" viewBox="0 0 22 6" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="2"/><circle cx="11" cy="3" r="2"/><circle cx="19" cy="3" r="2"/></svg></button>'+
        '<button type="button" id="nav-debug" data-debug-toggle>Debug</button></div>':"");
    themeLabel();
    footerNav.setAttribute("aria-label",tr("More at MISIÓN13","Más de MISIÓN13"));
    footerNav.innerHTML=destinations.map(p=>link(p)).join("");
    channels();toggleMenu(false);
  }
  const kicker = label=>`<p class="pages-eyebrow">${label}</p>`;
  const lead = (title,sub,section="MISIÓN13")=>`<div class="pages-lead">${kicker(section)}<h1>${title}</h1>${sub?'<p>'+sub+'</p>':""}</div>`;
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
  function faq() {
    const answers=[
      [tr("What comes with Base 13?","¿Qué incluye Base 13?"),
       tr("The assembled figure comes without a stand. The DIY kit needs assembly and includes a stand and spare hands. Open a pack to see its exact contents.","La figura armada viene lista para posar y no incluye soporte. El kit para armar incluye soporte y manos adicionales. Abre cada paquete para ver su contenido.")],
      [tr("How does the 5% member discount work?","¿Cómo funciona el 5 % de descuento para miembros?"),
       tr("Member prices are estimates. Sign in with your eligible Shopify account at checkout to confirm the 5% discount. Seasonal offers have their own end dates.","Los precios para miembros son estimados. Inicia sesión con tu cuenta elegible de Shopify al pagar para confirmar el 5 % de descuento. Las ofertas de temporada tienen su propia fecha de cierre.")],
      [tr("Can I change my language or currency?","¿Puedo cambiar el idioma o la moneda?"),
       tr("Open ","Entra en ")+link("account")+tr(" to choose English or Spanish and USD, MXN, EUR, CLP or PEN. You can do this without signing in."," para elegir español o inglés y USD, MXN, EUR, CLP o PEN. Puedes hacerlo sin iniciar sesión.")],
      [tr("How much will shipping cost?","¿Cuánto cuesta el envío?"),
       tr("Your cart shows the current free shipping threshold. Shopify confirms the shipping cost, taxes and currency for your address before you pay.","El carrito indica cuánto necesitas para obtener envío gratis. Antes de pagar, Shopify confirma el costo de envío, los impuestos y la moneda según tu dirección.")],
      [tr("Where can I track an order?","¿Dónde puedo rastrear un pedido?"),
       tr("Go to ","Ve a ")+link("account")+tr(" and select Order history. Shopify may ask you to sign in with the email used at checkout."," y selecciona Historial de pedidos. Shopify puede pedirte que inicies sesión con el correo que usaste al pagar.")],
      [tr("Where are my saved figures?","¿Dónde están mis figuras guardadas?"),
       tr("Open the shop and choose the heart filter. Favorites stay in this browser on this device.","Entra en la tienda y elige el filtro del corazón. Tus favoritos se guardan en este navegador y dispositivo.")]
    ];
    return lead(tr("Frequently asked questions","Preguntas frecuentes"),"",tr("Shop help","Ayuda de la tienda"))+
      '<div class="pages-faq">'+answers.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")+'</div>'+
      link("feedback",tr("Still need help? Contact us","¿Necesitas ayuda? Contáctanos")+' →',"pages-more");
  }
  function contact(clips) {
    const info = clips ?
      lead(tr("Fan clips","Clips de fans"),tr("Try out a stop-motion clip from your camera roll. This is a practice form. Entries are closed and no rights are transferred.","Prueba un clip de stop motion de tu galería. Es un formulario de prueba. La convocatoria está cerrada y no cedes ningún derecho."),tr("Community","Comunidad"))+
      `<div class="pages-aside"><h2>${tr("Need a starting point?","¿Buscas inspiración?")}</h2><p>${tr("Set your phone down, keep the light steady and move one joint a little between frames.","Fija tu teléfono, mantén la luz constante y mueve una articulación un poco entre cada foto.")}</p>${link("videos",tr("Watch the series","Ver la serie")+" →")}</div>`:
      lead(tr("Help & contact","Ayuda y contacto"),"",tr("Customer support","Atención al cliente"))+api.help.actions();
    const fields=clips?
      `<label>${tr("Clip title","Título del clip")}<input autocomplete="off" required maxlength="100" placeholder="${tr("My first stop motion","Mi primer stop motion")}"></label>
       <label>${tr("Choose a video","Elige un video")}<input type="file" required accept="video/*"></label>
       <label class="check-row"><input type="checkbox" required>${tr("I own this clip or have permission to use everything in it, including music and the people shown.","El clip es mío o tengo permiso para usar su contenido, incluida la música y la imagen de las personas que aparecen.")}</label>
       <label class="check-row"><input type="checkbox" required>${tr("I understand this is a test. Any future use of my clip would require separate permission.","Entiendo que es una prueba. Cualquier uso futuro de mi clip requeriría un permiso aparte.")}</label>`:
      `<label>${tr("Topic","Tema")}<select>${[tr("Store feedback","Opinión sobre la tienda"),tr("Figure suggestion","Sugerencia de figura"),tr("Game feedback","Opinión del juego")].map(t=>'<option>'+t+'</option>').join("")}</select></label>
       <label>${tr("Message","Mensaje")}<textarea required autocomplete="off" maxlength="1000" rows="5" placeholder="${tr("Use sample text only","Usa solo texto de ejemplo")}"></textarea></label>`;
    const practice=`<div class="pages-test" role="group" data-local-form aria-labelledby="demo-heading">
      <h2 id="demo-heading">${tr("Preview only","Solo prueba")}</h2>
      <p>${tr("Nothing is uploaded, sent or saved. Leave out personal details.","No se sube, envía ni guarda nada. No incluyas datos personales.")}</p>
      ${fields}<button class="cta" data-local-submit type="button">${clips?tr("Test clip","Probar clip"):tr("Test message","Probar mensaje")}</button>
      <output aria-live="polite"></output></div>`;
    if(clips)return `<div class="pages-columns"><div>${info}</div>${practice}</div>`;
    return `<div class="help-contact">${info}<details class="help-practice"><summary>${tr("Try the feedback form · Preview only","Probar el formulario de opiniones · Solo prueba")}</summary>${practice}</details></div>`;
  }
  function account() {
    const select = (key,label,options,v)=>`<label>${label}<select id="member-${key}">${options.map(([k,text])=>`<option value="${escape(k)}"${v===k?" selected":""}>${escape(text)}</option>`).join("")}</select></label>`;
    const url=setup.accountBase+"/"+lang()+"/account";
    return `<div class="account-box">
      <div class="account-top"><div>${kicker(tr("MISIÓN13 account","Cuenta MISIÓN13"))}<h1 tabindex="-1">${memberName?escape(memberName):tr("Your account","Tu cuenta")}</h1></div>
      ${core.isMember()?`<button type="button" class="pages-quiet" data-member-logout>${tr("Sign out","Cerrar sesión")}</button>`:
        `<div class="account-actions"><button type="button" class="cta" data-member-mode="login">${tr("Sign in","Iniciar sesión")}</button><button class="pages-quiet" type="button" data-member-mode="register">${tr("Create account","Crear cuenta")}</button></div>`}</div>
      <a class="account-orders" href="${escape(url)}"${external}><div><h2>${tr("Order history","Historial de pedidos")}</h2><p>${tr("View orders and tracking on Shopify","Ver pedidos y seguimiento en Shopify")}</p></div><span aria-hidden="true">↗</span></a>
      <div class="account-options">${select("language",tr("Language","Idioma"),[["en","English"],["es","Español"]],lang())}
      ${select("currency",tr("Currency","Moneda"),markets.map(c=>[c,c]),currency())}</div></div>`;
  }
  const renderers={videos,game,faq,account,"fan-clips":()=>contact(true),feedback:()=>contact(false)};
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
  // The catalog already owns #anime and the product fragments. Its other
  // customer filters all emit #new, so remember just the visible shelf on
  // those links. Do not persist owner-only filters or any saved item IDs.
  const filters=$("#filters"),shelves=["figures","packs","gear","saved"];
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
    if(!pressed||e.detail!==0||!filters.querySelector('[data-filter="saved"][aria-pressed="true"]'))return;
    const hearts=()=>[...grid.querySelectorAll("button[data-wish]")];
    const at=hearts().indexOf(pressed);
    requestAnimationFrame(()=>{
      if(dialog.open||current!=="shop"||document.activeElement!==document.body)return;
      const left=hearts(),target=left[Math.min(at,left.length-1)]||filters.querySelector('[data-filter="saved"]');
      if(!target)return;
      target.focus({preventScroll:true});
      const box=target.getBoundingClientRect();
      if(box.top<header.getBoundingClientRect().bottom||box.bottom>window.innerHeight)target.scrollIntoView({block:"center",behavior:"instant"});
    });
  });
  window.addEventListener("click",e=>{
    const filter=e.target.closest?.("button[data-filter]")?.dataset.filter;
    if(!filter||!e.composedPath().includes(filters))return;
    const url=new URL(location.href);
    if(shelves.includes(filter))url.searchParams.set("collection",filter);
    else url.searchParams.delete("collection");
    if(url.href!==location.href)history.replaceState(history.state,"",url.href);
  });
  function restoreShelf(){
    const url=new URL(location.href),key=url.searchParams.get("collection");
    if(dialog.open||url.hash&&!/^#(?:new(?:-.*)?|collection|bag)$/.test(url.hash))return;
    const target=shelves.includes(key)?key:"all";
    const button=[...filters.querySelectorAll("button[data-filter]")].find(b=>b.dataset.filter===target);
    if(!button||button.getAttribute("aria-pressed")==="true")return;
    // Reuse the catalog's filtering and stock rules. Preserve the original
    // fragment and scroll entry when its click handler resets the product URL.
    const prior=history.state;
    button.click();
    history.replaceState(prior,"",url.href);
  }
  function renderPage() {
    const page=readPage(), shopping=page==="shop";
    const key=JSON.stringify([page,lang(),currency(),page==="account"?memberName:""]);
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
      if(shopping)content.replaceChildren();
      else content.innerHTML=`<section class="page-sheet page-${page}" aria-label="${escape(names()[page])}">${renderers[page]()}</section>`;
      stamp=key;
      if(mounted&&changing && !dialog.open)main.focus({preventScroll:true});
    }
    document.title="MISIÓN13 · "+titleFor(page);
    for(const a of document.querySelectorAll("[data-page-link]")){
      a.href=href(a.dataset.pageLink);
      if(a.dataset.pageLink===page&&!a.classList.contains("mark"))a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    const watch=hero.querySelector('a[href="#videos"]');
    if(watch){watch.href=href("videos");watch.dataset.pageLink="videos";}
    const browse=hero.querySelector('a[href="#new"],a[data-catalog-link]');
    if(browse){browse.href=href("shop","new");browse.dataset.catalogLink="";}
    const label=$("#preview-label");
    label.classList.toggle("off-shop",!shopping&&!core.isDebug());
    const bag=$("#bag");bag.title=bag.getAttribute("aria-label")||tr("Cart","Carrito");
    const side=$("#sticky-cart");side.setAttribute("aria-label",tr("Shopping cart","Carrito"));
    if(changing)toggleMenu(false);
    current=page;
    if(shopping&&(changing||!location.hash||location.hash==="#new"))restoreShelf();
    if(changing&&shopping)measureHeader();
    if(!mounted){mounted=true;fx=startMotion({api,hero,main,catalog,links});}
    if(changing||fx?.locale!==lang())announce(page);
    return false;
  }
  function navigate(page,{replacePanel=false,toCatalog=false}={}) {
    if(!destinations.includes(page))return;
    const target=href(page,toCatalog?"new":"");
    if(location.pathname+location.search+location.hash!==target) {
      if(replacePanel)history.replaceState({pagesY:0},"",target);
      else {
        history.replaceState({...history.state,pagesY:window.scrollY},"",location.href);
        history.pushState({pagesY:0},"",target);
      }
    }
    toggleMenu(false);renderPage();
    if(toCatalog){
      catalog.focus({preventScroll:true});
      catalog.scrollIntoView({block:"start",behavior:"instant"});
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
    if(a.hasAttribute("data-catalog-link"))navigate("shop",{toCatalog:true});
    else navigate(a.dataset.pageLink);
  });
  window.addEventListener("popstate",e=>{
    // A product history transition is handled by the existing hash router.
    const old=current;
    renderPage();
    if(old!==current){
      const top=Number.isFinite(e.state?.pagesY)?e.state.pagesY:0;
      const destination=current;
      requestAnimationFrame(()=>{if(destination===current)window.scrollTo({top,behavior:"instant"});});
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
      history.replaceState({dropPanel:true},"",location.pathname+location.search+panelHash);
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
    const scene=e.target.closest("[data-scene]");
    if(scene) {
      const frames=[...content.querySelectorAll("[data-frame]")];
      frames.forEach(f=>f.hidden=f.dataset.frame!==scene.dataset.scene);
      content.querySelectorAll("[data-scene]").forEach(b=>b.setAttribute("aria-pressed",String(b===scene)));
      content.querySelector("figcaption span").textContent=(frames.findIndex(f=>!f.hidden)+1)+" / "+frames.length;
    }
    const group=e.target.closest("[data-local-submit]")?.closest("[data-local-form]");
    if(!group)return;
    e.preventDefault();
    const fields=[...group.querySelectorAll("input,textarea,select")], output=group.querySelector("output");
    output.textContent="";
    for(const el of fields){
      el.setCustomValidity("");
      if(el.required && (el.type==="text"||el.type==="textarea")&&!el.value.trim())el.setCustomValidity(tr("Enter some text.","Escribe algo."));
      if(el.type==="file"&&el.files.length&&!el.files[0].type.startsWith("video/"))el.setCustomValidity(tr("Choose a video.","Elige un video."));
      if(!el.reportValidity())return;
    }
    for(const el of fields) {
      if(el.type==="checkbox")el.checked=false;
      else if(el.tagName==="SELECT")el.selectedIndex=0;
      else el.value="";
    }
    output.textContent=tr("Test complete. Nothing was sent or saved.","Prueba completa. No se envió ni guardó nada.");
  });
  content.addEventListener("input",e=>{
    if(e.target.closest("[data-local-form]")){
      e.target.setCustomValidity("");
      content.querySelector("output").textContent="";
    }
  });
  content.addEventListener("change",e=>{
    if(["member-language","member-currency"].includes(e.target.id)){
      const id=e.target.id;
      requestAnimationFrame(()=>document.getElementById(id)?.focus({preventScroll:true}));
    }
  });
  // These two prototypes are intentionally separate from purchasable formats.
  // Selecting a proposed pack must never look like configuring the live line.
  function labPanel(render, selector, title, description) {
    return (item,host)=>{
      render(item,host);
      const section=host?.querySelector(selector);
      if(!section)return;
      const wrap=document.createElement("details"),heading=document.createElement("summary");
      wrap.className="test-panel";
      const badge=document.createElement("span");
      badge.textContent=tr("Test only","Solo prueba");
      heading.append(badge,document.createTextNode(title()));
      section.before(wrap);wrap.append(heading,section);
      const note=section.querySelector(".community-note");
      if(note)note.textContent=description();
      // The sample total can scroll right up to the sticky, single-item CTA.
      // Describe the actual product selection, never the sample's color list.
      if(selector===".pack-ladder"){
        const total=section.querySelector(".ladder-total");
        if(total){
          const label=document.createElement("strong");
          label.id="pack-sample-currency";
          label.textContent=tr("Sample total (USD)","Total de prueba (USD)");
          total.before(label);
          total.setAttribute("aria-labelledby",label.id);
        }
        const actions=host.querySelector(".actions"),add=actions?.querySelector("button[data-add]");
        if(add){
          const prior=add.getAttribute("aria-describedby");
          const line=document.createElement("div"),tag=document.createElement("b"),selection=document.createElement("span");
          line.id="pack-bag-note";
          tag.textContent=tr("Test pack","Pack de prueba");
          line.append(tag,selection);
          wrap.addEventListener("toggle",()=>{
            if(!wrap.open){
              line.remove();
              if(prior===null)add.removeAttribute("aria-describedby");
              else add.setAttribute("aria-describedby",prior);
              return;
            }
            const color=host.querySelector('.sizes button[data-size][aria-pressed="true"]')?.textContent.trim();
            selection.textContent=tr("Adds 1 ","Agregas 1 ")+item.title[lang()]+(color?" · "+color:"");
            actions.prepend(line);
            add.setAttribute("aria-describedby",[prior,line.id].filter(Boolean).join(" "));
          });
        }
      }
      const text=section.querySelector("textarea");
      if(text){
        text.autocomplete="off";
        text.addEventListener("input",()=>text.setCustomValidity(""));
        section.addEventListener("click",e=>{
          if(e.target.closest("[data-local-submit]")&&!text.value.trim()){
            text.setCustomValidity(tr("Write a test review first.","Escribe una reseña de prueba."));
          }
        },true);
      }
    };
  }
  const mountPackLadder=labPanel(core.mountPackLadder,".pack-ladder",
    ()=>tr("Try a pack idea (USD)","Prueba un pack (USD)"),
    ()=>tr("Sample prices in USD. Your choices here do not affect your bag, member discount or checkout.",
      "Precios de ejemplo en USD. Lo que elijas aquí no cambia tu carrito, descuento de miembro ni total a pagar."));
  const mountReviews=labPanel(core.mountReviews,".review-preview",
    ()=>tr("Try a review","Prueba una reseña"),
    ()=>tr("The example below is fictional. Your test text stays in this browser. Photos are temporary. Leave out personal information.",
      "El ejemplo de abajo es ficticio. El texto de prueba se guarda en este navegador. Las fotos son temporales. No incluyas datos personales."));
  return {...core,mountHeader,mountPackLadder,mountReviews,renderBrand(){},renderAccountPage:renderPage};
}
