import {test} from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./session-fixture.mjs";
import {memberPreview} from "../../_preview_src/member-preview.mjs";
import {SPIN_PRIZES,SPIN_MODE,SPIN_COLORS,pickPrize,spinOutcome,serverSpin,spinPrizes,landingAngle,stopAngle,colorStop,wheelLayout,withFreeSpin} from "../../_preview_src/free-spin.mjs";

const base="https://preview.mision13.com";
const req=(action,body={},cookie="")=>new Request(base+"/api/preview-member/"+action,{method:"POST",headers:{Origin:base,"X-M13-Account":"1","Content-Type":"application/json",Cookie:cookie},body:JSON.stringify(body)});
const sessionCookie=r=>r.headers.getSetCookie().find(x=>x.startsWith("__Host-m13-preview-member=")).split(";")[0];
const json=async r=>(await r).json();

test("The wheel holds only released factory figures, never the prototype or the stand",()=>{
  assert.deepEqual([...SPIN_PRIZES],["new-squad-base","new-clone-8","new-filo-oscuro","new-spider-mech","new-dummy-9"]);
  assert.equal(SPIN_PRIZES.some(id=>/prototype|stand/.test(id)),false);
});

test("The server pick is uniform and skips values that would bias it",()=>{
  const n=SPIN_PRIZES.length,limit=Math.floor(0x100000000/n)*n;
  const seen=[];
  // The first value is above the unbiased limit and must be thrown away.
  const values=[limit,7];
  assert.equal(pickPrize(SPIN_PRIZES,()=>[values[seen.push(1)-1]]),SPIN_PRIZES[7%n]);
  assert.equal(seen.length,2);
  const counts=new Map();
  for(let i=0;i<5000;i++){const p=pickPrize();counts.set(p,(counts.get(p)||0)+1);}
  assert.equal(counts.size,n);
  for(const c of counts.values())assert.ok(c>800&&c<1200,String(c));
});

test("The landing angle brings any wheel angle under the pointer and only moves forward",()=>{
  for(const t of [0,17.5,72,200,359]){
    const a=landingAngle(t,725,6);
    assert.ok(a>725);
    assert.equal(Math.round(((t+a)%360+360)%360*1000)/1000%360,0);
  }
});

test("The always wheel shows only Dummy 13 colors and every spin wins one",()=>{
  assert.equal(SPIN_MODE,"always");
  const slices=spinPrizes("always");
  assert.deepEqual(slices,SPIN_COLORS.map(c=>"new-squad-base~"+c));
  for(let i=0;i<200;i++)assert.ok(slices.includes(serverSpin("always")));
  for(let k=0;k<slices.length;k++){
    const a=colorStop(slices[k],slices,()=>0.99),step=360/slices.length;
    assert.ok(Math.abs(a-k*step)<step/2);
  }
});

test("The chance wheel wins 1% per figure and stops where its drawing says",()=>{
  const n=SPIN_PRIZES.length;
  let v=0;const seq=()=>[v++];
  const got=Array.from({length:100},()=>spinOutcome(SPIN_PRIZES,100,seq));
  assert.deepEqual(got.filter(Boolean),[...SPIN_PRIZES]);
  assert.equal(got.filter(x=>x===null).length,95);
  const {width,centre}=wheelLayout(n,100);
  for(let k=0;k<n;k++){const a=stopAngle(SPIN_PRIZES[k],SPIN_PRIZES,100,()=>0.9);assert.ok(Math.abs(a-centre(k))<width/2);}
  for(const r of [0,0.1,0.5,0.77,0.999]){
    const a=stopAngle(null,SPIN_PRIZES,100,()=>r);
    for(let k=0;k<=n;k++)assert.ok(Math.abs(a-centre(k))>width/2+0.5,String([r,a]));
  }
});

test("One spin per account, and a second spin returns the first result",async()=>{
  const db=fixture();
  assert.deepEqual(await json(memberPreview(req("spin",{go:true}),db,"spin")),{signedIn:false,spun:false});
  const reg=await memberPreview(req("register",{email:"spin@example.invalid",password:"unique-test-password-123"}),db,"register");
  const c=sessionCookie(reg);
  assert.deepEqual(await json(memberPreview(req("spin",{},c),db,"spin")),{signedIn:true,spun:false,prize:null});
  const first=await json(memberPreview(req("spin",{go:true},c),db,"spin"));
  assert.equal(first.spun,true);assert.equal(first.fresh,true);
  assert.ok(spinPrizes().includes(first.prize));
  assert.deepEqual(await json(memberPreview(req("spin",{go:true},c),db,"spin")),{signedIn:true,spun:true,prize:first.prize});
  const rows=db.raw.prepare("SELECT * FROM preview_member_spins").all();
  assert.equal(rows.length,1);assert.equal(rows[0].provider,"password");assert.equal(rows[0].prize,first.prize);
  await memberPreview(req("logout",{},c),db,"logout");
  const back=await memberPreview(req("login",{email:"spin@example.invalid",password:"unique-test-password-123"}),db,"login");
  assert.deepEqual(await json(memberPreview(req("spin",{go:true},sessionCookie(back)),db,"spin")),{signedIn:true,spun:true,prize:first.prize});
});
test("Live spins use their own table",async()=>{
  const db=fixture(),origin="https://mision13.com";
  const live=(action,body={},cookie="")=>new Request("https://m13-storefront.internal/api/member/"+action,{method:"POST",headers:{Origin:origin,"X-M13-Account":"1","Content-Type":"application/json",Cookie:cookie},body:JSON.stringify(body)});
  const reg=await memberPreview(live("register",{email:"live-spin@example.invalid",password:"unique-live-test-password-123"}),db,"register",origin);
  const out=await json(memberPreview(live("spin",{go:true},sessionCookie(reg)),db,"spin",origin));
  assert.equal(out.spun,true);
  assert.equal(db.raw.prepare("SELECT count(*) AS c FROM live_member_spins").get().c,1);
  assert.equal(db.raw.prepare("SELECT count(*) AS c FROM sqlite_master WHERE name='preview_member_spins'").get().c,0);
});

test("The wheel wraps only account storefronts and stays off when not live",()=>{
  const overlay={setup:{canonical:true,previewMember:true,catalog:[]},client:"api=>({mountHeader(){},click(){return false}})",styles:""};
  assert.equal(withFreeSpin(overlay,{live:false}),overlay);
  const plain={...overlay,setup:{canonical:true}};
  assert.equal(withFreeSpin(plain),plain);
  const on=withFreeSpin(overlay);
  assert.deepEqual(on.setup.freeSpin.prizes,spinPrizes("always"));
  assert.equal(on.setup.freeSpin.mode,"always");
  assert.deepEqual(withFreeSpin(overlay,{mode:"chance"}).setup.freeSpin.prizes,[...SPIN_PRIZES]);
  assert.match(on.client,/spin\.mount\(\)/);
  assert.doesNotMatch(on.client,/eval\(/);
  // The client code must parse as one expression.
  assert.equal(typeof new Function("return ("+on.client+")")(),"function");
});
