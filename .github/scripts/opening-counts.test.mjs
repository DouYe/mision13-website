import {test} from "node:test";
import assert from "node:assert/strict";
import {disposableDB} from "./preview-sqlite.mjs";
import {openingPage,decodeOpening,readDelta,openingSummary,previewReport,openingCheck,bits as b,fields} from "../../_preview_src/opening-counts.mjs";
import {recordOpening,openingOptIn} from "../../_preview_src/opening-client.mjs";
import {reportData} from "./report-fixture.mjs";
import {withShopPages} from "../../_preview_src/preview-pages.mjs";

const origin="https://preview.mision13.com",service="https://m13-storefront.internal";
const time=Date.UTC(2026,11,29,18,0,0),slot=Math.floor(time/600000),cohort=Math.floor(time/86400000);
const body=(mask=b.sessions,other={})=>({v:1,cohort,slot,mask,nonce:crypto.randomUUID(),...other});
function post(packet=body(),overrides={},lane="lab",query=""){
  const data=JSON.stringify(packet);
  const base=lane==="lab"?origin:service;
  const headers={"User-Agent":"Mozilla/5.0","Content-Type":"application/json","Content-Length":String(Buffer.byteLength(data)),
    Origin:base,"Sec-Fetch-Site":"same-origin","X-M13-Opening":"opt-in-v1",...overrides};
  if(lane!=="lab")headers["X-M13-Shop-Edition"]="orbit-1";
  return new Request(base+"/api/opening-counts"+query,{method:"POST",headers,body:data});
}
function play(){
  let mask=0,ms=0;
  const writes=[];
  const record=recordOpening(b,next=>{if((mask&next)!==next)writes.push(next&~mask);mask|=next},flag=>!!(mask&flag),()=>ms);
  record("start");
  return {record,advance:n=>ms+=n,writes,has:flag=>(mask&flag)===flag,get mask(){return mask}};
}
test("opening milestones, render completion and subsequent actions count once in strict order",()=>{
  const f=play(),r=f.record;
  r("detail");r("added");r("frame",0,0,false);
  assert.equal(f.mask,b.sessions);
  r("frame",0,0,true);r("frame",.1,.1);r("frame",.3,.29);r("frame",.27,.28);
  assert.ok(!f.has(b.backscroll));
  r("frame",.55,.7);r("frame",.22,.2);
  assert.ok(f.has(b.backscroll));
  f.advance(5700);r("frame",.87,1);
  assert.ok(f.has(b.assembled|b.finish10|b.animated|b.engaged|b.quarter|b.half|b.thirdQuarter));
  assert.ok(!f.has(b.endTrack));
  r("frame",1,0,false);r("shelf");r("detail");r("added");
  assert.ok(f.has(b.endTrack|b.productVisible|b.assemblyToShelf|b.detailAdd|b.shelfDetail|b.shelfAdd|b.completedAdd));
  assert.ok(!f.has(b.replay));
  r("frame",0,0);r("frame",.36,.4);r("frame",1,0,false);
  assert.ok(f.has(b.replay));
  const count=f.writes.length;
  for(let i=0;i<2000;i++){r("added");r("frame",.44,.3);r("frame",1,0,false)}
  assert.equal(count,f.writes.length);
  for(const value of f.writes)assert.ok(readDelta(body(value),time));
});
test("jump, late entry, static fallback, quick flick and reduced motion cannot counterfeit an animation",()=>{
  for(const mode of ["jump","late","static","fling","reduced"]){
    const f=play(),r=f.record;
    if(mode==="reduced"){r("reduced");assert.equal(f.mask,b.sessions|b.reduced);continue}
    if(mode==="late"){r("frame",.4,.5);assert.equal(f.mask,b.sessions|b.lateStart);continue}
    r("frame",0,0);
    if(mode==="jump"){r("skip");r("shelf");r("added");assert.ok(f.has(b.shopJump|b.jumpAdd|b.skippedToShelf));assert.ok(!f.has(b.endTrack))}
    if(mode==="static"){r("frame",.3,-1);r("frame",1,-1);assert.ok(f.has(b.fallback|b.endTrack))}
    if(mode==="fling"){r("frame",.9,1);r("frame",1,0);assert.ok(f.has(b.endTrack))}
    assert.ok(!f.has(b.assembled));
  }
});
test("one bounded completion duration and no touch data in the opening or commerce counters",()=>{
  for(const [timeMs,field] of [[0,"finish2"],[1999,"finish2"],[2000,"finish5"],[5000,"finish10"],[10000,"finish30"],[30000,"finishLater"]]){
    const f=play();
    f.record("frame",0,0);f.record("frame",.3,.45);f.advance(timeMs);f.record("frame",.9,1);
    assert.ok(f.has(b[field]));
    assert.ok(readDelta(body(f.mask),time));
  }
  assert.equal(new Set(fields).size,30);
  assert.doesNotMatch(openingOptIn.toString()+recordOpening.toString(),/pressure|touchstart|pointerdown|mousemove|innerWidth|clientX|devicePixelRatio|fingerprint|sendBeacon\s*\(|localStorage|cookie|\.value\b/i);
});
test("only explicit QA enrollment in preview, internal edition switch in production, no candidate body in ordinary previews",()=>{
  const env={OPENING_DB:disposableDB()},catalog=[];
  const page=pub=>withShopPages({setup:{canonical:true,publicStore:pub,catalog},client:"api=>({})",styles:""},{},pub);
  const prev=page(false),main=page(true);
  const build=(q,headers={},view=prev,config=env)=>openingPage(view,Object.assign(new Request((view===main?service:origin)+"/"+q,{headers:{"User-Agent":"Mozilla/5.0",...headers}}),{cf:{country:"US"}}),config,view!==main,"/test");
  const qa="?qa=1&introQA=1",live={"X-M13-Opening":"page-buttons"};
  assert.strictEqual(build("",{"X-M13-Opening":"v1"},main),main);
  // An unknown country gets the basic counts, never product or device details.
  assert.ok(openingPage(prev,new Request(origin+"/"+qa,{headers:{"User-Agent":"Mozilla/5.0"}}),env,true,"/test").client.includes('"basic":true'));
  for(const suffix of ["","?qa=1","?introQA=1","?qa=0&introQA=1"])assert.strictEqual(build(suffix),prev);
  for(const signal of [{DNT:"1"},{"Sec-GPC":"1"},{"User-Agent":"ExampleBot"}])assert.strictEqual(build(qa,signal),prev);
  assert.strictEqual(build("",{},main),main);
  assert.strictEqual(build(qa,{},prev,{}),prev);
  assert.strictEqual(build(qa,{},prev,{...env,DB:env.OPENING_DB}),prev);
  assert.strictEqual(build("?qa=1",live,main),main);
  for(const [v,lane,path] of [[build(qa),"lab","/test/try/opening-counts"],[build(qa,live,main),"qa","/api/opening-counts-qa"],[build("",live,main),"shop","/api/opening-counts"]]){
    assert.ok(v.client.includes(JSON.stringify(path)));
    assert.ok(v.client.includes(JSON.stringify(lane)));
    assert.doesNotThrow(()=>new Function("return ("+v.client+")"));
    assert.strictEqual(v.setup.catalog,catalog);
    assert.equal(v.client.match(/api\.openingStats\?\.\('skip'/g).length,1);
    assert.equal(v.client.match(/api\.openingStats\?\.\('frame'/g).length,2);
    const controller=v.adaptCatalog('shopEvent("shop_product",p.id);shopEvent(a.add?"shop_add":"shop_remove",slug);');
    assert.match(controller,/q<=limit/);assert.match(controller,/openingStats\?\.\("detail"\)/);
  }
  env.OPENING_DB.close();
});
test("unknown keys, raw payloads, unsupported bins, old packets, cookies, bots and preferences fail closed",async()=>{
  const env={OPENING_DB:disposableDB()};
  for(const invalid of [{v:2},{mask:0},{mask:2**30},{mask:-1},{mask:b.finish5},{mask:b.assembled},
    {mask:b.assembled|b.finish10|b.finish30},{slot:slot-2},{slot:slot+1},{cohort:cohort-1},
    {nonce:"x"},{email:"x"},{url:"/"},{id:123},{contactWidth:6},{pressure:.5}])
    assert.equal((await decodeOpening(post(body(b.sessions,invalid)),env,"lab",time)).status,400);
  for(const extra of [{"Content-Type":"text/plain"},{"Sec-Fetch-Site":"cross-site"},{Origin:"https://example.org"},
    {Cookie:"dummy"},{Authorization:"test"},{Referer:origin},{DNT:"1"},{"Sec-GPC":"1"},{"Sec-Purpose":"prefetch"},
    {"X-M13-Opening":"v2"},{"User-Agent":"lighthouse"},{"X-M13-QA":"yes"}])
    assert.equal((await decodeOpening(post(body(),extra),env,"lab",time)).status,403);
  assert.equal((await decodeOpening(post(body(),{"Content-Length":"193"}),env,"lab",time)).status,413);
  assert.equal((await decodeOpening(post(body(),{},"lab","?x=1"),env,"lab",time)).status,403);
  assert.equal((await decodeOpening(post(),env,"shop",time)).status,403);
  assert.equal((await decodeOpening(post(),{DB:env.OPENING_DB},"lab",time)).status,404);
  assert.equal((await decodeOpening(post(),{OPENING_DB:{batch(){throw Error()},prepare(){}}},"lab",time)).status,503);
  assert.deepEqual(env.OPENING_DB.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'opening_%'").all().results,[]);
  env.OPENING_DB.close();
});
test("D1 transactions deduplicate retries, separate lanes and roll up without a session key",async()=>{
  const db=disposableDB(),env={OPENING_DB:db},packet=body(b.sessions|b.viewed|b.quarter);
  const receipts=await Promise.all(["lab","lab","lab","qa","shop"].map(lane=>decodeOpening(post(packet,{},lane),env,lane,time)));
  assert.deepEqual(receipts.map(r=>r.status),[204,204,204,204,204]);
  assert.equal(receipts.slice(0,3).filter(r=>r.headers.get("X-M13-Counted")==="1").length,1);
  assert.equal(receipts[4].headers.has("X-M13-Counted"),false);
  let report=await openingSummary(env,time);
  assert.equal(report.find(r=>r.lane==="shop").counts,null);
  for(const row of report.filter(r=>r.lane!=="shop"))assert.equal(row.counts.sessions,1);
  for(let i=0;i<9;i++)await decodeOpening(post(body(),{},"shop"),env,"shop",time);
  report=await openingSummary(env,time);
  assert.equal(report[0].counts.sessions,10);
  assert.deepEqual(db.prepare("PRAGMA table_info(opening_seen)").all().results.map(r=>r.name),["slot","lane","nonce","stamp"]);
  const page=await previewReport(env,time);
  assert.equal(page.headers.get("Cache-Control"),"no-store, private");
  const {html,data}=await reportData(page);
  const shop=data.summaries.find(r=>r.lane==="shop");
  assert.equal(shop.counts.sessions,10);assert.equal(shop.counts.quarter,1);
  assert.ok(!html.includes(packet.nonce));
  report=await openingSummary(env,time+20*60000);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_seen").first().n,0);
  report=await openingSummary(env,time+30*86400000);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_daily").first().n,0);
  db.close();
});
test("quota, midnight cohort, and independent mobile replay receipts",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  for(let i=0;i<182;i++)await decodeOpening(post(),env,"lab",time);
  const totals=(await openingSummary(env,time)).find(r=>r.lane==="lab");
  assert.equal(totals.counts.sessions,180);assert.ok(totals.capped);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_seen").first().n,180);
  const next=(cohort+1)*86400000;
  assert.ok(readDelta(body(b.added,{slot:next/600000}),next+1));
  assert.equal(readDelta(body(b.added,{slot:next/600000+3}),next+1800001),null);
  db.close();
});

test("opt-in always restarts the opening, even on the same canonical page. No pre-consent packet or shared tab ID",async()=>{
  const {runInNewContext}=await import("node:vm");
  const store=new Map(),ui=[],events=[],packets=[];
  const api={tr:en=>en,lang:()=>"en",currency:()=>"USD",dialog:{open:false}};
  const fake=()=>({append(){},focus(){},setAttribute(){},addEventListener(name,fn){this[name]=fn}});
  let n=0;
  const window={...fake(),scrollTo:o=>events.push("scroll "+o.top),fetch(){},AbortController};
  window.top=window;
  const context={
    window,crypto,URL,URLSearchParams,performance,navigator:{userAgent:"Mozilla/5.0"},AbortController,
    document:{...fake(),querySelector:()=>fake(),createElement:()=>{const el=fake();ui.push(el);return el}},
    sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    setTimeout:()=>++n,clearTimeout(){},
    fetch:async(path,options)=>{packets.push([path,options]);return {ok:true}},
    history:{replaceState:(state,_,path)=>events.push(path)},
    location:{origin,pathname:"/test",search:"?lang=en&currency=USD&qa=1&introQA=1",reload:()=>events.push("reload")}
  };
  const init=()=>runInNewContext("("+openingOptIn.toString()+")",context)(api,"lab","/test/try/opening-counts",b,recordOpening);
  let opt=init();
  opt.count("frame",0,0,true);
  context.window.pagehide();
  assert.equal(store.size,0);
  assert.equal(packets.length,0);
  const button=name=>ui.findLast(ex=>ex.textContent===name);
  button("I’m 18+ · Allow and replay").click({isTrusted:false});
  assert.equal(store.size,0);
  button("I’m 18+ · Allow and replay").click({isTrusted:true});
  assert.deepEqual(events,["/test"+context.location.search,"scroll 0","reload"]);
  assert.equal(packets.length,0);
  assert.equal(context.history.scrollRestoration,"manual");
  const key=JSON.parse([...store.values()][0]).local;
  opt=init();
  opt.count("frame",0,0,true);
  opt.count("frame",.44,.5,true);
  context.window.pagehide();
  await new Promise(done=>setImmediate(done));
  assert.equal(packets.length,1);
  const [path,opts]=packets[0];
  assert.equal(path,"/test/try/opening-counts");
  assert.equal(opts.credentials,"omit");
  assert.equal(opts.referrerPolicy,"no-referrer");
  assert.ok(!opts.body.includes(key)&&opts.body.length<192);
  button("Stop sharing").click({});
  assert.equal(store.size,0);
  opt.count("added");context.window.pagehide();
  await new Promise(done=>setImmediate(done));
  assert.equal(packets.length,1);
  context.navigator.globalPrivacyControl=true;
  assert.equal(init(),undefined);
});

import {products,stages,perProduct} from "../../_preview_src/opening-counts.mjs";
import {shopSignals} from "../../_preview_src/opening-client.mjs";
import {runInNewContext} from "node:vm";
const flags=fields=>Object.fromEntries(fields.map((f,i)=>[f,2**i]));
const options={products,stages:flags(stages),actions:flags(perProduct)};
const {stages:s,actions:a}=options;
const opt={"X-M13-Opening":"opt-in-v2"};
const product=(sku=1,mask=a.reach|a.impression|a.available,shop=s.opted|s.phone|s.usd|s.english|s.cardSeen,other={})=>
  body(b.sessions,{v:2,items:[[sku,mask]],shop,...other});
test("v2 deliveries are versioned, ordinary language and viewport buckets are exclusive, products are allowlisted",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  assert.equal(new Set(products).size,products.length);
  assert.equal(stages.length,30);assert.equal(perProduct.length,16);
  assert.ok(products.every(k=>/^new-[a-z0-9-]+(?:~[a-z0-9]+)?$/.test(k)));
  const send=async(packet,header=opt)=>(await decodeOpening(post(packet,header),env,"lab",time)).status;
  for(const items of [[[0,1]],[[1,0]],[["1",1]],[[products.length+1,1]],[[1,65536]],[[1,-1]],[[1,"2"]],
    [[1,1],[1,2]],[[2,1],[1,1]],[[1,1,"extra"]],[[1,1],[2,1],[3,1],[4,1],[5,1],[6,1]],{},null]){
    assert.equal(await send({...product(),items}),400);
  }
  for(const shop of [s.english|s.spanish,s.phone|s.desktop,s.mxn|s.usd,2**30,-1,1.5,"1"]){
    assert.equal(await send({...product(),shop}),400);
  }
  for(const extra of [{pointer:[1,2]},{width:6},{account:1},{local:crypto.randomUUID()},{shop:0,mask:0,items:[]}]){
    assert.equal(await send({...product(),...extra}),400);
  }
  assert.equal(await send(product(),{}),400);
  assert.equal(await send(body()),400);
  assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE name LIKE 'opening_%'").first().n,0);
  const full={...product(),shop:s.phone|s.english|s.usd,items:[1,2,3,4,5].map(i=>[i,65535])};
  assert.ok(JSON.stringify(full).length<=192);
  assert.equal(await send(full),204);
  db.close();
});
test("hero, shopping and per-option totals share one atomic retry. Empty hero deltas are legal for later actions",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  const send=(p,lane="lab")=>decodeOpening(post(p,opt,lane),env,lane,time);
  const first=product(),follow={...product(1,a.addSku|a.lookThenAdd,s.addedItem|s.afterCardAdd),mask:0};
  const seen=[];
  for(const packet of [first,first,follow,follow]){
    const r=await send(packet);assert.equal(r.status,204);seen.push(r.headers.get("X-M13-Counted"));
  }
  assert.deepEqual(seen,["1","0","1","0"]);
  const lab=(await openingSummary(env,time)).find(row=>row.lane==="lab");
  assert.equal(lab.counts.sessions,1);assert.equal(lab.steps.opted,1);
  assert.equal(lab.steps.addedItem,1);assert.equal(lab.items[0].lookThenAdd,1);assert.equal(lab.items[0].impression,1);
  assert.equal(lab.items[0].addSku,1);assert.equal(lab.items[0].reach,1);
  const sql=db.prepare("PRAGMA table_info(opening_products)").all().results;
  assert.deepEqual(sql.map(v=>v.name),["cohort","lane","product",...perProduct]);
  for(let i=0;i<10;i++)await send(product(i===9?2:1),"shop");
  let totals=(await openingSummary(env,time)).find(row=>row.lane==="shop");
  assert.equal(totals.steps.opted,10);assert.deepEqual(totals.items,[]);
  await send(product(),"shop");
  totals=(await openingSummary(env,time)).find(row=>row.lane==="shop");
  assert.deepEqual(totals.items.map(r=>r.code),[1]);
  assert.equal(totals.items[0].reach,10);
  const {html,data}=await reportData(await previewReport(env,time));
  const shown=data.summaries.find(r=>r.lane==="shop").items.map(r=>data.products[r.code-1].name);
  assert.deepEqual(shown,["Squad Base · red"]);assert.ok(!html.includes(first.nonce));
  // The daily rows follow the same floor as the totals.
  const rows=data.sources.find(s=>s.id==="opening_products").rows.filter(r=>r[1]==="shop");
  for(const r of rows)assert.equal(r.slice(3).every(v=>v===null),r[2]!==1);
  await openingSummary(env,time+30*86400000);
  for(const name of ["seen","daily","funnel","products"])assert.equal(db.prepare("SELECT count(*) n FROM opening_"+name).first().n,0);
  db.close();
});
test("failed rollup cannot consume an envelope or partly count an action",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  await openingSummary(env,time);
  db.prepare("CREATE TRIGGER fixture_fail BEFORE INSERT ON opening_products BEGIN SELECT RAISE(ABORT,'fixture'); END").run();
  const packet=product(),send=()=>decodeOpening(post(packet,opt),env,"lab",time);
  assert.equal((await send()).status,503);
  for(const name of ["seen","daily","funnel","products"])assert.equal(db.prepare("SELECT count(*) n FROM opening_"+name).first().n,0);
  db.prepare("DROP TRIGGER fixture_fail").run();
  assert.equal((await send()).status,204);
  db.close();
});
test("store signals collapse custom packs to size, never read checkout fields, count actions once per valid finish",()=>{
  const data={items:Array(products.length+1).fill(0),shop:0};
  let click;
  const header={addEventListener:(n,fn)=>{if(n==="click")click=fn},removeEventListener:(n,fn)=>{if(n==="click"&&click===fn)click=null}};
  const api={lang:()=>"es",currency:()=>"MXN",$:sel=>sel==="#bag"?header:null};
  const doc={hidden:false,body:{dataset:{page:"shop"}},addEventListener(){},removeEventListener(){}};
  const w={matchMedia:()=>({matches:true})};
  const bind=runInNewContext("("+shopSignals.toString()+")",{window:w,document:doc,setTimeout:()=>1,clearTimeout(){}});
  let allowed=true;
  const watch=bind(api,options,data,()=>{},()=>allowed,()=>31500);
  const key=products[0],signal=watch.signal;
  click({isTrusted:false});click({isTrusted:true,defaultPrevented:true});
  assert.ok(!(data.shop&s.openedBag));
  click({isTrusted:true});assert.ok(data.shop&s.openedBag);
  for(const event of ["in","open","select","save","unsave","add","add","raise","lower","delete","bag"])signal(event,key);
  signal("checkout",[key,"unlisted"]);
  assert.equal(data.items[1],65535-a.held);
  assert.ok(data.shop&s.phone);assert.ok(data.shop&s.afterAddCheckout);assert.ok(data.shop&s.spanish);
  assert.ok(data.shop&s.mxn);assert.ok(data.shop&s.atLeast30);assert.ok(!(data.shop&s.atLeast120));
  const two="new-figure-kit~pick.blue.red";
  signal("add",two);signal("add","new-figure-kit~pick.red.blue");
  assert.ok(data.shop&s.packAdd);
  assert.equal(data.items[products.indexOf("new-figure-kit~pick2")+1],a.reach|a.addSku);
  const early=JSON.stringify(data);
  for(const k of ["nope",null,products[0]+"extra","new-figure-kit~pick.blue.info","new-figure-kit~pick.blue.red.black.gray"])signal("add",k);
  doc.body.dataset.page="account";signal("add",products[1]);
  doc.body.dataset.page="shop";allowed=false;signal("add",products[2]);
  allowed=true;doc.hidden=true;signal("add",products[3]);
  doc.hidden=false;watch.stop();assert.equal(click,null);signal("add",products[4]);
  assert.equal(JSON.stringify(data),early);assert.ok(!early.includes("blue"));
  assert.doesNotMatch(shopSignals.toString(),/localStorage|sessionStorage|touchstart|pointerdown|pressure|clientX|devicePixelRatio|\.value\b|location\.|\.href|document\.referrer|\.cookie|fetch\(|addEventListener\(["'](?:scroll|input|submit)/i);
});

test("a long opted-in visit keeps room for bag and checkout, even after many views; opting out stops all reports",async()=>{
  const store=new Map(),ui=[],packets=[],timers=new Map();
  let id=0;
  const node=()=>({append(){},focus(){},setAttribute(){},addEventListener(name,fn){this[name]=fn},removeEventListener(){}});
  const api={tr:en=>en,lang:()=>"en",currency:()=>"USD",dialog:{open:false}};
  const window={...node(),scrollTo(){},fetch(){},AbortController,matchMedia:()=>({matches:false})};
  window.top=window;
  const context={
    window,crypto,URL,URLSearchParams,performance,navigator:{userAgent:"Mozilla/5.0"},AbortController,
    document:{...node(),body:{dataset:{page:"shop"}},querySelector:()=>node(),createElement:()=>{const el=node();ui.push(el);return el}},
    sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    setTimeout(fn,ms){const ref=++id;if(fn.name==="flush")timers.set(ref,fn);return ref},clearTimeout:key=>timers.delete(key),
    fetch:async(path,opts)=>{packets.push(JSON.parse(opts.body));return {ok:true}},
    history:{replaceState(){}},location:{origin,pathname:"/",search:"",reload(){}}
  };
  const init=()=>runInNewContext("("+openingOptIn.toString()+")",context)(api,"shop","/api/opening-counts",b,recordOpening,options,runInNewContext("("+shopSignals.toString()+")",context));
  const pump=async()=>{
    for(let i=0;timers.size&&i<24;i++){
      timers.values().next().value();
      await new Promise(resolve=>setImmediate(resolve));
    }
    assert.equal(timers.size,0);
  };
  const find=text=>ui.findLast(el=>el.textContent===text);
  init().shopping("open",products[0]);
  await pump();assert.equal(store.size,0);assert.equal(packets.length,0);
  find("I’m 18+ · Allow and replay").click({isTrusted:true});
  const view=init();view.count("frame",0,0,true);
  await pump();assert.equal(packets.length,1);
  for(const key of products.slice(0,20)){view.shopping("in",key);await pump()}
  assert.equal(packets.length,9);
  view.shopping("add",products[21]);await pump();
  view.shopping("bag");await pump();
  assert.equal(packets.length,11);
  view.shopping("checkout",[products[21]]);await pump();
  assert.equal(packets.length,12);
  const last=packets.at(-1);
  assert.ok(last.shop&s.afterAddCheckout);
  assert.ok(last.items.some(([sku,delta])=>sku===22&&(delta&a.addThenCheckout)));
  for(const p of packets){
    assert.ok(JSON.stringify(p).length<=192);
    assert.ok(readDelta(p,Date.now()));
  }
  assert.equal(new Set(packets.map(p=>p.nonce)).size,12);
  assert.equal(packets.filter(p=>p.shop&s.opted).length,1);
  assert.equal(packets.filter(p=>p.mask&b.sessions).length,1);
  view.shopping("delete",products[1]);await pump();
  find("Stop sharing").click({});assert.equal(store.size,0);
  view.shopping("open",products[2]);await pump();assert.equal(packets.length,12);
});

test("an isolated self-check cannot affect any reporting lane, even if cleanup fails",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  try{
    const request=()=>new Request(origin+"/try/opening-check",{method:"POST",
      headers:{Origin:origin,"Sec-Fetch-Site":"same-origin","Sec-Fetch-Mode":"same-origin",
        "Sec-Fetch-Dest":"empty","X-M13-Counter-Check":"run-v2","Content-Length":"0"}});
    const now=Date.now(),packet={...product(),slot:Math.floor(now/600000),cohort:Math.floor(now/86400000)};
    const lanes=["qa","lab","shop"];
    for(const lane of lanes)assert.equal((await decodeOpening(post(packet,opt,lane),env,lane,now)).status,204);
    assert.equal((await decodeOpening(post(packet,opt,"lab"),env,"diagnostic",now)).status,404);
    const snapshot=()=>["opening_seen","opening_daily","opening_funnel","opening_products"].map(k=>db.prepare("SELECT * FROM "+k+" ORDER BY lane").all().results);
    const before=snapshot();
    assert.deepEqual(before.map(rows=>rows.map(x=>x.lane)),Array(4).fill(["lab","qa","shop"]));
    const reports=await openingSummary(env,now);
    const actions=await Promise.all([openingCheck(request(),env),openingCheck(request(),env)]);
    assert.deepEqual(actions.map(x=>x.status),[204,204]);
    assert.deepEqual(snapshot(),before);
    db.prepare("CREATE TRIGGER fixture_reject BEFORE DELETE ON opening_products WHEN OLD.lane LIKE 'diagnostic-%' BEGIN SELECT RAISE(ABORT,'fixture'); END").run();
    const rejected=await openingCheck(request(),env);
    assert.equal(rejected.status,503);
    assert.doesNotMatch(await rejected.text(),/fixture|diagnostic-|opening_products/);
    assert.deepEqual(snapshot(),before);
    db.prepare("DROP TRIGGER fixture_reject").run();
    db.prepare("CREATE TRIGGER fixture_mismatch AFTER INSERT ON opening_funnel WHEN NEW.lane LIKE 'diagnostic-%' BEGIN UPDATE opening_funnel SET opted=0 WHERE lane=NEW.lane; END").run();
    assert.equal((await openingCheck(request(),env)).status,503);
    assert.deepEqual(snapshot(),before);
    assert.deepEqual(await openingSummary(env,now),reports);
    assert.equal((await openingCheck(request(),{...env,DB:db})).status,404);
    assert.equal((await openingCheck(request(),{...env,SHOP_METRICS_DB:db})).status,404);
    assert.deepEqual(snapshot(),before);
  }finally{db.close()}
});
