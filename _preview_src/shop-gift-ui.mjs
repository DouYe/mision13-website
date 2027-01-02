import {prizeKeys,previewFixedSlot,wheelDeck,wheelStyle} from "./shop-wheel.mjs";

// Only the isolated preview host mounts this panel. Signing in reads progress.
// Only an explicit server-authorized spin / card claim can earn a new figure.
function singleGiftPanel({api,core,content,escape},makeDeck,keys,fixedSlot){
  const {tr:t,setup,panel,dialog,money,currency}=api;
  const title=()=>t("Free Gift","Regalo gratis","Presente grátis");
  const label=key=>({
    spin:t("Prize wheel","Ruleta de premios","Roleta de prêmios"),
    album:t("Six collectible cards","Seis tarjetas coleccionables","Seis cartões colecionáveis"),
    gift:t("Gift code from our team","Código de regalo de nuestro equipo","Código de presente da nossa equipe")
  })[key];
  const product=()=>t("Dummy 13 3.0 · Assembled","Dummy 13 3.0 · Armada","Dummy 13 3.0 · Montada");
  let wheel,locale,preference={};
  const dex=()=>{if(!wheel||locale!==api.lang()){wheel=makeDeck(t,keys);locale=api.lang()}return wheel};
  const atQA=()=>new URL(location.href).searchParams.get("qa")==="1"||setup.owner===true;
  const won=()=>t("You won a figure!","¡Ganaste una figura!","Você ganhou uma figura!");
  const arrived=()=>t("In your cart","En tu carrito","No seu carrinho");
  const demoLabel=()=>t("Demo · No prize added","Demo · Sin añadir premio","Demo · Sem adicionar prêmio");
  const noLuck=()=>t("No prize this time","Esta vez no hubo premio","Não foi desta vez");
  const saved=()=>t("Saved to your account","Guardado en tu cuenta","Salvo na sua conta");
  const build=()=>t("Figure kit · Assembly required","Kit de figura · Requiere armado","Kit de figura · Requer montagem");
  const same=()=>t("Your spin is saved. You can still collect the six cards below.","Tu giro quedó guardado. Aún puedes coleccionar las seis tarjetas de abajo.","Seu giro foi salvo. Você ainda pode colecionar os seis cartões abaixo.");
  const spinning=()=>t("Spinning…","Girando…","Girando…");
  const instruction=()=>t("One assembled Base 13 without a stand. Shipping is separate.",
    "Una Base 13 armada, sin soporte. El envío se cobra aparte.",
    "Uma Base 13 montada, sem suporte. O frete é cobrado à parte.");
  const selectText=()=>t("Choose a color","Elige un color","Escolha uma cor");
  const goBag=()=>t("View cart","Ver carrito","Ver carrinho");
  const add=()=>t("Add to cart","Agregar al carrito","Adicionar ao carrinho");
  const retry=()=>t("Try again","Volver a intentar","Tentar de novo");
  const shipping=()=>t("Estimated US shipping for one gift is $6.50. Shipping is calculated once per order.",
    "Envío estimado a EE. UU. por un solo regalo · US$6.50. El envío se calcula una sola vez por pedido.",
    "Frete estimado para os EUA por um presente · US$6,50. O frete é calculado uma vez por pedido.");
  const pending=()=>t("Gift checkout is not connected to Shopify yet. Your figure stays saved.",
    "El pago de regalos aún no está conectado a Shopify. Tu figura queda guardada.",
    "O pagamento do presente ainda não está conectado à Shopify. Sua figura fica salva.");
  const waiting=()=>t("Checking your gift…","Consultando tu regalo…","Conferindo seu presente…");
  const unsupported=()=>t("Check the color and quantity in your bag. Nothing has been removed.",
    "Revisa el color y la cantidad en tu bolsa. No se quitó ningún artículo.",
    "Confira a cor e a quantidade na sacola. Nenhum item foi removido.");
  const unknown=()=>t("Pending","Pendiente","A confirmar");
  const labels={red:["Red","Rojo","Vermelho"],blue:["Blue","Azul","Azul"],black:["Black","Negro","Preto"],
    white:["White","Blanco","Branco"],yellow:["Yellow","Amarillo","Amarelo"],green:["Green","Verde","Verde"]};
  const options=setup.catalog.find(p=>p.id==="new-squad-base")?.choices?.filter(c=>Object.hasOwn(labels,c.code)&&c.limit>0)||[];
  const byColor=color=>options.find(c=>c.code===color);
  const name=color=>labels[color]?t(...labels[color]):"Base 13";
  const box=()=>content.querySelector("[data-free-gift]");
  const current=()=>!!core.isMember();
  const renderImg=color=>'<img class="sg-picture" width="360" height="360" alt="'+escape(product()+" · "+name(color))+'" src="'+escape(byColor(color)?.photo||"/assets/squad-red.jpg")+'">';
  let state,selected="",last="",busy=false,version=0,controller,feedback="",reviewText="",checkedBill="";
  let modal,originFocus,designs=[],activeFace=1,codeExpanded=false,albumExpanded=false,oddsExpanded=false;
  let debugSlot=null,demoIndex=0,rolling=false,feedbackFor="",queuedWin=false;
  const known=["spin","album","gift"];
  const included=()=>current()?known.filter(key=>state?.[key]?.enabled):[];
  const attached=()=>included().length;
  const needsCheck=()=>current()&&!state;
  const available=(key="gift")=>options.filter(o=>!state||(key==="gift"?state.available:state[key+"Colors"])?.includes(o.code));
  const action=(value,text,cls="cta")=>'<button type="button" class="'+cls+'" data-sg="'+value+'"'+(busy?' disabled':'')+'>'+text+'</button>';
  const manage=(key="gift")=>action("later-"+key,t("Save for later","Guardar para después","Guardar para depois"),"sg-later");
  const errorIn=where=>'<span class="sg-note" role="status" data-feedback="'+where+'" aria-live="polite">'+(feedbackFor===where?escape(feedback):"")+'</span>';
  const login=(spin=false)=>'<button class="cta" type="button" data-member-mode="login">'+
    (spin?t("Sign in to spin","Inicia sesión para girar","Entre para girar"):t("Sign in to claim","Inicia sesión para canjear","Entre para resgatar"))+'</button>';
  const contentId="single-gift-message";
  const check='<svg class="sg-ok" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="currentColor"/><path d="m7 12 3.2 3.1L17 8.6" stroke="#10151a" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"/></svg>';
  const icon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13m0-13C3 8 5-2 10 4l2 4c2-9 11 0 0 0Z"/></svg>';
  const closeIcon='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>';
  const art=color=>'<div class="sg-art">'+renderImg(color)+'</div>';
  function colors(color,key="gift"){
    return '<fieldset class="sg-colors"><legend>'+selectText()+' <span data-sg-picked>'+name(color)+'</span></legend>'+
      available(key).map(o=>'<button type="button" data-'+(key==="gift"?"sg":key)+'-color="'+o.code+'" aria-label="'+escape(name(o.code))+'" title="'+escape(name(o.code))+'" aria-pressed="'+(o.code===color)+'"'+(busy?' disabled':'')+
         '><i class="sg-dot sg-'+o.code+'" aria-hidden="true"></i></button>').join("")+'</fieldset>';
  }
  function picked(key){
    const r=state?.[key];
    const choices=available(key);
    if(!r?.enabled&&choices.some(c=>c.code===preference[key]))return preference[key];
    return (r?.available&&choices.some(o=>o.code===r.color)?r.color:null)||choices[0]?.code||"red";
  }
  function spinSection(){
    const deck=dex(),grant=state?.spin,demo=debugSlot!==null;
    const result=demo?debugSlot:grant?.slot,p=deck.winner(result);
    const has=Number.isInteger(result),featured=deck.winner(fixedSlot);
    const odds=t("95% no prize · 1% for each of 5 kits","95% sin premio · 1% por cada uno de los 5 kits","95% sem prêmio · 1% para cada um dos 5 kits");
    const note=t("One free spin per account. No purchase needed. Shipping is separate.",
      "Un giro gratis por cuenta. No necesitas comprar. El envío se cobra aparte.",
      "Um giro grátis por conta. Não é preciso comprar. Frete à parte.");
    let headline=label("spin"),message=note,controls="";
    if(rolling){headline=spinning();controls=action("wait",spinning())}
    else if(has){
      headline=p?(demo?t("Winning spin","Giro ganador","Giro premiado"):won()):noLuck();
      message=demo?demoLabel():!p?same():grant.enabled?arrived():saved();
      if(p){
        controls='<div class="sg-kicker"><b>'+p.name+' · '+p.color+'</b><strong>'+money(0)+'</strong></div><small>'+build()+'</small>';
        if(!demo){
          if(grant.enabled)controls+=action("bag",goBag())+manage("spin");
          else if(grant.available)controls+=action("add-spin",add());
          else controls+=action("reload",retry());
        }
      }
      if(demo)controls+=action("debug-done",t("Back to my spin","Volver a mi giro","Voltar ao meu giro"),"sw-restore");
    }else if(!current()){
      controls=login(true)+'<button type="button" class="sg-later" data-member-mode="register">'+t("Create account","Crear cuenta","Criar conta")+'</button>';
    }else if(!state)controls=busy||!feedback?'<span role="status">'+waiting()+'</span>':action("reload",retry());
    else if(!state.wheelReady){
      message=t("The wheel is paused while we check availability.","La ruleta está en pausa mientras revisamos la disponibilidad.","A roleta está pausada enquanto conferimos a disponibilidade.");
      controls=action("reload",retry());
    }else controls=action("spin",t("Spin the wheel","Girar la ruleta","Girar a roleta"));
    const debug=atQA()?'<div class="sw-debug">'+action("debug-spin",t("Debug · Spin again","Debug · Volver a girar","Debug · Girar de novo"),"sw-test")+
      (featured?"":action("debug-win",t("Preview a win","Simular premio","Simular prêmio"),"sw-test"))+'</div>':"";
    const information=featured?(has&&!rolling?"":'<p class="sw-fixed">'+
      t("Guaranteed win","Premio seguro","Prêmio garantido")+' · '+featured.name+' · '+featured.color+'</p>'):
      '<details class="sw-odds"'+(oddsExpanded?" open":"")+'><summary>'+odds+'</summary><ul>'+deck.odds()+'</ul></details>';
    return `<section class="sw-shell" data-prize-wheel aria-busy="${rolling}">
      ${deck.machine(result)}
      <div class="sw-copy">
        <div class="sw-top">${icon}<span>MISIÓN13</span><i></i>${demo?"DEMO":has?label("spin"):t("1 spin","1 giro","1 giro")}</div>
        <h2 class="sg-won" tabindex="-1" role="status">${headline}</h2>
        <p class="sw-message">${message}</p>
        ${information}
        <div class="sg-controls">${controls}</div>
        ${errorIn("spin")}${debug}
      </div>
    </section>`;
  }
  function choiceSection(key){
    const grant=state?.[key];
    if(!grant)return "";
    const color=picked(key),ok=grant.enabled&&grant.available;
    const buttons=ok?action("bag",goBag()):available(key).length?action("add-"+key,grant.enabled?selectText():add()):action("reload",retry());
    return '<div class="sg-card sg-code-card sg-bonus">'+art(color)+'<div class="sg-info">'+
      '<div class="sg-kicker"><b>'+product()+'</b><strong>'+money(0)+'</strong></div>'+
      '<p class="sg-saved">'+(ok?check+arrived():saved())+'</p>'+
      colors(color,key)+'<p class="sg-shipping">'+instruction()+'</p><div class="sg-controls">'+buttons+(grant.enabled?manage(key):"")+'</div></div></div>';
  }
  function albumSection(){
    if(!designs.length)return "";
    const hits=state?.faces||[],count=hits.length,selected=designs[activeFace-1],done=hits.includes(activeFace);
    const marked=t("Claimed","Canjeada","Resgatado");
    const title=label("album"),doneText=t("Collection complete","Colección completa","Coleção completa");
    const face=(design,i,small)=>{
      const hit=hits.includes(i);
      return '<span class="sg-visual'+(hit?' is-marked':'')+'"><img width="800" height="480" src="'+escape(design[0])+'" alt="'+(small?"":escape(design[1]))+'" decoding="async">'+
        (hit?'<span class="sg-stamp" aria-hidden="true"><svg viewBox="0 0 98 74" fill="none"><path d="M9 38 35 63 89 9" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg></span>':"")+'</span>';
    };
    const list=designs.map((design,index)=>{
      const i=index+1,hit=hits.includes(i);
      return '<button type="button" data-sg-face="'+i+'" aria-pressed="'+(activeFace===i)+'"'+(busy?' disabled':'')+
        ' aria-label="0'+i+' · '+escape(design[1])+(hit?" · "+marked:"")+'">'+face(design,i,true)+'<span>'+escape(design[1])+'</span></button>';
    }).join("");
    let controls="";
    if(!current())controls=login();
    else if(!state)controls=feedback?action("reload",retry()):waiting();
    else if(done)controls='<div class="sg-claimed">'+check+(count===6?doneText:marked)+'</div>';
    else if(!state.cardsReady)controls=t("Card entry is paused.","El canje de tarjetas está en pausa.","O resgate de cartões está pausado.");
    else controls='<label for="sg-card-code">'+t("Code on the back","Código del reverso","Código no verso")+'</label>'+
      '<input type="text" id="sg-card-code" autocapitalize="characters" maxlength="9" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="••••-••••" enterkeyhint="done" aria-describedby="sg-card-message"'+(busy?' disabled':'')+'>'+
      action("card",t("Claim this card","Canjear esta tarjeta","Resgatar este cartão"));
    const unlocked=state?.album?choiceSection("album"):state?.albumClosed?'<p>'+doneText+'</p>':count===6?
      '<p>'+t("All six are saved. Check again for an available figure.","Tus seis tarjetas quedaron guardadas. Vuelve a consultar las figuras disponibles.","Seus seis cartões foram salvos. Consulte as figuras disponíveis novamente.")+'</p>'+action("album-retry",retry()):"";
    return `<details class="sg-code sg-album" data-card-album${albumExpanded?" open":""}>
      <summary><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="6" width="15" height="12" rx="2"/><path d="M17 3H5a2 2 0 0 0-2 2v10m7-3 2 2 5-5"/></svg>
        <span>${title}</span><b class="sg-progress">${count} / 6</b><i aria-hidden="true"></i></summary>
      <p class="sg-intro">${t("Select a design and enter its private code. Collect all six to add a free Dummy 13 3.0 to your cart. You can change the color.",
        "Elige un diseño y escribe su código privado. Completa los seis y se agregará una Dummy 13 3.0 gratis a tu carrito. Puedes cambiar el color.",
        "Escolha um desenho e digite o código privado. Complete os seis para adicionar um Dummy 13 3.0 grátis ao seu carrinho. Você pode trocar a cor.")}</p>
      <div class="sg-six">
        <div class="sg-faces" role="group" aria-label="${title}">${list}</div>
        <div class="sg-info"><div class="sg-active">${face(selected,activeFace,false)}</div>
          <h3>0${activeFace} · ${escape(selected[1])}</h3><div class="sg-controls">${controls}</div>
          <div id="sg-card-message">${errorIn("album")}</div>
        </div>
      </div>
      ${unlocked}</details>`;
  }
  function codeSection(){
    const grant=state?.gift,color=selected||picked("gift");
    const summary=label("gift")+(grant?" · "+(grant.enabled?arrived():t("Saved","Guardado","Salvo")):"");
    const hint=grant||state?.closed?"":'<p class="sg-intro" id="sg-team-help">'+t(
      "Use the 8-digit code we sent you and follow the terms in our message. Keep your code private and never email it.",
      "Usa el código de 8 dígitos que te enviamos y sigue las condiciones del mensaje. Guárdalo en privado y no lo envíes por correo.",
      "Use o código de 8 dígitos que enviamos e siga as condições da mensagem. Mantenha o código em sigilo e não o envie por e-mail.")+'</p>';
    let html="";
    if(!current())html='<div class="sg-controls sg-code-card">'+login()+'</div>';
    else if(!state)html='<p>'+waiting()+'</p>';
    else if(state.closed)html='<p>'+t("This code has been used.","Este código ya se usó.","Este código já foi usado.")+'</p>';
    else{
      let controls="";
      if(grant){
        if(!grant.available)controls+='<p>'+unsupported()+'</p>';
        if(grant.enabled&&grant.available&&grant.color===color)controls+=action("bag",goBag());
        else if(available().length)controls+=action("resume",grant.enabled?t("Update color","Actualizar color","Atualizar cor"):add());
        if(grant.enabled)controls+=manage();
      }else if(!available().length)controls=action("reload",retry());
      else controls='<label for="single-gift-code">'+t("8-digit gift code","Código de regalo de 8 dígitos","Código de 8 dígitos")+'</label>'+
        '<input id="single-gift-code" type="text" inputmode="numeric" maxlength="8" minlength="8" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-describedby="sg-team-help sg-team-message" placeholder="•••• ••••" '+(busy?"disabled":"")+'>'+
        action("hold",t("Redeem & add to cart","Canjear y agregar al carrito","Resgatar e adicionar ao carrinho"));
      html='<div class="sg-card sg-code-card">'+art(color)+'<div class="sg-info"><div class="sg-kicker"><b>'+product()+'</b><strong>'+money(0)+'</strong></div>'+
        (available().length?colors(color):"")+'<div class="sg-controls">'+controls+'</div></div></div>';
    }
    return '<details class="sg-code sg-voucher"'+(codeExpanded?" open":"")+'><summary>'+icon+'<span>'+summary+'</span><i aria-hidden="true"></i></summary>'+hint+html+'<div id="sg-team-message">'+errorIn("gift")+'</div></details>';
  }
  function body(){
    return spinSection()+albumSection()+codeSection()+
      '<p class="sg-shipping">'+shipping()+'</p><span class="sg-note" id="'+contentId+'" tabindex="-1" role="status" aria-live="polite">'+(feedbackFor?"":escape(feedback))+'</span>';
  }
  function page(lead,faces){
    designs=faces;
    return lead(title(),"")+'<section data-free-gift aria-label="'+title()+'">'+body()+'</section>';
  }
  function account(link){
    return '<div class="sg-account" data-sg-account>'+link("free-figures",title()+" →","pages-more")+'<span role="status"></span></div>';
  }
  function paint(){
    const field=box();
    if(field){
      const oldAlbum=field.querySelector(".sg-album"),oldCode=field.querySelector(".sg-voucher"),odds=field.querySelector(".sw-odds");
      if(oldAlbum)albumExpanded=oldAlbum.open;
      if(oldCode)codeExpanded=oldCode.open;
      if(odds)oddsExpanded=odds.open;
      field.innerHTML=body();
    }
    const acct=content.querySelector("[data-sg-account] span");
    if(acct)acct.textContent=current()?known.filter(k=>k==="spin"?dex().winner(state?.spin?.slot):state?.[k]).map(k=>label(k)+" · "+(state[k].enabled?arrived():saved())).join(" / "):"";
  }
  function dismiss(restore=true){
    queuedWin=false;
    if(!modal)return;
    const old=modal;modal=null;
    if(old.open)old.close();
    old.remove();
    if(restore)(originFocus?.isConnected?originFocus:box()?.querySelector(".sg-won"))?.focus({preventScroll:true});
    originFocus=null;
  }
  function pop(){
    const demo=debugSlot!==null,deck=dex(),prize=deck.winner(demo?debugSlot:state?.spin?.slot);
    if(!box()||!prize||(!demo&&(!current()||!state.spin.available||state.spin.enabled))||busy||modal)return;
    if(dialog.open){queuedWin=true;return}
    queuedWin=false;
    const d=document.createElement("dialog");
    if(typeof d.showModal!=="function")return;
    originFocus=box().querySelector(demo?'[data-sg="debug-spin"]':'[data-sg="add-spin"]');
    modal=d;d.id="sg-prize-modal";d.setAttribute("aria-labelledby","sg-popup-title");
    d.innerHTML='<div class="sg-popup" style="--tint:'+prize.hue+'"><button type="button" class="sg-x" data-sg="dismiss" aria-label="'+t("Close","Cerrar","Fechar")+'">'+closeIcon+'</button>'+
      '<div class="sg-badge">'+icon+(demo?demoLabel():label("spin"))+'</div><h2 id="sg-popup-title" tabindex="-1">'+won()+'</h2>'+
      '<div class="sw-spotlight">'+deck.frame(prize,true)+'</div>'+
      '<div class="sg-kicker"><b>'+prize.name+' · '+prize.color+'</b><strong>'+money(0)+'</strong></div>'+
      '<p class="sg-shipping">'+build()+' · '+t("Shipping is separate.","Envío aparte.","Frete à parte.")+'</p><div role="status" class="sg-note" data-sg-status></div>'+
      (demo?action("dismiss",t("Close demo","Cerrar demo","Fechar demo"),"cta wide"):
        action("add-spin",add(),"cta wide")+action("dismiss",t("Keep for later","Guardar para después","Guardar para depois"),"sg-later"))+'</div>';
    document.body.appendChild(d);
    d.addEventListener("close",()=>{if(modal===d)dismiss()});
    d.addEventListener("cancel",e=>{e.preventDefault();dismiss()});
    d.addEventListener("click",e=>{if(e.target===d)dismiss()});
    d.showModal();
    d.querySelector("#sg-popup-title").focus({preventScroll:true});
  }
  dialog.addEventListener("close",()=>{if(queuedWin)queueMicrotask(pop)});
  // Replay is a client-only rehearsal. No claim, reset or spin override exists on the server.
  async function debugSpin(force){
    if(!atQA()||busy||!box()||modal)return;
    const id=++version;
    let slot=fixedSlot;
    if(slot===null){
      const value=new Uint16Array(1);
      do{crypto.getRandomValues(value)}while(value[0]>=65500);
      slot=force?(demoIndex++%keys.length)*20:value[0]%100;
    }
    busy=rolling=true;feedback="";paint();
    const origin=box();
    try{await dex().play(origin,slot)}
    finally{
      if(id===version){
        busy=rolling=false;
        if(origin===box()){debugSlot=slot;paint();if(dex().winner(slot))pop();else box()?.querySelector(".sg-won")?.focus({preventScroll:true})}
        else{debugSlot=null;paint()}
        sync();
      }
    }
  }
  function refresh(){
    paint();
    if(dialog.open&&panel.querySelector(".inner.checkout"))api.reviewBag();
    else api.refreshBag();
  }
  function status(message){
    feedback=message;
    const target=box()?.querySelector("#"+contentId);
    if(target)target.textContent=feedbackFor?"":message;
    for(const p of box()?.querySelectorAll("[data-feedback]")||[])p.textContent=p.dataset.feedback===feedbackFor?message:"";
    for(const x of document.querySelectorAll("[data-sg-status]"))x.textContent=message;
  }
  function fail(kind){
    switch(kind){
      case "card":return t("Check the design and the code. Each card can only be used once.","Revisa el diseño y el código. Cada tarjeta se usa una sola vez.","Confira o desenho e o código. Cada cartão só pode ser usado uma vez.");
      case "cards-closed":case "paused":return t("Unavailable right now. Try again later.","No disponible por ahora. Inténtalo más tarde.","Indisponível no momento. Tente mais tarde.");
      case "invalid":return t("Check your 8-digit gift code.","Revisa tu código de 8 dígitos.","Confira o código de 8 dígitos.");
      case "login":return t("Sign in again.","Inicia sesión de nuevo.","Entre novamente.");
      case "retry":return t("Too many tries. Please wait 15 minutes.","Demasiados intentos. Espera 15 minutos.","Muitas tentativas. Aguarde 15 minutos.");
      case "color":case "selection":return unsupported();
      case "changed":return t("Your gift changed. Refresh to see it.","Tu regalo cambió. Actualiza la página.","Seu presente mudou. Atualize a página.");
      default:return t("Your gift could not be checked. Please retry.","No pudimos consultar tu regalo. Intenta de nuevo.","Não foi possível consultar seu presente. Tente novamente.");
    }
  }
  function reset(){
    dismiss(false);version++;controller?.abort();controller=null;busy=rolling=false;state=null;
    selected=last=feedback=feedbackFor=reviewText=checkedBill="";debugSlot=null;activeFace=1;preference={};
    albumExpanded=codeExpanded=oddsExpanded=false;
    for(const input of box()?.querySelectorAll("input")||[])input.value="";
  }
  async function send(action,data={},snapshot=""){
    if(!current()||busy)return;
    const id=++version,market=currency();
    const c=controller=new AbortController(),timer=setTimeout(()=>c.abort(),9500);
    busy=true;rolling=action==="spin";feedback=reviewText="";
    feedbackFor=action==="card"||action.startsWith("album")?"album":action==="hold"||action==="change"?"gift":action==="review"?"":"spin";
    if(rolling)debugSlot=null;
    if(action!=="review")paint();
    else{status(waiting());feedback=""}
    if(modal)for(const b of modal.querySelectorAll("[data-sg=add-spin]"))b.disabled=true;
    const origin=box();
    let showWin=false;
    try{
      const res=await fetch("/api/preview-member/shop/single-gift/"+action,{method:"POST",credentials:"same-origin",cache:"no-store",
        referrerPolicy:"no-referrer",redirect:"error",signal:c.signal,headers:{"Content-Type":"application/json","X-M13-Service":"1"},
        body:JSON.stringify({currency:market,...data})});
      const json=await res.json();
      clearTimeout(timer);
      if(id!==version||!current()||market!==currency())return;
      if(!res.ok){
        feedback=fail(json?.error);
        if(json?.error==="login"||json?.error==="changed"){state=null;dismiss(false);feedbackFor="spin"}
      }else if(action==="review"){
        if(snapshot===checkedBill){
          const expected=currentBill(),wanted=included().map(k=>k==="spin"?"kit~"+dex().winner(state.spin.slot)?.key:"new-squad-base~"+state[k].color);
          const items=json.items||[json.item];
          if(!expected||json.checkout!==false||json.currency!==market||items.length!==wanted.length||
            items.some((r,i)=>r?.quantity!==1||r.amount!==0||r.id!==wanted[i])||
            json.total!==expected.total||json.subtotal!==expected.subtotal||json.shipping!==expected.shipping)feedback=unsupported();
          else reviewText=t("Reservation and totals checked. ","Reserva y totales revisados. ","Reserva e totais conferidos. ")+pending();
        }
      }else if(json.currency===market&&Array.isArray(json.available)){
        if(rolling&&json.spinNew&&origin&&origin===box()&&Number.isInteger(json.spin?.slot)){
          await dex().play(origin,json.spin.slot);
          if(id!==version||!current()||market!==currency())return;
          showWin=origin===box()&&!!dex().winner(json.spin.slot);
        }
        state=json;
        if(state.album?.enabled)delete preference.album;
        if(action==="spin-change")dismiss(false);
        if(action==="hold"||action==="change"||!available().some(o=>o.code===selected))selected=picked("gift");
      }else feedback=fail("unavailable");
    }catch{if(id===version)feedback=fail("unavailable")}
    finally{
      clearTimeout(timer);
      if(id===version){
        busy=false;rolling=false;controller=null;
        if(action==="review"&&state)status(feedback||reviewText||pending());
        else{
          refresh();
          if(modal){
            for(const b of modal.querySelectorAll("[data-sg=add-spin]"))b.disabled=false;
            if(feedback)status(feedback);
          }
          const focus=sel=>box()?.querySelector(sel)?.focus({preventScroll:true});
          if(origin===box()&&!dialog.open){
            if(action==="card")focus(feedback?"#sg-card-code":'.sg-album .sg-bonus [data-sg=bag], [data-sg-face][aria-pressed=true]');
            if(action==="album-change")focus('[data-album-color][aria-pressed=true]');
            if(action==="spin"||action==="spin-change")focus(".sg-won");
            if(action==="hold"||action==="change")focus(feedback?"#single-gift-code":".sg-voucher [data-sg=bag], .sg-voucher [data-sg=resume]");
          }
          if(action==="status"&&state)sync();
          if(showWin)pop();
        }
      }
    }
  }
  function sync(){
    const tag=current()?currency():"";
    if(!box()){dismiss(false);debugSlot=null}
    if(!tag){
      if(last||state||controller){reset();paint();queueMicrotask(refresh)}
      return;
    }
    if(last!==tag){reset();last=tag}
    if(!busy&&!state&&!feedback)void send("status");
  }
  function change(key,enabled,color){
    const grant=state?.[key];
    if(!grant)return;
    const edit={revision:grant.revision,enabled};
    if(key!=="spin")edit.color=enabled?(color||(key==="gift"?selected:picked(key))):grant.color;
    void send(key==="gift"?"change":key+"-change",edit);
  }
  function submit(card=false){
    const input=box()?.querySelector(card?"#sg-card-code":"#single-gift-code");
    if(!input||busy||!current())return;
    const value=input.value.trim().toUpperCase();input.value="";
    feedbackFor=card?"album":"gift";
    if(!(card?/^[A-Z0-9]{4}-?[A-Z0-9]{4}$/:/^0[0-9]{7}$/).test(value)){
      status(fail(card?"card":"invalid"));input.focus();return;
    }
    if(card)void send("card",{design:activeFace,code:value});
    else void send("hold",{code:value,color:selected});
  }
  function summary(paid){
    const payload=paid.payload,solo=!payload.lines.length;
    const shipping=solo?(currency()==="USD"&&attached()===1?650:null):payload.shipping;
    return {subtotal:payload.subtotal,shipping,total:shipping===null?null:payload.subtotal+shipping};
  }
  const currentBill=()=>attached()?summary(api.currentBill()):null;
  function decorate(paid){
    if(!attached()&&!needsCheck())return paid;
    if(!attached())return {...paid,giftPending:true};
    const calc=summary(paid),solo=!paid.payload.lines.length;
    const lines=[...paid.payload.lines,...included().map(k=>["!"+(k==="gift"?"single":k)+"-gift",1])];
    const line=(label,value,cls="")=>'<div class="bill '+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>';
    const fee=calc.shipping===null?unknown():money(calc.shipping/100);
    const totals=solo?'<div class="totals">'+line("Subtotal",money(0))+
      line(t("Shipping target","Envío previsto","Frete previsto"),fee,"shipping-bill")+
      line(t("Estimated total","Total estimado","Total estimado")+" · "+currency(),fee,"grand")+'</div>':paid.totals;
    const stamp=JSON.stringify([currency(),included().map(k=>[k,state[k].revision]),paid.payload.lines,paid.payload.subtotal,paid.payload.total]);
    if(checkedBill!==stamp){checkedBill=stamp;reviewText=""}
    return {...paid,payload:{...paid.payload,lines,...calc},totals,giftOnly:solo,hasGift:true};
  }
  const row=key=>{
    if(key==="spin"){
      const p=dex().winner(state.spin.slot);
      if(!p)return "";
      return '<article class="sg-line"><img class="sg-picture" src="'+p.photo+'" alt=""><div><strong>'+label(key)+' · '+p.name+'</strong><small>1 × '+p.color+' · '+build()+'</small>'+manage(key)+'</div><strong>'+money(0)+'</strong></article>';
    }
    const c=state[key].color;
    return '<article class="sg-line">'+renderImg(c)+'<div><strong>'+label(key)+' · '+product()+'</strong><small>1 × '+name(c)+'</small>'+manage(key)+'</div><strong>'+money(0)+'</strong></article>';
  };
  function review(){
    const paid=api.currentBill();
    if(!attached()||included().some(k=>!state[k].available)||paid.held?.length){status(unsupported());return}
    let request=null;
    if(paid.payload.lines.length){
      const plan=api.giftPaid(paid);
      if(!plan?.request||!Array.isArray(plan.packs)){status(unsupported());return}
      request=plan.request;
      if(plan.packs.length){
        const legends=plan.packs.map(p=>[p.attributes?.find(a=>a.key==="_m13_selection")?.value,p.sku]);
        if(legends.some(([k,s])=>!k||!s)||plan.packs.some(p=>p.quantity!==1)){status(unsupported());return}
        request={...request,legends};
      }
    }
    void send("review",{revision:state.gift?.enabled?state.gift.revision:null,
      albumRevision:state.album?.enabled?state.album.revision:null,spinRevision:state.spin?.enabled?state.spin.revision:null,paid:request},checkedBill);
  }
  function controls(bill){
    if(bill.giftPending)return '<div class="sg-check">'+(busy?waiting():action("reload",retry()))+'<p data-sg-status role="status">'+escape(feedback)+'</p></div>';
    return '<div class="sg-check">'+action("review",t("Review gift & shipping","Revisar regalo y envío","Conferir presente e frete"),"cta wide")+
      '<p data-sg-status role="status">'+escape(feedback||reviewText||(included().every(k=>state[k].available)?pending():unsupported()))+'</p></div>';
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest?.("[data-sg],[data-sg-color],[data-album-color],[data-sg-face]");
    if(!b)return;
    const cmd=b.dataset.sg;
    if(cmd==="dismiss"){dismiss();return}
    if(busy)return;
    if(cmd==="debug-spin"||cmd==="debug-win"){void debugSpin(cmd==="debug-win");return}
    if(cmd==="debug-done"){debugSlot=null;paint();box()?.querySelector(".sg-won")?.focus({preventScroll:true});return}
    if(b.dataset.sgFace){
      const i=Number(b.dataset.sgFace);
      if(!Number.isInteger(i)||!designs[i-1])return;
      activeFace=i;feedback="";paint();box()?.querySelector('[data-sg-face="'+i+'"]')?.focus({preventScroll:true});return;
    }
    if(!current())return;
    const key=b.dataset.albumColor?"album":"gift";
    const color=b.dataset.albumColor||b.dataset.sgColor;
    if(color&&available(key).some(c=>c.code===color)){
      if(key!=="gift"){
        if(state[key]?.enabled)change(key,true,color);
        else{preference[key]=color;paint();box()?.querySelector('[data-'+key+'-color="'+color+'"]')?.focus({preventScroll:true})}
        return;
      }
      const root=box()?.querySelector(".sg-voucher");
      if(!root)return;
      selected=color;
      for(const a of root.querySelectorAll("[data-sg-color]"))a.setAttribute("aria-pressed",String(a===b));
      root.querySelector(".sg-art").innerHTML=renderImg(color);
      root.querySelector("[data-sg-picked]").textContent=name(color);
      status("");
      if(state.gift){paint();box()?.querySelector('[data-sg-color="'+selected+'"]')?.focus({preventScroll:true})}
    }else if(cmd==="spin"&&!state?.spin&&state?.wheelReady)void send("spin");
    else if(cmd==="card")submit(true);
    else if(cmd==="album-retry")void send("album-retry");
    else if(cmd==="hold")submit();
    else if(cmd==="bag")api.reviewBag();
    else if(cmd==="resume")change("gift",true);
    else if(cmd?.startsWith("add-")&&known.includes(cmd.slice(4)))change(cmd.slice(4),true);
    else if(cmd?.startsWith("later-")&&known.includes(cmd.slice(6)))change(cmd.slice(6),false);
    else if(cmd==="reload"){last="";sync()}
    else if(cmd==="review")review();
  });
  document.addEventListener("keydown",e=>{
    if(["single-gift-code","sg-card-code"].includes(e.target.id)&&e.key==="Enter"&&!e.isComposing&&!e.repeat){
      e.preventDefault();submit(e.target.id==="sg-card-code");
    }
  });
  window.addEventListener("pagehide",reset);
  window.addEventListener("pageshow",e=>{if(e.persisted)sync()});
  return {page,account,sync,paint,decorate,attached,row,controls,unknown,shipping};
}
const giftStyle=`
.page-free-figures .pages-lead{margin-bottom:22px}
[data-free-gift]{max-width:820px}
.sg-won,#sg-popup-title{margin:0;letter-spacing:-.035em;line-height:1.12;font-size:clamp(23px,3.1vw,34px);font-weight:790;text-wrap:balance}
.sg-won{display:flex;gap:10px;align-items:center;margin-bottom:20px}
.sg-ok{width:1em;height:1em;flex:none;color:var(--good,#35d49e)}
.sg-card{display:grid;align-items:center;grid-template-columns:minmax(144px,0.8fr) minmax(0,1.3fr);gap:clamp(15px,3vw,30px);min-width:0}
.sg-info{min-width:0}
.sg-art{display:grid;place-items:center;overflow:hidden;border-radius:18px;background:#090b11}
.sg-picture{display:block;max-width:100%;object-fit:contain;object-position:center}
.sg-art .sg-picture{width:100%;height:clamp(160px,29svh,265px)}
.sg-kicker{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:clamp(17px,2vw,21px);line-height:1.2}
.sg-kicker b{min-width:0;text-wrap:balance}
.sg-kicker strong,.sg-line>strong{color:var(--ink);white-space:nowrap;font-variant-numeric:tabular-nums}
.sg-saved{margin:6px 0;font-size:14px;color:var(--muted);line-height:1.4}
.sg-colors{display:flex;flex-wrap:wrap;gap:4px;margin:15px 0 10px;padding:0;min-width:0;border:0}
.sg-colors legend,.sg-info label{padding:0 0 6px;font-size:14px;font-weight:660}
.sg-colors [data-sg-picked]{margin-inline-start:5px;color:var(--muted);font-weight:500}
.sg-colors button{display:grid;place-items:center;border-radius:50%;background:none;color:var(--ink);padding:0;border:2px solid transparent;width:44px;height:44px}
.sg-colors [aria-pressed=true]{border-color:currentColor}
.sg-dot{display:block;width:32px;height:32px;border-radius:50%;border:1px solid #888a;box-shadow:inset 0 2px 4px #ffffff22}
.sg-red{background:#ec253b}.sg-blue{background:#295cf2}.sg-black{background:#0c0c0d}.sg-white{background:#fafafa}.sg-green{background:#11ad5f}.sg-yellow{background:#ffc831}
.sg-controls{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-top:14px}
.sg-controls .cta,.sg-check .cta,#sg-prize-modal .cta{display:flex;align-items:center;justify-content:center;width:100%;padding:13px 15px;min-height:48px;font-size:16px;white-space:normal;text-align:center}
.sg-controls input{min-height:52px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;background:var(--surface);color:var(--ink);padding:12px;border:1px solid var(--line);border-radius:12px;text-align:center;font:660 19px/1.3 ui-monospace,monospace;letter-spacing:.18em}
.sg-card :focus-visible,.sg-line :focus-visible,.sg-check :focus-visible,.sg-code summary:focus-visible,#sg-prize-modal button:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.sg-shipping,.sg-check p,.sg-account span,.sg-note{display:block;margin:10px 0 0;color:var(--muted);font-size:13px;line-height:1.5;overflow-wrap:anywhere}
.sg-check p{margin-bottom:12px}.sg-note{color:var(--ink)}.sg-note:empty{display:none}
.sg-line{display:grid;align-items:start;grid-template-columns:52px minmax(0,1fr) auto;gap:10px;padding:15px 0 6px;border-bottom:1px solid var(--line);font-size:13px;line-height:1.36;text-align:left}
.sg-line .sg-picture{width:52px;height:68px;border-radius:8px;background:#090a0e}
.sg-line small{display:block;margin-top:4px;color:var(--muted);font-size:13px}
.sg-later{background:none;min-height:44px;line-height:1.4;color:var(--muted);font-size:13px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px 0}
.sg-options{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 16px}
.sg-account{margin:24px 0}.sg-lessons{margin:28px 0 16px}
.sg-code{margin-top:22px;border-block:1px solid var(--line)}
.sg-code summary{display:flex;align-items:center;gap:12px;min-height:62px;cursor:pointer;padding:9px 0;list-style:none;font-size:16px;font-weight:700;line-height:1.3}
.sg-code summary::-webkit-details-marker{display:none}
.sg-code summary svg{flex:none;color:var(--hot)}
.sg-code summary i{width:10px;height:10px;flex:none;margin-left:auto;margin-right:8px;border-right:2px solid;border-bottom:2px solid;transform:rotate(45deg)}
.sg-code[open] summary i{transform:rotate(225deg)}
.sg-code-card{padding-bottom:20px}
#sg-prize-modal{box-sizing:border-box;position:fixed;margin:auto;padding:0;inset:0;width:min(420px,calc(100vw - 28px));max-width:none;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:24px;background:var(--surface);color:var(--ink);box-shadow:0 18px 85px #0006}
#sg-prize-modal::backdrop{background:#02040bd9}
.sg-popup{position:relative;display:flex;flex-direction:column;align-items:stretch;padding:20px clamp(16px,5vw,24px) 10px}
.sg-x{position:absolute;top:7px;right:7px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%}
.sg-x:hover{background:#8882}
.sg-badge{color:var(--hot);font-size:13px;font-weight:750;display:flex;align-items:center;gap:9px;padding-right:36px}
#sg-popup-title{font-size:clamp(23px,6.4vw,29px);margin:12px 0 16px;outline:none}
.sg-popup .sg-art{margin-bottom:16px}
.sg-popup .sg-picture{height:clamp(105px,25dvh,210px)}
.sg-popup .sg-kicker{font-size:17px}
.sg-popup .sg-shipping{margin:0}
#sg-prize-modal .cta{margin-top:15px}
@media(max-width:700px){
 .sg-won{margin-bottom:15px;font-size:clamp(21px,5.8vw,27px)}
 .sg-code-card{grid-template-columns:minmax(0,1fr);gap:12px}
 .sg-code-card .sg-picture{height:clamp(112px,22svh,190px)}
 .sg-kicker{font-size:16px}.sg-colors{margin:12px 0 8px}
 .sg-controls{margin-top:9px}.sg-line{grid-template-columns:42px minmax(0,1fr) auto}.sg-line .sg-picture{width:42px;height:56px}
}
@media(max-height:650px){
 .sg-popup{padding:12px 15px 4px}
 .sg-popup .sg-art{margin-bottom:9px}
 .sg-popup .sg-picture{height:clamp(84px,20dvh,125px)}
 #sg-popup-title{font-size:22px;margin:8px 0 10px}
 .sg-popup .sg-colors{margin:10px 0 4px}
 #sg-prize-modal .cta{margin-top:9px}
}
@media(prefers-reduced-motion:no-preference){
 #sg-prize-modal[open]{animation:sg-enter .2s ease-out}
 @keyframes sg-enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
}
`;
// Add the gift line only to the display projection. It never enters the paid
// map, promo optimizer, saved cart, analytics or ordinary Shopify payload.
export function installPreviewGift(page){
  const hooks=[
    ['const practice={};','const single=('+singleGiftPanel.toString()+')({api,core,content,escape},('+wheelDeck.toString()+'),'+JSON.stringify(prizeKeys)+','+JSON.stringify(previewFixedSlot)+');const practice={};'],
    ['album=cardGallery({tr,link,lead,content,rewardPanel:gift,flags:gift?flags:{}});',
      'album=cardGallery({tr,link,lead,content,rewardPanel:gift,flags:gift?flags:{},interactiveAlbum:true});'],
    ["return album.html();","return single.page(lead,album.designs)+album.html();"],
    ["if(gift&&core.isMember())return gift.render(link,true);","if(core.isMember())return single.account(link)+(gift?gift.render(link,true):'');"],
    ["return {orderPanel,accountGift,bagGift,lesson,rewards,composer,mount,close,picks};",
     "return {single,orderPanel,accountGift,bagGift,lesson,rewards,composer,mount,close,picks};"],
    ['"free-figures":tr("Free figures","Figuras gratis")','"free-figures":tr("Free Gift","Regalo gratis","Presente grátis")'],
    ['return {...core,paged:true,syncPanelHeading,syncBagGift:services.bagGift,',
     'return {...core,paged:true,singleGift:services.single,syncPanelHeading,syncBagGift:services.bagGift,'],
    ['stamp=key;services.mount();','stamp=key;services.mount();services.single.paint();'],
    ['document.title="MISIÓN13 · "+titleFor(page);','services.single.sync();document.title="MISIÓN13 · "+titleFor(page);'],
    ['if(reopen){if(member){if(dialog.open)dialog.close();location.hash="account";renderAccountPage();}',
     'if(reopen){if(member){if(dialog.open)dialog.close();if(new URL(location.href).searchParams.get("page")==="free-figures")return;location.hash="account";renderAccountPage();}'],
    ['existingLines:()=>[...cart],currentBill:()=>displayBill(),',
     'existingLines:()=>[...cart],currentBill:()=>displayBill(),giftPaid:bill=>fullBag(bill,cart,ext?.planner?.save()||[],ext?.legendShelf?.lab?.checkoutRows()||[],l,m),'],
    ['count+=ext?.legendShelf?.lab?.count()||0;', 'count+=ext?.legendShelf?.lab?.count()||0;count+=ext?.singleGift?.attached()||0;'],
    ['function bagRow([id,q],held=false,plan=planBag(),allocations){',
     'function bagRow([id,q],held=false,plan=planBag(),allocations){if(["!single-gift","!spin-gift","!album-gift"].includes(id))return ext.singleGift.row(id==="!single-gift"?"gift":id.slice(1,-5));'],
    ['const bill=displayBill(),{lines,total,shipping}=bill.payload;', 'const bill=ext.singleGift.decorate(displayBill()),{lines,total,shipping}=bill.payload;'],
    ['const shippingText=lines.length&&!remaining?', 'const shippingText=bill.giftOnly?tr("Gift only · Shipping estimate","Solo regalo · Envío estimado","Só o presente · Frete estimado"):lines.length&&!remaining?'],
    ['<b>\'+(shipping?money(shipping/scale):tr("Free","Gratis"))','<b>\'+(shipping===null?ext.singleGift.unknown():shipping?money(shipping/scale):tr("Free","Gratis"))'],
    ['+bill.totals+(hasLegends(bill)?photoPay(bill):', '+bill.totals+(bill.hasGift||bill.giftPending?ext.singleGift.controls(bill):hasLegends(bill)?photoPay(bill):'],
    ['(count?money(total/scale)+mobileMember:', '(count&&total!==null?money(total/scale)+mobileMember:'],
    ['const total=bag(),bill=retail?displayBill():null;', 'const total=bag(),bill=retail?ext.singleGift.decorate(displayBill()):null;'],
    ['const pay=bill&&lines.length?bill.totals+parityNotice+(hasLegends(bill)?photoPay(bill):ext.shopLink(bill))+',
     'const pay=bill&&(bill.hasGift||bill.giftPending)?bill.totals+ext.singleGift.controls(bill):bill&&lines.length?bill.totals+parityNotice+(hasLegends(bill)?photoPay(bill):ext.shopLink(bill))+'],
    ['(bill&&!bill.combo&&lines.length?(ext.bagDebug?.(bill)||ext.bagCost(bill)):', '(bill&&!bill.hasGift&&!bill.giftPending&&!bill.combo&&lines.length?(ext.bagDebug?.(bill)||ext.bagCost(bill)):']
  ];
  for(const [from,to] of hooks){
    if(page.split(from).length!==2)throw Error("Gift control mount: "+from.slice(0,40));
    page=page.replace(from,()=>to);
  }
  return page.replace("</head>",()=>"<style>"+giftStyle+wheelStyle+"</style></head>");
}
