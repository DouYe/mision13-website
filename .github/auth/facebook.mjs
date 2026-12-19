// MISIÓN13 website sign-in. Never ship this module with static assets.
// Only the server exchanges a one-use code. No SDK, Pixel, email scope or posting.
const appId="1499617118962951";
const version="v27.0";
const graph="https://graph.facebook.com/"+version;
export const callback="/api/account/facebook/callback";
export const deauthorize="/api/account/facebook/deauthorize";
export const fbCookie="__Host-m13-facebook";
const utf8=new TextEncoder();
const decoder=new TextDecoder("utf-8",{fatal:true});
const hmac={name:"HMAC",hash:"SHA-256"};
const b64url=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
function unb64url(s) {
  const result=Uint8Array.from(atob(s.replaceAll("-","+").replaceAll("_","/")),x=>x.charCodeAt(0));
  if(b64url(result)!==s) throw Error("encoding");
  return result;
}
const keyFor=secret=>crypto.subtle.importKey("raw",utf8.encode(secret),hmac,false,["sign","verify"]);
const sign=(key,s)=>crypto.subtle.sign("HMAC",key,utf8.encode(s));
const idOK=s=>typeof s==="string" && /^[1-9][0-9]{0,24}$/.test(s);
const unix=()=>Math.floor(Date.now()/1000);
const subject=async(key,id)=>"fb:"+b64url(await sign(key,"m13:login:"+appId+":"+id));

// Until review is complete, only offer the button on the review entry point.
// Meta enforces the app's allowed accounts while it is unpublished.
const published=false;
export const facebookMode=secret=>typeof secret==="string" && /^[0-9a-f]{32}$/i.test(secret)
  ? (published?"live":"testing") : "";

export async function facebookStart(origin,seed) {
  const state=b64url(await crypto.subtle.digest("SHA-256",utf8.encode(origin+"/facebook/"+seed)));
  const url=new URL("https://www.facebook.com/"+version+"/dialog/oauth");
  url.search=new URLSearchParams({
    client_id:appId,redirect_uri:origin+callback,response_type:"code",scope:"public_profile",state
  }).toString();
  return {url:url.href,state};
}

// Restrict both the caller and the return destination. No arbitrary URLs.
export async function readReturn(url,seed,lifetime) {
  if (!/^\d{10}\.[\w-]{43}\.(en|es)\.(home|catalog)$/.test(seed)) return;
  const [created,,language,page]=seed.split(".");
  const at=unix();
  if (+created>at || +created+lifetime<=at || url.search.length>8192) return;
  const {state}=await facebookStart(url.origin,seed);
  const q=url.searchParams;
  if (q.getAll("state").length!==1 || q.get("state")!==state) return;
  const back=(page==="catalog"?"/catalog/":"/")+"?lang="+language+"#facebook-";
  const expires=+created+lifetime;
  if(q.has("error")||q.has("error_code")||q.has("error_reason")) {
    return {back,outcome:q.get("error")==="access_denied"?"cancel":"error"};
  }
  const codes=q.getAll("code");
  if (codes.length!==1 || !/^[\w.~-]{1,4096}$/.test(codes[0])) return {back,outcome:"error"};
  return {back,code:codes[0],state,expires};
}

async function graphJSON(url,options) {
  const response=await fetch(url,{...options,redirect:"manual",signal:AbortSignal.timeout(8500)});
  if(!response.ok || !response.headers.get("Content-Type")?.toLowerCase().includes("application/json")) throw Error("provider");
  const data=await response.json();
  if(!data || data.error) throw Error("provider");
  return data;
}

export async function facebookUser(origin,code,secret) {
  // Use a form POST so no app secret or authorization code is in the URL.
  const data=await graphJSON(graph+"/oauth/access_token",{
    method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","Accept":"application/json"},
    body:new URLSearchParams({client_id:appId,client_secret:secret,redirect_uri:origin+callback,code})
  });
  const token=data.access_token;
  if (typeof token!=="string" || !/^[\x21-\x7e]{1,4096}$/.test(token) ||
      String(data.token_type).toLowerCase()!=="bearer" ||
      (data.expires_in!=null && !(Number(data.expires_in)>0))) throw Error("provider");
  // This token only comes from Meta's server-to-server exchange for our client
  // and exact redirect. Fetch only the app-scoped ID, with appsecret_proof.
  const key=await keyFor(secret);
  const proof=Array.from(new Uint8Array(await sign(key,token)),b=>b.toString(16).padStart(2,"0")).join("");
  const profile=await graphJSON(graph+"/me?fields=id&appsecret_proof="+proof,{
    headers:{"Authorization":"Bearer "+token,"Accept":"application/json"}
  });
  if(!idOK(profile.id)) throw Error("provider");
  return subject(key,profile.id);
}

// Meta uses a signed form callback when someone removes the app. Verify the
// signature against the exact encoded bytes before using the app-scoped ID.
export async function removalSubject(form,secret) {
  try {
    const parts=new URLSearchParams(form).getAll("signed_request");
    if(parts.length!==1 || !/^[\w-]{43}\.[\w-]{1,8100}$/.test(parts[0])) return;
    const [mac,body]=parts[0].split(".");
    const key=await keyFor(secret);
    if(!await crypto.subtle.verify("HMAC",key,unb64url(mac),utf8.encode(body))) return;
    const data=JSON.parse(decoder.decode(unb64url(body)));
    if(data.algorithm!=="HMAC-SHA256" || !idOK(data.user_id) ||
       (data.app_id!=null && String(data.app_id)!==appId) ||
       !Number.isSafeInteger(data.issued_at) || data.issued_at>unix()+120 || data.issued_at<=0) return;
    return {sealed:await subject(key,data.user_id),issued:data.issued_at};
  } catch { return; }
}
