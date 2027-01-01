// One free figure spin per website account. Every slice on the wheel is a
// figure and every spin wins one, so the page never shows or implies odds or
// losing slices. The server picks the figure and keeps one result per email;
// the wheel only animates to the server's answer.
//
// Claiming the figure (a Shopify code, a manual shipment) is not part of this
// module. Until a claim step exists, the result is only saved to the account.

// The factory figures on the released shelf. Prototype 1006 and the stand are
// left out on purpose. Each appears twice on the wheel, spaced apart.
export const SPIN_PRIZES = Object.freeze(["new-squad-base","new-clone-8","new-filo-oscuro","new-spider-mech","new-dummy-9"]);

// Uniform pick without modulo bias.
export function pickPrize(prizes=SPIN_PRIZES,random=n=>crypto.getRandomValues(new Uint32Array(n))){
  const n=prizes.length,limit=Math.floor(0x100000000/n)*n;
  for(;;){const [v]=random(1);if(v<limit)return prizes[v%n];}
}

// Rotation (degrees, clockwise) that brings slice `index` of `count` under the
// pointer at the top, after `turns` full turns from `current`.
export function landingAngle(index,count,current=0,turns=6,jitter=0){
  const step=360/count,base=Math.ceil(current/360)*360+turns*360;
  return base-index*step+jitter;
}

// Adds the footer line, the account card and the wheel dialog. Only for
// storefronts with website accounts; `live` false keeps it off the public shop.
export function withFreeSpin(overlay,{live=true}={}){
  if(!live||!overlay?.setup?.canonical||!overlay.setup.previewMember)return overlay;
  const client=`api=>{
    const core=(${overlay.client})(api);
    const spin=(${spinClient})(api,(${landingAngle}));
    return {...core,
      mountHeader(...args){core.mountHeader?.(...args);spin.mount();},
      click(el,...rest){if(spin.click(el))return true;return core.click?core.click(el,...rest):false;}
    };
  }`;
  const setup={...overlay.setup,freeSpin:{prizes:[...SPIN_PRIZES]}};
  return {...overlay,client,setup,styles:overlay.styles+spinStyle};
}

function spinClient({tr,lang,setup,dialog},landingAngle){
  const path=(setup.publicStore?"/api/member/":"/api/preview-member/")+"spin";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const catalog=new Map((setup.catalog||[]).map(p=>[p.id,p]));
  const prizes=(setup.freeSpin?.prizes||[]).filter(id=>catalog.has(id));
  // Each figure twice, in order, so matching slices sit opposite each other.
  const slices=[...prizes,...prizes];
  const name=id=>{const t=catalog.get(id)?.title;return (t&&(t[lang()==="es"?"es":"en"]||t.en))||id;};
  const photo=id=>{const p=catalog.get(id);return p?.photo||p?.photos?.[0]||"";};
  let state={signedIn:null,spun:false,prize:null},spinning=false,angle=0,mounted=false;

  async function status(go=false){
    try{
      const r=await fetch(path,{method:"POST",credentials:"same-origin",cache:"no-store",
        headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:JSON.stringify(go?{go:true}:{})});
      if(!r.ok)throw Error(String(r.status));
      const data=await r.json();
      const was=state.signedIn;
      state={signedIn:data.signedIn===true,spun:data.spun===true,prize:prizes.includes(data.prize)?data.prize:null,fresh:data.fresh===true};
      paint();
      // Offer the wheel once, right after someone signs in on this page.
      if(!go&&was===false&&state.signedIn&&!state.spun)setTimeout(open,350);
      return state;
    }catch{paint();return null;}
  }

  function footLine(){
    if(state.signedIn&&state.spun&&state.prize)
      return '<span>'+tr("Your free figure: ","Tu figura gratis: ")+'<b>'+esc(name(state.prize))+'</b>. '+tr("It’s saved to your account.","Está guardada en tu cuenta.")+'</span>';
    if(state.signedIn)
      return '<button type="button" class="spin-link" data-spin-open>'+tr("Spin for your free figure","Gira por tu figura gratis")+'</button><small>'+tr("One spin per account. Every spin wins a figure.","Un giro por cuenta. Cada giro gana una figura.")+'</small>';
    return '<button type="button" class="spin-link" data-member-mode="login">'+tr("Sign in for a free figure","Inicia sesión y llévate una figura gratis")+'</button><small>'+tr("One spin per account. Every spin wins a figure.","Un giro por cuenta. Cada giro gana una figura.")+'</small>';
  }
  function accountCard(){
    const body=state.spun&&state.prize
      ?'<p>'+tr("You won ","Ganaste ")+'<b>'+esc(name(state.prize))+'</b>. '+tr("It’s saved to your account. We’ll show how to claim it here.","Está guardada en tu cuenta. Aquí te mostraremos cómo reclamarla.")+'</p>'
      :'<p>'+tr("Spin the wheel once to win one of our figures. Every slice is a figure.","Gira la ruleta una vez y gana una de nuestras figuras. Cada casilla es una figura.")+'</p><button type="button" class="cta" data-spin-open>'+tr("Spin the wheel","Girar la ruleta")+'</button>';
    return '<small>'+tr("WELCOME GIFT","REGALO DE BIENVENIDA")+'</small><h2>'+tr("Free figure spin","Giro por una figura gratis")+'</h2>'+body;
  }
  function paint(){
    const foot=document.getElementById("spin-foot");
    if(foot)foot.innerHTML=footLine();
    placeCard();
    if(box.open&&!spinning)renderBox();
  }
  function placeCard(){
    const grid=document.querySelector("#member-account-page .member-account-grid");
    if(!grid||!state.signedIn){document.getElementById("spin-card")?.remove();return;}
    let card=document.getElementById("spin-card");
    if(!card){card=document.createElement("section");card.id="spin-card";card.className="member-account-card spin-card";grid.prepend(card);}
    const html=accountCard();
    if(card.dataset.html!==html){card.innerHTML=html;card.dataset.html=html;}
  }

  const box=document.createElement("dialog");
  box.id="free-spin";
  box.setAttribute("aria-labelledby","free-spin-title");
  function wheel(){
    const n=slices.length,step=360/n,r=150,pt=(a,rad)=>[rad*Math.sin(a*Math.PI/180),-rad*Math.cos(a*Math.PI/180)];
    const parts=slices.map((id,i)=>{
      const a0=i*step-step/2,a1=i*step+step/2,[x0,y0]=pt(a0,r),[x1,y1]=pt(a1,r),[ix,iy]=pt(i*step,98),[tx,ty]=pt(i*step,136);
      const src=photo(id);
      return '<g class="slice s'+(i%2)+'"><path d="M0 0L'+x0.toFixed(2)+' '+y0.toFixed(2)+'A'+r+' '+r+' 0 0 1 '+x1.toFixed(2)+' '+y1.toFixed(2)+'Z"/>'+
        (src?'<clipPath id="spin-clip-'+i+'"><circle cx="'+ix.toFixed(2)+'" cy="'+iy.toFixed(2)+'" r="27"/></clipPath><circle class="ring" cx="'+ix.toFixed(2)+'" cy="'+iy.toFixed(2)+'" r="29"/><image href="'+esc(src)+'" x="'+(ix-27).toFixed(2)+'" y="'+(iy-27).toFixed(2)+'" width="54" height="54" preserveAspectRatio="xMidYMid slice" clip-path="url(#spin-clip-'+i+')"/>':'')+
        '<text transform="translate('+tx.toFixed(2)+' '+ty.toFixed(2)+') rotate('+(i*step)+')" text-anchor="middle" dominant-baseline="middle">'+esc(name(id))+'</text></g>';
    }).join("");
    return '<div class="spin-stage"><svg class="spin-pointer" viewBox="0 0 30 26" aria-hidden="true"><path d="M15 26L0 0h30z"/></svg>'+
      '<svg class="spin-wheel" viewBox="-160 -160 320 320" role="img" aria-label="'+esc(tr("Wheel with ","Ruleta con ")+prizes.map(name).join(", "))+'"><g id="spin-rotor" style="transform:rotate('+angle+'deg)">'+
      '<circle r="158" class="rim"/>'+parts+'<circle r="22" class="hub"/></g></svg></div>';
  }
  function renderBox(){
    const won=state.spun&&state.prize;
    box.innerHTML='<div class="spin-inner"><button type="button" class="spin-close" data-spin-close aria-label="'+esc(tr("Close","Cerrar"))+'">×</button>'+
      '<small>MISIÓN13 · '+tr("WELCOME GIFT","REGALO DE BIENVENIDA")+'</small><h2 id="free-spin-title">'+(won?tr("You won a free figure","Ganaste una figura gratis"):tr("Spin for a free figure","Gira por una figura gratis"))+'</h2>'+
      wheel()+
      '<p class="spin-result" role="status" aria-live="polite">'+(won?'<b>'+esc(name(state.prize))+'</b> · '+tr("Saved to your account. We’ll show how to claim it here.","Guardada en tu cuenta. Aquí te mostraremos cómo reclamarla."):tr("Every slice is a figure, so every spin wins one.","Cada casilla es una figura, así que cada giro gana una."))+'</p>'+
      (won?'<button type="button" class="cta wide" data-spin-close>'+tr("Done","Listo")+'</button>':
        state.signedIn?'<button type="button" class="cta wide" data-spin-go>'+tr("Spin","Girar")+'</button>':
        '<button type="button" class="cta wide" data-member-mode="login" data-spin-close>'+tr("Sign in to spin","Inicia sesión para girar")+'</button>')+
      '<p class="fine">'+tr("One spin per account.","Un giro por cuenta.")+'</p></div>';
  }
  function open(){
    if(!prizes.length)return;
    renderBox();
    if(dialog?.open)dialog.close();
    if(!box.open)box.showModal();
  }
  async function go(){
    if(spinning)return;
    spinning=true;
    const button=box.querySelector("[data-spin-go]"),result=box.querySelector(".spin-result");
    if(button)button.disabled=true;
    const answer=await status(true);
    if(!answer?.prize){
      spinning=false;
      if(result)result.textContent=tr("The wheel couldn’t spin. Please try again.","La ruleta no pudo girar. Inténtalo de nuevo.");
      if(button)button.disabled=false;
      return;
    }
    const matches=slices.map((id,i)=>id===answer.prize?i:-1).filter(i=>i>=0);
    const index=matches[Math.floor(Math.random()*matches.length)];
    const step=360/slices.length;
    angle=landingAngle(index,slices.length,angle,answer.fresh?6:2,(Math.random()-.5)*step*.6);
    const rotor=box.querySelector("#spin-rotor");
    const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms=reduce?400:5200;
    if(rotor){
      rotor.style.transition="transform "+ms+"ms cubic-bezier(.12,.72,.08,1)";
      requestAnimationFrame(()=>{rotor.style.transform="rotate("+angle+"deg)";});
    }
    setTimeout(()=>{spinning=false;renderBox();},ms+150);
  }
  box.addEventListener("click",e=>{
    if(e.target===box){if(!spinning)box.close();return;}
    const el=e.target.closest("button");
    if(!el)return;
    if("spinGo" in el.dataset)go();
    else if("spinClose" in el.dataset&&!spinning)box.close();
  });
  box.addEventListener("cancel",e=>{if(spinning)e.preventDefault();});

  function mount(){
    if(mounted){placeCard();return;}
    const footer=document.querySelector("main footer");
    if(!footer||!prizes.length)return;
    mounted=true;
    document.body.append(box);
    const foot=document.createElement("p");
    foot.id="spin-foot";
    foot.className="spin-foot";
    footer.prepend(foot);
    // The account page is rebuilt on each render; put the card back each time.
    new MutationObserver(()=>{if(!document.getElementById("spin-card"))placeCard();})
      .observe(document.querySelector("main#top")||document.body,{childList:true,subtree:true});
    dialog?.addEventListener("close",()=>status());
    addEventListener("hashchange",()=>{if(location.hash==="#account")status();});
    paint();
    status();
  }
  function click(el){
    if("spinOpen" in el.dataset){open();return true;}
    return false;
  }
  return {mount,click,open};
}

const spinStyle=`
.spin-foot{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0 auto 10px;text-align:center}
.spin-foot small{opacity:.72;font-size:12px}
.spin-link{min-height:44px;padding:6px 12px;background:none;border:0;color:var(--red-hi,#ff848c);font:700 15px Inter,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
html[data-theme=light] .spin-link{color:#a51a2b}
dialog#free-spin{box-sizing:border-box;width:min(94vw,440px);max-height:94dvh;overflow:auto;padding:0;border:0;border-radius:18px;background:var(--surface,#15171d);color:var(--ink,#f2f2f2)}
dialog#free-spin::backdrop{background:#000b}
.spin-inner{position:relative;display:grid;gap:10px;justify-items:center;padding:22px 20px calc(18px + env(safe-area-inset-bottom));text-align:center}
.spin-inner small{letter-spacing:.12em;font-size:11px;opacity:.75}
.spin-inner h2{margin:0;font-size:22px}
.spin-close{position:absolute;top:6px;right:8px;min-width:44px;min-height:44px;background:none;border:0;color:inherit;font-size:28px;cursor:pointer}
.spin-stage{position:relative;width:min(80vw,320px);aspect-ratio:1}
.spin-wheel{width:100%;height:100%;display:block}
.spin-pointer{position:absolute;top:-6px;left:50%;width:30px;height:26px;transform:translateX(-50%);z-index:2;fill:#ffd34d;filter:drop-shadow(0 2px 2px #0008)}
#spin-rotor{transform-box:fill-box;transform-origin:50% 50%}
.spin-wheel .rim{fill:#ffd34d}
.spin-wheel .slice path{stroke:#ffd34d;stroke-width:1.5}
.spin-wheel .s0 path{fill:#c8102e}.spin-wheel .s1 path{fill:#1d2029}
.spin-wheel .ring{fill:#fff}
.spin-wheel text{fill:#fff;font:700 9.5px Inter,Arial,sans-serif}
.spin-wheel .hub{fill:#ffd34d;stroke:#1d2029;stroke-width:3}
.spin-result{min-height:2.6em;margin:0;font-size:15px}
.spin-inner .fine{margin:0;font-size:12px;opacity:.72}
.spin-card .cta{margin-top:6px}
@media(prefers-reduced-motion:reduce){#spin-rotor{transition-duration:.4s!important}}
`;
