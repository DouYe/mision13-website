import {test} from "node:test";
import assert from "node:assert/strict";
import {testShop} from "./shop-fixture.mjs";
import {now,random} from "../../_preview_src/shop-core.mjs";
import {shopFeatures} from "../../_preview_src/shop-services.mjs";
import {pickPolicy,installPicks,expirePicks,pickOwner} from "../../_preview_src/shop-picks.mjs";

const first="new-squad-base",second="new-clone-8",source={item:first,lang:"es",version:pickPolicy,agree:true};
async function fixture(){
  const catalog=[first,second],shop=testShop({pickList:()=>catalog});
  const {env,sql,buyer,call}=shop;
  env.SHOP_PICK_POLICY=pickPolicy;
  await installPicks(env.DB);
  async function register(kind="eligible-adult-shopper",expiry=now()+60*86400){
    const user=await buyer(),id=await pickOwner(env,user.subject);
    sql.prepare("INSERT INTO preview_pick_access VALUES(?,?,?)").run(id,kind,expiry);
    return {...user,id};
  }
  const add=(who,data=source,headers={})=>call("picks/add",who,data,headers);
  const counts=async()=>{const r=await call("picks/counts");assert.equal(r.status,200);return await r.json()};
  const mine=async who=>{const r=await call("picks/mine",who);assert.equal(r.status,200);return (await r.json()).items};
  const howMany=()=>sql.prepare("SELECT COUNT(*) n FROM preview_member_picks").get().n;
  return {...shop,catalog,register,add,counts,mine,howMany};
}
test("No pick is counted automatically or from a guest, unverified member, staff, QA or outside origin",async()=>{
  const {env,call,register,buyer,add,howMany}=await fixture();
  const owner=await register();
  for(const u of [null,await buyer(),{cookie:owner.member},await register("staff"),await register("qa"),await register("guest"),await register(undefined,now()-1)])
    assert.equal((await add(u)).status,401);
  for(const h of [{"X-M13-QA":"1"},{"X-M13-Service":""},{"Sec-Fetch-Site":"cross-site"},{Origin:"null"},{"Sec-GPC":"1"},{DNT:"1"}])
    assert.ok([403,404].includes((await add(owner,source,h)).status));
  for(const key of ["SHOP_SERVICE_KEY","SHOPIFY_CUSTOMER_CLIENT_ID","SHOP_PICK_POLICY"]){
    const v=env[key];delete env[key];
    assert.equal(shopFeatures(env).picks,undefined);
    assert.equal((await add(owner)).status,404);
    env[key]=v;
  }
  for(const data of [{item:"new-fake"},{item:"new-squad-base~red"},{item:"new-assembled"},{account:"id"},{lang:"it"},{country:"MX"},{agree:false},{version:"expired"}])
    assert.equal((await add(owner,{...source,...data})).status,400);
  assert.equal((await call("picks/counts",null,{item:first})).status,400);
  assert.equal((await call("picks/authorize",owner)).status,404);
  assert.equal(howMany(),0);
});
test("Verified sessions share one pick per canonical product and never expose other accounts",async()=>{
  const {sql,register,add,buyer,mine,howMany,call,counts}=await fixture();
  const u=await register(),v=await buyer(u.subject),other=await register();
  for(const r of await Promise.all([add(u),add(v),add(u)]))assert.equal(r.status,200);
  assert.equal(howMany(),1);
  assert.deepEqual(await mine(other),[]);
  assert.deepEqual(await mine(v),[first]);
  assert.deepEqual(await counts(),{totals:{}});
  const before=sql.prepare("SELECT expires FROM preview_member_picks").get().expires;
  assert.ok(before<=now()+30*86400);
  await add(u);
  assert.equal(sql.prepare("SELECT expires FROM preview_member_picks").get().expires,before);
  await call("picks/forget",other,{item:first});
  assert.deepEqual(await mine(u),[first]);
  const response=await call("picks/mine",u);
  assert.match(response.headers.get("Cache-Control"),/no-store/);
  const body=await response.text();
  for(const secret of [u.id,u.subject,u.session,other.id])assert.ok(!body.includes(secret));
  sql.prepare("DELETE FROM preview_member_sessions WHERE secret=?").run(v.session);
  assert.equal((await add(v,{...source,item:second})).status,401);
  assert.equal(howMany(),1);
});
test("Small cohorts and unpublished IDs disappear. Only a rounded verified floor is shown",async()=>{
  const {register,sql,add,counts,catalog}=await fixture();
  const users=[];
  for(let i=0;i<11;i++){
    const u=await register();users.push(u);assert.equal((await add(u)).status,200);
    if(i===8)assert.deepEqual(await counts(),{totals:{}});
    if(i>=9)assert.deepEqual(await counts(),{totals:{[first]:10}});
  }
  await add(users[0],{...source,item:second});
  assert.deepEqual(await counts(),{totals:{[first]:10}});
  catalog.shift();
  assert.deepEqual(await counts(),{totals:{}});
  catalog.push(first);
  sql.prepare("UPDATE preview_pick_access SET audience='qa' WHERE buyer=?").run(users[0].id);
  sql.prepare("DELETE FROM preview_pick_access WHERE buyer=?").run(users[1].id);
  assert.deepEqual(await counts(),{totals:{}});
  assert.equal(sql.prepare("SELECT count(*) n FROM preview_member_picks").get().n,9);
});
test("Explicit withdrawals work after removal from sale and under privacy signals. Expiry purges picks",async()=>{
  const {env,register,add,mine,call,howMany,sql,catalog}=await fixture();
  const owner=await register(undefined,now()+300);await add(owner);
  assert.ok(sql.prepare("SELECT expires FROM preview_member_picks").get().expires<=now()+300);
  catalog.shift();
  const drop=()=>call("picks/forget",owner,{item:first},{DNT:"1","Sec-GPC":"1"});
  assert.equal((await drop()).status,200);assert.equal((await drop()).status,200);
  assert.deepEqual(await mine(owner),[]);
  await add(owner,{...source,item:second});assert.equal(howMany(),1);
  await expirePicks(env.DB,now()+301);assert.equal(howMany(),0);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM preview_pick_access").get().n,0);
});
