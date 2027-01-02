import {randomBytes,randomInt,createHmac} from "node:crypto";
import {disposableDB} from "./preview-sqlite.mjs";
import assert from "node:assert/strict";
import {arrivalCollection} from "../../_preview_src/preview-pages.mjs";
const origin="https://preview.mision13.com";
export function giftHarness(worker,root){
  const db=disposableDB(),key=randomBytes(32),until=Math.floor(Date.now()/1000)+86400;
  // Ephemeral local input. These fixtures are never used to log in on a host.
  const code="0"+String(randomInt(10000000)).padStart(7,"0");
  const verifier=createHmac("sha256",key).update("preview-figure-v1:"+code).digest("base64url");
  const albumKey=randomBytes(32);
  const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const cards=Array.from({length:6},()=>"Q"+Array.from({length:7},()=>alphabet[randomInt(alphabet.length)]).join(""));
  const proofs=cards.map((value,i)=>createHmac("sha256",albumKey).update("album:v1:"+(i+1)+":"+value).digest("base64url"));
  const stock=arrivalCollection(en=>en).flatMap(f=>f.colors.map(c=>f.slug+"~"+c.key))
    .map((id,i)=>[id,"M13-FIXTURE-"+(i+10),10]);
  const env={DB:db,M13_GIFT_PREVIEW:JSON.stringify({version:1,key:key.toString("base64url"),verifier,until}),
    M13_GIFT_CARDS_PREVIEW:JSON.stringify([albumKey.toString("base64url"),...proofs]),
    M13_MANUAL_CAPS:JSON.stringify({version:1,checkedAt:"2026-12-29T00:00:00Z",items:stock})};
  const call=(p,config,e=env)=>worker.fetch(new Request(origin+p,config),e,{});
  const headers={Origin:origin,"Content-Type":"application/json","Sec-Fetch-Site":"same-origin"};
  function client(){
    const email=randomBytes(12).toString("hex")+"@example.invalid",password=randomBytes(20).toString("hex");
    let cookie="";
    const account=async action=>{
      const r=await call("/api/preview-member/"+action,{method:"POST",body:JSON.stringify({email,password}),headers:{...headers,Cookie:cookie,"X-M13-Account":"1"}});
      assert.equal(r.status,200,"account "+action);
      cookie=r.headers.get("Set-Cookie")?.split(";")[0]||"";
      return r;
    };
    const post=(action,data={},extra={},e=env)=>call("/api/preview-member/shop/single-gift/"+action,{
      method:"POST",headers:{...headers,"X-M13-Service":"1",Cookie:cookie,...extra},body:JSON.stringify({currency:"USD",...data})},e);
    async function read(action="status",data={},expected=200){
      const r=await post(action,data);
      assert.equal(r.status,expected,action+" response");
      assert.match(r.headers.get("cache-control"),/no-store/);
      const text=await r.text();
      assert.ok(!text.includes(code)&&!text.includes(email)&&!text.includes(verifier)&&!text.includes("variant")&&!text.includes("grant_ref"));
      assert.ok([...cards,...proofs].every(s=>!text.includes(s)));
      return JSON.parse(text);
    }
    return {account,post,read,getCookie:()=>cookie};
  }
  const html=async(suffix="",e=env)=>{
    const r=await call(root+suffix,{},e);assert.equal(r.status,200);
    return r.text();
  };
  return {env,code,cards,verifier,db,client,html,close:()=>db.close()};
}
