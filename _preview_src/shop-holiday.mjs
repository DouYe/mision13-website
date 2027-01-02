// Storefront artwork. These dates control presentation only, never a sale.
const SEASON = {
  zone:"America/Mexico_City",
  christmas:"2026-12-01",
  reyes:"2027-01-06",
  end:"2027-01-07"
};

// Derive absolute times from local midnights once, keeping the visitor's device
// timezone, UTC midnight and the store's independent price clock out of the rule.
export function calendar(season = SEASON) {
  const local = new Intl.DateTimeFormat("en-US",{
    timeZone:season.zone,year:"numeric",month:"2-digit",day:"2-digit",
    hour:"2-digit",hourCycle:"h23",minute:"2-digit",second:"2-digit"
  });
  function midnight(day) {
    const utc = Date.parse(day+"T00:00:00Z");
    const parts = Object.fromEntries(local.formatToParts(utc).map(({type,value})=>[type,value]));
    const asUTC = Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);
    return utc+(utc-asUTC);
  }
  return {christmas:midnight(season.christmas),reyes:midnight(season.reyes),end:midnight(season.end)};
}

const dates = calendar();
const isoDates = Object.fromEntries(Object.entries(dates).map(([k,t])=>[k,new Date(t).toISOString()]));

export function selectedHoliday(at, boundaries, mexico, pin) {
  if(pin==="christmas"||pin==="reyes")return pin;
  if(at<boundaries.christmas||at>=boundaries.end)return "";
  if(at<boundaries.reyes)return "christmas";
  return mexico?"reyes":"";
}

export function holidayOverride(url) {
  const p=url.searchParams.getAll("holiday");
  return p.length===1&&["christmas","reyes"].includes(p[0])?p[0]:"";
}

// Themed links are intentionally stable during review. The ordinary preview
// can change while open, including after a suspended mobile tab is restored.
export function holidayClock(root,iso,fromMexico,pick) {
  const boundaries=Object.fromEntries(Object.entries(iso).map(([k,t])=>[k,Date.parse(t)]));
  let timer;
  const sync=()=>{
    clearTimeout(timer);
    const now=Date.now();
    const theme=pick(now,boundaries,fromMexico||root.dataset.market==="MXN");
    if(theme)root.dataset.holiday=theme;
    else delete root.dataset.holiday;
    const next=Object.values(boundaries).find(t=>t>now);
    if(next)timer=setTimeout(sync,Math.min(2147480000,next-now+10));
  };
  const market=new MutationObserver(sync);
  market.observe(root,{attributes:true,attributeFilter:["data-market"]});
  window.addEventListener("pageshow",sync);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
  sync();
}

// Both designs share a gold-leaf ink, a four-point glint and the same
// sight-line motif as the MISIÓN13 mark. Everything is drawn locally.
const gold=`<linearGradient id="fest-leaf" x1="0" y1="0" x2=".9" y2="1">
 <stop stop-color="#fffbdc"/><stop offset=".24" stop-color="#ffd277"/>
 <stop offset=".52" stop-color="#dc842d"/><stop offset=".78" stop-color="#ffeb9e"/><stop offset="1" stop-color="#b66826"/>
</linearGradient>
<radialGradient id="fest-halo"><stop stop-color="#ffcf73" stop-opacity=".68"/><stop offset="1" stop-color="#ff9916" stop-opacity="0"/></radialGradient>
<path id="fest-glint" d="M0-9 1.7-1.7 7 0 1.7 1.7 0 9-1.7 1.7-7 0-1.7-1.7Z" fill="#fff3bb"/>
<g id="fest-stars">
 <use href="#fest-glint" x="19" y="87"/><use href="#fest-glint" x="72" y="17"/>
 <use href="#fest-glint" x="216" y="17"/><use href="#fest-glint" x="269" y="69"/>
 <path d="M4 110h1m37-58h1m-23-32h1m21 7h1m12 68h2m-21 12h1m112-77h1m104 52h1m-20-62h1m-7 11h2m-9 64h1" stroke="#f6c273" stroke-linecap="round" stroke-width="2"/>
</g>`;

const gift=`<g id="fest-parcel">
 <path d="M0 9 26 2l23 7v30L26 48 0 39Z" fill="#c71e3e"/>
 <path d="M26 18l23-9v30L26 48Z" fill="#730d33"/>
 <path d="M0 15l26 8 23-9" stroke="#510e28" stroke-width="3" fill="none"/>
 <path d="M-2 7 24 0l27 7-25 10Z" fill="#ff6672"/><path d="M-2 7l28 10 25-10v6l-25 9-28-9Z" fill="#eb3651"/>
 <path d="M9 11 35 3l6 2-26 9v30l-6-2ZM12 3l6-2 23 10v31l-6 2V14Z" fill="url(#fest-leaf)"/>
 <path d="M24 6Q19-13 10-6Q6 1 24 6Q30-13 39-6Q42 2 24 6Z" fill="none" stroke="#ffc24f" stroke-width="3"/>
</g>`;

const christmas=`<defs>
 <radialGradient id="fest-ruby" cx=".34" cy=".22" r=".82"><stop stop-color="#ff8b73"/><stop offset=".28" stop-color="#f73143"/><stop offset=".73" stop-color="#a1072a"/><stop offset="1" stop-color="#580b29"/></radialGradient>
 <radialGradient id="fest-fir" cx=".35" cy=".22" r=".86"><stop stop-color="#2d746b"/><stop offset=".46" stop-color="#043134"/><stop offset=".8" stop-color="#031821"/><stop offset="1" stop-color="#247465"/></radialGradient>
 <g id="fest-needle" fill="none" stroke-linecap="round">
  <path d="M0 0Q30 4 64 0" stroke="#937446" stroke-width="2"/>
  <path d="M7 0 21-13M16 1 32-13M25 1 44-11M36 2 51-6M46 2 66-6M48 2 69 6M41 1 61 11M31 2 49 13M20 2 36 14M10 1 23 13" stroke="#167461" stroke-width="3"/>
  <path d="M10 0 25-7M18 1 36-6M34 2 49-3M48 2 67 0M38 2 57 7M26 2 45 8M18 2 31 9" stroke="#6cb582" stroke-width="1.4"/>
 </g>
 <g id="fest-cap">
  <path d="M0 0V-53" stroke="#e2ad6b" stroke-width="1.2"/>
  <circle cy="-6" r="4" stroke="#efbd76" stroke-width="2" fill="none"/>
  <path d="M-10 5-8-4H8L10 5Z" fill="url(#fest-leaf)"/>
 </g>
</defs>
<path d="M-9 36Q103 133 290 12M-8 45Q132 138 298 5" stroke="#ffcca1" stroke-opacity=".23" fill="none"/>
<use href="#fest-stars"/>
<g transform="translate(288 10)">
 <use href="#fest-needle" transform="rotate(187) scale(1.6)"/><use href="#fest-needle" transform="rotate(151) scale(1.8)"/>
 <use href="#fest-needle" transform="rotate(119) scale(1.45)"/><use href="#fest-needle" transform="translate(-44 -11) rotate(160)"/>
</g>
<g transform="translate(71 58)">
 <use href="#fest-cap" transform="translate(0 -20) scale(.7)"/>
 <circle r="22" fill="url(#fest-ruby)" stroke="#ea4958"/>
 <path d="M-21-4q21 14 42 0M-21 3q21 14 42 0" fill="none" stroke="#ffcd7a" stroke-width="2"/>
 <ellipse cx="-10" cy="-12" rx="6" ry="2.5" transform="rotate(-24 -10 -12)" fill="#ffdcbb" opacity=".83"/>
</g>
<g transform="translate(190 36)">
 <use href="#fest-cap" transform="translate(0 -20) scale(.67)"/>
 <circle r="21" fill="url(#fest-leaf)"/><path d="M-19-5 0 9 19-5M-18 4 0 16 18 4" stroke="#945135" fill="none" stroke-width="1.8"/>
 <use href="#fest-glint" x="-9" y="-11"/>
</g>
<g transform="translate(129 69)">
 <use href="#fest-cap" y="-42"/>
 <circle r="44" fill="url(#fest-fir)" stroke="url(#fest-leaf)" stroke-width="2"/>
 <circle r="39" fill="none" stroke="#ffd6a2" stroke-opacity=".74" stroke-width="1.5" stroke-dasharray="1.3 4.8"/>
 <path d="M-26-21Q-9-38 8-32" stroke="#b8f5d7" fill="none" stroke-width="3" opacity=".42" stroke-linecap="round"/>
 <image href="/assets/logo-13-white.png" x="-30" y="-17.7" width="60" height="35.4"/>
 <use href="#fest-glint" x="28" y="-33"/>
</g>
<use href="#fest-parcel" transform="translate(222 44) rotate(9) scale(1.26)"/>
<use href="#fest-parcel" transform="translate(173 82) rotate(-9) scale(.94)"/>
<use href="#fest-needle" transform="translate(285 105) rotate(166) scale(1.25)"/>
<use href="#fest-needle" transform="translate(287 115) rotate(217) scale(.96)"/>
<use href="#fest-glint" x="51" y="50"/><use href="#fest-glint" x="249" y="31"/>`;

const reyes=`<defs>
 <g id="fest-crown">
  <path d="M-39-8 -20 2 -13-17 0-9 13-17 20 2 39-8 28 38H-28Z" fill="#8b461d"/>
  <path d="M-41-13 -20 4 0-26 20 4 41-13 30 29H-30Z" fill="url(#fest-leaf)" stroke="#ffe5a3" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M-39-8 -20 5-12 29H-29ZM0-24V28L20 5ZM38-7 19 5 12 29H28Z" fill="#a95017" opacity=".62"/>
  <path d="M-31 11 -25 16 -23 23 -29 20ZM31 11 25 16 23 23 29 20ZM0-9 10 6 0 19-10 6Z" fill="currentColor" stroke="#fff1ae" stroke-width="1.4"/>
  <path d="M0-6V6H-7Z" fill="#fff" opacity=".65"/>
  <path d="M-30 27Q0 21 30 27V38Q0 33-30 38Z" fill="url(#fest-leaf)" stroke="#fff2b9" stroke-width="1.3"/>
  <path d="M-27 32Q0 27 27 32" stroke="currentColor" stroke-linecap="round" stroke-width="3.3" stroke-dasharray=".2 7.5" fill="none"/>
  <g fill="#ffde83"><circle cy="-26" r="4.3"/><circle cx="-41" cy="-13" r="3.4"/><circle cx="41" cy="-13" r="3.4"/></g>
 </g>
</defs>
<g fill="none" stroke="#eabb6a">
 <path d="M-9 83Q103-3 208 29T304 9M-8 88Q110-4 214 33T303 11" opacity=".48"/>
 <path d="M67 123A86 86 0 0 1 239 123M84 123A69 69 0 0 1 222 123" opacity=".35"/>
 <path d="M75 123A78 78 0 0 1 231 123" stroke-width="4" stroke-dasharray="1 6" opacity=".4"/>
</g>
<use href="#fest-stars"/>
<g transform="translate(156 23)">
 <circle r="53" fill="url(#fest-halo)"/>
 <path d="M0-23 4-7 14-13 8-4 24 0 8 4 14 12 4 7 0 26-4 7-14 12-8 4-24 0-8-4-14-13-4-7Z" fill="#ffdc79"/>
 <path d="M0-18 2-2 17 0 2 2 0 20-2 2-17 0-2-2Z" fill="#fffde7"/>
</g>
<use href="#fest-crown" transform="translate(85 70) rotate(-15) scale(.77)" color="#15796c"/>
<use href="#fest-crown" transform="translate(223 66) rotate(12) scale(.8)" color="#3548a7"/>
<use href="#fest-crown" transform="translate(155 75) scale(1.08)" color="#b71437"/>
<use href="#fest-parcel" transform="translate(238 85) rotate(6) scale(.87)"/>
<use href="#fest-parcel" transform="translate(37 91) rotate(-9) scale(.75)"/>
<use href="#fest-glint" x="104" y="33"/><use href="#fest-glint" x="198" y="62"/>
<use href="#fest-glint" x="118" y="103"/><use href="#fest-glint" x="262" y="37"/>`;

// Compact corner art also bookends the greeting on larger displays. Reuse
// the opening's scroll progress rather than attaching a new scroll listener.
const corner=(drawing)=>`url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 128"><defs>'+gold+'</defs>'+drawing+'</svg>'
)}")`;

const lights=corner(`<path d="M6-9Q90 95 211 28T334 35M115-1Q195 131 306 45" fill="none" stroke="#c58c50" stroke-width="1.6"/>
 <defs><g id="bulb"><circle cy="10" r="22" fill="url(#fest-halo)"/><rect x="-2" width="4" height="6" rx="1" fill="#cb9047"/>
 <ellipse cy="10" rx="4" ry="6" fill="currentColor" stroke="#ffc65e"/><ellipse cx="-1" cy="8" rx="1" ry="2" fill="white"/></g></defs>
 <g color="#ffeaa7"><use href="#bulb" transform="translate(29 15) rotate(22)"/><use href="#bulb" x="91" y="50"/>
 <use href="#bulb" transform="translate(151 51) rotate(-18)"/><use href="#bulb" x="209" y="29"/>
 <use href="#bulb" x="199" y="75"/><use href="#bulb" x="273" y="65"/></g>
 <g color="#ff5852"><use href="#bulb" x="56" y="36"/><use href="#bulb" x="122" y="54"/><use href="#bulb" x="180" y="43"/>
 <use href="#bulb" x="135" y="29"/><use href="#bulb" x="234" y="78"/></g>
 <path d="M300 0Q258 15 190-6Q250 29 296 13Q272 42 261 47Q295 38 303 28" fill="#15604e"/>
 <path d="M303 4 241 4M297 12l-37 4m38-2-25 23" stroke="#80b696" fill="none"/>
 <circle cx="284" cy="17" r="7" fill="#be1537"/><circle cx="272" cy="14" r="5" fill="#fe4142"/>
 <use href="#fest-glint" x="84" y="30"/><use href="#fest-glint" x="254" y="105"/>`);

const starlight=corner(`<path d="M1 5Q156 133 306 6M44-5Q171 109 309 28" fill="none" stroke="#e9a357" opacity=".68"/>
 <path d="M10-5Q164 132 289 6" stroke="#ffd489" fill="none" stroke-width="2" stroke-linecap="round" stroke-dasharray=".4 9"/>
 <use href="#fest-stars"/>
 <g transform="translate(201 61)"><circle r="62" fill="url(#fest-halo)"/>
 <path d="M0-49 6-11 25-21 13-6 48 0 13 6 25 21 6 11 0 56-6 11-25 21-13 6-48 0-13-6-25-21-6-11Z" fill="url(#fest-leaf)"/>
 <path d="M0-36 4-4 31 0 4 4 0 39-4 4-31 0-4-4Z" fill="#fffbe1"/></g>
 <use href="#fest-glint" x="250" y="91"/><use href="#fest-glint" x="118" y="84"/><use href="#fest-glint" x="279" y="31"/>`);

const greetings={
  christmas:["Merry Christmas!","¡Feliz Navidad!","Feliz Natal!"],
  reyes:["Happy Three Kings Day!","¡Feliz Día de Reyes!","Feliz Dia de Reis!"]
};

function panel(pin) {
  const variants=pin?[pin]:Object.keys(greetings);
  return `<div id="fest-panel"><p>${variants.map(key=>{
    const [en,es,pt]=greetings[key];
    return `<span class="fest-${key}"><span lang="en">${en}</span><span lang="es">${es}</span><span lang="pt-BR">${pt}</span></span>`;
  }).join("")}</p><svg class="fest-scene" aria-hidden="true" focusable="false" viewBox="0 0 280 124" preserveAspectRatio="xMaxYMid meet">
   <defs>${gold}${gift}</defs>${variants.map(key=>`<g class="fest-${key}">${key==="christmas"?christmas:reyes}</g>`).join("")}
  </svg></div>`;
}

// A backdrop is loaded once for the current viewport, then shared by the
// introduction and the shop. The three compositions keep the landscape out
// of the red assembly's central path in portrait, tablet and landscape.
const scenes={
  christmas:["/assets/fest-christmas-tall.webp","/assets/fest-christmas-square.webp","/assets/fest-christmas-wide.webp"],
  reyes:["/assets/fest-reyes-tall.webp","/assets/fest-reyes-square.webp","/assets/fest-reyes-wide.webp"]
};

const motif=(width,height,art)=>`url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${art}</svg>`
)}")`;

const ice=motif(36,36,`<g stroke="#defffc" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
 ${[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a} 18 18)" d="M18 18V2M13 6l5 5 5-5M12 15l6-3 6 3"/>`).join("")}
 </g><circle cx="18" cy="18" r="3" fill="#ffda7c"/>`);
const crown=motif(36,36,`<path d="M2 10l9 6L18 5l7 11 9-6-4 16H6Z" fill="#ffc15a" stroke="#fff1a8" stroke-width="1.5"/>
 <path d="m6 14 5 2 3 9H9ZM18 6v19h5l2-9ZM32 14l-5 11h2Z" fill="#d88521"/>
 <path d="m18 12 4 6-4 5-4-5Z" fill="#c01769" stroke="#fff5bc"/>
 <path d="M7 30h22M2 9h.1M18 4h.1M34 9h.1" fill="none" stroke="#ffe28a" stroke-linecap="round" stroke-width="3.5"/>`);
const candy=`repeating-linear-gradient(128deg,#fcf5cf 0 6px,#d91938 6px 15px,#fff6d9 15px 18px,#147257 18px 24px)`;
const filigree=motif(72,8,`<rect width="72" height="8" fill="#482370"/><path d="m0 4 6-4 6 4-6 4Zm36 0 6-4 6 4-6 4Z" fill="#ffc256"/>
 <path d="M15 4h18m18 0h18" stroke="#ebaf55" stroke-width="1.4"/>
 <path d="m18 4 6-4 6 4-6 4Z" fill="#fe4e9b"/><path d="m54 4 6-4 6 4-6 4Z" fill="#16e3e0"/>`);
const flakes=motif(240,230,`<g fill="#efffff">
 <circle cx="18" cy="64" r="1.5"/><circle cx="107" cy="126" r="2"/><circle cx="145" cy="189" r="1.5"/>
 <circle cx="200" cy="28" r="2"/><circle cx="56" cy="194" r="2.5"/>
 <path d="m86 41 1.4 4 4 1.5-4 1.4-1.4 4-1.4-4-4-1.4 4-1.5Z"/>
 <path d="m204 127 1.5 5 4 1.5-4 1.5-1.5 5-1.5-5-4-1.5 4-1.5Z"/></g>`);
const trail=motif(235,237,`<g fill="#ffdf83">
 <path d="m28 30 2 9 7 2-7 2-2 9-2-9-7-2 7-2Zm141 101 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
 <path d="M119 95h.5m-62 96h.4m108-137h.5m45 30h.7m-100 121h.4" stroke="#ffe483" stroke-linecap="round" stroke-width="2.7"/>
 <path d="M9 149l3 4-3 4-3-4ZM216 179l3 4-3 4-3-4Z" fill="#fffbe4"/></g>`);

const palettes={
  christmas:`--fest-deep:#051c1b;--fest-mid:#063d30;--fest-light:#e0f2e9;--fest-warm:#b41332;--fest-glow:#09875b;
    --fest-ink:#ffdf87;--fest-text:#fff9e9;--fest-line:#eec275a1;--fest-second:#a6f3d9;--fest-tile:#07392e;
    --fest-card:radial-gradient(ellipse at 12% 48%,#106245,transparent 75%),linear-gradient(155deg,#084f44,#05251e 78%);
    --fest-sheet:linear-gradient(135deg,#0c4d37f5,#051e1bf5 74%);--fest-corner:14px;--fest-hand:28px;
    --fest-action:linear-gradient(145deg,#ca1433,#a30425 75%);--fest-press:#fffbed;--fest-key:#ffda7a;--fest-shadow:#4b0015;
    --fest-edge:${lights};--fest-icon:${ice};--fest-trim:${candy};--fest-specks:${flakes};
    --fest-chrome:linear-gradient(110deg,#073e2b,#075940 49%,#671229);
    --fest-chip:linear-gradient(127deg,#b81034,#830e2f);--fest-chip-text:#fff8e8;--fest-wash:#041816a6;--fest-depth:#02241a99;
    --fest-band:linear-gradient(115deg,#810a26,#a3132d 45%,#264132);--fest-ribbon:linear-gradient(166deg,#faebaf,#ffc45d 56%,#eb9e3b)`,
  reyes:`--fest-deep:#0c1041;--fest-mid:#182f86;--fest-light:#e8ebff;--fest-warm:#9a1661;--fest-glow:#2775ff;
    --fest-ink:#ffdf79;--fest-text:#fff8df;--fest-line:#f9c462b8;--fest-second:#8df1ff;--fest-tile:#1a2871;
    --fest-card:radial-gradient(ellipse at 86% 35%,#413396,transparent 64%),linear-gradient(140deg,#203d9d,#111748 87%);
    --fest-sheet:linear-gradient(133deg,#213483f7,#121441fa 74%);--fest-corner:16px 16px 10px 10px;--fest-hand:10px;
    --fest-action:linear-gradient(163deg,#fff1ae,#ffd75d 44%,#ffaf35);--fest-press:#29144a;--fest-key:#fff1b0;--fest-shadow:#95501e;
    --fest-edge:${starlight};--fest-icon:${crown};--fest-trim:${filigree};--fest-specks:${trail};
    --fest-chrome:linear-gradient(110deg,#201353,#183984 56%,#54145e);
    --fest-chip:linear-gradient(141deg,#ffd768,#ffb244);--fest-chip-text:#291448;--fest-wash:#09093291;--fest-depth:#0508329c;
    --fest-band:linear-gradient(112deg,#252c89,#6a226f 75%,#962261);--fest-ribbon:linear-gradient(90deg,#06c4ce,#ffc75b 45%,#ff5bad)`
};

function styles(pin) {
  const editions=pin?[pin]:Object.keys(palettes);
  const rules=i=>editions.map(key=>`html[data-holiday="${key}"]{--fest-art:url("${scenes[key][i]}")}`).join("\n");
  return `${editions.map(key=>`html[data-holiday="${key}"]{${palettes[key]}}`).join("\n")}
${rules(0)}
@media(min-aspect-ratio:3/4){${rules(1)}}
@media(min-aspect-ratio:4/3){${rules(2)}}
html[data-holiday]{
  --fest-fit:100% 100%;--fest-focus:radial-gradient(ellipse 48% 27% at 50% 50%,#01030cd1 15%,#01020d90 73%,transparent 100%)
}
@media(max-aspect-ratio:3/4){
  html[data-holiday="christmas"]{
    --fest-focus:radial-gradient(ellipse 20% 13% at 84% 54%,#02110ff5 35%,#04171678 69%,transparent 100%),
      radial-gradient(ellipse 59% 20% at 50% 50%,#01030ca8 25%,transparent 100%)
  }
  html[data-holiday="reyes"]{--fest-focus:radial-gradient(ellipse 60% 20% at 50% 50%,#01030cbb 15%,#01020dae 66%,transparent 100%)}
}
@media(min-aspect-ratio:2/1){html[data-holiday]{--fest-fit:100% 116%}}
html[data-holiday][data-theme=light]{
  --fest-ink:#78330f;--fest-text:#19172e;--fest-line:#9b711cba;--fest-second:#285567;
  --fest-card:linear-gradient(144deg,#fffef7 36%,var(--fest-light));--fest-sheet:linear-gradient(125deg,#fffef7f5,var(--fest-light));
  --fest-wash:#fff9e4ad;--fest-depth:#fffcf5a1;--fest-tile:var(--fest-light)
}
html[data-holiday] body[data-page]{background:var(--fest-deep);isolation:isolate}
html[data-holiday][data-theme=light] body[data-page]{background:var(--fest-light)}
html[data-holiday] body[data-page]::before{
  content:"";pointer-events:none;position:fixed;inset:0;z-index:-2;
  background:linear-gradient(var(--fest-depth),var(--fest-wash)),var(--fest-art) center/var(--fest-fit) no-repeat,var(--fest-deep)
}
html[data-holiday] body[data-page]:not([data-page=shop])::before{
  background:linear-gradient(var(--fest-wash),var(--fest-wash)),linear-gradient(var(--fest-depth),var(--fest-depth)),var(--fest-art) center/var(--fest-fit) no-repeat,var(--fest-deep)
}
html[data-holiday] body[data-page] .m13-arena-layer{opacity:.38}
html[data-holiday] body[data-page] header{
  background:var(--fest-chrome);border-bottom-color:transparent;box-shadow:0 4px 20px #04051477
}
html[data-holiday] header::after{
  content:"";position:absolute;inset:auto 0 -2px;height:4px;pointer-events:none;
  background:var(--fest-trim) 50% 50%/auto 100% repeat-x
}
html[data-holiday] body[data-page] header .mark{color:white;text-shadow:0 1px 5px #0008}
html[data-holiday] body[data-page] header .tools :is(button:not(#bag),select,#account-link),html[data-holiday] #pages-toggle{
  color:#fff9eb;background:#06072f52;border-color:#ffdf8e80
}
html[data-holiday] body[data-page] header .tools #bag{background:var(--fest-action);color:var(--fest-press);border:1px solid var(--fest-key)}
/* The art is a light-only overlay above the black canvas. It fades away
   before the final product frame. Both fades reuse the existing scroll state. */
html[data-holiday] #opening-stage{background-color:rgba(7,7,9,var(--veil,1))}
html[data-holiday] #opening-stage::before{
  content:"";position:absolute;inset:0;z-index:2;opacity:var(--skip,1);pointer-events:none;mix-blend-mode:lighten;
  background:var(--fest-focus),
    var(--fest-art) center/var(--fest-fit) no-repeat,var(--fest-deep)
}
html[data-holiday] #opening-stage::after{
  content:"";position:absolute;z-index:2;pointer-events:none;inset:0;opacity:var(--fade,1);
  background:var(--fest-specks) 0 0/270px 270px repeat;
  mask-image:linear-gradient(#000 20%,transparent 39% 61%,#000 80%)
}
html[data-holiday] #opening-stage :is(.opening-brand,.opening-pass){z-index:3}
html[data-holiday] #opening-stage .opening-brand{
  color:#fffaf2;padding:7px 10px;background:#070914d9;border:1px solid #ffda8685;border-radius:11px;box-shadow:0 5px 16px #0004
}
html[data-holiday] #opening-stage .opening-pass{
  text-shadow:none;min-height:48px;min-width:128px;gap:8px;padding-inline:22px;bottom:calc(max(21px,3.7svh) + env(safe-area-inset-bottom));
  color:var(--fest-press);background:var(--fest-action);border:1px solid var(--fest-key);border-radius:var(--fest-hand);
  box-shadow:inset 0 1px #fff7,0 3px var(--fest-shadow),0 6px 20px #10081585
}
html[data-holiday] #opening-stage .opening-pass svg{color:inherit}
html[data-holiday] #opening-stage .opening-pass:focus-visible{outline-color:white;box-shadow:0 0 0 3px #08091b}
@supports not (mix-blend-mode:lighten){
  html[data-holiday] #opening-stage::before{z-index:0}
  html[data-holiday] #opening-stage .opening-portrait{mask-image:radial-gradient(ellipse 76% 57%,#000 72%,transparent)}
}
#fest-panel,#fest-panel :is(.fest-christmas,.fest-reyes),#fest-panel span[lang]{display:none}
html[data-holiday] body[data-page="shop"] #fest-panel{
  position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;
  min-height:clamp(88px,9vw,134px);overflow:hidden;margin:12px 0 2px;border:1px solid #dfb06166;
  border-radius:clamp(13px,1.5vw,20px);background-color:var(--fest-deep);
  background-image:radial-gradient(ellipse 44% 160% at 90% 28%,var(--fest-glow),transparent),
    radial-gradient(ellipse 43% 215% at 5% 150%,var(--fest-warm),transparent),
    linear-gradient(113deg,var(--fest-deep) 8%,var(--fest-mid) 73%,var(--fest-deep));
  color:#ffedc6;box-shadow:inset 0 1px #fff1c51a
}
#fest-panel::before{content:"";position:absolute;inset:0;transform:scaleX(-1);z-index:-1;
  background:var(--fest-edge) right top / auto 95% no-repeat;pointer-events:none;width:28%;overflow:hidden}
#fest-panel .fest-scene{position:absolute;right:0;top:0;height:100%;width:32%;max-width:none;pointer-events:none}
#fest-panel p{color:#fff0c9;font:740 clamp(26px,3vw,45px)/1.09 Chakra,Inter,sans-serif;letter-spacing:-.035em;
  max-width:43%;text-align:center;overflow-wrap:anywhere;text-wrap:balance;text-shadow:0 2px 10px #04051d55;margin:0;padding:12px 0}
#fest-panel p::after{content:"";display:block;color:#ffc973;height:11px;width:min(145px,86%);margin:7px auto 0;
  background:linear-gradient(90deg,transparent,currentColor 41%,transparent 41%,transparent 59%,currentColor 59%,transparent) center/100% 1px no-repeat,
   conic-gradient(from 45deg,currentColor 25%,#e08945 0 50%,#fff5d3 0 75%,#e08945 0) center/10px 10px no-repeat;
  clip-path:polygon(0 41%,46% 41%,50% 0,54% 41%,100% 41%,100% 59%,54% 59%,50% 100%,46% 59%,0 59%)}
html[data-holiday="christmas"] #fest-panel .fest-christmas,html[data-holiday="reyes"] #fest-panel .fest-reyes,
html:lang(en) #fest-panel [lang="en"],html:lang(es) #fest-panel [lang="es"],html:lang(pt) #fest-panel [lang="pt-BR"]{display:inline}

/* Lift the collection name, filters and time against the continuous landscape. */
html[data-holiday] body[data-page=shop] :is(.lead-jump,.channel-ribbon,#heading,.shelf-heading){
  color:var(--fest-text);border-radius:12px;background:linear-gradient(90deg,var(--fest-depth),transparent);
}
html[data-holiday] body[data-page=shop] .lead-jump{margin:9px 0 10px;padding-inline:12px;background:var(--fest-sheet);border:1px solid var(--fest-line)}
html[data-holiday] #shop-lead .lead-jump :is(b,a),html[data-holiday] #heading h2{color:var(--fest-text)}
html[data-holiday] #shop-lead .lead-jump [data-browse=all] svg,html[data-holiday] #heading h2 sup{color:var(--fest-ink)}
html[data-holiday] body[data-page=shop] #top .channel-ribbon{padding:12px;background:var(--fest-sheet);border:1px solid var(--fest-line)}
html[data-holiday] body[data-page=shop] .channel-list a{border-color:var(--fest-line);background:var(--fest-tile)}
html[data-holiday] body[data-page=shop] #heading{padding:9px 12px;background:var(--fest-sheet);border-left:4px solid var(--fest-ink)}
html[data-holiday] body[data-page=shop] #catalog-sale{
  background:var(--fest-band);border-color:#ffdc8eab;color:#fff8e8;box-shadow:0 4px 18px #09031a42
}
html[data-holiday] body[data-page=shop] #catalog-sale :is(time,svg){color:#ffea9e}
html[data-holiday] body[data-page=shop] #filters button{
  color:var(--fest-text);background:var(--fest-tile);border:1px solid var(--fest-line)
}
html[data-holiday] body[data-page=shop] #filters button[aria-pressed=true]{
  color:var(--fest-press);background:var(--fest-action);border-color:var(--fest-key)
}
html[data-holiday] body[data-page=shop] #grid .shelf-heading{
  min-height:50px;background:var(--fest-sheet);padding:3px 9px;border:1px solid var(--fest-line);gap:8px;
  border-radius:var(--fest-corner);box-shadow:inset 0 -1px #fff1,0 3px 8px #08072125
}
html[data-holiday] body[data-page=shop] #grid .shelf-heading h2{color:var(--fest-text);letter-spacing:-.018em}
html[data-holiday] body[data-page=shop] #grid .shelf-heading h2::before,
html[data-holiday] #shop-lead .lead-jump b::before{
  content:"";width:1.12em;height:1.12em;flex:none;transform:none;background:var(--fest-icon) center/contain no-repeat;
  filter:drop-shadow(0 1px 2px #06112785)
}
html[data-holiday] #shop-lead .lead-jump b::before{width:18px;height:18px}
html[data-holiday] body[data-page=shop] #grid .shelf-heading .shelf-controls button{
  border:1px solid var(--fest-line);background:var(--fest-tile);color:var(--fest-ink)
}
html[data-holiday] body[data-page=shop] #grid .shelf-heading .shelf-controls button:disabled{opacity:.5}
html[data-holiday] #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal{
  background:var(--fest-chip);color:var(--fest-chip-text);box-shadow:inset 0 0 0 1px #ffec994f
}
html[data-holiday] #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal b{color:inherit}
html[data-holiday] #grid.shelves .ls-input{background:var(--fest-tile);border-color:var(--fest-line)}
html[data-holiday] #grid.shelves .ls-input input{color:var(--fest-text)}
html[data-holiday] #grid.shelves .ls-input input::placeholder{color:var(--muted)}
/* Each shelf uses the same purchasing controls. The trim is drawn at the
   image boundary with no hit target and all original product media stays intact. */
html[data-holiday] body[data-page=shop] #shop-lead article,
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items>:is(article,button.bundle-option),
html[data-holiday] body[data-page=shop] #grid.shelves #shelf-anime>article,
html[data-holiday] body[data-page] #panel .ls-rail article{
  background:var(--fest-card);border:1px solid var(--fest-line);color:var(--fest-text);border-radius:var(--fest-corner);
  box-shadow:inset 0 0 0 2px #ffffff0b,0 5px 13px #05031638
}
html[data-holiday] body[data-page=shop] #grid.shelves #shelf-anime>article:is(:focus-within,:hover),
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items>:is(article,button.bundle-option):is(:focus-within,:hover){
  border-color:var(--fest-ink);box-shadow:inset 0 0 0 1px var(--fest-line),0 5px 16px #07051750
}
html[data-holiday] #grid.shelves .shelf-items :is(.picture,.bundle-visual,[data-enlarge])::after,
html[data-holiday] #shop-lead .rig-hinge::after{
  content:"";position:absolute;pointer-events:none;inset:auto 0 0;z-index:2;
  background:var(--fest-icon) 50% 60%/17px auto no-repeat,
    radial-gradient(circle at center bottom,var(--fest-mid) 0 13px,#ffdb8f 14px 15px,transparent 16px),
    var(--fest-ribbon) 0 100%/100% 3px no-repeat;
  height:26px
}
html[data-holiday] #shop-lead .rig-hinge::after{border-radius:0 0 14px 14px}
html[data-holiday] #grid.shelves .shelf-items :is(.picture,.bundle-visual,[data-enlarge])::after{
  background-position:50% 86%,center,0 100%;height:22px;background-size:14px auto,100% 100%,100% 3px
}
html[data-holiday] body[data-page=shop] #grid .shelf-items article :is(.desc strong,.arrival-info h2),
html[data-holiday] body[data-page=shop] #grid .shelf-items .bundle-info strong,
html[data-holiday] body[data-page=shop] #shop-lead .lead-offer #lead-title{
  color:var(--fest-text)
}
html[data-holiday] body[data-page=shop] #grid .shelf-items :is(.desc small,.arrival-info>small,.bundle-info small),
html[data-holiday] body[data-page=shop] #shop-lead .desc small{color:var(--fest-second)}
html[data-holiday] body[data-page=shop] #grid .shelf-items :is(.arrival-amount,.bundle-price,.lp-unit),
html[data-holiday] body[data-page=shop] .price-pair strong{color:var(--fest-ink)}
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items .wish{
  border:1px solid #ffdb99b0;background:var(--fest-deep);color:#fff1cf
}
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items .wish[aria-pressed=true]{background:#b10930;color:#fffbef}
html[data-holiday] body[data-page=shop] #grid .arrival-tile>button[data-enlarge]>span,
html[data-holiday] body[data-page=shop] #grid .bundle-visual>span:not(.mix-cover){
  background:var(--fest-chip);color:var(--fest-chip-text);border:1px solid #ffe99d;box-shadow:0 3px 10px #02041278
}
html[data-holiday] body[data-page=shop] #grid .shelf-items :is(.member-hint,.arrival-color>span .member-hint),
html[data-holiday] body[data-page=shop] #shop-lead .member-hint{color:var(--fest-second)}
html[data-holiday] body[data-page] #top :is(.lead-offer,.shelf-items,.channel-ribbon,.shelf-heading){--muted:#d6e4ec}
html[data-holiday][data-theme=light] body[data-page] #top :is(.lead-offer,.shelf-items,.channel-ribbon,.shelf-heading){--muted:#3f4e64}
html[data-holiday] body[data-page=shop] #shop-lead .lead-offer{
  border-radius:var(--fest-corner)
}
html[data-holiday] body[data-page=shop] #shop-lead .lead-offer .lead-options{color:var(--fest-ink)}
html[data-holiday] body[data-page] #sticky-cart,html[data-holiday] body[data-page] #mobile-cart .mobile-cart-btn,
html[data-holiday] body[data-page] dialog:has(#panel){
  border-color:var(--fest-line);background:var(--fest-sheet);box-shadow:0 9px 42px #02010f70
}
html[data-holiday] body[data-page] #sticky-cart .cart-head{border-bottom:1px solid var(--fest-line);padding-bottom:8px}
html[data-holiday] body[data-page] #sticky-cart .cart-head strong{color:var(--fest-text)}
html[data-holiday] #sticky-cart .cart-head button,html[data-holiday] #panel .panel-topline{background:var(--fest-tile);color:var(--fest-text)}
html[data-holiday] body[data-page] #panel :is(.inner.product,.inner.checkout){background:var(--fest-card)}
html[data-holiday] body[data-page] #panel :is(.inner.product,.inner.checkout) h2{color:var(--fest-text)}
html[data-holiday] body[data-page] #panel :is(.inner.product,.inner.checkout) .actions{border-color:var(--fest-line)}
html[data-holiday] body[data-page] #panel .inner.product>.actions{background-color:var(--fest-tile)}
html[data-holiday] body[data-page] #panel .ls-related{border-color:var(--fest-line)}
html[data-holiday] body[data-page=shop] footer{border-color:var(--fest-line);background:var(--fest-sheet);padding-inline:16px;border-radius:14px}

/* Leave the native disabled state, click handlers and control sizes alone. */
html[data-holiday] body[data-page=shop] :is(#shop-lead,#grid,#panel,#sticky-cart,#mobile-cart) :is(
  button.cta:not(.ghost):not(:disabled):not([aria-disabled=true]),.arrival-more[data-arrival-buy]:not(:disabled),
  .bundle-option:not(:disabled)>b,.mobile-cart-btn>b,a.shop-checkout[href]:not([aria-disabled=true])),
html[data-holiday] body[data-page=shop] #grid.shelves #shelf-anime .tile button.cta:not(:disabled):not([aria-disabled=true]){
  background:var(--fest-action)!important;color:var(--fest-press)!important;
  border-radius:var(--fest-hand)!important;border-color:transparent!important;
  box-shadow:inset 0 0 0 1px var(--fest-key),inset 0 2px #fff5,0 2px var(--fest-shadow)
}
html[data-holiday] body[data-page=shop] #grid.shelves #shelf-anime>article{
  --text:var(--fest-text);--green:var(--fest-ink)
}
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items :is(.picture,.bundle-visual,[data-enlarge]){
  box-shadow:inset 0 0 26px #0004
}
html[data-holiday] body[data-page] header select option{background:var(--fest-deep);color:#fff}
html[data-holiday] body[data-page] header #top-nav a[aria-current]::after{background:#ffda7e}
html[data-holiday] body[data-page] :is(#grid,#shop-lead) :is(button,a,input):focus-visible{
  outline:2px solid var(--fest-ink);outline-offset:-3px;box-shadow:inset 0 0 0 5px var(--fest-deep)
}
@media(hover:hover){
  html[data-holiday] body[data-page=shop] :is(#grid,#shop-lead,#panel,#sticky-cart,#opening-stage)
    :is(button.cta:not(.ghost),.arrival-more,.opening-pass):not(:disabled):hover{filter:brightness(1.08)}
}
@media(max-width:800px){
  html[data-holiday] body[data-page=shop] #grid .shelf-heading{padding:2px 7px;gap:5px}
  html[data-holiday] body[data-page=shop] #grid.shelves [data-shelf=anime] .shelf-heading{padding:3px 4px;gap:5px!important}
  html[data-holiday] body[data-page=shop] #grid .shelf-heading #shelf-title-anime::before{display:none}
  html[data-holiday] body[data-page=shop] #heading{padding:8px}
  html[data-holiday] body[data-page=shop] #shop-lead .lead-jump{padding-inline:7px}
}
@media(max-width:360px){
  html[data-holiday] body[data-page=shop] #grid.shelves [data-shelf=anime] .shelf-heading{padding-inline:2px}
  html[data-holiday] body[data-page=shop] #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal{padding-inline:4px}
}
@media(max-height:450px){
  html[data-holiday] #opening-stage .opening-pass{bottom:max(7px,env(safe-area-inset-bottom));min-height:44px}
}
@media(prefers-reduced-motion:no-preference){
  html[data-holiday] #opening-stage::after{inset:-80px -22px;animation:fest-drift 4.8s ease-out both}
  html[data-holiday="reyes"] #opening-stage::after{animation-direction:reverse}
  @keyframes fest-drift{from{transform:translate3d(-12px,-50px,0)}to{transform:translate3d(18px,64px,0)}}
}
@media(forced-colors:active){
  html[data-holiday] body[data-page]::before,html[data-holiday] #opening-stage::before,
  html[data-holiday] #shop-lead .rig-hinge::after,html[data-holiday] header::after,
  html[data-holiday] #grid.shelves .shelf-items :is(.picture,.bundle-visual,[data-enlarge])::after,
  html[data-holiday] body[data-page=shop] #grid .shelf-heading h2::before,
  html[data-holiday] #shop-lead .lead-jump b::before{display:none}
  html[data-holiday] body[data-page] :is(button,a):focus-visible{outline:3px solid Highlight}
}
@media(max-width:800px){
  html[data-holiday] body[data-page="shop"] #fest-panel{min-height:clamp(70px,19vw,101px);justify-content:flex-start;margin-top:8px}
  #fest-panel::before{display:none}
  #fest-panel p{max-width:56%;font-size:clamp(18px,5.25vw,32px);padding:10px 0 10px 4%;text-align:left}
  #fest-panel p::after{margin:5px 0 0;width:min(94px,85%)}
  #fest-panel .fest-scene{width:45%}
}
@media(max-height:520px) and (orientation:landscape){
  html[data-holiday] body[data-page="shop"] #fest-panel{min-height:48px;margin:4px 0}
  #fest-panel p{font-size:21px;padding-block:8px}
  #fest-panel p::after{display:none}
}
@media(prefers-reduced-motion:no-preference){
  #fest-panel .fest-scene use[href="#fest-stars"]{animation:fest-light 2.2s ease-in-out 2 alternate}
  @keyframes fest-light{from{opacity:.56}to{opacity:1}}
}
@media(forced-colors:active){
  #fest-panel p{color:CanvasText;text-shadow:none}
  #fest-panel .fest-scene,#fest-panel::before,#fest-panel p::after,html[data-holiday] #opening-stage::after{display:none}
  #fest-panel p{max-width:100%;text-align:center;margin:auto;padding-inline:6px}
}`;
}

// The public Worker never receives an edition pin. Never include
// route input, country codes or URLs in the HTML. The only pin values are
// fixed constants, propagated solely through the existing internal link builder.
export function holidayPreview(html,nonce,url,country,now=Date.now()){
  if(url.origin!=="https://preview.mision13.com")return html;
  return decorate(html,nonce,country,now,holidayOverride(url));
}

export function holidayStore(html,nonce,country,now=Date.now()){
  return decorate(html,nonce,country,now,"");
}

function decorate(html,nonce,country,now,pin){
  if(!pin&&(now<dates.christmas||now>=dates.end))return html;
  const mexico=country==="MX";
  const active=selectedHoliday(now,dates,mexico||
    /^<!doctype html><html [^>]*data-market="MXN"/.test(html),pin);
  const clock=pin?"":`<script nonce="${nonce}">(${holidayClock})(document.documentElement,${JSON.stringify(isoDates)},${mexico},${selectedHoliday})</script>`;
  if(pin){
    const nav='if(key!=="shop")q.set("page",key);';
    html=html.replace(nav,`q.set("holiday","${pin}");${nav}`);
  }
  const main='<main class="wrap" id="top">';
  return html
    .replace("<html ",active?`<html data-holiday="${active}" `:"<html ")
    .replace("</head>",()=>`<style id="fest-styles">${styles(pin)}</style></head>`)
    .replace(main,()=>main+panel(pin))
    .replace("</body></html>",()=>clock+"</body></html>");
}
