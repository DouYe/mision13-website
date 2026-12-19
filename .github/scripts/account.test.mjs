import {test} from "node:test";
import assert from "node:assert/strict";
import {generateKeyPairSync,sign} from "node:crypto";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";
import {account} from "../../account.mjs";

const main="https://mision13.com",www="https://www.mision13.com";
test("Facebook deletion instructions work without authentication or analytics in ES and EN",()=>{
  const page=name=>readFileSync(new URL("../../"+name,import.meta.url),"utf8");
  const html=page("privacy/data-deletion/index.html");
  const privacy=page("privacy/index.html");
  for (const language of ["es","en"]) {
    assert.ok(privacy.includes('/privacy/data-deletion/?lang='+language));
    const block=html.split('data-lang-block="'+language+'"')[1].split("</div>")[0];
    for(const item of ["facebook.com/settings?tab=applications","mailto:mision13store@outlook.com","/?lang="+language+"#account","/?lang="+language+"#wishlist"])assert.ok(block.includes(item));
  }
  assert.doesNotMatch(html,/<form|<iframe|account\.js|<script[^>]+https:/i);
  const controllers=[];
  const events=[];
  const document={body:{dataset:{page:"data-deletion"}},documentElement:{},querySelectorAll:s=>s==="[data-lang-switch]"?
    [{dataset:{langSwitch:"es"},classList:{toggle(){}},setAttribute(){},addEventListener(_,cb){controllers.push(cb)}}]:[],
    getElementById:()=>null,querySelector:()=>null,addEventListener(){}};
  const location={protocol:"https:",href:main+"/privacy/data-deletion/?lang=en",pathname:"/privacy/data-deletion/",search:"?lang=en",origin:main};
  const window={location,dispatchEvent(){}};
  new Script(page("site-config.js")).runInNewContext({window});
  window.MISION13_CONFIG.analytics={firstPartyEndpoint:"/api/event",cloudflareToken:"disabled-by-page"};
  new Script(page("app.js")).runInNewContext({window,location,document,URL,URLSearchParams,Event,navigator:{language:"en",sendBeacon:()=>events.push("sent")}});
  assert.equal(document.documentElement.lang,"en");
  controllers[0]();
  assert.equal(document.documentElement.lang,"es");
  assert.deepEqual(events,[]);
});

test("rotating the open panel redraws one Google button without a prompt or a new session",async()=>{
  const code=readFileSync(new URL("../../google-button.js",import.meta.url),"utf8");
  const origin=main, messages=[], widths=[], calls=[];
  let count=0, resize, current, frame, nextTimer=1;
  const host={
    replaceChildren(){if (frame) frame.isConnected=false;frame=null;},
    querySelector(name){assert.equal(name,"iframe");return frame}
  };
  const id={
    initialize(config){count++;current=config;},
    renderButton(target,config){
      assert.equal(target,host);
      assert.equal(config.locale,"es");
      assert.equal(frame,null);
      widths.push(config.width);
      frame={isConnected:true,addEventListener(type,listener){assert.equal(type,"load");listener()}};
    }
  };
  const window={parent:{postMessage(msg,to){assert.equal(to,main);messages.push({...msg})}},
    google:{accounts:{id}},addEventListener(name,listener){if(name==="resize")resize=listener}};
  const document={getElementById(){return host},documentElement:{lang:"es",clientWidth:374},
    createElement(){return {}},head:{append(el){assert.equal(el.src,"https://accounts.google.com/gsi/client?hl=es");el.onload()}}};
  const fetch=async(url,o)=>{
    calls.push(url);
    assert.equal(o.credentials,"same-origin");
    if(url.endsWith("/challenge"))return Response.json({clientId:"site",nonce:"short-lived",expiresIn:300});
    assert.equal(JSON.parse(o.body).credential,"unit-test-only");
    return Response.json({signedIn:true,email:user});
  };
  const timers=new Map();
  new Script(code).runInNewContext({window,document,location:{origin},AbortSignal,fetch,
    setTimeout(fn,ms){const key=nextTimer++;if(ms<500)timers.set(key,fn);return key},
    clearTimeout(key){timers.delete(key)}});
  await new Promise(resolve=>setImmediate(resolve));
  function rotate(width) {
    document.documentElement.clientWidth=width;
    resize();resize();
    for(const task of timers.values())task();
    timers.clear();
  }
  rotate(274);rotate(274);rotate(374);
  assert.deepEqual(widths,[360,262,360]);
  assert.equal(count,1);
  assert.equal(current.auto_select,false);
  assert.equal(current.ux_mode,"popup");
  assert.equal(current.nonce,"short-lived");
  assert.deepEqual(calls,["/api/account/challenge"]);
  await current.callback({credential:"unit-test-only"});
  await current.callback({credential:"unit-test-only"});
  rotate(274);
  assert.equal(widths.length,3);
  assert.deepEqual(calls,["/api/account/challenge","/api/account/verify"]);
  assert.deepEqual(messages.map(m=>m.state),["ready","ready","ready","verifying","complete"]);
  for(const message of messages) assert.deepEqual(Object.keys(message),["type","state"]);
});
const google="https://www.googleapis.com/oauth2/v3/certs";
const user="collector@example.com";
const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048});
const key={...publicKey.export({format:"jwk"}),use:"sig",alg:"RS256",kid:"fixture"};
const remote=[];
globalThis.fetch=async (url,opt)=>{
  remote.push(url.toString());
  assert.equal(url.toString(),google);
  assert.equal(opt.redirect,"manual");
  assert.ok(!new Headers(opt.headers).has("authorization"));
  return Response.json({keys:[key]});
};
function fixture(){
  const raw=new DatabaseSync(":memory:");
  const db={
    raw,
    prepare(sql){
      const stmt={values:[],bind(...a){stmt.values=a;return stmt;},
        run(){return {success:true,results:raw.prepare(sql).all(...stmt.values)}},
        first(){return raw.prepare(sql).get(...stmt.values)}};
      return stmt;
    },
    batch(stmts){
      raw.exec("BEGIN");
      try {const res=stmts.map(s=>s.run());raw.exec("COMMIT");return res}
      catch(e){raw.exec("ROLLBACK");throw e}
    }
  };
  return db;
}
function route(db,path,cookies="",body={},extra={},origin=main) {
  const headers={Origin:origin,"Sec-Fetch-Site":"same-origin","Content-Type":"application/json",
    Cookie:cookies,"X-M13-Account":"1",...extra};
  return account(new Request(origin+"/api/account/"+path,{method:"POST",headers,
    body:typeof body==="string"?body:JSON.stringify(body)}),db);
}
const readCookie=(res,name)=>res.headers.getSetCookie().find(c=>c.startsWith("__Host-m13-"+name+"=")).split(";")[0];
async function challenge(db,origin=main){
  const res=await route(db,"challenge","",{}, {},origin);
  assert.equal(res.status,200);
  assert.match(res.headers.get("cache-control"),/no-store/);
  assert.match(res.headers.get("set-cookie"),/; Path=\/; Secure; HttpOnly; SameSite=Strict/);
  const {nonce,clientId}=await res.json();
  assert.match(clientId,/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/);
  const seed=readCookie(res,"google");
  assert.ok(!seed.includes(nonce));
  return {nonce,clientId,seed};
}
const utc=()=>Math.floor(Date.now()/1000);
const pack=value=>Buffer.from(JSON.stringify(value)).toString("base64url");
function token(c,options={},head={}) {
  const payload={iss:"https://accounts.google.com",sub:"1234567891123",aud:c.clientId,azp:c.clientId,
    email:user,email_verified:true,iat:utc(),exp:utc()+3600,nonce:c.nonce,...options};
  const encoded=pack({alg:"RS256",typ:"JWT",kid:"fixture",...head})+"."+pack(payload);
  return {credential:encoded+"."+sign("sha256",Buffer.from(encoded),privateKey).toString("base64url")};
}
async function login(db,origin=main) {
  const c=await challenge(db,origin);
  const res=await route(db,"verify",c.seed,token(c),{},origin);
  assert.equal(res.status,200);
  const cookie=readCookie(res,"site");
  assert.equal(readCookie(res,"google"),"__Host-m13-google=");
  assert.match(res.headers.getSetCookie().join(),/Max-Age=604800; Path=\/; Secure; HttpOnly; SameSite=Strict/);
  const data=await res.json();
  assert.deepEqual(Object.keys(data).sort(),["email","expiresIn","signedIn"]);
  assert.equal(data.signedIn,true);
  assert.equal(data.email,user);
  assert.doesNotMatch(cookie,/example|collector/);
  return {c,cookie};
}

test("a Google session works across pages, stores only ciphertext and is revoked on sign-out",async()=>{
  const db=fixture();
  assert.deepEqual(await (await route(db,"session")).json(),{signedIn:false});
  assert.equal(remote.length,0);
  const {cookie,c}=await login(db);
  assert.deepEqual(remote,[google]);
  const row=db.raw.prepare("SELECT * FROM site_sessions").get();
  assert.equal(row.spent,c.nonce);
  for(const v of [cookie.split("=")[1],c.seed,user,"1234567891123"]) assert.ok(!JSON.stringify(row).includes(v));
  const session=await route(db,"session",cookie);
  assert.equal((await session.json()).email,user);
  assert.match(session.headers.get("Cache-Control"),/private, no-store/);
  assert.equal((await route(db,"verify",c.seed,token(c))).status,401);
  const out=await route(db,"logout",cookie);
  assert.equal(out.status,200);
  assert.equal(out.headers.getSetCookie().length,2);
  for(const v of out.headers.getSetCookie()) assert.match(v,/Max-Age=0/);
  assert.equal(db.raw.prepare("SELECT sealed FROM site_sessions").get().sealed,null);
  assert.deepEqual(await (await route(db,"session",cookie)).json(),{signedIn:false});
  assert.equal((await route(db,"verify",c.seed,token(c))).status,401);
  assert.equal(remote.length,1);
});

test("signed credentials must belong to this client, browser and a verified, current Google account",async()=>{
  const db=fixture(),c=await challenge(db),other=await challenge(db);
  for (const options of [
    {aud:"other"},{aud:[c.clientId,"other"]},{azp:"other"},{iss:"https://example.com"},
    {sub:""},{nonce:other.nonce},{nonce:undefined},{email_verified:false},{email_verified:"true"},
    {iat:utc()-1900},{iat:utc()+500},{exp:utc()-400},{email:""},{email:"a@x.test\nok"}
  ]) assert.equal((await route(db,"verify",c.seed,token(c,options))).status,401);
  const good=token(c);
  for(const data of [{...good,consent:true},{credential:good.credential.slice(0,-8)+"aaaaaaaa"},
                     {credential:"no"},{credential:"x".repeat(9000)},{},token(c,{},{alg:"none"})]){
    const res=await route(db,"verify",c.seed,data);
    assert.equal(res.status,401);
    assert.ok(!res.headers.has("set-cookie"));
    assert.deepEqual(await res.json(),{error:"retry"});
  }
  assert.equal((await route(db,"verify","",good)).status,401);
  assert.equal((await route(db,"verify",other.seed,good)).status,401);
  assert.equal((await route(db,"verify",c.seed+"; "+c.seed,good)).status,401);
  assert.equal((await route(db,"verify",c.seed,good,{},www)).status,401);
  assert.equal((await route(db,"verify",c.seed,good)).status,200);
});

test("no cross-origin requests, guest tracking, token in URLs or background sign-in",async()=>{
  const db=fixture();
  const before=remote.length;
  for(const endpoint of ["challenge","session","verify","logout"]){
    assert.equal((await route(db,endpoint,"",{},{Origin:www})).status,403);
    assert.equal((await route(db,endpoint,"",{},{"Sec-Fetch-Site":"same-site"})).status,403);
    assert.equal((await route(db,endpoint,"",{},{"Content-Type":"text/plain"})).status,415);
    assert.equal((await route(db,endpoint,"",{},{"X-M13-Account":""})).status,415);
    assert.equal((await route(db,endpoint+"?x=1")).status,403);
    assert.equal((await route(db,endpoint,"",{},{},"https://preview.mision13.com")).status,403);
    const get=await account(new Request(main+"/api/account/"+endpoint,{headers:{Origin:main}}),db);
    assert.equal(get.status,405);
    assert.ok(!get.headers.has("access-control-allow-origin"));
  }
  for(const locale of ["es","en"]){
    const path=main+"/api/account/button/"+locale;
    const frame=await account(new Request(path,{headers:{"Sec-Fetch-Dest":"iframe","Sec-Fetch-Site":"same-origin"}}),db);
    assert.equal(frame.status,200);
    assert.match(frame.headers.get("Content-Security-Policy"),/frame-ancestors 'self'/);
    assert.equal(frame.headers.get("X-Frame-Options"),"SAMEORIGIN");
    assert.doesNotMatch(await frame.text(),/shopify|form |launch|@/i);
    assert.equal((await account(new Request(path),db)).status,403);
  }
  assert.equal(remote.length,before);
  for(const path of ["index.html","catalog/index.html","account.js","google-button.js"]){
    const text=readFileSync(new URL("../../"+path,import.meta.url),"utf8");
    assert.doesNotMatch(text,/shopify\.com|accounts\.id\.prompt|localStorage\.setItem|client_secret|\/social\//i);
    if(path!=="google-button.js") assert.doesNotMatch(text,/accounts\.google\.com\/gsi\/client/);
  }
});

test("simultaneous submissions spend a challenge once, followed by safe recovery",async()=>{
  const db=fixture(),c=await challenge(db);
  const results=await Promise.all([route(db,"verify",c.seed,token(c)),route(db,"verify",c.seed,token(c))]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,401]);
  const first=readCookie(results.find(r=>r.ok),"site");
  const next=await challenge(db);
  const logged=await route(db,"verify",next.seed+"; "+first,token(next));
  assert.equal(logged.status,200);
  assert.deepEqual(await (await route(db,"session",first)).json(),{signedIn:false});
  const cookie=readCookie(logged,"site");
  const failing=await route({},"session",cookie);
  assert.equal(failing.status,503);
  assert.deepEqual(await failing.json(),{error:"unavailable"});
  db.raw.exec("UPDATE site_sessions SET expires=1");
  assert.deepEqual(await (await route(db,"session",cookie)).json(),{signedIn:false});
  await login(db,www);
  assert.equal(db.raw.prepare("SELECT COUNT(*) AS n FROM site_sessions").get().n,1);
});
