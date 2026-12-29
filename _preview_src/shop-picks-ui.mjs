// Optional member picks are separate from local hearts. There is no
// automatic publication, account import, or network request per heart.
export function communityPicks({api,core,post,allowed}){
  const {tr,lang,$,byId}=api,grid=$("#grid"),policy="picks-20261228-1";
  const box=document.createElement("details");
  box.className="member-picks";box.hidden=true;
  grid.after(box);
  const enabled=()=>allowed("picks")&&!document.hidden&&document.body.dataset.page==="shop";
  const restricted=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==="1";
  const saved=()=>Array.from(grid.querySelectorAll("button[data-wish][aria-pressed=true]"),
    b=>b.dataset.wish).filter(id=>byId.has(id));
  const selected=()=>enabled()&&!!$("#filters [data-filter=saved][aria-pressed=true]");
  let totals={},readAt=0,loading=false,again=false,session,seconds=0,lastLang="",wasMember=false;
  const text=(name,value)=>{
    const n=document.createElement(name);n.textContent=value;return n;
  };
  function decorate(){
    for(const item of document.querySelectorAll("article:has(button[data-wish])")){
      const id=item.querySelector("button[data-wish]")?.dataset.wish,n=totals[id];
      const host=item.querySelector(".desc"),old=host?.querySelector(".picked-total");
      if(!host||!enabled()||!Number.isSafeInteger(n)||n<10||n%10){old?.remove();continue}
      const mark=old||document.createElement("span");
      mark.className="picked-total";
      mark.textContent=tr(n+"+ member picks",n+"+ miembros la eligieron");
      if(!old)host.append(mark);
    }
  }
  async function counts(force=false){
    if(!enabled())return;
    if(loading){again=again||force;return}
    if(!force&&Date.now()-readAt<300000)return;
    readAt=Date.now();loading=true;
    try{
      const r=await post("picks/counts",{},null,"omit");
      totals=r.totals||{};
    }catch{totals={}}
    finally{
      loading=false;
      if(again){again=false;totals={};readAt=0;counts(true)}
      decorate();
    }
  }
  function forget(){
    clearTimeout(seconds);session?.abort();session=null;
    box.querySelector(".pick-body")?.replaceChildren();
  }
  function close(){forget();box.open=false;box.hidden=true}
  async function open(){
    forget();
    if(!selected()||!box.open)return;
    const body=box.querySelector(".pick-body");
    const explanation=text("p",tr(
      "Hearts stay in this browser. You can separately count a figure as an account pick for up to 30 days. Only group totals of 10 or more appear. Removing a heart here won’t remove an account pick. You can remove it below.",
      "Los corazones se guardan en este navegador. Aparte, puedes sumar tu voto a una figura durante un máximo de 30 días. Solo se muestran totales de 10 o más. Quitar un corazón no retira tu voto. Puedes retirarlo aquí."));
    const notice=text("p","");notice.setAttribute("role","status");
    const list=document.createElement("ul");body.append(explanation,notice,list);
    const verify=tr("Eligible adults can verify their Shopify account in Account to manage picks.","Los adultos que cumplan los requisitos pueden verificar su cuenta de Shopify en Cuenta para administrar sus votos.");
    if(!core.isMember()){notice.textContent=verify;return}
    session=new AbortController();
    const sig=session.signal,valid=()=>!sig.aborted&&selected()&&box.open&&core.isMember();
    const clear=()=>{if(valid()){forget();body.append(text("p",verify))}};
    let busy=false;
    function render(data,focus){
      if(!valid())return;
      if(!Array.isArray(data?.items)||data.version!==policy||!(data.seconds>0)){clear();return}
      clearTimeout(seconds);seconds=setTimeout(clear,Math.min(300,data.seconds)*1000);
      const mine=new Set(data.items),privacy=restricted(),ids=new Set([...mine,...saved()]);
      list.replaceChildren();
      let moveTo;
      for(const id of ids){
        const chosen=mine.has(id);
        if(!chosen&&privacy)continue;
        const title=byId.get(id)?.title[lang()]||tr("Retired figure","Figura retirada");
        const li=document.createElement("li"),label=text("span",title);
        const action=text("button",chosen?tr("Remove pick","Retirar voto"):tr("Count my pick","Sumar mi voto"));
        action.type="button";action.className="pages-quiet";action.setAttribute("aria-label",action.textContent+" · "+title);
        li.append(label,action);list.append(li);
        if(id===focus)moveTo=action;
        action.onclick=async()=>{
          if(!valid()||busy||(!chosen&&restricted()))return;
          busy=true;
          for(const b of list.querySelectorAll("button"))b.disabled=true;
          try{
            const r=await post(chosen?"picks/forget":"picks/add",chosen?{item:id}:{item:id,version:policy,agree:true,lang:lang()},sig);
            if(!valid())return;
            notice.textContent=chosen?tr("Pick removed.","Voto retirado."):tr("Your pick counts once.","Tu voto cuenta una sola vez.");
            render(r,id);counts(true);
          }catch(err){
            if(!valid())return;
            if(err.message==="verify"){clear();return}
            notice.textContent=tr("Please reopen to check your picks.","Abre de nuevo para revisar tus votos.");
          }finally{
            busy=false;if(valid())for(const b of list.querySelectorAll("button"))b.disabled=false;
          }
        };
      }
      if(privacy)notice.textContent=tr("Your privacy settings allow removals only.","Tu configuración de privacidad solo permite retirar votos.");
      else if(!ids.size)notice.textContent=tr("Save a figure first.","Primero guarda una figura.");
      if(focus)(moveTo||box.querySelector("summary")).focus({preventScroll:true});
    }
    notice.textContent=tr("Checking your account…","Consultando tu cuenta…");
    try{
      const r=await post("picks/mine",{},sig);
      if(!valid())return;
      notice.textContent="";render(r);
    }catch{clear()}
  }
  box.ontoggle=()=>{if(box.open)open();else forget()};
  function redraw(){
    if(!enabled()){close();return}
    counts();decorate();
    if(!selected()){close();return}
    if(lastLang!==lang()||wasMember!==core.isMember()){
      close();lastLang=lang();wasMember=core.isMember();
      const main=document.createElement("div");main.className="pick-body";
      box.replaceChildren(text("summary",tr("Community picks · optional","Votos de la comunidad · opcional")),main);
    }
    box.hidden=false;
    if(box.open)open();
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)close();else redraw()});
  window.addEventListener("pagehide",close);
  window.addEventListener("pageshow",e=>{if(e.persisted)redraw()});
  return {redraw,close};
}
