export const pageStyle=`
/* Appended only by the review-host adapter. Leave the service binding alone. */
body[data-page]{--hot:var(--red-hi);--ink:var(--text);--pad:clamp(16px,3.2vw,40px);color:var(--text);background:var(--bg)}
body[data-page] [hidden],body[data-page] #preview-label.off-shop,body[data-page] #debug-toggle{display:none!important}
body[data-page] #preview-label{position:relative;z-index:3;font-variant-numeric:tabular-nums}
body[data-page] #top:focus{outline:0}
body[data-page] header{position:sticky;top:0;z-index:9;background:#0c0d11f7;color:#f6f6fa}
body[data-page] header .row{display:flex;flex-wrap:nowrap;align-items:center;gap:clamp(8px,1.4vw,22px);height:66px;max-width:1450px;padding-inline:var(--pad)}
body[data-page] header .mark{flex:0 0 auto;white-space:nowrap;font:700 clamp(18px,1.7vw,23px) Chakra,Inter,sans-serif;letter-spacing:-.045em;gap:6px}
body[data-page] header .mark img{width:36px;height:auto;aspect-ratio:90/53;object-fit:contain;flex:none}
body[data-page] header .tools{flex:none;flex-wrap:nowrap;gap:7px;margin-left:auto}
body[data-page] header .tools .tool-link,body[data-page] #theme-toggle,body[data-page] #bag{
  height:42px;min-width:42px;min-height:42px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;gap:7px;
  background:#191b22;border:1px solid #ffffff14;border-radius:12px;text-decoration:none;line-height:1;color:white}
body[data-page] #theme-toggle{font-size:17px;padding:0}
body[data-page] header #bag{background:#ca1c2c;color:white;gap:7px}
body[data-page] #account-link[aria-current]{border-color:#ff5d67}
body[data-page] #top-nav{display:flex;align-items:center;justify-content:center;align-self:stretch;gap:clamp(18px,2.3vw,36px);margin:0 auto;padding:0;flex-wrap:nowrap;flex:1 1 auto}
body[data-page] #top-nav a{display:flex;align-items:center;position:relative;min-height:44px;font:660 14px Inter,system-ui,sans-serif;text-decoration:none;letter-spacing:-.02em;color:#bdc1cc}
body[data-page] #top-nav a[aria-current],body[data-page] #top-nav a:hover{color:white}
body[data-page] #top-nav a[aria-current]:after{content:"";position:absolute;bottom:-11px;background:#ff3647;height:3px;border-radius:2px;inset-inline:0}
body[data-page] #top-nav .nav-account,#pages-toggle{display:none}
body[data-page] #top-nav .nav-options{position:relative}
body[data-page] #top-nav [data-more]{display:grid;place-items:center;width:44px;height:44px;padding:0;color:white}
body[data-page] #top-nav [data-appearance],body[data-page] #nav-debug{display:none}
body[data-page] #top-nav [data-more][aria-expanded=true]+#nav-debug{display:block;position:absolute;top:100%;right:0;min-width:124px;min-height:48px;background:#171922;color:white;border:1px solid #ffffff22;border-radius:10px;font-size:14px}
.pages-skip{position:fixed;top:0;left:12px;background:white;color:black;padding:12px;z-index:12;transform:translateY(-130%)}
.pages-skip:focus-visible{transform:none}
body[data-page] :is(a,button,textarea,select,input):focus-visible{outline:3px solid #f49e30;outline-offset:-3px}
body[data-page] .channel-ribbon{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:15px 0;color:var(--ink)}
.channel-intro{display:grid;gap:4px;max-width:540px}
.channel-intro b{font-size:14px;font-weight:790;letter-spacing:-.025em}
.channel-intro p{font-size:12px;color:var(--muted);line-height:1.38;text-wrap:pretty}
.channel-list{flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.channel-list a{min-width:114px;color:var(--ink);display:flex;align-items:center;gap:9px;text-decoration:none;position:relative;
  min-height:46px;padding:6px 10px;background:var(--surface);border-radius:12px;border:1px solid var(--border)}
.channel-list a:hover{border-color:var(--hot);background:var(--surface-2)}
.channel-list span{font-size:11px;line-height:1.35;font-weight:570;color:var(--muted)}
.channel-list span b{display:block;color:var(--text);font-size:14px;font-weight:770;letter-spacing:-.025em}
.channel-list i{font:600 12px Inter,sans-serif;color:var(--muted);margin-left:auto;align-self:flex-start}
.channel-list svg{width:21px;height:21px;flex:none}
.social-instagram svg{color:#ed5789}.social-youtube svg{color:#e72032}
body[data-page] #new{scroll-margin:78px}
body[data-page] #heading h2{font-size:clamp(22px,2.3vw,32px);letter-spacing:-.04em}
body[data-page] #filters{flex-wrap:nowrap;overflow:auto;overscroll-behavior-x:contain;scrollbar-width:thin;gap:6px;padding-block:13px 18px}
body[data-page] #filters button{font-weight:660;line-height:1.25;white-space:nowrap;flex:none;min-height:40px}
body[data-page] #grid{gap:16px}
body[data-page] .brand-hero{margin:0 0 26px;min-height:clamp(280px,25vw,372px);padding:26px 0!important;border-radius:20px}
body[data-page] .brand-hero #intro{max-width:58%;margin-left:4%}
body[data-page] .brand-hero h1{font-size:clamp(36px,4vw,60px);line-height:.99;margin:11px 0 13px;letter-spacing:-.055em}
body[data-page] .brand-hero .hero-lead{font-size:14px;line-height:1.45;margin:0 0 16px;max-width:395px}
body[data-page] .brand-hero .hero-ctas a{min-height:42px}
body[data-page] #sticky-cart{z-index:4;top:var(--cart-top,92px)}
body[data-page] #sticky-cart .side-lines{min-height:94px}
body[data-page] .member-delivery-note{margin:10px 0;padding:8px 10px;border-inline-start:3px solid #edaf4e;background:rgba(231,168,54,.10);text-align:left;color:var(--ink);line-height:1.46;font-size:13px;border-radius:3px 8px 8px 3px}
body[data-page] #sticky-cart .member-delivery-note{font-size:12px}
/* Size the offer grid by the space in the card, including tablet shelves
   and half-width dialogs. The name must never be clipped by a sign-in CTA. */
body[data-page] .ct-table{container:offer / inline-size;min-width:0}
body[data-page] .ct-row .ct-name{white-space:normal;overflow-wrap:anywhere;line-height:1.2;text-wrap:pretty}
@container offer (max-width:290px){
  body[data-page] .ct-row:not(.ct-reg){grid-template-columns:minmax(0,1fr) auto 46px}
  body[data-page] .ct-row.ct-total{grid-template-columns:minmax(0,1fr) 46px}
  body[data-page] .ct-row .ct-name{padding:5px 3px 5px 7px}
  body[data-page] .ct-timer,body[data-page] .ct-act{padding-inline:2px 5px}
  body[data-page] .ct-act .signup-cta-btn{padding-inline:7px}
}
@container offer (max-width:233px){
  body[data-page] .ct-row.ct-email{grid-template-columns:minmax(0,1fr) 46px}
  body[data-page] .ct-email .ct-name{padding:6px 7px 3px}
  body[data-page] .ct-email .ct-act{grid-column:1;padding:0 7px 6px;justify-content:flex-start}
  body[data-page] .ct-email .ct-pct{grid-column:2;grid-row:1/3}
  body[data-page] .ct-email .signup-cta-btn{width:100%}
}
@container offer (max-width:204px){
  body[data-page] .ct-row:has(.ct-timer){grid-template-columns:minmax(0,1fr) 46px}
  body[data-page] .ct-row:has(.ct-timer) .ct-name{padding-block:5px 0}
  body[data-page] .ct-timer{grid-column:1;padding:2px 7px 5px;justify-content:flex-start}
  body[data-page] .ct-timer+.ct-pct{grid-column:2;grid-row:1/3}
}
body[data-page] .checkout .bill{min-width:0;column-gap:8px;flex-wrap:wrap}
body[data-page] .checkout .bill>strong{white-space:nowrap;margin-inline-start:auto}
body[data-page] #sticky-cart .grand{font-size:16px;line-height:1.25}
body[data-page] #sticky-cart .cart-head button{
  display:inline-flex;align-items:center;justify-content:center;min-width:52px;min-height:36px;
  padding-inline:10px;border-radius:9px;background:var(--surface);border:1px solid var(--border-hi);
  font:640 13px/1.25 Inter,sans-serif;text-decoration:none;color:var(--text)
}
body[data-page] #sticky-cart .cart-head button:hover{color:var(--hot);border-color:currentColor}
@media(min-width:1050px) and (max-height:760px){
  body[data-page] #sticky-cart{padding:10px 14px;gap:7px;scroll-padding-bottom:62px}
  body[data-page] #sticky-cart .side-lines{min-height:82px}
  body[data-page] #sticky-cart .side-lines .item{padding-block:8px}
  body[data-page] #sticky-cart .bill{font-size:13px;margin:5px 0}
  body[data-page] #sticky-cart .grand{font-size:15px;padding-top:8px}
  body[data-page] #sticky-cart .member-delivery-note{margin:6px 0;padding:6px 8px;line-height:1.35}
  body[data-page] #sticky-cart .cart-fine{margin-block:4px}
  body[data-page] #sticky-cart .shop-checkout{margin-top:6px;min-height:44px}
}
@media(min-width:1050px) and (max-height:640px){
  /* One scroll area for the whole bag. Give keyboard focus enough room
     above the pinned checkout even with several lines and a warning. */
  body[data-page] #sticky-cart>*{flex:none}
  body[data-page] #sticky-cart .side-lines{overflow:visible;min-height:0}
  body[data-page] #sticky-cart .side-bottom{display:contents}
  body[data-page] #sticky-cart .side-bottom>*{flex:none}
  body[data-page] #sticky-cart .shop-checkout{position:sticky;bottom:0;z-index:1;margin:0;box-shadow:0 0 0 7px var(--surface)}
}
body[data-page] #mobile-cart{z-index:5}
/* The inherited store mixes fixed dark surfaces with palette tokens. Keep
   the contrasting header and pictures, but use the same palette on every
   shopping surface, including the dialog and the two cart layouts. */
body[data-page] #preview-label:not(.early-access){color:#fff}
body[data-page] .wish:not([aria-pressed=true]),body[data-page] #close{color:#fff}
body[data-page] .wish[aria-pressed=true]{color:#ff6674}
body[data-page] .cta:not(.ghost):hover{background:#b61524}
html[data-theme=light] body[data-page]{color-scheme:light;--line:#d7dce5;--grey:#526078;--good:#0d713d}
html[data-theme=light] body[data-page] #heading sup,
html[data-theme=light] body[data-page] #grid .card .desc small,
html[data-theme=light] body[data-page] #panel .inner>small{color:var(--hot)}
html[data-theme=light] body[data-page] #filters button{border-color:#a4adbc}
html[data-theme=light] body[data-page] #filters button[aria-pressed=true]{color:white;background:#172033;border-color:#172033}
html[data-theme=light] body[data-page] .ct-email:not(.is-active) .ct-name,
html[data-theme=light] body[data-page] .ct-email .ct-pct.is-muted{color:#46536b}
html[data-theme=light] body[data-page] :is(.final-frame .final-num,.bill.positive,.cart-shipping.qualified){color:var(--good)}
html[data-theme=light] body[data-page] .qty button{background:#e8ecf2;color:#172033;border:1px solid #b5bdca}
html[data-theme=light] body[data-page] .qty button:hover{background:#dae0eb}
html[data-theme=light] body[data-page] .item{border-color:var(--line)}
html[data-theme=light] body[data-page] dialog:not(#viewer),
html[data-theme=light] body[data-page] #panel .actions{color:var(--ink);background:var(--surface);border-color:var(--line)}
html[data-theme=light] body[data-page] #panel :is(.spec dt,.hint,.selected-desc,.muted,.review-map){color:var(--muted)}
html[data-theme=light] body[data-page] #panel .sizes button[aria-pressed=true],
html[data-theme=light] body[data-page] #panel .alternative{color:#9e1727;background:#ffebed;border-color:#b62031;box-shadow:0 0 0 1px #b62031}
html[data-theme=light] body[data-page] #panel .slot-row button{color:#fff}
html[data-theme=light] body[data-page] #panel .checkout :is(.variant,.fine,.native p){color:var(--muted)}
html[data-theme=light] body[data-page] #panel .checkout :is(.continue,.edit,.native summary){color:var(--ink)}
html[data-theme=light] body[data-page] #panel .checkout :is(.grand,.native){border-color:var(--line)}
html[data-theme=light] body[data-page] #panel .cart-status{color:var(--good)}
html[data-theme=light] body[data-page] #panel .cart-status.test{color:var(--muted)}
html[data-theme=light] body[data-page] #panel .cart-status:is(.unavailable,.unresolved){color:var(--hot)}
body[data-page] main.wrap{max-width:1430px;padding-inline:var(--pad)}
body[data-page]:not([data-page=shop]){padding-bottom:0}
body[data-page]:not([data-page=shop]) main.wrap{width:100%;max-width:1232px;margin:auto}
body[data-page]:not([data-page=shop]) #note{display:none}
body[data-page] #brand-sections{min-height:min(62vh,770px)}
body[data-page] main footer{margin:50px auto 0;padding:24px 0 32px;line-height:1.7;text-align:left;border-top:1px solid var(--border);color:var(--muted);font-size:12px}
body[data-page] main footer>a{display:inline-flex;align-items:center;min-height:34px;vertical-align:middle;text-underline-offset:3px}
body[data-page] .pages-footer{display:flex;gap:4px clamp(12px,1.6vw,24px);flex-wrap:wrap;align-items:center;padding:0 0 14px}
body[data-page] .pages-footer a,body[data-page] .pages-footer button{display:inline-flex;align-items:center;min-height:38px;font-size:13px;font-weight:660;text-decoration:none;background:transparent;color:var(--ink);border:0;padding:0}
body[data-page] .pages-footer button{margin-left:auto;color:var(--muted);font-size:11px}
body[data-page] .pages-footer a:hover{text-decoration:underline;text-underline-offset:4px}
body[data-page] .pages-footer a[aria-current]{color:var(--hot)}
body[data-page] #note{margin:0 0 4px}
@media(min-width:1050px){
  body[data-page=shop] main.wrap{width:calc(100% - 306px);margin-left:max(0px,calc((100% - 306px - 1430px)/2));margin-right:306px}
  body[data-page=shop]:has(.side-empty) main.wrap{width:100%;margin-inline:auto}
  body[data-page=shop] #sticky-cart:has(.side-empty){display:none}
  body[data-page=shop]:has(.side-empty) #grid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(min-width:1340px){body[data-page=shop]:has(.side-empty) #grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:1080px){
  body[data-page] header .row{height:56px;gap:8px}
  body[data-page] header .mark,body[data-page] header .tools #account-link,body[data-page] header #bag{min-height:44px}
  body[data-page] header .tools #account-link{min-width:44px}
  body[data-page] header #theme-toggle{display:none}
  body[data-page] #top-nav .nav-options{display:contents}
  body[data-page] #top-nav [data-more]{display:none}
  body[data-page] .pages-open #top-nav :is([data-appearance],#nav-debug){display:flex;align-items:center;min-height:48px;padding:0 13px;font:660 14px Inter,system-ui,sans-serif;text-align:left;color:#e9ebf2;border-radius:8px}
  body[data-page] .pages-open #top-nav #nav-debug{color:#b0b5c4}
  body[data-page] #pages-toggle{display:inline-grid;place-items:center;border-radius:10px;flex:none;width:44px;height:44px;color:white;margin-left:-8px}
  body[data-page] #pages-toggle[aria-expanded=true]{background:#30323d}
  body[data-page] #top-nav{display:none}
  body[data-page] .pages-open #top-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));background:#101218;color:white;
    border-bottom:1px solid #ffffff25;gap:4px;padding:10px var(--pad) 18px;box-shadow:0 18px 32px #0006;position:absolute;left:0;right:0;top:100%;max-height:calc(100vh - 104px);max-height:calc(100dvh - 104px);overflow:auto;overscroll-behavior-y:contain}
  body[data-page] #top-nav a,body[data-page] #top-nav .nav-account{display:flex;align-items:center;min-height:48px;justify-content:flex-start;padding:0 13px;color:#e9ebf2;font-size:15px;border-radius:8px}
  body[data-page] #top-nav a[aria-current]{background:#431924;color:white}
  body[data-page] #top-nav a[aria-current]:after{height:auto;width:3px;inset:10px auto 10px 0}
  body[data-page] #top-nav :is(.nav-account,[data-appearance]){border-top:1px solid #ffffff20;margin-top:4px}
  body[data-page] .brand-hero{min-height:290px}
}
@media(max-width:1049px){
  body[data-page=shop]:has(.side-empty){padding-bottom:0}
  body[data-page=shop]:has(.side-empty) #mobile-cart{display:none}
}
@media(max-width:740px){
  body[data-page]{--pad:14px}
  html[lang=es] body[data-page] #preview-label:not(.is-debug){
    font-size:clamp(9.5px,2.82vw,11px);letter-spacing:-.025em;padding-inline:3px
  }
  body[data-page] .pages-open #top-nav #nav-debug{
    grid-column:1/-1;justify-content:flex-start;border:none;background:none;border-radius:0;font-size:12px;min-height:40px
  }
  body[data-page] #account-link span{display:none}
  body[data-page] header .mark{font-size:18px;gap:4px}
  body[data-page] header .mark img{width:29px}
  body[data-page] header .tools{gap:5px}
  body[data-page] #account-link{padding:0!important}
  body[data-page] header #bag{min-width:52px;padding:0 9px}
  body[data-page] .channel-ribbon{display:grid;grid-template-columns:1fr;gap:9px;padding:12px 0}
  .channel-intro{display:block;line-height:1.35;max-width:none;font-size:12px}
  .channel-intro b,.channel-intro p{display:inline;font-size:12px}.channel-intro b{margin-right:6px}
  .channel-list{gap:6px}
  .channel-list a{min-width:0;min-height:44px;padding:5px 8px;justify-content:center;gap:7px;border-radius:10px}
  .channel-list span{font-size:10.5px;letter-spacing:-.01em}
  .channel-list span b{font-size:13px}
  .channel-list svg{width:18px;height:18px}
  .channel-list i{display:none}
  body[data-page] .brand-hero{min-height:217px;padding:20px 0!important;border-radius:15px;margin-bottom:21px}
  body[data-page] .brand-hero #intro{max-width:96%;margin-right:6px}
  body[data-page] .brand-hero #intro small{font-size:9px;letter-spacing:1.2px}
  body[data-page] .brand-hero h1{font-size:clamp(26px,7.3vw,42px);margin:14px 0 22px}
  body[data-page] .brand-hero .hero-lead{display:none}
  body[data-page] .brand-hero .hero-ctas{gap:6px}
  body[data-page] .brand-hero .hero-ctas a{font-size:12px;padding:9px 12px}
  body[data-page] #grid{gap:10px}
  body[data-page] #filters{gap:5px;padding:10px 0 13px;flex-wrap:wrap;overflow:visible}
  body[data-page] #filters button{font-size:12px;min-height:40px;padding:5px 10px;position:static;flex:1 0 auto;display:flex;align-items:center;justify-content:center;gap:4px}
  body[data-page] #filters [data-filter=saved]{margin:0;width:auto;justify-self:stretch}
  body[data-page] #filters .saved-label{display:inline;position:static;width:auto;height:auto;clip-path:none;overflow:visible}
  body[data-page] .pages-footer button{margin:0}
}
@media(max-width:550px){
  body[data-page] #filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  body[data-page] #filters button{padding:5px 2px;line-height:1.15;min-width:0;white-space:normal;overflow-wrap:anywhere}
  body[data-page] #filters button svg{width:15px;flex:none}
  body[data-page] #filters button:last-child:nth-child(3n+2){grid-column:span 2}
  body[data-page] #filters button:last-child:nth-child(3n+1){grid-column:span 3}
  html[lang=es] body[data-page] #filters [data-filter=saved] .saved-label{font-size:11px}
}
@media(max-width:360px){
  body[data-page] #preview-label:not(.is-debug){font-size:10px;letter-spacing:-.01em;padding-inline:4px}
  body[data-page] #filters [data-filter=saved] svg{display:none}
  body[data-page]{--pad:10px}
  body[data-page] header .row{gap:3px}
  body[data-page] header .tools{gap:3px}
  body[data-page] #pages-toggle{margin-left:-4px}
  body[data-page] header .mark{font-size:16px;gap:3px}
  body[data-page] header .mark img{width:26px}
  body[data-page] .channel-list a{gap:5px;padding:4px}
  body[data-page] .channel-list span{font-size:10px}
  body[data-page] .brand-hero .hero-ctas a{font-size:11px;padding:8px}
}

/* Pages use the shop's existing typography and theme variables. */
/* The old floating close button could cover a pack or the photo caption.
   Keep it and the product title together, clear of the actual scroll surface. */
body[data-page] .panel-topline{display:contents}
body[data-page] .panel-topline:not(.is-titled) .panel-summary,body[data-page] .panel-summary span:empty{display:none}
body[data-page] .panel-topline.is-titled{position:sticky;inset-block-start:0;z-index:5;display:flex;align-items:center;gap:12px;padding:4px 8px 4px 17px;background:#17191e;color:var(--ink);border-bottom:1px solid var(--line)}
html[data-theme=light] body[data-page] .panel-topline.is-titled{background:var(--surface)}
body[data-page] .panel-summary{min-width:0;overflow-wrap:anywhere;display:grid;gap:1px}
body[data-page] .panel-summary strong{font:730 18px/1.17 Chakra,Inter,sans-serif;letter-spacing:-.025em}
body[data-page] .panel-summary span{font:550 12px/1.32 Inter,sans-serif;color:var(--muted)}
body[data-page] .panel-topline.is-titled+#panel .inner.product .actions{margin-inline:-17px;padding-inline:17px}
body[data-page] .tile button[data-bag-limit],
body[data-page] .product .actions :is([data-open-bag],[data-fix-mix]){white-space:normal;line-height:1.16;padding:8px 12px;min-height:44px;font-size:14px}
body[data-page] .product .mix-issue{font-size:14px;font-weight:600;line-height:1.45;padding:8px 12px;margin:12px 0;border-inline-start:3px solid #e62b39;background:color-mix(in srgb,currentColor 6%,transparent)}
body[data-page] .product .palette button:disabled{position:relative;opacity:.55;cursor:not-allowed}
body[data-page] .product .palette button:disabled::after{content:"";width:100%;height:2px;background:currentColor;box-shadow:0 0 0 1px var(--surface);position:absolute;left:0;top:50%;transform:rotate(-45deg)}
@media(max-width:374px) and (max-height:640px){
  body[data-page] .panel-topline.is-titled+#panel .gallery .picture:not(.trio-stage){height:clamp(144px,29dvh,187px)}
  body[data-page] .panel-topline.is-titled+#panel .product .option-label{margin-block:7px}
}
body[data-page] .panel-topline.is-titled #close{position:static;margin:0 0 0 auto;flex:0 0 44px;min-width:44px;height:44px;min-height:44px}
body[data-page] .panel-topline.is-titled+#panel :is(.product,.checkout)>#panel-title{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;white-space:nowrap;margin:0;padding:0}
body[data-page] .panel-topline.is-titled+#panel :is(.product,.checkout)>small:first-child{display:none}
body[data-page] dialog:has(.panel-topline.is-titled){scroll-padding-block:calc(var(--panel-top,54px) + 8px) calc(var(--purchase-space,86px) + env(safe-area-inset-bottom))}
body[data-page] dialog:has(#panel .product) :is(#close,.actions .wish){min-width:44px;min-height:44px}
@media(min-width:860px){body[data-page] .panel-topline.is-titled+#panel .gallery{top:var(--panel-top,54px)}body[data-page] .panel-topline.is-titled+#panel .inner.product{padding-top:18px}}
/* A stale option link never doubles as a quick-add for the first available color. */
body[data-page] #panel .choose-panel{padding:16px 18px max(14px,env(safe-area-inset-bottom));color:var(--ink);min-width:0}
.choose-panel .choice-summary{display:flex;gap:16px;align-items:center;margin-bottom:18px}
body[data-page] #panel .choose-panel .choice-summary .picture{display:grid;place-items:center;flex:0 0 clamp(66px,22vw,108px);height:clamp(82px,27vw,128px);background:#09090d;border-radius:12px;overflow:hidden}
.choose-panel :is(.choice-summary,.choice-thumb) :is(img,svg){width:100%;height:100%;object-fit:contain;min-height:0;max-height:100%;transition:none;transform:none}
.choose-panel .choice-summary .set-name{display:block;background:none;border:0;text-align:left;padding:0;margin:0;color:var(--text);font:750 18px/1.25 Inter,sans-serif}
.choose-panel .choice-summary p{margin:5px 0 0;color:var(--muted);font-size:15px;line-height:1.4}
.choose-panel .choice-summary p:focus{outline:none;box-shadow:inset 3px 0 0 var(--hot);padding-left:10px}
.choose-panel h3{margin:0 0 10px;font:700 14px/1.4 Inter,sans-serif;color:var(--text)}
.choose-panel .saved-formats{display:flex;gap:6px;margin:0 0 18px}
body[data-page] #panel .choose-panel .saved-formats button{color:var(--text);border:1px solid var(--border);border-radius:10px;min-width:0;flex:auto;padding:7px 5px;min-height:44px;height:auto;font:650 13px/1.25 Inter,sans-serif;white-space:normal}
body[data-page] #panel .choose-panel .saved-formats button[aria-pressed=true]{background:#be1631;color:#fff;border-color:#e74a5f}
body[data-page] #grid .picture .saved-range{display:flex;width:100%;height:100%;gap:3px;align-items:center;justify-content:center;background:var(--surface)}
body[data-page] #grid .picture .saved-range img{display:block;flex:1 1 0;min-width:0;min-height:0;height:100%;width:100%;margin:0;object-fit:contain;transform:none}
body[data-page] #panel .choose-panel .choice-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(123px,100%),1fr));gap:9px;margin:0}
body[data-page] #panel .choose-panel .saved-formats~.choice-grid{grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr))}
body[data-page] #panel .choose-panel .choice-grid:has(>button:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
body[data-page] #panel .choose-panel :is(.choice-grid,.choice-return) button{display:flex;align-items:center;justify-content:flex-start;gap:9px;min-width:0;min-height:58px;height:auto;border-radius:12px;background:var(--surface);border:1px solid var(--border-hi);text-align:left;white-space:normal;color:var(--ink);padding:5px 8px 5px 5px;font:650 13px/1.25 Inter,sans-serif;overflow-wrap:anywhere}
.choose-panel .choice-thumb{display:grid;place-items:center;flex:0 0 42px;height:48px;overflow:hidden;background:#08080b;border-radius:8px}
body[data-page] #panel .choose-panel .choice-return button{margin-top:12px;width:100%;color:var(--hot)}
body[data-page] #panel .choose-panel button:hover{border-color:var(--hot)}
body[data-page] #panel .choose-panel button:focus-visible{outline:3px solid var(--hot);outline-offset:2px}
body[data-page] #panel .choose-panel .continue{display:block;min-height:44px;margin:12px auto 0;background:none;color:var(--text);font-weight:600;text-decoration:underline;text-underline-offset:4px}
body[data-page] dialog:has(.choose-panel){scroll-padding-bottom:12px}
.page-sheet{padding:clamp(32px,5.2vw,76px) 0 20px;color:var(--ink);margin:auto}
.page-sheet h1{color:var(--ink);font:700 clamp(36px,4.7vw,68px)/1.03 Chakra,Inter,sans-serif;text-transform:uppercase;letter-spacing:-.046em;margin:10px 0 16px;overflow-wrap:anywhere;text-wrap:balance}
.page-sheet h2{font:730 clamp(19px,2vw,24px)/1.25 Inter,system-ui,sans-serif;letter-spacing:-.035em;margin:0}
.page-sheet p{font-size:15px;line-height:1.6;color:var(--muted);text-wrap:pretty}
.page-sheet .pages-eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:810;color:var(--hot);display:flex;align-items:center;gap:9px}
.pages-eyebrow:before{content:"";width:17px;height:3px;background:currentColor;transform:skewX(-25deg)}
.pages-lead{max-width:825px;margin-bottom:clamp(24px,3.2vw,38px)}
.pages-lead p:not(.pages-eyebrow){font-size:clamp(15px,1.6vw,18px);max-width:62ch}
.pages-more,.pages-aside a,.pages-faq a{font-weight:690;color:var(--ink);text-decoration:underline;text-decoration-color:var(--hot);text-underline-offset:5px;overflow-wrap:anywhere}
.pages-more{display:inline-flex;align-items:center;min-height:44px;margin-top:24px}
.film-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.film-card{display:flex;flex-direction:column;border:1px solid var(--border);background:var(--surface);color:var(--text);padding:0 18px 20px;border-radius:19px;text-decoration:none;overflow:hidden}
.film-card>div{position:relative;aspect-ratio:16/10;margin:0 -18px 18px;overflow:hidden;background:#08090b}
.film-card img{width:100%;height:100%;object-fit:cover;display:block}
.film-card span{position:absolute;left:18px;bottom:14px;background:#13161fdb;border:1px solid #ffffff3b;border-radius:50%;color:#fff;font-size:15px;width:45px;height:45px;display:grid;place-items:center;padding-left:3px}
.film-card:hover,.film-card:focus-visible{border-color:var(--hot)}
.film-card:hover span{background:#c91c2b}
.film-card small{font-size:10px;font-weight:780;letter-spacing:.1em;color:var(--hot)}
.film-card h2{margin:8px 0}
.film-card p{font-size:14px;margin:0 0 16px}
.film-card b{font-size:13px;margin-top:auto}
.pages-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,6vw,94px);align-items:start}
body[data-page] #panel .model-credit{margin:16px 0;font-size:13px;line-height:1.55;color:var(--muted)}
body[data-page] #panel .model-credit a{display:inline-block;color:inherit;padding-block:3px;text-decoration:underline;text-underline-offset:3px}
body[data-page] #panel .model-credit a:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.page-faq,.page-account{max-width:820px}
.pages-faq details{border-top:1px solid var(--border-hi)}
.pages-faq details:last-child{border-bottom:1px solid var(--border-hi)}
.pages-faq summary{cursor:pointer;min-height:64px;display:flex;align-items:center;gap:20px;justify-content:space-between;font-size:clamp(16px,1.65vw,20px);font-weight:690;line-height:1.35;letter-spacing:-.02em;padding:17px 2px;list-style:none}
.pages-faq summary::-webkit-details-marker{display:none}
.pages-faq summary:after{content:"+";font-size:24px;font-weight:460;color:var(--hot)}
.pages-faq details[open] summary:after{content:"−"}
.pages-faq details p{padding:0 32px 22px 2px;max-width:72ch}
.pages-aside{max-width:480px;border-top:1px solid var(--border-hi);padding-top:20px}
.pages-aside h2{font-size:18px}
.pages-aside p{margin:7px 0 12px;font-size:14px}
.pages-aside a{font-size:14px;line-height:1.6}
.page-fan-clips .pages-lead{margin-bottom:16px}
.clip-call{display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap;margin-bottom:24px}
.clip-call .cta,.page-sheet .clip-request .pages-quiet{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;max-width:100%;width:auto;padding:11px 19px;font:700 15px/1.25 Inter,sans-serif;text-decoration:none;white-space:normal}
.clip-call svg{height:19px;width:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.clip-call small{color:var(--muted);font:560 13px/1.35 Inter,sans-serif}
#clip-entry{max-width:1050px;scroll-margin-top:90px;border-radius:10px}
#clip-entry:focus-visible{outline:2px solid var(--hot);outline-offset:5px}
.page-sheet #clip-entry .pages-more,.pose-notes .pages-more{margin:4px 12px 0 0}
.clip-request .pages-quiet{margin-inline-end:14px}
.clip-guide{padding-top:15px;max-width:70ch}
.lesson-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(250px,1fr);gap:clamp(28px,5vw,72px);align-items:center;max-width:1050px}
.pose-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:18px}
.pose-choices button{display:flex;flex-flow:row wrap;justify-content:center;gap:3px 7px;align-items:center;min-height:45px;padding:6px 4px;font:670 14px/1.2 Inter,sans-serif;color:#edf0f7;background:#ffffff08;border:1px solid #ffffff2b;border-radius:10px;overflow-wrap:anywhere}
.pose-choices button span{font:640 12px/1.2 ui-monospace,monospace;color:#ff96a6}
.pose-choices button:hover{background:#ffffff15}
.pose-choices button[aria-pressed=true]{background:#90203966;border-color:#ff546d;box-shadow:inset 0 -2px #ff546d}
.pose-choices button[aria-pressed=true] span{color:#fff}
.pose-notes [data-brief]{color:var(--ink);font-size:16px;line-height:1.45;margin:12px 0 6px;min-height:3em}
.page-sheet .pose-notes ol{margin-bottom:4px}
@media(max-width:520px){
  .page-sheet.page-fan-clips{padding-top:22px}
  .page-fan-clips .pages-lead h1{margin-bottom:8px}
  .page-fan-clips .pages-lead p{margin-block:8px}
  .clip-call{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:6px;margin-bottom:16px}
  .clip-call .cta{width:100%}
  .clip-call small{text-align:center}
  .pose-choices button{flex-flow:column nowrap;font-size:13px;min-height:49px}
  .pose-choices button span{font-size:11px}
  .pose-choices{margin-bottom:13px}
}
.pose-book{background:radial-gradient(ellipse at 60% 100%,#35252f 0,transparent 80%),#121319;color:#f8fbff;min-width:0;border:1px solid #ffffff25;border-radius:20px;overflow:hidden;padding:clamp(15px,2.6vw,28px);box-shadow:0 12px 30px #0001}
.pose-top,.pose-foot{display:flex;align-items:center;justify-content:space-between;gap:10px}
.page-sheet .pose-top h2{font:700 clamp(18px,2.1vw,26px)/1.18 Chakra,Inter,system-ui,sans-serif;color:#fff}
.pose-top span{font:630 12px/1.3 ui-monospace,monospace;color:#ff8498;white-space:nowrap}
.pose-book svg{display:block;width:100%;max-height:275px}
.pose-foot b{font:590 14px/1.4 Inter,system-ui,sans-serif}
.pose-book .pages-quiet{background:#ffffff10;color:white;border-color:#ffffff38;padding:8px 16px;min-height:44px;min-width:82px;text-align:center}
.pose-book .pages-quiet:hover{background:#fff2}
.pose-book input[type=range]{display:block;width:100%;height:44px;accent-color:#ff4964;margin:0 auto -10px;cursor:pointer}
.pose-book :focus-visible{outline:3px solid #fff;outline-offset:3px}
.pose-notes ol{list-style:none;counter-reset:step;padding:0;margin:14px 0 24px;color:var(--muted)}
.pose-notes li{display:flex;gap:14px;align-items:baseline;font-size:15px;line-height:1.53;padding:10px 0}
.pose-notes li+li{border-top:1px solid var(--border-hi)}
.pose-notes li:before{content:counter(step,decimal-leading-zero);counter-increment:step;font:700 13px/1.3 ui-monospace,monospace;color:var(--hot)}
.clip-privacy,.clip-intake{margin:32px 0 24px;padding-top:24px;border-top:1px solid var(--border-hi);max-width:1050px}
.clip-intake p{max-width:75ch}
.clip-intake [data-access]:empty{display:none}
@media(max-width:720px){.lesson-grid{grid-template-columns:minmax(0,1fr);gap:26px}.pose-notes li{font-size:14px}.pose-foot b{font-size:13px}}
.service-form,.account-box{background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;padding:clamp(18px,2.6vw,32px);display:grid;gap:16px;min-width:0}
.service-form p,.account-orders p{font-size:14px}
.service-form p{margin-top:-8px}
.service-form label,.account-options label{display:grid;gap:7px;min-width:0;font-size:14px;font-weight:660;color:var(--ink)}
.service-form label.check-row{display:grid;grid-template-columns:20px 1fr;align-items:start;gap:8px;cursor:pointer;line-height:1.5;font-size:13px;color:var(--text);font-weight:470}
.service-form input[type=checkbox]{margin:1px 0;accent-color:var(--red);width:18px;height:18px}
.service-form :is(input:not([type=checkbox]),textarea,select),.account-options select{
  border-radius:10px;background:var(--bg);color:var(--text);min-height:48px;padding:11px;border:1px solid var(--border-hi);
  width:100%;min-width:0;font:470 16px/1.4 Inter,system-ui,sans-serif}
.service-form input[type=file]{font-size:13px;padding:6px}
.service-form ::file-selector-button{font:650 13px Inter,system-ui,sans-serif;padding:10px 12px;color:var(--ink);background:var(--surface-2);border:1px solid var(--border);border-radius:7px;cursor:pointer}
.service-form textarea{resize:vertical}
.service-form output{font-size:14px;line-height:1.45;color:var(--green)}
.service-form output:empty{display:none}
.service-form [hidden],.order-list [hidden]{display:none!important}
.service-form [aria-invalid=true]{border-color:var(--hot)!important}
.service-form p:empty,.order-list p:empty{display:none}
.service-form a:not(.pages-quiet){color:inherit;text-decoration:underline}
.service-form [role=status]{font-weight:600;color:var(--ink);margin:0}
.service-form #contact-error{color:var(--ink);font-weight:650;font-size:14px;line-height:1.5;border-inline-start:3px solid var(--hot);padding-inline-start:9px}
body[data-page] #store-help .help-actions .help-compose{color:#fff;border-color:#c41d30;background:#c41d30}
body[data-page] #store-help .help-actions .help-compose+.help-email{color:inherit;background:transparent;border-color:var(--help-line)}
#support-form [data-contact-note]:empty{display:none}
#support-form [data-contact-email]{scroll-margin:88px 0}
.service-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.service-actions .pages-quiet{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;padding:10px 15px}
.service-pair{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px;min-width:0}
.page-feedback{max-width:840px}
.help-contact .help-actions{margin-top:18px}
.order-list{display:grid;gap:12px}
.order-list ol{padding:0;margin:0;list-style:none}
.order-list li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-block:13px;border-bottom:1px solid var(--border);font-size:14px}
.order-list li span{color:var(--muted)}
@media(max-width:560px){.service-pair{grid-template-columns:minmax(0,1fr)}.service-actions>*{width:100%}.order-list li{display:grid}}

.account-box{margin:auto;gap:24px}
.account-top,.account-actions,.account-orders{display:flex;align-items:center;justify-content:space-between;gap:12px}
.account-top h1{font:740 clamp(24px,3.4vw,36px)/1.16 Inter,system-ui,sans-serif;letter-spacing:-.04em;text-transform:none;margin:8px 0 0}
.account-top>div{min-width:0}
.account-actions{gap:8px;flex:none}
.pages-quiet{border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font-size:14px;font-weight:630;min-height:46px;border-radius:12px;padding:10px 16px;white-space:nowrap}
.account-orders{border-block:1px solid var(--border);text-decoration:none;color:var(--ink);padding:21px 0}
.account-orders span{font-size:22px;color:var(--hot)}
.account-orders h2{font-size:19px;margin-bottom:3px}
.account-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
@media(max-width:740px){
  .film-grid,.pages-columns{grid-template-columns:1fr;gap:24px}
  .film-card{max-width:472px;margin:auto;width:100%}.film-card>div{aspect-ratio:16/9}
  .pages-columns .pages-lead{margin-bottom:16px}
  .pages-aside{padding-top:16px}
  .account-top{align-items:start;flex-direction:column;gap:18px}
  .account-options{gap:10px}
  .account-box{gap:18px}
  .account-actions{flex-wrap:wrap}
  .account-actions button{font-size:13px;padding:12px 14px}
  .account-options select{font-size:16px;padding:9px}
}
@media(max-width:380px){.account-options{grid-template-columns:1fr}.account-actions button{flex:1 0 auto}}
@media(prefers-reduced-motion:no-preference){
  .channel-list a,.film-card{transition:background .16s,border-color .16s}
  .film-card img{transition:transform .35s}
  .film-card:hover img{transform:scale(1.045)}
}

/* Collection navigation lives in the page flow. Each category is a normal link. */
body[data-page] .page-icon{flex:none;display:inline-block;vertical-align:middle}
body[data-page] #top-nav :is(a,.catalog-toggle,[data-appearance]){gap:6px;transition:background .18s ease,color .18s ease}
body[data-page] #top-nav :is(a,.catalog-toggle,[data-appearance]) .page-icon{transition:color .18s ease;color:#b6bdca}
body[data-page] #top-nav :is(a,.catalog-toggle,[data-appearance]):is(:hover,[aria-expanded=true],[aria-current]) .page-icon{color:#ff7d85}
body[data-page] #top-nav :is(a,.catalog-toggle,[data-appearance]):active{background:#531924}
body[data-page] #top-nav .catalog-toggle{display:flex;align-items:center;cursor:pointer;font:660 14px Inter,system-ui,sans-serif;letter-spacing:-.025em;color:#ebecf2;min-height:44px;padding:0}
body[data-page] #top-nav .catalog-toggle .page-icon:last-child{width:14px;height:14px;transition:transform .16s}
body[data-page] #top-nav .catalog-toggle[aria-expanded=true] .page-icon:last-child{transform:rotate(-180deg)}
body[data-page] .nav-catalog{position:relative}
body[data-page] #catalog-links{background:#101218;border:0;border-radius:0 0 11px 11px;padding:3px 5px 6px}
body[data-page] #top-nav #catalog-links a{
  font-size:13px;display:flex;justify-content:space-between;border-radius:6px;color:#d4d7df;
  padding:5px 10px;min-height:38px;line-height:1.22
}
body[data-page] #top-nav #catalog-links a:hover{background:#262b34}
body[data-page] #top-nav :is(a,button):focus-visible{outline:2px solid #ff9aa1;outline-offset:-2px}
@media(min-width:1081px){
 body[data-page] #top-nav{gap:clamp(9px,1.16vw,22px)}
 body[data-page] #top-nav :is(a,.catalog-toggle){font-size:clamp(12px,1vw,14px);letter-spacing:-.025em}
 body[data-page] #catalog-links{position:absolute;top:100%;left:-9px;z-index:10;min-width:176px;padding-top:9px;box-shadow:0 12px 22px #0004}
 body[data-page] #top-nav #catalog-links a{white-space:nowrap;width:100%;gap:16px}
 body[data-page] #catalog-links .page-icon{width:14px;height:14px}
 body[data-page] #catalog-links:not([hidden]){animation:catalog-in .16s ease-out}
}
@media(min-width:1081px) and (max-width:1399px){
 body[data-page] header .row{gap:10px;padding-inline:20px}
 body[data-page] #top-nav{gap:clamp(10px,1.04vw,16px)}
 body[data-page] header .tools #account-link{padding:0}
 body[data-page] header .tools #account-link span.acc-txt,body[data-page] #help-button span{display:none}
 body[data-page] header .tools #help-button{padding:0}
 body[data-page] #top-nav :is(a,.catalog-toggle) .page-icon{width:16px;height:16px}
}
@media(min-width:1081px) and (max-width:1199px){
 body[data-page] #top-nav a[data-page-link] .page-icon{display:none}
}
@keyframes catalog-in{from{opacity:0;translate:0 -5px}to{opacity:1;translate:0 0}}
@media(max-width:1080px){
 body[data-page] header #top-nav,body[data-page] header.pages-open #top-nav{
   display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;grid-template-columns:none;
   gap:1px;position:absolute;top:100%;left:0;right:auto;width:min(350px,93vw);border-radius:0 0 20px 0;
   padding:10px 13px 16px;background:#101218;color:#fff;opacity:0;visibility:hidden;pointer-events:none;
   translate:-34px 0;transition:translate .2s cubic-bezier(.22,.7,.2,1),opacity .16s,visibility 0s .2s;
   overscroll-behavior-y:contain;overflow:auto;max-height:calc(100vh - 104px);max-height:calc(100dvh - 104px)
 }
 body[data-page] header.pages-open #top-nav{opacity:1;translate:0 0;visibility:visible;pointer-events:auto;transition-delay:0s}
 body[data-page] #top-nav :is(.catalog-toggle,a,.nav-account,[data-appearance]){padding:0 13px;width:100%;justify-content:flex-start;font-size:15px;min-height:48px;gap:12px}
 body[data-page] #top-nav .catalog-toggle .page-icon:last-child{margin-left:auto}
 body[data-page] #top-nav>a:hover,body[data-page] #top-nav .catalog-toggle:hover{background:#242731;border-radius:8px}
 body[data-page] #top-nav .nav-catalog{margin:0}
 body[data-page] #catalog-links{margin:0 0 4px;padding:0 0 0 28px;background:none;border-radius:0}
 body[data-page] #top-nav #catalog-links a{min-height:44px;padding:3px 11px;font-size:14px;font-weight:530}
 body[data-page] #top-nav #catalog-links .page-icon{width:14px;height:14px;margin-left:auto;color:#a8acb8}
 body[data-page] #catalog-links:not([hidden]){animation:catalog-in .15s ease-out}
 body[data-page] #top-nav :is(a,button,.nav-catalog){flex:none}
}
/* Each real item retains its original card, details, wish button and prices. */
body[data-page=shop] #new{min-width:0;overflow-anchor:none;scroll-margin-top:calc(var(--top-h,68px) + 10px)}
body[data-page=shop] #new:not(.catalog-home){scroll-margin-top:var(--top-h,57px);padding-top:12px}
body[data-page=shop] #new:focus-visible{outline:none}
body[data-page=shop] #new:focus-visible #heading h2{position:relative}
body[data-page=shop] #new:focus-visible #heading h2::before{content:"";position:absolute;inset:3px auto 3px -7px;width:3px;border-radius:3px;background:#ee3349}
@media(forced-colors:active){body[data-page=shop] #new:focus-visible #heading h2{outline:2px solid Highlight}}
body[data-page=shop] #filters{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;overscroll-behavior-inline:contain;padding:10px 2px 12px;scrollbar-width:none;position:relative}
body[data-page=shop] #filters::-webkit-scrollbar{display:none}
body[data-page=shop] #filters button{min-height:44px;flex:0 0 auto;padding-inline:16px;white-space:nowrap;font-size:13px}
body[data-page=shop] #filters button:focus-visible{outline-offset:-3px}
body[data-page=shop] .missing-format{padding:20px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:14px}
body[data-page=shop] .missing-format p,body[data-page=shop] .held-choice{color:var(--muted);line-height:1.5;margin:0}
body[data-page=shop] .missing-format svg{height:25px;width:25px;color:#f34953}
body[data-page=shop] .missing-format button{padding:6px 0;min-height:44px;text-decoration:underline}
body[data-page=shop] .held-choice{padding-block:10px;font-size:14px}
body[data-page=shop] #grid.shelves{display:flex;flex-direction:column;gap:22px;min-width:0}
body[data-page=shop] .catalog-group{min-width:0;width:100%;padding-block:0}
body[data-page=shop] .shelf-heading{display:flex;align-items:center;min-height:44px;gap:8px;margin-bottom:10px}
body[data-page=shop] .shelf-heading h2{font:730 clamp(22px,2.1vw,32px)/1.1 Chakra,Inter,sans-serif;color:var(--text);letter-spacing:-.04em;display:flex;align-items:center;gap:11px;margin:0}
body[data-page=shop] .shelf-heading h2:before{content:"";height:.75em;width:5px;transform:skew(-10deg);background:var(--red-hi)}
body[data-page=shop] .shelf-controls{display:flex;gap:6px;margin-left:auto}
body[data-page=shop] .shelf-controls button{border-radius:50%;border:1px solid var(--border-hi);height:44px;width:44px;padding:0;color:var(--text);display:grid;place-items:center;background:var(--surface);transition:color .18s,border-color .18s}
body[data-page=shop] .shelf-controls button:disabled{opacity:.34;cursor:default}
body[data-page=shop] .shelf-controls button:enabled:hover{color:var(--hot);border-color:currentColor}
body[data-page=shop] .shelf-items{
 --rail-gap:16px;--tile-count:4;display:grid;grid-auto-flow:column;
 grid-auto-columns:calc((100% - (var(--tile-count) - 1) * var(--rail-gap)) / var(--tile-count));
 gap:var(--rail-gap);padding:3px 0 12px;overflow-x:auto;overscroll-behavior-inline:contain;scroll-snap-type:x mandatory;
 scroll-padding-left:0;scrollbar-width:thin;scrollbar-color:var(--border-hi) transparent
}
body[data-page=shop] .shelf-items>*{scroll-snap-align:start;min-width:0;align-self:stretch}
body[data-page=shop] .shelf-items:focus-visible{outline:2px solid var(--red-hi);outline-offset:-2px}
body[data-page=shop] .shelf-items :focus-visible{outline-offset:-3px}
body[data-page=shop] .shelf-items article{display:flex;flex-direction:column;margin:0}
body[data-page=shop] .shelf-items .tile{margin-top:auto}
body[data-page=shop] .shelf-items .wish{min-width:44px;min-height:44px}
body[data-page=shop] .shelf-items .card{min-width:0;text-align:left}
body[data-page=shop] .shelf-items .card .desc{width:100%}
body[data-page=shop] .shelf-items .card .desc :is(small,strong,span){overflow-wrap:anywhere;height:auto;white-space:normal}
body[data-page=shop] .all-packs{display:inline-flex;align-items:center;justify-content:center;padding:3px 5px;min-height:44px;text-decoration:underline;text-underline-offset:4px;font-size:13px;color:var(--text)}
body[data-page=shop] .bundle-option{
 display:flex;flex-direction:column;gap:12px;padding:0 0 14px;
 text-align:start;text-decoration:none;border:1px solid var(--border-hi);border-radius:17px;overflow:hidden;
 color:var(--text);background:var(--surface);min-width:0;white-space:normal;transition:border-color .15s
}
body[data-page=shop] .bundle-option:is(:hover,:focus-visible){border-color:var(--red-hi)}
body[data-page=shop] .bundle-visual{position:relative;display:block;width:100%;background:#101116;overflow:hidden;aspect-ratio:1}
body[data-page=shop] .bundle-visual img{display:block;width:100%;height:100%;object-fit:contain}
body[data-page=shop] .bundle-visual span{position:absolute;top:10px;right:10px;display:grid;place-items:center;min-width:38px;height:33px;padding:0 8px;border-radius:10px;background:#11131ded;color:white;font:750 18px/1 Chakra,Inter,sans-serif}
body[data-page=shop] .bundle-info,body[data-page=shop] .bundle-bill{display:grid;gap:4px;padding-inline:14px;overflow-wrap:anywhere}
body[data-page=shop] .bundle-info small{font:720 11px/1.4 Inter,sans-serif;text-transform:uppercase;color:var(--hot);letter-spacing:.09em}
body[data-page=shop] .bundle-info strong{font:700 clamp(19px,1.72vw,25px)/1.15 Chakra,Inter,sans-serif;letter-spacing:-.03em}
body[data-page=shop] .bundle-info span,body[data-page=shop] .bundle-bill>span:last-child{color:var(--muted);font:500 13px/1.4 Inter,sans-serif}
body[data-page=shop] .bundle-info .one-shown{font-size:12px}
body[data-page=shop] .bundle-colors{display:flex;gap:4px;padding-block:2px}
.bundle-colors>i{border-radius:50%;width:15px;height:15px;border:1px solid #969aa5}
.bundle-colors .sw-clear{background:linear-gradient(130deg,#d2e0e4,white 53%,#bfced5)}
.bundle-colors .sw-ice{background:linear-gradient(135deg,#cee3fe,#53b0e5)}
.bundle-colors .sw-red{background:#ef2432}
.bundle-colors .sw-black{background:#11131c}
.bundle-colors .sw-white{background:#fff}
.bundle-colors .sw-gray{background:#82838b}
.bundle-colors .sw-glow{background:#45dcfb}
.bundle-colors .sw-split{background:linear-gradient(118deg,#1b68ef 50%,#f98612 50%)}
body[data-page=shop] .bundle-bill{margin-top:auto}
body[data-page=shop] .bundle-price{display:flex;gap:4px 9px;align-items:baseline;flex-wrap:wrap;font:720 clamp(20px,1.6vw,24px)/1.15 Chakra,Inter,sans-serif;letter-spacing:-.025em;color:#52d78c}
html[data-theme=light] body[data-page=shop] .bundle-price{color:#12673f}
body[data-page=shop] .bundle-price s{font:500 13px/1.4 Inter,sans-serif;color:var(--muted)}
body[data-page=shop] .bundle-option b{display:flex;align-items:center;justify-content:space-between;font:680 14px/1.2 Inter,sans-serif;margin:0 13px;background:var(--bg);padding:10px 12px;border-radius:10px;min-height:44px;border:1px solid var(--border-hi)}
body[data-page=shop] .bundle-option b svg{width:18px;height:18px}
body[data-page=shop] .bundle-option:is(:hover,:focus-visible) b{color:white;background:#bd142b}
body[data-page=shop] #grid:not(.shelves):has(.bundle-option){grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr))}
@media(max-width:380px){body[data-page=shop] .all-packs{font-size:11px;padding-inline:0}body[data-page=shop] [data-shelf=packs] .shelf-heading{gap:4px}}
@media(prefers-reduced-motion:reduce){body[data-page=shop] .bundle-option{transition:none}}
@media(min-width:1050px) and (max-width:1399px){
 body[data-page=shop] .shelf-items{--tile-count:3}
 body[data-page=shop]:has(#sticky-cart .side-lines) .shelf-items{--tile-count:2.75}
}
@media(min-width:741px) and (max-width:1049px){body[data-page=shop] .shelf-items{--tile-count:2.75}}
@media(max-width:740px){
 body[data-page=shop] .shelf-items{--rail-gap:12px;grid-auto-columns:clamp(218px,65.8vw,287px);padding-bottom:7px}
 body[data-page=shop] .shelf-items:has(>:only-child){grid-auto-columns:min(100%,340px)}
 body[data-page=shop] #grid:not(.shelves)>.bundle-option{display:grid;grid-template-columns:32% minmax(0,1fr);padding:10px;gap:8px 12px;align-items:start}
 body[data-page=shop] #grid:not(.shelves) .bundle-visual{grid-row:span 2;border-radius:9px}
 body[data-page=shop] #grid:not(.shelves) .bundle-visual span{top:auto;right:3px;bottom:3px;font-size:14px;min-width:28px;height:24px;padding:0 5px}
 body[data-page=shop] #grid:not(.shelves) :is(.bundle-info,.bundle-bill){padding:0}
 body[data-page=shop] #grid:not(.shelves) .bundle-option b{grid-column:1/-1;margin:0}
 body[data-page=shop] #grid:not(.shelves) .bundle-option .bundle-info strong{font-size:18px}
 body[data-page=shop] #grid:not(.shelves):has(.bundle-option){grid-template-columns:repeat(auto-fit,minmax(min(304px,100%),1fr))}
 body[data-page=shop] #filters button{font-size:12.5px;padding-inline:13px}
 body[data-page=shop] #grid.shelves{gap:18px}
 body[data-page=shop] .shelf-heading{margin-bottom:4px}
 body[data-page=shop] #heading h2{font-size:21px}
 body[data-page=shop] #filters{padding-block:6px 7px}
}
.answer-tools{display:grid;gap:12px;margin-bottom:18px}
.answer-tools label{display:flex;align-items:center;gap:10px;border-radius:13px;background:var(--surface);border:1px solid var(--border-hi);padding-inline:15px;max-width:670px}
.answer-tools input{border:none;background:transparent;color:var(--ink);padding:12px 0;font:500 16px/1.5 Inter,sans-serif;min-height:48px;min-width:0;width:100%}
.answer-tools label:focus-within{outline:2px solid var(--hot);outline-offset:2px}
body[data-page] .answer-tools input:focus-visible{outline:0}
body[data-page] #panel .member-panel :is([data-member-submit],.member-switch,button.continue){display:flex;align-items:center;justify-content:center;width:100%;text-align:center;min-height:44px!important}
body[data-page] #panel .member-panel .member-switch{margin:8px auto!important;border:1px solid var(--border-hi);border-radius:12px;font-size:14px!important}
#shop-lead .lead-jump [data-browse=saved] svg{transform:none;fill:var(--hot);color:var(--hot)}
body[data-page] .account-saved{display:flex;align-items:center;gap:10px;min-height:44px;color:var(--text);font-size:14px;font-weight:650;text-decoration:none}
.account-saved strong{margin-left:auto}
.account-saved svg{color:var(--hot);width:20px;height:20px;flex:none}
.account-saved:hover span{text-decoration:underline;text-underline-offset:4px}
.member-picks{background:var(--surface);color:var(--text);border:1px solid var(--border);padding:12px 16px;margin:18px 0;border-radius:14px}
.member-picks summary{padding:12px 0;cursor:pointer;font-weight:650}
.pick-body p{font:400 14px/1.6 Inter,sans-serif;max-width:65ch;overflow-wrap:anywhere}
.pick-body ul{padding:0;margin:0}
.pick-body li{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 0;justify-content:space-between;border-block-start:1px solid var(--border)}
body[data-page=shop] article .desc>.picked-total{color:var(--text);display:block;font-size:12px;line-height:1.4;font-weight:600}
body[data-page] #panel .member-panel label{display:block;margin:12px 0 6px}
body[data-page] #panel .member-panel input{font-size:16px;min-height:44px}
body[data-page] #panel .member-panel p{line-height:1.48}
body[data-page] #panel .member-panel .fine a{display:inline-flex;align-items:center;min-height:36px;max-width:100%;overflow-wrap:anywhere}
@media(min-width:560px) and (max-width:1049px) and (max-height:520px){
  /* Retain the header bag, return its second action to document flow. */
  body[data-page=shop]{padding-bottom:env(safe-area-inset-bottom)}
  body[data-page=shop] #mobile-cart{position:static;padding-bottom:8px}
}
.answer-tools input::placeholder{color:var(--muted)}
.answer-tools [role=group]{display:flex;flex-wrap:wrap;gap:6px}
.answer-tools button{font-size:14px;color:var(--ink);border:1px solid var(--border-hi);border-radius:32px;padding:8px 16px;min-height:44px;background:var(--surface)}
.answer-tools button[aria-pressed=true]{color:var(--bg);background:var(--text)}
.answer-tools .answer-count{margin:0;font-size:14px}
.answer-tools .answer-count:empty{display:none}
@media(max-width:520px){.answer-tools button{font-size:13px;padding-inline:11px}}
@media(prefers-reduced-motion:reduce){body[data-page] *,body[data-page] *::before,body[data-page] *::after{scroll-behavior:auto!important;transition-duration:0s!important;animation:none!important}}
`;

// Unreleased pages are not included in the customer stylesheet.
const developmentStyle=`
.studio-mark{display:inline-block;margin-inline-start:2px;font:800 .95em/1 system-ui;color:var(--hot);vertical-align:super}
.game-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,6vw,94px);align-items:start}
.game-stage{align-items:center;grid-template-columns:minmax(0,1.18fr) minmax(240px,.82fr);max-width:1020px;margin:auto}
.game-story .pages-lead{margin-bottom:12px}.game-story .pages-lead p{max-width:46ch}
.game-testing{display:inline-flex;align-items:center;gap:8px;color:var(--ink);font-size:13px;font-weight:650;line-height:1.45}
.game-testing:before{content:"";background:var(--hot);height:8px;width:8px;flex:none;border-radius:50%}
.game-reward{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;margin-top:22px;max-width:470px;padding:17px 18px;border:1px solid var(--red-bd);border-radius:15px;background:radial-gradient(ellipse at 100% 65%,var(--red-bg),transparent 76%),var(--surface)}
.game-reward small{display:block;font-size:12px;font-weight:750;letter-spacing:.035em;line-height:1.4;color:var(--hot);text-transform:uppercase;text-wrap:balance}
.game-reward h2{margin-top:6px;font-size:clamp(17px,1.55vw,21px);line-height:1.24;letter-spacing:-.025em;text-wrap:balance;overflow-wrap:anywhere}
.game-reward svg{display:block;width:clamp(56px,6vw,80px);height:auto;color:var(--hot)}
.game-scenes{display:grid;gap:8px;margin-top:20px;max-width:470px}
.game-scenes button{display:flex;align-items:center;gap:14px;padding:13px 16px;min-height:46px;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:12px;text-align:left;font-size:15px;font-weight:670}
.game-scenes button span{font:700 16px Chakra,Inter,sans-serif;color:var(--muted)}
.game-scenes button[aria-pressed=true]{background:var(--red-bg);border-color:var(--hot)}
.game-scenes button[aria-pressed=true] span{color:var(--hot)}
#game-screens{display:grid;justify-items:center;gap:12px;margin:0;isolation:isolate;position:relative}
#game-screens:before{content:"";position:absolute;inset:-6% 0 0;background:radial-gradient(ellipse,#df253541,transparent 68%);z-index:-1}
#game-screens img{display:block;width:clamp(215px,28vh,313px);max-width:100%;height:auto;object-fit:contain;border:5px solid #22242b;border-radius:25px;box-shadow:var(--shadow)}
#game-screens figcaption{font-size:12px;color:var(--muted)}
.game-credit{max-width:1020px;margin:36px auto 0;font-size:12px!important}
.card-album{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(350px,1fr);align-items:center;gap:clamp(20px,4vw,56px);max-width:1130px;margin:0 0 32px}
.album-print{isolation:isolate;position:relative;margin:0;min-width:0;touch-action:pan-y pinch-zoom}
.album-print img,.album-choices img{display:block;aspect-ratio:5/3;width:100%;height:auto;object-fit:contain}
.album-face{box-shadow:0 12px 25px #0002;border-radius:clamp(12px,2vw,19px);background:#1e1e1d}
.album-print figcaption{margin-top:16px;display:flex;align-items:center;gap:13px}
.album-print figcaption span{font:650 13px/1.4 ui-monospace,monospace;letter-spacing:.04em;color:var(--muted)}
.album-print figcaption strong{font:740 21px/1.25 Chakra,Inter,sans-serif}
.album-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 12px;margin:18px 0 0}
.album-choices button{border:0;min-width:0;background:transparent;padding:0;display:grid;color:var(--ink);align-content:start;gap:9px;cursor:pointer}
.album-choices button img{border-radius:9px;outline:2px solid transparent;outline-offset:2px;transition:outline-color .14s ease,transform .15s ease}
.album-choices button:focus-visible{border-radius:8px;outline-offset:6px}
.album-choices button[aria-pressed=true] img{outline-color:var(--hot)}
.album-choices button[aria-pressed=true]{color:var(--hot)}
.album-choices span{font:650 clamp(12px,1vw,14px)/1.4 Inter,system-ui,sans-serif;text-align:center}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.album-choices button:hover img{transform:translateY(-3px)}}
.card-rules{margin-bottom:24px;max-width:940px}
.card-rules p a{white-space:nowrap}
.gift-panel{margin:32px 0}
.account-box .gift-panel{margin:0;min-width:0}
.page-sheet .account-codes .pages-more,.page-sheet .gift-panel .pages-more{margin:0}
.gift-panel>p .pages-more{display:inline;padding:4px 0}
.account-box .gift-panel .service-form{max-width:none;border:0;border-radius:0;background:none;padding:0}
.account-codes p,.reserved-gifts p,.gift-panel [data-reward-status]{color:var(--muted);font-size:14px;line-height:1.5;margin:6px 0 0}
.gift-panel [data-reward-status]:empty,.reserved-gifts[hidden]{display:none}
.reserved-gifts{display:grid;gap:6px;margin:16px 0;min-width:0;text-align:left}
.reserved-gift{position:relative;border-radius:12px;background:var(--surface);border:1px solid var(--border-hi);padding:14px 14px 14px 24px;overflow-wrap:anywhere}
.reserved-gift:before{content:"";position:absolute;inset:16px auto 16px 10px;width:4px;background:#d81e36;border-radius:4px}
.reserved-gift strong{color:var(--ink);font-size:16px;line-height:1.25}
.reserved-gifts>.reserved-gift p{color:var(--muted);font:inherit;font-size:14px;line-height:1.5;text-transform:none;letter-spacing:normal}
.gift-panel .service-form{margin-top:16px;max-width:620px}
.gift-panel p,.gift-panel ul{max-width:62ch}
.gift-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.gift-grid label:only-child{grid-column:1/-1}
@media(max-width:820px){.card-album{grid-template-columns:minmax(0,1fr);gap:24px;max-width:580px}.album-choices{gap:15px 12px;margin-top:14px}.album-print figcaption{margin-top:10px}.page-sheet .album-side h2{font-size:16px}.album-print figcaption strong{font-size:19px}.gift-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:740px){
  .game-stage{grid-template-columns:1fr;gap:24px}
  .game-stage{gap:21px}
  .game-story h1{font-size:clamp(32px,9vw,48px)}
  .game-reward{margin-top:16px;padding:13px 14px;max-width:none;gap:10px}
  .game-reward small{font-size:11px}
  .game-reward h2{font-size:16px;margin-top:4px}
  .game-reward svg{width:clamp(40px,13vw,60px)}
  .game-scenes{margin-top:18px;grid-template-columns:repeat(3,minmax(0,1fr));max-width:none;gap:6px}
  .game-scenes button{display:grid;gap:4px;align-content:start;font-size:12px;line-height:1.25;padding:8px 10px}
  .game-scenes button span{font-size:13px}
  #game-screens img{width:min(68vw,268px)}
}
@media(prefers-reduced-motion:no-preference){
  .game-scenes button{transition:background .16s,border-color .16s}
}

`;
export const arrivalStyle=`
body[data-page] #top-nav #catalog-links .arrival-link{color:var(--hot);font-weight:750}
.arrival-bottom a,.arrival-more{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font-weight:740}
.arrival-more svg,.arrival-bottom svg{color:var(--hot);flex:none}
.page-arrivals .pages-lead{margin:0}
.page-arrivals .pages-lead p:last-child{margin:10px 0 0;max-width:39em}
.arrival-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:20px;align-items:end;margin-bottom:22px}
.arrival-filters,.arrival-finish{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.page-arrivals button{font:inherit;cursor:pointer;border:0;padding:0;background:none;color:inherit;box-shadow:none;min-width:0}
.page-arrivals .arrival-filters button{font-size:14px;font-weight:680;padding:0 17px;border-radius:40px;min-height:42px;line-height:1.2;border:1px solid var(--line)}
.page-arrivals .arrival-filters [aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#new .kit-viewer{display:contents}
#grid [data-catalog-kit]{min-width:0;padding:0;align-self:stretch}
#grid [data-catalog-kit] .arrival-tile{height:100%}
#grid [data-catalog-kit] .arrival-info h2{font-size:clamp(18px,1.6vw,23px);min-height:2.36em}
#grid .kit-related{display:flex;align-items:center;justify-content:space-between;gap:4px;color:var(--ink);background:transparent;border:0;border-top:1px solid var(--line);margin:0 14px;text-align:left;font-family:inherit;font-size:13px;line-height:1.3;font-weight:650;min-height:44px;padding:9px 0;cursor:pointer}
#grid .kit-related svg{flex:none;color:var(--hot)}
#grid .kit-related:hover{color:var(--hot)}
@media(max-width:540px){
  #grid:not(.shelves) [data-catalog-kit] .arrival-info h2{font-size:clamp(16px,4.45vw,20px)}
  #grid .kit-related{font-size:12px;margin:0 10px}
}
.arrival-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,2vw,24px);align-items:stretch}
.page-arrivals .arrival-tile{padding:0;margin:0;position:relative;display:flex;min-width:0;flex-direction:column;overflow:hidden;background:var(--surface);border:1px solid var(--line);border-radius:18px}
.arrival-tile>button[data-enlarge]{position:relative;display:block;flex:none;width:100%;aspect-ratio:1;border-radius:0;overflow:hidden;background:#111217}
.arrival-image{display:block;position:relative;overflow:hidden;width:100%;aspect-ratio:1;background:#fff}
.arrival-image[data-waiting]::after{content:attr(data-waiting);position:absolute;inset:auto 8px 8px auto;pointer-events:none;border-radius:6px;background:#10131bec;color:white;padding:4px 7px;font-size:12px;max-width:calc(100% - 30px);overflow-wrap:anywhere}
.arrival-color [data-photo-note]{margin-top:3px;color:var(--ink)}
.arrival-image img{width:100%;display:block;aspect-ratio:1;height:auto;object-fit:contain}
.arrival-image img[src*="/arrival-"]{position:absolute;background:transparent;width:var(--shot);max-width:none;height:auto;aspect-ratio:auto;left:var(--x);top:var(--y);clip-path:var(--view);transition:none;transform:none}
.arrival-image img[src$="filo-white-red.jpg"]{--shot:185%;--x:-86%;--y:3%;--view:polygon(53% 5%,98% 5%,98% 65%,60% 65%,60% 35%,53% 35%)}
.arrival-image img[src$="filo-white-blue.jpg"]{--shot:178%;--x:-76.3%;--y:-2.5%;--view:polygon(53% 6%,95% 6%,95% 71%,68% 71%,68% 62%,60% 62%,60% 36%,51.5% 32%,48.1% 31%,48.1% 27.3%,51.9% 25.9%)}
.arrival-image img[src$="aracno-red.jpg"]{--shot:166%;--x:-73%;--y:8%;--view:polygon(52% 0,99% 0,99% 65%,71.4% 65%,71.4% 67.6%,68.6% 67.6%,68.6% 65%,52% 65%)}
.arrival-image img[src$="aracno-blue.jpg"]{--shot:172%;--x:-76.8%;--y:6%;--view:inset(0 0 35% 49.1%)}
.arrival-image img[src$="unidad-red.jpg"]{--shot:164%;--x:-73%;--y:3%;--view:inset(0 0 42% 60%)}
.arrival-tile>button span{position:absolute;top:12px;left:12px;color:white;line-height:1;font-weight:680;font-size:11px;padding:7px 9px;background:#15161be8;border:1px solid #ffffff38;border-radius:20px}
.arrival-info{padding:clamp(14px,1.7vw,22px);display:flex;flex-direction:column;flex:1;min-width:0;align-items:flex-start}
.arrival-info>small{color:var(--muted);text-transform:uppercase;font-weight:750;letter-spacing:.08em;font-size:11px;line-height:1.4}
.page-arrivals .arrival-info h2{font:700 clamp(18px,2.1vw,27px)/1.18 Chakra,Inter,system-ui,sans-serif;letter-spacing:-.025em;margin:5px 0 9px;color:var(--ink);overflow-wrap:anywhere}
.arrival-finish{gap:0;margin:0 -5px}
.arrival-finish [data-finish]{width:39px;height:42px;display:grid;place-items:center;border-radius:50%}
.arrival-finish i{display:block;width:25px;height:25px;background:var(--chip);border:1px solid #80869699;border-radius:50%}
.arrival-finish [aria-pressed=true] i{outline:2px solid var(--ink);outline-offset:3px}
[data-finish=white]{--chip:#fcfcfe}[data-finish=gray]{--chip:#8e96a3}[data-finish=black]{--chip:#161821}
[data-finish=red]{--chip:#ed343c}[data-finish=green]{--chip:#14a065}[data-finish=blue]{--chip:#3377ef}[data-finish=yellow]{--chip:#ffcb16}
[data-finish=clear]{--chip:linear-gradient(130deg,#a2afbb,#fff 46%,#bcc5ce 53%,#e2f0f9)}[data-finish=purple]{--chip:#8941cb}
[data-finish=redblk]{--chip:linear-gradient(125deg,#e9363f 50%,#171821 50%)}[data-finish=whtred]{--chip:linear-gradient(125deg,#fff 50%,#e9363f 50%)}
[data-finish=whtblu]{--chip:linear-gradient(125deg,#fff 50%,#3377ef 50%)}
.arrival-color{font-size:14px;color:var(--ink);line-height:1.4;margin:5px 0 11px;min-height:2.75em}
.arrival-color small{display:block;text-transform:none;letter-spacing:0;color:var(--muted);font-size:12px;line-height:1.35}
.page-arrivals .arrival-more{font-size:14px;justify-content:space-between;width:100%;gap:5px;margin-top:auto;border-radius:0;border-top:1px solid var(--line);font-weight:700;min-height:44px;padding:9px 0 0}
.arrival-bottom{margin-top:25px}
.arrival-bottom>a{display:inline-flex;min-height:44px}
.page-arrivals .arrival-credit{font-size:12px;line-height:1.55;margin:.8em 0 0}
.arrival-credit a{display:inline;text-decoration:underline;color:inherit}
.page-arrivals .arrival-view{position:fixed;inset:0;width:min(870px,94vw);max-width:94vw;max-height:90dvh;height:fit-content;overflow:auto;overscroll-behavior:contain;padding:0;margin:auto;border-radius:20px;background:var(--surface);border:1px solid var(--line);color:var(--ink);box-shadow:0 24px 80px #0007}
.arrival-view::backdrop{background:#03050bd6}
html:has(.arrival-view[open]){overflow:hidden}
.arrival-detail{position:relative;display:grid;grid-template-columns:1.15fr 1fr;align-items:center}
.arrival-detail img{background:#111217}
.arrival-detail .arrival-info{padding:48px 24px 24px}
.page-arrivals [data-arrival-close]{z-index:1;position:absolute;top:10px;right:10px;width:44px;height:44px;font:400 26px/1 system-ui;display:grid;place-items:center;border-radius:50%;background:#14151de6;border:1px solid #fff4;color:white}
.arrival-detail .arrival-color{margin:3px 0;min-height:0}
.page-arrivals .arrival-info .arrival-color{width:100%;margin:4px 0 13px;min-height:0}
.page-arrivals .arrival-info .arrival-color [data-arrival-price]{display:flex;flex-wrap:wrap;gap:3px 10px;align-items:baseline;font-size:12px;line-height:1.25;margin-top:7px}
.page-arrivals .arrival-color [data-arrival-price] .arrival-amount{margin:0;font:760 clamp(21px,5vw,25px)/1.12 Inter,system-ui,sans-serif;letter-spacing:-.035em;color:var(--ink);font-variant-numeric:tabular-nums}
.page-arrivals .arrival-color [data-arrival-price]:has(s) .arrival-amount{color:var(--green,#52d78c)}
.page-arrivals .arrival-color .arrival-off{align-self:center;flex:none;border:0;white-space:nowrap;padding:5px 7px;border-radius:6px;font:800 12px/1.1 Inter,system-ui,sans-serif}
.page-arrivals .arrival-color .price-reference{font-size:12px}
.page-arrivals .arrival-detail .arrival-color .arrival-amount{font-size:27px}
.page-arrivals .arrival-expiry,.page-arrivals .arrival-saving{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;flex-basis:100%;gap:4px 9px;font-weight:600}
.page-arrivals .arrival-expiry{margin:7px 0 3px;background:color-mix(in srgb,#f05545 10%,transparent);padding:9px 11px;border-radius:10px;color:var(--ink);font-size:14px}
.page-arrivals .arrival-expiry time{font-variant-numeric:tabular-nums;font-weight:800;font-size:16px;color:var(--red-hi,#ff6679)}
.page-arrivals .arrival-saving{padding:5px 10px;border-bottom:1px solid var(--line);font-size:13px}
.page-arrivals .arrival-saving b{color:var(--red-hi,#ff6679)}
.arrival-detail strong{color:var(--ink);font-size:14px}
.arrival-tile:hover{border-color:var(--hot)}
.page-arrivals :focus-visible,.kit-related:focus-visible{outline:3px solid var(--hot);outline-offset:-3px}
@media(max-width:880px){.arrival-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:680px){
  .page-arrivals{padding-top:22px}
  .arrival-head{gap:16px;margin-bottom:16px}
  .arrival-detail{display:block}
  .arrival-detail .arrival-image{width:min(41dvh,100%);margin-inline:auto}
  .arrival-detail .arrival-info{padding:18px}
  .arrival-view .arrival-info h2{font-size:25px}
  .arrival-view .arrival-info p{margin:9px 0;line-height:1.4}
  .arrival-filters{gap:5px}
  .page-arrivals .arrival-filters button{padding:0 13px;font-size:13px}
  .arrival-grid{column-gap:10px;row-gap:14px}
  .arrival-tile .arrival-info{padding:12px 10px 6px}
  .arrival-tile .arrival-info h2{font-size:clamp(16px,4.45vw,20px);min-height:2.36em;margin:3px 0}
  .arrival-tile .arrival-info>small{font-size:10px;letter-spacing:.045em}
  .arrival-tile>button span{font-size:10px;left:6px;top:6px;padding:5px 7px}
  .arrival-tile[data-arrival=base] .arrival-finish{display:flex;flex-wrap:wrap}
  .arrival-tile .arrival-color{font-size:13px;margin-bottom:7px}
  .arrival-tile .arrival-color small{font-size:11px}
  .page-arrivals .arrival-more{font-size:13px;min-height:42px;padding:3px 0 0}
  .page-arrivals .arrival-tile{border-radius:13px}
}
@media(max-width:365px){
  .arrival-finish [data-finish]{width:35px;height:40px}
  .page-arrivals .arrival-filters button{font-size:12px;padding:0 10px}
}
@media(max-width:300px){.arrival-grid{grid-template-columns:minmax(0,1fr)}}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
  .arrival-tile img{transition:transform .22s}
  .arrival-tile>button:hover img:not([src*="/arrival-"]){transform:scale(1.035)}
}
`;

export const studioStyle=developmentStyle+arrivalStyle;
