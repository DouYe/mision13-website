// Mounted only on the preview hostname when an isolated test grant exists.
// The entered number lives only in the input and one same-origin POST.
function singleGiftPanel({api,core,content,escape}){
  // This facility accepts only the zero-prefixed rehearsal code. It uses
  // its own account check, independent of analytics and owner flags.
  const {tr:t,setup,panel,dialog,money,currency}=api;
  const title=()=>t("Free Gift","Regalo gratis","Presente grátis");
  const product=()=>t("Base 13 · Assembled","Base 13 · Armada","Base 13 · Montada");
  const instruction=()=>t("One physical Base 13 figure, assembled without a stand. The figure is free. Shipping is separate.",
    "Una figura física Base 13 armada, sin soporte. La figura es gratis. El envío se cobra aparte.",
    "Uma figura física Base 13 montada, sem suporte. A figura é grátis. O frete é cobrado à parte.");
  const selectText=()=>t("Choose a color","Elige un color","Escolha uma cor");
  const goBag=()=>t("View bag","Ver bolsa","Ver sacola");
  const retry=()=>t("Try again","Volver a intentar","Tentar de novo");
  const shipping=()=>t("Gift only · US shipping target US$6.50. With other items, shipping is calculated once for the order.",
    "Solo regalo · Envío previsto a EE. UU. de US$6.50. Con más productos, el envío se calcula una sola vez.",
    "Só o presente · Frete previsto para os EUA de US$6,50. Com outros itens, o frete é calculado uma vez por pedido.");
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
  const attached=()=>current()&&state?.gift?.enabled===true;
  const needsCheck=()=>current()&&!state;
  const available=()=>options.filter(o=>!state||state.available.includes(o.code));
  const action=(value,text,cls="cta")=>'<button type="button" class="'+cls+'" data-sg="'+value+'"'+(busy?' disabled':'')+'>'+text+'</button>';
  const manage=()=>action("pause",t("Save for later","Guardar para después","Guardar para depois"),"sg-later");
  const contentId="single-gift-message";
  function body(){
    const grant=state?.gift;
    const color=selected||grant?.color||available()[0]?.code||"red";
    const ready=current()&&state&&!state.closed;
    let controls="";
    if(!current()){
      controls='<button class="cta" type="button" data-member-mode="login">'+t("Sign in to claim","Inicia sesión para canjear","Entre para resgatar")+'</button>'+
        '<button class="pages-quiet" type="button" data-member-mode="register">'+t("Create account","Crear cuenta","Criar conta")+'</button>';
    }else if(!state)controls=busy?'<p role="status">'+waiting()+'</p>':action("reload",retry());
    else if(state.closed)controls='<p>'+t("This gift is closed.","Este regalo ya se cerró.","Este presente foi encerrado.")+'</p>';
    else if(grant){
      controls='<strong class="sg-owned">'+t("Saved to your account","Guardado en tu cuenta","Salvo na sua conta")+'</strong>';
      if(!grant.available)controls+='<p>'+unsupported()+'</p>';
      if(grant.enabled&&grant.color===color&&grant.available)controls+=action("bag",goBag());
      else if(available().length)controls+=action("resume",grant.enabled?t("Update color","Actualizar color","Atualizar cor"):
        t("Add gift to bag","Agregar regalo a la bolsa","Adicionar presente à sacola"));
      if(grant.enabled)controls+=manage();
    }else if(!available().length)controls=action("reload",retry());
    else controls='<label for="single-gift-code">'+t("8-digit gift code","Código de regalo de 8 dígitos","Código de 8 dígitos")+'</label>'+
      '<input id="single-gift-code" type="text" inputmode="numeric" maxlength="8" minlength="8" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-describedby="'+contentId+'" placeholder="•••• ••••" '+(busy?"disabled":"")+'>'+
      action("hold",t("Add my free figure","Agregar mi figura gratis","Adicionar minha figura grátis"));
    const chooser=ready&&available().length?'<fieldset class="sg-colors"><legend>'+selectText()+'</legend>'+
      available().map(o=>'<button type="button" data-sg-color="'+o.code+'" aria-pressed="'+(o.code===color)+'"'+(busy?' disabled':'')+
         '><i class="sg-dot sg-'+o.code+'" aria-hidden="true"></i>'+name(o.code)+'</button>').join("")+'</fieldset>':"";
    return '<div class="sg-art">'+renderImg(color)+'</div><div class="sg-info"><div class="sg-kicker"><b>'+product()+'</b><strong>'+money(0)+'</strong></div>'+
      chooser+'<div class="sg-controls">'+controls+'</div><span class="sg-note" id="'+contentId+'" tabindex="-1" role="status" aria-live="polite">'+escape(feedback)+'</span>'+
      '<p class="sg-shipping">'+shipping()+'</p></div>';
  }
  function page(lead){
    return lead(title(),instruction())+'<section data-free-gift class="sg-card" aria-label="'+title()+'">'+body()+'</section>';
  }
  function account(link){
    return '<div class="sg-account" data-sg-account>'+link("free-figures",title()+" →","pages-more")+'<span role="status"></span></div>';
  }
  function paint(){
    const field=box();
    if(field)field.innerHTML=body();
    const acct=content.querySelector("[data-sg-account] span");
    if(acct)acct.textContent=current()&&state?.gift?"1 × "+product()+" · "+name(state.gift.color)+" · "+money(0):"";
  }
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
      case "invalid":return t("Check your 8-digit preview code.","Revisa tu código de prueba de 8 dígitos.","Confira o código de prévia de 8 dígitos.");
      case "login":return t("Sign in again.","Inicia sesión de nuevo.","Entre novamente.");
      case "retry":return t("Too many tries. Please wait 15 minutes.","Demasiados intentos. Espera 15 minutos.","Muitas tentativas. Aguarde 15 minutos.");
      case "color":case "selection":return unsupported();
      case "changed":return t("Your gift changed. Refresh to see it.","Tu regalo cambió. Actualiza la página.","Seu presente mudou. Atualize a página.");
      default:return t("Your gift could not be checked. Please retry.","No pudimos consultar tu regalo. Intenta de nuevo.","Não foi possível consultar seu presente. Tente novamente.");
    }
  }
  function reset(){
    version++;controller?.abort();controller=null;busy=false;state=null;
    selected=last=feedback=reviewText=checkedBill="";
    const field=box()?.querySelector("input");if(field)field.value="";
  }
  async function send(action,data={},snapshot=""){
    if(!current()||busy)return;
    const id=++version,market=currency();
    const c=controller=new AbortController(),timer=setTimeout(()=>c.abort(),9500);
    busy=true;feedback=reviewText="";
    if(action!=="review")paint();
    else{status(waiting());feedback=""}
    try{
      const res=await fetch("/api/preview-member/shop/single-gift/"+action,{method:"POST",credentials:"same-origin",cache:"no-store",
        referrerPolicy:"no-referrer",redirect:"error",signal:c.signal,headers:{"Content-Type":"application/json","X-M13-Service":"1"},
        body:JSON.stringify({currency:market,...data})});
      const json=await res.json();
      if(id!==version||!current()||market!==currency())return;
      if(!res.ok){
        feedback=fail(json?.error);
        if(json?.error==="login"||json?.error==="changed"){state=null;last=""}
      }else if(action==="review"){
        if(snapshot===checkedBill&&json.currency===market&&json.item?.quantity===1&&json.item.amount===0&&json.checkout===false){
          const expected=currentBill();
          if(!expected||json.total!==expected.total||json.subtotal!==expected.subtotal||json.shipping!==expected.shipping)feedback=unsupported();
          else reviewText=t("Reservation and totals checked. ","Reserva y totales revisados. ","Reserva e totais conferidos. ")+pending();
        }
      }else if(json.currency===market&&Array.isArray(json.available)){
        state=json;selected=(state.gift?.available?state.gift.color:null)||available()[0]?.code||"";
      }else feedback=fail("unavailable");
    }catch{if(id===version)feedback=fail("unavailable")}
    finally{
      clearTimeout(timer);
      if(id===version){
        busy=false;controller=null;
        if(action==="review"&&state){status(feedback||reviewText||pending())}
        else{
          refresh();
          if(action==="hold"||action==="change")box()?.querySelector(feedback?"#"+contentId:"[data-sg=bag], [data-sg=resume]")?.focus({preventScroll:true});
        }
      }
    }
  }
  function sync(){
    const tag=current()?currency():"";
    if(!tag){
      if(last||state||controller){reset();paint();queueMicrotask(refresh)}
      return;
    }
    if(last===tag)return;
    reset();last=tag;void send("status");
  }
  function change(enabled){
    if(!state?.gift)return;
    void send("change",{revision:state.gift.revision,enabled,color:enabled?selected:state.gift.color});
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
    const shipping=solo?(currency()==="USD"?650:null):payload.shipping;
    return {subtotal:payload.subtotal,shipping,total:shipping===null?null:payload.subtotal+shipping};
  }
  const currentBill=()=>attached()?summary(api.currentBill()):null;
  function decorate(paid){
    if(!attached()&&!needsCheck())return paid;
    if(!attached())return {...paid,giftPending:true};
    const calc=summary(paid),solo=!paid.payload.lines.length;
    const lines=[...paid.payload.lines,["!single-gift",1]];
    const line=(label,value,cls="")=>'<div class="bill '+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>';
    const fee=calc.shipping===null?unknown():money(calc.shipping/100);
    const totals=solo?'<div class="totals">'+line("Subtotal",money(0))+
      line(t("Shipping target","Envío previsto","Frete previsto"),fee,"shipping-bill")+
      line(t("Estimated total","Total estimado","Total estimado")+" · "+currency(),fee,"grand")+'</div>':paid.totals;
    const stamp=JSON.stringify([currency(),state.gift.revision,paid.payload.lines,paid.payload.subtotal,paid.payload.total]);
    if(checkedBill!==stamp){checkedBill=stamp;reviewText=feedback=""}
    return {...paid,payload:{...paid.payload,lines,...calc},totals,giftOnly:solo,hasGift:true};
  }
  const row=()=>{
    const c=state.gift.color;
    return '<article class="sg-line">'+renderImg(c)+'<div><strong>'+title()+' · '+product()+'</strong><small>1 × '+name(c)+'</small>'+manage()+'</div><strong>'+money(0)+'</strong></article>';
  };
  function review(){
    const paid=api.currentBill();
    if(!attached()||!state.gift.available||paid.held?.length){status(unsupported());return}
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
    void send("review",{revision:state.gift.revision,paid:request},checkedBill);
  }
  function controls(bill){
    if(bill.giftPending)return '<div class="sg-check">'+(busy?waiting():action("reload",retry()))+'<p data-sg-status role="status">'+escape(feedback)+'</p></div>';
    return '<div class="sg-check">'+action("review",t("Review gift & shipping","Revisar regalo y envío","Conferir presente e frete"),"cta wide")+
      '<p data-sg-status role="status">'+escape(feedback||reviewText||(state.gift.available?pending():unsupported()))+'</p></div>';
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest?.("[data-sg],[data-sg-color]");
    if(!b||busy||!current())return;
    if(b.dataset.sgColor&&available().some(c=>c.code===b.dataset.sgColor)){
      selected=b.dataset.sgColor;
      for(const a of box().querySelectorAll("[data-sg-color]"))a.setAttribute("aria-pressed",String(a.dataset.sgColor===selected));
      box().querySelector(".sg-art").innerHTML=renderImg(selected);
      if(state.gift){paint();box()?.querySelector('[data-sg-color="'+selected+'"]')?.focus({preventScroll:true})}
    }else if(b.dataset.sg==="hold")submit();
    else if(b.dataset.sg==="bag")api.reviewBag();
    else if(b.dataset.sg==="resume")change(true);
    else if(b.dataset.sg==="pause")change(false);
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
.page-free-figures .sg-card{display:grid;align-items:center;grid-template-columns:minmax(220px,0.9fr) minmax(0,1.1fr);gap:clamp(16px,3vw,36px);padding:0 0 32px;border-bottom:1px solid var(--line);margin-bottom:32px}
.sg-art{display:grid;place-items:center;overflow:hidden;border-radius:18px;background:#08090d}
.sg-picture{display:block;max-width:100%;object-fit:contain;object-position:center}
.sg-art .sg-picture{width:100%;height:clamp(220px,42svh,390px)}
.sg-kicker{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:clamp(17px,1.9vw,21px);line-height:1.2}
.sg-kicker strong,.sg-line>strong{color:var(--ink);font-variant-numeric:tabular-nums}
.sg-colors{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0;padding:0;min-width:0;border:0}
.sg-colors legend,.sg-info label{padding:0 0 6px;font-size:14px;font-weight:660}
.sg-colors button{display:inline-flex;align-items:center;gap:7px;border-radius:28px;background:var(--surface);color:var(--ink);padding:8px 12px;border:1px solid var(--line);font-size:14px;min-height:44px}
.sg-colors [aria-pressed=true]{border-color:currentColor;box-shadow:0 0 0 1px currentColor}
.sg-dot{display:block;width:15px;height:15px;border-radius:50%;border:1px solid #888a}
.sg-red{background:#ec253b}.sg-blue{background:#295cf2}.sg-black{background:#0c0c0d}.sg-white{background:#fafafa}.sg-green{background:#11ad5f}.sg-yellow{background:#ffc831}
.sg-controls{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;margin-top:14px}
.sg-controls .cta,.sg-check .cta{width:100%;padding:13px 15px;min-height:48px;font-size:15px}
.sg-controls input{min-height:52px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;background:var(--surface);color:var(--ink);padding:12px;border:1px solid var(--line);border-radius:12px;letter-spacing:.26em;text-align:center;font:660 19px/1.3 ui-monospace,monospace}
.sg-card :focus-visible,.sg-line :focus-visible,.sg-check :focus-visible{outline:3px solid currentColor;outline-offset:3px}
.sg-shipping,.sg-check p,.sg-account span,.sg-note{display:block;margin:10px 0 0;color:var(--muted);font-size:13px;line-height:1.5;overflow-wrap:anywhere}
.sg-check p{margin-bottom:12px}.sg-note{color:var(--ink)}.sg-note:empty{display:none}
.sg-line{display:grid;align-items:start;grid-template-columns:52px minmax(0,1fr) auto;gap:10px;padding:15px 0 6px;border-bottom:1px solid var(--line);font-size:13px;line-height:1.36;text-align:left}
.sg-line .sg-picture{width:52px;height:68px;border-radius:8px;background:#090a0e}
.sg-line small{display:block;font-size:12px;margin-top:4px;color:var(--muted)}
.sg-later{background:none;border:0;min-height:44px;color:var(--muted);font-size:13px;text-decoration:underline;cursor:pointer;padding:4px 0}
.sg-account{margin:24px 0}.sg-lessons{margin:30px 0 16px}
@media(max-width:700px){.page-free-figures .sg-card{grid-template-columns:minmax(0,1fr);gap:14px}.sg-art .sg-picture{height:clamp(140px,24svh,232px)}
.sg-kicker{font-size:17px}.sg-colors{margin:14px 0;gap:7px}.sg-colors button{padding:6px 10px}
.sg-controls{margin-top:10px}.sg-line{grid-template-columns:42px minmax(0,1fr) auto}.sg-line .sg-picture{width:42px;height:56px}}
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
    ['count+=ext?.legendShelf?.lab?.count()||0;', 'count+=ext?.legendShelf?.lab?.count()||0;if(ext?.singleGift?.attached())count++;'],
    ['function bagRow([id,q],held=false,plan=planBag(),allocations){',
     'function bagRow([id,q],held=false,plan=planBag(),allocations){if(id==="!single-gift")return ext.singleGift.row();'],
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
