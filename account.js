// One website session for the teaser and catalog. No Facebook script, Pixel or
// third-party request before the visitor actually chooses Facebook.
(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const en=()=>document.documentElement.lang==="en";
  const text=(a,b)=>en()?a:b;
  const limited=()=>{try{return sessionStorage.getItem("m13_browse_only")==="1"}catch{return false}};
  const previousOrigin = "https://www.mision13.com";
  const primaryOrigin = "https://mision13.com";
  const previous = location.origin === previousOrigin;
  const query = new URLSearchParams(location.search);
  const qa = query.has("qa");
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
    <button type="button" id="account-facebook" hidden>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>
      <span id="account-fb-label"></span>
    </button>
    <p id="account-fb-status" role="status" hidden></p>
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
  const fb=$("account-facebook"),fbStatus=$("account-fb-status");
  const copy={
    loading:["Loading Google sign-in…","Cargando acceso con Google…"],
    checking:["Checking your session…","Comprobando tu sesión…"],
    verifying:["Signing in…","Iniciando sesión…"],
    leaving:["Signing out…","Cerrando sesión…"],
    expired:["This sign-in timed out. Start again.","El acceso caducó. Inténtalo de nuevo."],
    failure:["Google sign-in didn’t finish. Try again or keep browsing.","No se pudo iniciar sesión con Google. Inténtalo de nuevo o sigue explorando."],
    redirecting:["Opening Facebook…","Abriendo Facebook…"],
    cancel:["Facebook sign-in canceled. You can keep browsing.","Cancelaste el acceso con Facebook. Puedes seguir explorando."],
    error:["Facebook sign-in didn’t finish. Try again or keep browsing.","No se pudo iniciar sesión con Facebook. Inténtalo de nuevo o sigue explorando."],
    cookies:["Allow cookies for this site, then try again.","Permite las cookies de este sitio e inténtalo de nuevo."],
    unavailable:["We couldn’t check your session. Try again.","No pudimos comprobar tu sesión. Inténtalo de nuevo."],
    logoutFailed:["Sign-out wasn’t confirmed. Please try again.","No pudimos confirmar el cierre de sesión. Inténtalo de nuevo."]
  };
  let member=null,frame=null,phase="",watch,expires,version=0,prefill="";
  let facebook="",fbTesting=false,notice="";
  const showFacebook=()=>facebook==="live" || (facebook==="testing" && fbTesting);
  let channel;
  try { channel=new BroadcastChannel("m13-account"); } catch {}
  function render(){
    const signed=!!member;
    const lang=en()?"en":"es";
    const action=signed?text("Account","Cuenta"):text("Sign in","Entrar");
    for (const link of entries) {
      link.hidden=limited();
      link.setAttribute("aria-controls",dialog.id);
      link.title=signed?text("Your MISIÓN13 account","Tu cuenta MISIÓN13"):showFacebook()?
        text("Sign in with Google or Facebook","Iniciar sesión con Google o Facebook"):
        text("Sign in with Google","Iniciar sesión con Google");
      link.querySelector("[data-account-label]").textContent=action;
      link.classList.toggle("has-session",signed);
    }
    const intro=document.querySelector("[data-account-intro]");
    if (intro) intro.textContent=signed?
      text("You’re signed in. Your wishlist stays in this browser.","Ya iniciaste sesión. Tu lista se guarda en este navegador."):
      showFacebook()?text("Sign in with Google or Facebook. You can also keep browsing as a guest.",
        "Entra con Google o Facebook. También puedes seguir explorando sin cuenta."):
      text("Sign in with Google to use your email for the opening alert.","Entra con Google para usar tu correo en el aviso de apertura.");
    if (!dialog.open) return;
    $("account-close").setAttribute("aria-label",text("Close","Cerrar"));
    $("account-heading").textContent=signed?text("You’re signed in","Sesión iniciada"):text("Sign in","Iniciar sesión");
    $("account-explain").textContent=signed?(member.provider==="facebook"?
      text("Signed in with Facebook","Accediste con Facebook"):member.email):
      text("For parents and adult collectors. You can also browse and save figures as a guest.",
           "Para familias y coleccionistas adultos. También puedes explorar y guardar figuras sin cuenta.");
    const slotActive=!!frame && !signed;
    slot.hidden=!slotActive;
    fb.hidden=signed || !showFacebook() || ["checking","unavailable"].includes(phase);
    fb.disabled=["verifying","redirecting"].includes(phase);
    $("account-fb-label").textContent=text("Continue with Facebook","Continuar con Facebook");
    fbStatus.hidden=signed || !notice;
    fbStatus.textContent=copy[notice]?.[en()?0:1]||"";
    $("account-actions").hidden=!signed;
    $("account-wishes").textContent=text("View wishlist","Ver mi lista");
    const home=$("join-form")?"":"/?lang="+lang+(qa?"&qa=1":"")+(previous?"&previous=1":"");
    $("account-wishes").href=home+"#wishlist";
    $("account-email").hidden=!member?.email || !$("join-form") || $("join-form").hidden || $("notice-email").disabled;
    $("account-email").textContent=text("Use my email for the alert","Usar mi correo para el aviso");
    $("account-alert").hidden=!signed || !!($("join-form") && member.email);
    $("account-alert").href=home+"#launch";
    $("account-alert").textContent=text("Go to the opening alert","Ver aviso de apertura");
    $("account-state").textContent=copy[phase]?.[en()?0:1]||"";
    retry.hidden=!["expired","failure","unavailable","cookies"].includes(phase);
    retry.textContent=text("Try again","Reintentar");
    exit.textContent=signed?text("Sign out","Cerrar sesión"):text("Continue as guest","Continuar sin cuenta");
    exit.disabled=["leaving","verifying","redirecting"].includes(phase);
    $("account-note").textContent=signed?
      text("Your wishlist stays in this browser. Opening emails require a separate opt-in.",
           "Tu lista se guarda en este navegador. El aviso requiere tu permiso por separado."):
      text("Signing in won’t subscribe you to emails.","Iniciar sesión no te suscribe a ningún correo.");
    const withFB=member?.provider==="facebook";
    $("account-privacy").href=(withFB?"/privacy/data-deletion/":"/privacy/")+"?lang="+lang;
    $("account-privacy").textContent=withFB?text("Disconnect Facebook","Desconectar Facebook"):text("Privacy","Privacidad");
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
  async function post(endpoint) {
    const response=await fetch("/api/account/"+endpoint,{
      method:"POST",mode:"same-origin",credentials:"same-origin",cache:"no-store",redirect:"error",
      referrerPolicy:"strict-origin",signal:AbortSignal.timeout(12000),
      headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:"{}"
    });
    if(!response.ok) throw Error("unavailable");
    return response.json();
  }
  async function request(endpoint) {
    const data=await post(endpoint);
    if(endpoint==="session" && data.signedIn===false) facebook=data.facebook||"";
    if (data.signedIn===false) return null;
    if (data.signedIn===true && typeof data.email==="string" && data.expiresIn>0) return data;
    throw Error("invalid");
  }
  async function facebookLogin(){
    if (limited() || member || !dialog.open || !showFacebook() || fb.hidden || fb.disabled) return;
    const call=++version;
    discardFrame();
    notice="";
    status("redirecting");
    try {
      const page=location.pathname==="/catalog/"?"catalog":"home";
      const data=await post("facebook/begin/"+(en()?"en":"es")+"/"+page);
      if(call!==version || !dialog.open || limited()) return;
      const target=new URL(data.url);
      if(target.origin!=="https://www.facebook.com" || !/^\/v\d+\.0\/dialog\/oauth$/.test(target.pathname)
          || target.username || target.password || target.hash ||
          target.searchParams.get("redirect_uri")!==location.origin+"/api/account/facebook/callback" ||
          target.searchParams.get("response_type")!=="code" ||
          target.searchParams.get("scope")!=="public_profile") throw Error("destination");
      // A top-level navigation also works on phones with popups blocked.
      location.assign(target.href);
    } catch {
      if(call===version && dialog.open){
        notice="error";
        showGoogle();
      }
    }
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
    if (member) notice="";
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
  function open(afterSignIn=false){
    if(limited() || dialog.open) return;
    dialog.showModal();
    refresh(afterSignIn);
  }
  function handleHash(){
    if(location.hash==="#account") {open();return true;}
    const outcome=/^#facebook-(test|ok|cancel|error)$/.exec(location.hash)?.[1];
    if(!outcome) return false;
    fbTesting=true;
    notice=["cancel","error"].includes(outcome)?outcome:"";
    try {history.replaceState(history.state,"",location.pathname+location.search)} catch {}
    // Only a verified session response can indicate a successful sign-in.
    if(dialog.open) render();
    else open(outcome==="ok");
    return true;
  }
  fb.addEventListener("click",facebookLogin);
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
    if(phase==="redirecting") ++version;
    notice="";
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
    if(!member?.email || !input || input.disabled || $("join-form").hidden || limited()) return;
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
  window.addEventListener("hashchange",handleHash);
  window.addEventListener("pagehide",()=>{
    ++version;
    if(dialog.open) dialog.close();
    discardFrame();
    apply(null);
  });
  window.addEventListener("pageshow",e=>{if(e.persisted) refresh()});
  if(channel) channel.onmessage=e=>{if(e.data==="change"){discardFrame();refresh()}};
  // An established www session must still be usable (including sign-out). Only
  // move a fresh guest, once, before any interaction. Never forward arbitrary
  // parameters, credentials or fragments. Existing email and cart work stays put.
  function keepHere(){
    if (query.get("previous")==="1" || limited() || /^#facebook-/.test(location.hash)) return true;
    if (dialog.open || $("notice-email")?.value || $("consent")?.checked) return true;
    try {
      return !!sessionStorage.getItem(qa?"m13_check_cart":"m13_demo_cart_1");
    } catch { return true; }
  }
  function primaryUrl(){
    const catalog=location.pathname.startsWith("/catalog");
    const next=new URL(catalog?"/catalog/":"/",primaryOrigin);
    const language=query.get("lang")?.toLowerCase();
    if (["en","es"].includes(language)) next.searchParams.set("lang",language);
    const currency=query.get("currency")?.toUpperCase();
    if (catalog && ["MXN","USD","EUR","PEN","CLP"].includes(currency)) next.searchParams.set("currency",currency);
    if (qa) next.searchParams.set("qa","1");
    const anchor=location.hash.slice(1);
    if (["wishlist","copy-wishlist","concepts","account","launch","collection","faq","proyectos","episodios",
         "top","precios","catalogo","pack-builder","en-desarrollo","para-padres","escuadron","links"].includes(anchor))
      next.hash=anchor;
    if(!catalog && (!anchor || anchor==="wishlist")){
      const prefix=qa?"m13_check_first_1_":"m13_first_1_";
      const saved=window.M13_FIRST_LOOK?.some(({sku})=>{
        try{return JSON.parse(localStorage.getItem(prefix+sku))?.active===true}
        catch{return false}
      });
      if(saved)next.hash="copy-wishlist";
    }
    return next.href;
  }
  function previousNotice(){
    window.dispatchEvent(new Event("m13previous"));
    if(limited())return;
    const notice=document.createElement("aside");
    notice.className="previous-address";
    const link=document.createElement("a");
    function translate(){
      link.href=primaryOrigin+"/?lang="+(en()?"en":"es")+(qa?"&qa=1":"")+"#copy-wishlist";
      link.textContent=text("Open my main wishlist","Abrir mi lista principal");
      notice.replaceChildren(text("You’re on the previous address. Your sign-in and demo cart stay here. ",
        "Estás en la dirección anterior. Tu sesión y tu selección de prueba se quedan aquí. "),link);
    }
    translate();
    window.addEventListener("m13language",translate);
    document.body.prepend(notice);
  }
  async function start(){
    if(!previous || keepHere()){
      if(previous)previousNotice();
      if(!handleHash())refresh();
      return;
    }
    // Use the same validated session check as the normal account header. If the
    // network is unavailable the old page and its locally saved items still work.
    const call=++version;
    const initialTarget=primaryUrl();
    let touched=!!document.activeElement?.matches("input,textarea,select,[contenteditable=true]");
    const active=()=>{touched=true};
    const events=["pointerdown","keydown","input","click","wheel","touchstart","hashchange","pagehide"];
    for(const name of events)window.addEventListener(name,active,true);
    try {
      const value=await request("session");
      if(call===version && !value && !touched && !keepHere() && initialTarget===primaryUrl()){
        location.replace(initialTarget);
        return;
      }
      if(call===version)apply(value);
    } catch { if(call===version)apply(null); }
    finally {for(const name of events)window.removeEventListener(name,active,true)}
    previousNotice();
    if(call===version)handleHash();
  }
  render();
  start();
})();
