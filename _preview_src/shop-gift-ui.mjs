// Only the dedicated preview host mounts this module. A welcome claim has
// its own server-side slot. No code is involved in claiming or using it.
function singleGiftPanel({api,core,content,escape}){
  const {tr:t,setup,panel,dialog,money,currency}=api;
  const title=()=>t("Free Gift","Regalo gratis","Presente grátis");
  const label=key=>key==="welcome"?t("Sign-in gift","Regalo por iniciar sesión","Presente por entrar"):
    t("Gift code","Código de regalo","Código de presente");
  const product=()=>t("Base 13 · Assembled","Base 13 · Armada","Base 13 · Montada");
  const instruction=()=>t("One assembled Base 13 without a stand. Shipping is separate.",
    "Una Base 13 armada, sin soporte. El envío se cobra aparte.",
    "Uma Base 13 montada, sem suporte. O frete é cobrado à parte.");
  const selectText=()=>t("Choose a color","Elige un color","Escolha uma cor");
  const goBag=()=>t("View cart","Ver carrito","Ver carrinho");
  const add=()=>t("Add to cart","Agregar al carrito","Adicionar ao carrinho");
  const claimed=()=>t("You've claimed one free gift","Ya tienes un regalo gratis","Você ganhou um presente grátis");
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
  let modal,popupColor="",offerPending=false,codeExpanded=false,asked=false,originFocus;
  const included=()=>current()?["welcome","gift"].filter(key=>state?.[key]?.enabled):[];
  const attached=()=>included().length;
  const needsCheck=()=>current()&&!state;
  const available=(key="gift")=>options.filter(o=>!state||(key==="welcome"?state.welcomeColors:state.available)?.includes(o.code));
  const action=(value,text,cls="cta")=>'<button type="button" class="'+cls+'" data-sg="'+value+'"'+(busy?' disabled':'')+'>'+text+'</button>';
  const manage=(key="gift")=>action(key==="welcome"?"later":"pause",t("Save for later","Guardar para después","Guardar para depois"),"sg-later");
  const contentId="single-gift-message";
  const check='<svg class="sg-ok" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="currentColor"/><path d="m7 12 3.2 3.1L17 8.6" stroke="#10151a" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"/></svg>';
  const icon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13m0-13C3 8 5-2 10 4l2 4c2-9 11 0 0 0Z"/></svg>';
  const closeIcon='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>';
  const art=color=>'<div class="sg-art">'+renderImg(color)+'</div>';
  function colors(color,welcome=false){
    return '<fieldset class="sg-colors"><legend>'+selectText()+' <span data-sg-picked>'+name(color)+'</span></legend>'+
      available(welcome?"welcome":"gift").map(o=>'<button type="button" data-'+(welcome?"welcome":"sg")+'-color="'+o.code+'" aria-label="'+escape(name(o.code))+'" title="'+escape(name(o.code))+'" aria-pressed="'+(o.code===color)+'"'+(busy?' disabled':'')+
         '><i class="sg-dot sg-'+o.code+'" aria-hidden="true"></i></button>').join("")+'</fieldset>';
  }
  function picked(key){
    const r=state?.[key];
    const choices=available(key);
    return (r?.available&&choices.some(o=>o.code===r.color)?r.color:null)||choices[0]?.code||"red";
  }
  function heading(){
    if(!current())return t("Sign in for a free Base 13","Inicia sesión y recibe una Base 13 gratis","Entre e ganhe uma Base 13 grátis");
    if(state?.welcome)return check+claimed();
    if(state?.welcomeClosed)return t("Sign-in gift used","Regalo de inicio de sesión utilizado","Presente de acesso já usado");
    return label("welcome");
  }
  function welcomeSection(){
    const grant=state?.welcome,color=picked("welcome");
    let controls="";
    if(!current()){
      controls='<button class="cta" type="button" data-member-mode="login">'+t("Sign in to claim","Inicia sesión para canjear","Entre para resgatar")+'</button>'+
        '<button class="pages-quiet" type="button" data-member-mode="register">'+t("Create account","Crear cuenta","Criar conta")+'</button>';
    }else if(grant){
      if(grant.enabled&&grant.available)controls=action("bag",goBag())+'<div class="sg-options">'+action("choose",t("Change color","Cambiar color","Trocar cor"),"sg-later")+manage("welcome")+'</div>';
      else if(available("welcome").length)controls=action("choose",grant.enabled?selectText():add())+(grant.enabled?manage("welcome"):"");
      else controls='<p>'+unsupported()+'</p>'+action("reload",retry())+(grant.enabled?manage("welcome"):"");
    }else if(!state?.welcomeClosed){
      controls=busy||(!state&&!feedback)?'<p role="status">'+waiting()+'</p>':action("reload",retry());
    }
    const note=!current()?t("No code needed. One gift per account.","Sin código. Un regalo por cuenta.","Não precisa de código. Um presente por conta."):
      grant?.enabled&&grant.available?t("In your cart","En tu carrito","No seu carrinho"):
      grant?t("Saved to your account","Guardado en tu cuenta","Salvo na sua conta"):"";
    return '<div class="sg-welcome"><h2 tabindex="-1" class="sg-won">'+heading()+'</h2><div class="sg-card">'+art(color)+
      '<div class="sg-info"><div class="sg-kicker"><b>'+product()+'</b><strong>'+money(0)+'</strong></div>'+
      (note?'<p class="sg-saved">'+note+(grant?.enabled&&grant.available?' · '+name(color):"")+'</p>':"")+
      '<div class="sg-controls">'+controls+'</div></div></div><p class="sg-shipping">'+instruction()+' '+shipping()+'</p></div>';
  }
  function codeSection(){
    const grant=state?.gift,color=selected||picked("gift");
    const summary=grant?(grant.enabled?t("Gift code · In your cart","Código de regalo · En tu carrito","Código de presente · No seu carrinho"):
      t("Gift code · Saved","Código de regalo · Guardado","Código de presente · Salvo")):
      t("Have a gift code?","¿Tienes un código de regalo?","Tem um código de presente?");
    let html="";
    if(!current())html='<p>'+t("Sign in above to redeem a separate code.","Inicia sesión arriba para canjear otro regalo con tu código.","Entre acima para resgatar outro presente com seu código.")+'</p>';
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
        '<input id="single-gift-code" type="text" inputmode="numeric" maxlength="8" minlength="8" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-describedby="'+contentId+'" placeholder="•••• ••••" '+(busy?"disabled":"")+'>'+
        action("hold",t("Redeem & add to cart","Canjear y agregar al carrito","Resgatar e adicionar ao carrinho"));
      html='<div class="sg-card sg-code-card">'+art(color)+'<div class="sg-info"><div class="sg-kicker"><b>'+product()+'</b><strong>'+money(0)+'</strong></div>'+
        (available().length?colors(color):"")+'<div class="sg-controls">'+controls+'</div></div></div>';
    }
    return '<details class="sg-code"'+(codeExpanded?" open":"")+'><summary>'+icon+'<span>'+summary+'</span><i aria-hidden="true"></i></summary>'+html+'</details>';
  }
  function body(){
    return welcomeSection()+codeSection()+'<span class="sg-note" id="'+contentId+'" tabindex="-1" role="status" aria-live="polite">'+escape(feedback)+'</span>';
  }
  function page(lead){
    return lead(title(),"")+'<section data-free-gift aria-label="'+title()+'">'+body()+'</section>';
  }
  function account(link){
    return '<div class="sg-account" data-sg-account>'+link("free-figures",title()+" →","pages-more")+'<span role="status"></span></div>';
  }
  function paint(){
    const field=box();
    if(field){
      const prev=field.querySelector(".sg-code");
      if(prev)codeExpanded=prev.open;
      field.innerHTML=body();
    }
    const acct=content.querySelector("[data-sg-account] span");
    if(acct)acct.textContent=current()?["welcome","gift"].filter(k=>state?.[k]).map(k=>label(k)+" · "+(state[k].enabled?name(state[k].color):t("Saved","Guardado","Salvo"))).join(" / "):"";
  }
  function dismiss(restore=true){
    offerPending=false;
    if(!modal)return;
    const old=modal;modal=null;
    if(old.open)old.close();
    old.remove();
    if(restore)(originFocus?.isConnected?originFocus:box()?.querySelector(".sg-won"))?.focus({preventScroll:true});
    originFocus=null;
  }
  function pop(){
    if(!box()||!current()||!state?.welcome||!available("welcome").length||busy||modal)return;
    if(dialog.open){offerPending=true;return}
    offerPending=false;
    const d=document.createElement("dialog");
    if(typeof d.showModal!=="function")return;
    originFocus=box().querySelector('[data-sg="choose"]');
    modal=d;d.id="sg-welcome-modal";d.setAttribute("aria-labelledby","sg-popup-title");
    popupColor=picked("welcome");
    d.innerHTML='<div class="sg-popup"><button type="button" class="sg-x" data-sg="dismiss" aria-label="'+t("Close","Cerrar","Fechar")+'">'+closeIcon+'</button>'+
      '<div class="sg-badge">'+icon+label("welcome")+'</div><h2 id="sg-popup-title" tabindex="-1">'+claimed()+'</h2>'+
      art(popupColor)+'<div class="sg-kicker"><b>'+product()+'</b><strong>'+money(0)+'</strong></div>'+colors(popupColor,true)+
      '<p class="sg-shipping">'+instruction()+'</p><div role="status" class="sg-note" data-sg-status></div>'+
      action("add-welcome",state.welcome.enabled?t("Update color","Actualizar color","Atualizar cor"):add(),"cta wide")+
      action("dismiss",t("Maybe later","Quizá después","Agora não"),"sg-later")+'</div>';
    document.body.appendChild(d);
    d.addEventListener("close",()=>{if(modal===d)dismiss()});
    d.addEventListener("cancel",e=>{e.preventDefault();dismiss()});
    d.addEventListener("click",e=>{if(e.target===d)dismiss()});
    d.showModal();
    d.querySelector("#sg-popup-title").focus({preventScroll:true});
  }
  dialog.addEventListener("close",()=>{if(offerPending)queueMicrotask(pop)});
  function refresh(){
    paint();
    if(dialog.open&&panel.querySelector(".inner.checkout"))api.reviewBag();
    else api.refreshBag();
  }
  function status(message){
    feedback=message;
    const target=box()?.querySelector("#"+contentId);
    if(target)target.textContent=message;
    for(const x of document.querySelectorAll("[data-sg-status]"))x.textContent=message;
  }
  function fail(kind){
    switch(kind){
      case "invalid":return t("Check your 8-digit gift code.","Revisa tu código de 8 dígitos.","Confira o código de 8 dígitos.");
      case "login":return t("Sign in again.","Inicia sesión de nuevo.","Entre novamente.");
      case "retry":return t("Too many tries. Please wait 15 minutes.","Demasiados intentos. Espera 15 minutos.","Muitas tentativas. Aguarde 15 minutos.");
      case "color":case "selection":return unsupported();
      case "changed":return t("Your gift changed. Refresh to see it.","Tu regalo cambió. Actualiza la página.","Seu presente mudou. Atualize a página.");
      default:return t("Your gift could not be checked. Please retry.","No pudimos consultar tu regalo. Intenta de nuevo.","Não foi possível consultar seu presente. Tente novamente.");
    }
  }
  function reset(){
    dismiss(false);version++;controller?.abort();controller=null;busy=false;state=null;
    selected=last=feedback=reviewText=checkedBill=popupColor="";asked=codeExpanded=false;
    const field=box()?.querySelector("input");if(field)field.value="";
  }
  async function send(action,data={},snapshot=""){
    if(!current()||busy)return;
    const id=++version,market=currency();
    const c=controller=new AbortController(),timer=setTimeout(()=>c.abort(),9500);
    busy=true;feedback=reviewText="";
    let changed=false;
    if(action!=="review")paint();
    else{status(waiting());feedback=""}
    if(modal)for(const b of modal.querySelectorAll("[data-welcome-color],[data-sg=add-welcome]"))b.disabled=true;
    try{
      const res=await fetch("/api/preview-member/shop/single-gift/"+action,{method:"POST",credentials:"same-origin",cache:"no-store",
        referrerPolicy:"no-referrer",redirect:"error",signal:c.signal,headers:{"Content-Type":"application/json","X-M13-Service":"1"},
        body:JSON.stringify({currency:market,...data})});
      const json=await res.json();
      if(id!==version||!current()||market!==currency())return;
      if(!res.ok){
        feedback=fail(json?.error);
        if(json?.error==="login"||json?.error==="changed"){state=null;dismiss(false)}
      }else if(action==="review"){
        if(snapshot===checkedBill){
          const expected=currentBill(),wanted=included().map(k=>"new-squad-base~"+state[k].color);
          const items=json.items||[json.item];
          if(!expected||json.checkout!==false||json.currency!==market||items.length!==wanted.length||
            items.some((r,i)=>r?.quantity!==1||r.amount!==0||r.id!==wanted[i])||
            json.total!==expected.total||json.subtotal!==expected.subtotal||json.shipping!==expected.shipping)feedback=unsupported();
          else reviewText=t("Reservation and totals checked. ","Reserva y totales revisados. ","Reserva e totais conferidos. ")+pending();
        }
      }else if(json.currency===market&&Array.isArray(json.available)){
        state=json;
        if(action==="welcome"&&json.welcomeNew&&json.welcome&&!json.welcome.enabled)offerPending=true;
        if(action==="welcome-change"||action==="change"||action==="hold")changed=true;
        if(action!=="welcome-change"||!available().some(o=>o.code===selected))selected=picked("gift");
      }else feedback=fail("unavailable");
    }catch{if(id===version)feedback=fail("unavailable")}
    finally{
      clearTimeout(timer);
      if(id===version){
        busy=false;controller=null;
        if(action==="review"&&state){status(feedback||reviewText||pending())}
        else{
          if(changed&&action==="welcome-change")dismiss(false);
          refresh();
          if(modal){
            for(const b of modal.querySelectorAll("[data-welcome-color],[data-sg=add-welcome]"))b.disabled=false;
            if(feedback)status(feedback);
          }
          if(changed&&action==="welcome-change")box()?.querySelector(".sg-won")?.focus({preventScroll:true});
          if(action==="hold"||action==="change")box()?.querySelector(feedback?"#"+contentId:".sg-code [data-sg=bag], .sg-code [data-sg=resume]")?.focus({preventScroll:true});
          if(action==="status"&&state)sync();
          if(offerPending)pop();
        }
      }
    }
  }
  function sync(){
    const tag=current()?currency():"";
    if(!box())dismiss(false);
    if(!tag){
      if(last||state||controller){reset();paint();queueMicrotask(refresh)}
      return;
    }
    if(last!==tag){reset();last=tag}
    if(busy)return;
    if(box()&&!asked&&!state?.welcome&&!state?.welcomeClosed){
      asked=true;void send("welcome");
    }else if(!state&&!feedback)void send("status");
  }
  function change(key,enabled){
    const grant=state?.[key];
    if(!grant)return;
    const color=enabled?(key==="welcome"?popupColor:selected):grant.color;
    void send(key==="welcome"?"welcome-change":"change",{revision:grant.revision,enabled,color});
  }
  function submit(){
    const input=box()?.querySelector("#single-gift-code");
    if(!input||busy||!current())return;
    const value=input.value;input.value="";
    if(!/^0[0-9]{7}$/.test(value)){status(fail("invalid"));input.focus();return}
    void send("hold",{code:value,color:selected});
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
    const lines=[...paid.payload.lines,...included().map(k=>[k==="welcome"?"!welcome-gift":"!single-gift",1])];
    const line=(label,value,cls="")=>'<div class="bill '+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>';
    const fee=calc.shipping===null?unknown():money(calc.shipping/100);
    const totals=solo?'<div class="totals">'+line("Subtotal",money(0))+
      line(t("Shipping target","Envío previsto","Frete previsto"),fee,"shipping-bill")+
      line(t("Estimated total","Total estimado","Total estimado")+" · "+currency(),fee,"grand")+'</div>':paid.totals;
    const stamp=JSON.stringify([currency(),included().map(k=>[k,state[k].revision]),paid.payload.lines,paid.payload.subtotal,paid.payload.total]);
    if(checkedBill!==stamp){checkedBill=stamp;reviewText=feedback=""}
    return {...paid,payload:{...paid.payload,lines,...calc},totals,giftOnly:solo,hasGift:true};
  }
  const row=key=>{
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
    void send("review",{revision:state.gift?.enabled?state.gift.revision:null,welcomeRevision:state.welcome?.enabled?state.welcome.revision:null,paid:request},checkedBill);
  }
  function controls(bill){
    if(bill.giftPending)return '<div class="sg-check">'+(busy?waiting():action("reload",retry()))+'<p data-sg-status role="status">'+escape(feedback)+'</p></div>';
    return '<div class="sg-check">'+action("review",t("Review gift & shipping","Revisar regalo y envío","Conferir presente e frete"),"cta wide")+
      '<p data-sg-status role="status">'+escape(feedback||reviewText||(included().every(k=>state[k].available)?pending():unsupported()))+'</p></div>';
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest?.("[data-sg],[data-sg-color],[data-welcome-color]");
    if(!b)return;
    if(b.dataset.sg==="dismiss"){dismiss();return}
    if(busy||!current())return;
    const isWelcome=!!b.dataset.welcomeColor;
    const color=b.dataset.welcomeColor||b.dataset.sgColor;
    if(color&&available(isWelcome?"welcome":"gift").some(c=>c.code===color)){
      const root=isWelcome?modal:box()?.querySelector(".sg-code");
      if(!root)return;
      if(isWelcome)popupColor=color;
      else selected=color;
      for(const a of root.querySelectorAll("[data-sg-color],[data-welcome-color]"))a.setAttribute("aria-pressed",String(a===b));
      root.querySelector(".sg-art").innerHTML=renderImg(color);
      root.querySelector("[data-sg-picked]").textContent=name(color);
      status("");
      if(!isWelcome&&state.gift){paint();box()?.querySelector('[data-sg-color="'+selected+'"]')?.focus({preventScroll:true})}
    }else if(b.dataset.sg==="choose")pop();
    else if(b.dataset.sg==="add-welcome")change("welcome",true);
    else if(b.dataset.sg==="later")change("welcome",false);
    else if(b.dataset.sg==="hold")submit();
    else if(b.dataset.sg==="bag")api.reviewBag();
    else if(b.dataset.sg==="resume")change("gift",true);
    else if(b.dataset.sg==="pause")change("gift",false);
    else if(b.dataset.sg==="reload"){last="";sync()}
    else if(b.dataset.sg==="review")review();
  });
  document.addEventListener("keydown",e=>{
    if(e.target.id==="single-gift-code"&&e.key==="Enter"&&!e.isComposing&&!e.repeat){e.preventDefault();submit()}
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
.sg-controls .cta,.sg-check .cta,#sg-welcome-modal .cta{display:flex;align-items:center;justify-content:center;width:100%;padding:13px 15px;min-height:48px;font-size:16px;white-space:normal;text-align:center}
.sg-controls input{min-height:52px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;background:var(--surface);color:var(--ink);padding:12px;border:1px solid var(--line);border-radius:12px;text-align:center;font:660 19px/1.3 ui-monospace,monospace;letter-spacing:.18em}
.sg-card :focus-visible,.sg-line :focus-visible,.sg-check :focus-visible,.sg-code summary:focus-visible,#sg-welcome-modal button:focus-visible{outline:3px solid currentColor;outline-offset:2px}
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
#sg-welcome-modal{box-sizing:border-box;position:fixed;margin:auto;padding:0;inset:0;width:min(420px,calc(100vw - 28px));max-width:none;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:24px;background:var(--surface);color:var(--ink);box-shadow:0 18px 85px #0006}
#sg-welcome-modal::backdrop{background:#02040bd9}
.sg-popup{position:relative;display:flex;flex-direction:column;align-items:stretch;padding:20px clamp(16px,5vw,24px) 10px}
.sg-x{position:absolute;top:7px;right:7px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%}
.sg-x:hover{background:#8882}
.sg-badge{color:var(--hot);font-size:13px;font-weight:750;display:flex;align-items:center;gap:9px;padding-right:36px}
#sg-popup-title{font-size:clamp(23px,6.4vw,29px);margin:12px 0 16px;outline:none}
.sg-popup .sg-art{margin-bottom:16px}
.sg-popup .sg-picture{height:clamp(105px,25dvh,210px)}
.sg-popup .sg-kicker{font-size:17px}
.sg-popup .sg-shipping{margin:0}
#sg-welcome-modal .cta{margin-top:15px}
@media(max-width:700px){
 .sg-won{margin-bottom:15px;font-size:clamp(21px,5.8vw,27px)}
 .sg-welcome .sg-card{grid-template-columns:minmax(82px,32%) minmax(0,1fr);gap:14px}
 .sg-welcome .sg-picture{height:clamp(135px,38vw,185px)}
 .sg-welcome .sg-kicker{display:grid;gap:4px}
 .sg-welcome .sg-saved{font-size:13px}
 .sg-welcome .sg-controls{gap:3px}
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
 #sg-welcome-modal .cta{margin-top:9px}
}
@media(prefers-reduced-motion:no-preference){
 #sg-welcome-modal[open]{animation:sg-enter .2s ease-out}
 @keyframes sg-enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
}
`;
// Add the gift line only to the display projection. It never enters the paid
// map, promo optimizer, saved cart, analytics or ordinary Shopify payload.
export function installPreviewGift(page){
  const hooks=[
    ['const practice={};','const single=('+singleGiftPanel.toString()+')({api,core,content,escape});const practice={};'],
    ['album=cardGallery({tr,link,lead,content,rewardPanel:gift,flags:gift?flags:{}});',
      'album=cardGallery({tr,link,lead:()=>\'<h2 class="sg-lessons">\'+tr("Collectible cards and other rewards","Tarjetas y otras recompensas","Cartões e outras recompensas")+\'</h2>\',content,rewardPanel:gift,flags:gift?flags:{}});'],
    ["return album.html();","return single.page(lead)+album.html();"],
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
     'function bagRow([id,q],held=false,plan=planBag(),allocations){if(id==="!single-gift"||id==="!welcome-gift")return ext.singleGift.row(id==="!single-gift"?"gift":"welcome");'],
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
  return page.replace("</head>",()=>"<style>"+giftStyle+"</style></head>");
}
