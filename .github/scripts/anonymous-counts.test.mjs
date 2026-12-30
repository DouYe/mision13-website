import assert from "node:assert/strict";
import test from "node:test";
import {runInNewContext} from "node:vm";
import {disposableDB} from "./preview-sqlite.mjs";
import edge from "../../worker.js";
import {pageCounts,buttonRanges,recordOpening,shopSignals} from "../../_preview_src/opening-client.mjs";
import {bits as b,stages,products,perProduct,handoffs,receiveOpening,openingSummary,renderReport} from "../../_preview_src/opening-counts.mjs";
const day=86400000,now=day*21000,host="https://mision13.com",preview="https://preview.mision13.com";
const counts="page-counts-v1",bins="button-bins-v2",start=[b.sessions|b.viewed,1,0,[]],hist=[1,1,1,1,1];
const dict=names=>Object.fromEntries(names.map((k,i)=>[k,2**i]));
const options={stages:dict(stages),products,actions:dict(perProduct),flow:dict(handoffs)};
const withCountry=(r,c)=>Object.assign(r,{cf:{country:c}});
function fixture(t){
  const db=disposableDB(),env={OPENING_DB:db},forward=[];
  t.after(()=>db.close());
  const send=(data=start,{kind=counts,cc="MX",lane="qa",headers={}}={})=>{
    const origin=lane==="lab"?preview:host,body=JSON.stringify(data);
    const url=origin+(lane==="lab"?"/ASDASD/try/opening-counts":"/api/opening-counts"+(lane==="qa"?"-qa":""));
    const request=withCountry(new Request(url,{method:"POST",body,headers:{
      Origin:origin,"Sec-Fetch-Site":"same-origin","User-Agent":"Mozilla/5.0","Content-Type":"application/json",
      "Content-Length":String(body.length),"X-M13-Opening":kind,...headers}}),cc);
    if(lane==="lab")return receiveOpening(request,env,lane,now);
    return edge.fetch(request,{STOREFRONT:{fetch(r){
      forward.push(r);return receiveOpening(r,env,r.url.endsWith("-qa")?"qa":"shop",now);
    }}},{});
  };
  return {db,send,env,forward,summary:async(lane,when=now)=>(await openingSummary(env,when)).find(r=>r.lane===lane&&r.days===30)};
}
test("trusted request country sets HTML and POST scope independently of currency, language and client headers",async t=>{
  const {send,forward}=fixture(t);
  for(const cc of ["US","MX","CL","PE","ES","XX","FR",""]){
    const full=["MX","US","PE","CL"].includes(cc),allow=full||cc==="ES";
    const headers={"User-Agent":"Mozilla/5.0","CF-IPCountry":"US","X-M13-Count-Scope":"page-buttons","X-M13-Opening":"page-buttons"};
    let seen;
    await edge.fetch(withCountry(new Request(host+"/?currency=USD&lang=en",{headers}),cc),
      {STOREFRONT:{fetch(r){seen=r.headers.get("X-M13-Opening");return new Response("ok")}}},{});
    assert.equal(seen,full?"page-buttons":allow?"page-basic":null);
    delete headers["X-M13-Opening"];
    assert.equal((await send(start,{cc,headers})).status,allow?204:403);
    assert.equal((await send(hist,{cc,headers,kind:bins})).status,full?204:403);
    assert.equal((await send(hist,{cc,headers,kind:bins,lane:"lab"})).status,full?204:403);
  }
  for(const r of forward)for(const key of r.headers.keys())
    assert.ok(["x-m13-opening","x-m13-shop-edition","x-m13-count-scope","content-length","content-type"].includes(key),key);
  for(const headers of [{"Sec-GPC":"1"},{DNT:"1"},{"User-Agent":"crawler"},{"Sec-Purpose":"prefetch"},
    {Cookie:"test=1"},{Authorization:"test"},{Origin:preview},{Referer:host},{"Sec-Fetch-Site":"cross-site"}]){
    for(const [kind,data] of [[counts,start],[bins,hist]])assert.equal((await send(data,{kind,headers})).status,403);
  }
});
test("anonymous packets reject contact pairs, identifiers, raw values, extra fields and basic-mode product or device details",async t=>{
  const {send,db}=fixture(t);
  for(const bad of [null,[...start,"test"],[1,0,0,[]],[0,1,0,[]],[1.25,1,0,[]],[1,1,0,[[5000,1]]],
    [1,1,0,[[1,1],[1,1]]],[1,1,0,[[1,1,3]]],[0,0,0,[]],[1,1,2**20,[]],{nonce:"ignored"}])
    assert.equal((await send(bad)).status,400);
  for(const bad of [[1,3,3,3,3],[1,1.5,1,1,.5],[2,1,1,1,1],[0,1,2,1,0,0],[0,[1,2],1,1,0],{width:2,height:1}])
    assert.equal((await send(bad,{kind:bins})).status,400);
  for(const bad of [[1,1,1,[]],[1,1,0,[[1,1]]],[1,1|options.stages.phone,0,[]]])
    assert.equal((await send(bad,{cc:"ES"})).status,400);
  assert.equal((await send(start,{cc:"ES"})).status,204);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_seen").first().n,0);
});
test("public page and button totals have separate thresholds, no nonce rows and 30-day cleanup",async t=>{
  const {send,db,env,summary}=fixture(t);
  const sample=[b.sessions|b.viewed,1|options.stages.cardSeen,0,[[1,7]]];
  for(let i=0;i<9;i++){
    for(const [data,kind] of [[sample,counts],[hist,bins]]){
      const r=await send(data,{lane:"shop",kind});
      assert.equal(r.status,204);assert.equal(r.headers.has("x-m13-counted"),false);
    }
  }
  for(const lane of ["qa","lab"]){
    assert.equal((await send(sample,{lane})).headers.get("X-M13-Counted"),"1");
    assert.equal((await send(hist,{lane,kind:bins})).headers.get("X-M13-Counted"),"1");
  }
  const hidden=await summary("pages");
  assert.equal(hidden.counts,null);assert.equal(hidden.steps,null);assert.deepEqual(hidden.buttons,[null,null]);
  await send(sample,{lane:"shop"});await send(hist,{lane:"shop",kind:bins});
  const shown=await summary("pages");
  assert.equal(shown.counts.sessions,10);assert.equal(shown.items[0].reach,10);
  assert.equal(shown.buttons[1].small,10);assert.equal(shown.buttons[0],null);
  assert.match(await renderReport(await openingSummary(env,now)).text(),/正式站 · 匿名页面/);
  assert.equal((await summary("pageQA")).counts.sessions,1);
  assert.equal((await summary("pageLab")).buttons[1].batches,1);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_seen").first().n,0);
  assert.equal((await summary("pages",now+day*29)).counts.sessions,10);
  assert.equal(await summary("pages",now+day*30),undefined);
  for(const table of ["opening_daily","opening_products","opening_funnel","opening_handoffs","opening_buttons"])
    assert.equal(db.prepare("SELECT count(*) n FROM "+table).first().n,0);
});
test("a daily budget applies to every related counter in the same database transaction",async t=>{
  const {send,db,summary}=fixture(t);
  await send();
  db.prepare("UPDATE opening_daily SET batches=99 WHERE lane='pageQA'").run();
  const sample=[1,1,1,[[1,1]]];
  assert.equal((await send(sample)).headers.get("X-M13-Counted"),"1");
  assert.equal((await send(sample)).headers.get("X-M13-Counted"),"0");
  const row=await summary("pageQA");
  assert.equal(row.counts.sessions,2);assert.equal(row.steps.configuredStart,1);
  assert.equal(row.items[0].reach,1);assert.equal(row.capped,true);
});

function browser({basic=false,axis=0,search="",hidden=false,settings={},nav={},prior={},offline=false,lane="shop",reduced=false}={}){
  const events=[],store=new Map(Object.entries(settings)),ui=[],timers=new Map(),reads=[];
  let id=0,ms=0;
  const node=()=>({listeners:new Map(),setAttribute(){},append(){},addEventListener(k,f,o){
    if(k==="pointerdown"){assert.equal(o.capture,true);assert.equal(o.passive,true)}
    if(!this.listeners.has(k))this.listeners.set(k,new Set());
    this.listeners.get(k).add(f);
  },removeEventListener(k,f){this.listeners.get(k)?.delete(f)},fire(k,e={}){for(const f of this.listeners.get(k)||[])f(e)}});
  const win={...node(),fetch(){},AbortController,PointerEvent:class{},matchMedia:q=>({matches:q.includes("740px")||reduced&&q.includes("reduce")})};
  win.top=win;
  const doc={...node(),hidden,body:{dataset:{page:"shop"}},querySelector:q=>q==="main footer"?node():null,
    createElement(tag){const e={...node(),tag};ui.push(e);return e}};
  const navigator={userAgent:"Mozilla/5.0",...nav};
  const scope={window:win,document:doc,navigator,location:{search},URLSearchParams,AbortController,performance:{now:()=>ms},
    sessionStorage:{getItem:key=>prior[key]},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    setTimeout(fn){timers.set(++id,fn);return id},clearTimeout:i=>timers.delete(i),
    Math:Object.assign(Object.create(Math),{random:()=>axis ? .9 : .1}),
    async fetch(url,init){const {body,headers,...config}=init;events.push({url,kind:headers["X-M13-Opening"],bytes:body.length,data:JSON.parse(body),config});
      if(offline)throw Error("network unavailable");return {ok:true}}};
  const run=f=>runInNewContext("("+String(f)+")",scope);
  const source=basic?{...options,flow:null,basic:true}:options;
  const api={tr:en=>en,lang:()=>"en",currency:()=>"USD",dialog:{open:false}};
  const hooks=run(pageCounts)(api,lane,"/api/opening-counts"+(lane==="qa"?"-qa":""),b,run(recordOpening),source,run(shopSignals),basic?null:run(buttonRanges));
  return {win,doc,events,store,ui,navigator,hooks,reads,clock:v=>ms=v,
    fire(name){for(const [key,fn] of [...timers])if(fn.name===name){timers.delete(key);fn()}},
    tap(n,overrides={}){doc.fire("pointerdown",{isTrusted:true,isPrimary:true,pointerType:"touch",target:{closest:s=>s.startsWith("button[")},
      get width(){reads.push(0);return n},get height(){reads.push(1);return n},...overrides})},
    stop(){ui.find(e=>e.tag==="button").fire("click",{isTrusted:true})}};
}
test("the first render counts once without a prompt, replay, identifier or storage write, including reduced motion",async t=>{
  const api=fixture(t),page=browser({reduced:true});
  assert.ok(!page.ui.some(el=>el.tag==="input"||el.tag==="dialog"));
  page.fire("flush");page.fire("flush");
  assert.equal(page.events.length,1);assert.equal(page.store.size,0);
  assert.equal(page.events[0].data[0],b.sessions|b.reduced);
  page.hooks.count("frame",0,0,true);
  for(let i=0;i<10;i++)page.hooks.count("frame",.6,.5,true);
  page.clock(3500);page.hooks.count("frame",1,1,true);page.hooks.count("frame",0,0,true);page.hooks.count("frame",.25,.25,true);
  const item="new-kit-aracno~red";
  for(const action of ["in","open","select","add","add"])page.hooks.shopping(action,item);
  page.hooks.shopping("configured",[item]);page.hooks.shopping("handoff","ready");
  page.win.fire("pagehide");page.win.fire("pageshow",{persisted:true});page.fire("flush");
  assert.equal(page.events.length,2);
  for(const event of page.events){
    assert.equal(event.kind,counts);assert.equal(event.config.credentials,"omit");assert.equal(event.config.referrerPolicy,"no-referrer");
    assert.equal(event.config.mode,"same-origin");assert.ok(event.bytes<=160);
    assert.equal((await api.send(event.data)).status,204);
  }
  const summary=await api.summary("pageQA");
  assert.equal(summary.counts.sessions,1);assert.equal(summary.counts.replay,1);assert.equal(summary.counts.finish5,1);
  assert.equal(summary.items[0].addSku,1);assert.equal(summary.steps.configuredReady,1);
  assert.equal(summary.steps.addedItem,1);assert.equal(page.store.size,0);
});
test("one random dimension, four trusted primary product contacts, only a delayed marginal tally and no coordinates",()=>{
  for(const axis of [0,1]){
    const p=browser({axis});
    for(const excluded of [{isTrusted:false},{isPrimary:false},{pointerType:"pen"},{target:{closest:()=>true}},{target:{closest:()=>false}}])p.tap(12.78,excluded);
    assert.equal(p.reads.length,0);
    for(const n of [1,7.9,8])p.tap(n);
    p.fire("submit");assert.equal(p.events.length,0);
    p.tap(16);p.tap(32);assert.equal(p.events.length,0);p.fire("submit");
    assert.deepEqual(p.reads,[axis,axis,axis,axis]);assert.deepEqual(p.events.map(e=>e.data),[[axis,1,1,1,1]]);
    assert.equal(p.events[0].kind,bins);assert.equal(p.events[0].bytes,11);
    assert.equal(p.events[0].config.credentials,"omit");assert.equal(p.events[0].config.referrerPolicy,"no-referrer");
    assert.equal(p.store.size,0);
  }
});
test("privacy controls stop pending counts, across navigation and tabs, including an already open page",()=>{
  for(const opts of [{nav:{globalPrivacyControl:true}},{nav:{doNotTrack:"1"}},{nav:{webdriver:true}},{nav:{userAgent:"ExampleBot"}},
    {settings:{"m13-stop-counts":"1"}},{prior:{"m13-internal-qa":"1"}},{search:"?qa=1"},{search:"?owner=1"},{search:"?staff=1"}]){
    const p=browser(opts);p.tap(11);p.fire("flush");assert.equal(p.events.length,0);assert.equal(p.reads.length,0);
  }
  for(const variant of ["manual","external","gpc","end","form","checkout"]){
    const p=browser();
    for(let i=0;i<4;i++)p.tap(10);
    if(variant==="manual"){p.stop();assert.deepEqual([...p.store],[["m13-stop-counts","1"]])}
    if(variant==="external")p.win.fire("storage",{key:"m13-stop-counts",newValue:"1"});
    if(variant==="gpc")p.navigator.globalPrivacyControl=true;
    if(variant==="end")p.clock(1800001);
    if(variant==="form"){p.doc.body.dataset.page="account";p.doc.fire("m13:page")}
    if(variant==="checkout")p.hooks.shopping("checkout",["new-squad-base~red"]);
    p.fire("submit");p.fire("flush");
    assert.equal(p.events.length,variant==="checkout"?1:0,variant);
    assert.ok(p.events.every(x=>x.kind===counts));
  }
});
test("no impressions in a background page; basic scope never reads geometry or transmits products, screen, locale or currency",async t=>{
  const p=browser({basic:true,hidden:true}),f=fixture(t);
  p.fire("flush");assert.equal(p.events.length,0);
  p.doc.hidden=false;p.doc.fire("visibilitychange");
  for(const action of ["in","open","select","add"])p.hooks.shopping(action,"new-kit-base~yellow");
  for(let i=0;i<6;i++)p.tap(13);
  p.hooks.shopping("checkout",["new-kit-base~yellow"]);p.fire("submit");
  assert.equal(p.reads.length,0);assert.equal(p.events.length,1);
  const data=p.events[0].data;
  assert.deepEqual(data.slice(2),[0,[]]);assert.ok(data[1]<options.stages.english);
  assert.equal((await f.send(data,{cc:"ES"})).status,204);assert.equal((await f.summary("basicQA")).steps.addedItem,1);
});
test("no retries on network failure, volume bounded, and capacity reserved for a purchase handoff",async()=>{
  const p=browser({offline:true});
  for(const item of products){p.hooks.shopping("open",item);p.fire("flush")}
  for(let i=0;i<20;i++)p.fire("flush");
  assert.equal(p.events.length,4);
  p.hooks.shopping("add",products.at(-1));p.fire("flush");
  p.hooks.shopping("configured",[products.at(-1)]);p.fire("flush");
  assert.equal(p.events.length,5);
  p.hooks.shopping("handoff","ready");
  assert.equal(p.events.length,6);assert.ok(p.events.every(e=>e.bytes<=160&&e.data[3].length<=8));
  assert.ok(p.events[5].data[2]&options.flow.configuredReady);assert.equal(p.store.size,0);
  await new Promise(resolve=>setImmediate(resolve));
});

test("unscoped formats never reach storage, even for an old tab or preview QA",async t=>{
  const {send,db,forward}=fixture(t);
  const old={v:3,cohort:Math.floor(now/day),slot:Math.floor(now/600000),nonce:crypto.randomUUID(),
    mask:b.sessions|b.viewed,shop:1,items:[],flow:0};
  for(const cc of ["US","MX","PE","CL","ES","GB","ZZ",""])for(const lane of ["shop","qa","lab"]){
    for(const [kind,data] of [["button-ranges-v1",hist],["opt-in-v3",old],["opt-in-v2",old],["opt-in-v1",old]]){
      const headers={"X-M13-Count-Scope":"page-buttons","CF-IPCountry":"US"};
      assert.equal((await send(data,{kind,lane,cc,headers})).status,403);
    }
  }
  assert.equal(forward.length,0);
  for(const kind of ["button-ranges-v1","opt-in-v3"]){
    const data=JSON.stringify(kind.startsWith("button")?hist:old);
    const r=new Request("https://m13-storefront.internal/api/opening-counts",{method:"POST",body:data,headers:{
      "X-M13-Shop-Edition":"shelves-2","X-M13-Opening":kind,"Content-Type":"application/json","Content-Length":String(data.length)}});
    assert.equal((await receiveOpening(r,{OPENING_DB:db},"shop",now)).status,403);
  }
  assert.equal(db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name LIKE 'opening_%'").first().n,0);
});
test("all four-tap permutations collapse to 35 totals per selected axis without joining shop history",async t=>{
  const {send,db}=fixture(t);
  const distinct=new Map(),widths=[1,5.1,9.3,23.7];
  for(const axis of [0,1])for(let sequence=0;sequence<256;sequence++){
    const p=browser({axis});
    const expected=[axis,0,0,0,0];
    for(let i=0;i<4;i++){
      const group=(sequence>>(2*i))&3;
      p.tap(widths[group]);expected[group+1]++;
    }
    p.tap(28);p.fire("submit");p.fire("submit");
    assert.equal(p.events.length,1);
    const [{data,kind,config,bytes}]=p.events;
    assert.deepEqual(data,expected);assert.equal(kind,bins);assert.equal(bytes,11);
    assert.equal(config.credentials,"omit");assert.equal(config.referrerPolicy,"no-referrer");
    assert.deepEqual(p.reads,Array(4).fill(axis));assert.equal(p.store.size,0);
    distinct.set(JSON.stringify(data),data);
  }
  assert.equal(distinct.size,70);
  for(const data of distinct.values())assert.equal((await send(data,{kind:bins,lane:"shop"})).status,204);
  const rows=db.prepare("SELECT * FROM opening_buttons").all().results;
  assert.equal(rows.length,2);
  for(const row of rows){
    assert.equal(row.lane,"pages");assert.equal(row.batches,35);
    for(const key of ["unknown","small","medium","large"])assert.equal(row[key],35);
  }
  for(const name of ["seen","daily","products","funnel","handoffs"])
    assert.equal(db.prepare("SELECT count(*) AS n FROM opening_"+name).first().n,0);
});
