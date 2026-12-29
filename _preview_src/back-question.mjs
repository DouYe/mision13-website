// Preview only. The only user input accepted by the service is one of six
// predefined bytes. There is no session, impression, dismissal or checkout log.
const PREVIEW_SHARE=0.50;
const DAY=86400000, CAP=180;
const schema=`CREATE TABLE IF NOT EXISTS preview_purchase_reasons (
  day INTEGER PRIMARY KEY, n INTEGER NOT NULL,
  p INTEGER DEFAULT 0, s INTEGER DEFAULT 0, m INTEGER DEFAULT 0,
  w INTEGER DEFAULT 0, u INTEGER DEFAULT 0, o INTEGER DEFAULT 0)`;
const keys=["p","s","m","w","u","o"];
const ready=new WeakSet();
async function ensure(db){
  if(ready.has(db))return;
  await db.prepare(schema).run();
  ready.add(db);
}
function expire(db,day){
  return db.prepare("DELETE FROM preview_purchase_reasons WHERE day<?").bind(day-29);
}
const reply=status=>new Response(null,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
export async function receiveReason(req,db,now=Date.now()){
  const url=new URL(req.url),h=req.headers;
  if(!db||req.method!=="POST"||url.search)return reply(404);
  if(h.get("Origin")!==url.origin||h.get("Sec-Fetch-Site")!=="same-origin"||
     h.get("Sec-Fetch-Mode")!=="same-origin"||h.get("Sec-Fetch-Dest")!=="empty"||
     h.get("X-M13-Choice")!=="reason-v1"||h.has("Cookie")||h.has("Referer")||
     h.has("Authorization")||h.has("Content-Encoding")||h.get("Content-Type")!=="text/plain")return reply(403);
  if(h.get("Content-Length")!=="1")return reply(413);
  try{
    const data=new Uint8Array(await req.arrayBuffer());
    if(data.length!==1||data[0]<49||data[0]>54)return reply(400);
    const col=keys[data[0]-49],day=Math.floor(now/DAY);
    await ensure(db);
    const [,answer]=await db.batch([expire(db,day),
      db.prepare(`INSERT INTO preview_purchase_reasons(day,n,${col}) VALUES(?,1,1)
        ON CONFLICT(day) DO UPDATE SET n=n+1,${col}=${col}+1 WHERE n<?`).bind(day,CAP)]);
    return reply(answer.success&&answer.meta?.changes===1?204:429);
  }catch{return reply(503)}
}
export async function reasonSummary(db,now=Date.now()){
  if(!db)return "";
  const head="<details><summary>暂未购买的原因 · 预览 · 近 30 天</summary>";
  const foot="<p>只统计主动选择，不记录弹出或关闭次数。此处比例以回答总数为分母。专用演示不计入，每天最多接受 180 份。</p></details>";
  try{
    const day=Math.floor(now/DAY);
    await ensure(db);
    await expire(db,day).run();
    const row=await db.prepare("SELECT SUM(n) AS n,MAX(n) AS high,"+keys.map(k=>"SUM("+k+") AS "+k).join(",")+
      " FROM preview_purchase_reasons WHERE day BETWEEN ? AND ?").bind(day-29,day).first();
    if(!row||row.n<10)return head+"<p>少于 10 份回答，暂不展示分布。</p>"+foot;
    const names=["价格","运费或配送","付款","还没决定","想买的款缺货","其他"];
    return head+(row.high>=CAP?"<p>有日期达到上限，结果可能不完整。</p>":"")+
      "<table><thead><tr><th>原因</th><th>回答 / 总数</th><th>占比</th></tr></thead><tbody>"+
      keys.map((k,i)=>`<tr><th scope="row">${names[i]}</th><td>${+row[k]} / ${+row.n}</td><td>${(100*row[k]/row.n).toFixed(1)}%</td></tr>`).join("")+"</tbody></table>"+foot;
  }catch{return head+"<p>暂时无法读取。</p></details>"}
}

// Neither QA entry point has a send URL. The regular pilot only runs on the
// existing preview host and the signed-in debug and internal QA paths stay out.
export function purchaseQuestion(view,req,prefix,debug=false){
  if(!view?.setup?.canonical||view.setup.publicStore||req.method!=="GET")return view;
  const q=new URL(req.url).searchParams;
  const demo=q.get("qa")==="1"&&q.get("surveyQA")==="1"&&!q.has("introQA");
  if(!demo&&(debug||view.setup.owner||["qa","debug","surveyQA","introQA"].some(k=>q.has(k))))return view;
  const dest=demo?null:prefix+"/try/purchase-reason";
  const mark='if(new URLSearchParams(location.search).get("qa")==="1")q.set("qa","1");';
  const original=demo?view.client.replace(mark,()=>mark+'q.set("surveyQA","1");'):view.client;
  const client=`api=>{
    const core=(${original})(api);
    try{
      const arm=(${watchReturn})(api,${JSON.stringify(dest)},${PREVIEW_SHARE});
      if(arm)return {...core,armReturnQuestion:arm};
    }catch{}
    return core;
  }`;
  return {...view,client,styles:view.styles+questionStyle,adaptCatalog(start){
    // Observe ONLY an existing locally pushed store panel. No calls to a
    // history API, no entry created on load, direct links, Forward or reload.
    const hook="history.pushState({dropPanel:true,...ext?.packOrigin?.()},\"\",where)";
    return view.adaptCatalog(start).replace(hook,s=>s+";ext?.armReturnQuestion?.()");
  }};
}

export function watchReturn(api,dest,share){
  const {dialog,panel,tr}=api, demo=!dest;
  const key="m13-reason-preview-"+(demo?"qa":"regular")+"-1";
  function allowed(){
    try{
      return !navigator.globalPrivacyControl&&!/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"")&&
        !sessionStorage.getItem(key)&&(demo||(sessionStorage.getItem("m13-internal-qa")!=="1"&&
        !new URLSearchParams(location.search).has("qa")));
    }catch{return false}
  }
  if(!allowed())return;
  let armed=false,card=null,timer=0,done=false;
  const close=()=>{
    clearTimeout(timer);
    if(card){
      window.removeEventListener("wheel",wheel);
      window.removeEventListener("resize",fit);
      window.removeEventListener("scrollend",fit);
      card.remove();card=null;
    }
  };
  const finish=reason=>{
    done=true;armed=false;
    try{sessionStorage.setItem(key,reason);return sessionStorage.getItem(key)===reason}catch{return false}
  };
  const ready=()=>document.visibilityState==="visible"&&document.body.dataset.page==="shop"&&
    !document.querySelector("dialog[open]")&&!document.activeElement?.matches("input,textarea,select,[contenteditable=true]");
  function wheel(e){
    if(e.isTrusted&&card&&(!card.contains(e.target)||card.scrollHeight<=card.clientHeight))close();
  }
  // Scroll restoration, delayed images and browser chrome can move an idle
  // page. Only deliberate navigation/input dismisses a question that fits.
  function fit(){
    if(!card)return;
    const bar=document.getElementById("mobile-cart")?.getBoundingClientRect();
    const yMax=bar?.height&&bar.top>innerHeight/2&&bar.top<innerHeight?bar.top-8:innerHeight-12;
    card.style.setProperty("--why-bottom",yMax<innerHeight-12?(innerHeight-yMax)+"px":"max(12px,env(safe-area-inset-bottom))");
    card.style.top="";card.style.bottom="";
    const region=card.getBoundingClientRect();
    const yMin=Math.max(12,Math.ceil(document.querySelector("header")?.getBoundingClientRect().bottom||0)+8);
    const buy=[...document.querySelectorAll("button[data-add],a[data-checkout]")].map(x=>x.getBoundingClientRect())
      .filter(r=>r.width&&r.height&&r.right>region.left&&r.left<region.right&&r.bottom>yMin&&r.top<innerHeight);
    const overlaps=y=>buy.some(r=>r.top<y+region.height+5&&r.bottom>y-5);
    if(overlaps(region.top)||buy.some(r=>r.top>=region.bottom&&r.top-region.bottom<16)){
      const top=[yMin,...buy.map(r=>Math.ceil(r.bottom)+8)].find(y=>y+region.height<=yMax&&!overlaps(y));
      if(top===undefined&&overlaps(region.top)){if(!done)finish("skip");close();return}
      if(top!==undefined){card.style.top=top+"px";card.style.bottom="auto"}
    }
  }
  function reveal(){
    if(done||!allowed()||!ready())return;
    // One draw on the first eligible return per tab. Store a word only, never
    // the draw itself, a timestamp, product, answer, customer or cart field.
    if(!demo&&Math.random()>=share){finish("skip");return}
    const title=tr("What’s holding you back?","¿Qué te frena al comprar?");
    const options=tr(["Price","Shipping or delivery","Payment","Still deciding","Figure sold out","Other"],
      ["Precio","Envío o entrega","Forma de pago","Aún no decido","Figura agotada","Otro motivo"]);
    const note=demo?tr("Try a choice. No answer will be sent.","Prueba una opción. No se enviará tu respuesta."):
      tr("Optional · 18+ · Tap to send just your choice.","Opcional · 18+ · Toca para enviar solo tu opción.");
    card=document.createElement("aside");card.id="m13-question";
    card.setAttribute("aria-labelledby","m13-why");
    card.innerHTML=`<div class="why-top"><span><i aria-hidden="true"></i>${tr("Quick question","Una pregunta")}</span>
      <button type="button" class="why-dismiss">${tr("Skip","Omitir")} <span aria-hidden="true">×</span></button></div>
      <p id="m13-why" role="status" aria-live="polite"></p>
      <div class="why-picks">${options.map((name,i)=>`<button type="button" aria-describedby="m13-note" value="${i+1}">${name}</button>`).join("")}</div>
      <p id="m13-note">${note}</p>`;
    document.body.append(card);
    const status=card.querySelector("#m13-why"),grid=card.querySelector(".why-picks");
    status.textContent=title;
    fit();
    if(!card)return;
    if(!finish("shown")){close();return}
    window.addEventListener("wheel",wheel,{passive:true});
    window.addEventListener("resize",fit,{passive:true});
    window.addEventListener("scrollend",fit,{passive:true});
    card.querySelector(".why-dismiss").addEventListener("click",close);
    let picked=false;
    grid.addEventListener("click",async e=>{
      const button=e.target.closest("button");
      if(picked||!button||!card||!e.isTrusted)return;
      if(!demo&&(navigator.globalPrivacyControl||/^(1|yes)$/i.test(navigator.doNotTrack||window.doNotTrack||"")||
         new URLSearchParams(location.search).has("qa"))){close();return}
      picked=true;
      const reason=button.value;
      grid.hidden=true;card.querySelector("#m13-note").hidden=true;
      status.textContent=tr("Sending…","Enviando…");
      let ok=false;
      if(!demo)try{
        ok=(await fetch(dest,{method:"POST",body:reason,signal:globalThis.AbortSignal?.timeout?.(6000),headers:{"Content-Type":"text/plain","X-M13-Choice":"reason-v1"},
          mode:"same-origin",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"no-store"})).status===204;
      }catch{}
      if(!card)return;
      status.textContent=demo?tr("No answer was sent.","No se envió tu respuesta."):ok?
        tr("Thanks for letting us know!","¡Gracias por tu opinión!"):tr("Couldn’t confirm your answer.","No pudimos confirmar tu respuesta.");
      timer=setTimeout(close,ok||demo?2200:4000);
    });
  }
  function checkout(e){
    if(e.target?.closest?.("[data-checkout],a[href*='/try/shopify']")){
      if(!done)finish("checkout");close();
    }
  }
  document.addEventListener("click",checkout,true);
  document.addEventListener("auxclick",checkout,true);
  document.addEventListener("pointerdown",e=>{if(card&&!card.contains(e.target))close()},{passive:true,capture:true});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"||card&&!card.contains(e.target)&&["PageUp","PageDown","Home","End"].includes(e.key))close();
  });
  document.addEventListener("m13:page",()=>{if(document.body.dataset.page!=="shop")close()});
  window.addEventListener("pagehide",()=>{armed=false;close()});
  window.addEventListener("popstate",e=>{
    close();
    const localPanel=armed;armed=false;
    // Explicit close, Escape and 'Continue shopping' have already closed the
    // dialog before the shop consumes its entry. Never invite on those paths.
    if(!localPanel||done||!e.isTrusted||!dialog.open||e.state?.dropPanel||
       !/^(?:|#new|#collection|#shop|#pack-builder)$/.test(location.hash)||
       document.body.dataset.page!=="shop"||document.visibilityState!=="visible")return;
    if(panel.querySelector(".checkout")&&!panel.querySelector("[data-checkout]"))return;
    timer=setTimeout(()=>{try{reveal()}catch{close()}},220);
  },{capture:true,passive:true});
  return ()=>{try{close();armed=!done&&document.body.dataset.page==="shop"}catch{armed=false}};
}

const questionStyle=`
#m13-question{box-sizing:border-box;position:fixed;z-index:19;bottom:var(--why-bottom,max(12px,env(safe-area-inset-bottom)));left:max(12px,env(safe-area-inset-left));width:min(358px,calc(100% - 24px));max-height:min(83dvh,calc(100dvh - var(--why-bottom,12px) - 12px));overflow:auto;border:1px solid #ffffff20;border-radius:20px;background:#191a1e;color:#fafafb;padding:0 16px 14px;box-shadow:0 8px 36px #0004;text-align:left;letter-spacing:normal;color-scheme:dark}
#m13-question button{font:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer;margin:0;min-width:0;min-height:44px;padding:4px 7px;border:1px solid #ffffff22;color:#fff;background:#292b30;border-radius:12px;font-size:14px;line-height:1.16;font-weight:600;letter-spacing:0;text-transform:none;white-space:normal}
#m13-question button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#m13-question .why-top,#m13-question .why-top>span{display:flex;align-items:center;justify-content:space-between;gap:7px}
#m13-question .why-top>span{font-size:11px;font-weight:800;color:#d9d9dc;text-transform:uppercase;letter-spacing:.09em}
#m13-question i{width:8px;height:8px;border-radius:2px;background:#ff4b50;transform:skewX(-12deg)}
#m13-question button.why-dismiss{font-size:13px;background:transparent;color:#ececf0;gap:6px;border:0;margin-right:-6px}
#m13-question .why-dismiss span{font-size:20px;font-weight:400}
#m13-question #m13-why{font-size:19px;line-height:1.12;font-weight:750;letter-spacing:-.025em;margin:0 0 13px;color:#fff}
#m13-question .why-picks{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#m13-question [hidden]{display:none}
#m13-question #m13-note{font-size:11.5px;color:#cbccd1;line-height:1.35;letter-spacing:0;margin:11px 0 0}
@media(hover:hover){#m13-question .why-picks button:hover{background:#3c3e45;border-color:#ff7678}}
#m13-question .why-picks button:active{background:#4c3135}
@media(prefers-reduced-motion:no-preference){#m13-question{animation:why-in .15s ease-out}@keyframes why-in{from{opacity:0}}}
`;
