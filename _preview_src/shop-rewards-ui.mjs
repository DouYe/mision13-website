// The illustrations are fronts only. No scan target, sample serial, reverse,
// claim URL, or user-provided content belongs in this gallery.
export function cardGallery({tr,link,lead,content,rewardPanel,flags,interactiveAlbum=false}){
  const cards=[
    ["/assets/collection-01.webp",tr("Red","Rojo"),tr("Red leaps through a streak of paint.","Rojo salta entre trazos de pintura.")],
    ["/assets/collection-02.webp",tr("Blue","Azul"),tr("Blue lands in a bolt of lightning.","Azul aterriza en medio de un rayo.")],
    ["/assets/collection-03.webp",tr("Green","Verde"),tr("Green dives through a glowing target.","Verde atraviesa una mira luminosa.")],
    ["/assets/collection-04.webp","Filo Oscuro",tr("Two red blades cross in front of an eclipse.","Dos espadas rojas se cruzan frente a un eclipse.")],
    ["/assets/collection-05.webp","Aracno",tr("Aracno reaches through a purple web.","Aracno atraviesa una telaraña morada.")],
    ["/assets/collection-06.webp","Unidad 9",tr("A winged violet figure holds a crescent blade.","Una figura violeta con alas sostiene una guadaña.")]
  ];
  const heading=tr("Free figures","Figuras gratis");
  function html(){
    const on=!!rewardPanel;
    const plans=flags.cards?tr("Read the card requirements here before entering your private codes.","Revisa los requisitos antes de escribir tus códigos privados."):
      tr("The plan is one figure for six eligible cards. Keep your originals. The QR identifies the design only. Don’t share your code or a photo of the back.","El plan es una figura por seis tarjetas válidas. Guarda los originales. El QR solo identifica el diseño. No compartas tu código ni fotos del reverso.");
    const clips=flags.credit?tr("If our team has confirmed publication and sent you a private gift code, follow the delivery terms in that message.","Si confirmamos la publicación y te enviamos un código de regalo privado, consulta las condiciones de envío en ese mensaje."):
      tr("If we offer a free figure for featuring your clip, we’ll agree on the figure and shipping with you in writing before we use it.","Si te ofrecemos una figura gratis por publicar tu clip, acordaremos contigo la figura y el envío por escrito antes de usarlo.");
    const rows=[
      [tr("Six collectible cards","Seis tarjetas coleccionables"),plans],
      [tr("A clip we feature","Un clip que publiquemos"),clips+" "+link("fan-clips")],
      [tr("A code from our team","Un código de nuestro equipo"),tr("Follow the instructions in your original support conversation. Keep your code private. Please don’t send it by email.","Sigue las instrucciones de tu conversación original con soporte. Mantén tu código en privado. No lo envíes por correo.")],
      [tr("Finish the game","Completa el juego"),tr("Game rewards are planned. A score or screenshot can’t be exchanged for a figure.","Las recompensas del juego están en preparación. Por ahora no se canjean puntos ni capturas por figuras.")+" "+link("game")],
      [tr("Who pays for shipping?","¿Quién paga el envío?"),tr("Keep the terms that came with your card or offer. We’ll confirm any delivery cost before you accept a gift or combine it with an order.","Conserva las condiciones de tu tarjeta u oferta. Confirmaremos cualquier costo de envío antes de que aceptes un regalo o lo combines con un pedido.")]
    ];
    // Both the album and team instructions are inside their own entry panels.
    if(interactiveAlbum){rows.splice(2,1);rows.shift()}
    return (interactiveAlbum?"":lead(heading,on?tr("Check your eligibility in your verified account.","Consulta si cumples los requisitos en tu cuenta verificada."):
      tr("Redemption is closed. Keep your cards and explore all six designs.","Los canjes están cerrados. Guarda tus tarjetas y conoce los seis diseños."))+
      `<section class="card-album" aria-label="${tr("Card collection","Colección de tarjetas")}">
        <figure class="album-print"><img class="album-face" width="800" height="480" src="${cards[0][0]}" alt="${cards[0][2]}" decoding="async">
          <figcaption aria-live="polite" aria-atomic="true"><span>01 / 06</span><strong>${cards[0][1]}</strong></figcaption></figure>
        <div class="album-side"><h2>${tr("Choose a design","Elige un diseño")}</h2>
          <div class="album-choices" role="group" aria-label="${tr("Choose a design","Elige un diseño")}">
            ${cards.map(([src,name],i)=>`<button type="button" aria-pressed="${i===0}" data-face="${i}" aria-label="0${i+1} · ${name}">
              <img src="${src}" width="800" height="480" alt="" decoding="async"><span>${name}</span></button>`).join("")}
          </div>
        </div></section>`)+
      (rewardPanel?rewardPanel.render(link):"")+
      `<div class="pages-faq card-rules">${rows.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`+
      link("feedback",tr("Get help","Recibir ayuda")+' →',"pages-more");
  }
  function mount(){
    const area=content.querySelector(".card-album");
    if(!area)return;
    const choices=[...area.querySelectorAll("[data-face]")],main=area.querySelector("figure"),img=main.querySelector("img");
    let active=0,start;
    const select=(n,focus=false)=>{
      active=(n+cards.length)%cards.length;
      const [src,name,alt]=cards[active];
      img.alt=alt;img.src=src;
      main.querySelector("span").textContent="0"+(active+1)+" / 06";
      main.querySelector("strong").textContent=name;
      choices.forEach((el,i)=>el.setAttribute("aria-pressed",String(i===active)));
      if(focus)choices[active].focus({preventScroll:true});
    };
    for(const [i,button] of choices.entries()){
      button.onclick=()=>select(i);
      button.onkeydown=e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        const next=({ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-3,ArrowDown:i+3,Home:0,End:5})[e.key];
        if(Number.isInteger(next)){e.preventDefault();select(next,true)}
      };
    }
    main.onpointerdown=e=>{start=e.isPrimary&&e.pointerType!=="mouse"?[e.clientX,e.clientY]:null};
    main.onpointercancel=()=>{start=null};
    main.onpointerup=e=>{
      if(!start||!e.isPrimary)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>1.6*Math.abs(dy))select(active+(dx<0?1:-1));
    };
  }
  return {html,mount,designs:cards};
}

// Serialized only when a program is provisioned. Never put a secret, a buyer
// reference or any part of the receipt in the URL, storage, analytics or logs.
export function redemption({tr,lang,content,core,flags,post,currentSignal}){
  const version="figures-20261228-1";
  const state=s=>({
    reserved:tr("Reserved. Delivery still needs confirmation.","Reservada. Falta confirmar el envío."),
    review:tr("Under review. Contact support for help.","En revisión. Contacta a soporte para recibir ayuda."),
    fulfilled:tr("Fulfilled","Preparada")
  })[s]||tr("Contact support","Contacta a soporte");
  function controls(pool){
    const cards=pool==="cards",n=cards?6:1;
    const instruction=cards?(flags.designs?
      tr("Use one original code from each of the six designs delivered to this account. Shipping is included.","Usa un código original de cada uno de los seis diseños entregados a esta cuenta. El envío está incluido."):
      tr("Use six different original codes delivered to this account. Designs may repeat. Shipping is included.","Usa seis códigos originales distintos entregados a esta cuenta. Se permiten diseños repetidos. El envío está incluido.")):
      tr("Use the private code our team sent to this account. Your confirmed offer sets the shipping terms. Never email your code.","Usa el código privado que nuestro equipo envió a esta cuenta. Se aplican las condiciones de envío de tu oferta. Nunca lo envíes por correo.");
    return `<form method="post" class="service-form gift-claim" data-reward="${pool}" aria-labelledby="gift-${pool}-title" autocomplete="off">
      <h2 id="gift-${pool}-title">${cards?tr("Your card set","Tus tarjetas"):tr("Your gift code","Tu código de regalo")}</h2>
      <p id="gift-${pool}-terms">${instruction}</p>
      <div class="gift-grid">${Array.from({length:n},(_,i)=>`<label>${cards?tr("Card ","Tarjeta ")+(i+1):tr("Private code","Código privado")}
        <input type="password" minlength="${cards?8:43}" maxlength="${cards?9:43}" spellcheck="false" autocapitalize="off" autocomplete="off" required></label>`).join("")}</div>
      <label class="check-row"><input type="checkbox" aria-describedby="gift-${pool}-terms" required><span>${tr("I accept the terms above. A successful reservation uses these codes once. This does not place an order.","Acepto las condiciones anteriores. Si la reserva se confirma, los códigos se usan una vez. Esto no genera un pedido.")}</span></label>
      <button type="submit" class="cta">${cards?tr("Reserve with six cards","Reservar con seis tarjetas"):tr("Reserve with a gift code","Reservar con un código de regalo")}</button>
      <p role="status" tabindex="-1"></p></form>`;
  }
  function render(link,account=false){
    const intro=tr("For eligible adults. Verify your Shopify account to see your reservations.","Para adultos que cumplan los requisitos. Verifica tu cuenta de Shopify para ver tus reservas.");
    return `<section class="gift-panel"><h2>${account&&flags.credit?tr("Team codes & gifts","Códigos del equipo y regalos"):tr("Private reservations","Reservas privadas")}</h2>
      <p>${intro} ${account?link("free-figures",tr("Card guide","Guía de tarjetas"),"pages-more"):link("account",undefined,"pages-more")}</p>
      <p role="status" data-reward-status></p><div hidden data-reward-zone>
        <div class="reserved-gifts" data-gift-cards aria-live="polite"></div>
        <ul aria-label="${tr("Recent reservations","Reservas recientes")}"></ul>
        ${flags.cards&&!account?controls("cards"):""}${flags.credit?controls("credit"):""}
      </div></section>`;
  }
  // Rebuild from the current authenticated view. Never persist a free line
  // in the storefront bag, put a claim on a cart URL or change a paid total.
  function lifetime(r,start){
    if(r?.version!==version||!Number.isSafeInteger(r.seconds)||r.seconds<=0||
      !Array.isArray(r.history)||r.history.length>6||
      !["cards","credit"].every(k=>Number.isSafeInteger(r.reserved?.[k])&&r.reserved[k]>=0&&(!r.reserved[k]||flags[k]===true)))return 0;
    return Math.max(0,start+Math.min(r.seconds,300)*1000-Date.now());
  }
  function present(target,r,bag=false){
    target.replaceChildren();
    for(const kind of ["credit","cards"]){
      const count=r.reserved[kind];
      if(!count)continue;
      const card=document.createElement("article"),title=document.createElement("strong"),note=document.createElement("p");
      card.className="reserved-gift";
      title.textContent=(count===1?tr("Free figure","Figura gratis"):count+" "+tr("free figures","figuras gratis"))+
        " · "+(count===1?tr("Reserved","Reservada"):tr("Reserved","Reservadas"));
      note.textContent=kind==="cards"?tr("Six-card reward. Shipping included. Confirm delivery with the team.",
        "Premio de seis tarjetas. Envío incluido. Confirma la entrega con el equipo."):
        tr("Team gift. Your offer sets the shipping terms. Confirm any cost or combined delivery with us before ordering.",
           "Regalo del equipo. Se aplican las condiciones de tu oferta. Confirma con nosotros los gastos o el envío combinado antes de comprar.");
      card.append(title,note);
      target.append(card);
    }
    if(bag&&target.childElementCount){
      const note=document.createElement("p");
      note.textContent=tr("We arrange gifts separately. Checkout covers the items you buy.",
        "Coordinamos los regalos por separado. El total solo incluye tu compra.");
      target.append(note);
    }
    target.hidden=!target.childElementCount;
  }
  let expire,epoch=0,bagRevision=0,bagExpire,bagBox,pending,emptyNote;
  function clearBag(){
    bagRevision++;clearTimeout(bagExpire);
    pending?.abort();pending=null;bagBox?.remove();bagBox=null;
    if(emptyNote){emptyNote.hidden=false;emptyNote=null}
  }
  function showBag(title,dialog){
    clearBag();
    if(!title||!core.isMember()||document.hidden)return;
    const rev=bagRevision,signal=currentSignal();
    const active=()=>rev===bagRevision&&signal&&!signal.aborted&&title.isConnected&&dialog.open&&!document.hidden&&core.isMember();
    queueMicrotask(async()=>{
      if(!active())return;
      const start=Date.now();
      pending=new AbortController();
      try{
        const r=await post("rewards/status",{},pending.signal);
        if(!active())return;
        const time=lifetime(r,start);
        if(!time||(!r.reserved.cards&&!r.reserved.credit))return;
        const box=document.createElement("div");
        box.className="reserved-gifts";box.setAttribute("role","status");
        present(box,r,true);
        emptyNote=Array.from(title.parentElement.children).find(el=>el.tagName==="P"&&!el.hidden&&
          el.textContent===tr("Your bag is empty.","Tu bolsa está vacía."));
        if(emptyNote)emptyNote.hidden=true;
        bagBox=box;title.after(box);
        bagExpire=setTimeout(clearBag,time);
      }catch{/* A missing or expired proof never prevents normal checkout. */}
      finally{if(rev===bagRevision)pending=null}
    });
  }
  function clear(){
    epoch++;clearTimeout(expire);clearBag();
    const area=content.querySelector("[data-reward-zone]");
    if(!area)return;
    area.hidden=true;area.querySelector("ul").replaceChildren();area.querySelector("[data-gift-cards]").replaceChildren();
    for(const form of area.querySelectorAll("form")){
      form.reset();form.onsubmit=null;form.querySelector('[role="status"]').textContent="";
      for(const f of form.elements)f.disabled=false;
    }
    content.querySelector("[data-reward-status]").textContent="";
  }
  async function mount(){
    const area=content.querySelector("[data-reward-zone]");
    if(!area||!core.isMember()||document.hidden)return;
    clear();
    const rev=epoch,signal=currentSignal(),note=content.querySelector("[data-reward-status]"),list=area.querySelector("ul");
    const valid=()=>rev===epoch&&!signal.aborted&&area.isConnected&&core.isMember()&&!document.hidden;
    const blocked=()=>{clear();note.textContent=tr("Verify with Shopify in Account or contact support.","Verifica tu identidad con Shopify en Cuenta o contacta a soporte.")};
    function recent(row){
      const item=document.createElement("li");
      item.textContent=(row.pool==="cards"?tr("Cards","Tarjetas"):tr("Gift","Regalo"))+" · "+state(row.state);
      return item;
    }
    async function refresh(){
      const start=Date.now();
      const r=await post("rewards/status");
      if(!valid())return false;
      const time=lifetime(r,start);
      if(!time){blocked();return false}
      present(area.querySelector("[data-gift-cards]"),r);
      list.replaceChildren(...r.history.map(recent));list.hidden=!r.history.length;
      area.hidden=false;clearTimeout(expire);expire=setTimeout(blocked,time);
      return true;
    }
    try{if(!await refresh())return}catch{if(valid())blocked();return}
    for(const form of area.querySelectorAll("form")){
      let busy=false;
      form.onsubmit=async e=>{
        e.preventDefault();
        if(busy||!valid()||area.hidden||!form.reportValidity())return;
        const pool=form.dataset.reward,fields=[...form.querySelectorAll("input[type=password]")];
        const msg=form.querySelector("p[role=status]"),codes=fields.map(n=>n.value.trim());
        const cards=pool==="cards";
        if(codes.some(v=>!(cards?/^[a-zA-Z0-9]{4}-?[a-zA-Z0-9]{4}$/:/^[a-zA-Z0-9_-]{43}$/).test(v))||
          (cards&&new Set(codes.map(v=>v.replace("-","").toUpperCase())).size!==6)){
          msg.textContent=tr("Check the format and remove any duplicate codes.","Revisa el formato y elimina códigos repetidos.");msg.focus();return;
        }
        busy=true;
        const body={pool,codes,lang:lang(),accept:form.querySelector("input[type=checkbox]").checked,version};
        form.reset();for(const f of form.elements)f.disabled=true;
        msg.textContent=tr("Checking availability…","Consultando disponibilidad…");
        try{
          const r=await post("rewards/reserve",body,signal);
          if(!valid()||area.hidden)return;
          msg.textContent=state(r.state);
          try{await refresh()}catch{
            if(valid())blocked();
          }
        }catch(err){
          if(!valid()||area.hidden)return;
          if(err.message==="verify")return blocked();
          msg.textContent=err.message==="retry"?tr("Try again later.","Vuelve a intentarlo más tarde."):
            tr("We couldn’t confirm the reservation. Check your history or contact support without sharing any codes.","No pudimos confirmar la reserva. Consulta el historial o contacta a soporte sin compartir códigos.");
        }finally{
          busy=false;
          if(valid()&&!area.hidden){
            for(const f of form.elements)f.disabled=false;
            msg.focus();
          }
        }
      };
    }
  }
  return {render,clear,mount,showBag,clearBag};
}
