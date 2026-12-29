import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {testShop} from "./shop-fixture.mjs";
import {now,random} from "../../_preview_src/shop-core.mjs";
import {shopFeatures} from "../../_preview_src/shop-services.mjs";
import {clipIntake} from "../../_preview_src/shop-clips-ui.mjs";
import {installClips,purgeClips,creatorKey,termsVersion,isContainer,maxClip} from "../../_preview_src/shop-clips.mjs";

// Containers and scanner replies are synthetic. No video or identity is committed.
const box=(name,n=80,brand="")=>{
  const b=Buffer.alloc(n);b.writeUInt32BE(n);b.write(name,4);b.write(brand,8);return b;
};
const mp4=Buffer.concat([box("ftyp",24,"isom"),box("moov"),box("mdat")]);
const hash=b=>createHash("sha256").update(b).digest("hex");
const terms={lang:"es",version:termsVersion,size:mp4.length,adult:true,rights:true,license:true};
const inspect=async bytes=>({verdict:"clean",sha256:hash(bytes),fullyDecoded:true,container:"mp4",streams:1,codec:"h264",
  seconds:12,width:1080,height:1920,personalMetadata:false,audio:false});
async function setup(){
  const {env,sql,call,buyer}=testShop(),objects=new Map(),user=await buyer();
  Object.assign(env,{SHOP_CLIP_TERMS:termsVersion,SHOP_CLIP_STORAGE_POLICY:"private-28d",SHOP_CLIP_SAFETY:{inspect},
    SHOP_CLIP_BUCKET:{put:async(key,bytes,opts)=>{
      assert.match(key,/^review\/[\w-]{43}\.mp4$/);
      assert.deepEqual(opts.onlyIf,{etagDoesNotMatch:"*"});
      assert.equal(opts.httpMetadata.contentDisposition,"attachment");
      if(objects.has(key))return null;objects.set(key,bytes);return {key};
    },delete:async key=>objects.delete(key)}});
  await installClips(env.DB);
  const grant=async u=>sql.prepare("INSERT INTO shop_creator_access VALUES(?,1,?,?)").run(await creatorKey(env,u.subject),termsVersion,now()+600);
  await grant(user);
  const send=(ticket,bytes=mp4,u=user,headers={})=>call("clips/upload",u,bytes,{"X-M13-Clip":ticket,...headers});
  const consent=async (u=user)=>{
    const r=await call("clips/consent",u,terms);
    assert.equal(r.status,200);
    const out=await r.json();
    assert.deepEqual(Object.keys(out),["ticket"]);return out.ticket;
  };
  return {env,sql,user,buyer,call,grant,send,consent,objects};
}
test("Clip collection requires reviewed settings, private storage, isolated scanning and a fresh eligible adult account",async()=>{
  const {env,sql,user,buyer,call}=await setup();
  assert.equal(shopFeatures(env).clips,true);
  for(const field of ["SHOP_CLIP_TERMS","SHOP_CLIP_STORAGE_POLICY","SHOP_CLIP_BUCKET","SHOP_CLIP_SAFETY","SHOPIFY_CUSTOMER_CLIENT_ID","SHOP_SERVICE_KEY"]){
    const ref=env[field];delete env[field];
    assert.equal(shopFeatures(env).clips,undefined);
    assert.equal((await call("clips/consent",user,terms)).status,404);env[field]=ref;
  }
  for(const u of [null,{cookie:user.member},await buyer(),await buyer(user.subject,now()-1)])assert.equal((await call("clips/access",u)).status,401);
  assert.deepEqual(await (await call("clips/access",user)).json(),{version:termsVersion});
  for(const h of [{"X-M13-QA":"1"},{Origin:"null"},{"Sec-Fetch-Site":"cross-site"},{"X-M13-Service":"0"},{"Content-Type":"text/plain"}])
    assert.ok([403,404].includes((await call("clips/consent",user,terms,h)).status));
  assert.equal((await call("clips/consent",user,terms,{},"?share=value")).status,403);
  for(const p of ["clips/publish","clips/review","clips/approve","clips/grant","clips/download"])assert.equal((await call(p,user)).status,404);
  sql.exec("UPDATE shop_creator_access SET adult=0");
  assert.equal((await call("clips/consent",user,terms)).status,401);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM shop_clip_passes").get().n,0);
});
test("Clip permission text is version-locked and rejects missing or stale attestations",async()=>{
  const {sql,user,call}=await setup();
  assert.equal(hash(clipIntake.toString().replaceAll("\r","").split("function clear()")[0]),"8068091e6695519ba25c2a593118041a2938af0cddab77c46de6f1ead29684c7");
  for(const patch of [{adult:1},{license:"true"},{rights:false},{rights:undefined},{email:"demo@example.invalid"},
    {version:"old"},{size:maxClip+1},{size:127},{size:500.7},{lang:"xx"},{filename:"x.mp4"}]){
    assert.equal((await call("clips/consent",user,{...terms,...patch})).status,400);
  }
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM shop_clip_passes").get().n,0);
});
test("Clip pass is short-lived, tied to the same session, rotated, single-use, and rechecked after scanning",async()=>{
  const {user,env,sql,buyer,send,consent,objects}=await setup();
  const other=await buyer(user.subject),old=await consent(),current=await consent();
  assert.equal((await send(old)).status,409);
  assert.equal((await send(current,mp4,other)).status,409);
  assert.equal((await send(current,mp4,user,{"Content-Disposition":"attachment"})).status,400);
  sql.exec("UPDATE shop_clip_passes SET expires=0");
  assert.equal((await send(current)).status,409);
  const last=await consent();
  env.SHOP_CLIP_SAFETY.inspect=async bytes=>{sql.exec("DELETE FROM shop_creator_access");return inspect(bytes)};
  assert.equal((await send(last)).status,401);
  assert.equal(objects.size,0);
});
test("Clip parser bounds media boxes and size before invoking a scanner",async()=>{
  assert.ok(isContainer(mp4));
  for(const invalid of [mp4.subarray(0,128),Buffer.alloc(4096),Buffer.alloc(maxClip+1),Buffer.concat([mp4,box("moov")]),
    Buffer.concat([mp4,box("mdat")]),Buffer.concat([mp4,box("unknown")]),Buffer.concat([mp4,Buffer.alloc(3)]),
    Buffer.concat([mp4,...Array(64).fill(box("free"))]),Buffer.concat([box("ftyp",24,"nope"),mp4.subarray(24)])])
    assert.equal(isContainer(invalid),false);
  const {env,send,consent}=await setup();
  env.SHOP_CLIP_SAFETY.inspect=assert.fail;
  assert.equal((await send(await consent(),Buffer.alloc(mp4.length))).status,422);
  assert.equal((await send(await consent(),Buffer.concat([mp4,box("free")]))).status,422);
  assert.equal((await send(await consent(),mp4.slice(1))).status,422);
  assert.equal((await send(await consent())).status,429);
});
test("No storage on rejected, unrelated, malformed or missing scanner result",async()=>{
  for(const fault of [{sha256:"other"},{container:"mov"},{seconds:31},{seconds:NaN},{seconds:0},{width:1921},
     {height:0},{streams:2},{audio:true},{fullyDecoded:false},{codec:"other"},{personalMetadata:true},{verdict:"reject"},null]){
    const {env,objects,consent,send,sql}=await setup();
    env.SHOP_CLIP_SAFETY.inspect=async bytes=>fault?{...await inspect(bytes),...fault}:null;
    const pass=await consent();
    assert.equal((await send(pass)).status,422);assert.equal((await send(pass)).status,409);
    assert.equal(objects.size,0);assert.equal(sql.prepare("SELECT COUNT(*) n FROM shop_clips").get().n,0);
  }
});
test("Concurrent attempts store once in a private queue, save minimal consent and expire",async()=>{
  const {env,user,objects,consent,send,sql}=await setup();
  const pass=await consent(),results=await Promise.all([send(pass),send(pass)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);
  const ok=await results.find(r=>r.status===201).json();assert.deepEqual(ok,{accepted:true});
  const dup=await send(await consent());
  assert.equal(dup.status,200);assert.equal(objects.size,1);
  const row=sql.prepare("SELECT * FROM shop_clips").get();
  assert.equal(row.state,"review");assert.equal(row.version,termsVersion);
  assert.equal(row.adult+row.rights+row.license,3);assert.equal(row.lang,"es");
  assert.equal(row.expires-row.received,28*86400);
  for(const v of [pass,user.subject,user.session,hash(mp4),user.cookie])assert.ok(!JSON.stringify(row).includes(v));
  await purgeClips(env);assert.equal(objects.size,1);
  sql.exec("UPDATE shop_clips SET expires=0;UPDATE shop_creator_access SET expires=0");
  await purgeClips(env);assert.equal(objects.size,0);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM shop_clips").get().n,0);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM shop_creator_access").get().n,0);
});
test("Storage failures never create an approval and failed cleanup is recoverable",async()=>{
  const {env,objects,consent,send,sql}=await setup();
  const store=env.SHOP_CLIP_BUCKET,del=store.delete;
  store.put=async(key,bytes)=>{objects.set(key,bytes);throw Error("outage")};
  store.delete=async()=>{throw Error("offline")};
  const res=await send(await consent());
  assert.equal(res.status,503);assert.equal(sql.prepare("SELECT state FROM shop_clips").get().state,"deleting");
  assert.equal(objects.size,1);store.delete=del;await purgeClips(env);assert.equal(objects.size,0);
  assert.equal(sql.prepare("SELECT count(*) n FROM shop_clips").get().n,0);
});
