import test from "node:test";
import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {testShop} from "./shop-fixture.mjs";
import {now,random} from "../../_preview_src/shop-core.mjs";
import {shopFeatures} from "../../_preview_src/shop-services.mjs";
import {installRewards,rewardBuyer,rewardToken,rewardVersion} from "../../_preview_src/shop-rewards.mjs";

// Synthetic inputs only. No production worksheet or credentials exist here.
async function setup({distinct=false,num=6,stock=1}={}){
  const {env,buyer,call,sql}=testShop();
  env.SHOP_REWARD_TERMS=rewardVersion;
  env.SHOP_CARD_POLICY=distinct?"six-designs-delivery-included":"six-units-delivery-included";
  env.SHOP_CREDIT_POLICY="individual-confirmed-terms";
  await installRewards(env.DB);
  const own=await buyer(),other=await buyer(),who=await rewardBuyer(env,own.subject),later=now()+3000;
  const policy=type=>rewardVersion+"|"+(type==="cards"?env.SHOP_CARD_POLICY:env.SHOP_CREDIT_POLICY);
  for(const u of [own,other])sql.prepare("INSERT INTO shop_reward_adults VALUES(?,1,?)").run(await rewardBuyer(env,u.subject),later);
  const slots=(type,n)=>{
    for(let i=0;i<n;i++)sql.prepare("INSERT INTO shop_reward_slots VALUES(?,?,1,?)").run(random(),type,later);
  };
  slots("cards",stock);
  const bind=async(kind,design,source=random())=>{
    const card=kind==="card",type=card?"cards":"credit";
    const v=card?randomBytes(4).toString("hex"):random();
    const token=await rewardToken(env,type,v);
    sql.prepare("INSERT INTO shop_reward_sources VALUES(?,?,?,?,?,?,?,1,?)").run(token,source,who,kind,design,
      {card:"delivered",clip:"publication-approved",care:"service-approved"}[kind],policy(type),later);
    return v;
  };
  const codes=[];
  for(let i=0;i<num;i++)codes.push(await bind("card",1+(i%6)));
  const body={pool:"cards",version:rewardVersion,lang:"es",accept:true,codes};
  const claim=(patch={},u=own,h={},q="")=>call("rewards/reserve",u,{...body,...patch},h,q);
  const history=async (u=own)=>call("rewards/status",u);
  const count=table=>sql.prepare("SELECT count(*) n FROM shop_reward_"+table).get().n;
  return {env,own,other,who,buyer,sql,slots,bind,codes,call,claim,history,count};
}
test("Rewards stay off without explicit configuration, a verified buyer and prior eligibility",async()=>{
  const {own,claim,call,env,sql,buyer,count}=await setup();
  for(const key of ["SHOP_SERVICE_KEY","SHOPIFY_CUSTOMER_CLIENT_ID","SHOP_REWARD_TERMS"]){
    const saved=env[key];delete env[key];
    assert.equal(shopFeatures(env).cards,undefined);
    assert.equal((await claim()).status,404);env[key]=saved;
  }
  for(const user of [{cookie:own.member},await buyer(),await buyer(own.subject,now()-1),null])
    assert.equal((await claim({},user)).status,401);
  for(const h of [{"X-M13-QA":"1"},{"Sec-Fetch-Site":"cross-site"},{Origin:"null"},{"X-M13-Service":"0"}])
    assert.ok([403,404].includes((await claim({},own,h)).status));
  assert.equal((await claim({},own,{},"?code=invalid")).status,403);
  for(const action of ["issue","activate","approve","stock","dispatch","complete-game","load"])
    assert.equal((await call("rewards/"+action,own)).status,404);
  sql.exec("UPDATE shop_reward_adults SET authorized=0");
  assert.equal((await claim()).status,401);assert.equal(count("uses"),0);
});
test("No partial claims, QR URLs, duplicate print forms, overlapping owners, leaked hints or fake gift types",async()=>{
  const {codes,own,claim,other,count}=await setup();
  const printed=code=>code.slice(0,4)+"-"+code.slice(4);
  const bad=[
    await claim({codes:codes.slice(0,5)}),await claim({codes:codes.map((v,i)=>"https://mision13.com/qr/"+(i+1))}),
    await claim({codes:[...codes.slice(0,5),printed(codes[1].toUpperCase())]}),
    await claim({},other),await claim({codes:[...codes.slice(0,5),""]},own)];
  for(const r of bad){assert.equal(r.status,409);assert.deepEqual(await r.json(),{error:"unavailable"})}
  assert.equal(count("claims"),0);assert.equal(count("uses"),0);
  assert.equal((await claim({pool:"game"})).status,400);
  assert.equal((await claim({accept:false})).status,400);
  assert.equal((await claim()).status,429);
});
test("Two tabs on one buyer use a single funded slot with idempotent case, order and hyphen normalization",async()=>{
  const {env,claim,own,buyer,other,sql,codes,history,count,slots}=await setup({stock:3});
  const sorted=[...codes].reverse().map(c=>c.toUpperCase().replace(/(.{4})/,"$1-"));
  const otherSession=await buyer(own.subject);
  const results=await Promise.all([claim(),claim({codes:sorted},otherSession)]);
  for(const r of results){assert.equal(r.status,200);assert.deepEqual(await r.json(),{state:"reserved"})}
  assert.equal(count("claims"),1);assert.equal(count("uses"),6);
  assert.deepEqual((await (await history()).json()).history,[{pool:"cards",state:"reserved"}]);
  assert.deepEqual((await (await history(other)).json()).history,[]);
  const rows=JSON.stringify(sql.prepare("SELECT * FROM shop_reward_sources").all());
  for(const key of [...codes,own.subject,own.session,env.SHOP_SERVICE_KEY])assert.ok(!rows.includes(key));
  sql.prepare("UPDATE shop_reward_sources SET eligible=0 WHERE token=?").run(await rewardToken(env,"cards",codes[1]));
  slots("cards",2);
  assert.deepEqual(await (await claim()).json(),{state:"review"});
  assert.equal(count("claims"),1);assert.equal(count("uses"),6);
});
test("Zero budget and voided, expired or reassigned units preserve every unused code",async()=>{
  const {sql,claim,slots,count}=await setup({stock:0});
  assert.equal((await claim()).status,409);
  slots("cards",1);
  for(const [value,fix] of [["eligible=0","eligible=1"],["expires=0","expires="+(now()+400)]]){
    sql.exec("UPDATE shop_reward_sources SET "+value+" WHERE rowid=1");
    assert.equal((await claim()).status,409);assert.equal(count("uses"),0);
    sql.exec("UPDATE shop_reward_sources SET "+fix+" WHERE rowid=1");
  }
  sql.prepare("UPDATE shop_reward_sources SET buyer=? WHERE rowid=2").run(random());
  assert.equal((await claim()).status,409);assert.equal(count("claims"),0);
});
test("The two possible six-card rules remain separate and changing policy never reinterprets grants",async()=>{
  for(const distinct of [true,false]){
    const {env,claim,sql,count}=await setup({distinct});
    sql.exec("UPDATE shop_reward_sources SET design=1");
    assert.equal((await claim()).status,distinct?409:200);
    if(distinct){
      env.SHOP_CARD_POLICY="six-units-delivery-included";
      assert.equal((await claim()).status,409);assert.equal(count("uses"),0);
    }
  }
});
test("Competing partial overlaps and disjoint sets cannot spend the same unit or last slot",async()=>{
  for(const overlap of [true,false]){
    const {codes,claim,count}=await setup({num:12,stock:overlap?2:1});
    const group1=codes.slice(0,6),group2=codes.slice(overlap?5:6,overlap?11:12);
    const r=await Promise.all([claim({codes:group1}),claim({codes:group2})]);
    assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
    assert.equal(count("uses"),6);assert.equal(count("claims"),1);
  }
});
test("A failed line write rolls back the entire reservation for a safe retry",async()=>{
  const {claim,count,sql}=await setup();
  sql.exec("CREATE TRIGGER fail BEFORE INSERT ON shop_reward_uses BEGIN SELECT RAISE(ABORT,'fixture'); END");
  assert.equal((await claim()).status,503);
  assert.equal(count("claims"),0);assert.equal(count("uses"),0);
  sql.exec("DROP TRIGGER fail");
  assert.equal((await claim()).status,200);
});
test("Service and publication credits are pre-authorized, account bound, one-time and separate from physical cards",async()=>{
  const {bind,claim,slots,sql,own,other,count}=await setup();
  slots("credit",2);
  for(const k of ["care","clip"]){
    const token=await bind(k,0),data={pool:"credit",codes:[token]};
    assert.equal((await claim(data,other)).status,409);
    for(let i=0;i<2;i++)assert.deepEqual(await (await claim(data,own)).json(),{state:"reserved"});
    assert.equal((await claim({...data,buyer:other.subject},other)).status,400);
  }
  assert.equal(count("uses"),2);assert.equal(count("claims"),2);
  sql.exec("UPDATE shop_reward_slots SET active=0 WHERE pool='credit'");
  assert.equal(sql.prepare("SELECT count(*) n FROM shop_reward_claims WHERE state='review'").get().n,2);
});
