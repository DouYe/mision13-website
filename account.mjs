// Website authentication only. No order access, email subscriptions or browser tracking.
import {createRemoteJWKSet, jwtVerify} from "./.github/auth/google-jose.mjs";

const CLIENT_ID = "763927637979-dak5898v8s6bbu7u9j87arkef1pakgmk.apps.googleusercontent.com";
const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const issuers = ["https://accounts.google.com", "accounts.google.com"];
const ORIGINS = new Set(["https://mision13.com","https://www.mision13.com"]);
const PENDING = "__Host-m13-google";
const SESSION = "__Host-m13-site";
const AUTH_WINDOW = 15 * 60;
const LIFETIME = 7 * 86400;
const utf8 = new TextEncoder();
const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
const decode = text => Uint8Array.from(atob(text.replaceAll("-","+").replaceAll("_","/")), c=>c.charCodeAt(0));
const random = n => crypto.getRandomValues(new Uint8Array(n));
const hash = async value => encode(await crypto.subtle.digest("SHA-256",utf8.encode(value)));
const now = () => Math.floor(Date.now()/1000);

function respond(status,data,cookies=[]) {
  const headers = new Headers({
    "Cache-Control":"private, no-store, no-transform", "Vary":"Cookie, Origin", "Pragma":"no-cache",
    "X-Content-Type-Options":"nosniff", "X-Robots-Tag":"noindex, nofollow",
    "Referrer-Policy":"no-referrer", "Cross-Origin-Resource-Policy":"same-origin",
    "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
  });
  for (const [name,value="",ttl=0] of cookies) {
    headers.append("Set-Cookie",name+"="+value+"; Max-Age="+ttl+"; Path=/; Secure; HttpOnly; SameSite=Strict");
  }
  return Response.json(data,{status,headers});
}
const declined = () => respond(401,{error:"retry"});
const guest = () => respond(200,{signedIn:false});
function cookie(req,name) {
  const list=(req.headers.get("Cookie")||"").split(";").map(x=>x.trim()).filter(x=>x.startsWith(name+"="));
  return list.length===1 ? list[0].slice(name.length+1) : "";
}

// The client receives the digest. Only the matching first-party tab/browser
// can send back the HttpOnly seed. A verified digest can be spent just once.
async function challenge(req,origin) {
  const t=now();
  let seed=cookie(req,PENDING);
  if (!validSeed(seed,t+120)) seed=t+"."+encode(random(32));
  const expires=Number(seed.split(".")[0])+AUTH_WINDOW;
  const nonce=await hash(origin+"/google/"+seed);
  return respond(200,{clientId:CLIENT_ID,nonce,expiresIn:expires-t},[[PENDING,seed,expires-t]]);
}
function validSeed(seed,t) {
  if (!/^[0-9]{10}\.[\w-]{43}$/.test(seed)) return false;
  const created=Number(seed.split(".")[0]);
  return created<=t && t<created+AUTH_WINDOW;
}

async function credential(req) {
  const limit=8192;
  if (!req.body || Number(req.headers.get("Content-Length"))>limit) return;
  const reader=req.body.getReader();
  try {
    const bytes=new Uint8Array(limit);
    let size=0;
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      if (size+value.byteLength>limit) { await reader.cancel(); return; }
      bytes.set(value,size); size+=value.byteLength;
    }
    const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(0,size)));
    if (typeof data?.credential==="string" && Object.keys(data).length===1 &&
        /^[\w-]{1,1024}\.[\w-]+\.[\w-]+$/.test(data.credential)) return data.credential;
  } catch { return; }
  finally { reader.releaseLock(); }
}

async function identity(token,nonce,issued) {
  let claims;
  try {
    const verified=await jwtVerify(token, googleKeys, {
      issuer:issuers, audience:CLIENT_ID, algorithms:["RS256"], maxTokenAge:AUTH_WINDOW,
      requiredClaims:["sub","email","email_verified","nonce","iat","exp"], clockTolerance:15
    });
    if (!verified.protectedHeader.kid) return;
    claims=verified.payload;
  } catch (error) {
    // Never log the credential or provider errors that can contain identity claims.
    if (error.code==="ERR_JWKS_TIMEOUT" || !error.code || error.code==="ERR_JOSE_GENERIC") throw Error("provider");
    return;
  }
  if (claims.aud!==CLIENT_ID || (claims.azp!==undefined && claims.azp!==CLIENT_ID) ||
      claims.nonce!==nonce || claims.email_verified!==true || claims.iat<issued-15 || claims.exp<=now() ||
      typeof claims.sub!=="string" || !claims.sub.length || claims.sub.length>255 ||
      typeof claims.email!=="string" || claims.email.length>254 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(claims.email)) return;
  // Only show a verified address. Never use an email to link to another account.
  return {sub:claims.sub,email:claims.email};
}

// Store neither Google tokens nor a readable profile. A random per-login browser
// secret unlocks this session only. D1 holds a lookup digest and ciphertext.
// A signed-out row keeps just the spent nonce until the challenge expires.
const table = "CREATE TABLE IF NOT EXISTS site_sessions ("+
  "spent TEXT PRIMARY KEY, lookup TEXT UNIQUE, sealed TEXT, expires INTEGER NOT NULL)";
const index = "CREATE INDEX IF NOT EXISTS site_session_expiry ON site_sessions(expires)";
const lookup = (origin,secret) => hash(origin+"/session/"+secret);
const sessionKey = secret => crypto.subtle.importKey("raw",decode(secret),"AES-GCM",false,["encrypt","decrypt"]);
const cipher = (origin,expires,iv) => ({name:"AES-GCM",iv,additionalData:utf8.encode(origin+"|"+expires)});
function sessionSecret(req) {
  const token=cookie(req,SESSION);
  return /^[\w-]{43}$/.test(token) ? token : "";
}
const signedIn = (user,expires) => respond(200,{signedIn:true,email:user.email,expiresIn:expires-now()});

async function verify(req,db,origin) {
  const seed=cookie(req,PENDING);
  if (!validSeed(seed,now())) return declined();
  const token=await credential(req);
  if (!token) return declined();
  const nonce=await hash(origin+"/google/"+seed);
  const user=await identity(token,nonce,Number(seed.split(".")[0]));
  if (!user || !validSeed(seed,now())) return declined();
  const secret=encode(random(32)), iv=random(12), t=now(), expires=t+LIFETIME;
  const sealed=encode(iv)+"."+encode(await crypto.subtle.encrypt(cipher(origin,expires,iv),
    await sessionKey(secret),utf8.encode(JSON.stringify(user))));
  const id=await lookup(origin,secret);
  const previous=sessionSecret(req);
  const statements=[
    db.prepare(table), db.prepare(index),
    db.prepare("DELETE FROM site_sessions WHERE expires<=?").bind(t),
    db.prepare("INSERT INTO site_sessions(spent,lookup,sealed,expires) VALUES (?,?,?,?) "+
      "ON CONFLICT(spent) DO NOTHING RETURNING expires").bind(nonce,id,sealed,expires)
  ];
  if (previous) statements.push(db.prepare("UPDATE site_sessions SET lookup=NULL,sealed=NULL,expires=? "+
      "WHERE lookup=? AND EXISTS (SELECT 1 FROM site_sessions WHERE lookup=?)")
    .bind(t+AUTH_WINDOW,await lookup(origin,previous),id));
  const results=await db.batch(statements);
  if (results.some(row=>row.success===false)) throw Error("storage");
  if (!results[3].results?.length) return declined();
  return respond(200,{signedIn:true,email:user.email,expiresIn:LIFETIME},[[PENDING],[SESSION,secret,LIFETIME]]);
}

async function session(req,db,origin) {
  const secret=sessionSecret(req);
  if (!secret) return guest();
  const row=await db.prepare("SELECT sealed,expires FROM site_sessions WHERE lookup=? AND expires>?")
    .bind(await lookup(origin,secret),now()).first();
  if (!row) return guest();
  const [iv,body]=row.sealed.split(".");
  const clear=await crypto.subtle.decrypt(cipher(origin,row.expires,decode(iv)),await sessionKey(secret),decode(body));
  return signedIn(JSON.parse(new TextDecoder().decode(clear)),row.expires);
}

async function logout(req,db,origin) {
  const secret=sessionSecret(req);
  if (secret) {
    const result=await db.prepare("UPDATE site_sessions SET lookup=NULL,sealed=NULL,expires=? WHERE lookup=?")
      .bind(now()+AUTH_WINDOW,await lookup(origin,secret)).run();
    if (result.success===false) throw Error("storage");
  }
  return respond(200,{signedIn:false},[[PENDING],[SESSION]]);
}

// Only this small same-origin frame can load Google Identity Services. It is
// mounted only on sign-in intent. No token crosses a window message boundary.
function button(req,lang) {
  if (req.method!=="GET" || req.headers.get("Sec-Fetch-Site")!=="same-origin" ||
      req.headers.get("Sec-Fetch-Dest")!=="iframe") return respond(403,{error:"embed"});
  return new Response(`<!doctype html><html lang="${lang}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Google · MISIÓN13</title>
    <style>html,body{margin:0;overflow:hidden;background:transparent}body{display:grid;place-items:center;height:100vh}</style>
    </head><body><div id="google"></div><script src="/google-button.js?v=148411b95454"></script></body></html>`,{
    headers:{
      "Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store, no-transform",
      "X-Robots-Tag":"noindex, nofollow","X-Frame-Options":"SAMEORIGIN",
      "X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin",
      "Cross-Origin-Resource-Policy":"same-origin","Permissions-Policy":"camera=(), microphone=(), geolocation=()",
      "Content-Security-Policy":"default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; "+
        "style-src 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data:; "+
        "connect-src 'self' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; "+
        "frame-ancestors 'self'; form-action 'none'; object-src 'none'; base-uri 'none'"
    }
  });
}

export async function account(req,db) {
  const url=new URL(req.url);
  const {origin,pathname}=url;
  if (!ORIGINS.has(origin) || url.search) return respond(403,{error:"origin"});
  const frame=/^\/api\/account\/button\/(en|es)$/.exec(pathname);
  if (frame) return button(req,frame[1]);
  if (req.headers.get("Origin")!==origin ||
      ![null,"same-origin"].includes(req.headers.get("Sec-Fetch-Site"))) return respond(403,{error:"origin"});
  if (req.method!=="POST") return respond(405,{error:"method"});
  if (req.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase()!=="application/json" ||
      req.headers.get("X-M13-Account")!=="1") return respond(415,{error:"format"});
  try {
    switch (pathname) {
      case "/api/account/challenge": return await challenge(req,origin);
      case "/api/account/verify": return await verify(req,db,origin);
      case "/api/account/session": return await session(req,db,origin);
      case "/api/account/logout": return await logout(req,db,origin);
      default: return respond(404,{error:"route"});
    }
  } catch { return respond(503,{error:"unavailable"}); }
}
