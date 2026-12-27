export const pageStyle=`
/* Appended only by the review-host adapter. Leave the service binding alone. */
body[data-page]{--hot:var(--red-hi);--ink:var(--text);--pad:clamp(16px,3.2vw,40px);color:var(--text);background:var(--bg)}
body[data-page] [hidden],body[data-page] #preview-label.off-shop,body[data-page] #debug-toggle{display:none!important}
body[data-page] #preview-label{position:relative;z-index:3;font-variant-numeric:tabular-nums}
body[data-page] #top:focus{outline:0}
body[data-page] header{position:sticky;top:0;z-index:9;background:#0c0d11f7;color:#f6f6fa}
body[data-page] header .row{display:flex;flex-wrap:nowrap;align-items:center;gap:clamp(8px,1.4vw,22px);height:66px;max-width:1450px;padding-inline:var(--pad)}
body[data-page] header .mark{flex:0 0 auto;white-space:nowrap;font:700 clamp(18px,1.7vw,23px) Chakra,Inter,sans-serif;letter-spacing:-.045em;gap:6px}
body[data-page] header .mark img{width:33px;height:33px}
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
@media(min-width:1050px) and (max-height:640px){
  /* A short laptop window gets one scrollable cart. Never squeeze the item
     list down to zero to fit the price breakdown. */
  body[data-page] #sticky-cart>*{flex:none}
  body[data-page] #sticky-cart .side-lines{overflow:visible;min-height:0}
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
html[data-theme=light] body[data-page] #panel .test-panel :is(.review-example,.community-form,.community-form input,.community-form select,.community-form textarea){
  background:var(--surface-2);color:var(--ink);border-color:var(--border-hi)}
html[data-theme=light] body[data-page] #panel .test-panel .community-note{color:var(--muted)!important}
html[data-theme=light] body[data-page] #panel .test-panel .review-example b{color:#895400}
html[data-theme=light] body[data-page] #panel .test-panel .community-form output{color:var(--good)}
body[data-page] main.wrap{max-width:1430px;padding-inline:var(--pad)}
body[data-page]:not([data-page=shop]){padding-bottom:0}
body[data-page]:not([data-page=shop]) main.wrap{width:100%;max-width:1232px;margin:auto}
body[data-page]:not([data-page=shop]) #note{display:none}
body[data-page] #brand-sections{min-height:min(62vh,770px)}
body[data-page] main footer{margin:50px auto 0;padding:24px 0 32px;line-height:1.7;text-align:left;border-top:1px solid var(--border);color:var(--muted);font-size:12px}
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
  body[data-page] header .mark img{width:25px;height:25px}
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
  body[data-page] header .mark img{width:23px;height:23px}
  body[data-page] .channel-list a{gap:5px;padding:4px}
  body[data-page] .channel-list span{font-size:10px}
  body[data-page] .brand-hero .hero-ctas a{font-size:11px;padding:8px}
}

/* Pages use the shop's existing typography and theme variables. */
body[data-page] .test-panel{margin:16px 0;border:1px solid var(--border);border-radius:13px;padding:0 14px}
body[data-page] .test-panel>summary{font-weight:680;font-size:14px;line-height:1.4;cursor:pointer;min-height:48px;padding-block:13px;list-style-position:inside}
body[data-page] .test-panel>summary span{display:inline-block;vertical-align:1px;text-transform:uppercase;letter-spacing:.05em;background:#909bae1f;color:var(--ink);padding:3px 7px;margin-right:5px;font-size:10px;border-radius:6px}
body[data-page] .test-panel .community-preview{margin:0 0 14px;padding:0;border:none;background:none;box-shadow:none}
body[data-page] .test-panel .sec-kicker{display:none}
body[data-page] .test-panel .community-note{font-size:13px;line-height:1.45;margin:7px 0 14px;color:var(--muted)}
body[data-page] .test-panel .review-example p{overflow-wrap:anywhere}
/* Reserve the close control and the sticky price bar when tabbing through options. */
body[data-page] dialog:has(#panel .product){scroll-padding-block:60px calc(var(--purchase-space,86px) + env(safe-area-inset-bottom))}
body[data-page] dialog:has(#pack-bag-note){--purchase-space:114px}
body[data-page] dialog:has(#panel .product) :is(#close,.actions .wish){min-width:44px;min-height:44px}
body[data-page] .test-panel .ladder-colors label{min-width:0;font-size:12px}
body[data-page] .test-panel :is(select,textarea,input:not([type=checkbox])){min-height:44px;min-width:0;font-size:16px}
body[data-page] #pack-sample-currency{display:block;margin-top:14px;font-size:12px;color:var(--ink)}
body[data-page] #pack-sample-currency+.ladder-total{margin-top:4px}
body[data-page] #panel .product .actions:has(>#pack-bag-note){display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 10px}
body[data-page] #pack-bag-note{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:6px;color:var(--ink);font-size:12px;font-weight:650;line-height:1.35;text-align:right;overflow-wrap:anywhere}
body[data-page] #pack-bag-note b{flex:none;padding:3px 7px;border-radius:6px;background:#909bae25;font-size:11px;font-weight:700}
body[data-page] .review-preview :is(textarea,input,select){max-width:100%;min-width:0}
body[data-page] .test-panel .community-form label{min-width:0}
body[data-page] .test-panel+.test-panel{margin-top:-6px}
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
.game-stage,.pages-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,6vw,94px);align-items:start}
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
.pages-test,.account-box{background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;padding:clamp(18px,2.6vw,32px);display:grid;gap:16px;min-width:0}
.pages-test p,.account-orders p{font-size:14px}
.pages-test p{margin-top:-8px}
.pages-test label,.account-options label{display:grid;gap:7px;min-width:0;font-size:14px;font-weight:660;color:var(--ink)}
.pages-test label.check-row{display:grid;grid-template-columns:20px 1fr;align-items:start;gap:8px;cursor:pointer;line-height:1.5;font-size:13px;color:var(--text);font-weight:470}
.pages-test input[type=checkbox]{margin:1px 0;accent-color:var(--red);width:18px;height:18px}
.pages-test :is(input:not([type=checkbox]),textarea,select),.account-options select{
  border-radius:10px;background:var(--bg);color:var(--text);min-height:48px;padding:11px;border:1px solid var(--border-hi);
  width:100%;min-width:0;font:470 16px/1.4 Inter,system-ui,sans-serif}
.pages-test input[type=file]{font-size:13px;padding:6px}
.pages-test ::file-selector-button{font:650 13px Inter,system-ui,sans-serif;padding:10px 12px;color:var(--ink);background:var(--surface-2);border:1px solid var(--border);border-radius:7px;cursor:pointer}
.pages-test textarea{resize:vertical}
.pages-test output{font-size:14px;line-height:1.45;color:var(--green)}
.pages-test output:empty{display:none}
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
  .film-grid,.pages-columns,.game-stage{grid-template-columns:1fr;gap:24px}
  .film-card{max-width:472px;margin:auto;width:100%}.film-card>div{aspect-ratio:16/9}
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
  .channel-list a,.film-card,.game-scenes button{transition:background .16s,border-color .16s}
  .film-card img{transition:transform .35s}
  .film-card:hover img{transform:scale(1.045)}
}
@media(prefers-reduced-motion:reduce){body[data-page] *,body[data-page] *::before,body[data-page] *::after{scroll-behavior:auto!important;transition-duration:0s!important;animation:none!important}}
`;
