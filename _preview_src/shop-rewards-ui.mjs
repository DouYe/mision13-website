// The illustrations are fronts only. No scan target, sample serial, reverse,
// claim URL, or user-provided content belongs in this gallery.
export function cardGallery({tr,link,lead,content,rewardPanel,flags}){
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
      tr("We plan to give you a figure if we publish your eligible clip. We’ll confirm the terms before using it. This program hasn’t started yet.","Planeamos regalarte una figura si publicamos tu clip y cumple los requisitos. Confirmaremos las condiciones antes de usarlo. El programa aún no comienza.");
    const rows=[
      [tr("Six collectible cards","Seis tarjetas coleccionables"),plans],
      [tr("A clip we feature","Un clip que publiquemos"),clips+" "+link("fan-clips")],
      [tr("A code from our team","Un código de nuestro equipo"),tr("Follow the instructions in your original support conversation. Keep your code private. Please don’t send it by email.","Sigue las instrucciones de tu conversación original con soporte. Mantén tu código en privado. No lo envíes por correo.")],
      [tr("Finish the game","Completa el juego"),tr("Game rewards are planned. A score or screenshot can’t be exchanged for a figure.","Las recompensas del juego están en preparación. Por ahora no se canjean puntos ni capturas por figuras.")+" "+link("game")],
      [tr("Who pays for shipping?","¿Quién paga el envío?"),tr("Keep the terms that came with your card or offer. We’ll confirm any delivery cost before you accept a gift or combine it with an order.","Conserva las condiciones de tu tarjeta u oferta. Confirmaremos cualquier costo de envío antes de que aceptes un regalo o lo combines con un pedido.")]
    ];
    return lead(heading,on?tr("Check your eligibility in your verified account.","Consulta si cumples los requisitos en tu cuenta verificada."):
      tr("Redemption is closed. Keep your cards and explore all six designs.","Los canjes están cerrados. Guarda tus tarjetas y conoce los seis diseños."))+
      `<section class="card-album" aria-label="${tr("Card collection","Colección de tarjetas")}">
        <figure class="album-print"><img class="album-face" width="800" height="480" src="${cards[0][0]}" alt="${cards[0][2]}" decoding="async">
          <figcaption aria-live="polite" aria-atomic="true"><span>01 / 06</span><strong>${cards[0][1]}</strong></figcaption></figure>
        <div class="album-side"><h2>${tr("Choose a design","Elige un diseño")}</h2>
          <div class="album-choices" role="group" aria-label="${tr("Choose a design","Elige un diseño")}">
            ${cards.map(([src,name],i)=>`<button type="button" aria-pressed="${i===0}" data-face="${i}" aria-label="0${i+1} · ${name}">
              <img src="${src}" width="800" height="480" alt="" decoding="async"><span>${name}</span></button>`).join("")}
          </div>
        </div></section>`+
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
  return {html,mount};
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
      tr("Use the private code issued for this account. The delivery terms in your confirmed offer apply.","Usa el código privado emitido para esta cuenta. Aplican las condiciones de envío de tu oferta confirmada.");
    return `<form method="post" class="service-form gift-claim" data-reward="${pool}" aria-labelledby="gift-${pool}-title" autocomplete="off">
      <h2 id="gift-${pool}-title">${cards?tr("Your card set","Tus tarjetas"):tr("Your gift code","Tu código de regalo")}</h2>
      <p id="gift-${pool}-terms">${instruction}</p>
      <div class="gift-grid">${Array.from({length:n},(_,i)=>`<label>${cards?tr("Card ","Tarjeta ")+(i+1):tr("Private code","Código privado")}
        <input type="password" minlength="${cards?8:43}" maxlength="${cards?9:43}" spellcheck="false" autocapitalize="off" autocomplete="off" required></label>`).join("")}</div>
      <label class="check-row"><input type="checkbox" aria-describedby="gift-${pool}-terms" required><span>${tr("I accept the terms above. A successful reservation uses these codes once. This does not place an order.","Acepto las condiciones anteriores. Si la reserva se confirma, los códigos se usan una vez. Esto no genera un pedido.")}</span></label>
      <button type="submit" class="cta">${cards?tr("Reserve with six cards","Reservar con seis tarjetas"):tr("Reserve with a gift code","Reservar con un código de regalo")}</button>
      <p role="status" tabindex="-1"></p></form>`;
  }
  function render(link){
    return `<section class="gift-panel"><h2>${tr("Private reservations","Reservas privadas")}</h2>
      <p>${tr("For eligible adults. First verify your Shopify account.","Para adultos que cumplan los requisitos. Primero verifica tu cuenta de Shopify.")} ${link("account",undefined,"pages-more")}</p>
      <p role="status" data-reward-status></p><div hidden data-reward-zone>
        <ul aria-label="${tr("Recent reservations","Reservas recientes")}"></ul>
        ${flags.cards?controls("cards"):""}${flags.credit?controls("credit"):""}
      </div></section>`;
  }
  let expire;
  function clear(){
    clearTimeout(expire);
    const area=content.querySelector("[data-reward-zone]");
    if(!area)return;
    area.hidden=true;area.querySelector("ul").replaceChildren();
    for(const form of area.querySelectorAll("form")){
      form.reset();form.onsubmit=null;form.querySelector('[role="status"]').textContent="";
      for(const f of form.elements)f.disabled=false;
    }
    content.querySelector("[data-reward-status]").textContent="";
  }
  async function mount(){
    const area=content.querySelector("[data-reward-zone]");
    if(!area||!core.isMember())return;
    const signal=currentSignal(),note=content.querySelector("[data-reward-status]"),list=area.querySelector("ul");
    const valid=()=>!signal.aborted&&area.isConnected&&core.isMember()&&!document.hidden;
    const blocked=()=>{clear();note.textContent=tr("Verify again in Account or contact support.","Vuelve a verificar en Cuenta o contacta a soporte.")};
    function recent(row){
      const item=document.createElement("li");
      item.textContent=(row.pool==="cards"?tr("Cards","Tarjetas"):tr("Gift","Regalo"))+" · "+state(row.state);
      return item;
    }
    try{
      const r=await post("rewards/status");
      if(!valid())return;
      if(r.version!==version||!Array.isArray(r.history)||!(r.seconds>0))return blocked();
      list.replaceChildren(...r.history.map(recent));
      area.hidden=false;expire=setTimeout(blocked,Math.min(300,r.seconds)*1000);
    }catch{if(valid())blocked();return}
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
          const history=await post("rewards/status").catch(()=>null);
          if(valid()&&!area.hidden&&Array.isArray(history?.history))list.replaceChildren(...history.history.map(recent));
        }catch(err){
          if(!valid()||area.hidden)return;
          if(err.message==="verify")return blocked();
          msg.textContent=err.message==="retry"?tr("Try again later.","Vuelve a intentarlo más tarde."):
            tr("We couldn’t confirm the reservation. Check your history or contact support without sharing any codes.","No pudimos confirmar la reserva. Consulta el historial o contacta a soporte sin compartir códigos.");
        }finally{
          busy=false;for(const f of form.elements)f.disabled=false;
          if(valid()&&!area.hidden)msg.focus();
        }
      };
    }
  }
  return {render,clear,mount};
}
