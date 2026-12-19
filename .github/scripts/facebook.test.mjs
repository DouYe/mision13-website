import {test} from "node:test";
import assert from "node:assert/strict";
import {createHmac, randomBytes} from "node:crypto";
import {readFileSync} from "node:fs";
import {account} from "../../account.mjs";
import {fixture} from "./session-fixture.mjs";
import {callback,deauthorize,facebookStart,facebookMode,fbCookie} from "../auth/facebook.mjs";

const origin="https://mision13.com",www="https://www.mision13.com";
const root="/api/account/",begin="facebook/begin/en/home";
const secret=randomBytes(16).toString("hex"), stubToken="test-only-no-network";
const now=()=>Math.floor(Date.now()/1000);
const cookie=(res,name)=>res.headers.getSetCookie().find(s=>s.startsWith(name+"="))?.split(";")[0];
const hmac=(s,encoding="hex")=>createHmac("sha256",secret).update(s).digest(encoding);
const unique=()=>randomBytes(32).toString("base64url");
const stubId="12000000000000009";
const calls=[];
let exchange,profile;
globalThis.fetch=async(url,options)=>{
  calls.push({url:new URL(url),options});
  if(new URL(url).pathname.endsWith("/oauth/access_token"))
    return exchange?.()||Response.json({access_token:stubToken,token_type:"bearer",expires_in:3600});
  if(new URL(url).pathname.endsWith("/me")) return profile?.()||Response.json({id:stubId});
  throw Error("unexpected request");
};
function post(db,name,token="",base=origin,extra={},key=secret){
  return account(new Request(base+root+name,{method:"POST",body:"{}",headers:{
    "Sec-Fetch-Site":"same-origin","X-M13-Account":"1","Content-Type":"application/json",
    Origin:base,Cookie:token,...extra}}),db,key);
}
async function start(db,lang="en",page="home",base=origin){
  const res=await post(db,"facebook/begin/"+lang+"/"+page,"",base);
  assert.equal(res.status,200);
  const seed=cookie(res,fbCookie);
  assert.match(seed,/^__Host-m13-facebook=\d{10}\.[\w-]{43}\.(en|es)\.(home|catalog)$/);
  assert.match(res.headers.get("set-cookie"),/Max-Age=900; Path=\/; Secure; HttpOnly; SameSite=Lax/);
  const target=new URL((await res.json()).url);
  assert.equal(target.origin,"https://www.facebook.com");
  assert.match(target.pathname,/^\/v\d+\.0\/dialog\/oauth$/);
  assert.equal(target.searchParams.get("client_id"),"1499617118962951");
  assert.equal(target.searchParams.get("redirect_uri"),base+callback);
  assert.equal(target.searchParams.get("scope"),"public_profile");
  assert.equal(target.searchParams.get("response_type"),"code");
  assert.ok(!target.href.includes(secret) && !target.href.includes(seed.split(".")[1]));
  assert.match(res.headers.get("cache-control"),/no-store/);
  return {base,seed,state:target.searchParams.get("state"),code:unique()};
}
function finish(db,flow,query=new URLSearchParams({code:flow.code,state:flow.state}),key=secret){
  return account(new Request(flow.base+callback+"?"+query,{headers:{
    Cookie:flow.seed,"Sec-Fetch-Site":"cross-site","Sec-Fetch-Dest":"document"}}),db,key);
}
const sessionCookie=res=>cookie(res,"__Host-m13-site");
const status=async(db,token,base=origin)=>(await post(db,"session",token,base)).json();
function checkRedirect(res,target){
  assert.equal(res.status,303);
  assert.equal(res.headers.get("location"),target);
  assert.equal(res.body,null);
  assert.match(res.headers.get("cache-control"),/no-store/);
  assert.equal(res.headers.get("referrer-policy"),"no-referrer");
  assert.ok(!res.headers.has("access-control-allow-origin"));
}
async function login(db,lang="en",page="home",base=origin){
  const flow=await start(db,lang,page,base);
  const result=await finish(db,flow);
  checkRedirect(result,(page==="home"?"/":"/catalog/")+"?lang="+lang+"#facebook-ok");
  assert.equal(cookie(result,fbCookie),fbCookie+"=");
  assert.equal(cookie(result,"__Host-m13-google"),"__Host-m13-google=");
  assert.match(result.headers.getSetCookie().join(),/Max-Age=604800; Path=\/; Secure; HttpOnly; SameSite=Strict/);
  return sessionCookie(result);
}
function removal(values={},key=secret){
  const body=Buffer.from(JSON.stringify({algorithm:"HMAC-SHA256",user_id:stubId,
    issued_at:now(),...values})).toString("base64url");
  const signature=createHmac("sha256",key).update(body).digest("base64url");
  return "signed_request="+signature+"."+body;
}
function remove(db,body,contentType="application/x-www-form-urlencoded; charset=UTF-8"){
  return account(new Request(origin+deauthorize,{method:"POST",headers:{"Content-Type":contentType},body}),db,secret);
}
test("absent configuration leaves guest, alert and Google behavior unchanged",async()=>{
  const db=fixture();
  const before=calls.length;
  for(const key of ["",null,"invalid"]){
    assert.equal(facebookMode(key),"");
    assert.deepEqual(await (await post(db,"session","",origin,{},key)).json(),{signedIn:false});
    const res=await post(db,begin,"",origin,{},key);
    assert.equal(res.status,503);
    assert.equal(res.headers.get("set-cookie"),null);
  }
  assert.deepEqual(await status(db,""),{signedIn:false,facebook:facebookMode(secret)});
  for(const [extra,expected] of [[{Origin:www},403],[{"Sec-Fetch-Site":"same-site"},403],
      [{"Content-Type":"text/plain"},415],[{"X-M13-Account":""},415]]){
    assert.equal((await post(db,begin,"",origin,extra)).status,expected);
  }
  assert.equal((await post(db,begin,"","https://preview.mision13.com")).status,403);
  assert.equal((await post(db,begin+"?next=other")).status,403);
  assert.equal((await post(db,"facebook/begin/en/other")).status,404);
  assert.equal((await account(new Request(origin+root+begin),db,secret)).status,403);
  assert.equal((await post(db,"facebook/callback")).status,405);
  assert.equal(calls.length,before);
});
test("bilingual Facebook return uses only the original host and page and keeps profile data private",async()=>{
  for(const base of [origin,www]) for(const lang of ["en","es"]) for(const page of ["home","catalog"]){
    const db=fixture();
    const before=calls.length;
    const token=await login(db,lang,page,base);
    const [exchange,me]=calls.slice(before);
    assert.equal(calls.length,before+2);
    assert.equal(exchange.url.origin,"https://graph.facebook.com");
    assert.equal(exchange.url.search,"");
    assert.equal(exchange.options.method,"POST");
    assert.equal(exchange.options.body.get("redirect_uri"),base+callback);
    assert.equal(exchange.options.body.get("client_secret"),secret);
    assert.equal(exchange.options.body.get("client_id"),"1499617118962951");
    assert.equal(me.url.origin,"https://graph.facebook.com");
    assert.equal(me.url.searchParams.get("fields"),"id");
    assert.equal(me.url.searchParams.get("appsecret_proof"),hmac(stubToken));
    assert.equal(me.options.headers.Authorization,"Bearer "+stubToken);
    for (const call of [exchange,me]) {
      assert.equal(call.options.redirect,"manual");
      assert.ok(!call.url.href.includes(secret) && !call.url.href.includes(stubToken));
    }
    const session=await status(db,token,base);
    assert.equal(session.provider,"facebook");
    assert.equal(session.signedIn,true);
    assert.equal(session.email,"");
    assert.ok(session.expiresIn>604000 && session.expiresIn<=604800);
    assert.equal((await status(db,token,base===www?origin:www)).signedIn,false);
    const row=db.raw.prepare("SELECT * FROM site_sessions").get();
    assert.match(row.sealed,/^fb:[\w-]{43}$/);
    for(const value of [stubId,stubToken,token.split("=")[1],secret,exchange.options.body.get("code")]){
      assert.ok(!JSON.stringify([session,row]).includes(value));
    }
    assert.equal((await post(db,"logout",token,base)).status,200);
    assert.equal((await status(db,token,base)).signedIn,false);
    assert.equal(db.raw.prepare("SELECT sealed FROM site_sessions").get().sealed,null);
  }
});
test("canceled, stale, repeated and mismatched returns never trust a URL or create a session",async()=>{
  const db=fixture(),a=await start(db,"es","catalog"),b=await start(db);
  const before=calls.length;
  checkRedirect(await finish(db,a,"state="+a.state+"&error=access_denied&code=ignored&next=elsewhere"),
    "/catalog/?lang=es#facebook-cancel");
  for(const bad of [{seed:""},{seed:b.seed},{state:b.state},{seed:a.seed+"; "+a.seed},{base:www}]){
    const result=await finish(db,{...a,...bad});
    checkRedirect(result,"/#facebook-error");
    assert.equal(sessionCookie(result),undefined);
  }
  for(const query of ["state="+a.state+"&code=A&code=B","code=x&state="+a.state+"&state=x","state="+a.state,
    "state="+a.state+"&code="+("a".repeat(4100))]){
    assert.equal(sessionCookie(await finish(db,a,query)),undefined);
  }
  for(const t of [now()-901,now()+300]){
    const raw=[t,unique(),"en","home"].join(".");
    const {state}=await facebookStart(origin,raw);
    assert.equal(sessionCookie(await finish(db,{...a,state,seed:fbCookie+"="+raw})),undefined);
  }
  assert.equal(calls.length,before);
  const results=await Promise.all([finish(db,a),finish(db,a)]);
  assert.equal(results.filter(sessionCookie).length,1);
  const token=sessionCookie(results.find(sessionCookie));
  assert.equal((await status(db,token)).signedIn,true);
  await post(db,"logout",token);
  assert.equal(sessionCookie(await finish(db,a)),undefined);
});
test("Facebook failure, invalid identity, storage error or expired exchange remains signed out",async()=>{
  const db=fixture();
  const flow=await start(db);
  const bad=async(result)=>{
    checkRedirect(result,"/?lang=en#facebook-error");
    assert.equal(sessionCookie(result),undefined);
    assert.doesNotMatch(JSON.stringify([...result.headers]),/test-only|example\.com|provider/);
  };
  try {
    for(const response of [()=>Response.json({error:{message:"provider"}}),()=>Response.redirect("https://example.com"),
      ()=>Response.json({access_token:stubToken,token_type:"bearer",expires_in:0}),
      ()=>Response.json({access_token:" ",token_type:"bearer"}),()=>{throw Error("provider")}]) {
      exchange=response;
      await bad(await finish(db,flow));
    }
    exchange=null;
    for(const response of [()=>Response.json({name:"n/a"}),()=>Response.json({id:5}),()=>Response.json({id:"invalid"}),
        ()=>Response.json({error:"bad",id:stubId}),()=>new Response("not JSON")]){
      profile=response;
      await bad(await finish(db,flow));
    }
    profile=null;
    await bad(await finish({},flow));
    await bad(await finish(db,flow,undefined,""));
  } finally {exchange=null;profile=null}
});
test("signed deauthorization removes only the matching sessions across both domains",async()=>{
  const db=fixture(),one=await login(db),two=await login(db,"es","catalog",www);
  profile=()=>Response.json({id:"774422223333"});
  const other=await login(db);
  profile=null;
  for(const form of ["",removal({},unique()),removal({algorithm:"other"}),removal({issued_at:now()+999}),
      removal({app_id:"1234"}),removal({user_id:12}),removal()+"&"+removal(),removal()+"!","x".repeat(8400)]){
    assert.equal((await remove(db,form)).status,401);
  }
  assert.equal((await remove(db,removal(),"application/json")).status,415);
  assert.equal((await remove(db,removal({issued_at:now()-60}))).status,200);
  assert.equal((await status(db,one)).signedIn,true);
  assert.equal((await remove(db,removal())).status,200);
  assert.equal((await status(db,one)).signedIn,false);
  assert.equal((await status(db,two,www)).signedIn,false);
  assert.equal((await status(db,other)).signedIn,true);
  assert.equal((await remove(db,removal())).status,200);
  assert.equal((await remove(fixture(),removal())).status,200);
});
test("static content cannot initialize Facebook, collect permissions, or read server credentials",()=>{
  const file=name=>readFileSync(new URL("../../"+name,import.meta.url),"utf8");
  for(const name of ["index.html","account.js","catalog/index.html","google-button.js"]){
    assert.doesNotMatch(file(name),/connect\.facebook\.net|FB\.init|FACEBOOK_APP_SECRET|appsecret_proof|graph\.facebook\.com|fbq\(/i);
  }
  assert.match(file("account.js"),/target\.searchParams\.get\("scope"\)!=="public_profile"/);
});
