import {test} from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./session-fixture.mjs";
import {memberPreview} from "../../_preview_src/member-preview.mjs";
const base="https://preview.mision13.com";
const req=(action,body={},cookie="",origin=base)=>new Request(base+"/api/preview-member/"+action,{method:"POST",headers:{Origin:origin,"X-M13-Account":"1","Content-Type":"application/json",Cookie:cookie},body:JSON.stringify(body)});
const sessionCookie=r=>r.headers.getSetCookie().find(x=>x.startsWith("__Host-m13-preview-member=")).split(";")[0];
test("Preview password accounts use salted hashes, server sessions, repeat login and logout",async()=>{
  const db=fixture(),data={email:"test@example.invalid",password:"unique-test-password-123"};
  const register=await memberPreview(req("register",data),db,"register");
  assert.equal(register.status,200);
  const c=sessionCookie(register);
  assert.match(register.headers.getSetCookie().join(),/Secure; HttpOnly; SameSite=Strict/);
  assert.equal((await register.json()).signedIn,true);
  const row=db.raw.prepare("SELECT * FROM preview_member_accounts").get();
  assert.equal(row.email,data.email);assert.ok(row.salt.length>30);assert.notEqual(row.password_hash,data.password);
  assert.equal(JSON.stringify(row).includes(data.password),false);
  assert.equal((await memberPreview(req("session",{},c),db,"session")).status,200);
  assert.equal((await (await memberPreview(req("session",{},c),db,"session")).json()).email,data.email);
  const bad=await memberPreview(req("login",{...data,password:"different-password-123"}),db,"login");
  assert.equal(bad.status,401);
  const dup=await memberPreview(req("register",data),db,"register");assert.equal(dup.status,401);
  const out=await memberPreview(req("logout",{},c),db,"logout");assert.equal(out.status,200);
  assert.equal((await (await memberPreview(req("session",{},c),db,"session")).json()).signedIn,false);
  const next=await memberPreview(req("login",data),db,"login");assert.equal(next.status,200);assert.notEqual(sessionCookie(next),c);
});
test("Preview auth rejects foreign origin, malformed and short passwords",async()=>{
  const db=fixture();
  assert.equal((await memberPreview(req("register",{},"","https://mision13.com"),db,"register")).status,403);
  assert.equal((await memberPreview(req("register",{email:"a@example.invalid",password:"short"}),db,"register")).status,400);
  assert.equal((await memberPreview(req("session"),db,"session")).status,200);
  assert.equal(db.raw.prepare("SELECT count(*) AS c FROM preview_member_accounts").get().c,0);
});

test("Live website registration stays separate from preview accounts and rejects forged origins",async()=>{
  const db=fixture(), origin="https://mision13.com", data={email:"live-test@example.invalid",password:"unique-live-test-password-123"};
  const live=(action,body={},cookie="",from=origin)=>new Request("https://m13-storefront.internal/api/member/"+action,{method:"POST",headers:{Origin:from,"X-M13-Account":"1","Content-Type":"application/json",Cookie:cookie},body:JSON.stringify(body)});
  const registered=await memberPreview(live("register",data),db,"register",origin);
  assert.equal(registered.status,200);
  const c=sessionCookie(registered);
  assert.equal((await (await memberPreview(live("session",{},c),db,"session",origin)).json()).signedIn,true);
  assert.equal((await (await memberPreview(req("session",{},c),db,"session")).json()).signedIn,false);
  assert.equal(db.raw.prepare("SELECT count(*) AS c FROM live_member_accounts").get().c,1);
  assert.equal(db.raw.prepare("SELECT count(*) AS c FROM preview_member_accounts").get().c,0);
  assert.equal((await memberPreview(live("register",data,"","https://example.invalid"),db,"register",origin)).status,403);
  assert.equal((await memberPreview(req("session"),db,"session",origin)).status,403);
  assert.equal((await memberPreview(live("logout",{},c),db,"logout",origin)).status,200);
  assert.equal((await (await memberPreview(live("session",{},c),db,"session",origin)).json()).signedIn,false);
});
