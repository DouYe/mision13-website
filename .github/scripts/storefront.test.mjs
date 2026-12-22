// Run the shipped browser code in isolated origins. No real storage, logins or orders.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";
import worker from "../../worker.js";
import preview from "../../_preview_src/worker.js";

const main="https://mision13.com", old="https://www.mision13.com", demo="https://preview.mision13.com";
const read=file=>readFileSync(new URL("../../"+file,import.meta.url),"utf8");
const run=(file,ctx)=>new Script(read(file),{filename:file}).runInNewContext(ctx);
const data={window:{}};
run("drop-data.js",data);
const rows=data.window.M13_FIRST_LOOK;
const [red,blue]=rows.map(r=>r.sku);
const prod="m13_first_1_", qa="m13_check_first_1_";
const asset404={ASSETS:{fetch:async()=>new Response(null,{status:404})}};
const getPage=(url,opts={})=>(url.startsWith(demo)?preview:worker).fetch(new Request(url,opts),asset404,{});

test("Only the previous origin serves the no-store recovery frame and it only permits the primary parent",async()=>{
  const path="/previous-wishlist";
  for(const host of [main,demo])assert.equal((await getPage(host+path)).status,404);
  assert.equal((await getPage(old+path,{method:"POST"})).status,404);
  const head=await getPage(old+path,{method:"HEAD"});
  assert.equal(head.status,200);
  assert.equal(await head.text(),"");
  const response=await getPage(old+path+"?qa=1");
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control"),/no-store/);
  const policy=response.headers.get("content-security-policy");
  assert.ok(policy.includes("frame-ancestors "+main+";"));
  assert.match(policy,/default-src 'none'; script-src 'self';/);
  assert.equal(response.headers.get("referrer-policy"),"no-referrer");
  const html=await response.text();
  assert.deepEqual([...html.matchAll(/src="(.*?)"/g)].map(m=>m[1].split("?")[0]),["/drop-data.js","/previous-list.js"]);
  assert.doesNotMatch(html,/\/api\/|<form|<img|<iframe/);
});

test("Old product links respect an existing www session without forwarding identifiers",async()=>{
  for(const [cookie,host] of [["",main],["other=1",main],["other=1; __Host-m13-site=fixture",old]]){
    const page=await getPage(old+"/en/products/base?variant=fixture&next=discard",{headers:{Cookie:cookie}});
    assert.equal(page.status,302);
    assert.equal(page.headers.get("location"),host+"/?lang=en#collection");
    assert.match(page.headers.get("cache-control"),/no-store/);
  }
});

function retrieve(path,values,host=old,topLevel=false){
  let reply;
  const window={M13_FIRST_LOOK:rows,parent:{postMessage:(data,origin)=>{reply=JSON.parse(JSON.stringify([origin,data]))}}};
  if(topLevel)window.parent=window;
  run("previous-list.js",{
    window,location:new URL(path,host),URLSearchParams,
    localStorage:{getItem:key=>{if(!values)throw Error("unavailable"); return values[key]??null}}
  });
  return reply;
}
test("The reader only returns active recognized SKUs, discards vote metadata and isolates rehearsals",()=>{
  const path="/previous-wishlist";
  const records={[prod+red]:'{"active":true,"id":"discard"}',[prod+blue]:"{",
    [prod+"unknown"]:'{"active":true}',[qa+red]:'{"active":false}',[qa+blue]:'{"active":true}'};
  const expected=picks=>[main,{type:"m13-previous-picks",picks}];
  assert.deepEqual(retrieve(path,records),expected([red]));
  assert.deepEqual(retrieve(path+"?qa=1",records),expected([blue]));
  assert.deepEqual(retrieve(path,{}),expected([]));
  assert.deepEqual(retrieve(path,null),expected(null));
  assert.equal(retrieve("/",records),undefined);
  assert.equal(retrieve(path,records,main),undefined);
  assert.equal(retrieve(path,records,old,true),undefined);
});

function browser(url){
  const ids=new Map(),events=new Map(),writes=new Map(),session=new Map(),timers=new Set();
  const no=()=>{};
  function element(id){
    return {id,dataset:{},contentWindow:{},classList:{toggle:no,add:no,remove:no},setAttribute:no,
      addEventListener(name,fn){this["on"+name]=fn},matches:()=>false,cloneNode:()=>element("clone"),
      focus:no,scrollIntoView:no,remove(){this.removed=true},contains:()=>false,
      querySelector:element,querySelectorAll:()=>[],append(...nodes){this.last=nodes.at(-1)},
      prepend(node){this.first=node},replaceChildren(...nodes){this.children=nodes},
      showModal(){this.open=true},close(){this.open=false}};
  }
  const el=id=>{if(!ids.has(id))ids.set(id,element(id));return ids.get(id)};
  const window={
    M13_FIRST_LOOK:rows,addEventListener(key,fn){if(!events.has(key))events.set(key,new Set());events.get(key).add(fn)},
    removeEventListener(key,fn){events.get(key)?.delete(fn)},
    dispatchEvent(e){for(const fn of events.get(e.type)||[])fn(e)}
  };
  const document={documentElement:{lang:"en"},body:el("body"),activeElement:el("body"),
    createElement:element,getElementById:el,querySelector:el,querySelectorAll:()=>[],
    addEventListener(name,fn){this["on"+name]=fn}};
  const location=new URL(url);
  const result={el,writes,session,timers};
  location.replace=dest=>{result.dest=dest};
  const ctx={window,document,location,URLSearchParams,URL,AbortSignal,Event,
    localStorage:{getItem:key=>writes.get(key)??null,setItem:(key,val)=>writes.set(key,val)},
    sessionStorage:{getItem:key=>session.get(key)??null},history:{replaceState:no},
    requestAnimationFrame:fn=>fn(),matchMedia:()=>({matches:true}),
    setTimeout:fn=>{timers.add(fn);return fn},clearTimeout:fn=>timers.delete(fn)};
  return Object.assign(result,{ctx});
}

async function openAccount(url,prepare=()=>{},answer={signedIn:false},interaction){
  const result=browser(url);
  prepare(result);
  result.ctx.fetch=async (path,opts)=>{
    result.request=[path,opts.method];
    if(interaction)result.ctx.window.dispatchEvent(new Event(interaction));
    return {ok:!!answer,json:async()=>answer};
  };
  run("account.js",result.ctx);
  await new Promise(resolve=>setImmediate(resolve));
  return result;
}
test("Only an untouched www guest moves. Preserve catalog options and known fragments only",async()=>{
  const catalog=await openAccount(old+"/catalog/?currency=mxn&lang=ES&qa=1&next=discard#catalogo");
  assert.deepEqual(catalog.request,["/api/account/session","POST"]);
  assert.equal(catalog.dest,main+"/catalog/?lang=es&currency=MXN&qa=1#catalogo");
  assert.equal((await openAccount(old+"/?currency=USD&lang=fr&next=discard#unknown")).dest,main+"/");
  assert.equal((await openAccount(old+"/?lang=en#launch")).dest,main+"/?lang=en#launch");
  assert.equal((await openAccount(main+"/")).dest,undefined);
  const saved=({writes})=>writes.set(prod+red,'{"active":true}');
  assert.equal((await openAccount(old+"/#wishlist",saved)).dest,main+"/#copy-wishlist");
  assert.equal((await openAccount(old+"/?qa=1#wishlist",saved)).dest,main+"/?qa=1#wishlist");
});
test("Active sessions, carts, return links, browse-only, interaction and session errors preserve the current tab",async()=>{
  const signedIn={signedIn:true,email:"collector@example.com",expiresIn:3600};
  const checks=[
    ["/",undefined,signedIn],["/?previous=1"],["/#facebook-cancel"],
    ["/",({session})=>session.set("m13_browse_only","1")],
    ["/catalog/",({session})=>session.set("m13_demo_cart_1","[[1,1]]")],
    ["/catalog/?qa=1",({session})=>session.set("m13_check_cart","[[1,1]]")],
    ["/",({el})=>{el("notice-email").value="reader@example.com"}],
    ["/",({ctx})=>{ctx.sessionStorage.getItem=()=>{throw Error("blocked")}}],
    ["/",undefined,null],["/",undefined,{}],["/",undefined,undefined,"pointerdown"],
    ["/",undefined,undefined,"input"],["/",undefined,undefined,"hashchange"]
  ];
  for(const [path,...args] of checks)assert.equal((await openAccount(old+path,...args)).dest,undefined,path);
});

function copyFixture(url=main+"/?qa=1#copy-wishlist"){
  const result=browser(url);
  const {ctx,el}=result;
  run("teaser.js",ctx);
  const click=()=>el("copy-previous").onclick();
  const reply=(picks,origin=old,source=el("body").last.contentWindow)=>{
    ctx.window.dispatchEvent({type:"message",source,origin,data:{type:"m13-previous-picks",picks}});
  };
  return Object.assign(result,{click,reply,status:()=>el("copy-result").textContent});
}
test("Recovery is opt-in, merges only recognized new picks, and never writes real favorites from QA",()=>{
  const {el,click,reply,writes,status,timers}=copyFixture();
  assert.equal(el("body").last,undefined);
  assert.equal(el("wishlist-recovery").open,true);
  writes.set(prod+red,'{"active":false}');
  writes.set(qa+blue,'{"active":true,"id":"keep"}');
  click();
  const frame=el("body").last;
  assert.equal(frame.src,old+"/previous-wishlist?qa=1");
  assert.equal(frame.referrerPolicy,"no-referrer");
  click();
  assert.equal(frame,el("body").last);
  reply([red],demo);
  reply([red],old,{});
  assert.equal(writes.size,2);
  reply([red,red,blue]);
  assert.equal(writes.get(qa+blue),'{"active":true,"id":"keep"}');
  assert.equal(writes.get(prod+red),'{"active":false}');
  assert.deepEqual(JSON.parse(writes.get(qa+red)),{active:true,id:null});
  assert.equal(el("lineup").children.length,2);
  assert.equal(frame.removed,true);
  assert.equal(timers.size,0);
  assert.match(status(),/added · 1/);
  click();reply([red,blue]);
  assert.match(status(),/already on/);
  assert.equal(writes.size,3);
});
test("Unavailable storage, missing replies and invalid lists are distinct from a successful empty copy",()=>{
  for(const issue of ["offline","denied","unknown","missing","empty"]){
    const {ctx,click,reply,status,timers,el,writes}=copyFixture();
    click();
    if(issue==="offline")[...timers][0]();
    if(issue==="denied"){ctx.localStorage.setItem=()=>{throw Error("denied")};reply([red])}
    if(issue==="unknown")reply([red,"unrecognized"]);
    if(issue==="missing")reply(null);
    if(issue==="empty")reply([]);
    assert.match(status(),issue==="empty"?/No older favorites/:/finish copying/,issue);
    assert.equal(el("copy-previous").disabled,false);
    assert.equal(writes.size,0);
    assert.equal(timers.size,0);
  }
  for(const url of [old+"/#wishlist",main+"/#collection"]){
    const page=copyFixture(url);
    assert.equal(page.el("wishlist-recovery").hidden,true);
    page.click();
    assert.equal(page.el("body").last,undefined);
  }
});

test("Editing favorites clears the last copy receipt and prevents a late reply restoring a removed item",()=>{
  const {el,ctx,click,reply,status,writes}=copyFixture();
  const remove=()=>ctx.document.onclick({target:{closest:()=>({dataset:{save:red},hasAttribute:()=>false})}});
  click();reply([red]);click();reply([red]);
  assert.match(status(),/already on/);
  remove();
  assert.equal(status(),"");
  assert.equal(el("lineup").children.length,0);
  click();reply([red]);click();
  const stale=el("body").last.contentWindow;
  remove();reply([red],old,stale);
  assert.equal(JSON.parse(writes.get(qa+red)).active,false);
  assert.equal(el("copy-previous").disabled,false);
  assert.equal(status(),"");
  click();
  ctx.window.dispatchEvent({type:"storage",key:qa+blue});
  reply([red]);
  assert.equal(el("lineup").children.length,0);
  assert.equal(status(),"");
});
