import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {disposableDB} from "./preview-sqlite.mjs";
import {openingOptIn,recordOpening,buttonRanges} from "../../_preview_src/opening-client.mjs";
import {bits,openingSummary,openingHistory,decodeOpening,readDelta} from "../../_preview_src/opening-counts.mjs";

const day=86400000,now=Date.parse("2026-12-30T18:00:00Z"),host="https://mision13.com";
const path="/api/opening-counts-qa",testHost="https://preview.mision13.com";
const sizing="button-ranges-v1";
const packet=(axis=0)=>[axis,1,1,2,0];
function fixture(t){
  const db=disposableDB(),env={OPENING_DB:db};t.after(()=>db.close());
  // Historical decoder and retention tests only. Network rejection is tested for all 70 shapes separately.
  return {db,async send(p=packet(),lane="qa",extra={}){
    const preview=lane==="lab",origin=preview?testHost:"https://m13-storefront.internal";
    const url=origin+(preview?"/try/opening-counts":lane==="qa"?path:"/api/opening-counts");
    const body=typeof p==="string"?p:JSON.stringify(p);
    const req=new Request(url,{method:"POST",body,headers:{"User-Agent":"Mozilla/5.0 mobile",
      "Sec-Fetch-Site":"same-origin",Origin:origin,"Content-Type":"application/json",
      "X-M13-Shop-Edition":"shelves-2","X-M13-Count-Scope":"page-buttons",
      "Content-Length":String(body.length),"X-M13-Opening":"button-bins-v2",...extra}});
    Object.assign(req,{cf:{country:"MX"}});
    return decodeOpening(req,env,lane,now);
  },summary:(time=now)=>openingSummary(env,time)};
}

test("historical sizing rollups have no visitor, product, session, time of day or receipt key and respect a 30-day window",async t=>{
  const {send,summary,db}=fixture(t);
  const first=await send();
  assert.equal(first.status,204);assert.equal(first.headers.get("X-M13-Counted"),"1");
  assert.equal((await send(packet(1),"lab")).status,204);
  for(let i=0;i<9;i++)assert.equal((await send(packet(),"shop")).headers.has("X-M13-Counted"),false);
  const dayOf=(s,k)=>s.find(r=>r.lane===k&&r.days===1);
  const initial=await summary();
  assert.deepEqual(dayOf(initial,"pages").buttons,[null,null]);
  assert.equal(dayOf(initial,"pageLab").buttons[1].batches,1);
  assert.equal(dayOf(initial,"pageQA").buttons[0].batches,1);
  assert.equal(dayOf(initial,"pageQA").buttons[1],null);
  await send(packet(),"shop");
  const all=await summary(),shop=dayOf(all,"pages");
  assert.deepEqual(shop.buttons,[{batches:10,unknown:10,small:10,medium:20,large:0,capped:false},null]);
  assert.ok((await openingHistory({OPENING_DB:db},now)).sources.find(s=>s.id==="opening_buttons").rows.some(r=>r[1]==="pages"&&r[3]===10));
  assert.equal(shop.counts,null);assert.equal(shop.steps,null);
  for(const k of ["daily","seen","funnel","products","handoffs"])
    assert.equal(db.prepare("SELECT count(*) n FROM opening_"+k).first().n,0);
  assert.deepEqual(Object.keys(db.prepare("SELECT * FROM opening_buttons LIMIT 1").first()).sort(),
    ["axis","batches","cohort","lane","large","medium","small","unknown"]);
  await summary(now+29*day);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_buttons").first().n,3);
  await summary(now+30*day);
  assert.equal(db.prepare("SELECT count(*) n FROM opening_buttons").first().n,0);
});
test("the archived range payload cannot carry free-form fields, identity, pairs or raw precision",async t=>{
  const {send,summary,db}=fixture(t);
  for(const x of [{width:5,height:7},[0,0,0,0,4,0],[0,-1,0,1,4],[1,0,1.5,1.5,1],
    [0,0,0,0,0],[2,0,1,2,1],[1,1,1,1],[0,1,"1",1,1],[0,1,1,1,1,[]],null,"[0,1, 1,1,1]"]){
    assert.equal((await send(x)).status,400);
  }
  assert.equal((await send(packet(),"qa",{"X-M13-Opening":"page-counts-v1"})).status,400);
  assert.equal(readDelta(packet(),now),null);
  for(const lane of ["lab"])for(const headers of [{Cookie:"blocked"},{DNT:"1"},{"Sec-GPC":"1"},
      {Referer:host},{Origin:"https://example.org"},{"User-Agent":"crawler"},{"Sec-Fetch-Site":"cross-site"},
      {"X-M13-QA":"1"},{"User-Agent":"MISION13-QA"},{"Sec-Purpose":"prefetch"}]){
    assert.equal((await send(packet(),lane,headers)).status,403);
  }
  await summary();assert.equal(db.prepare("SELECT count(*) n FROM opening_buttons").first().n,0);
  for(let i=0;i<40;i++)assert.equal((await send()).headers.get("X-M13-Counted"),"1");
  assert.equal((await send()).headers.get("X-M13-Counted"),"0");
  assert.equal((await summary()).find(r=>r.lane==="pageQA").buttons[0].batches,40);
});
function client({axis=0,pointer=true,gpc=false,fail=false}={}){
  const seen=[],storage=new Map(),ui=[],listeners=new Map(),timeouts=new Map(),usages=[];
  let id=0;
  const node=()=>({setAttribute(){},append(){},focus(){},addEventListener(k,f){this[k]=f},removeEventListener(){}});
  const win={...node(),fetch(){},AbortController,scrollTo(){},PointerEvent:pointer?class{}:undefined};
  win.top=win;
  const doc={hidden:false,body:{dataset:{page:"shop"}},querySelector:()=>node(),
    createElement(tag){const el={...node(),tag};ui.push(el);return el},
    addEventListener(k,f,opts){if(k==="pointerdown"){assert.equal(opts.passive,true);assert.equal(opts.capture,true)}listeners.set(k,f)},
    removeEventListener(k,f){if(listeners.get(k)===f)listeners.delete(k)}};
  const browser={userAgent:"Mozilla/5.0",globalPrivacyControl:gpc};
  const scope={window:win,document:doc,history:{replaceState(){}},location:{origin:host,pathname:"/",search:"",reload(){}},
    navigator:browser,crypto,performance:{now:()=>20},URL,URLSearchParams,AbortController,
    Math:Object.assign(Object.create(Math),{random:()=>axis ? .8 : .2}),
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    setTimeout(f){const i=++id;timeouts.set(i,f);return i},clearTimeout:i=>timeouts.delete(i),
    async fetch(url,o){seen.push({url,o});if(fail)throw Error("offline");return {ok:true}}};
  const f=fn=>runInNewContext("("+fn.toString()+")",scope);
  const api={tr:s=>s,lang:()=>"en",currency:()=>"USD"};
  const begin=()=>f(openingOptIn)(api,"qa",path,bits,recordOpening,{flow:{},products:[]},null,f(buttonRanges));
  const button=label=>ui.findLast(e=>e.textContent===label);
  const box=()=>ui.findLast(e=>e.tag==="input");
  begin();
  return {seen,storage,doc,win,browser,box,usages,begin,listeners,ui,scope,
    allow(yes=false){if(yes)box().checked=true;button("I’m 18+ · Allow and replay").click({isTrusted:true});return begin()},
    revoke(){button("Stop sharing").click({isTrusted:true})},
    point(v,override={}){
      const event={pointerType:"touch",isTrusted:true,isPrimary:true,target:{closest:s=>s.startsWith("button[")},
        get width(){usages.push(0);return v},get height(){usages.push(1);return v},...override};
      listeners.get("pointerdown")?.(event);
    },
    count(){return seen.filter(e=>e.o.headers["X-M13-Opening"]===sizing).length},
    async run(){for(const [i,fn] of [...timeouts])if(fn.name==="submit"){timeouts.delete(i);fn()}await new Promise(r=>setImmediate(r))}
  };
}
test("no gesture collection by default, after general consent alone, on unsupported clients, or after withdrawal",async()=>{
  const x=client();assert.equal(x.box().checked,false);assert.equal(x.listeners.has("pointerdown"),false);
  x.allow(false);assert.equal(x.listeners.has("pointerdown"),false);assert.equal(x.count(),0);
  const y=client({pointer:false});y.allow(false);assert.equal(y.box(),undefined);assert.equal(y.listeners.has("pointerdown"),false);
  const refused=client({gpc:true});assert.equal(refused.box(),undefined);assert.equal(refused.storage.size,0);
  for(const action of ["revoke","pagehide","gpc","account","hidden"]){
    const z=client();z.allow(true);
    for(let n=0;n<4;n++)z.point(9);
    if(action==="revoke")z.revoke();
    if(action==="pagehide")z.win.pagehide();
    if(action==="gpc")z.browser.globalPrivacyControl=true;
    if(action==="account")z.doc.body.dataset.page="account";
    if(action==="hidden")z.doc.hidden=true;
    await z.run();assert.equal(z.count(),0);
  }
});
test("four product button touches yield one marginal histogram and never a pair, route or session",async()=>{
  for(const axis of [0,1])for(const fail of [false,true]){
    const x=client({axis,fail});x.allow(true);
    for(const o of [{pointerType:"mouse"},{pointerType:"pen"},{isTrusted:false},{isPrimary:false},
      {target:{closest:()=>true}},{target:{closest:()=>false}}])x.point(12,o);
    for(const p of ["account","feedback","help","game","clips"]){x.doc.body.dataset.page=p;x.point(8)}
    x.doc.body.dataset.page="shop";assert.equal(x.usages.length,0);
    for(const v of [1,7.95,8])x.point(v);
    await x.run();assert.equal(x.count(),0);
    x.point(16);x.point(11.2);await x.run();
    assert.deepEqual(x.usages,[axis,axis,axis,axis]);assert.equal(x.count(),1);
    const {o,url}=x.seen[0];assert.equal(url,path);
    assert.equal(o.body,JSON.stringify([axis,1,1,1,1]));
    assert.equal(o.credentials,"omit");assert.equal(o.referrerPolicy,"no-referrer");
    assert.equal(o.redirect,"error");assert.equal(o.mode,"same-origin");
    assert.doesNotMatch([...x.storage.values()].join(""),/7\.95|11\.2|width|height|axis|totals/i);
    x.begin();assert.equal(x.listeners.has("pointerdown"),false);await x.run();assert.equal(x.count(),1);
  }
  assert.doesNotMatch(buttonRanges.toString(),/sessionStorage|localStorage|pointerId|pressure|tilt|clientX|clientY|screenX|screenY|pointermove|nonce|randomUUID|preventDefault|devicePixelRatio/);
});

test("product controls after assembly or skip still count, starting either checkout cancels pending counts",async()=>{
  for(const intro of ["scroll","skip"])for(const action of ["browse","configured","checkout"]){
    const x=client(),ui=x.allow(true);
    ui.count("frame",0,0,true);
    if(intro==="skip")ui.count("skip");
    else{
      ui.count("frame",.4,.5,true);
      ui.count("frame",1,1,true);
    }
    for(let n=0;n<4;n++)x.point(12);
    if(action!=="browse")ui.shopping(action,[]);
    await x.run();
    assert.equal(x.count(),action==="browse"?1:0,intro+" then "+action);
  }
});
