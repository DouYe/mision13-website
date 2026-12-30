import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {disposableDB} from "./preview-sqlite.mjs";
import site from "../../worker.js";
import {openingOptIn,recordOpening,shopSignals} from "../../_preview_src/opening-client.mjs";
import {bits as b,stages,products,perProduct,handoffs,openingSummary,decodeOpening,readDelta,renderReport} from "../../_preview_src/opening-counts.mjs";

const bits=labels=>Object.fromEntries(labels.map((k,i)=>[k,2**i]));
const s=bits(stages),a=bits(perProduct),h=bits(handoffs);
const cfg={products,stages:s,actions:a,flow:h};
const origin="https://mision13.com",path="/api/opening-counts",day=86400000;
const now=Date.parse("2026-12-30T11:21:00Z");
const code=k=>products.indexOf(k)+1;
const kit=code("new-kit-unidad~clear"),set=code("new-set-bosses");
const sample=(overrides={})=>({v:3,cohort:Math.floor(now/day),slot:Math.floor(now/600000),
  nonce:crypto.randomUUID(),mask:b.sessions|b.viewed|b.engaged|b.quarter,
  shop:s.opted|s.phone|s.mxn|s.spanish|s.packAdd|s.addedItem|s.checkoutStart|s.afterAddCheckout,
  items:[[kit,a.reach|a.impression|a.available],[set,a.reach|a.opened|a.addSku|a.atCheckout|a.addThenCheckout]],
  flow:h.configuredStart|h.configuredReady,...overrides});
function request(packet,lane="qa",extra={},suffix=""){
  const body=JSON.stringify(packet);
  return new Request(origin+path+(lane==="qa"?"-qa":"")+suffix,{method:"POST",body,
    headers:{"User-Agent":"Mozilla/5.0","Origin":origin,"Sec-Fetch-Site":"same-origin","Content-Type":"application/json",
      "Content-Length":String(Buffer.byteLength(body)),"X-M13-Opening":"opt-in-v3",...extra}});
}
// Exercise the old D1 decoder on synthetic rows directly. The actual
// storefront must refuse these retired packets before reading the body.
function archiveFixture(t){
  const db=disposableDB(),inner={OPENING_DB:db};
  t.after(()=>db.close());
  const send=(p,lane="qa")=>{
    const body=JSON.stringify(p);
    return decodeOpening(new Request("https://m13-storefront.internal/api/opening-counts"+(lane==="qa"?"-qa":""),{
      method:"POST",body,headers:{"Content-Length":String(body.length),"Content-Type":"application/json",
        "X-M13-Opening":"opt-in-v3","X-M13-Shop-Edition":"shelves-2"}}),inner,lane,now);
  };
  return {db,send,
    summary:(lane="qa",days=1,at=now)=>openingSummary(inner,at).then(all=>all.find(r=>r.lane===lane&&r.days===days)),
    report:()=>openingSummary(inner,now).then(all=>renderReport(all).text())};
}
test("archived opt-in rows have independent QA, shop and preview totals",async t=>{
  const {send,summary,report}=archiveFixture(t),p=sample();
  assert.ok(kit&&set&&kit<set);
  assert.equal((await send(p)).status,204);
  assert.equal((await send(p)).status,204);
  const qa=await summary();
  assert.equal(qa.steps.opted,1);assert.equal(qa.steps.configuredReady,1);
  assert.equal(qa.steps.phone,1);assert.equal(qa.steps.mxn,1);
  assert.equal(qa.counts.sessions,1);assert.equal(qa.counts.quarter,1);
  assert.equal(qa.items.find(i=>i.code===set).addThenCheckout,1);
  assert.equal((await summary("lab")).steps.opted,0);
  for(let i=0;i<9;i++)assert.equal((await send(sample(),"shop")).status,204);
  const small=await summary("shop");
  assert.equal(small.steps,null);assert.equal(small.counts,null);assert.deepEqual(small.items,[]);
  assert.equal((await send(sample({items:[[set,a.reach|a.addSku]]}),"shop")).status,204);
  const normal=await summary("shop");
  assert.equal(normal.steps.configuredReady,10);assert.equal(normal.steps.standardClick,0);
  assert.deepEqual(normal.items.map(i=>i.code),[set]);
  assert.equal((await summary()).steps.configuredReady,1);
  const html=await report();
  assert.ok(html.includes("购物袋")&&html.includes("重试后取得有效链接")&&!html.includes(p.nonce));
});
test("the edge excludes QA markers, bots, opt-outs, prefetched pages, identity headers and malformed traffic",async t=>{
  let forwarded=0;
  const send=(p,lane,h,suffix)=>site.fetch(Object.assign(request(p,lane,{"X-M13-Opening":"page-counts-v1",...h},suffix),
    {cf:{country:"US"}}),{STOREFRONT:{fetch(){forwarded++;return new Response("unexpected")}}},{});
  for(const x of [{"X-M13-QA":"1"},{"Sec-GPC":"1"},{DNT:"yes"},{Cookie:"example=on"},{Authorization:"redacted"},
    {Origin:"https://example.org"},{"Sec-Fetch-Site":"cross-site"},{"Content-Encoding":"gzip"},
    {"User-Agent":"MISION13-QA"},{"User-Agent":"crawler"},{"User-Agent":""},{"Sec-Purpose":"prefetch"},
    {Referer:origin+"/"},{"X-M13-Opening":"opt-in-v2"},{"Content-Type":"text/plain"}])
    assert.equal((await send(sample(),"shop",x)).status,403,Object.keys(x)[0]);
  assert.equal((await send(sample(),"shop",{},"?qa=1")).status,404);
  assert.equal((await send(sample(),"shop",{"Content-Length":"201"})).status,413);
  assert.equal(forwarded,0);
  for(const [headers,expected] of [[{},true],[{"X-M13-Opening":"v1","X-M13-QA":"1"},false],
    [{Cookie:"__Host-m13-debug=on"},false],[{DNT:"1"},false],[{"Sec-GPC":"1"},false],[{"User-Agent":"ExampleBot"},false]]){
    for(const uri of ["/","/index.html","/catalog/"]){
      let flag;
      await site.fetch(Object.assign(new Request(origin+uri,{headers:{"User-Agent":"Mozilla/5.0",...headers}}),{cf:{country:"US"}}),
        {STOREFRONT:{fetch(r){flag=r.headers.has("X-M13-Opening");return new Response("ok")}}},{});
      assert.equal(flag,expected);
    }
  }
});
test("a bounded numeric packet represents all arrival finishes, kits and offer sizes without component sequences",async t=>{
  const {send}=archiveFixture(t);
  assert.equal(new Set(products).size,products.length);
  assert.equal(products.filter(i=>/^new-kit-.*~[a-z]+$/.test(i)).length,19);
  assert.equal(products.filter(i=>i.startsWith("new-set-")).length,4);
  assert.equal(products.filter(i=>/^new-(?:offer|kit)-.*~[23]$/.test(i)).length,28);
  const max=sample({mask:1073741823^b.finish2^b.finish5^b.finish10^b.finish30,
    shop:s.opted|s.english|s.otherMarket|s.desktop|s.checkoutStart,flow:511,
    items:products.slice(-4).map((_,i)=>[products.length-3+i,65535])});
  assert.ok(readDelta(max,now));assert.ok(JSON.stringify(max).length<=192);
  assert.equal((await send(max)).status,204);
  for(const bad of [{flow:512},{flow:-1},{flow:"ready"},{session:"x"},{sku:"x"},{touch:1},{amount:1},{account:1},
    {items:[[kit,1],[kit,2]]},{items:[[0,1]]},{items:[["4",16]]},{items:[[999,1]]},{items:[[kit,65536]]},
    {items:[[1,1],[2,1],[3,1],[4,1],[5,1]]},{shop:s.phone|s.desktop},{mask:b.assembled},{slot:0}]){
    const p=sample(bad);
    assert.equal(readDelta(p,now),null,Object.keys(bad)[0]);
    assert.ok([400,413].includes((await send(p)).status));
  }
});
test("a handoff write failure rolls the whole packet back, retry succeeds, all counts expire together",async t=>{
  const {db,summary,send}=archiveFixture(t),p=sample({flow:h.configuredStart|h.configuredStop|h.stockStop});
  await summary();
  db.prepare("CREATE TRIGGER fail BEFORE INSERT ON opening_handoffs BEGIN SELECT RAISE(ABORT,'fixture'); END").run();
  assert.equal((await send(p)).status,503);assert.equal((await summary()).steps.opted,0);
  db.prepare("DROP TRIGGER fail").run();
  assert.equal((await send(p)).status,204);assert.equal((await send(p)).status,204);
  assert.equal((await summary()).steps.stockStop,1);
  const later=await summary("qa",30,now+29*day);
  assert.equal(later.steps.stockStop,1);assert.equal(later.counts.sessions,1);
  const size=name=>db.prepare("SELECT count(*) AS n FROM opening_"+name).first().n;
  assert.equal(size("seen"),0);
  assert.equal((await summary("qa",30,now+30*day)).steps.stockStop,0);
  for(const k of ["seen","products","funnel","daily","handoffs"])assert.equal(size(k),0,k);
});

const tick=()=>new Promise(done=>setImmediate(done));
function visit({store=new Map(),navigator={},location={},send=async()=>({ok:true}),opener=null}={}){
  const calls=[],ui=[],timers=new Map(),listeners={};
  let id=0,elapsed=0;
  const node=()=>({append(){},focus(){},setAttribute(){},addEventListener(name,cb){this[name]=cb},removeEventListener(){}});
  const window={...node(),opener,scrollTo(){},fetch(){},AbortController,matchMedia:q=>({matches:q.includes("740px")})};
  window.top=window;
  const browser={userAgent:"Mozilla/5.0",...navigator};
  const doc={...node(),body:{dataset:{page:"shop"}},querySelector:()=>node(),createElement:()=>{const el=node();ui.push(el);return el},
    addEventListener(name,cb){(listeners[name]??=[]).push(cb)}};
  const context={
    window,crypto,URL,URLSearchParams,performance:{now:()=>elapsed},navigator:browser,AbortController,document:doc,
    sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    setTimeout(fn,ms){const ref=++id;if(fn.name==="flush")timers.set(ref,fn);return ref},clearTimeout:key=>timers.delete(key),
    fetch:async(url,opts)=>{calls.push({url,opts,p:JSON.parse(opts.body)});return send(calls.length,opts)},
    history:{replaceState(){}},location:{origin,pathname:"/",search:"",reload(){},...location}
  };
  const fn=method=>runInNewContext("("+method.toString()+")",context);
  const api={tr:en=>en,lang:()=>"es",currency:()=>"MXN",dialog:{open:false}};
  const init=()=>fn(openingOptIn)(api,"shop",path,b,recordOpening,cfg,fn(shopSignals));
  const find=text=>ui.findLast(el=>el.textContent===text);
  const start=init();
  return {start,store,window,doc,calls,browser,timers,
    allow(){find("I’m 18+ · Allow and replay").click({isTrusted:true});return init()},
    refuse(){find("No thanks").click({isTrusted:true})},stop(){find("Stop sharing").click({isTrusted:true})},
    untrusted(){find("I’m 18+ · Allow and replay").click({isTrusted:false})},
    ms:n=>elapsed=n,
    async flush(){timers.values().next().value?.();await tick()},
    hide(){doc.hidden=true;for(const cb of listeners.visibilitychange||[])cb();window.pagehide();},
    async drain(){for(let i=0;timers.size&&i<24;i++){timers.values().next().value();await tick()}assert.equal(timers.size,0)}
  };
}
test("only opt-in adults on eligible shop pages contribute, and revocation, GPC and QA markers stop collection",async()=>{
  for(const x of [{navigator:{globalPrivacyControl:true}},{navigator:{doNotTrack:"1"}},{navigator:{webdriver:true}},
    {navigator:{userAgent:"TestBot"}},{location:{search:"?qa=1"}},{location:{search:"?staff=1"}},{store:new Map([["m13-internal-qa","1"]])}]){
    const v=visit(x);assert.equal(v.start,undefined);assert.equal(v.calls.length,0);
  }
  const v=visit();
  v.start.count("start");v.start.shopping("open",products[0]);v.untrusted();v.refuse();await v.drain();
  assert.equal(v.store.size,0);assert.equal(v.calls.length,0);
  const t=v.allow();
  v.doc.body.dataset.page="account";t.shopping("add",products[0]);
  v.doc.body.dataset.page="feedback";t.shopping("configured",[products[0]]);
  v.doc.body.dataset.page="shop";t.shopping("open","unknown");
  await v.drain();assert.equal(v.calls.length,1);
  assert.deepEqual(v.calls[0].p.items,[]);assert.equal(v.calls[0].p.flow,0);
  assert.equal(v.calls[0].p.shop,s.opted|s.spanish|s.phone|s.mxn);
  const stored=new Map(v.store);
  const clone=visit({store:new Map(stored),opener:{}});await clone.drain();
  assert.equal(clone.store.size,0);assert.equal(clone.calls.length,0);
  const stale=new Map(stored);
  for(const [key,value] of stale)stale.set(key,JSON.stringify({...JSON.parse(value),since:Date.now()-1800001}));
  const old=visit({store:stale});await old.drain();assert.equal(old.store.size,0);assert.equal(old.calls.length,0);
  t.shopping("add",products[0]);v.browser.globalPrivacyControl=true;await v.drain();
  assert.equal(v.calls.length,1);assert.equal(v.store.size,0);
  const fresh=visit();fresh.allow().shopping("bag");fresh.stop();await fresh.drain();
  assert.equal(fresh.calls.length,0);assert.equal(fresh.store.size,0);
});
test("first-party reports deduplicate navigation, changes and recovery without treating readiness as payment",async()=>{
  const v=visit(),t=v.allow(),bundle="new-set-squad",single="new-kit-base~yellow";
  t.count("frame",0,0,true);v.ms(1000);t.count("frame",.51,.5,true);
  v.ms(3000);t.count("frame",1,1,true);t.count("frame",0,0,true);t.count("frame",.45,.4,true);
  t.shopping("handoff","ready");await v.drain();
  assert.equal(v.calls[0].p.flow,0);
  for(let pass=0;pass<2;pass++){
    for(const k of [single,bundle])for(const action of ["in","open","select","add","raise","lower"])t.shopping(action,k);
    t.shopping("bag");
    t.shopping("configured",[single,bundle]);t.shopping("handoff","stock");await v.drain();
  }
  t.shopping("configured",[bundle]);t.shopping("handoff","ready");
  t.shopping("delete",single);await v.drain();
  const masks={mask:0,shop:0,flow:0},ids=new Map();
  for(const {p,url,opts} of v.calls){
    assert.equal(url,path);assert.equal(p.v,3);assert.ok(readDelta(p,Date.now()));
    assert.equal(opts.credentials,"omit");assert.equal(opts.mode,"same-origin");assert.equal(opts.redirect,"error");
    assert.equal(opts.referrerPolicy,"no-referrer");assert.equal(opts.keepalive,true);assert.ok(opts.body.length<=192);
    assert.equal(opts.headers["X-M13-Opening"],"opt-in-v3");
    assert.doesNotMatch(opts.body,/yellow|squad|@|touch|pressure|checkoutUrl|local|client|email|cart|phone/);
    for(const k of Object.keys(masks)){assert.equal(masks[k]&p[k],0,k);masks[k]|=p[k]}
    for(const [id,bits] of p.items){assert.equal((ids.get(id)||0)&bits,0);ids.set(id,bits|(ids.get(id)||0))}
  }
  assert.equal(masks.flow,h.configuredStart|h.configuredReady|h.configuredStop|h.stockStop|h.recovered);
  for(const k of ["sessions","viewed","engaged","quarter","half","thirdQuarter","endTrack","assembled","finish5","backscroll","replay"])assert.ok(masks.mask&b[k],k);
  for(const k of ["cardSeen","packAdd","packView","addedItem","moreUnits","fewerUnits","deletedLine","openedBag","checkoutStart","afterAddCheckout"])assert.ok(masks.shop&s[k],k);
  for(const k of ["impression","addSku","addThenCheckout","removeLine","increaseSku","decreaseSku"])assert.ok(ids.get(code(single))&a[k],k);
  assert.ok(ids.get(code(bundle))&a.atCheckout);
});
test("a redirect while an earlier fetch is unresolved sends the separate outcome once and replays identical tokens on restore",async()=>{
  let resolve;
  const v=visit({send:n=>n===1?new Promise(done=>{resolve=done}):Promise.resolve({ok:true})}),t=v.allow(),k="new-set-six";
  t.shopping("add",k);t.shopping("configured",[k]);await v.flush();
  assert.equal(v.calls.length,1);
  assert.equal(v.calls[0].p.flow,h.configuredStart);
  t.shopping("handoff","ready");v.hide();await tick();
  assert.equal(v.calls.length,2);assert.equal(v.calls[1].p.flow,h.configuredReady);
  assert.deepEqual(v.calls[1].p.items,[]);assert.equal(v.calls[1].p.shop,0);assert.equal(v.calls[1].p.mask,0);
  assert.notEqual(v.calls[0].p.nonce,v.calls[1].p.nonce);
  resolve({ok:true});await tick();
  const resumed=visit({store:v.store});await resumed.drain();
  assert.deepEqual(resumed.calls.map(x=>x.p),v.calls.map(x=>x.p));
  const again=visit({store:resumed.store});await again.drain();
  assert.equal(again.calls.length,0);
});
test("the last reports of a long visit reserve room for checkout and its outcome, with no ongoing retries",async()=>{
  const v=visit(),t=v.allow();await v.drain();
  for(const k of products.slice(0,20)){t.shopping("in",k);await v.drain()}
  assert.equal(v.calls.length,8);
  t.shopping("add",products[0]);await v.drain();
  t.shopping("bag");await v.drain();
  t.shopping("configured",[products[0]]);await v.drain();
  t.shopping("handoff","network");await v.drain();
  assert.equal(v.calls.length,12);
  assert.ok(v.calls.at(-1).p.flow&h.networkStop);
  const dead=visit({send:async()=>({ok:false})});
  dead.allow().shopping("bag");await dead.drain();
  assert.equal(dead.calls.length,2);assert.equal(dead.calls[0].opts.body,dead.calls[1].opts.body);
  assert.equal(dead.store.size,0);
});
