// This is serialized into the preview client. Only allowlisted capability
// flags arrive from the server. Never store an order, clip or support request
// in browser storage, navigation state, telemetry or the page URL.
export function customerTools({api,core,content,escape,contactEditor,clipLesson,clipIntake,cardGallery,redemption,communityPicks}){
  const {tr,lang,currency,setup}=api;
  const flags=setup.services||{};
  function isQA(){
    if(setup.owner||new URLSearchParams(location.search).has("qa"))return true;
    try{return sessionStorage.getItem("m13-internal-qa")==="1"}catch{return true}
  }
  const allowed=key=>flags[key]===true&&!isQA()&&!core.isDebug();
  const inbox="mision13store@outlook.com";
  let generation=0,controller=null,expire=0;
  const post=async(action,data={},signal=controller?.signal,credentials="same-origin")=>{
    if(isQA()||core.isDebug())throw Error("offline");
    const res=await fetch("/api/preview-member/shop/"+action,{method:"POST",redirect:"error",signal,
      headers:{"Content-Type":"application/json","X-M13-Service":"1"},cache:"no-store",
      credentials,referrerPolicy:"origin",body:JSON.stringify(data)});
    const payload=await res.json();
    if(!res.ok)throw Error(res.status===401?"verify":res.status===429?"retry":res.status===409?"renew":"unavailable");
    return payload;
  };
  const intake=allowed("clips")&&clipIntake?clipIntake({tr,lang,content,core,post,currentSignal:()=>controller.signal}):null;
  const gift=redemption&&(allowed("cards")||allowed("credit"))?redemption({tr,lang,content,core,flags,post,currentSignal:()=>controller?.signal}):null;
  const picks=allowed("picks")&&communityPicks?communityPicks({api,core,post,allowed}):null;
  const practice={};
  let book,stopLesson,album;
  function rewards(link,lead){
    album=cardGallery({tr,link,lead,content,rewardPanel:gift,flags:gift?flags:{}});
    return album.html();
  }
  function accountGift(link){
    if(gift&&core.isMember())return gift.render(link,true);
    return `<div class="account-codes">${link("free-figures",tr("Team codes & free figures","Códigos del equipo y figuras gratis")+" →","pages-more")}
      <p>${tr("Keep your code private. Follow the instructions from our team.","Mantén tu código en privado. Sigue las instrucciones de nuestro equipo.")}</p></div>`;
  }
  function bagGift(){
    if(!gift||!controller||controller.signal.aborted)return;
    gift.showBag(api.panel.querySelector(".inner.checkout > #panel-title"),api.dialog);
  }
  function lesson(link,lead){
    const invitation=`<p>${tr("If we offer a free figure for featuring your clip, we’ll agree on the figure and shipping with you in writing before we use it. No purchase or follow required.","Si te ofrecemos una figura gratis por publicar tu clip, acordaremos contigo la figura y el envío por escrito antes de usarlo. No hace falta comprar ni seguir una cuenta.")}</p>
        ${link("free-figures",tr("How gifts work","Cómo funcionan los regalos")+" →","pages-more")}`;
    book=clipLesson({tr,link,lead,content,drawIntake:intake?.render,inbox,memory:practice,invitation});
    return book.html();
  }
  function orderPanel(){
    if(!core.isMember()||!allowed("orders"))return "";
    return `<section class="order-list" aria-labelledby="recent-orders">
      <h2 id="recent-orders">${tr("Recent orders","Pedidos recientes")}</h2>
      <p data-verify-note>${tr("Verify the account you used at checkout to see up to ten orders here for five minutes.","Verifica la cuenta que usaste al pagar para ver hasta diez pedidos aquí durante cinco minutos.")}</p>
      <p role="status" data-order-note></p>
      <ol hidden></ol>
      <div class="service-actions"><button type="button" data-order-start class="pages-quiet">${tr("Verify with Shopify","Verificar con Shopify")}</button>
      <button type="button" hidden data-order-hide class="pages-quiet">${tr("Hide orders","Ocultar pedidos")}</button></div>
    </section>`;
  }
  const status=key=>({
    AUTHORIZED:tr("Authorized","Autorizado"),PAID:tr("Paid","Pagado"),REFUNDED:tr("Refunded","Reembolsado"),
    PARTIALLY_REFUNDED:tr("Partially refunded","Reembolso parcial"),PARTIALLY_PAID:tr("Partially paid","Pago parcial"),
    VOIDED:tr("Voided","Pago anulado"),PENDING:tr("Pending","Pendiente"),EXPIRED:tr("Expired","Vencido"),
    FULFILLED:tr("Fulfilled","Preparado"),UNFULFILLED:tr("Not yet fulfilled","Pendiente de preparación"),
    IN_PROGRESS:tr("In progress","En proceso"),ON_HOLD:tr("On hold","En espera"),
    PARTIALLY_FULFILLED:tr("Partially fulfilled","Preparación parcial"),SCHEDULED:tr("Scheduled","Programado"),
    OPEN:tr("Open","Abierto"),RESTOCKED:tr("Restocked","Repuesto"),CANCELLED:tr("Cancelled","Cancelado")
  })[key]||tr("See Shopify for status","Consulta el estado en Shopify");
  function cleanOrders(){
    clearTimeout(expire);
    const box=content.querySelector(".order-list");
    if(!box)return;
    const list=box.querySelector("ol");list.replaceChildren();list.hidden=true;
    box.querySelector("[data-verify-note]").hidden=false;
    box.querySelector("[data-order-hide]").hidden=true;
    box.querySelector("[data-order-start]").hidden=false;
    box.querySelector("[data-order-note]").textContent="";
  }
  // A signal can only dismiss an existing private view, never open one.
  function linkOrderViews(signal,conceal){
    let notices;
    try{
      notices=new BroadcastChannel("m13-preview-order-view-v1");
      notices.onmessage=event=>{
        if(event.data==="hide"&&!signal.aborted)conceal();
      };
      signal.addEventListener("abort",()=>notices.close(),{once:true});
    }catch{notices=null}
    return ()=>{
      if(signal.aborted)return;
      try{notices?.postMessage("hide")}catch{}
    };
  }
  async function openOrders(box,rev){
    const note=box.querySelector("[data-order-note]"),list=box.querySelector("ol");
    const verify=box.querySelector("[data-order-start]"),hide=box.querySelector("[data-order-hide]");
    const valid=()=>box.isConnected&&rev===generation&&!document.hidden&&core.isMember();
    const unavailable=()=>{note.textContent=tr("We couldn’t show orders here. Use the Shopify link below.","No pudimos mostrar los pedidos aquí. Usa el enlace a Shopify de abajo.")};
    verify.onclick=async()=>{
      const started=generation;
      const canOpen=()=>box.isConnected&&started===generation&&!document.hidden&&core.isMember();
      verify.disabled=true;note.textContent=tr("Opening Shopify…","Abriendo Shopify…");
      try{
        const {authorize}=await post("orders/start",{lang:lang(),currency:currency()});
        const url=new URL(authorize);
        if(url.origin!=="https://shopify.com"||!/^\/authentication\/\d+\/oauth\/authorize$/.test(url.pathname))throw Error();
        if(canOpen())location.assign(url.href);else verify.disabled=false;
      }catch{if(canOpen())unavailable();verify.disabled=false}
    };
    hide.onclick=async()=>{
      const concealOthers=notifyOrderViews;
      clear();concealOthers();verify.focus();
      // Include any pane opened while the server expired the proof cookie.
      try{await post("orders/hide");concealOthers()}catch{
        if(box.isConnected)note.textContent=tr("Hidden here. Sign out to end your session.","Ocultos aquí. Cierra sesión para terminar.");
      }
    };
    function clear(){
      const focused=document.activeElement===hide;
      conceal();
      if(focused)verify.focus({preventScroll:true});
    }
    if(location.hash==="#orders-unavailable"){
      unavailable();history.replaceState(history.state,"",location.pathname+location.search);return;
    }
    try{
      const r=await post("orders/recent");
      if(!valid()||!Array.isArray(r.orders)||!(r.seconds>0))return;
      const fmt=new Intl.DateTimeFormat(lang()==="pt"?"pt-BR":lang()==="es"?"es-MX":"en-US",{dateStyle:"medium",timeZone:"UTC"});
      for(const row of r.orders){
        const li=document.createElement("li"),heading=document.createElement("strong"),body=document.createElement("span");
        heading.textContent="#"+row.number+" · "+fmt.format(new Date(row.date+"T00:00:00Z"));
        body.textContent=[row.payment?status(row.payment):"",status(row.cancelled?"CANCELLED":row.fulfillment)].filter(Boolean).join(" · ");
        li.append(heading,body);list.append(li);
      }
      list.hidden=!r.orders.length;
      box.querySelector("[data-verify-note]").hidden=true;
      note.textContent=r.orders.length?"":tr("No orders for this Shopify account.","Esta cuenta de Shopify no tiene pedidos.");
      hide.hidden=false;verify.hidden=true;
      expire=setTimeout(clear,Math.min(300,r.seconds)*1000);
    }catch{/* A new session has no buyer proof until the shopper verifies. */}
  }

  const {composer,contactForm}=contactEditor({tr,lang,inbox,allowed,post,currentSignal:()=>controller.signal});
  let notifyOrderViews=()=>{};
  function conceal(){
    cleanOrders();generation++;gift?.clear();
  }
  function watch(){
    if(!allowed("orders"))return;
    notifyOrderViews=linkOrderViews(controller.signal,conceal);
    if(gift&&api.dialog.open)bagGift();
  }
  function close(){
    generation++;controller?.abort();cleanOrders();intake?.clear();gift?.clear();picks?.close();stopLesson?.();stopLesson=null;
  }
  function mount(){
    controller=new AbortController();stopLesson=book?.mount();intake?.mount();album?.mount();gift?.mount();picks?.redraw();
    watch();
    const box=content.querySelector(".order-list");
    if(box)openOrders(box,generation);
    const form=content.querySelector("#support-form");
    if(form)contactForm(form);
  }
  document.addEventListener("click",e=>{
    if(e.target.closest?.("[data-member-logout]")){notifyOrderViews();close()}
  },true);
  window.addEventListener("pagehide",close);
  window.addEventListener("pageshow",e=>{
    if(e.persisted){
      controller=new AbortController();
      const form=content.querySelector("#support-form");
      if(form)contactForm(form);
      stopLesson=book?.mount();intake?.mount();gift?.mount();watch();
      const verify=content.querySelector("[data-order-start]");
      if(verify)verify.disabled=false;
    }
  });
  if(gift)api.dialog.addEventListener("close",()=>{if(!api.dialog.open)gift.clearBag()});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){conceal();return}
    if(!controller||controller.signal.aborted||!gift)return;
    gift.mount();
    if(api.dialog.open)bagGift();
  });
  return {orderPanel,accountGift,bagGift,lesson,rewards,composer,mount,close,picks};
}

// Public pages use the existing mailbox and Shopify's verified order link.
// Do not serialize the preview service client, rewards or submission endpoints.
export function storeTools({api,content,clipLesson,contactEditor}){
  const {tr,lang}=api,inbox="mision13store@outlook.com",memory={};
  let controller,book,stopLesson;
  const {composer,contactForm}=contactEditor({tr,lang,inbox,allowed:()=>false,currentSignal:()=>controller.signal});
  function lesson(link,lead){
    book=clipLesson({tr,link,lead,content,inbox,memory});
    return book.html();
  }
  function mount(){
    controller=new AbortController();
    const form=content.querySelector("#support-form");
    if(form)contactForm(form);
    if(content.querySelector("#clip-entry"))stopLesson=book?.mount();
  }
  function close(){
    controller?.abort();stopLesson?.();stopLesson=null;
  }
  window.addEventListener("pagehide",close);
  window.addEventListener("pageshow",e=>{if(e.persisted)mount()});
  return {lesson,composer,mount,close};
}

export function contactEditor({tr,lang,inbox,allowed,post,currentSignal}){
  function composer(){
    const direct=allowed("contact");
    const options=[["order","Order help","Ayuda con un pedido"],["delivery","Delivery","Envío"],["returns","Returns","Devoluciones"],
      ["product","Product question","Pregunta de producto"],["site","Website feedback","Opinión sobre la tienda"],["other","Something else","Otro tema"]];
    return `<form id="support-form" method="post" class="service-form" autocomplete="off" aria-labelledby="support-heading" novalidate>
      <h2 id="support-heading">${tr("Write to us","Escríbenos")}</h2>
      <p>${direct?tr("Our support team will use your email to reply.","El equipo de soporte usará tu correo para responder."):
      tr("Copy your message here, then paste and send it in your email app.","Copia tu mensaje aquí, luego pégalo y envíalo desde tu correo.")}</p>
      <div class="service-pair">
        <label>${tr("Your email","Tu correo")}<input type="email" name="reply" maxlength="254" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required></label>
        <label>${tr("Topic","Asunto")}<select name="topic">${options.map(([key,en,es])=>`<option value="${key}">${tr(en,es)}</option>`).join("")}</select></label>
      </div>
      <label>${tr("Message","Mensaje")}<textarea name="body" rows="4" maxlength="2000" required aria-describedby="care-note"></textarea></label>
      <label hidden aria-hidden="true">Company<input tabindex="-1" name="company" autocomplete="off"></label>
      <p id="care-note">${tr("Under 13? Ask an adult to contact us. For an order, include its number. Leave out your address, payment details, passwords and login codes.","Si tienes menos de 13 años, pide a un adulto que nos escriba. Si es un pedido, incluye su número. No compartas tu dirección, datos de pago, contraseñas ni códigos de acceso.")} <a href="https://mision13.com/privacy/" target="_blank" rel="noopener noreferrer">${tr("Privacy","Privacidad")}</a></p>
      <div class="service-actions">
        <button type="submit" class="cta">${direct?tr("Send to support","Enviar a soporte"):tr("1. Copy message","1. Copiar mensaje")}</button>
        ${direct?`<button type="button" class="pages-quiet" data-contact-copy hidden>${tr("Copy message","Copiar mensaje")}</button>`:""}
        <a class="pages-quiet" data-contact-email ${direct?"":"hidden"} href="mailto:${inbox}?subject=${encodeURIComponent(tr("MISIÓN13 store help","Ayuda con la tienda MISIÓN13"))}">${direct?tr("Open email app","Abrir correo"):tr("2. Open email app","2. Abrir correo")} ↗</a>
      </div>
      <p role="status" tabindex="-1" data-contact-note></p>
      <label hidden data-manual>${tr("Copy the text below and send it to ","Copia el texto y envíalo a ")}${inbox}<textarea rows="4" readonly></textarea></label>
    </form>`;
  }
  function contactForm(form){
    const direct=allowed("contact"),note=form.querySelector("[data-contact-note]"),manual=form.querySelector("[data-manual]");
    const {reply,body,topic,company}=form.elements,send=form.querySelector("[type=submit]");
    // Keep the field's accessible name stable when an inline alert is added.
    reply.setAttribute("aria-label",tr("Your email","Tu correo"));
    body.setAttribute("aria-label",tr("Message","Mensaje"));
    const email=form.querySelector("[data-contact-email]"),backup=form.querySelector("[data-contact-copy]");
    const originalSubject=email.href,here=currentSignal();
    let ticket=null,busy=false;
    // Contact doesn't use the shopper's member or checkout identity.
    const contactPost=async(path,data)=>{
      const c=new AbortController(),stop=()=>c.abort(),timeout=setTimeout(stop,15000);
      if(here.aborted)stop();else here.addEventListener("abort",stop,{once:true});
      try{return await post(path,data,c.signal,"omit")}
      finally{clearTimeout(timeout);here.removeEventListener("abort",stop)}
    };
    const prepare=()=>ticket||=contactPost("support/form",{}).then(r=>r.ticket).catch(()=>null);
    if(direct)form.addEventListener("focusin",()=>{if(!busy)prepare()},{signal:here});
    function resetNote(){
      form.querySelector("#contact-error")?.remove();
      note.textContent="";manual.hidden=true;manual.querySelector("textarea").value="";
      email.hidden=!direct;email.href=originalSubject;
      if(backup)backup.hidden=true;
      for(const f of [body,reply]){f.removeAttribute("aria-invalid");f.removeAttribute("aria-errormessage")}
    }
    form.addEventListener("input",resetNote,{signal:here});
    function warn(field,message){
      const error=document.createElement("span");
      error.id="contact-error";error.setAttribute("role","alert");error.textContent=message;field.after(error);
      field.setAttribute("aria-invalid","true");field.setAttribute("aria-errormessage",error.id);
      field.focus({preventScroll:true});field.parentElement.scrollIntoView({block:"center",behavior:"instant"});
    }
    async function sendOrCopy(e){
      e.preventDefault();if(busy||company.value||here.aborted)return;resetNote();
      const addr=reply.value.trim(),msg=body.value.trim();
      if(!reply.validity.valid||!addr||!/@[^@]+\.[^@]+$/.test(addr)||addr.includes("..")||addr.includes(".@")||addr.startsWith("."))
        return warn(reply,tr("Enter a valid reply email.","Escribe un correo válido para recibir la respuesta."));
      if(!msg||msg.length>2000)return warn(body,tr("Enter a message of up to 2,000 characters.","Escribe un mensaje de hasta 2,000 caracteres."));
      const selected=topic.selectedOptions[0].textContent;
      const draft=[selected,tr("Reply to ","Responder a ")+addr,"",msg].join("\n");
      if(!direct||e.currentTarget===backup){
        const subject=tr("MISIÓN13 support","Ayuda de MISIÓN13")+" · "+selected;
        email.href="mailto:"+inbox+"?subject="+encodeURIComponent(subject);
        email.hidden=false;
        if(backup)backup.hidden=false;
        try{
          await navigator.clipboard.writeText(draft);
          if(here.aborted||reply.value.trim()!==addr||body.value.trim()!==msg||selected!==topic.selectedOptions[0].textContent||email.hidden)return;
          note.textContent=direct?tr("Copied. You can paste this in your email app.","Mensaje copiado. Puedes pegarlo en tu correo."):
            tr("Copied. Paste the message in your email app and press Send.","Mensaje copiado. Pégalo en tu correo y pulsa Enviar.");
          email.focus({preventScroll:true});email.scrollIntoView({block:"nearest"});
        }catch{
          if(here.aborted||reply.value.trim()!==addr||body.value.trim()!==msg||selected!==topic.selectedOptions[0].textContent||email.hidden)return;
          manual.hidden=false;const field=manual.querySelector("textarea");field.value=draft;field.focus();field.select();
        }
        return;
      }
      busy=true;send.disabled=true;form.setAttribute("aria-busy","true");
      note.textContent=tr("Sending…","Enviando…");
      for(const f of [reply,body,topic])f.disabled=true;
      try{
        const one=await prepare();ticket=null;if(!one)throw Error("unavailable");
        const res=await contactPost("support/send",{ticket:one,reply:addr,topic:topic.value,body:msg,lang:lang(),company:""});
        if(res.accepted!==true)throw Error("unavailable");
        if(here.aborted)return;
        form.reset();note.textContent=tr("Your message was accepted for delivery to support.","Se aceptó tu mensaje para enviarlo a soporte.");
      }catch(err){
        if(here.aborted)return;
        backup.hidden=false;
        note.textContent=err.message==="renew"?tr("Your form expired. Wait a moment, then try again.","El formulario caducó. Espera un momento e inténtalo de nuevo."):
          err.message==="retry"?tr("Please wait or use your email app.","Espera un momento o usa tu correo."):
          tr("We couldn’t confirm delivery. Your message is still here. You can send it by email.","No pudimos confirmar el envío. Tu mensaje sigue aquí. Puedes enviarlo por correo.");
        if(err.message==="renew")prepare();
      }finally{
        for(const f of [reply,body,topic,send])f.disabled=false;
        busy=false;form.removeAttribute("aria-busy");
      }
    }
    form.addEventListener("submit",sendOrCopy,{signal:here});
    backup?.addEventListener("click",sendOrCopy,{signal:here});
    here.addEventListener("abort",()=>{
      ticket=null;form.reset();resetNote();form.removeAttribute("aria-busy");
      for(const f of [reply,body,topic,send])f.disabled=false;
    },{once:true});
  }
  return {composer,contactForm};
}
