// The order and the slot numbers are fixed for the lifetime of this preview.
// Identifiers correspond to the five existing, manually packed figure kits.
export const prizeKeys=["base~red","clone~gray","filo~redblk","aracno~blue","unidad~purple"];
// Temporary preview rehearsal. A null slot restores the standard draw, its
// separate saved results and its original odds. Never read this from a URL.
export const previewFixedSlot=0;
export function wheelPrize(slot){
  return Number.isInteger(slot)&&slot>=0&&slot<100&&slot%20===0?prizeKeys[slot/20]:null;
}

// All visuals stay on the preview host. The server's slot is authoritative.
// Each bright index is exactly one of 100 stops. The larger photo is a label.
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

export const wheelStyle=`
.page-free-figures .pages-lead{margin-bottom:16px}
[data-free-gift]{width:100%;max-width:940px;min-width:0}
[data-free-gift] button{cursor:pointer}
[data-free-gift] button:disabled{cursor:wait}
[data-free-gift] button:focus-visible,[data-free-gift] summary:focus-visible,[data-free-gift] input:focus-visible{outline:3px solid #f7bc49;outline-offset:3px}
.sw-shell{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);align-items:center;isolation:isolate;position:relative;border-radius:24px;overflow:hidden;color:#f9faff;background:radial-gradient(ellipse at 18% 55%,#222d46 0%,transparent 56%),linear-gradient(145deg,#111522,#080a10 76%);border:1px solid #8595b033;box-shadow:0 14px 42px #02071719}
.sw-window{position:relative;display:grid;place-items:center;aspect-ratio:1;width:100%;min-width:0;overflow:hidden;pointer-events:none;user-select:none;background:radial-gradient(circle,#111620 45%,#57698332 60%,transparent 69%)}
.sw-window:before{content:"";position:absolute;inset:0;opacity:.3;background:repeating-conic-gradient(from 2deg,#90b6e033 0 .26deg,transparent .35deg 9deg);mask-image:radial-gradient(closest-side,#000,transparent 126%);-webkit-mask-image:radial-gradient(closest-side,#000,transparent 126%)}
.sw-camera{width:85%;aspect-ratio:1;position:relative;transform-origin:center}
.sw-camera[data-landed=true] .sw-arm[data-hit=true] .sw-lens{box-shadow:0 0 0 3px #fff2c0,0 0 0 6px var(--tint),0 0 32px 5px var(--tint)}
.sw-fixed{display:flex;align-items:center;justify-content:center;gap:9px;color:#ffe2a5;font-size:14px;line-height:1.4;font-weight:690;padding:11px 4px;margin:10px 0 0;border-block:1px solid #71809c45}
.sw-fixed:before{content:"";flex:none;width:.8em;height:.8em;border-radius:50%;background:#ff384e;box-shadow:0 0 12px #ff384e88}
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
.sw-shell .sg-controls .cta,.sg-popup .cta{background:linear-gradient(#ffce66,#ffb82d);color:#211400;box-shadow:0 3px 20px #e39c171f;font-weight:770;border-radius:13px;justify-content:center}
.sw-shell .sg-controls .cta:hover,.sg-popup .cta:hover{background:#ffda87}
.sw-shell .sg-later,.sw-shell small,.sw-shell .sg-note{color:#cfd8e9}
.sw-shell .sg-kicker strong{color:#ffda84}
.sw-shell .sg-kicker{color:white;font-size:17px}
.sw-shell .sg-controls{gap:5px}
.sw-shell .sg-controls small{padding-bottom:6px}
.sw-restore{min-height:44px;background:#ffffff0c;border:1px solid #ffffff40;border-radius:12px;color:#f9faff;font-size:14px}
.sw-debug{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.sw-test{flex:auto;padding:6px 10px;min-height:44px;border:1px dashed #96a6bf88;border-radius:12px;background:#ffffff05;color:#cfdefc;font-size:13px;font-weight:620}
.sw-test:hover,.sw-restore:hover{background:#ffffff12}
.sw-spotlight{position:relative;isolation:isolate;display:grid;place-items:center;border-radius:18px;margin-bottom:15px;overflow:hidden;background:#090b11}
.sw-spotlight:before{content:"";position:absolute;inset:0;opacity:.45;background:radial-gradient(ellipse at 50% 85%,var(--tint),transparent 65%);z-index:-1}
.sw-spotlight img{display:block;position:relative;max-height:clamp(135px,32dvh,265px);width:auto;height:auto;max-width:100%;object-fit:contain;mask-image:linear-gradient(90deg,transparent,#000 12% 88%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 12% 88%,transparent)}
#sg-prize-modal .sg-popup{padding-bottom:16px}
#sg-prize-modal .sg-shipping{margin-top:8px}

.sg-album{margin-top:20px}.sg-album+.sg-voucher{margin-top:0;border-top:0}
.sg-code summary{gap:10px}
.sg-album summary .sg-progress{flex:none;padding:5px 10px;margin-left:auto;border-radius:20px;background:#8792ae22;font-size:13px;font-variant-numeric:tabular-nums}
.sg-album summary i{margin-left:2px}
.sg-six{display:grid;align-items:start;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:clamp(18px,4vw,35px);padding-bottom:24px}
.sg-intro{font-size:14px;line-height:1.5;color:var(--muted);margin:2px 0 17px;max-width:72ch}
.sg-faces{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}
.sg-faces button{min-height:44px;display:flex;align-items:stretch;flex-direction:column;gap:7px;border:2px solid transparent;border-radius:13px;padding:5px 5px 7px;font-family:inherit;background:#7a85a312;color:var(--ink);min-width:0;text-align:left;overflow-wrap:anywhere}
.sg-faces button[aria-pressed=true]{border-color:var(--hot,#dc132b);background:#ff384014}
.sg-faces button>span:last-child{padding-inline:3px;line-height:1.2;font-size:13px;font-weight:650}
.sg-visual{position:relative;display:block;width:100%;overflow:hidden;aspect-ratio:5/3;border-radius:8px;background:#11131b}
.sg-visual img{display:block;width:100%;height:100%;object-fit:cover}
.sg-active .sg-visual{border-radius:13px}
.sg-stamp{display:grid;place-items:center;position:absolute;inset:0;background:#04131886;color:#7dffd4}
.sg-stamp svg{width:56%;height:78%;filter:drop-shadow(0 2px 6px #00251f)}
.sg-six h3{font-size:17px;margin:12px 0 4px;line-height:1.3}
.sg-six .sg-controls label{font-size:14px;padding-bottom:0}
.sg-claimed,.sg-bonus .sg-saved{display:flex;align-items:center;gap:7px;font-size:15px;font-weight:680}
.sg-bonus{padding-top:17px;border-top:1px solid var(--line)}
@media(max-width:720px){
 .page-free-figures .pages-lead{margin-bottom:11px}
 .sw-shell{grid-template-columns:minmax(0,1fr);border-radius:21px;background:radial-gradient(ellipse at 45% 24%,#222c43 0%,transparent 61%),#0b0e16}
 .sw-window{max-width:min(430px,45svh);justify-self:center}
 .sw-copy{width:100%;justify-self:center;max-width:485px;padding:0 clamp(14px,4vw,24px) 16px;box-sizing:border-box}
 .sw-top{justify-content:center;font-size:10px;gap:7px}
 .sw-top svg{width:16px;height:16px}
 .sw-copy .sg-won{justify-content:center;text-align:center;margin:7px 0;font-size:clamp(23px,6.3vw,31px)}
 .sw-message{margin-inline:auto;text-align:center;font-size:13px}
 .sw-copy .sg-controls{gap:3px}
 .sw-shell .sg-kicker{padding-top:4px;font-size:16px}
 .sw-odds summary{font-size:12px}
 .sw-debug{margin-top:7px}.sw-test{padding:6px;font-size:12px}
 .sg-six{grid-template-columns:1fr;gap:16px}
 .sg-faces{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .sg-faces button{padding:3px;gap:5px;border-radius:10px}
 .sg-faces button>span:last-child{font-size:12px;padding:0 0 3px;text-align:center}
 .sg-album summary{font-size:15px;gap:7px}
 .sg-album .sg-active{max-width:335px;margin:auto}
 .sg-six h3{margin-top:10px}
 .sg-album summary .sg-progress{font-size:12px;padding:4px 7px}
}
@media(max-width:360px){
 .sw-debug{gap:4px}.sw-test{padding:5px}
 .sg-album summary svg{display:none}
 .sg-faces button>span:last-child{font-size:11px}
}
@media(prefers-reduced-motion:no-preference){
 #sg-prize-modal[open] .sw-spotlight img{animation:sw-reveal .54s cubic-bezier(.14,.82,.21,1)}
 @keyframes sw-reveal{0%{opacity:.1;transform:scale(.78) translateY(8%)}65%{transform:scale(1.04)}100%{opacity:1;transform:none}}
}
`;
