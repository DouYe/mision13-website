(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const copy = {
    login:["Sign in","Iniciar sesión"],
    eyebrow:["PARENTS & COLLECTORS","PARA FAMILIAS Y COLECCIONISTAS"],
    heading:["Be there on day one","Entérate el primer día"],
    intro:["Get one email when the shop opens. No account needed.","Recibe un solo correo cuando abra la tienda. No necesitas una cuenta."],
    accountHeading:["Your MISIÓN13 account","Tu cuenta MISIÓN13"],
    accountIntro:["Choose Google, Shop or email on the next page. The shop is still closed.","En la siguiente página, elige Google, Shop o tu correo. La tienda sigue cerrada."],
    hint:["Your wishlist stays in this browser. Saving a figure doesn’t reserve it.","Tu lista se queda en este navegador. Guardar una figura no la reserva."],
    modes:["Shop options","Opciones de la tienda"],
    alert:["Launch alert","Aviso de apertura"],
    account:["My account","Mi cuenta"],
    age:["What’s your age range?","¿Cuál es tu rango de edad?"],
    ageNote:["Your age range is checked on this device only.","Tu rango de edad se comprueba solo en este navegador."],
    choose:["Select a range","Elige un rango"],
    junior:["Under 13","Menos de 13"],
    next:["Continue","Continuar"],
    minor:["You can still save figures on this device. Ask a parent or guardian for help with an alert or account.","Puedes seguir guardando figuras en este dispositivo. Para el aviso o la cuenta, pide ayuda a una persona adulta."],
    browse:["Explore figures","Ver figuras"],
    mail:["Email address","Correo electrónico"],
    consent:["I’m 18 or older and want one email from MISIÓN13 when the shop opens.","Tengo 18 años o más y quiero recibir un correo de MISIÓN13 cuando abra la tienda."],
    send:["Notify me","Avisarme"],
    privacy:["Privacy","Privacidad"],
    accountPrivacy:["Privacy and data deletion","Privacidad y eliminación de datos"],
    cancel:["Cancel this alert by email","Cancelar el aviso por correo"],
    enter:["Sign in or create an account","Iniciar sesión o crear cuenta"],
    host:["Shopify manages your MISIÓN13 account. Signing in won’t subscribe you to the launch alert.","Shopify gestiona tu cuenta de MISIÓN13. Iniciar sesión no activa el aviso de apertura."],
    invalid:["Check your email address and try again.","Revisa tu correo electrónico e inténtalo otra vez."],
    unchecked:["Please confirm that you want the opening email.","Confirma que quieres recibir el aviso de apertura."],
    busy:["Saving…","Guardando…"],
    saved:["You’re on the list. We’ll send one email when the shop opens.","Ya estás en la lista. Te enviaremos un correo cuando abra la tienda."],
    again:["We couldn’t confirm your signup. Try again in a minute.","No pudimos confirmar el registro. Inténtalo de nuevo en un minuto."],
    later:["Please try again in 10 minutes.","Inténtalo de nuevo en 10 minutos."]
  };
  const en = ()=>document.documentElement.lang==="en";
  const label = key=>copy[key][en()?0:1];
  const form=$("join-form"), email=$("notice-email"), consent=$("consent"), select=$("age-band");
  let adult=null, result="", previous="", sending=false;
  // A declined age check survives a page reload in this tab, without storing the selected age band.
  try { if(sessionStorage.getItem("m13_browse_only")==="1") adult=false; } catch {}
  const member=()=>location.hash==="#account";
  function render(){
    const login=member();
    document.querySelectorAll("[data-opening]").forEach(el=>{el.textContent=label(el.dataset.opening)});
    $("top-account").setAttribute("aria-label",label("login"));
    document.querySelector(".opening-mode").setAttribute("aria-label",label("modes"));
    $("launch-title").textContent=label(login?"accountHeading":"heading");
    $("opening-description").textContent=label(login?"accountIntro":"intro");
    $("opening-tab").setAttribute("aria-current",login?"false":"page");
    $("account-tab").setAttribute("aria-current",login?"page":"false");
    $("age-screen").hidden=adult!==null;
    $("minor-message").hidden=adult!==false;
    $("member-panel").hidden=!login||adult!==true;
    form.hidden=login||adult!==true||result==="saved";
    $("notice-submit").disabled=email.disabled=consent.disabled=sending;
    form.setAttribute("aria-busy",String(sending));
    $("notice-submit").textContent=label(sending?"busy":"send");
    $("manage-notice").hidden=login||adult!==true||result!=="saved";
    const feedback=$("signup-message");
    feedback.textContent=login||!result?"":label(result);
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
  function mode() {
    if(previous==="#account"||location.hash==="#account") clearEntry();
    previous=location.hash;
    render();
    if (["#launch","#account"].includes(previous)) {
      $("launch").scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  $("age-next").addEventListener("click",()=>{
    if (adult!==null || !select.reportValidity()) return;
    adult=["adult","older"].includes(select.value);
    select.value="";
    if(!adult) {try {sessionStorage.setItem("m13_browse_only","1")} catch {}}
    render();
    (adult?(member()?$("customer-login"):email):$("minor-message")).focus({preventScroll:true});
  });
  select.addEventListener("keydown",e=>{if(e.key==="Enter"&&select.value){e.preventDefault();$("age-next").click()}});
  form.addEventListener("input",()=>{if(!sending && result && result!=="saved"){result=""; render()}});
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(adult!==true || member() || sending || result==="saved")return;
    email.value=email.value.trim();
    if(!email.checkValidity()) {result="invalid";render();email.focus();return}
    if(!consent.checked){result="unchecked";render();consent.focus();return}
    const body=JSON.stringify({email:email.value,adult:true,lang:en()?"en":"es",consent:"shop-opening-v1"});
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
      if(!member() && location.hash==="#launch") $("signup-message").focus({preventScroll:true});
    }
  });
  window.addEventListener("pagehide",()=>{clearEntry();select.value=""});
  window.addEventListener("pageshow",e=>{if(e.persisted){clearEntry();render()}});
  window.addEventListener("m13language",render);
  window.addEventListener("hashchange",mode);
  window.addEventListener("m13:collectionchange",mode);
  $("launch").hidden=$("top-account").hidden=false;
  document.querySelector(".join-link").hidden=false;
  mode();
})();
