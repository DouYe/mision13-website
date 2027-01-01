// One free figure spin per website account, with real odds that the wheel
// shows to scale: each figure is 1 in 100, so about 5 in 100 spins win.
// The server draws the result and keeps one outcome per email; the wheel only
// animates to the server's answer, and a loss lands anywhere in the no-prize
// area with equal chance.
//
// A win adds the figure to the visitor's cart. The free price at checkout is
// not part of this module: it needs a Shopify discount for the prize. Keep
// FREE_SPIN_LIVE off until checkout applies it.

// The factory figures on the released shelf. Prototype 1006 and the stand are
// left out on purpose.
export const SPIN_PRIZES = Object.freeze(["new-squad-base","new-clone-8","new-filo-oscuro","new-spider-mech","new-dummy-9"]);
// Each figure wins on 1 of this many equally likely outcomes ("chance" wheel).
export const SPIN_OUT_OF = 100;
// Which wheel runs. "always": every spin wins a Dummy 13, and every slice on
// the wheel is a Dummy 13 color, so the wheel shows exactly what can happen.
// "chance": about a 5% chance, with the no-prize area drawn to scale.
// Never show losing slices on a wheel that always wins.
export const SPIN_MODE = "always";
export const SPIN_BASE = "new-squad-base";
export const SPIN_COLORS = Object.freeze(["red","blue","black","white","yellow","green"]);

// Unbiased whole number from 0 to n-1.
function draw(n,random){
  const limit=Math.floor(0x100000000/n)*n;
  for(;;){const [v]=random(1);if(v<limit)return v%n;}
}
const secure=n=>crypto.getRandomValues(new Uint32Array(n));
// Uniform pick of one figure.
export function pickPrize(prizes=SPIN_PRIZES,random=secure){return prizes[draw(prizes.length,random)];}
// The spin itself: each figure with chance 1/outOf, otherwise null.
export function spinOutcome(prizes=SPIN_PRIZES,outOf=SPIN_OUT_OF,random=secure){
  const v=draw(outOf,random);
  return v<prizes.length?prizes[v]:null;
}
// The server's draw for the wheel that is running. Prizes are product ids, or
// "product~color" for a Dummy 13 color.
export function serverSpin(mode=SPIN_MODE,random=secure){
  if(mode==="always")return SPIN_BASE+"~"+SPIN_COLORS[draw(SPIN_COLORS.length,random)];
  return spinOutcome(SPIN_PRIZES,SPIN_OUT_OF,random);
}
export const spinPrizes=(mode=SPIN_MODE)=>mode==="always"?SPIN_COLORS.map(c=>SPIN_BASE+"~"+c):[...SPIN_PRIZES];

// Wheel layout in degrees, clockwise from the pointer at the top. Figure k
// owns an arc of 360/outOf degrees centred at k*360/count.
export function wheelLayout(count,outOf=SPIN_OUT_OF){
  const width=360/outOf,gap=360/count;
  return {width,gap,centre:k=>k*gap};
}
// Rotation that brings wheel angle `target` under the pointer, after `turns`
// full turns forward from `current`.
export function landingAngle(target,current=0,turns=6){
  return Math.ceil(current/360)*360+turns*360-target;
}
// "always" wheel: equal slices, one per color, centred at k*360/count.
export function colorStop(outcome,slices,rand=Math.random){
  const k=slices.indexOf(outcome),step=360/slices.length;
  return k<0?null:k*step+(rand()-.5)*step*.6;
}
// Where on the "chance" wheel a spin stops. A win stops inside its figure's arc. A loss
// stops anywhere in the no-prize area with the same chance everywhere, and
// never on the border of a figure's arc.
export function stopAngle(outcome,prizes,outOf=SPIN_OUT_OF,rand=Math.random){
  const {width,gap,centre}=wheelLayout(prizes.length,outOf);
  const k=prizes.indexOf(outcome);
  if(k>=0)return centre(k)+(rand()-.5)*width*.6;
  const margin=width/2+0.8,span=gap-2*margin;
  const t=rand()*span*prizes.length,slot=Math.min(prizes.length-1,Math.floor(t/span));
  return centre(slot)+margin+(t-slot*span);
}

// Adds the wheel to the account page and a line to the footer. Only for
// storefronts with website accounts; `live` false keeps it off the public shop.
export function withFreeSpin(overlay,{live=true,mode=SPIN_MODE}={}){
  if(!live||!overlay?.setup?.canonical||!overlay.setup.previewMember)return overlay;
  const client=`api=>{
    const core=(${overlay.client})(api);
    const spin=(${spinClient})(api,{landingAngle:(${landingAngle}),stopAngle:(${stopAngle}),colorStop:(${colorStop}),wheelLayout:(${wheelLayout})});
    return {...core,
      mountHeader(...args){core.mountHeader?.(...args);spin.mount();},
      click(el,...rest){if(spin.click(el))return true;return core.click?core.click(el,...rest):false;}
    };
  }`;
  const setup={...overlay.setup,freeSpin:{mode,prizes:spinPrizes(mode),outOf:SPIN_OUT_OF}};
  return {...overlay,client,setup,styles:overlay.styles+spinStyle};
}

function spinClient({tr,lang,setup,dialog},{landingAngle,stopAngle,colorStop,wheelLayout}){
  const path=(setup.publicStore?"/api/member/":"/api/preview-member/")+"spin";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const catalog=new Map((setup.catalog||[]).map(p=>[p.id,p]));
  const mode=setup.freeSpin?.mode==="chance"?"chance":"always",outOf=setup.freeSpin?.outOf||100;
  const split=id=>{const [slug,code]=String(id).split("~");return {p:catalog.get(slug),code};};
  const choiceOf=id=>{const {p,code}=split(id);return code?(p?.choices||[]).find(c=>c.code===code):null;};
  // Keep the server's whole list so the wheel matches what can really happen.
  const all=setup.freeSpin?.prizes||[];
  const prizes=all.every(id=>split(id).p&&(!split(id).code||choiceOf(id)))?all:[];
  const name=id=>{const {p}=split(id),c=choiceOf(id),k=lang()==="es"?"es":"en";
    const t=p?.title?.[k]||p?.title?.en||id;return c?t+" · "+(c.label?.[k]||c.label?.en||c.code):t;};
  const photo=id=>choiceOf(id)?.photo||split(id).p?.photo||split(id).p?.photos?.[0]||"";
  const base=split(prizes[0]||"").p;
  const each=Math.round(10000/outOf)/100,total=Math.round(prizes.length*10000/outOf)/100;
  const rules=()=>mode==="always"
    ?tr("Every spin wins a free "+(base?.title?.en||"figure")+". The wheel picks the color. One spin per account.",
        "Cada giro gana una "+(base?.title?.es||"figura")+" gratis. La ruleta elige el color. Un giro por cuenta.")
    :tr("About a "+total+"% chance to win: "+each+"% for each of "+prizes.length+" figures. One spin per account.",
        "Alrededor de "+total+" % de probabilidad de ganar: "+each+" % por cada una de "+prizes.length+" figuras. Un giro por cuenta.");
  let state={signedIn:null,spun:false,prize:null},spinning=false,angle=0,mounted=false;

  async function status(go=false){
    try{
      const r=await fetch(path,{method:"POST",credentials:"same-origin",cache:"no-store",
        headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:JSON.stringify(go?{go:true}:{})});
      if(!r.ok)throw Error(String(r.status));
      const data=await r.json();
      state={signedIn:data.signedIn===true,spun:data.spun===true,prize:prizes.includes(data.prize)?data.prize:null,fresh:data.fresh===true};
      // Hold the wheel still until it stops; paint() runs after the spin.
      if(!go)paint();
      return state;
    }catch{if(!go)paint();return null;}
  }

  // Press the shop's own buttons, so its cart, limits and layout stay in charge.
  function press(data){
    const button=document.createElement("button");
    button.type="button";button.hidden=true;
    Object.assign(button.dataset,data);
    document.body.append(button);
    button.click();
    button.remove();
  }
  // Put the won figure in the cart, in its won color or the first finish in
  // stock, then show the shop with the cart open.
  function addToCart(id){
    const {p,code}=split(id);
    if(!p)return;
    const choice=code?choiceOf(id):(p.choices||[]).find(c=>c.limit>0)||p.choices?.[0];
    press({add:p.id+(choice?"~"+choice.code:"")});
    if(location.hash==="#account")location.hash="new";
    setTimeout(()=>press({openBag:""}),120);
  }
  const priceNote=()=>tr("The free price isn’t applied at checkout yet.","El precio gratis aún no se aplica al pagar.");

  function footLine(){
    if(state.signedIn&&state.spun)
      return state.prize
        ?'<span>'+tr("Your free figure: ","Tu figura gratis: ")+'<b>'+esc(name(state.prize))+'</b>.</span><button type="button" class="spin-link" data-spin-cart>'+tr("Add it to your cart","Agrégala a tu carrito")+'</button>'
        :'<span>'+tr("You’ve used your free spin. No prize this time.","Ya usaste tu giro gratis. Esta vez no hubo premio.")+'</span>';
    const start=state.signedIn
      ?'<button type="button" class="spin-link" data-spin-open>'+tr("Spin for a free figure","Gira por una figura gratis")+'</button>'
      :'<button type="button" class="spin-link" data-member-mode="login">'+(mode==="always"?tr("Sign in for a free figure","Inicia sesión y llévate una figura gratis"):tr("Sign in for a chance at a free figure","Inicia sesión y participa por una figura gratis"))+'</button>';
    return start+'<small>'+esc(rules())+'</small>';
  }

  // The wheel, drawn to match the draw. "always": one equal slice per color.
  // "chance": each figure's gold arc is its real share, the rest is no prize.
  function wheel(){
    const r=150,pt=(a,rad)=>[rad*Math.sin(a*Math.PI/180),-rad*Math.cos(a*Math.PI/180)];
    const arc=(a0,a1,cls)=>{const [x0,y0]=pt(a0,r),[x1,y1]=pt(a1,r);return '<path class="'+cls+'" d="M0 0L'+x0.toFixed(2)+' '+y0.toFixed(2)+'A'+r+' '+r+' 0 '+(a1-a0>180?1:0)+' 1 '+x1.toFixed(2)+' '+y1.toFixed(2)+'Z"/>';};
    const badge=(id,k,a,rad,size)=>{const [bx,by]=pt(a,rad),src=photo(id);return src?'<clipPath id="spin-clip-'+k+'"><circle cx="'+bx.toFixed(2)+'" cy="'+by.toFixed(2)+'" r="'+size+'"/></clipPath><circle class="ring" cx="'+bx.toFixed(2)+'" cy="'+by.toFixed(2)+'" r="'+(size+2)+'"/><image href="'+esc(src)+'" x="'+(bx-size).toFixed(2)+'" y="'+(by-size).toFixed(2)+'" width="'+2*size+'" height="'+2*size+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#spin-clip-'+k+')"><title>'+esc(name(id))+'</title></image>':'';};
    let parts;
    if(mode==="always"){
      const step=360/prizes.length;
      parts=prizes.map((id,k)=>{const c=k*step,[tx,ty]=pt(c,138);
        return arc(c-step/2,c+step/2,"color s"+(k%2))+badge(id,k,c,92,30)+
          '<text class="label" transform="translate('+tx.toFixed(2)+' '+ty.toFixed(2)+') rotate('+c+')" text-anchor="middle" dominant-baseline="middle">'+esc(choiceOf(id)?.label?.[lang()==="es"?"es":"en"]||name(id))+'</text>';}).join("");
    }else{
      const {width,centre}=wheelLayout(prizes.length,outOf);
      parts=prizes.map((id,k)=>{const c=centre(k),next=centre(k+1),mid=c+(next-c)/2,[lx,ly]=pt(mid,96);
        return arc(c+width/2,next-width/2,"none s"+(k%2))+
          '<text class="miss" transform="translate('+lx.toFixed(2)+' '+ly.toFixed(2)+') rotate('+mid+')" text-anchor="middle" dominant-baseline="middle">'+esc(tr("No prize","Sin premio"))+'</text>'+
          arc(c-width/2,c+width/2,"win")+'<line class="tick" x1="0" y1="-150" x2="0" y2="-163" transform="rotate('+c+')"/>'+badge(id,k,c,181,16);}).join("");
    }
    return '<div class="spin-stage"><svg class="spin-pointer" viewBox="0 0 30 26" aria-hidden="true"><path d="M15 26L0 0h30z"/></svg>'+
      '<svg class="spin-wheel" viewBox="-205 -205 410 410" role="img" aria-label="'+esc(tr("Prize wheel. ","Ruleta de premios. ")+rules())+'"><g id="spin-rotor" style="transform:rotate('+angle+'deg)">'+
      '<circle r="203" class="halo"/><circle r="153" class="rim"/>'+parts+'<circle r="20" class="hub"/></g></svg></div>';
  }
  function accountCard(){
    const done=state.spun,won=done&&state.prize;
    const heading=won?tr("You won a free figure","Ganaste una figura gratis"):done?tr("No prize this time","Esta vez no hubo premio"):tr("Spin for a free figure","Gira por una figura gratis");
    const line=won?'<b>'+esc(name(state.prize))+'</b> · '+tr("Saved to your account. ","Guardada en tu cuenta. ")+priceNote()
      :done?tr("You’ve used your one free spin.","Ya usaste tu giro gratis.")
      :esc(rules());
    return '<small>'+tr("WELCOME GIFT","REGALO DE BIENVENIDA")+'</small><h2>'+heading+'</h2>'+wheel()+
      '<p class="spin-result" role="status" aria-live="polite">'+line+'</p>'+
      (won?'<button type="button" class="cta" data-spin-cart>'+tr("Add it to your cart","Agrégala a tu carrito")+'</button>':
        done?'':'<button type="button" class="cta" data-spin-go>'+tr("Spin","Girar")+'</button>');
  }
  function paint(){
    const foot=document.getElementById("spin-foot");
    if(foot)foot.innerHTML=footLine();
    if(!spinning)placeCard(true);
  }
  function placeCard(fresh=false){
    const grid=document.querySelector("#member-account-page .member-account-grid");
    if(!grid||!state.signedIn){document.getElementById("spin-card")?.remove();return;}
    let card=document.getElementById("spin-card");
    if(!card){card=document.createElement("section");card.id="spin-card";card.className="member-account-card spin-card";grid.prepend(card);fresh=true;}
    if(fresh&&!spinning)card.innerHTML=accountCard();
  }
  async function go(){
    if(spinning)return;
    const card=document.getElementById("spin-card"),button=card?.querySelector("[data-spin-go]"),result=card?.querySelector(".spin-result");
    spinning=true;
    if(button)button.disabled=true;
    const answer=await status(true);
    if(!answer?.spun){
      spinning=false;
      if(result)result.textContent=tr("The wheel couldn’t spin. Please try again.","La ruleta no pudo girar. Inténtalo de nuevo.");
      if(button)button.disabled=false;
      return;
    }
    const target=mode==="always"?colorStop(answer.prize,prizes):stopAngle(answer.prize,prizes,outOf);
    angle=landingAngle(target??0,angle,answer.fresh?6:2);
    const rotor=card?.querySelector("#spin-rotor");
    const ms=matchMedia("(prefers-reduced-motion: reduce)").matches?400:5200;
    if(rotor){
      rotor.style.transition="transform "+ms+"ms cubic-bezier(.12,.72,.08,1)";
      requestAnimationFrame(()=>{rotor.style.transform="rotate("+angle+"deg)";});
    }
    setTimeout(()=>{
      spinning=false;paint();
      // A new win goes straight to the shop with the figure in the cart.
      if(answer.prize&&answer.fresh)setTimeout(()=>addToCart(answer.prize),1400);
    },ms+150);
  }

  function mount(){
    if(mounted){placeCard();return;}
    const footer=document.querySelector("main footer");
    if(!footer||!prizes.length)return;
    mounted=true;
    const foot=document.createElement("p");
    foot.id="spin-foot";
    foot.className="spin-foot";
    footer.prepend(foot);
    // The account page is rebuilt on each render; put the card back each time.
    new MutationObserver(()=>{if(!document.getElementById("spin-card"))placeCard();})
      .observe(document.querySelector("main#top")||document.body,{childList:true,subtree:true});
    addEventListener("hashchange",()=>{if(location.hash==="#account")status();});
    dialog?.addEventListener("close",()=>status());
    paint();
    status();
  }
  function click(el){
    if("spinOpen" in el.dataset){location.hash="account";return true;}
    if("spinGo" in el.dataset){go();return true;}
    if("spinCart" in el.dataset){if(state.prize)addToCart(state.prize);return true;}
    return false;
  }
  return {mount,click};
}

const spinStyle=`
.spin-foot{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0 auto 10px;text-align:center}
.spin-foot small{opacity:.72;font-size:12px;max-width:36em}
.spin-link{min-height:44px;padding:6px 12px;background:none;border:0;color:var(--red-hi,#ff848c);font:700 15px Inter,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
html[data-theme=light] .spin-link{color:#a51a2b}
.spin-card{display:grid;gap:8px;justify-items:center;text-align:center;grid-column:1/-1}
.spin-stage{position:relative;width:min(82vw,340px);aspect-ratio:1}
.spin-wheel{width:100%;height:100%;display:block}
.spin-pointer{position:absolute;top:-2px;left:50%;width:30px;height:26px;transform:translateX(-50%);z-index:2;fill:#fff;filter:drop-shadow(0 2px 2px #0008)}
#spin-rotor{transform-box:fill-box;transform-origin:50% 50%}
.spin-wheel .halo{fill:none}
.spin-wheel .rim{fill:#ffd34d}
.spin-wheel .none{stroke:#0c0e13;stroke-width:.6}
.spin-wheel .s0{fill:#2a2e39}.spin-wheel .s1{fill:#1d2029}
.spin-wheel .win{fill:#ffd34d;stroke:#c8102e;stroke-width:.8}
.spin-wheel .tick{stroke:#ffd34d;stroke-width:2}
.spin-wheel .ring{fill:#ffd34d}
.spin-wheel .miss{fill:#aab0bc;font:600 11px Inter,Arial,sans-serif}
.spin-wheel .hub{fill:#ffd34d;stroke:#1d2029;stroke-width:3}
.spin-result{min-height:2.6em;margin:0;font-size:15px}
.spin-wheel .color.s0{fill:#c8102e}.spin-wheel .color.s1{fill:#1d2029}.spin-wheel .color{stroke:#ffd34d;stroke-width:1.5}
.spin-wheel .label{fill:#fff;font:700 12px Inter,Arial,sans-serif}
.spin-card .cta{margin-top:6px}
@media(prefers-reduced-motion:reduce){#spin-rotor{transition-duration:.4s!important}}
`;
