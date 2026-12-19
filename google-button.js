(() => {
  "use strict";
  if (window.parent===window) return;
  const host=document.getElementById("google");
  const locale=document.documentElement.lang;
  const send=state=>window.parent.postMessage({type:"m13-google",state},location.origin);
  const post=async (name,body) => {
    const response=await fetch("/api/account/"+name,{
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
  let busy=false, renewal;
  async function complete({credential}) {
    if (!credential || busy) return;
    busy=true;
    clearTimeout(renewal);
    send("verifying");
    try {
      const data=await post("verify",{credential});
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
    // Give Google its own real button and account chooser. Never prompt automatically.
    id.renderButton(host,{
      type:"standard",theme:"outline",size:"large",shape:"rectangular",text:"signin_with",
      logo_alignment:"left",locale,width:Math.min(360,document.documentElement.clientWidth-12),
      click_listener:()=>send("choosing")
    });
    const frame=host.querySelector("iframe");
    if (!frame) throw Error("button");
    frame.addEventListener("load",()=>send("ready"),{once:true});
    renewal=setTimeout(()=>send("expired"),Math.max(5,expiresIn-10)*1000);
  }
  run().catch(()=>send("failure"));
})();
