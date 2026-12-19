// One first-party session shared by the teaser and catalog. Google is loaded
// only for an intentional sign-in, never as part of email signup or page load.
(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const en=()=>document.documentElement.lang==="en";
  const text=(a,b)=>en()?a:b;
  const limited=()=>{try{return sessionStorage.getItem("m13_browse_only")==="1"}catch{return false}};
  const entries=[...document.querySelectorAll("[data-account-open]")];
  const dialog=document.createElement("dialog");
  dialog.id="site-account";
  dialog.setAttribute("aria-labelledby","account-heading");
  dialog.setAttribute("aria-describedby","account-explain");
  dialog.innerHTML=`
    <button type="button" class="account-close" id="account-close" autofocus>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg>
    </button>
    <div class="account-brand"><img alt="" width="45" height="27" src="/assets/logo-13-white.png"> MISIÓN13</div>
    <h2 id="account-heading"></h2>
    <p id="account-explain"></p>
    <div id="account-slot" hidden></div>
    <div id="account-actions" hidden>
      <button type="button" class="account-action" id="account-email" hidden></button>
      <a class="account-action" id="account-alert" hidden></a>
      <a id="account-wishes"></a>
    </div>
    <p id="account-state" role="status" aria-live="polite" aria-atomic="true"></p>
    <button type="button" class="account-action" id="account-retry" hidden></button>
    <button type="button" id="account-exit"></button>
    <div class="account-foot"><span id="account-note"></span> <a id="account-privacy"></a></div>`;
  document.body.append(dialog);
  const slot=$("account-slot"),exit=$("account-exit"),retry=$("account-retry");
  const copy={
    loading:["Loading Google sign-in…","Cargando acceso con Google…"],
    checking:["Checking your session…","Comprobando tu sesión…"],
    verifying:["Signing in…","Iniciando sesión…"],
    leaving:["Signing out…","Cerrando sesión…"],
    expired:["This sign-in timed out. Start again.","El acceso caducó. Inténtalo de nuevo."],
    failure:["Google sign-in didn’t finish. Try again or keep browsing.","No se pudo iniciar sesión con Google. Inténtalo de nuevo o sigue explorando."],
    cookies:["Allow cookies for this site, then try again.","Permite las cookies de este sitio e inténtalo de nuevo."],
    unavailable:["We couldn’t check your session. Try again.","No pudimos comprobar tu sesión. Inténtalo de nuevo."],
    logoutFailed:["Sign-out wasn’t confirmed. Please try again.","No pudimos confirmar el cierre de sesión. Inténtalo de nuevo."]
  };
  let member=null,frame=null,phase="",watch,expires,version=0,prefill="";
  let channel;
  try { channel=new BroadcastChannel("m13-account"); } catch {}
  function render(){
    const signed=!!member;
    const lang=en()?"en":"es";
    const action=signed?text("Account","Cuenta"):text("Sign in","Entrar");
    for (const link of entries) {
      link.hidden=limited();
      link.setAttribute("aria-controls",dialog.id);
      link.title=signed?text("Your MISIÓN13 account","Tu cuenta MISIÓN13"):text("Sign in with Google","Iniciar sesión con Google");
      link.querySelector("[data-account-label]").textContent=action;
      link.classList.toggle("has-session",signed);
    }
    const intro=document.querySelector("[data-account-intro]");
    if (intro) intro.textContent=signed?
      text("You’re signed in. Your wishlist stays in this browser.","Ya iniciaste sesión. Tu lista se guarda en este navegador."):
      text("Sign in with Google to use your email for the opening alert.","Entra con Google para usar tu correo en el aviso de apertura.");
    if (!dialog.open) return;
    $("account-close").setAttribute("aria-label",text("Close","Cerrar"));
    $("account-heading").textContent=signed?text("You’re signed in","Sesión iniciada"):text("Sign in","Iniciar sesión");
    $("account-explain").textContent=signed?member.email:
      text("For parents and adult collectors. You can also browse and save figures as a guest.",
           "Para familias y coleccionistas adultos. También puedes explorar y guardar figuras sin cuenta.");
    const slotActive=!!frame && !signed;
    slot.hidden=!slotActive;
    $("account-actions").hidden=!signed;
    $("account-wishes").textContent=text("View wishlist","Ver mi lista");
    const home=$("join-form")?"":"/?lang="+lang;
    $("account-wishes").href=home+"#wishlist";
    $("account-email").hidden=!signed || !$("join-form") || $("join-form").hidden || $("notice-email").disabled;
    $("account-email").textContent=text("Use my email for the alert","Usar mi correo para el aviso");
    $("account-alert").hidden=!signed || !!$("join-form");
    $("account-alert").href=home+"#launch";
    $("account-alert").textContent=text("Go to the opening alert","Ver aviso de apertura");
    $("account-state").textContent=copy[phase]?.[en()?0:1]||"";
    retry.hidden=!["expired","failure","unavailable","cookies"].includes(phase);
    retry.textContent=text("Try again","Reintentar");
    exit.textContent=signed?text("Sign out","Cerrar sesión"):text("Continue as guest","Continuar sin cuenta");
    exit.disabled=["leaving","verifying"].includes(phase);
    $("account-note").textContent=signed?
      text("Your wishlist stays in this browser. Opening emails require a separate opt-in.",
           "Tu lista se guarda en este navegador. El aviso requiere tu permiso por separado."):
      text("Signing in won’t subscribe you to emails.","Iniciar sesión no te suscribe a ningún correo.");
    $("account-privacy").href="/privacy/?lang="+lang;
    $("account-privacy").textContent=text("Privacy","Privacidad");
  }
  function discardFrame(){
    clearTimeout(watch);
    frame?.remove();
    frame=null;
    slot.hidden=true;
  }
  function status(name){
    phase=name;
    render();
  }
  function fail(name){
    discardFrame();
    status(name);
  }
  function showGoogle(){
    if (!dialog.open || limited() || member || frame) return;
    frame=document.createElement("iframe");
    frame.title=text("Sign in with Google","Iniciar sesión con Google");
    frame.allow="identity-credentials-get";
    frame.referrerPolicy="strict-origin";
    frame.src="/api/account/button/"+(en()?"en":"es");
    watch=setTimeout(()=>fail("failure"),16000);
    slot.hidden=false;
    slot.replaceChildren(frame);
    status("loading");
  }
  async function request(endpoint) {
    const response=await fetch("/api/account/"+endpoint,{
      method:"POST",mode:"same-origin",credentials:"same-origin",cache:"no-store",redirect:"error",
      referrerPolicy:"strict-origin",signal:AbortSignal.timeout(12000),
      headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:"{}"
    });
    if(!response.ok) throw Error("unavailable");
    const data=await response.json();
    if (data.signedIn===false) return null;
    if (data.signedIn===true && typeof data.email==="string" && data.expiresIn>0) return data;
    throw Error("invalid");
  }
  function apply(value){
    if (prefill && member?.email!==value?.email) {
      if ($("notice-email")?.value===prefill) {
        $("notice-email").value="";
        $("consent").checked=false;
      }
      prefill="";
    }
    member=value;
    clearTimeout(expires);
    if(member) expires=setTimeout(()=>{apply(null);status("expired")},member.expiresIn*1000);
    if(member || limited()) discardFrame();
    if(!member) $("account-explain").textContent="";
    status("");
  }
  async function refresh(afterSignIn=false){
    const call=++version;
    if (limited()){ apply(null); return; }
    if (dialog.open && !frame) status(afterSignIn?"verifying":"checking");
    try {
      const value=await request("session");
      if (call!==version) return;
      const old=member;
      apply(value);
      if (afterSignIn && !value) { fail("cookies"); return; }
      if (afterSignIn) channel?.postMessage("change");
      if (value && !old && dialog.open) $("account-close").focus({preventScroll:true});
      if (!value) showGoogle();
    } catch {
      if (call===version) {
        apply(null);
        if(dialog.open) fail("unavailable");
      }
    }
  }
  async function signOut(){
    const call=++version;
    status("leaving");
    try {
      if (await request("logout")) throw Error("logout");
      if(call!==version) return;
      apply(null);
      channel?.postMessage("change");
      dialog.close();
    } catch { if(call===version) status("logoutFailed"); }
  }
  window.addEventListener("message",e=>{
    if(!frame || e.source!==frame.contentWindow || e.origin!==location.origin ||
       e.data?.type!=="m13-google" || !dialog.open) return;
    switch(e.data.state) {
      case "ready": clearTimeout(watch);status("");break;
      case "choosing": clearTimeout(watch);break;
      case "verifying": clearTimeout(watch);status("verifying");break;
      case "complete": discardFrame();refresh(true);break;
      case "expired": fail("expired");break;
      case "failure": fail("failure");break;
    }
  });
  function open(){
    if(limited() || dialog.open) return;
    dialog.showModal();
    refresh();
  }
  for(const link of entries) link.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    open();
  });
  $("account-close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{
    if(e.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
  });
  dialog.addEventListener("close",()=>{
    discardFrame();
    $("account-explain").textContent="";
    if (location.hash==="#account") {
      try { history.replaceState(history.state,"",location.pathname+location.search); } catch {}
    }
    if (phase==="verifying") refresh();
  });
  $("account-wishes").addEventListener("click",()=>dialog.close());
  $("account-alert").addEventListener("click",()=>dialog.close());
  $("account-email").addEventListener("click",()=>{
    const input=$("notice-email");
    if(!member || !input || input.disabled || $("join-form").hidden || limited()) return;
    prefill=member.email;
    input.value=prefill;
    $("consent").checked=false;
    input.dispatchEvent(new Event("input",{bubbles:true}));
    dialog.close();
    input.scrollIntoView({block:"center"});
    input.focus({preventScroll:true});
  });
  exit.addEventListener("click",()=>member?signOut():dialog.close());
  retry.addEventListener("click",()=>{discardFrame();refresh()});
  window.addEventListener("m13language",()=>{
    render();
    if(frame && !phase){discardFrame();showGoogle()}
  });
  window.addEventListener("hashchange",()=>{if(location.hash==="#account")open()});
  window.addEventListener("pagehide",()=>{
    ++version;
    if(dialog.open) dialog.close();
    discardFrame();
    apply(null);
  });
  window.addEventListener("pageshow",e=>{if(e.persisted) refresh()});
  if(channel) channel.onmessage=e=>{if(e.data==="change"){discardFrame();refresh()}};
  render();
  if(location.hash==="#account") open();
  else refresh();
})();
