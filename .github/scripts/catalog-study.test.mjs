import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {withShopPages} from "../../_preview_src/preview-pages.mjs";
import {designRequest,layoutVisit,layoutLab} from "../../_preview_src/catalog-study.mjs";

const source=readFileSync(new URL("../../_preview_src/first-drop.mjs",import.meta.url),"utf8").replaceAll("\r\n","\n");
const catalog=source.slice(source.indexOf("function start(quote,"),source.indexOf("const cartLayoutStyles=")).trim();
const request=(query="qa=1&design=A",headers={},host="preview.mision13.com")=>
  new Request("https://"+host+"/?"+query,{headers:{"user-agent":"Mozilla/5.0",...headers}});
const page=(query,publicStore=false,owner=false)=>withShopPages({
  setup:{canonical:true,publicStore,owner,catalog:[]},client:"api=>({})",styles:""
},{},publicStore,request(query));

test("The layout selector requires the preview origin, one QA marker and one exact manual arm",()=>{
  for(const host of ["preview.mision13.com:8443","mision13.com","shop.mision13.com","preview.mision13.com.invalid"])assert.equal(designRequest(request(undefined,{},host)),null);
  for(const q of ["","design=A","qa=0&design=B","qa=1&design=Z","qa=1&design=a","qa=1&design=B&design=A","qa=1&design=A&qa=1","qa=1&design=A&introQA=1","qa=1&design=split&surveyQA=1","qa=1&design=B&debug"])assert.equal(designRequest(request(q)),null,q);
  assert.equal(designRequest(new Request(request().url.replace("https:","http:"))),null);
  assert.equal(designRequest(new Request(request().url,{method:"POST"})),null);
  assert.deepEqual(designRequest(request()),{arm:"A",eligible:true,trial:false});
  for(const arm of ["A","B","split"])assert.equal(designRequest(request("qa=1&design="+arm+"&trial=1")).trial,arm!=="split");
  assert.equal(designRequest(request("qa=1&design=B&trial=0&trial=1")).trial,false);
});
test("Manual links still render with privacy signals, robots or preloads but cannot enable measurement",()=>{
  const q="qa=1&design=A&trial=1";
  for(const headers of [{"Sec-GPC":"1"},{DNT:"1"},{"user-agent":"Chrome Lighthouse"},{"user-agent":"Googlebot"},{"user-agent":""},{"Purpose":"prefetch"},{"Sec-Purpose":"prerender"},{"X-M13-QA":"1"}]){
    assert.deepEqual(designRequest(request(q,headers)),{arm:"A",eligible:false,trial:false});
  }
  const r=request(q);r.cf={botManagement:{verifiedBot:true}};assert.equal(designRequest(r).eligible,false);
});
test("Every random byte is assigned once, with exactly half in each arm and no rerolls in the tab",()=>{
  const counts={A:0,B:0};
  for(let byte=0;byte<256;byte++){
    const storage=memory();let draws=0;
    const tab=layoutVisit(storage,()=>500*60000,()=>{draws++;return byte});
    const first=tab.start();counts[first[0]]++;
    assert.deepEqual(first,[byte<128?"A":"B",500,0,0]);
    assert.deepEqual(tab.start(),first);assert.equal(draws,1);
    assert.deepEqual(layoutVisit(storage,()=>529*60000,()=>255-byte).start(),first);
    assert.deepEqual(layoutVisit(storage,()=>530*60000,()=>255-byte).start(),[byte<128?"B":"A",530,0,0]);
    assert.equal(layoutVisit(storage,()=>529*60000,()=>0).read(),null);
  }
  assert.deepEqual(counts,{A:128,B:128});
});
function memory(){
  let row=null;
  return {getItem:()=>row,setItem:(k,x)=>{row=x},removeItem:()=>{row=null}};
}
test("Only bounded, deduplicated per-tab milestones and a coarse performance band survive",()=>{
  const box=memory(),tab=layoutVisit(box,()=>119999,()=>0);
  assert.equal(tab.mark("A","shop"),null);tab.start();
  assert.equal(tab.mark("B","detail"),null);
  for(const name of ["shop","detail","bag","engaged","add","add","checkout","mid","slow","fast","irrelevant","toString"])tab.mark("A",name);
  assert.equal(box.getItem(),'["A",1,63,3]');
  tab.clear();assert.equal(box.getItem(),null);
  for(const x of ["invalid","null",'["B",1,1,1,"x"]','["A",1,64,1]','["B",1,1,4]','["B",1.2,1,3]','["Z",1,1,2]']){
    box.setItem("x",x);assert.equal(tab.read(),null);assert.equal(box.getItem(),null);
  }
  for(const bad of [-1,256,0.5,null,NaN])assert.equal(layoutVisit(box,()=>1,()=>bad).start(),null);
  const fail=()=>{throw Error("storage disabled")};
  assert.equal(layoutVisit({getItem:fail,setItem:fail,removeItem:fail},()=>1,()=>1).start(),null);
  assert.equal(layoutVisit(box,()=>1,fail).start(),null);
});
test("A and B compile with shared product, quote, checkout and availability logic. Lab is absent by default and from live",()=>{
  const q="qa=1&design=",A=page(q+"A"),B=page(q+"B"),normal=page("qa=1"),trial=page(q+"B&trial=1");
  for(const p of [A,B,normal,trial,page(q+"split"),page(q+"A&trial=1")]){
    assert.deepEqual(p.setup,normal.setup);
    new Function("return ("+p.client+")");
    new Function("return ("+p.adaptCatalog(catalog)+")");
  }
  for(const p of [normal,page(q+"A",true),page(q+"B&trial=1",false,true),page("design=split")]){
    assert.doesNotMatch(p.client+p.styles+p.adaptCatalog(catalog),/layoutLab|layout-lab|layoutMark|m13-catalog-lab/);
  }
  assert.equal(page(q+"A",true).client,page("",true).client);
  assert.match(A.client,/classList.add\("shelf-grid"\)/);assert.doesNotMatch(A.client,/function firstLook\(|function roster\(/);
  assert.match(B.client,/function firstLook\(/);assert.match(B.client,/function roster\(/);
  assert.equal(A.adaptCatalog(catalog),B.adaptCatalog(catalog));
  assert.equal(B.adaptCatalog(catalog),normal.adaptCatalog(catalog));
  assert.doesNotMatch(B.adaptCatalog(catalog),/layoutMark/);
  for(const feature of ["detail","add","bag","checkout"])assert.ok(trial.adaptCatalog(catalog).includes('ext?.layoutMark?.("'+feature+'")'),feature);
  assert.match(trial.adaptCatalog(catalog),/a\.add&&q<=limit/);
  assert.doesNotMatch(String(layoutLab)+String(layoutVisit),/fetch\(|XMLHttpRequest|sendBeacon|localStorage|cookie|crypto\.randomUUID|history\.|\.pushState\(|\.replaceState\(|email|pointer(Id|Type)/i);
});
function fixture(mode,storage=memory(),privacy={}){
  const action=[],listeners={},timers=[],make=tag=>({
    tag,children:[],events:{},append(...nodes){this.children.push(...nodes)},replaceChildren(){this.children=[]},
    addEventListener(name,cb){this.events[name]=cb},setAttribute(){},before(el){this.append(el)}
  });
  const parent=make("footer"),doc={createElement:make,body:{dataset:{page:"shop"}},querySelector:()=>parent,
    addEventListener:(n,cb)=>{listeners[n]=cb}};
  const mark=runInNewContext('('+layoutLab+')(app,mode,'+layoutVisit+')',{
    window:{addEventListener:(n,cb)=>{listeners[n]=cb}},document:doc,navigator:privacy,sessionStorage:storage,
    crypto:{getRandomValues:()=>[200]},location:{pathname:"/private",assign:path=>action.push(path)},URLSearchParams,
    setTimeout:(cb,ms)=>{timers.push({cb,ms});return timers.length},clearTimeout(){},
    app:{lang:()=>"en",currency:()=>"USD",tr:en=>en},mode
  });
  const [title,links,note,btn,clear]=parent.children[0].children;
  return {action,timers,mark,storage,btn,clear,note,title,links,doc,listeners};
}
test("Offline browser fixture exercises opt-in, refused redirects, refresh, private stop and expiry",()=>{
  const local={arm:"split",eligible:true,trial:false},b={arm:"B",eligible:true,trial:true};
  const test=fixture(local);assert.equal(test.storage.getItem(),null);
  test.btn.events.click({isTrusted:false});assert.equal(test.action.length,0);
  test.btn.events.click({isTrusted:true});
  assert.deepEqual(test.action,["/private?lang=en&currency=USD&qa=1&design=B&trial=1"]);
  const visit=fixture(b,test.storage);
  for(const k of ["detail","add","add","bag","checkout"])visit.mark(k);
  visit.timers.find(t=>t.ms===10000).cb();assert.equal(JSON.parse(test.storage.getItem())[2],63);
  const resumed=fixture(local,test.storage);
  assert.equal(resumed.clear.hidden,false);resumed.clear.events.click({isTrusted:true});
  assert.equal(test.storage.getItem(),null);
  visit.mark("shop");assert.equal(test.storage.getItem(),null);
  const nogrant=fixture(b);nogrant.mark("checkout");assert.equal(nogrant.storage.getItem(),null);
  for(const signal of [{globalPrivacyControl:true},{webdriver:true},{doNotTrack:"1"}]){
    const denied=fixture(local,memory(),signal);assert.equal(denied.btn.hidden,true);
    denied.btn.events.click({isTrusted:true});assert.equal(denied.action.length,0);
  }
  const denied=fixture(local,{getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}});
  denied.btn.events.click({isTrusted:true});assert.equal(denied.action.length,0);assert.equal(denied.btn.hidden,true);
});
