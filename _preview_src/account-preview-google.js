(() => {
  "use strict";
  if (window.parent===window) return;
  const host=document.getElementById("google");
  const locale=document.documentElement.lang;
  const send=state=>window.parent.postMessage({type:"m13-google",state},location.origin);
  const post=async (name,body) => {
    const response=await fetch((location.hostname==="preview.mision13.com"?"/api/preview-member/":"/api/member/")+name,{
      method:"POST",mode:"same-origin",credentials:"same-origin",redirect:"error",cache:"no-store",
      referrerPolicy:"strict-origin",signal:AbortSignal.timeout(14000),
      headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:JSON.stringify(body)
    });
    if (!response.ok) throw Error("unavailable");
    return response.json();
  };
  function library() {
    return new Promise((resolve,reject)=>{
      const tag=document.createElement("script");
      tag.src="https://accounts.google.com/gsi/client?hl="+locale;
      tag.referrerPolicy="strict-origin";
      tag.onload=()=>window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject();
      tag.onerror=reject;
      document.head.append(tag);
    });
  }
  let busy=false, renewal, resize;
  async function complete({credential}) {
    if (!credential || busy) return;
    busy=true;
    clearTimeout(renewal);
    clearTimeout(resize);
    send("verifying");
    try {
      const data=await post("google",{credential});
      send(data.signedIn ? "complete" : "failure");
    } catch { send("failure"); }
  }
  async function run() {
    const [{clientId,nonce,expiresIn},id]=await Promise.all([post("challenge",{}),library()]);
    if (!clientId || !nonce || !expiresIn) throw Error("unavailable");
    id.initialize({
      client_id:clientId,nonce,callback:complete,ux_mode:"popup",context:"signin",
      auto_select:false,button_auto_select:false,use_fedcm_for_button:false,itp_support:false
    });
    // GIS fixes the rendered button width in pixels. Redraw it on rotation
    // without reinitializing Google or requesting another sign-in challenge.
    let width=0;
    function draw(){
      const next=Math.min(360,document.documentElement.clientWidth-12);
      if (busy || next===width || next<=0) return;
      width=next;
      host.replaceChildren();
      id.renderButton(host,{
        type:"standard",theme:"outline",size:"large",shape:"rectangular",text:"signin_with",
        logo_alignment:"left",locale,width,click_listener:()=>send("choosing")
      });
      const frame=host.querySelector("iframe");
      if (!frame) throw Error("button");
      frame.addEventListener("load",()=>{if(!busy && frame.isConnected)send("ready")},{once:true});
    }
    draw();
    window.addEventListener("resize",()=>{
      clearTimeout(resize);
      resize=setTimeout(()=>{try { draw() } catch { send("failure") }},120);
    });
    renewal=setTimeout(()=>send("expired"),Math.max(5,expiresIn-10)*1000);
  }
  run().catch(()=>send("failure"));
})();
