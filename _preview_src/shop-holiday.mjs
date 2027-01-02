// Preview-only artwork. All times belong to this presentation, never to a sale.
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

const lights=corner(`<path d="M-10 0Q80 97 206 28T334 35M115-1Q195 131 306 45" fill="none" stroke="#c58c50" stroke-width="1.6"/>
 <defs><g id="bulb"><circle cy="10" r="22" fill="url(#fest-halo)"/><rect x="-2" width="4" height="6" rx="1" fill="#cb9047"/>
 <ellipse cy="10" rx="4" ry="6" fill="currentColor" stroke="#ffc65e"/><ellipse cx="-1" cy="8" rx="1" ry="2" fill="white"/></g></defs>
 <g color="#ffeaa7"><use href="#bulb" transform="translate(10 19) rotate(27)"/><use href="#bulb" x="65" y="46"/>
 <use href="#bulb" transform="translate(123 53) rotate(-18)"/><use href="#bulb" x="184" y="38"/>
 <use href="#bulb" x="232" y="15"/><use href="#bulb" x="201" y="70"/><use href="#bulb" x="273" y="64"/></g>
 <g color="#ff5852"><use href="#bulb" x="36" y="35"/><use href="#bulb" x="95" y="53"/><use href="#bulb" x="155" y="49"/>
 <use href="#bulb" x="139" y="29"/><use href="#bulb" x="236" y="75"/></g>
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

const palettes={
  christmas:`--fest-deep:#071c1b;--fest-mid:#183c35;--fest-light:#ebf6ef;--fest-warm:#811631;--fest-glow:#155344;--fest-wash:#1c61483d;--fest-edge:${lights}`,
  reyes:`--fest-deep:#090f28;--fest-mid:#182965;--fest-light:#f0f3ff;--fest-warm:#502e70;--fest-glow:#2949a2;--fest-wash:#1e419855;--fest-edge:${starlight}`
};

function styles(pin) {
  return `${(pin?[pin]:Object.keys(palettes)).map(key=>`html[data-holiday="${key}"]{${palettes[key]}}`).join("\n")}
html[data-holiday]{--fest-ink:#ffda8a;--fest-line:#eec17255;--fest-field:var(--fest-deep)}
html[data-holiday][data-theme="light"]{--fest-ink:#814319;--fest-line:#85542159;--fest-field:var(--fest-light)}
html[data-holiday] body[data-page="shop"]{
  background:linear-gradient(180deg,var(--fest-field),var(--bg) 1180px) no-repeat,var(--bg)
}
html[data-holiday] body[data-page] header{
  background:linear-gradient(100deg,var(--fest-deep),var(--fest-mid) 76%,var(--fest-deep));box-shadow:inset 0 -1px #eab96550
}
html[data-holiday] body[data-page] header .mark{color:#fff}
html[data-holiday] #opening-stage::after{
  content:"";position:absolute;z-index:2;pointer-events:none;inset:0;opacity:var(--fade,1);
  background:var(--fest-edge) right top / min(46vw,49svh,490px) auto no-repeat,
  radial-gradient(ellipse 68% 36% at 96% -4%,var(--fest-wash),transparent),
  radial-gradient(ellipse 42% 42% at 0 107%,var(--fest-wash),transparent)
}
html[data-holiday] #opening-stage .opening-pass svg{color:#ffdb8d}
html[data-holiday] #opening-stage :is(.opening-brand,.opening-pass){z-index:3}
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
html[data-holiday] body[data-page=shop] #shop-lead article{
  border-color:var(--fest-line);background:linear-gradient(126deg,transparent 57%,var(--fest-wash)),var(--surface)
}
html[data-holiday] #shop-lead .lead-jump svg,html[data-holiday] #heading h2 sup,
html[data-holiday] body[data-page=shop] #catalog-sale :is(time,svg){color:var(--fest-ink)}
html[data-holiday] body[data-page=shop] #catalog-sale{border-color:var(--fest-line);
  background:linear-gradient(110deg,var(--fest-wash),transparent),var(--surface)}
html[data-holiday] body[data-page=shop] .shelf-heading h2::before,
html[data-holiday] #shop-lead .lead-jump b::before{
  width:.85em;height:1em;flex:none;transform:none;background:var(--fest-ink);
  clip-path:polygon(50% 0,60% 37%,88% 17%,68% 44%,100% 50%,68% 56%,88% 83%,60% 63%,50% 100%,40% 63%,12% 83%,32% 56%,0 50%,32% 44%,12% 17%,40% 37%)
}
html[data-holiday] body[data-page=shop] .shelf-heading #shelf-title-anime::before{width:5px;clip-path:none;transform:skew(-10deg)}
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items>article{
  background-image:linear-gradient(165deg,transparent 50%,var(--fest-wash));border-color:var(--fest-line)
}
html[data-holiday] body[data-page=shop] #grid.shelves .shelf-items>article:is(:focus-within,:hover){border-color:var(--fest-ink)}
html[data-holiday] body[data-page=shop] footer{border-color:var(--fest-line)}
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

// This adapter only runs after rendering the canonical preview. Never include
// route input, country codes or URLs in the HTML. The only pin values are
// fixed constants, propagated solely through the existing internal link builder.
export function holidayPreview(html,nonce,url,country,now=Date.now()){
  if(url.origin!=="https://preview.mision13.com")return html;
  const pin=holidayOverride(url);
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
