import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {runInNewContext} from "node:vm";
import {disposableDB} from "./preview-sqlite.mjs";
import {prunePreview} from "./preview-report.mjs";
import {tallyEnabled,receivePreviewMetrics,storeDay} from "../../_preview_src/preview-measure.mjs";
import {attachPreviewMetrics,interactionTotals} from "../../_preview_src/preview-measure-client.mjs";
const host="https://preview.mision13.com",path="/example/try/measure";
const now=Date.parse("2026-12-28T23:30:00Z"),utcday=Math.floor(now/86400000);
const sample=()=>({v:1,batch:randomUUID(),utcday,counts:[
  1,2,2,1,1,3,2,1,1, 1,1,0,0, 4,1,0, 1,1,2,1, 2,1,1,1, 3,1,1,0
]});
const fixture=run=>async()=>{
  const db=disposableDB(),env={M13_ANALYTICS:"preview-v1",SHOP_METRICS_DB:db,M13_INTERACTIONS:"shop-totals-v1"};
  const send=async(data=sample(),headers={},changes={},at=now)=>{
    const body=JSON.stringify(data);
    const r=new Request(host+path,{method:"POST",headers:{Origin:host,"Content-Length":String(Buffer.byteLength(body)),
      "X-M13-Consent":"yes","X-M13-Counts":"shop-totals-v1","Content-Type":"application/json",
      "User-Agent":"Mozilla/5.0 Mobile","Sec-Fetch-Site":"same-origin",...headers},body});
    return (await receivePreviewMetrics(r,{...env,...changes},()=>assert.fail("no shopping context"),at)).status;
  };
  const rows=table=>db.prepare("SELECT * FROM "+table).all().results;
  try{await run({db,env,send,rows})}finally{db.close()}
};
test("The additional option is omitted by default, for owners and on public pages",()=>{
  const view={setup:{canonical:true},client:"a=>a"};
  assert.ok(!attachPreviewMetrics(view).client.includes("X-M13-Counts"));
  assert.ok(attachPreviewMetrics(view,true).client.includes("X-M13-Counts"));
  for(const k of ["owner","publicStore"])assert.equal(attachPreviewMetrics({...view,setup:{canonical:true,[k]:true}},true).client,view.client);
});
test("Counters use separate enrollment, reject identity and obey opt-out, QA and bot rules",fixture(async({env,db,send,rows})=>{
  assert.ok(tallyEnabled(env));
  for(const config of [{M13_INTERACTIONS:null},{M13_ANALYTICS:null},{DB:db},{SHOP_METRICS_DB:null}]){
    assert.equal(await send(sample(),{},config),404);
  }
  for(const header of [{"X-M13-Counts":"yes"},{"DNT":"1"},{"Sec-GPC":"1"},{"X-M13-QA":"1"},{"User-Agent":"crawler"}])
    assert.equal(await send(sample(),header),404);
  for(const header of [{"X-M13-Consent":"no"},{"Cookie":"a=b"},{Referer:host},{Authorization:"omitted"},{Origin:"https://mision13.com"}])
    assert.equal(await send(sample(),header),403);
  assert.equal(await send({...sample(),counts:Array(280).fill(1)}),413);
  for(const patch of [{v:2},{batch:"user"},{sid:randomUUID()},{name:"x"},{utcday:utcday-1},{counts:[]},{counts:Array(28).fill(0)}])
    assert.equal(await send({...sample(),...patch}),400);
  for(const [i,v] of [[0,"4"],[1,-1],[2,4.5],[3,41],[4,40],[9,2],[10,null],[15,0.5],[16,9],[20,8],[24,2],[28,1]]){
    const s=sample();s.counts[i]=v;assert.equal(await send(s),400);
  }
  const short=sample();short.counts.fill(0,13);
  for(const i of [13,16,20,24])short.counts[i]=4;
  assert.equal(await send(short),400);
  assert.equal(rows("shop_tally").length,0);
  assert.equal(rows("shop_tally_receipt").length,0);
}));
test("One delivery changes only marginal day counters. Replays, rate ceilings and deletion are bounded",fixture(async({db,send,rows})=>{
  const data=sample();
  assert.deepEqual(await Promise.all([send(data),send(data)]),[204,429]);
  assert.equal(await send(),204);
  const sums=rows("shop_tally");
  assert.equal(sums.length,data.counts.filter(Boolean).length);
  for(const row of sums){
    assert.deepEqual(Object.keys(row).sort(),["bucket","day","n"]);
    assert.equal(row.day,storeDay(now));assert.equal(row.n,data.counts[row.bucket]*2);
  }
  assert.equal(rows("shop_tally_receipt").length,2);
  assert.equal(rows("shop_sample").length,0);assert.equal(rows("shop_budget").length,0);
  for(let i=2;i<144;i++)db.prepare("INSERT INTO shop_tally_receipt VALUES(?,?,?)").bind(utcday,randomUUID(),randomUUID()).run();
  assert.equal(await send(),429);assert.deepEqual(rows("shop_tally"),sums);
  await prunePreview(db,now+2*86400000);
  assert.equal(rows("shop_tally_receipt").length,0);assert.deepEqual(rows("shop_tally"),sums);
  await prunePreview(db,now+92*86400000);assert.equal(rows("shop_tally").length,0);
}));
test("A failed write rolls back both the total and its admission receipt",fixture(async({db,send,rows})=>{
  db.prepare("CREATE TRIGGER fail BEFORE INSERT ON shop_tally BEGIN SELECT RAISE(ABORT,'simulate'); END").run();
  assert.equal(await send(),503);
  assert.equal(rows("shop_tally_receipt").length,0);assert.equal(rows("shop_tally").length,0);
}));

function modeled({active=true,blocked=false,ok=true}={}){
  const store=new Map(),dispatches=[],handlers=new Map(),timers=new Map(),seen=[];
  let clock=now,tick=0,debug=false;
  const key="m13-touch-v1",api={tr:en=>en,dialog:{open:false}},core={isDebug:()=>debug};
  if(active)store.set("m13-stats-opt-in-v1","yes");
  const element=()=>({append(...list){this.children=list},setAttribute(k,v){this[k]=v}});
  const events={
    addEventListener(k,f,opt){
      if(!handlers.has(k))handlers.set(k,[]);
      handlers.get(k).push({f,opt});
    }
  };
  const trigger=(k,e={})=>{for(const {f,opt} of handlers.get(k)||[])if(!opt?.signal?.aborted)f({isTrusted:true,...e})};
  const timer=delay=>{for(const [i,{fn,d}] of timers)if(delay===d){timers.delete(i);fn()}};
  const document={...events,body:{dataset:{page:"shop"}},hidden:false,createElement:element,documentElement:{scrollHeight:2100}};
  const window={...events,scrollY:1050,innerHeight:600},details=element(),navigator={userAgent:"Mobile"};
  const rail={isConnected:true,scrollLeft:0};
  const mock={
    Date:{now:()=>clock},navigator,api,core,document,window,AbortController,crypto:{randomUUID},location:{pathname:"/example"},
    sessionStorage:{getItem:k=>store.get(k),removeItem:k=>store.delete(k),setItem:(k,v)=>store.set(k,v)},
    setTimeout(fn,d){timers.set(++tick,{fn,d});return tick},clearTimeout:i=>timers.delete(i),
    async fetch(url,opts){dispatches.push({url,...opts});return {ok}}
  };
  function target(token="[data-detail]",privateField=false){
    return {
      closest(q){
        if(q.startsWith("form,"))return privateField?this:null;
        if(q==="#grid .shelf-items")return rail;
        if(q.startsWith("#grid,")||q==="a,button")return this;
        return null;
      },
      matches(q){return q.split(",").includes(token)},
      get value(){seen.push("value");throw Error()},get innerText(){seen.push("text");throw Error()}
    };
  }
  const tab=runInNewContext("("+interactionTotals+")",mock);
  tab({details,api,core,eligible:()=>!blocked&&!navigator.globalPrivacyControl&&!debug});
  const opt=details.children[0].children[1];
  const toggle=(isTrusted=true)=>opt.onclick({isTrusted});
  const press=(timeStamp=1000,dt=125,extra={})=>{
    const e={pointerId:1,isPrimary:true,button:0,pointerType:"touch",timeStamp,target:target(),width:1,height:1,pressure:.5,...extra};
    trigger("pointerdown",e);trigger("pointerup",{...e,timeStamp:e.timeStamp+dt});trigger("click",{target:e.target,isTrusted:e.isTrusted??true,timeStamp:e.timeStamp+dt});
  };
  return {on:()=>store.get(key),navigator,document,window,target,rail,press,toggle,trigger,handlers,timer,dispatches,seen,
    advance:ms=>clock+=ms,debug:()=>debug=true,consent:v=>{store.set("m13-stats-opt-in-v1",v);trigger("m13:consent")}};
}
test("Extra choice is independent, defaults to off and discards outstanding data when either consent ends",()=>{
  const m=modeled({active:false});
  m.toggle();assert.equal(m.on(),undefined);assert.ok(!m.handlers.has("pointerdown"));
  m.consent("yes");assert.ok(!m.handlers.has("pointerup"));
  m.toggle(false);assert.equal(m.on(),undefined);
  m.toggle();assert.equal(m.on(),"yes");
  for(const [k,h] of m.handlers)if(["pointerup","pointerdown","scroll","click"].includes(k))assert.ok(h.every(x=>x.opt.passive));
  assert.ok(!m.handlers.has("pointermove"));assert.ok(!m.handlers.has("touchmove"));
  m.press();m.toggle();m.trigger("pagehide");m.timer(30000);
  m.toggle();m.press(3000);m.consent("no");m.timer(30000);m.trigger("pagehide");
  assert.equal(m.on(),undefined);assert.equal(m.dispatches.length,0);
  const q=modeled({blocked:true});q.toggle();q.press();q.trigger("pagehide");assert.equal(q.dispatches.length,0);
});
test("One unlinked vector stores only touch marginals and semantic actions. Touch defaults remain unknown",fixture(async({send,rows})=>{
  const m=modeled();m.toggle();
  m.press();m.press(2000,300,{width:8,height:6,pressure:0});
  m.press(3000,800,{width:10,height:19,pressure:.2});
  m.press(4000,700,{width:18,height:11,pressure:.55});
  m.press(5000,200,{width:0,height:0,pressure:.82});
  m.trigger("pointerdown",{pointerId:7,pointerType:"touch",isPrimary:true,button:0,target:m.target(),timeStamp:6000});
  m.trigger("pointercancel");m.rail.scrollLeft=101;m.trigger("scroll",{target:m.rail});m.timer(140);
  m.window.scrollY=0;m.trigger("wheel");m.window.scrollY=1050;
  m.trigger("scroll",{target:m.document});m.timer(180);
  m.trigger("pagehide");m.trigger("pagehide");
  assert.equal(m.dispatches.length,1);
  const r=m.dispatches[0],data=JSON.parse(r.body);
  assert.equal(r.url,path);assert.equal(r.credentials,"omit");assert.equal(r.referrerPolicy,"no-referrer");
  assert.equal(r.headers["X-M13-Counts"],"shop-totals-v1");assert.ok(r.body.length<=256);
  assert.deepEqual(Object.keys(data).sort(),["batch","counts","utcday","v"]);
  assert.deepEqual(data.counts,[5,0,0,0,0,0,0,0,1, 1,1,0,0, 2,1,2, 2,1,1,1, 2,1,1,1, 2,1,1,1]);
  assert.equal(await send(data),204);assert.equal(rows("shop_sample").length,0);
  assert.deepEqual(m.seen,[]);
}));
test("Sensitive, untrusted, non-shop and hidden gestures are ignored. Under five contacts lose their metrics",()=>{
  const m=modeled();m.toggle();
  m.press(1000,300,{target:m.target("[data-add]",true)});
  m.press(2000,300,{isTrusted:false});m.document.body.dataset.page="account";m.press(3000);
  m.document.body.dataset.page="shop";m.document.hidden=true;m.press(4000);
  m.document.hidden=false;m.press(5000,200,{pointerType:"mouse",target:m.target("[data-checkout]")});
  m.trigger("pagehide");assert.equal(m.dispatches.length,0);
  for(const [i,token] of ["[data-format]","[data-wish]","[data-open-bag]","#pages-toggle","[data-filter]",'[data-page-link="game"]',"[data-shelf-nav]"].entries())
    m.press(6000+i*1000,165,{target:m.target(token),pointerType:i<3?"touch":"mouse"});
  m.trigger("pagehide");
  const data=JSON.parse(m.dispatches[0].body);
  assert.deepEqual(data.counts.slice(0,8),[0,1,1,1,1,1,1,1]);
  assert.ok(data.counts.slice(13).every(x=>x===0));
  assert.deepEqual(m.seen,[]);
});
test("Contact count, activation rate and payload stay capped and opt-outs prevent pending sends",async()=>{
  const m=modeled();m.toggle();
  for(let i=0;i<5;i++){
    for(let j=0;j<80;j++)m.press(i*50000+400*j,140);
    m.trigger("pagehide");m.advance(30001);
  }
  assert.equal(m.dispatches.length,3);
  for(const r of m.dispatches){
    const {counts}=JSON.parse(r.body);
    assert.equal(counts[0],40);assert.equal(counts[13],32);assert.equal(counts[24],32);
    assert.ok(r.body.length<256);
  }
  const p=modeled();p.toggle();p.press();p.navigator.globalPrivacyControl=true;p.timer(30000);
  assert.equal(p.dispatches.length,0);
  const dbg=modeled();dbg.toggle();dbg.press();dbg.debug();dbg.trigger("pagehide");assert.equal(dbg.dispatches.length,0);
  const bad=modeled({ok:false});bad.toggle();bad.press();bad.timer(30000);await new Promise(r=>setImmediate(r));
  bad.advance(31000);bad.press(2000);bad.trigger("pagehide");assert.equal(bad.dispatches.length,1);
});
test("Scroll reach excludes automatic jumps, preexisting depth and duplicate crossings",()=>{
  const m=modeled();m.toggle();
  const scroll=y=>{m.window.scrollY=y;m.trigger("scroll",{target:m.document});m.timer(180)};
  scroll(1410);scroll(900);
  m.trigger("wheel");scroll(1200);scroll(1470);
  m.trigger("wheel");scroll(1000);
  m.trigger("wheel");scroll(1200);
  m.trigger("wheel");m.advance(2500);scroll(1500);
  m.trigger("pagehide");
  assert.deepEqual(JSON.parse(m.dispatches[0].body).counts.slice(9,13),[0,0,1,0]);
});
test("Compositor-first wheel events use the previous band even after a long scroll. Automatic and resized content stay uncounted",()=>{
  const m=modeled();m.toggle();m.window.scrollY=0;m.timer(180);
  m.window.scrollY=920;m.trigger("wheel");m.trigger("scroll",{target:m.document});m.advance(2800);m.timer(180);
  m.window.scrollY=1140;m.trigger("scroll",{target:m.document});m.timer(180);
  m.window.scrollY=1400;m.trigger("wheel");m.timer(180);
  m.trigger("pagehide");
  assert.deepEqual(JSON.parse(m.dispatches[0].body).counts.slice(9,13),[1,1,0,1]);
  const r=modeled();r.toggle();r.timer(180);r.trigger("wheel");
  r.window.scrollY=1400;r.trigger("resize");r.timer(180);r.trigger("pagehide");
  assert.equal(r.dispatches.length,0);
});
