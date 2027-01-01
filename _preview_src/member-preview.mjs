import {scrypt,timingSafeEqual} from "node:crypto";
import {createRemoteJWKSet,jwtVerify} from "../.github/auth/google-jose.mjs";
import {SPIN_PRIZES,pickPrize} from "./free-spin.mjs";

const ORIGIN="https://preview.mision13.com";
const CLIENT="763927637979-dak5898v8s6bbu7u9j87arkef1pakgmk.apps.googleusercontent.com";
const keys=createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const SESSION="__Host-m13-preview-member", NONCE="__Host-m13-preview-google";
const TTL=86400*7, LIMIT=8, WINDOW=900;
const enc=new TextEncoder();
const b64=bytes=>Buffer.from(bytes).toString("base64url");
const rand=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const digest=async value=>b64(await crypto.subtle.digest("SHA-256",enc.encode(value)));
const now=()=>Math.floor(Date.now()/1000);
const tables=[
  "CREATE TABLE IF NOT EXISTS preview_member_session_names (secret TEXT PRIMARY KEY, display_name TEXT NOT NULL, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS preview_member_google_used (nonce TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS preview_member_accounts (email TEXT PRIMARY KEY, salt TEXT NOT NULL, password_hash TEXT NOT NULL, created INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS preview_member_sessions (secret TEXT PRIMARY KEY, email TEXT NOT NULL, provider TEXT NOT NULL, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS preview_member_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)",
  // One free figure spin per account email. provider records whether the email was verified (google) or not (password).
  "CREATE TABLE IF NOT EXISTS preview_member_spins (email TEXT PRIMARY KEY, prize TEXT NOT NULL, provider TEXT NOT NULL, created INTEGER NOT NULL)"
];
const cookie=(req,name)=>{const v=(req.headers.get("Cookie")||"").split(";").map(s=>s.trim()).filter(s=>s.startsWith(name+"="));return v.length===1?v[0].slice(name.length+1):""};
function response(status,data,cookies=[]){
  const headers=new Headers({"Cache-Control":"private, no-store","Vary":"Cookie, Origin","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"});
  for(const [name,value,ttl] of cookies)headers.append("Set-Cookie",name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age="+ttl);
  return Response.json(data,{status,headers});
}
async function body(req){
  if(!req.body||Number(req.headers.get("Content-Length")||0)>4096)return null;
  const r=req.body.getReader();let chunks=[],size=0;
  try{for(;;){const {done,value}=await r.read();if(done)break;size+=value.length;if(size>4096){await r.cancel();return null;}chunks.push(value);}
    const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
    return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  }catch{return null;}finally{r.releaseLock();}
}
function kdf(password,salt){return new Promise((ok,no)=>scrypt(password,Buffer.from(salt,"base64url"),32,{N:65536,r:8,p:2,maxmem:96*1024*1024},(err,key)=>err?no(err):ok(key)));}
async function rate(db,req,email=""){
  const t=now(),window=Math.floor(t/WINDOW);
  // Only the Cloudflare-provided address header is used, never a client-controlled identity.
  const ip=req.headers.get("CF-Connecting-IP")||"unknown";
  const parts=[["ip:"+ip,40]];
  if(email)parts.push(["email:"+email,LIMIT]);
  await db.prepare("DELETE FROM preview_member_limits WHERE expires<=?").bind(t).run();
  for(const [key,limit] of parts){
    const bucket=await digest("preview:"+key+":"+window);
    const row=await db.prepare("INSERT INTO preview_member_limits(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count").bind(bucket,(window+1)*WINDOW).first();
    if(!row||row.count>limit)return false;
  }
  return true;
}
async function session(req,db){
  const token=cookie(req,SESSION);
  if(!/^[\w-]{43}$/.test(token))return response(200,{signedIn:false});
  const row=await db.prepare("SELECT s.email,s.provider,n.display_name AS name FROM preview_member_sessions s LEFT JOIN preview_member_session_names n ON n.secret=s.secret WHERE s.secret=? AND s.expires>?").bind(await digest(token),now()).first();
  return response(200,row?{signedIn:true,email:row.email,provider:row.provider,name:row.name||""}:{signedIn:false});
}
// The server alone picks the figure. A second spin returns the first result.
async function freeSpin(req,db,data){
  const token=cookie(req,SESSION);
  const who=/^[\w-]{43}$/.test(token)?await db.prepare("SELECT email,provider FROM preview_member_sessions WHERE secret=? AND expires>?").bind(await digest(token),now()).first():null;
  if(!who)return response(200,{signedIn:false,spun:false});
  const earlier=()=>db.prepare("SELECT prize FROM preview_member_spins WHERE email=?").bind(who.email).first();
  const row=await earlier();
  if(row||data.go!==true)return response(200,{signedIn:true,spun:!!row,prize:row?.prize||null});
  const prize=pickPrize(SPIN_PRIZES);
  const added=await db.prepare("INSERT INTO preview_member_spins(email,prize,provider,created) VALUES(?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING prize").bind(who.email,prize,who.provider,now()).first();
  if(added)return response(200,{signedIn:true,spun:true,prize:added.prize,fresh:true});
  const kept=await earlier();
  return response(200,{signedIn:true,spun:!!kept,prize:kept?.prize||null,fresh:false});
}
async function start(req,db,email,provider,name=""){
  const token=rand(),old=cookie(req,SESSION),t=now(),id=await digest(token);
  const q=[db.prepare("DELETE FROM preview_member_sessions WHERE expires<=?").bind(t),db.prepare("INSERT INTO preview_member_sessions(secret,email,provider,expires) VALUES(?,?,?,?)").bind(await digest(token),email,provider,t+TTL)];
  if(/^[\w-]{43}$/.test(old))q.push(db.prepare("DELETE FROM preview_member_sessions WHERE secret=?").bind(await digest(old)));
  q.push(db.prepare("DELETE FROM preview_member_session_names WHERE expires<=?").bind(t));
  if(name)q.push(db.prepare("INSERT INTO preview_member_session_names(secret,display_name,expires) VALUES(?,?,?)").bind(id,name,t+TTL));
  if(/^[\w-]{43}$/.test(old))q.push(db.prepare("DELETE FROM preview_member_session_names WHERE secret=?").bind(await digest(old)));
  await db.batch(q);
  return response(200,{signedIn:true,email,provider,name},[[SESSION,token,TTL],[NONCE,"",0]]);
}
export function googleFrame(req,lang,script="/account-preview-google.js"){
  if(req.method!=="GET"||req.headers.get("Sec-Fetch-Site")!=="same-origin"||req.headers.get("Sec-Fetch-Dest")!=="iframe")return response(403,{error:"request"});
  return new Response('<!doctype html><html lang="'+(lang==="pt"?"pt-BR":lang)+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:transparent;display:grid;place-items:center;height:100vh}</style><div id="google"></div><script src="'+script+'"></script></html>',{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","X-Frame-Options":"SAMEORIGIN","Referrer-Policy":"strict-origin","Content-Security-Policy":"default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data:; connect-src 'self' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; frame-ancestors 'self'; form-action 'none'; base-uri 'none'"}});
}
export async function memberPreview(req,db,action,liveOrigin=null){
  const origin=liveOrigin||ORIGIN;
  const host=new URL(req.url).origin;
  if(liveOrigin&&(!["https://mision13.com","https://www.mision13.com"].includes(liveOrigin)||host!=="https://m13-storefront.internal"))return response(403,{error:"request"});
  if((!liveOrigin&&host!==ORIGIN)||req.method!=="POST"||req.headers.get("Origin")!==origin||
    ![null,"same-origin"].includes(req.headers.get("Sec-Fetch-Site"))||req.headers.get("X-M13-Account")!=="1"||
    req.headers.get("Content-Type")?.split(";")[0]!=="application/json")return response(403,{error:"request"});
  if(liveOrigin){
    const backing=db;
    db={prepare:q=>backing.prepare(q.replaceAll("preview_member_","live_member_")),batch:qs=>backing.batch(qs)};
  }
  try{
    await db.batch(tables.map(q=>db.prepare(q)));
    if(action==="session")return session(req,db);
    if(action==="logout"){
      const token=cookie(req,SESSION);
      if(/^[\w-]{43}$/.test(token)){const id=await digest(token);await db.batch([db.prepare("DELETE FROM preview_member_sessions WHERE secret=?").bind(id),db.prepare("DELETE FROM preview_member_session_names WHERE secret=?").bind(id)]);}
      return response(200,{signedIn:false},[[SESSION,"",0],[NONCE,"",0]]);
    }
    if(action==="challenge"){
      if(!await rate(db,req))return response(429,{error:"retry"});
      const seed=rand(),nonce=await digest(seed);
      return response(200,{clientId:CLIENT,nonce,expiresIn:600},[[NONCE,seed,600]]);
    }
    const data=await body(req);
    if(!data)return response(400,{error:"invalid"});
    if(action==="spin")return freeSpin(req,db,data);
    if(action==="google"){
      if(!await rate(db,req))return response(429,{error:"retry"});
      const seed=cookie(req,NONCE);
      if(!/^[\w-]{43}$/.test(seed)||typeof data.credential!=="string")return response(401,{error:"invalid"});
      const {payload}=await jwtVerify(data.credential,keys,{issuer:["https://accounts.google.com","accounts.google.com"],audience:CLIENT,algorithms:["RS256"],maxTokenAge:600,requiredClaims:["sub","email","email_verified","nonce","iat","exp"]});
      if(payload.email_verified!==true||payload.nonce!==await digest(seed)||typeof payload.email!=="string")return response(401,{error:"invalid"});
      const t=now(); await db.prepare("DELETE FROM preview_member_google_used WHERE expires<=?").bind(t).run();
      const used=await db.prepare("INSERT INTO preview_member_google_used(nonce,expires) VALUES(?,?) ON CONFLICT(nonce) DO NOTHING RETURNING nonce").bind(payload.nonce,t+600).first();
      if(!used)return response(401,{error:"invalid"});
      return start(req,db,payload.email.toLowerCase(),"google",typeof payload.name==="string"?payload.name.trim().slice(0,120):"");
    }
    if(!["register","login"].includes(action))return response(404,{error:"route"});
    const email=typeof data.email==="string"?data.email.trim().toLowerCase():"",password=data.password;
    if(email.length>254||!/^([^\s@<>]+)@([^\s@<>]+)\.([^\s@<>]+)$/.test(email)||typeof password!=="string"||password.length<12||password.length>128)return response(400,{error:"invalid"});
    if(!await rate(db,req,email))return response(429,{error:"retry"});
    const row=await db.prepare("SELECT salt,password_hash FROM preview_member_accounts WHERE email=?").bind(email).first();
    const salt=row?.salt||rand(),derived=await kdf(password,salt);
    if(action==="register"){
      if(row)return response(401,{error:"invalid"});
      const added=await db.prepare("INSERT INTO preview_member_accounts(email,salt,password_hash,created) VALUES(?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING email").bind(email,salt,b64(derived),now()).first();
      if(!added)return response(401,{error:"invalid"});
    }else if(!row||!timingSafeEqual(derived,Buffer.from(row.password_hash,"base64url")))return response(401,{error:"invalid"});
    // A password account has not verified email ownership. Never link it to a Google
    // identity, any Shopify customer, or orders without separately verifying email ownership.
    return start(req,db,email,"password");
  }catch{return response(503,{error:"unavailable"});}
}
