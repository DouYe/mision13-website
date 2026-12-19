// Server-only. This module is never included in the static-asset manifest.
// Only POST is supported. Never expose list membership, addresses or provider responses.
const schema = ["Requested UTC","Email","Language","Status","Consent","Reference"];
const tokenEndpoint = "https://oauth2.googleapis.com/token";
const utf8 = new TextEncoder();
const encode = data => btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
const json64 = obj => encode(utf8.encode(JSON.stringify(obj)));
let bearer;
let preparedDB;

const respond = (status, code) => Response.json({result:code},{status,headers:{
  "Cache-Control":"private, no-store, max-age=0", "X-Robots-Tag":"noindex, nofollow",
  "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer",
  "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'",
  ...(status === 405 ? {Allow:"POST"} : {}),
  ...(status === 429 ? {"Retry-After":"600"} : {})
}});

function config(secret) {
  const cfg = JSON.parse(secret);
  if (!/^[a-z0-9-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com$/.test(cfg.issuer)
      || !/^[a-zA-Z0-9_-]{30,80}$/.test(cfg.sheet)
      || !/^[a-f0-9]{64}$/i.test(cfg.pepper) || typeof cfg.key !== "string") throw Error("configuration");
  return cfg;
}
async function googleJSON(url, options) {
  const r = await fetch(url,{...options,redirect:"error",signal:AbortSignal.timeout(8000)});
  if (!r.ok) {
    if (r.status === 401) bearer = undefined;
    const error=Error("provider");
    error.providerStatus=r.status;
    throw error;
  }
  return r.json();
}
async function authorization(cfg) {
  const now = Math.floor(Date.now()/1000);
  if (bearer?.until > now && bearer.issuer === cfg.issuer) return bearer.value;
  const privateKey = await crypto.subtle.importKey("pkcs8",Uint8Array.from(atob(cfg.key),c=>c.charCodeAt(0)),
    {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
  const unsigned = json64({alg:"RS256",typ:"JWT"})+"."+json64({
    iss:cfg.issuer, aud:tokenEndpoint, scope:"https://www.googleapis.com/auth/spreadsheets",
    iat:now-10, exp:now+3500
  });
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5",privateKey,utf8.encode(unsigned));
  const result = await googleJSON(tokenEndpoint,{method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:unsigned+"."+encode(signature)}).toString()
  });
  if (!result.access_token) throw Error("authorization");
  const value = "Bearer "+result.access_token;
  bearer = {value,issuer:cfg.issuer,until:now+Math.min(3300, Number(result.expires_in)-90)};
  return value;
}
const sheetBase = cfg => "https://sheets.googleapis.com/v4/spreadsheets/"+cfg.sheet+"/values";
async function readIndex(cfg, headers, includeReferences) {
  // Read just the schema and one-way references. No existing email column is fetched.
  const params = new URLSearchParams();
  params.append("ranges","Signups!A1:F1");
  if (includeReferences) params.append("ranges","Signups!F2:F");
  params.set("majorDimension","COLUMNS");
  const result = await googleJSON(sheetBase(cfg)+":batchGet?"+params,{headers});
  const [header,refs] = result.valueRanges || [];
  if (result.spreadsheetId !== cfg.sheet || !schema.every((s,i)=>header?.values?.[i]?.[0]===s)
      || (includeReferences && !refs?.range)) throw Error("schema");
  return refs?.values?.[0] || [];
}
export async function verifySheet(secret) {
  const cfg = config(secret);
  await readIndex(cfg,{Authorization:await authorization(cfg)},false);
}
async function register(cfg, email, lang, ref, check) {
  check.step=4;
  const headers = {Authorization:await authorization(cfg),"Content-Type":"application/json"};
  check.step=5;
  const existing = await readIndex(cfg,headers,true);
  if (existing.includes(ref)) return;
  check.step=6;
  const testDomain = /@example\.(?:com|org|net)$/.test(email);
  const row = [new Date().toISOString(),email,lang,testDomain?"Test":"Requested","18+ / shop-opening-v1",ref];
  const saved = await googleJSON(sheetBase(cfg)+"/Signups!A1:F:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS&includeValuesInResponse=true&responseValueRenderOption=UNFORMATTED_VALUE",
    {method:"POST",headers,body:JSON.stringify({majorDimension:"ROWS",values:[row]})});
  const changed = saved.updates;
  check.step=7;
  if (saved.spreadsheetId !== cfg.sheet || changed?.updatedRows !== 1 || changed.updatedColumns !== row.length
      || !row.every((value,i)=>changed.updatedData?.values?.[0]?.[i]===value)) throw Error("write");
}
export function address(value) {
  if (typeof value!=="string" || /[\u0000-\u001f\u007f-\uffff]/.test(value)) return null;
  const s = value.trim().toLowerCase();
  if (s.length>254 || s.includes("..") || /^[=+\-@]/.test(s)) return null;
  const [local,host,...extra] = s.split("@");
  if (extra.length || !local || !host || local.length>64 || local.startsWith(".") || local.endsWith(".")
     || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return null;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(host)) return null;
  return s;
}
async function payload(req) {
  if (!req.body || Number(req.headers.get("Content-Length"))>1024) return null;
  const reader = req.body.getReader();
  let line = "";
  const decoder = new TextDecoder("utf-8",{fatal:true});
  let remaining = 1024;
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      if ((remaining-=value.byteLength)<0) { await reader.cancel(); return null; }
      line+=decoder.decode(value,{stream:true});
    }
    const data = JSON.parse(line+decoder.decode());
    if (!data || !["en","es"].includes(data.lang) || data.adult!==true || data.consent!=="shop-opening-v1"
        || Object.keys(data).length!==4) return null;
    const email = address(data.email);
    return email ? {email,lang:data.lang} : null;
  } catch { return null; }
  finally { reader.releaseLock(); }
}
async function digests(pepper, ip, email) {
  const key = await crypto.subtle.importKey("raw",utf8.encode(pepper),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const digest = async s=>encode(await crypto.subtle.sign("HMAC",key,utf8.encode(s)));
  return Promise.all([digest("limit:"+ip),digest("opening:"+email)]);
}
async function acquire(db, client, ref) {
  // A single D1 transaction orders simultaneous submissions across isolates.
  // This table only holds short-lived, keyed rate counters and leases.
  const now = Math.floor(Date.now()/1000);
  if (preparedDB !== db) {
    await db.batch([
      db.prepare("CREATE TABLE IF NOT EXISTS opening_guard (id TEXT PRIMARY KEY, n INTEGER NOT NULL, until_s INTEGER NOT NULL)"),
      db.prepare("CREATE INDEX IF NOT EXISTS opening_guard_expiry ON opening_guard(until_s)")
    ]);
    preparedDB = db;
  }
  const bump = (id,seconds)=>db.prepare(
    "INSERT INTO opening_guard VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET n=CASE WHEN until_s<=? THEN 1 ELSE n+1 END, until_s=CASE WHEN until_s<=? THEN excluded.until_s ELSE until_s END RETURNING n"
  ).bind(id,now+seconds,now,now);
  const results = await db.batch([
    db.prepare("DELETE FROM opening_guard WHERE id IN (SELECT id FROM opening_guard WHERE until_s<=? LIMIT 24)").bind(now),
    bump("client:"+client,600)
  ]);
  if (!(results[1]?.results?.[0]?.n <= 8)) return "limited";
  // Reserve a minute of the Sheets service quota across all clients. Below the free quota even across window boundaries.
  const lease = await db.batch([
    bump("all:"+Math.floor(now/60),120),
    db.prepare("INSERT INTO opening_guard VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET until_s=excluded.until_s WHERE until_s<=? RETURNING n").bind("busy:"+ref,now+60,now)
  ]);
  if (!lease[1]?.results?.length) return "busy";
  if (!(lease[0]?.results?.[0]?.n <= 26)) return "quota";
  return "ok";
}
export async function join(req,env) {
  const url = new URL(req.url);
  if (url.pathname !== "/api/launch/join" || url.search) return respond(404,"unavailable");
  if (req.method!=="POST") return respond(405,"unavailable");
  if (!["https://mision13.com","https://www.mision13.com"].includes(url.origin)
      || req.headers.get("Origin")!==url.origin
      || ![null,"same-origin"].includes(req.headers.get("Sec-Fetch-Site"))) return respond(403,"unavailable");
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers.get("Content-Type")||"")) return respond(415,"invalid");
  const data = await payload(req);
  if (!data) return respond(400,"invalid");
  const check={step:1};
  try {
    const cfg = config(env.LAUNCH_SHEETS_AUTH);
    check.step=2;
    const [client,ref] = await digests(cfg.pepper,req.headers.get("CF-Connecting-IP")||"unknown",data.email);
    check.step=3;
    const lock = await acquire(env.DB,client,ref);
    if (lock==="limited") return respond(429,"later");
    if (lock==="busy") return respond(409,"retry");
    try {
      if (lock!=="ok") return respond(429,"later");
      await register(cfg,data.email,data.lang,ref,check);
      return respond(200,"saved");
    } finally {
      try { await env.DB.prepare("DELETE FROM opening_guard WHERE id=?").bind("busy:"+ref).run(); }
      catch { /* expires even if cleanup fails */ }
    }
  } catch (err) {
    const response=respond(503,"retry");
    // Only the reserved synthetic check receives a coarse, non-personal failure code.
    if (/^m13-qa-[a-z0-9-]+@example\.com$/.test(data.email)) {
      const code=Number(err.providerStatus)||(["TypeError","RangeError","ReferenceError","SyntaxError","DataError","NotSupportedError","InvalidAccessError","OperationError","TimeoutError"].indexOf(err.name)+1);
      response.headers.set("X-Opening-Stage",check.step+"."+code);
    }
    return response;
  }
}
