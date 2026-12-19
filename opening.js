(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const copy = {
    login:["Sign in","Entrar"],
    eyebrow:["PARENTS & COLLECTORS","PARA FAMILIAS Y COLECCIONISTAS"],
    heading:["Be there on day one","Entérate el primer día"],
    intro:["One email when the shop opens. No account needed.","Un solo correo cuando abra la tienda. No necesitas una cuenta."],
    accountEyebrow:["STORE ACCOUNT","CUENTA DE LA TIENDA"],
    accountHeading:["Your MISIÓN13 account","Tu cuenta MISIÓN13"],
    accountIntro:["Sign in or create your account on Shopify. The shop is still closed.","Entra o crea tu cuenta en Shopify. La tienda aún no abre."],
    minor:["You can still save figures on this device. Ask a parent or guardian for help with an alert or account.","Puedes seguir guardando figuras en este dispositivo. Para el aviso o la cuenta, pide ayuda a una persona adulta."],
    browse:["Explore figures","Ver figuras"],
    mail:["Email address","Correo electrónico"],
    consent:["I’m 18 or older and want one email from MISIÓN13 when the shop opens.","Tengo 18 años o más y quiero recibir un correo de MISIÓN13 cuando abra la tienda."],
    send:["Notify me","Avisarme"],
    privacy:["Privacy","Privacidad"],
    accountPrivacy:["Privacy and data deletion","Privacidad y eliminación de datos"],
    cancel:["Cancel this alert by email","Cancelar el aviso por correo"],
    enter:["Sign in with Google, Shop or email","Entrar con Google, Shop o correo"],
    more:["Only see Shop? Select “More sign-in options” for Google or email.","¿Solo ves Shop? Elige «Más opciones para iniciar sesión» para usar Google o tu correo."],
    host:["Signing in won’t subscribe you to the opening alert.","Iniciar sesión no activa el aviso de apertura."],
    invalid:["Check your email address and try again.","Revisa tu correo electrónico e inténtalo otra vez."],
    unchecked:["Please confirm that you want the opening email.","Confirma que quieres recibir el aviso de apertura."],
    busy:["Saving…","Guardando…"],
    saved:["You’re on the list. We’ll send one email when the shop opens.","Ya estás en la lista. Te enviaremos un correo cuando abra la tienda."],
    again:["We couldn’t confirm your signup. Try again in a minute.","No pudimos confirmar el registro. Inténtalo de nuevo en un minuto."],
    later:["Please try again in 10 minutes.","Inténtalo de nuevo en 10 minutos."]
  };
  const en = ()=>document.documentElement.lang==="en";
  const label = key=>copy[key][en()?0:1];
  const form=$("join-form"), email=$("notice-email"), consent=$("consent");
  let result="", sending=false;
  // Respect a previous browse-only choice in this tab. Never infer adult consent from a login.
  function browseOnly(){
    try { return sessionStorage.getItem("m13_browse_only")==="1"; } catch { return false; }
  }
  function render(){
    const limited=browseOnly();
    document.querySelectorAll("[data-opening]").forEach(el=>{el.textContent=label(el.dataset.opening)});
    document.querySelectorAll("[data-customer-account]").forEach(link=>{
      const portal=new URL(link.href);
      portal.search="?locale="+(en()?"en":"es");
      link.href=portal.href;
      link.hidden=limited;
    });
    $("top-account").setAttribute("aria-label",label("login"));
    $("top-account").title=label("enter");
    $("launch").hidden=$("account").hidden=limited;
    $("minor-message").hidden=!limited;
    document.querySelector(".join-link").hidden=limited;
    form.hidden=limited||result==="saved";
    $("notice-submit").disabled=email.disabled=consent.disabled=sending;
    form.setAttribute("aria-busy",String(sending));
    $("notice-submit").textContent=label(sending?"busy":"send");
    $("manage-notice").hidden=limited||result!=="saved";
    const feedback=$("signup-message");
    feedback.textContent=limited||!result?"":label(result);
    feedback.classList.toggle("bad",!!result&&result!=="saved");
    email.setAttribute("aria-invalid",String(result==="invalid"));
    consent.setAttribute("aria-invalid",String(result==="unchecked"));
  }
  function clearEntry() {
    form.reset();
    email.value="";
    consent.checked=false;
    if(result!=="saved") result="";
  }
  function focusSection(){
    if (location.hash !== "#launch" && location.hash !== "#account") return;
    const section=browseOnly() ? $("minor-message") : $(location.hash.slice(1));
    section.scrollIntoView({block:"start",behavior:"instant"});
  }
  form.addEventListener("input",()=>{if(!sending && result && result!=="saved"){result=""; render()}});
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(browseOnly() || sending || result==="saved")return;
    email.value=email.value.trim();
    if(!email.checkValidity()) {result="invalid";render();email.focus();return}
    if(!consent.checked){result="unchecked";render();consent.focus();return}
    const body=JSON.stringify({email:email.value,adult:consent.checked,lang:en()?"en":"es",consent:"shop-opening-v1"});
    sending=true;result="";render();
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),28000);
    try{
      const response=await fetch("/api/launch/join",{
        method:"POST",mode:"same-origin",cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"strict-origin",
        headers:{"Content-Type":"application/json"},body,signal:controller.signal
      });
      const data=await response.json();
      if(response.status===200 && data.result==="saved"){
        result="saved";
        clearEntry();
      }else result=response.status===429?"later":response.status===400?"invalid":"again";
    } catch {result="again"}
    finally {
      clearTimeout(timer); sending=false;render();
      if(form.contains(document.activeElement) || location.hash==="#launch") $("signup-message").focus({preventScroll:true});
    }
  });
  window.addEventListener("pagehide",clearEntry);
  window.addEventListener("pageshow",e=>{if(e.persisted){clearEntry();render()}});
  window.addEventListener("m13language",render);
  window.addEventListener("hashchange",focusSection);
  render();
  $("shop-tools").hidden=false;
  // The product grid above these anchors is populated synchronously by teaser.js.
  requestAnimationFrame(focusSection);
})();
