// Only the dial artwork and motion are shared. The public page cannot issue
// physical rewards, submit a code, or access the private rehearsal.
export function wheelDeck(t,keys){
  const prizes=[
    ["Dummy 13 3.0",t("Red","Rojo","Vermelho"),"/assets/squad-red.jpg","#ff5264"],
    ["Clone 8",t("Gray","Gris","Cinza"),"/assets/drop-photo-clone-gray.webp","#d3ebff"],
    ["Filo Oscuro",t("Red / Black","Rojo / Negro","Vermelho / Preto"),"/assets/prod-real-filo-oscuro-hero.jpg","#ffb453"],
    ["Aracno",t("Blue","Azul","Azul"),"/assets/arrival-aracno-blue.jpg","#52caff"],
    ["Unidad 9",t("Purple","Morado","Roxo"),"/assets/prod-real-dummy9-hero.jpg","#cc8dff"]
  ].map(([name,color,photo,hue],i)=>({name,color,photo,hue,key:keys[i],i}));
  const winner=slot=>Number.isInteger(slot)&&slot>=0&&slot<100&&slot%20===0?prizes[slot/20]:null;
  const frame=(p,large=false)=>'<img width="320" height="320" src="'+p.photo+'" alt="'+(large?p.name+" · "+p.color:"")+'" decoding="async">';
  const turns=slot=>Number.isInteger(slot)?-3.6*slot:36;
  const wide="translateY(0%) scale(.83)";
  const normal="translateY(0%) scale(1)";
  const indices=Array.from({length:100},(_,i)=>{
    const p=winner(i);
    return '<g transform="rotate('+i*3.6+' 200 200)"><path d="M194.55 16.1 Q200 15.9 205.45 16.1 L204.94 34 Q200 33.8 195.06 34Z" fill="'+
       (p?p.hue:i%5?"#303743":"#505966")+'"/>'+
       (p?'<path d="M195 38 L205 38 200 46Z" fill="'+p.hue+'"/>':i%5?"":'<path d="M200 37v6" stroke="#929aa8" stroke-width="1.3"/>')+'</g>';
  }).join("");
  function machine(slot){
    const a=turns(slot);
    return `<div class="sw-window" aria-hidden="true">
      <div class="sw-camera" data-landed="${Number.isInteger(slot)}" style="transform:${Number.isInteger(slot)?wide:normal}"><div class="sw-track">
        <div class="sw-dial" data-angle="${a}" style="transform:rotate(${a}deg)">
         <svg class="sw-ring" viewBox="0 0 400 400" fill="none">
           <circle cx="200" cy="200" r="190" stroke="#c8d3dd" stroke-opacity=".3" stroke-width="1.6"/>
           <circle cx="200" cy="200" r="186" stroke="#05070c" stroke-width="2"/>
           ${indices}
           <circle cx="200" cy="200" r="153" stroke="#e2edff" stroke-opacity=".19" stroke-dasharray="2 5"/>
           <circle cx="200" cy="200" r="86" stroke="#cad8ee" stroke-opacity=".12"/>
           <circle cx="200" cy="200" r="79" stroke="#cad8ee" stroke-opacity=".16" stroke-dasharray="1 8"/>
         </svg>
         ${prizes.map((p,i)=>`<div class="sw-arm" data-hit="${i*20===slot}" style="transform:rotate(${i*72}deg);--tint:${p.hue}"><div class="sw-lens">
           <span class="sw-portrait" style="transform:rotate(${-a-i*72}deg)">${frame(p)}</span>
         </div></div>`).join("")}
        </div>
        <div class="sw-core"><img width="100" height="59" src="/assets/logo-13-white.png" alt=""/></div>
        <div class="sw-glass"></div>
        <svg class="sw-pointer" viewBox="0 0 68 78" fill="none" aria-hidden="true">
          <path d="M5 14L14 3H54L63 14 53 35 34 75 15 35Z" fill="#050910" stroke="#090b11" stroke-width="4"/>
          <path d="M7 14L16 4H52L61 14 51 34 34 70 17 34Z" fill="#ffa32a" stroke="#ffe4a1" stroke-width="2"/>
          <path d="M7 14L16 4H52L61 14H34V70L17 34Z" fill="#ffdc76"/>
          <path d="M16 14H52L34 50Z" fill="#2b1c10"/>
          <path d="M23 18H45L34 39Z" fill="#fff4ba"/>
          <path d="M19 8H49" stroke="#fff6d2" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </div></div>
    </div>`;
  }
  const odds=()=>prizes.map(p=>`<li style="--tint:${p.hue}"><i></i><b>${p.name}</b><span>${p.color}</span><strong>1%</strong></li>`).join("");
  // All tracks use the same clock. The lens stays upright while the physical
  // index ring turns. The camera moves in on the pointer, then pulls out.
  async function play(root,slot){
    const dial=root.querySelector(".sw-dial"),camera=root.querySelector(".sw-camera");
    if(!dial||!camera||!root.isConnected)return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const start=Number(dial.dataset.angle??36),end=start+6*360+((turns(slot)-start)%360+360)%360;
    const portraits=[...root.querySelectorAll(".sw-portrait")];
    const arms=[...root.querySelectorAll(".sw-arm")];
    const from=camera.dataset.landed==="true"?wide:normal;
    camera.dataset.landed="false";
    arms.forEach(el=>el.dataset.hit="false");
    const rotate=angle=>"rotate("+angle+"deg)";
    const stop=()=>{
      dial.style.transform=rotate(turns(slot));dial.dataset.angle=String(turns(slot));
      camera.style.transform=wide;camera.dataset.landed="true";
      arms.forEach((el,i)=>el.dataset.hit=String(i*20===slot));
      portraits.forEach((node,i)=>node.style.transform=rotate(-turns(slot)-72*i));
    };
    if(reduced.matches||typeof dial.animate!=="function"){stop();return}
    const duration=6800,active=[];
    const animate=(el,frames,options={})=>{
      const a=el.animate(frames,{duration,fill:"both",...options});
      active.push(a);return a;
    };
    const frames=(scale,offset)=>[
      {transform:rotate(start*scale+offset),offset:0,easing:"cubic-bezier(.42,0,.80,.30)"},
      {transform:rotate((start+.12*(end-start))*scale+offset),offset:.12,easing:"cubic-bezier(.25,.58,.48,.95)"},
      {transform:rotate((end-21.6)*scale+offset),offset:.69,easing:"cubic-bezier(.23,.63,.58,.79)"},
      {transform:rotate((end-3.6)*scale+offset),offset:.826,easing:"cubic-bezier(.3,.57,.6,1)"},
      {transform:rotate(end*scale+offset),offset:.93},
      {transform:rotate(end*scale+offset),offset:1}];
    let guard;
    const finish=()=>active.forEach(a=>{try{a.finish()}catch{}});
    root.classList.add("sw-moving");
    try{
      const main=animate(dial,frames(1,0));
      portraits.forEach((el,i)=>animate(el,frames(-1,-i*72)));
      animate(camera,[
        {transform:from,offset:0,easing:"ease-in-out"},
        {transform:"translateY(0%) scale(.96)",offset:.16,easing:"ease-in-out"},
        {transform:"translateY(3%) scale(1.06)",offset:.48,easing:"ease-in-out"},
        {transform:"translateY(33.6%) scale(1.64)",offset:.74,easing:"ease-out"},
        {transform:"translateY(33.6%) scale(1.64)",offset:.81,easing:"cubic-bezier(.36,0,.22,1)"},
        {transform:wide,offset:.975},
        {transform:wide,offset:1}]);
      animate(root.querySelector(".sw-pointer"),[
        {transform:"rotate(0deg)"},{transform:"rotate(-6deg)"},{transform:"rotate(0deg)"}],
        {duration:150,iterations:15,easing:"ease-in-out",fill:"none"});
      const clock=main.startTime;
      if(clock!=null)for(const a of active)a.startTime=clock;
      reduced.addEventListener?.("change",finish);
      await Promise.race([main.finished,new Promise(resolve=>{guard=setTimeout(resolve,duration+450)})]);
    }catch{/* A missing animation surface never loses a saved result. */}
    finally{
      clearTimeout(guard);reduced.removeEventListener?.("change",finish);stop();
      for(const a of active)a.cancel();
      root.classList.remove("sw-moving");
    }
  }
  return {machine,odds,play,winner,frame};
}

export const dialStyle=`
.sw-shell{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);align-items:center;isolation:isolate;position:relative;border-radius:24px;overflow:hidden;color:#f9faff;background:radial-gradient(ellipse at 18% 55%,#222d46 0%,transparent 56%),linear-gradient(145deg,#111522,#080a10 76%);border:1px solid #8595b033;box-shadow:0 14px 42px #02071719}
.sw-window{position:relative;display:grid;place-items:center;aspect-ratio:1;width:100%;min-width:0;overflow:hidden;pointer-events:none;user-select:none;background:radial-gradient(circle,#111620 45%,#57698332 60%,transparent 69%)}
.sw-window:before{content:"";position:absolute;inset:0;opacity:.3;background:repeating-conic-gradient(from 2deg,#90b6e033 0 .26deg,transparent .35deg 9deg);mask-image:radial-gradient(closest-side,#000,transparent 126%);-webkit-mask-image:radial-gradient(closest-side,#000,transparent 126%)}
.sw-camera{width:85%;aspect-ratio:1;position:relative;transform-origin:center}
.sw-camera[data-landed=true] .sw-arm[data-hit=true] .sw-lens{box-shadow:0 0 0 3px #fff2c0,0 0 0 6px var(--tint),0 0 32px 5px var(--tint)}
.sw-track,.sw-dial,.sw-glass,.sw-arm,.sw-ring{position:absolute;inset:0;border-radius:50%;width:100%;height:100%}
.sw-track{background:#04060c;box-shadow:0 0 0 1px #94a1b366,0 10px 18px #0009,0 0 0 6px #0d1019,0 0 0 7px #8999ad33}
.sw-dial{background:radial-gradient(circle at center,#0d101a 16%,#121924 29%,#04070e 59%,#191f29 66%,#090c13 67%,#10151c 72%);box-shadow:inset 0 0 0 2px #9fabbd2b}
.sw-dial:before{content:"";position:absolute;inset:13%;border-radius:50%;background:repeating-conic-gradient(from -36deg,transparent 0deg,#a5c1e90e 33deg,transparent 62deg,#0007 71.4deg,#a1b7cf2e 72deg)}
.sw-lens{position:absolute;width:22%;left:39%;top:10.8%;aspect-ratio:1;border-radius:50%;background:#070812;overflow:hidden;box-shadow:0 0 0 2px #05070d,0 0 0 3px var(--tint),0 0 20px -6px var(--tint)}
.sw-arm:before{content:"";position:absolute;top:9%;left:49.75%;width:.5%;height:8%;background:var(--tint);box-shadow:0 0 10px var(--tint)}
.sw-portrait{position:absolute;inset:0}
.sw-portrait img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 39%}
.sw-core{position:absolute;inset:34%;display:grid;place-items:center;border-radius:50%;border:1px solid #9ba5b655;background:radial-gradient(circle at 42% 16%,#293341,#0a0e15 68%);box-shadow:0 0 0 4px #06070c,0 0 0 5px #596371,0 6px 18px #01040a}
.sw-core img{display:block;width:70%;height:auto;filter:drop-shadow(0 3px 6px #01040d80)}
.sw-glass{background:linear-gradient(145deg,#fbfdff14 6%,transparent 41%,#05081619 70%,#a1b5ce17);box-shadow:inset 0 2px 3px #ffffff6b,inset 0 -2px 3px #38557480}
.sw-pointer{width:11%;position:absolute;top:-5.8%;left:44.5%;height:auto;transform-origin:50% 22%;filter:drop-shadow(0 3px 2px #010309) drop-shadow(0 0 9px #ffb2314d)}
.sw-moving .sw-dial,.sw-moving .sw-camera,.sw-moving .sw-portrait{will-change:transform}
.sw-copy{min-width:0;padding:30px clamp(18px,3vw,38px) 26px 10px}
.sw-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:#ffda84;letter-spacing:.09em;font-weight:750;font-size:11px;text-transform:uppercase}
.sw-top i{width:4px;height:4px;border-radius:50%;background:currentColor}
.sw-copy .sg-won{margin:13px 0 8px;font-weight:790;letter-spacing:-.038em;font-size:clamp(25px,3.1vw,36px);color:white;line-height:1.08}
.sw-message,.sw-odds{font-size:14px;line-height:1.42;color:#bec9db}
.sw-message{margin:0;max-width:43ch}
.sw-odds{margin:9px 0 0}
.sw-odds summary{display:flex;align-items:center;justify-content:space-between;gap:9px;text-align:left;min-height:44px;cursor:pointer;border-block:1px solid #71809c45;color:#f0f3fa;font-size:13px;font-weight:650;list-style:none;padding:6px 2px}
.sw-odds summary::-webkit-details-marker{display:none}
.sw-odds summary:after{content:"+";font-size:20px;color:#ffda84}
.sw-odds[open] summary:after{content:"−"}
.sw-odds ul{list-style:none;margin:9px 0;padding:0}
.sw-odds li{display:flex;gap:7px;align-items:center;min-height:28px;font-size:12px}
.sw-odds i{width:7px;height:7px;flex:none;border-radius:50%;background:var(--tint)}
.sw-odds strong{color:#fff;margin-left:auto;font-variant-numeric:tabular-nums}
`;
export const dialMobile=`
 .sw-shell{grid-template-columns:minmax(0,1fr);border-radius:21px;background:radial-gradient(ellipse at 45% 24%,#222c43 0%,transparent 61%),#0b0e16}
 .sw-window{max-width:min(430px,45svh);justify-self:center}
 .sw-copy{width:100%;justify-self:center;max-width:485px;padding:0 clamp(14px,4vw,24px) 16px;box-sizing:border-box}
 .sw-top{justify-content:center;font-size:10px;gap:7px}
 .sw-top svg{width:16px;height:16px}
 .sw-copy .sg-won{justify-content:center;text-align:center;margin:7px 0;font-size:clamp(23px,6.3vw,31px)}
 .sw-message{margin-inline:auto;text-align:center;font-size:13px}
`;

// A public, local-only spin. No reservation, redemption, history or account
// comes from this page. Only front artwork may be included here.
export function publicCollection({tr,content,link,lead,paths,arrivalTitle,arrivals,merchandise,refreshArrivalPrices},makeWheel){
  const name=()=>tr("Free Gift","Regalo gratis","Presente grátis");
  const deck=()=>makeWheel(tr,[0,1,2,3,4]);
  const faces=()=>[
    ["/assets/collection-01.webp",tr("Red","Rojo","Vermelho")],
    ["/assets/collection-02.webp",tr("Blue","Azul","Azul")],
    ["/assets/collection-03.webp",tr("Green","Verde","Verde")],
    ["/assets/collection-04.webp","Filo Oscuro"],
    ["/assets/collection-05.webp","Aracno"],
    ["/assets/collection-06.webp","Unidad 9"]
  ];
  const label=(i,face)=>"0"+(i+1)+" · "+face[1];
  function feature(i,face){
    return `<img width="800" height="480" src="${face[0]}" alt="" decoding="async"><figcaption>${label(i,face)}</figcaption>`;
  }
  function render(){
    const cards=faces();
    return lead(name(),"")+`<div class="pg-collection">
      <section class="sw-shell" aria-labelledby="pg-wheel-title">
       ${deck().machine(null)}
       <div class="sw-copy">
        <div class="sw-top">MISIÓN13 <i></i> ${tr("Just for fun","Solo por diversión","Só por diversão")}</div>
        <h2 id="pg-wheel-title" class="sg-won">${tr("Spin the wheel","Gira la ruleta","Gire a roleta")}</h2>
        <p class="sw-message" id="pg-explain">${tr("Try to land on one of the five figures. Practice spins don’t award prizes.",
        "Intenta caer en una de las cinco figuras. Los giros de práctica no dan premios.",
        "Tente acertar uma das cinco figuras. Giros de treino não dão prêmios.")}</p>
        <button type="button" class="pg-spin" aria-describedby="pg-explain">${tr("Spin","Girar","Girar")}</button>
        <div class="pg-result" role="status" aria-live="polite" aria-atomic="true"></div>
        <details class="sw-odds"><summary>${tr("See the 100 stops","Ver las 100 casillas","Ver as 100 posições")}</summary>
         <ul>${deck().odds()}<li><i></i><b>${tr("Between figures","Sin figura","Sem figura")}</b><strong>95%</strong></li></ul>
        </details>
       </div>
      </section>
      <details class="pg-box"><summary>${tr("Six collectible cards","Seis tarjetas coleccionables","Seis cards colecionáveis")}</summary>
        <p>${tr("Select a card to see its artwork. Keep your code private. Card redemption is closed.",
        "Elige una tarjeta para ver su diseño. Guarda tu código en privado. El canje de tarjetas está cerrado.",
        "Selecione um card para ver a arte. Guarde seu código em segredo. O resgate de cards está fechado.")}</p>
        <div class="pg-album"><div class="pg-index" role="group" aria-label="${tr("Choose a card","Elige una tarjeta","Escolha um card")}">
        ${cards.map((face,i)=>`<button type="button" data-pg-face="${i}" aria-pressed="${i===0}" aria-controls="pg-feature">
          <img loading="lazy" width="320" height="192" decoding="async" src="${face[0]}" alt=""><span>${face[1]}</span></button>`).join("")}
        </div><figure id="pg-feature" aria-live="polite">${feature(0,cards[0])}</figure></div>
      </details>
      <details class="pg-box"><summary>${tr("Gift code from our team","Código de regalo de nuestro equipo","Código de presente da nossa equipe")}</summary>
        <p>${tr("Online redemption is closed. Keep your code and follow the instructions that came with it.",
          "El canje en línea está cerrado. Guarda tu código y sigue las instrucciones que recibiste con él.",
          "O resgate online está fechado. Guarde seu código e siga as instruções que vieram com ele.")}</p>
        ${link("feedback",tr("Contact us","Contáctanos","Fale conosco"),"pg-help")}
      </details></div>`;
  }
  content.addEventListener("click",async event=>{
    const button=event.target.closest(".pg-spin,button[data-pg-face]");
    const box=button?.closest(".pg-collection");
    if(!box||!content.contains(box)||button.getAttribute("aria-disabled")==="true")return;
    if(button.hasAttribute("data-pg-face")){
      const i=Number(button.dataset.pgFace),face=faces()[i];
      if(!Number.isInteger(i)||!face)return;
      for(const b of box.querySelectorAll("button[data-pg-face]"))b.setAttribute("aria-pressed",String(b===button));
      box.querySelector("#pg-feature").innerHTML=feature(i,face);
      return;
    }
    const output=box.querySelector(".pg-result");
    button.setAttribute("aria-disabled","true");
    output.textContent=tr("Spinning…","Girando…","Girando…");
    try{
      const bytes=new Uint8Array(1);
      do{crypto.getRandomValues(bytes)}while(bytes[0]>=200);
      const slot=bytes[0]%100,spinner=deck();
      await spinner.play(box,slot);
      if(!box.isConnected)return;
      const figure=spinner.winner(slot);
      output.textContent=figure?figure.name+" · "+figure.color:tr("Between figures this time.","Esta vez no salió una figura.","Desta vez não saiu uma figura.");
      button.textContent=tr("Spin again","Volver a girar","Girar de novo");
    }catch{
      output.textContent=tr("Try again.","Inténtalo de nuevo.","Tente de novo.");
    }finally{button.removeAttribute("aria-disabled")}
  });
  return {paths:{...paths,"free-figures":"M3 8h18v4H3zM5 12v9h14v-9m-7-4v13m0-13C2 8 5-2 10 4l2 4c10 0 7-10 2-4z"},
    badge:()=>"",merchandise,refreshArrivalPrices,
    names:()=>({arrivals:arrivalTitle(),"free-figures":name()}),
    menu:["arrivals","free-figures","fan-clips"],renderers:{arrivals,"free-figures":render}};
}

export const publicGiftStyle=dialStyle+`
body[data-page=free-figures] #brand-sections{width:100%;min-width:0}
body[data-page=free-figures] .page-free-figures{max-width:940px;min-width:0;padding-top:clamp(21px,3.4vw,44px)}
body[data-page=free-figures] .pages-lead{margin-bottom:16px}
body[data-page=free-figures] .pages-lead h1{font-size:clamp(32px,5vw,60px);margin:0;color:var(--fest-text,var(--ink))}
body[data-page=free-figures] .pages-eyebrow{color:var(--fest-ink,var(--hot))}
.pg-collection{width:100%;max-width:940px;margin:0 auto;min-width:0;overflow-wrap:anywhere}
.pg-collection .sw-shell{border-color:var(--fest-line,var(--line))}
.pg-collection .sw-message{color:#ced6e4;font-size:14px;line-height:1.5}
.pg-collection .sw-odds{margin-top:0}
.pg-collection .sw-odds summary{min-height:44px}
.pg-collection button,.pg-collection summary{cursor:pointer}
.pg-collection :is(a,button,summary):focus-visible{outline:3px solid #ffce63;outline-offset:2px;box-shadow:0 0 0 6px #070823}
.pg-collection .pg-spin{display:block;width:100%;margin:17px 0 9px;padding:12px 18px;min-height:48px;color:var(--fest-press,#201b33);
 font:740 16px/1.2 Inter,sans-serif;background:var(--fest-action,#ffd867);border-radius:var(--fest-hand,12px);border:1px solid var(--fest-key,#ffdb92);box-shadow:0 2px var(--fest-shadow,#a45626)}
.pg-spin[aria-disabled=true]{cursor:wait;opacity:.72}
.pg-result{min-height:1.6em;font-weight:680;font-size:14px;text-align:center;color:#ffe9b4}
.pg-box{margin-top:12px;background:var(--fest-sheet,var(--surface));border:1px solid var(--fest-line,var(--line));border-radius:16px;padding:0 18px;color:var(--fest-text,var(--ink))}
.pg-box>summary{display:flex;align-items:center;justify-content:space-between;min-height:58px;gap:8px;list-style:none;padding-block:9px;font:700 16px/1.3 Inter,sans-serif}
.pg-box>summary::-webkit-details-marker{display:none}
.pg-box>summary:after{content:"+";color:var(--fest-ink,currentColor);font:600 22px/1 Inter,sans-serif}
.pg-box[open]>summary:after{content:"−"}
.pg-collection .pg-box p{color:inherit;line-height:1.5;font-size:14px;margin:0 0 16px;max-width:70ch}
.pg-album{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:20px;align-items:start;padding:3px 0 21px}
.pg-index{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.pg-index button{display:flex;flex-direction:column;align-items:stretch;min-height:44px;gap:6px;min-width:0;color:inherit;border:2px solid transparent;padding:4px 4px 7px;background:#a7b5dd1a;border-radius:10px;overflow-wrap:anywhere;white-space:normal;font:650 13px/1.2 Inter,sans-serif}
.pg-index button[aria-pressed=true]{border-color:var(--fest-ink,var(--hot));background:#b7bfd433}
.pg-index button[aria-pressed=true] span{text-decoration:underline;text-underline-offset:3px}
.pg-album img{display:block;width:100%;height:auto;aspect-ratio:5/3;border-radius:6px}
#pg-feature{margin:0}
#pg-feature img{border-radius:15px}
#pg-feature figcaption{text-align:center;font-weight:710;margin-top:10px;line-height:1.3}
.pg-box a.pg-help{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:4px;margin-bottom:12px}
@media(min-width:1081px) and (max-width:1350px){
 body[data-page] #top-nav:has(a[data-page-link="free-figures"]){gap:clamp(8px,1.1vw,14px)}
 body[data-page] #top-nav:has(a[data-page-link="free-figures"]) :is(a,button.catalog-toggle){font-size:13px;white-space:nowrap}
}
@media(max-width:720px){
 ${dialMobile}
 .pg-collection .sw-message{font-size:13px}
 .pg-collection .sg-won{color:#fff}
 .pg-box{padding-inline:13px}
 .pg-box>summary{font-size:15px}
 .pg-album{grid-template-columns:100%;gap:14px}
 .pg-index{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .pg-index button{padding:3px 3px 6px;font-size:12px}
 #pg-feature{width:100%;max-width:410px;justify-self:center}
}
@media(forced-colors:active){
 .pg-index button[aria-pressed=true]{border:3px solid Highlight}
 .pg-collection :is(button,summary,a):focus-visible{outline:3px solid Highlight}
}
`;
