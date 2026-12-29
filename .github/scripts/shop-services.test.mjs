import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./session-fixture.mjs";
import {digest,now,random,unseal,seal} from "../../_preview_src/shop-core.mjs";
import {finishOrderFlow} from "../../_preview_src/shop-orders.mjs";
import {servicePrefix,shopServices,shopFeatures} from "../../_preview_src/shop-services.mjs";

const ctx={origin:"https://preview.mision13.com",path:"/internal-fixture",prefix:servicePrefix};
const endpoint=ctx.origin+servicePrefix;
const envFor=()=>({DB:fixture(),SHOP_SERVICE_KEY:random(),SHOPIFY_CUSTOMER_CLIENT_ID:"local-account-fixture"});
const headers={Origin:ctx.origin,"Content-Type":"application/json","X-M13-Service":"1","Sec-Fetch-Site":"same-origin"};
function call(env,action,data={},Cookie="",extra={}){
  return shopServices(new Request(endpoint+action,{method:"POST",headers:{...headers,...(Cookie?{Cookie}:{}),...extra},body:JSON.stringify(data)}),env,ctx);
}
async function session(env){
  const raw=random(),secret=await digest(raw);
  const table=env.DB.raw;
  table.exec("CREATE TABLE IF NOT EXISTS preview_member_sessions(secret TEXT PRIMARY KEY,provider TEXT NOT NULL,expires INTEGER NOT NULL)");
  table.prepare("INSERT INTO preview_member_sessions VALUES(?,?,?)").run(secret,"password",now()+600);
  return {cookie:"__Host-m13-preview-member="+raw,secret};
}
const cookie=(r,name)=>r.headers.getSetCookie().find(s=>s.startsWith("__Host-m13-order-"+name+"="))?.split(";")[0];
async function begin(env,user){
  const res=await call(env,"orders/start",{lang:"es",currency:"MXN"},user.cookie);
  assert.equal(res.status,200);
  const url=new URL((await res.json()).authorize);
  const proof=cookie(res,"proof"),state=url.searchParams.get("state");
  const callback=new Request(endpoint+"orders/callback?state="+state+"&code=local-only",{headers:{cookie:proof}});
  return {callback,res,url,proof,state};
}
const customer=()=>({id:"gid://shopify/Customer/123",email:"never-return@example.invalid",
  orders:{nodes:[{number:127,processedAt:"2026-12-19T14:48:00Z",cancelledAt:null,financialStatus:"PAID",
    fulfillmentStatus:"UNFULFILLED",address:"omitted",trackingNumber:"omitted"}]}});
async function verified(env,user){
  const {callback}=await begin(env,user);
  const r=await finishOrderFlow(callback,env,ctx,async()=>customer());
  assert.equal(r.status,303);return {response:r,view:cookie(r,"view")};
}

test("Private services default to off and only expose capability booleans",async()=>{
  const e=envFor();
  assert.deepEqual(shopFeatures({}),{});
  assert.deepEqual(shopFeatures({...e,SHOP_SERVICE_KEY:"short"}),{});
  assert.deepEqual(shopFeatures({...e,SHOPIFY_CUSTOMER_CLIENT_ID:""}),{});
  assert.deepEqual(shopFeatures(e),{orders:true});
  assert.equal((await call({},"orders/recent")).status,404);
  for(const extra of [{Origin:"https://mision13.com"},{"Sec-Fetch-Site":"cross-site"},{"X-M13-Service":"0"},{"Content-Type":"text/plain"},{"X-M13-QA":"1"}]){
    const r=await call(e,"orders/recent",{},"",extra);
    assert.ok([403,404].includes(r.status));
    assert.ok(r.headers.get("cache-control").includes("no-store"));
    assert.equal(r.headers.get("referrer-policy"),"no-referrer");
  }
  assert.equal((await call(e,"orders/recent?qa=1")).status,403);
  assert.equal((await shopServices(new Request("https://m13-storefront.internal"+servicePrefix+"orders/recent"),e,ctx)).status,404);
  assert.equal((await shopServices(new Request(endpoint+"orders/recent"),e,ctx)).status,403);
  assert.equal(e.DB.raw.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table'").get().n,0);
});

test("No order lookup by member password, email, order number, body or partial session",async()=>{
  const env=envFor(),user=await session(env);
  assert.equal((await call(env,"orders/recent",{},user.cookie)).status,401);
  assert.equal((await call(env,"orders/start",{lang:"en",currency:"USD"})).status,401);
  for(const input of [{email:"buyer@example.invalid"},{order:1001},{subject:random()},{token:random()},{id:"A".repeat(9000)},[]]){
    assert.equal((await call(env,"orders/recent",input,user.cookie)).status,400);
    assert.equal((await call(env,"orders/start",{lang:"en",currency:"USD",...input,customer:"no"},user.cookie)).status,400);
  }
  assert.equal((await call(env,"orders/start",{lang:"es",currency:"MXN"},user.cookie+"; "+user.cookie)).status,401);
});
test("PKCE authorization and callback are shop-bound, session-bound and single-use",async()=>{
  const env=envFor(),a=await session(env),b=await session(env);
  const {res,url,proof,state,callback}=await begin(env,a);
  assert.equal(url.origin,"https://shopify.com");
  assert.equal(url.searchParams.get("redirect_uri"),endpoint+"orders/callback");
  assert.equal(url.searchParams.get("code_challenge_method"),"S256");
  assert.equal(url.searchParams.get("code_challenge"),await digest(proof.split("=")[1]));
  assert.ok(!url.href.includes(a.secret));
  assert.match(res.headers.getSetCookie()[0],/Secure; HttpOnly; SameSite=Lax; Max-Age=600/);
  const blocked=await finishOrderFlow(new Request(callback.url,{headers:{cookie:"__Host-m13-order-proof="+random()}}),env,ctx,assert.fail);
  assert.equal(blocked.status,400);
  const response=await finishOrderFlow(callback,env,ctx,async(_,scope,code,verifier,nonce)=>{
    assert.equal(code,"local-only");assert.equal(nonce,url.searchParams.get("nonce"));
    assert.equal(verifier,proof.split("=")[1]);return customer();
  });
  assert.equal(response.headers.get("location"),ctx.origin+ctx.path+"?lang=es&currency=MXN&page=account");
  const view=cookie(response,"view");
  assert.ok(!view.includes("example.invalid")&&!view.includes("shopify"));
  assert.match(response.headers.getSetCookie()[1],/Secure; HttpOnly; SameSite=Strict; Max-Age=300/);
  for(const denied of [view,a.cookie,b.cookie+"; "+view,a.cookie+"; "+view+"; "+view]){
    assert.equal((await call(env,"orders/recent",{},denied)).status,401);
  }
  const ok=await call(env,"orders/recent",{},a.cookie+"; "+view),body=await ok.json();
  assert.ok(body.seconds>0&&body.seconds<=300);
  assert.deepEqual(body.orders,[{number:127,date:"2026-12-19",cancelled:false,payment:"PAID",fulfillment:"UNFULFILLED"}]);
  assert.deepEqual(Object.keys(body).sort(),["orders","seconds"]);
  assert.equal((await finishOrderFlow(callback,env,ctx,assert.fail)).status,400);
  assert.ok(!response.headers.get("location").includes(state));
  const hide=await call(env,"orders/hide",{},a.cookie);
  assert.equal(hide.headers.getSetCookie().filter(c=>c.includes("Max-Age=0")).length,2);
  env.DB.raw.prepare("DELETE FROM preview_member_sessions WHERE secret=?").run(a.secret);
  assert.equal((await call(env,"orders/recent",{},a.cookie+"; "+view)).status,401);
});
test("Switched login, denied authorization and service errors cannot surface private fields",async()=>{
  const env=envFor(),a=await session(env);
  for(const reason of ["abort","expire","fail","missing"]){
    const {callback}=await begin(env,a);
    let calls=0;
    if(reason==="expire")env.DB.raw.exec("UPDATE preview_member_sessions SET expires=0");
    const request=reason==="abort"?new Request(callback.url+"&error=access_denied",{headers:callback.headers}):callback;
    const r=await finishOrderFlow(request,env,ctx,async()=>{
      calls++;if(reason==="fail")throw Error("private provider error");return {id:"1"};
    });
    env.DB.raw.prepare("UPDATE preview_member_sessions SET expires=?").run(now()+100);
    assert.equal(calls,["fail","missing"].includes(reason)?1:0);
    assert.equal(r.headers.get("location"),ctx.origin+ctx.path+"?lang=es&currency=MXN&page=account#orders-unavailable");
    assert.ok(cookie(r,"view").endsWith("="));assert.equal(await r.text(),"");
  }
});
test("Changed credential, elapsed buyer session and wrong host hide the order list",async()=>{
  const env=envFor(),a=await session(env),{view}=await verified(env,a);
  const bind=ctx.origin+"|"+a.secret,base=await unseal(env,"order-view",bind,view.split("=")[1]);
  for(const [scope,t] of [[bind,now()-1],["another.example|"+a.secret,now()+60]]){
    const value=await seal(env,"order-view",scope,{...base,expires:t});
    assert.equal((await call(env,"orders/recent",{},a.cookie+"; __Host-m13-order-view="+value)).status,401);
  }
  env.SHOP_SERVICE_KEY=random();
  assert.equal((await call(env,"orders/recent",{},a.cookie+"; "+view)).status,401);
});
test("Consent starts are time-bounded and superseded in the same session",async()=>{
  const env=envFor(),a=await session(env),old=await begin(env,a);
  const fresh=await begin(env,a);
  assert.equal((await finishOrderFlow(old.callback,env,ctx,assert.fail)).status,400);
  env.DB.raw.exec("UPDATE shop_order_flows SET expires=0");
  assert.equal((await finishOrderFlow(fresh.callback,env,ctx,assert.fail)).status,400);
  for(let i=0;i<4;i++)await begin(env,a);
  assert.equal((await call(env,"orders/start",{lang:"es",currency:"MXN"},a.cookie)).status,429);
});

function supportEnv(){
  const calls=[];
  const env={...envFor(),SHOP_SUPPORT_FROM:"info@mision13.com",SHOP_SUPPORT_RECIPIENT:"mision13store@outlook.com",
    SHOP_SUPPORT_MAIL:{send:async data=>{calls.push(data);return {messageId:random()}}}};
  return {env,calls};
}
const draft={lang:"es",topic:"delivery",reply:"shopper@example.invalid",body:"Pregunta sobre el paquete.",company:""};
const ticketFor=(env,n=-4)=>seal(env,"support-form",ctx.origin,{id:random(),issued:now()+n});
test("Support requires an approved sender and a single fixed destination",async()=>{
  const {env,calls}=supportEnv();
  assert.equal(shopFeatures(env).contact,true);
  for(const vars of [{SHOP_SUPPORT_FROM:"other@example.invalid"},{SHOP_SUPPORT_FROM:"other@mision13.com"},{SHOP_SUPPORT_RECIPIENT:"other@example.invalid"},{SHOP_SUPPORT_MAIL:null}]){
    assert.equal((await call({...env,...vars},"support/form")).status,404);
  }
  const r=await call(env,"support/form"),ticket=(await r.json()).ticket;
  assert.equal(r.status,200);assert.ok(ticket);
  assert.equal((await call(env,"support/send",{...draft,ticket:await ticketFor(env,-2000)})).status,409);
  assert.equal((await call(env,"support/send",{...draft,ticket:await ticketFor(env,5)})).status,409);
  assert.equal(calls.length,0);
});
test("Contact validation rejects injection, honeypots, unknown fields and oversized input",async()=>{
  const {env,calls}=supportEnv(),ticket=await ticketFor(env);
  for(const fields of [{reply:"bad"},{reply:""},{reply:"a@b.com\nBcc: user@example.invalid"},{topic:"constructor"},
    {body:" "},{body:"a".repeat(2001)},{body:"🎥".repeat(10000)},{body:"NUL\x00"},{company:"bot"},{lang:"el"},{to:"extra@example.invalid"}]){
    assert.equal((await call(env,"support/send",{...draft,ticket,...fields})).status,400);
  }
  assert.equal(calls.length,0);
});
test("The support binding accepts at most one copy and no request content is stored in SQLite",async()=>{
  const {env,calls}=supportEnv(),ticket=await ticketFor(env);
  const req=()=>call(env,"support/send",{...draft,ticket});
  const result=await Promise.all([req(),req()]);
  assert.deepEqual(result.map(r=>r.status).sort(),[202,409]);
  assert.equal(calls.length,1);
  const [mail]=calls;
  assert.equal(mail.to,env.SHOP_SUPPORT_RECIPIENT);assert.equal(mail.from,env.SHOP_SUPPORT_FROM);
  assert.deepEqual(Object.keys(mail).sort(),["from","subject","text","to"]);
  assert.ok(mail.text.includes(draft.reply)&&mail.text.includes(draft.body));
  const records=JSON.stringify(env.DB.raw.prepare("SELECT * FROM shop_rate_limits").all());
  assert.ok(!records.includes(draft.reply)&&!records.includes(draft.body));
});
test("A failed send never triggers retries or discloses provider errors",async()=>{
  const {env}=supportEnv();let count=0;
  env.SHOP_SUPPORT_MAIL.send=async()=>{count++;throw Error("provider secrets")};
  const ticket=await ticketFor(env);
  const res=await call(env,"support/send",{...draft,ticket});
  assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:"delivery"});
  assert.equal((await call(env,"support/send",{...draft,ticket})).status,409);assert.equal(count,1);
});
test("Direct contact is rate limited even when the browser changes sessions",async()=>{
  const {env,calls}=supportEnv();
  for(let i=0;i<4;i++){
    const r=await call(env,"support/send",{...draft,ticket:await ticketFor(env)});
    assert.equal(r.status,i===3?429:202);
  }
  assert.equal(calls.length,3);
});
test("Contact works without identity and rejects account-bearing requests",async()=>{
  const {env,calls}=supportEnv();
  const {cookie}=await session(env);
  for(const header of [{Cookie:cookie},{Authorization:"unneeded"}]){
    assert.equal((await call(env,"support/form",{},"",header)).status,403);
    assert.equal((await call(env,"support/send",{...draft,ticket:await ticketFor(env)},"",header)).status,403);
  }
  assert.equal(calls.length,0);
  assert.equal((await call(env,"support/form")).status,200);
});
test("An unconfirmed mail transport result is never a success",async()=>{
  const {env}=supportEnv();let count=0;
  env.SHOP_SUPPORT_MAIL.send=async()=>{count++;return {}};
  const ticket=await ticketFor(env);
  assert.equal((await call(env,"support/send",{...draft,ticket})).status,503);
  assert.equal((await call(env,"support/send",{...draft,ticket})).status,409);
  assert.equal(count,1);
});
