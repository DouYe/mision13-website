import {test} from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {disposableDB} from "./preview-sqlite.mjs";
import {searchBrand,searchShop,searchFlag,passcode,read} from "./search-fixture.mjs";
import {receiveSearch,searchSummary,searchData,normalizeSearch,searchHint} from "../../_preview_src/search-demand.mjs";
import {reportData} from "./report-fixture.mjs";
import {reportClient} from "../../_preview_src/report-client.mjs";
import {previewReport} from "../../_preview_src/opening-counts.mjs";
import {pageCounts,searchDemand} from "../../_preview_src/opening-client.mjs";

const host="https://mision13.com",inner="https://m13-storefront.internal",day=86400000,now=Date.UTC(2027,0,15,12);
const brandOff=await searchBrand(false),brandOn=await searchBrand(true),storefront=await searchShop();

const direct=(db,body,{lane="shop",at=now,headers={},url=inner+"/api/search-demand"}={})=>{
  const text=typeof body==="string"?body:JSON.stringify(body);
  return receiveSearch(new Request(url,{method:"POST",body:text,headers:{"X-M13-Shop-Edition":"shelves-2","X-M13-Search":"submit-v1",
    "Content-Type":"application/json","Content-Length":String(Buffer.byteLength(text)),...headers}}),db,lane,at);
};
const view=async(db,lane="shop",days=1,at=now)=>(await searchSummary(db,at)).find(v=>v.lane===lane&&v.days===days);
const publicPost=(brand,env,body,{path="/api/search-demand",headers={},cc="MX",method="POST"}={})=>brand.fetch(Object.assign(new Request(host+path,{
  method,body:method==="POST"?body:undefined,headers:{"User-Agent":"Mozilla/5.0",Origin:host,"Sec-Fetch-Site":"same-origin","X-M13-Search":"submit-v1",
    "Content-Type":"application/json",...headers}}),{cf:{country:cc}}),env,{});
function bound(db){
  const forwarded=[];
  return {forwarded,env:{STOREFRONT:{fetch(r){forwarded.push(r.clone());return storefront.fetch(r,{OPENING_DB:db},{})}}}};
}

test("Gojoo twice without results and Gojo once with a match: two spellings, three submissions, two misses, 66.7%",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  for(const packet of [["Gojoo",0],["Gojo",1],["Gojoo",0]])assert.equal((await direct(db,packet)).status,204);
  const v=await view(db);
  assert.deepEqual([v.spellings,v.submissions,v.misses,v.missRate.toFixed(1)],[2,3,2,"66.7"]);
  assert.deepEqual(v.rows.map(r=>[r.query,r.results,r.searches]),[["Gojoo",0,2],["Gojo",1,1]]);
  const found=await searchData(db,now),today=Math.floor(now/day);
  assert.deepEqual(found.daily,[[today,"shop",3,2]]);
  assert.deepEqual(found.rows,[[today,"shop","Gojoo",0,2],[today,"shop","Gojo",1,1]]);
});

test("original text is kept exactly, with a separate normalized key and one atomic row per spelling and result count",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  const exact=["  Gojo ","gojo","GOJO","Gójo","五条悟","x'); DROP TABLE opening_searches;--","Nobody Knows This One"];
  for(const q of exact)assert.equal((await direct(db,[q,0])).status,204);
  await Promise.all(Array.from({length:20},()=>direct(db,["gojo",0])));
  await direct(db,["gojo",3]);
  const stored=db.prepare("SELECT query,results,normalized,searches FROM opening_searches").all().results;
  assert.deepEqual(new Set(stored.map(r=>r.query)),new Set(exact));
  assert.equal(stored.find(r=>r.query==="gojo"&&r.results===0).searches,21);
  assert.equal(stored.find(r=>r.query==="gojo"&&r.results===3).searches,1);
  for(const r of stored.filter(r=>/g.jo/i.test(r.query)))assert.equal(r.normalized,"gojo");
  assert.equal(normalizeSearch(" Gójo   SATORU "),"gojo satoru");
  assert.deepEqual(db.prepare("SELECT name FROM pragma_table_info('opening_searches')").all().results.map(r=>r.name),
    ["cohort","lane","query","results","normalized","searches"]);
  // A figure that was missing and later matched has two rows but one spelling.
  assert.equal((await view(db)).spellings,exact.length);
});

test("1, 7 and 30 day views, misses first, isolated QA totals and expiry",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  for(const [q,n,ago] of [["today",4,0],["week",0,6],["month",0,29],["expired",0,30]])await direct(db,[q,n],{at:now-ago*day});
  for(let i=0;i<5;i++)await direct(db,["popular",2]);
  await direct(db,["tester",0],{lane:"qa"});
  assert.deepEqual((await view(db,"shop",1)).rows.map(r=>r.query),["popular","today"]);
  assert.deepEqual((await view(db,"shop",7)).rows.map(r=>r.query),["week","popular","today"]);
  assert.deepEqual((await view(db,"shop",30)).rows.map(r=>r.query),["month","week","popular","today"]);
  assert.deepEqual((await view(db,"qa",30)).rows.map(r=>r.query),["tester"]);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM opening_searches WHERE query='expired'").first().n,0);
});

test("the service rejects malformed, oversized or unrouted input without storing it",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  for(const body of ["{}","nope",[],["a"],["a",0,1],[1,0],["",0],["   ",0],["a",-1],["a",1.5],["a","0"],["a",10000],["a".repeat(63),0]])
    assert.equal((await direct(db,body)).status,400,JSON.stringify(body));
  assert.equal((await direct(db,["a".repeat(600),0])).status,413);
  for(const headers of [{"X-M13-Shop-Edition":"orbit-1"},{"X-M13-Search":"x"},{"Content-Type":"text/plain"},{Cookie:"a=1"},{Referer:host},{Authorization:"x"}])
    assert.equal((await direct(db,["a",0],{headers})).status,403);
  assert.equal((await direct(db,["a",0],{url:host+"/api/search-demand"})).status,403);
  assert.equal((await direct(db,["a",0],{url:inner+"/api/search-demand?q=a"})).status,403);
  assert.equal((await direct(null,["a",0])).status,404);
  assert.equal((await direct({batch(){throw Error()},prepare(){}},["a",0])).status,503);
  assert.equal((await view(db)).submissions,0);
  // The longest accepted text still fits after JSON escaping.
  assert.equal((await direct(db,["\u0001".repeat(62),0])).status,204);
  assert.equal((await direct(db,["\ud83d",0])).status,204);
});

test("the owner's switch stops collection, and when on it covers every country without forwarding visitor details",async t=>{
  assert.equal(read("worker.js").split(searchFlag).length,2);
  const db=disposableDB();t.after(()=>db.close());
  const {env,forwarded}=bound(db),body=JSON.stringify([" Gojoo ",0]);
  assert.equal((await publicPost(brandOff,env,body)).status,404);assert.equal(forwarded.length,0);
  for(const cc of ["MX","ES","DE","JP",undefined])assert.equal((await publicPost(brandOn,env,body,{cc})).status,204);
  assert.equal((await publicPost(brandOff,env,body,{path:"/api/search-demand-qa"})).status,204);
  for(const r of forwarded){
    assert.deepEqual([...r.headers.keys()].sort(),["content-length","content-type","x-m13-search","x-m13-shop-edition"]);
    assert.ok(!/gojoo/i.test(r.url+JSON.stringify([...r.headers])));
  }
  const today=Date.now();
  assert.equal((await view(db,"shop",1,today)).submissions,5);assert.equal((await view(db,"qa",1,today)).submissions,1);
});

test("the public endpoint is same-origin, bounded and respects the existing opt-outs",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  const {env,forwarded}=bound(db),body='["Gojo",1]';
  for(const headers of [{Origin:"https://example.org"},{Origin:"null"},{"Sec-Fetch-Site":"cross-site"},{"Sec-GPC":"1"},{DNT:"1"},{"X-M13-QA":"1"},
    {"User-Agent":"Googlebot"},{Cookie:"a=1"},{Referer:host+"/"},{"Content-Type":"text/plain"},{"X-M13-Search":"v0"}])
    assert.equal((await publicPost(brandOn,env,body,{headers})).status,403,JSON.stringify(headers));
  assert.equal((await publicPost(brandOn,env,"x".repeat(513))).status,413);
  for(const opts of [{method:"GET"},{path:"/api/search-demand?q=Gojo"}])assert.equal((await publicPost(brandOn,env,body,opts)).status,404);
  assert.equal(forwarded.length,0);
  assert.equal((await publicPost(brandOn,{STOREFRONT:{fetch(){throw Error("down")}}},body)).status,503);
  assert.equal((await publicPost(brandOn,{},body)).status,404);
});

test("pages carry the reporter only when enabled or in isolated QA, and the homepage still renders",async()=>{
  const db=disposableDB();
  try{
    const {env}=bound(db);
    const page=async(brand,path,cc="MX",headers={})=>{
      const r=await brand.fetch(Object.assign(new Request(host+path,{headers:{"User-Agent":"Mozilla/5.0",...headers}}),{cf:{country:cc}}),env,{});
      assert.equal(r.status,200);const html=await r.text();
      assert.ok(html.includes("data-legends-submit"));
      for(const block of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(block[1]);
      return html;
    };
    const live='"/api/search-demand"',qa='"/api/search-demand-qa"';
    assert.ok(!(await page(brandOff,"/?lang=en")).includes("/api/search-demand"));
    for(const brand of [brandOff,brandOn])assert.ok((await page(brand,"/?qa=1&introQA=1")).includes(qa));
    for(const cc of ["MX","ES","DE"])assert.ok((await page(brandOn,"/?lang=es",cc)).includes(live),cc);
    const other=await page(brandOn,"/","DE");
    assert.ok(!other.includes('"searchOnly":true')&&other.includes('"basic":true')&&other.includes("intro-choice"));
    for(const headers of [{DNT:"1"},{"Sec-GPC":"1"},{Cookie:"__Host-m13-debug=x"}])assert.ok(!(await page(brandOn,"/","MX",headers)).includes(live));
    assert.ok(!(await page(brandOn,"/?staff=1")).includes(live));
  }finally{db.close()}
});

test("a visit that starts on another shop page still reports searches, without starting page counts",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  const {env}=bound(db);
  const open=async(brand,path)=>(await brand.fetch(Object.assign(new Request(host+path,{headers:{"User-Agent":"Mozilla/5.0"}}),{cf:{country:"MX"}}),env,{})).text();
  for(const page of ["help","about","unknown"]){
    const html=await open(brandOn,"/?lang=en&page="+page);
    assert.ok(html.includes('"/api/search-demand"')&&html.includes('"searchOnly":true'),page);
    assert.ok(!(await open(brandOff,"/?lang=en&page="+page)).includes("intro-choice"),page);
  }
  for(const path of ["/?lang=en","/?lang=en&page=shop","/?lang=en&page=arrivals"])
    assert.ok(!(await open(brandOn,path)).includes('"searchOnly":true'),path);
  assert.ok(!(await open(brandOn,"/?page=help&owner=1")).includes("/api/search-demand"));
});

test("email addresses and phone numbers are never stored, while figure names with numbers are",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  for(const q of ["kid@example.com"," kid @ example.com ","+52 55 1234 5678","(555) 010-1234","５５５０１０１２３４"])assert.equal((await direct(db,[q,0])).status,204);
  assert.equal((await view(db)).submissions,0);
  for(const q of ["Android 17","Dummy 13","2099","@gojo","Goku 2027"])await direct(db,[q,0]);
  assert.equal((await view(db)).submissions,5);
});

test("misses are labeled as a likely misspelling, a name to source, or a manual check",()=>{
  for(const q of ["Gojoo","GOJOO "," gjoo","Satoru Gojoo","Narutoo"])assert.equal(searchHint(q).kind,"similar",q);
  assert.ok(searchHint("Gojoo").names.includes("Infinity Sorcerer"));
  for(const q of ["Pikachu","Batman","Zero","Spider Man","zzzz"])assert.equal(searchHint(q).kind,"none",q);
  assert.equal(searchHint("Gojo").kind,"listed");
  for(const q of ["五条悟","!!!","Gojo 悟"])assert.equal(searchHint(q).kind,"manual",q);
});

// Run the shipped form controller with a small stand-in for its elements.
function searchBox(after,found=()=>1){
  const src=read("_preview_src/legend-live.mjs");
  const start=src.indexOf("(function bindSubmittedSearch("),end=src.indexOf("})({input,cancel,row,empty",start);
  assert.ok(start>0&&end>start);
  const el=()=>({on:{},addEventListener(k,f){(this.on[k]??=[]).push(f)},
    fire(k,e={}){const ev={isTrusted:true,preventDefault(){},stopPropagation(){},target:this,...e};for(const f of this.on[k]||[])f(ev)}});
  const form=el(),submit=el(),input=Object.assign(el(),{value:"",form}),cancel={};
  let query="";
  form.querySelector=()=>submit;form.requestSubmit=()=>form.fire("submit",{isTrusted:false});
  runInNewContext(src.slice(start,end+1)+")")({input,cancel,row:{},empty:{},after,previous:()=>query,
    apply(){query=input.value;return found(query)},reset(){input.value=query=""}});
  const key=(type,e={})=>form.fire(type,{target:input,key:"Enter",keyCode:13,...e});
  return {input,submit,form,key,enter(e){key("keydown",e);key("keyup",e)},
    button(){submit.fire("pointerdown");submit.fire("click",{detail:1});form.fire("submit")},
    type(v){for(let i=1;i<=v.length;i++){input.value=v.slice(0,i);input.fire("input")}}};
}
test("each deliberate submit reports once with the untrimmed text. Typing, clearing, held keys and IME confirmation never do",()=>{
  const seen=[],box=searchBox((raw,n)=>seen.push([raw,n]),q=>q==="Gojo"?2:0);
  box.input.fire("focus");box.type(" Gojoo ");assert.deepEqual(seen,[]);
  box.enter();assert.deepEqual(seen,[[" Gojoo ",0]]);
  box.type("Gojo");box.button();assert.deepEqual(seen.at(-1),["Gojo",2]);
  box.enter();box.button();assert.equal(seen.length,4);
  box.key("keydown");box.key("keydown",{repeat:true});box.key("keydown",{repeat:true});box.key("keyup");assert.equal(seen.length,5);
  box.input.fire("compositionstart");box.key("keydown",{isComposing:true,keyCode:229});box.input.fire("compositionend");
  box.key("keyup",{keyCode:229});assert.equal(seen.length,5);
  box.type("   ");box.enter();box.key("keydown",{key:"Escape",keyCode:27});assert.equal(seen.length,5);
  // Scripted submissions filter the shelf but are not a customer's search.
  box.type("Gojo");box.form.fire("submit",{isTrusted:false});assert.equal(seen.length,5);
});
test("a failing reporter never interrupts search",async()=>{
  const box=searchBox(()=>{throw Error("offline")});
  box.type("Gojo");assert.doesNotThrow(()=>box.enter());assert.equal(box.input.value,"Gojo");
  for(const fetch of [()=>{throw Error()},()=>Promise.reject(Error())])
    assert.doesNotThrow(()=>runInNewContext("("+searchDemand+")",{fetch,JSON})("/api/search-demand",()=>true)("Gojo",1));
  await new Promise(r=>setImmediate(r));
});

test("the shop privacy control and browser signals stop search reports, including outside the page count regions",()=>{
  const open=({nav={},stored,search=""}={})=>{
    const sent=[],store=new Map(stored?[["m13-stop-counts","1"]]:[]),made=[];
    const node=()=>({append(){},setAttribute(){},on:{},addEventListener(k,f){this.on[k]=f}});
    const win={...node(),fetch(){},AbortController};win.top=win;
    const navigator={userAgent:"Mozilla/5.0",...nav};
    const scope={window:win,navigator,location:{search},URLSearchParams,performance,JSON,AbortController,clearTimeout(){},setTimeout(){},
      document:{hidden:false,querySelector:node,createElement(tag){const e={...node(),tag};made.push(e);return e},addEventListener(){},removeEventListener(){}},
      sessionStorage:{getItem:()=>null},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
      fetch:async(url,init)=>{sent.push({url,init});return {}}};
    const run=f=>runInNewContext("("+f+")",scope);
    const panel=run(pageCounts)({tr:en=>en},"shop","/api/opening-counts",{},null,{products:[],search:true,searchOnly:true});
    const report=panel?.allowed&&run(searchDemand)("/api/search-demand",panel.allowed);
    return {sent,report:(...a)=>report?.(...a),navigator,stop:()=>made.find(e=>e.tag==="button").on.click({isTrusted:true})};
  };
  const p=open();p.report(" Gojoo ",0);p.report(" Gojoo ",0);
  assert.equal(p.sent.length,2);
  assert.equal(p.sent[0].url,"/api/search-demand");assert.equal(p.sent[0].init.body,'[" Gojoo ",0]');
  assert.equal(p.sent[0].init.credentials,"omit");assert.equal(p.sent[0].init.referrerPolicy,"no-referrer");
  p.navigator.globalPrivacyControl=true;p.report("x",0);p.navigator.globalPrivacyControl=false;
  p.stop();p.report("x",0);assert.equal(p.sent.length,2);
  for(const opts of [{stored:true},{nav:{doNotTrack:"1"}},{nav:{globalPrivacyControl:true}},{search:"?owner=1"}]){
    const q=open(opts);q.report("x",0);assert.equal(q.sent.length,0);
  }
});

test("the protected report escapes every query and survives a search storage failure",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  for(const q of ['<img src=x onerror="alert(1)">',"</bdi><script>1</script>","a&b'c"])await direct(db,[q,0],{at:Date.now()});
  const page=await previewReport({OPENING_DB:db}),{html,data}=await reportData(page);
  // The text arrives whole as data, and no character of it can open a tag.
  assert.deepEqual(data.searches.rows.map(r=>r[2]).sort(),['<img src=x onerror="alert(1)">',"</bdi><script>1</script>","a&b'c"].sort());
  assert.doesNotMatch(html,/<img|<script>1/);assert.equal(html.match(/<\/script>/g).length,2);
  const nonce=html.match(/<script nonce="(\w+)">/)[1];
  assert.ok(page.headers.get("Content-Security-Policy").startsWith("default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"';"));
  // The client only ever writes plain text and never contacts anything.
  assert.doesNotMatch(String(reportClient),/innerHTML|outerHTML|insertAdjacent|document\.write|fetch\(|XMLHttp|sendBeacon|eval\(/);
  const broken={batch:s=>db.batch(s),prepare(q){if(q.includes("opening_searches"))throw Error("fixture");return db.prepare(q)}};
  const partial=(await reportData(await previewReport({OPENING_DB:broken}))).data;
  assert.equal(partial.searches,null);assert.ok(partial.summaries.length);
  const preview="https://preview.mision13.com",url=preview+"/try/opening-report",env={OPENING_DB:db};
  const denied=await storefront.fetch(new Request(url),env,{});
  assert.equal(denied.status,404);assert.doesNotMatch(await denied.text(),/report-data/);
  const login=await storefront.fetch(new Request(preview+"/try/debug-auth",{method:"POST",body:JSON.stringify({passcode}),
    headers:{"Content-Type":"application/json",Origin:preview}}),env,{});
  const owner=await storefront.fetch(new Request(url,{headers:{Cookie:login.headers.get("Set-Cookie").split(";")[0]}}),env,{});
  assert.equal(owner.status,200);assert.equal((await reportData(owner)).data.searches.rows.length,3);
});
test("the daily storage guard keeps counting known spellings and is stated in the report",async t=>{
  const db=disposableDB();t.after(()=>db.close());
  await direct(db,["known",0]);
  const today=Math.floor(now/day);
  db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<4999)
    INSERT INTO opening_searches SELECT ?,'shop','junk'||i,0,'junk',1 FROM n`).bind(today).run();
  await direct(db,["known",0]);await direct(db,["new one",0]);
  const v=await view(db);
  assert.equal(v.submissions,5001);assert.ok(v.capped&&v.more);assert.equal(v.rows[0].query,"known");assert.equal(v.rows.length,500);
  const {limit,rows,more}=await searchData(db,now);assert.equal(limit,5000);assert.equal(rows.length,5000);assert.equal(more,false);
});
