// Shared server helpers for customer services. No request bodies enter logs.
const utf8=new TextEncoder();
const bytes=value=>utf8.encode(value);
const encode=value=>Buffer.from(value).toString("base64url");
const decode=value=>Buffer.from(value,"base64url");
export const now=()=>Math.floor(Date.now()/1000);
export const random=()=>encode(crypto.getRandomValues(new Uint8Array(32)));
export const digest=async value=>encode(await crypto.subtle.digest("SHA-256",bytes(value)));
export const isRandom=value=>typeof value==="string"&&/^[\w-]{43}$/.test(value);
export const servicesEnabled=env=>Boolean(env?.DB&&isRandom(env.SHOP_SERVICE_KEY)&&
  decode(env.SHOP_SERVICE_KEY).length===32&&encode(decode(env.SHOP_SERVICE_KEY))===env.SHOP_SERVICE_KEY);
export const baseHeaders=()=>new Headers({"Cache-Control":"private, no-store, max-age=0",
  Vary:"Cookie, Origin","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer",
  "X-Robots-Tag":"noindex, nofollow","Cross-Origin-Resource-Policy":"same-origin",
  "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"});
export function cookie(req,name){
  const values=(req.headers.get("cookie")||"").split(";").map(s=>s.trim()).filter(s=>s.startsWith(name+"="));
  return values.length===1?values[0].slice(name.length+1):"";
}
export function setCookie(headers,name,value="",seconds=0,sameSite="Strict"){
  headers.append("Set-Cookie",name+"="+value+"; Path=/; Secure; HttpOnly; SameSite="+sameSite+"; Max-Age="+seconds);
}
export function result(status,data,headers=baseHeaders()){
  headers.set("Content-Type","application/json; charset=utf-8");
  return new Response(JSON.stringify(data),{status,headers});
}
export const failure=(status,reason="unavailable")=>result(status,{error:reason});
export function allowedWrite(req,origin,type="application/json"){
  const source=req.headers.get("Sec-Fetch-Site");
  return req.method==="POST"&&req.headers.get("Origin")===origin&&(!source||source==="same-origin")&&
    req.headers.get("X-M13-Service")==="1"&&!req.headers.get("X-M13-QA")&&
    req.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase()===type;
}
export function onlyKeys(value,names){
  return !!value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).every(k=>names.includes(k));
}
export async function readBytes(req,max){
  const length=req.headers.get("Content-Length");
  if(!req.body||(length!==null&&(!/^\d+$/.test(length)||Number(length)>max)))return null;
  const reader=req.body.getReader(),chunks=[];
  let count=0;
  for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    count+=value.length;
    if(count>max){await reader.cancel();return null}
    chunks.push(value);
  }
  if(!count||(length!==null&&Number(length)!==count))return null;
  const out=new Uint8Array(count);
  let i=0;
  for(const part of chunks){out.set(part,i);i+=part.length}
  return out;
}
export async function input(req,max=4096){
  try{
    const data=await readBytes(req,max);
    if(!data)return null;
    const value=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(data));
    return value&&typeof value==="object"&&!Array.isArray(value)?value:null;
  }catch{return null}
}

// Signing and encryption use independent per-purpose derived keys. Only the
// Worker holds the deployment secret. Neither cookies nor D1 contain that key.
async function key(env,purpose,algorithm,uses){
  const material=await crypto.subtle.importKey("raw",decode(env.SHOP_SERVICE_KEY),"HKDF",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:bytes("m13.shop.services.v1"),info:bytes(purpose)},
    material,algorithm,false,uses);
}
export async function opaque(env,purpose,value){
  const hmac=await key(env,"sign:"+purpose,{name:"HMAC",length:256,hash:"SHA-256"},["sign"]);
  return encode(await crypto.subtle.sign("HMAC",hmac,bytes(value)));
}
export async function seal(env,purpose,binding,data){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const aes=await key(env,"encrypt:"+purpose,{name:"AES-GCM",length:256},["encrypt"]);
  const body=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:bytes(binding)},aes,bytes(JSON.stringify(data)));
  return encode(iv)+"."+encode(body);
}
export async function unseal(env,purpose,binding,value){
  if(typeof value!=="string"||!/^[\w-]{16}\.[\w-]{22,32768}$/.test(value))return null;
  try{
    const [iv,text]=value.split(".");
    const aes=await key(env,"encrypt:"+purpose,{name:"AES-GCM",length:256},["decrypt"]);
    const data=await crypto.subtle.decrypt({name:"AES-GCM",iv:decode(iv),additionalData:bytes(binding)},aes,decode(text));
    return JSON.parse(new TextDecoder().decode(data));
  }catch{return null}
}

// A store member session proves a signed-in session only. Password sign-in
// does not establish mailbox ownership, a Shopify ID or any order lookup right.
export async function currentMember(req,db){
  const raw=cookie(req,"__Host-m13-preview-member");
  if(!isRandom(raw))return null;
  const secret=await digest(raw);
  const row=await db.prepare("SELECT provider FROM preview_member_sessions WHERE secret=? AND expires>?").bind(secret,now()).first();
  return row?{secret,provider:row.provider}:null;
}
export const sourceIp=req=>req.headers.get("CF-Connecting-IP")||"unknown";
export async function limit(env,group,buckets,seconds=900){
  const t=now(),slot=Math.floor(t/seconds),db=env.DB;
  await db.prepare("CREATE TABLE IF NOT EXISTS shop_rate_limits (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS shop_rate_expiry ON shop_rate_limits(expires)").run();
  await db.prepare("DELETE FROM shop_rate_limits WHERE expires<=?").bind(t).run();
  for(const [label,value,cap] of buckets){
    const bucket=await opaque(env,"rate",JSON.stringify([group,label,slot,value]));
    const row=await db.prepare("INSERT INTO shop_rate_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts").bind(bucket,(slot+1)*seconds).first();
    if(!row||row.attempts>cap)return false;
  }
  return true;
}
