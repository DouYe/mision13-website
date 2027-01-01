import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {disposableDB} from "./preview-sqlite.mjs";
import {watchReturn,reasonData,purchaseQuestion} from "../../_preview_src/back-question.mjs";
import {previewReason,previewQuestion} from "../../_preview_src/opening-counts.mjs";

const host="https://preview.mision13.com",api=host+"/review/try/purchase-reason";
const headers={"User-Agent":"Mozilla/5.0","Content-Type":"text/plain","Content-Length":"1",Origin:host,
  "X-M13-Choice":"reason-v1","Sec-Fetch-Site":"same-origin","Sec-Fetch-Mode":"same-origin","Sec-Fetch-Dest":"empty"};
const post=(body="1",extra={},suffix="")=>new Request(api+suffix,{method:"POST",headers:{...headers,...extra},body});
const sample=(q="",h={})=>new Request(host+"/review"+q,{headers:{"User-Agent":"Mozilla/5.0",...h}});
const setup={canonical:true};
const example={setup,client:"api=>({})",styles:"",adaptCatalog:f=>f.toString()};
const local={OPENING_DB:disposableDB()};
test("Only a normal preview or isolated explicit demonstration receives the question",()=>{
  const standard=previewQuestion(example,sample(),local,"/review");
  assert.match(standard.client,/\/review\/try\/purchase-reason/);
  assert.match(standard.client,/0\.5\)/);
  for(const q of ["?surveyQA=1","?qa=0","?qa=1","?qa=1&surveyQA=0","?debug=1","?qa=1&introQA=1&surveyQA=1"]){
    assert.equal(previewQuestion(example,sample(q),local,"/review"),example);
  }
  for(const h of [{DNT:"1"},{"Sec-GPC":"1"},{"User-Agent":"bot"},{"Sec-Purpose":"prefetch"},{"X-M13-QA":"yes"}]){
    assert.equal(previewQuestion(example,sample("",h),local,"/review"),example);
  }
  for(const flag of ["owner","publicStore"]){
    const view={...example,setup:{canonical:true,[flag]:true}};
    assert.equal(previewQuestion(view,sample(),local,"/review"),view);
  }
  assert.equal(previewQuestion(example,sample(),{},"/review"),example);
  assert.equal(previewQuestion(example,sample(),local,"/review",true),example);
  const forced=previewQuestion(example,sample("?qa=1&surveyQA=1"),local,"/review",true);
  assert.match(forced.client,/watchReturn/);
  assert.doesNotMatch(forced.client,/purchase-reason/);
  assert.doesNotMatch(watchReturn.toString(),/history\.|localStorage|document\.cookie|preventDefault|stopPropagation|\.focus\(|beforeunload|sendBeacon|userAgent|\.value\.trim/);
  const orig='history.pushState({dropPanel:true,...ext?.packOrigin?.()},"",where)';
  assert.equal(purchaseQuestion(example,sample(),"/review").adaptCatalog(orig),orig+";ext?.armReturnQuestion?.()");
});
test("Only one predefined answer byte, no identities, query data, trackers or cross-site delivery",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  try{
    for(const bad of ["0","7","a","1\n","12","❄"," ",String.fromCharCode(0)]){
      assert.ok([400,413].includes((await previewReason(post(bad),env)).status));
    }
    for(const h of [{Cookie:"dummy"},{Referer:host},{Authorization:"dummy"},{"Sec-Fetch-Site":"cross-site"},
      {Origin:"https://invalid.example"},{"Sec-Fetch-Mode":"cors"},{"Sec-Fetch-Dest":"document"},
      {"X-M13-Choice":"test"},{"Content-Type":"application/json"},{"Content-Encoding":"gzip"},
      {"User-Agent":"ExampleBot"},{DNT:"1"},{"Sec-GPC":"1"},{"X-M13-QA":"1"}]){
      assert.equal((await previewReason(post("1",h),env)).status,403);
    }
    assert.equal((await previewReason(post("1",{"Content-Length":"9"}),env)).status,413);
    assert.equal((await previewReason(post("1",{},"?qa=1"),env)).status,404);
    assert.equal((await previewReason(post(),{OPENING_DB:db,DB:db})).status,404);
    assert.equal((await previewReason(post(),{OPENING_DB:db,SHOP_METRICS_DB:db})).status,404);
    assert.equal((await previewReason(post(),{})).status,404);
    assert.equal((await previewReason(post(),{OPENING_DB:{batch(){},prepare(){throw Error()}}})).status,503);
    assert.equal(db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name='preview_purchase_reasons'").first().n,0);
  }finally{db.close()}
});
test("Daily answer counts are capped, suppressed below ten and expire after 30 UTC days",async()=>{
  const db=disposableDB(),env={OPENING_DB:db};
  try{
    for(let i=0;i<9;i++)assert.equal((await previewReason(post(String(i%6+1)),env)).status,204);
    assert.deepEqual(await reasonData(db),{n:0,few:true});
    for(let i=9;i<180;i++)assert.equal((await previewReason(post(String(i%6+1)),env)).status,204);
    assert.equal((await previewReason(post("3"),env)).status,429);
    const result=await reasonData(db);
    assert.equal(result.capped,true);assert.equal(result.n,180);
    assert.deepEqual(result.answers,{price:30,shipping:30,payment:30,undecided:30,soldOut:30,other:30});
    const rows=db.prepare("SELECT * FROM preview_purchase_reasons").all().results;
    assert.equal(rows.length,1);assert.deepEqual(Object.keys(rows[0]),["day","n","p","s","m","w","u","o"]);
    assert.deepEqual(Object.values(rows[0]).slice(1),[180,30,30,30,30,30,30]);
    await reasonData(db,Date.now()+30*86400000);
    assert.equal(db.prepare("SELECT COUNT(*) n FROM preview_purchase_reasons").first().n,0);
  }finally{db.close()}
});

// A tiny DOM substitutes only for the UI. The deployed function and button
// behavior run unmodified, with the random boundary controlled by the fixture.
function scene({draw=.4999,demo=false,storage=new Map(),main=false,missing=false,coverage=false,empty=false,full=false,broken=false}={}){
  const listeners={},out=[],time=new Map();let n=0,card=null,answerHandler,pid=0;
  const el=(props={})=>({hidden:false,addEventListener:(name,handler)=>listeners[name]=handler,removeEventListener:(name)=>delete listeners[name],matches:()=>false,...props});
  const dialog={open:true},panel={querySelector:s=>s===".checkout"?empty||full:full};
  const grid=el({addEventListener:(name,f)=>answerHandler=f}),note=el(),dismiss=el({addEventListener:(name,f)=>listeners.dismiss=f}),heading=el();
  const doc=el({body:{dataset:{page:main?"account":"shop"},append:x=>card=x},visibilityState:"visible",
    querySelector:()=>null,getElementById:()=>null,querySelectorAll:()=>coverage?[{getBoundingClientRect:()=>({width:345,height:46,left:10,right:320,top:690,bottom:736})}]:[],
    createElement:()=>el({setAttribute(){},style:{setProperty(){}},contains:()=>false,remove:()=>card=null,querySelector:s=>({"#m13-why":heading,".why-picks":grid,".why-dismiss":dismiss,"#m13-note":note})[s],
      getBoundingClientRect:()=>({width:335,height:270,left:10,right:345,top:518,bottom:788})})});
  const state={navigator:{},innerHeight:800,window:el(),document:doc,location:{hash:"#new",search:demo?"?qa=1&surveyQA=1":""},URLSearchParams,
    sessionStorage:{getItem:k=>{if(missing)throw Error();return storage.get(k)},setItem:(k,v)=>storage.set(k,v)},
    clearTimeout:id=>time.delete(id),setTimeout:f=>{time.set(++pid,f);return pid},Math:{...Math,random:()=>{n++;return draw},max:Math.max,ceil:Math.ceil},
    fetch:async(url,opt)=>{out.push({url,opt});if(broken)throw Error();return {status:204}}};
  const arm=runInNewContext("("+watchReturn+")",state)({dialog,panel,tr:a=>a},demo?null:"/review/try/purchase-reason",.50);
  const drain=()=>{const batch=[...time.values()];time.clear();batch.forEach(f=>f())};
  const go=(e={})=>{listeners.popstate?.({isTrusted:true,state:null,...e});dialog.open=false;drain()};
  return {state,storage,dialog,arm,go,out,heading,drain,events:listeners,card:()=>card,draws:()=>n,
    vote:(index="4")=>answerHandler({isTrusted:true,target:{closest:()=>({value:index})}})};
}
test("First genuine return draws once, half-open 50% boundary, dismissal, reload, QA never transmitted",async()=>{
  for(const draw of [0,.4999,.50,.99999]){
    const a=scene({draw,coverage:true});
    assert.equal(a.draws(),0);a.arm();a.go();assert.equal(!!a.card(),draw<.5);
    if(a.card()){assert.equal(a.card().style.top,"12px");a.events.dismiss();assert.equal(a.card(),null)}
    a.dialog.open=true;a.arm();a.go();assert.equal(a.card(),null);assert.equal(a.draws(),1);
    assert.equal(scene({storage:a.storage}).arm,undefined);assert.deepEqual(a.out,[]);
  }
  const qa=scene({demo:true,draw:.90});qa.arm();qa.go();assert.ok(qa.card());assert.equal(qa.draws(),0);
  await qa.vote();assert.equal(qa.out.length,0);assert.match(qa.heading.textContent,/No answer/);
  assert.equal(scene({missing:true}).arm,undefined);
});
test("Reject empty bag, ordinary close, direct arrival, Forward, checkout handoff, nonshop and background",()=>{
  for(const opt of [{empty:true},{main:true},{}]){
    const a=scene(opt);if(opt.main||opt.empty)a.arm();a.go();assert.equal(a.draws(),0);
  }
  for(const key of ["click","auxclick"]){
    const a=scene({full:true});a.arm();a.events[key]({target:{closest:()=>true}});a.go();assert.equal(a.card(),null);
    assert.equal(scene({storage:a.storage}).arm,undefined);
  }
  for(const [change,e] of [[a=>a.dialog.open=false],[a=>a.state.document.visibilityState="hidden"],[a=>a.state.location.hash="#help"],
      [a=>a.state.navigator.globalPrivacyControl=true],[a=>a.state.navigator.doNotTrack="1"],[()=>{},{state:{dropPanel:true}}],[()=>{},{isTrusted:false}]]){
    const a=scene();a.arm();change(a);a.go(e);assert.equal(a.draws(),0);
  }
  const hidden=scene();hidden.arm();hidden.events.pagehide();hidden.go();assert.equal(hidden.draws(),0);
  const a=scene({full:true});a.arm();a.go();assert.ok(a.card());a.events.keydown({key:"Escape"});assert.equal(a.card(),null);
});
test("Only a trusted selection sends one byte once. Errors are honest and do not retry",async()=>{
  for(const broken of [false,true]){
    const a=scene({broken});a.arm();a.go();await Promise.all([a.vote(),a.vote()]);
    assert.equal(a.out.length,1);
    const {url,opt}=a.out[0];assert.equal(url,"/review/try/purchase-reason");
    assert.equal(opt.body,"4");assert.equal(opt.credentials,"omit");assert.equal(opt.referrerPolicy,"no-referrer");
    assert.equal(opt.redirect,"error");assert.equal(opt.mode,"same-origin");
    assert.match(a.heading.textContent,broken?/confirm/:/Thanks/);a.drain();assert.equal(a.card(),null);
  }
});

test("Automatic page settling never dismisses a question. Actual wheel and page keys do.",()=>{
  for(const coverage of [true,false]){
    const t=scene({coverage});
    t.arm();t.go();
    assert.ok(t.card());assert.equal(t.events.scroll,undefined);
    for(let i=0;i<4;i++){
      t.events.resize();t.events.scrollend();t.events.wheel({isTrusted:false});
      assert.ok(t.card());
    }
    if(coverage)t.events.keydown({key:"PageDown"});
    else t.events.wheel({isTrusted:true});
    assert.equal(t.card(),null);assert.equal(t.events.wheel,undefined);assert.equal(t.events.resize,undefined);
    assert.equal(t.events.scrollend,undefined);assert.deepEqual(t.out,[]);
  }
});
