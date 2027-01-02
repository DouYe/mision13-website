import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash,randomBytes} from "node:crypto";
import primary from "../../_preview_src/worker.js";
import {trioPicks,renderFirstDrop,guestCampaignRegular,promoRegular,quoteUnit} from "../../_preview_src/first-drop.mjs";
import {savedChoice,memberDeliveryNote,offerHeadline,optionRecovery,previewBagLimits,matchArrival,matchBuildingKit} from "../../_preview_src/preview-pages.mjs";
import {liveLegends,foldSearchWords,legendSearchRank} from "../../_preview_src/legend-live.mjs";

const url="https://preview.mision13.com";
const get=(worker,path,headers={})=>worker.fetch(new Request(url+path,{headers}),{},{});
const unpack=page=>JSON.parse(page.match(/id="drop-data">([^<]+)<\/script>/)[1]);
const fake=n=>String(11000000000000+n);
const session={v:1,r:randomBytes(32).toString("base64url"),colors:[1,2,3,4,5,6].map(fake),
  records:[7,8,9,10].map(i=>[fake(100+i),fake(200+i)]),pack:fake(11)};
const code=s=>"data:text/javascript;base64,"+Buffer.from(s).toString("base64");
const read=n=>{
  const raw=readFileSync(new URL("../../_preview_src/"+n,import.meta.url),"utf8");
  return n==="worker.js"?raw.replace(/\.\/(?:member-preview|preview-pages|shop-services|preview-measure|opening-counts|search-demand|configured-cart)\.mjs/g,
    path=>new URL("../../_preview_src/"+path,import.meta.url).href):raw;
};
const ticket=Buffer.from(JSON.stringify(session)).toString("base64url");
const digest=createHash("sha256").update(ticket).digest("hex");
const drop=code(read("first-drop.mjs").replace("./discover.js",code(read("discover.js"))));
const module=read("worker.js").replace("./first-drop.mjs",drop).replace("./discover.js",code(read("discover.js"))).replace(/const digestExpected="[a-f0-9]{64}";/,'const digestExpected="'+digest+'";');
const worker=(await import(code(module))).default;
const sessionCookie={Cookie:"__Host-m13-review="+ticket};
const unlock=(pass=ticket,origin="null",urlBase=url,view="shop")=>{
  const body=new URLSearchParams({ticket:pass,view}).toString();
  return worker.fetch(new Request(urlBase+"/try/enter",{method:"POST",body,headers:{
    Origin:origin,"Content-Length":String(body.length),"Content-Type":"application/x-www-form-urlencoded"
  }}),{},{});
};
test("Reference and factory cards are separate from sellable products",async()=>{
  for(const part of ["/?lang=en&currency=USD","/index.html?currency=MXN&lang=es"]){
    const r=await get(primary,part);
    assert.equal(r.status,200);
    assert.match(r.headers.get("cache-control"),/private, no-store/);
    assert.match(r.headers.get("X-Robots-Tag"),/noindex/);
    const doc=await r.text(),{setup,items}=unpack(doc);
    assert.equal(items.length,9);assert.equal(setup.owner,false);
    assert.deepEqual(setup.colors,[]);
    assert.doesNotMatch(doc,/Gojo|Megumi|Goku|Mark Grayson|Jujutsu Kaisen|Dragon Ball|Invincible|Super Saiyan|new-mark/i);
    assert.deepEqual(setup.characters.map(c=>c.id),["new-ref-01","new-ref-02","new-ref-03","new-ref-04","new-ref-05"]);
    for(const p of setup.characters){
      assert.ok(p.testOnly && p.prices.length===5 && !p.variant && !p.product && !p.note);
      if(p.id==="new-ref-02")assert.deepEqual(p.choices.map(c=>c.code),["dark","grey","black","black1","split"]);
      else assert.equal(p.choices.length,0);
      assert.match(p.photo,/^https:\/\/nmx7ht-xp\.myshopify\.com\/cdn\/shop\/files\/S\w+\.webp\?width=832$/);
    }
    assert.equal(setup.factory.length,10);
    assert.ok(!setup.drafts.some(d=>d.id==="new-yellow-tactical")&&setup.drafts.some(d=>d.id==="new-joint-kit"&&d.unresolved));
    assert.doesNotMatch(doc.replace(/\/cdn\/shop\/files\/S\w{32,34}\.webp/g,""),/\d{13,}|admin\.shopify\.com|\/cart\/\d/);
    for(const script of doc.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(script[1]);
    assert.doesNotMatch(renderFirstDrop("test",new URL("https://mision13.com/"),"US","en",true,null,{setup}),/new-ref-0[12345]|shopify\.com|\/try\/bag/i);
  }
});
test("Owner controls require the signed local entry file. A link or a forged cookie alone cannot enable them",async()=>{
  for(const response of [await unlock(ticket+"X"),await unlock(ticket,"https://invalid.example"),await unlock(ticket,"null","https://mision13.com"),await get(worker,"/try/enter")])assert.equal(response.status,404);
  const login=await unlock();
  assert.equal(login.status,303);assert.match(login.headers.get("location"),/#samples$/);
  assert.match(login.headers.get("Set-Cookie"),/Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800/);
  assert.match((await unlock(ticket,"null",url,"anime")).headers.get("location"),/#anime$/);
  const page=await (await get(worker,"/",sessionCookie)).text();
  const setup=unpack(page).setup;
  assert.equal(setup.owner,true);assert.equal(setup.colors.length,6);
  assert.deepEqual(setup.colors.map(c=>[c.code,c.limit]),[["red",9],["blue",9],["black",9],["white",1],["green",0],["yellow",9]]);
  assert.ok(setup.colors.every(c=>!("cents" in c)));
  assert.ok(!page.includes(ticket)&&!session.colors.some(id=>page.includes(id)));
  assert.equal(unpack(await (await get(worker,"/?owner=true",{Cookie:sessionCookie.Cookie+"X"})).text()).setup.owner,false);
  assert.match((await get(worker,"/try/leave",sessionCookie)).headers.get("Set-Cookie"),/Max-Age=0/);
});
test("Different retail models have owner-only comparisons and fixed, separate links",async()=>{
  const doc=await (await get(worker,"/?lang=es&currency=MXN",sessionCookie)).text();
  const guest=await (await get(worker,"/?lang=en&currency=USD")).text();
  const {setup}=unpack(doc);
  assert.deepEqual(setup.characters.filter(p=>p.comparison).map(p=>p.comparison.model),["Bandai 36982","Bandai 36984","Bandai 36192","Jada Toys 36844"]);
  assert.ok(unpack(guest).setup.characters.every(p=>!("comparison" in p)));
  assert.doesNotMatch(doc+guest,/walmart\.com|bandai\.com|gamestop\.com|juguetibici\.com|entertainmentearth\.com|Gojo|Megumi|Goku|Mark Grayson|Invincible/i);
  let n=0;
  for(const p of setup.characters.filter(c=>c.comparison))for(const entry of p.comparison.links){
    const path="/try/compare?item="+p.id.slice(4)+"&source="+entry.kind;
    const link=await get(worker,path,sessionCookie);
    assert.equal(link.status,303);
    const target=new URL(link.headers.get("Location"));
    assert.equal(target.protocol,"https:");
    assert.ok(["www.bandai.com","www.walmart.com","www.walmart.com.mx","www.gamestop.com","juguetibici.com","www.entertainmentearth.com"].includes(target.hostname));
    assert.equal(link.headers.get("Referrer-Policy"),"no-referrer");
    assert.equal((await get(worker,path)).status,404);
    assert.equal((await get(worker,path+"&next=ignored",sessionCookie)).status,404);
    assert.equal((await worker.fetch(new Request("https://mision13.com"+path,{headers:sessionCookie}),{},{})).status,404);
    n++;
  }
  assert.equal(n,10);
  for(const val of ["ref-04&source=mx","ref-01&source=constructor","ref-01&source=unknown","__proto__&source=us","ref-04&source=us&source=mx"])
    assert.equal((await get(worker,"/try/compare?item="+val,sessionCookie)).status,404);
});
test("Capsule is hidden from both guest and owner and retired checkout routes stay closed",async()=>{
  const mapping={single:fake(501),four:fake(502),source:"https://www.aliexpress.us/item/1234567890123456.html",handle:"test-minis-03"};
  const sample=(await import(code(module.replace("/* DROP01_CAPSULE_REVIEW */ null",JSON.stringify(mapping))))).default;
  for(const headers of [{},sessionCookie]){
    const doc=await (await get(sample,"/",headers)).text();
    assert.equal(unpack(doc).setup.capsule,null);
    for(const value of [mapping.single,mapping.four,mapping.source,mapping.handle,"new-capsule-03","delivery-test"])assert.ok(!doc.includes(value));
    for(const path of ["/try/capsule?option=single&lang=en&view=checkout","/try/bag?items=single.1&lang=en","/try/shopify?lang=en&items=red.2","/try/record?item=capsule-03&option=single","/try/preview-order","/try/sample-cart"]){
      assert.equal((await get(sample,path,headers)).status,404);
    }
  }
});
test("Only verified owner sessions can follow the unbound admin link",async()=>{
  const rec="/try/record?item=ref-01&option=default";
  assert.equal((await get(worker,rec)).status,404);
  assert.equal((await get(worker,rec,sessionCookie)).headers.get("Location"),"https://admin.shopify.com/store/nmx7ht-xp/products/"+fake(107)+"/variants/"+fake(207));
  assert.equal((await get(worker,rec+"&next=https://invalid.example",sessionCookie)).status,404);
});

test("A local cost file adjusts visible quotes only and clears without storage or upload",async()=>{
  const s=read("worker.js"),code=s.slice(s.indexOf("function sampleUI("),s.indexOf("const sampleStyles="));
  const handlers={},http=[];
  const ui=new Function("document","location","fetch",code+"\nreturn sampleUI;")(
    {addEventListener:(type,handler)=>handlers[type]=handler},{pathname:"/TrialAccess"},
    async(url,options)=>{http.push([url,JSON.parse(options.body)]);return {ok:true,json:async()=>({...JSON.parse(options.body),items:"new-figure-kit~red:1"})}});
  let cur="USD",out="",renders=0;
  const setup={pricing:{date:null,rows:{"figure-kit~red":{}}},characters:[]};
  const p={id:"new-figure-kit",choices:[{code:"red",label:{en:"Red"}}]};
  const hoodie={id:"new-hoodie",choices:[{code:"black",limit:0,label:{en:"Black"}}]};
  const ext=ui({setup,tr:a=>a,lang:()=>"en",currency:()=>cur,render:()=>renders++,
    byId:new Map([[p.id,p],[hoodie.id,hoodie]]),cart:new Map([["new-figure-kit~red",1]]),
    panel:{querySelector:()=>({insertAdjacentHTML:(_,html)=>{out=html}})}});
  const raw={unit:999,mxUnit:555,freight:117,mxFreight:464,basis:"regular",quote:623,sample:452};
  const load=async(row,date="2026-02-07")=>handlers.change({target:{matches:()=>true,files:[{size:332,text:async()=>JSON.stringify({date,rows:{"figure-kit~red":row}})}]}});
  assert.ok(ext.onShelf().includes("Load costs"));
  assert.equal(ext.cartStatus(p,"red"),"");
  assert.match(ext.cartStatus(hoodie,"black"),/Sold out/);
  assert.match(ext.cartStatus({id:"new-ref-01",testOnly:true},""),/Unavailable/);
  assert.match(ext.cartStatus({id:"new-joint-kit",unresolved:true},""),/Unavailable/);
  assert.equal(ext.costTag(p,"red"),"");
  await load({...raw,unit:"<img>"});
  await load(raw,"<invalid>");
  assert.equal(setup.pricing.date,null);
  await load(raw);
  assert.match(ext.costTag(p,"red"),/11\.16/);
  assert.match(ext.records(p,"red"),/6\.23/);
  setup.pricing.rows["hoodie~black"]={...raw,freight:null};
  assert.equal(ext.bagCost({payload:{lines:[["new-hoodie~black",1]]}}),"");
  assert.equal(ext.bagCost({payload:{lines:[["new-figure-kit~red",1],["new-hoodie~black",1]]}}),"");
  delete setup.pricing.rows["hoodie~black"];
  assert.match(ext.records(p,"red"),/DSers quote \+ shipping.*7\.40/);
  assert.match(ext.costTag(p,"red"),/DSers \+ shipping.*7\.40/);
  assert.match(ext.bagCost({payload:{lines:[["new-figure-kit~red",1]]}}),/11\.16.*7\.40 incl. shipping/);
  assert.match(ext.bagCost({payload:{lines:[["new-figure-kit~red",2]]}}),/19\.98.*12\.46 for items only/);
  assert.equal(http.length,0);
  cur="MXN";
  assert.match(ext.costTag(p,"red"),/MX est.*10\.19/);
  const cost=(...lines)=>ext.bagCost({payload:{lines}});
  assert.match(cost(["new-figure-kit~red",1]),/10\.19/);
  assert.match(cost(["new-figure-kit~red",2]),/11\.10.*Items only/);
  assert.match(cost(["new-figure-kit~pick.red.red",1]),/11\.10.*Items only/);
  assert.equal(cost(["new-figure-kit~red",1],["new-figure-kit~gray",1]),"");
  cur="EUR";
  assert.equal(cost(["new-figure-kit~red",1]),"");
  cur="MXN";
  const mxPanel=ext.records(p,"red");
  for(const text of ["Aguascalientes","5.55","4.64","10.19","Confirm the DSers"])assert.ok(mxPanel.includes(text));
  for(const text of ["11.16","9.99","6.23","7.40","US item price only"])assert.ok(!mxPanel.includes(text));
  const mxPack=ext.records(p,"pick.red.red.red");
  assert.match(mxPack,/Red × 3 · US\$16\.65/);
  assert.match(mxPack,/Unconfirmed/);
  assert.doesNotMatch(mxPack,/4\.64|10\.19|9\.99/);
  await load({...raw,mxUnit:undefined});
  assert.ok(ext.costTag(p,"red").includes("pending"));
  assert.doesNotMatch(ext.records(p,"red"),/9\.99|11\.16|10\.19/);
  await load(raw);
  cur="USD";
  const payload={lines:[["new-figure-kit~red",1]],currency:"USD",total:1245,events:[],member:false};
  out=ext.shopLink({payload});
  assert.deepEqual(http,[]);
  assert.match(out,/currency=USD&amp;items=new-figure-kit~red%3A1/);
  assert.match(out,/Checkout with Shopify/);
  assert.doesNotMatch(out,/4\.52/);
  ext.click({dataset:{hideCosts:""}});
  assert.equal(ext.costTag(p,"red"),"");
  assert.equal(renders,6);
});

// Synthetic stock and identifiers only. The review path and real costs are never committed.
const supplyRefs={...Object.fromEntries(["red","blue","black","white","green","yellow"].map((n,i)=>[n,session.colors[i]])),
  ...Object.fromEntries(session.records.map(([p,v],i)=>["ref-0"+(i+1),v]))};
const stockData={path:"/TrialAccess",date:"2026-01-01",rows:{}};
const catalog={};
for(const [i,[slug,choices]] of Object.entries([
  ["figure-kit",["red","white","blue","black","gray","duo"]],["mono-3pack",["mono","mix"]],["trail-bike",["default"]],
  ["motion-stand",["default"]],["motion-trio",["default"]],["multicolor",["2","3","9"]],["random-6pack",["default"]],
  ["hoodie",["black","red"]],["mech-stand",["default"]],["silver-knight",["default"]],["cloak",["default"]],["robot-dog",["default"]],
  ["clone-8",["black","white","gray","yellow","blue","red"]]
])){
  const product=fake(slug==="mono-3pack"?300:300+Number(i));
  const variants=Object.fromEntries(choices.map((c,j)=>[c,fake(500+Number(i)*10+j)]));
  catalog[slug]={product,variants};
  for(const [opt,variant] of Object.entries(variants)){
    const key=({"mono-3pack":"multicolor~"+opt,"motion-stand":"figure-kit~rig","motion-trio":"multicolor~surprise","random-6pack":"multicolor~6"})[slug]||slug+(opt==="default"?"":"~"+opt);
    stockData.rows[key]={product,variant,unit:678,freight:null,basis:"feed",sample:null,stock:["clone-8~black","clone-8~white","hoodie~black"].includes(key)?0:4};
  }
}
for(const [key,id] of Object.entries(supplyRefs)){
  const ref=key.startsWith("ref-");
  stockData.rows[ref?key:"assembled~"+key]={product:ref?session.records[Number(key.slice(-1))-1][0]:fake(890),variant:id,unit:432,stock:ref?0:4,basis:"feed",sample:null,freight:null};
}
const extraFixture={
  "ref-02~dark":{product:session.records[1][0],variant:session.records[1][1],routing:"dsers",status:"sample"},
  "ref-02~grey":{product:session.records[1][0],variant:fake(901),routing:"dsers",status:"sample"},
  "ref-02~black":{product:session.records[1][0],variant:fake(902),routing:"dsers",status:"sample"},
  "ref-02~black1":{product:session.records[1][0],variant:fake(903),routing:"dsers",status:"sample"},
  "ref-02~split":{product:session.records[1][0],variant:fake(904),routing:"dsers",status:"sample"},
  "ref-05":{product:null,variant:fake(905),routing:"dsers",status:"sample"},
  "squad-base~red":{product:fake(910),variant:fake(911),routing:"nss",status:"factory_oos"},
  "yellow-tactical":{product:fake(920),variant:fake(921),routing:"dsers",status:"draft"},
  "joint-kit":{product:fake(930),variant:null,routing:"dsers",status:"unresolved"}
};
const routedDrop=code(read("first-drop.mjs").replace("./discover.js",code(read("discover.js"))).replace("/* DROP01_BINDING */ null",JSON.stringify(catalog)));
const {default:routed,retailBag:priceCheck}=await import(code(read("worker.js").replace("./first-drop.mjs",routedDrop).replace("./discover.js",code(read("discover.js")))
  .replace("/* DROP01_PREVIEW_SUPPLY */ null",JSON.stringify(stockData)).replace("/* DROP01_CART_VARIANTS */ null",JSON.stringify(supplyRefs))
  .replace("/* DROP01_EXTRA_MAPPINGS */ null",JSON.stringify(extraFixture))));
const root=stockData.path,quote=(...lines)=>priceCheck(lines,"USD");
const nativeUrl=items=>root+"/try/shopify?lang=en&currency=USD&items="+encodeURIComponent(items);
const sampleCartUrl=items=>root+"/try/sample-cart?lang=en&items="+encodeURIComponent(items);
test("Only the new review route can display prices or process its cart",async()=>{
  for(const path of ["/","/index.html","/?version=combined","/try/record?item=ref-01&option=default","/try/shopify?items=red.1&lang=en",root+"2",root+"/unknown"]){
    const r=await get(routed,path);assert.equal(r.status,404);assert.equal(r.headers.get("location"),null);
  }
  const p=await get(routed,root+"?lang=en");
  assert.equal(p.status,200);assert.ok(p.headers.get("content-security-policy").includes("connect-src 'none'"));
  assert.equal(p.headers.get("referrer-policy"),"no-referrer");
  const doc=await p.text();
  assert.equal(unpack(doc).setup.pricing.rows["figure-kit~red"].unit,678);
  assert.equal(unpack(doc).setup.pricing.rows["figure-kit~red"].variant,undefined);
  assert.ok(!doc.includes(fake(300))&&!doc.includes(fake(500)));
  assert.equal((await get(routed,root.toLowerCase()+"/?lang=es")).headers.get("location"),root+"?lang=es");
  for(const script of doc.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(script[1]);
});
test("Real handoff sums repeated colors and maps pack aliases without substituting any line",async()=>{
  const result=quote(["new-figure-kit~pick.red.red.white",1],["new-figure-kit~white",1],["new-multicolor~mono",2],["new-trail-bike",1]);
  assert.ok(result.items);assert.equal(result.matched,4);
  assert.ok(!JSON.stringify(result).includes(fake(500)));
  const r=await get(routed,nativeUrl(result.items));
  assert.equal(r.status,303);
  assert.equal(r.headers.get("location"),"https://nmx7ht-xp.myshopify.com/buy/"+[fake(500)+":2",fake(501)+":2",fake(510)+":2",fake(520)+":1"].join(",")+"?ucp/version=2026-08-25&context/address_country=US&context/language=en");
  const post=await routed.fetch(new Request(url+root+"/try/preview-order",{method:"POST",headers:{Origin:url,"Content-Type":"application/json"},body:JSON.stringify({...result,events:[],member:false,step:"quote"})}),{},{});
  assert.equal(post.status,404);
});
test("All five retail markets use local fixed prices and explicit Shopify country context", async()=>{
  const cases=[["USD","US",1987,599],["MXN","MX",36900,11900],["EUR","ES",1799,499],["CLP","CL",17242,6000],["PEN","PE",6367,2000]];
  for(const [currency,country,unit,shipping] of cases){
    const lines=[["new-figure-kit~red",1]];
    const bill=priceCheck(lines,currency);
    assert.equal(bill.subtotal,unit);
    assert.equal(bill.shipping,shipping);
    assert.equal(bill.total,unit+shipping);
    assert.equal(priceCheck([["new-figure-kit~pick.red.blue.white",1]],currency).subtotal,unit*3);
    const assembled=priceCheck([["new-assembled~blue",1]],currency);
    assert.equal(assembled.subtotal,unit);
    const duo=priceCheck([["new-figure-kit~red",1],["new-assembled~blue",1]],currency);
    assert.equal(duo.subtotal,unit*2);
    for(const lang of ["en","es"]){
      const path=root+"/try/shopify?lang="+lang+"&currency="+currency+"&items="+encodeURIComponent(duo.items);
      const r=await get(routed,path);
      assert.equal(r.status,303);
      const link=new URL(r.headers.get("Location"));
      assert.equal(link.origin,"https://nmx7ht-xp.myshopify.com");
      assert.equal(link.pathname,"/buy/"+fake(500)+":1,"+supplyRefs.blue+":1");
      assert.equal(link.searchParams.get("ucp/version"),"2026-08-25");
      assert.equal(link.searchParams.get("context/address_country"),country);
      assert.equal(link.searchParams.get("context/language"),lang);
      assert.equal(link.searchParams.size,3);
      assert.equal(r.headers.get("Referrer-Policy"),"no-referrer");
    }
  }
});
function assertCartConflict(res){
  assert.equal(res.status,409);
  assert.equal(res.headers.get("location"),null);
  assert.equal(res.headers.get("cache-control"),"no-store");
}
test("Quotes can separate held lines for review but checkout cannot silently omit them",async()=>{
  for(const key of ["new-clone-8~black","new-squad-base~red","new-bastion-knights","new-hoodie~black","new-assembled~green","new-figure-kit~pick.red.red.red.red.red.red","new-ref-01","new-ref-02~grey","new-ref-05","new-joint-kit"]){
    const q=quote([key,1],["new-trail-bike",1]);
    assert.equal(q.items,"new-trail-bike:1",key);
    assert.equal(q.blocked[0].key,key);
    assert.equal(q.total,4499);
    assertCartConflict(await get(routed,nativeUrl(key+":1")));
    assertCartConflict(await get(routed,nativeUrl(key+":1,new-trail-bike:1")));
    assertCartConflict(await get(routed,nativeUrl("new-trail-bike:1,"+key+":1")));
    assert.equal((await get(routed,sampleCartUrl(key+":1"))).status,404);
  }
  for(const color of ["gray","yellow","red","blue"]){
    const bag=quote(["new-clone-8~"+color,1]);
    assert.equal(bag.subtotal,3112);
    const res=await get(routed,nativeUrl(bag.items));
    assert.equal(new URL(res.headers.get("location")).pathname,"/buy/"+catalog["clone-8"].variants[color]+":1");
  }
  assertCartConflict(await get(routed,root+"/try/shopify?lang=es&currency=MXN&items=new-capsule-03~single:1"));
  for(const qs of ["lang=es&items=new-trail-bike:1","lang=en&currency=CAD&items=new-trail-bike:1","lang=en&lang=es&items=new-trail-bike:1","lang=es&currency=MXN&items=new-trail-bike:1&price=1"]){
    assert.equal((await get(routed,root+"/try/shopify?"+qs)).status,404);
  }
  const doc=await (await get(routed,root)).text();
  const {setup,items,events}=unpack(doc);
  assert.equal(setup.capsule,null);
  assert.deepEqual(events,[]);
  assert.equal(items.find(p=>p.id==="new-figure-kit").title.en,"Base 13");
  assert.deepEqual(setup.stock.choices.filter(c=>c.limit).map(c=>c.code),["red","blue","black","white","yellow"]);
  assert.equal(setup.stock.choices.at(-1).code,"green");
  assert.deepEqual(items.find(p=>p.id==="new-hoodie").choices.map(c=>[c.code,c.limit]),[["red",4],["black",0]]);
  assert.doesNotMatch(doc,/new-capsule-03|\/try\/sample-cart|delivery-test|Place test order|Shopify sample subtotal|<form\b/i);
  assert.match(doc,/Checkout with Shopify/);
  const rec=await get(routed,root+"/try/record?item=ref-01&option=default");
  assert.equal(rec.status,303);assert.ok(rec.headers.get("location").endsWith("/variants/"+session.records[0][1]));
  const recGojo=await get(routed,root+"/try/record?item=ref-02&option=grey");
  assert.equal(recGojo.status,303);assert.ok(recGojo.headers.get("location").endsWith("/variants/"+fake(901)));
  const recFactory=await get(routed,root+"/try/record?item=squad-base&option=red");
  assert.equal(recFactory.status,303);assert.ok(recFactory.headers.get("location").endsWith("/products/"+fake(910)+"/variants/"+fake(911)));
  assert.equal((await get(routed,root+"/try/record?item=ref-05&option=default")).status,404);
  assert.equal((await get(routed,root+"/try/record?item=joint-kit&option=default")).status,404);
  assert.equal((await get(routed,sampleCartUrl("new-joint-kit:1"))).status,404);
  for(const invalid of ["new-assembled~green:1","new-no-such-item:1","new-joint-kit:1","new-trail-bike:2,new-trail-bike:1","new-multicolor~notvalid:1"]){
    assertCartConflict(await get(routed,nativeUrl(invalid)));
  }
  for(const unsafe of [fake(230)+":1","new-trail-bike:0"]){
    assert.equal((await get(routed,nativeUrl(unsafe))).status,404);
  }
});

const dbgPass="M13-TEST-PASS-999";
const dbgHash=createHash("sha256").update(dbgPass).digest("hex");
const dbgOpsFixture={
  updatedAt:"2026-12-26T09:28:00-08:00",
  nssFreshness:"2026-12-26 12:00 PT · NSS Receiving All=0",
  rightsNotice:"Owner confirmed rights 2026-12-26 09:28 PT.",
  dsersPortal:"https://www.dsers.com/application/my_products",
  nssComponents:{"M13-688-51-RED":0,"M13-688-51-BLUE":0,"M13-688-51-GREEN":0,"M13-688-51-WHITE":0,"M13-688-51-BLACK":0,"M13-688-51-YELLOW":0,"M13-688-25-STAND":0,"M13-688-C4-GRAY":0,"M13-688-C2-BLACK":0,"M13-688-C1-WHITE":0,"M13-688-Y1-REDBLK":0},
  variants:{
    "squad-base~red":{bom:{"M13-688-51-RED":1},primary:{provider:"NSS",product:fake(101),variant:fake(1101),sku:"M13-688-51-RED",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(201),variant:fake(2101),sku:"red no stand",status:"Unlisted · qty=50",stock:50,dsersStatus:"Mapped",aliexpressUrl:"https://www.aliexpress.us/item/3256810267362882.html",supplierOption:"red no stand",usLanded:"$4.75+$1.99=$6.74",mxLanded:"$4.62+$2.99=$7.61",shippingStatus:"Tracked",shopifyParity:"$19.87+$5.99"},lastChecked:"2026-12-26",blockers:["NSS=0"]},
    "squad-base~blue":{bom:{"M13-688-51-BLUE":1},primary:{provider:"NSS",product:fake(101),variant:fake(1102),sku:"M13-688-51-BLUE",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(201),variant:fake(2102),sku:"blue no stand",status:"Unlisted · qty=50",stock:50,dsersStatus:"Mapped",aliexpressUrl:"https://www.aliexpress.us/item/3256810267362882.html",supplierOption:"blue no stand",usLanded:"$4.72+$1.99",mxLanded:"$4.64+$2.99",shippingStatus:"Tracked",shopifyParity:"$19.87"},lastChecked:"2026-12-26",blockers:[]},
    "squad-base~green":{bom:{"M13-688-51-GREEN":1},primary:{provider:"NSS",product:fake(101),variant:fake(1103),sku:"M13-688-51-GREEN",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(201),variant:fake(2103),sku:"green no stand",status:"OOS (0)",stock:0,dsersStatus:"Mapped",aliexpressUrl:"https://www.aliexpress.us/item/3256810267362882.html",supplierOption:"green no stand",usLanded:"OOS",mxLanded:"OOS",shippingStatus:"Unavailable",shopifyParity:"$19.87"},lastChecked:"2026-12-26",blockers:["NSS=0","DSers=0"]},
    "squad-base~white":{bom:{"M13-688-51-WHITE":1},primary:{provider:"NSS",product:fake(101),variant:fake(1104),sku:"M13-688-51-WHITE",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(201),variant:fake(2104),sku:"white no stand",status:"qty=1",stock:1,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"white",usLanded:"$6.67",mxLanded:"$7.59",shippingStatus:"Tracked",shopifyParity:"$19.87"},lastChecked:"2026-12-26",blockers:["max 1"]},
    "squad-base~black":{bom:{"M13-688-51-BLACK":1},primary:{provider:"NSS",product:fake(101),variant:fake(1105),sku:"M13-688-51-BLACK",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(201),variant:fake(2105),sku:"black",status:"qty=50",stock:50,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"black",usLanded:"$6.59",mxLanded:"$7.98",shippingStatus:"Tracked",shopifyParity:"$19.87"},lastChecked:"2026-12-26",blockers:[]},
    "squad-base~yellow":{bom:{"M13-688-51-YELLOW":1},primary:{provider:"NSS",product:fake(101),variant:fake(1106),sku:"M13-688-51-YELLOW",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(201),variant:fake(2106),sku:"yellow",status:"qty=50",stock:50,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"yellow",usLanded:"$6.58",mxLanded:"$7.87",shippingStatus:"Tracked",shopifyParity:"$19.87"},lastChecked:"2026-12-26",blockers:[]},
    "clone-8~gray":{bom:{"M13-688-C4-GRAY":1},primary:{provider:"NSS",product:fake(102),variant:fake(1201),sku:"M13-688-C4-GRAY",status:"Active · 0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(202),variant:fake(2201),sku:"Gray",status:"stocked",stock:99,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Gray",usLanded:"pending",mxLanded:"pending",shippingStatus:"Tracked",shopifyParity:"$31.12"},lastChecked:"2026-12-26",blockers:[]},
    "clone-8~yellow":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(202),variant:fake(2202),sku:"Yellow",status:"stocked",stock:99,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Yellow",usLanded:"pending",mxLanded:"pending",shippingStatus:"Tracked",shopifyParity:"$31.12"},lastChecked:"2026-12-26",blockers:[]},
    "clone-8~blue":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(202),variant:fake(2203),sku:"Blue",status:"stocked",stock:99,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Blue",usLanded:"pending",mxLanded:"pending",shippingStatus:"Tracked",shopifyParity:"$31.12"},lastChecked:"2026-12-26",blockers:[]},
    "clone-8~red":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(202),variant:fake(2204),sku:"Red",status:"stocked",stock:99,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Red",usLanded:"pending",mxLanded:"pending",shippingStatus:"Tracked",shopifyParity:"$31.12"},lastChecked:"2026-12-26",blockers:[]},
    "clone-8~black":{bom:{"M13-688-C2-BLACK":1},primary:{provider:"NSS",product:fake(102),variant:fake(1205),sku:"M13-688-C2-BLACK",status:"0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(202),variant:fake(2205),sku:"Black",status:"OOS",stock:0,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Black",usLanded:"OOS",mxLanded:"OOS",shippingStatus:"Unavailable",shopifyParity:"$31.12"},lastChecked:"2026-12-26",blockers:["OOS"]},
    "clone-8~white":{bom:{"M13-688-C1-WHITE":1},primary:{provider:"NSS",product:fake(102),variant:fake(1206),sku:"M13-688-C1-WHITE",status:"0 NSS"},fallback:{provider:"DSers",equivalentVerified:true,product:fake(202),variant:fake(2206),sku:"White",status:"OOS",stock:0,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"White",usLanded:"OOS",mxLanded:"OOS",shippingStatus:"Unavailable",shopifyParity:"$31.12"},lastChecked:"2026-12-26",blockers:["OOS"]},
    "pack-duo-base-13":{bom:{"M13-688-51-RED":1,"M13-688-51-BLUE":1,"M13-688-25-STAND":1},primary:{provider:"NSS",product:fake(103),variant:fake(1301),sku:"M13-BUNDLE-DUO",status:"0 NSS"},fallback:null,lastChecked:"2026-12-26",blockers:["NSS=0"]},
    "pack-trio-rgb":{bom:{"M13-688-51-RED":1,"M13-688-51-BLUE":1,"M13-688-51-GREEN":1,"M13-688-25-STAND":1},primary:{provider:"NSS",product:fake(104),variant:fake(1302),sku:"M13-BUNDLE-TRIO-RGB",status:"0 NSS"},fallback:null,lastChecked:"2026-12-26",blockers:["NSS=0"]},
    "filo-oscuro~redblk":{bom:{"M13-688-Y1-REDBLK":1},primary:{provider:"NSS",product:fake(105),variant:fake(1303),sku:"M13-688-Y1-REDBLK",status:"0 NSS"},fallback:null,lastChecked:"2026-12-26",blockers:["NSS=0"]},
    "trail-bike":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(203),variant:fake(2301),sku:"bike",status:"qty=1",stock:1,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"bike",usLanded:"$23.49",mxLanded:"$20.34",shippingStatus:"Tracked",shopifyParity:"$44.99"},lastChecked:"2026-12-26",blockers:[]},
    "hoodie~red":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(204),variant:fake(2401),sku:"red",status:"qty=10",stock:10,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"red",usLanded:"$9.60",mxLanded:"$7.00",shippingStatus:"Tracked",shopifyParity:"$14.99"},lastChecked:"2026-12-26",blockers:[]},
    "hoodie~black":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(204),variant:fake(2402),sku:"black",status:"OOS",stock:0,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"black",usLanded:"OOS",mxLanded:"OOS",shippingStatus:"Unavailable",shopifyParity:"$14.99"},lastChecked:"2026-12-26",blockers:["OOS"]},
    "capsule-03~single":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(205),variant:fake(2501),sku:"1Pcs",status:"qty=23",stock:23,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"1Pcs",usLanded:"$6.24",mxLanded:"$11.42",shippingStatus:"Tracked",shopifyParity:"$11.99"},lastChecked:"2026-12-26",rightsConfirmed:true,blockers:[]},
    "ref-02~grey":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:fake(206),variant:fake(2601),sku:"Gojo Grey Pants",status:"Owner-authorized",stock:null,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Gojo Grey Pants",usLanded:"pending",mxLanded:"pending",shippingStatus:"Verify",shopifyParity:"$30.74"},lastChecked:"2026-12-26",rightsConfirmed:true,blockers:[]},
    "ref-05":{bom:{},primary:null,fallback:{provider:"DSers",equivalentVerified:true,product:null,variant:fake(2701),sku:"Opt 1",status:"Owner-authorized",stock:null,dsersStatus:"Mapped",aliexpressUrl:"",supplierOption:"Opt 1",usLanded:"$8.48",mxLanded:"pending",shippingStatus:"US $1.99",shopifyParity:"$14.99"},lastChecked:"2026-12-26",rightsConfirmed:true,blockers:["Product ID pending"]}
  },
  debugOnlyCatalog:[
    {id:"figure-kit",title:"Base 13 DIY Kit (hidden)",product:fake(901),variant:fake(902),routing:"DSers",status:"Hidden DIY backup",aliexpressUrl:"https://www.aliexpress.us/item/1234567890123456.html"},
    {id:"joint-kit",title:"Jointed Kit (unresolved)",product:fake(903),variant:null,routing:"DSers",status:"Variant unresolved",aliexpressUrl:""}
  ]
};
const canonicalMod=await import(code(read("worker.js").replace(/const digestExpected="[a-f0-9]{64}";/,'const digestExpected="'+digest+'";').replace("./first-drop.mjs",routedDrop).replace("./discover.js",code(read("discover.js")))
  .replace("/* DROP01_PREVIEW_SUPPLY */ null",JSON.stringify(stockData)).replace("/* DROP01_CART_VARIANTS */ null",JSON.stringify(supplyRefs))
  .replace("/* DROP01_EXTRA_MAPPINGS */ null",JSON.stringify(extraFixture))
  .replace("/* DROP01_DEBUG_OPS */ null",JSON.stringify(dbgOpsFixture))
  .replace('/* DROP01_DEBUG_HASH */ ""',JSON.stringify(dbgHash))));
const canonicalWorker=canonicalMod.default;
test("Holiday links decorate only the standard preview, leaving the catalog, pricing and service renderer intact",async()=>{
  const path=root+"?lang=es&currency=MXN&qa=1";
  const control=unpack(await (await get(canonicalWorker,path)).text());
  for(const pin of ["christmas","reyes"]){
    const r=await get(canonicalWorker,path+"&holiday="+pin);
    assert.equal(r.status,200);
    const html=await r.text();
    assert.equal(html.split('id="fest-panel"').length,2);
    assert.ok(html.includes(`data-holiday="${pin}"`));
    assert.ok(html.includes(`q.set("holiday","${pin}");if(key!=="shop")`));
    assert.ok(html.includes("opening-stage")&&html.includes("leadCard.append(top,first)"));
    assert.deepEqual(unpack(html),control);
    for(const [,nonce,block] of html.matchAll(/<script nonce="([^"]+)">([^]*?)<\/script>/g)){
      assert.ok(r.headers.get("Content-Security-Policy").includes("'nonce-"+nonce+"'"));
      assert.doesNotThrow(()=>new Function(block));
    }
    for(const where of ["https://m13-storefront.internal/?lang=es&currency=MXN",url+path+"&design=A-cutout"]){
      const outside=await canonicalWorker.fetch(new Request(where+"&holiday="+pin),{},{});
      assert.equal(outside.status,200);
      assert.doesNotMatch(await outside.text(),/fest-panel|data-holiday|holidayClock/);
    }
  }
});
test("Preview-only optional answer has a scoped CSP, isolated QA, unchanged shopping and a private summary",async()=>{
  const {disposableDB}=await import("./preview-sqlite.mjs");
  const db=disposableDB(),env={OPENING_DB:db},base=url+root;
  const browser={"User-Agent":"Mozilla/5.0"};
  const req=(path,headers={},options={})=>canonicalWorker.fetch(new Request(base+path,{headers:{...browser,...headers},...options}),env,{});
  try{
    const reason="/try/purchase-reason",defaultData=unpack(await (await req("?qa=1")).text()).setup.catalog;
    for(const [path,mode,custom={}] of [["",1],["?lang=en&currency=USD",1],["?qa=1&surveyQA=1",2],
        ["?qa=1&surveyQA=0",0],["?qa=1",0],["?surveyQA=1",0],["?qa=1&introQA=1",0],
        ["",0,{DNT:"1"}],["",0,{"Sec-GPC":"1"}],["",0,{"User-Agent":"crawler"}],["",0,sessionCookie]]){
      const r=await req(path,custom),body=await r.text();
      assert.equal(r.headers.get("Content-Security-Policy").includes(base+reason),mode===1,path+" "+Object.keys(custom).join(","));
      assert.equal(body.includes(base+reason)||body.includes(root+reason),mode===1);
      assert.equal(body.includes("watchReturn"),mode!==0);
      assert.equal(body.split("ext?.armReturnQuestion?.()").length,mode?2:1);
      assert.equal(body.includes('q.set("surveyQA","1");'),mode===2);
      if(!custom.Cookie)assert.deepEqual(unpack(body).setup.catalog,defaultData);
      for(const script of body.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(script[1]);
    }
    for(const suffix of ["?lang=es&currency=MXN","?qa=1&surveyQA=1"]){
      const r=await storefront("/"+suffix,{...browser,...edition},{},env);
      assert.doesNotMatch(await r.text(),/purchase-reason|watchReturn|armReturnQuestion|m13-question/);
      assert.doesNotMatch(r.headers.get("Content-Security-Policy"),/purchase-reason/);
    }
    const h={Origin:url,"Content-Type":"text/plain","Content-Length":"1","Sec-Fetch-Site":"same-origin",
      "Sec-Fetch-Mode":"same-origin","Sec-Fetch-Dest":"empty","X-M13-Choice":"reason-v1"};
    const send={method:"POST",body:"2"};
    assert.equal((await req(reason)).status,404);
    assert.equal((await req(reason+"?qa=1",h,send)).status,404);
    assert.equal((await req(reason,{...h,Cookie:"x=1"},send)).status,403);
    assert.equal((await req(reason,h,send)).status,204);
    assert.equal(db.prepare("SELECT SUM(s) s FROM preview_purchase_reasons").first().s,1);
    assert.equal((await storefront(reason,{...h,...edition},send,env)).status,405);
    assert.equal(db.prepare("SELECT SUM(n) n FROM preview_purchase_reasons").first().n,1);
    assert.equal((await req("/try/opening-report")).status,404);
    const token=await req("/try/debug-auth",{"Content-Type":"application/json",Origin:url},{method:"POST",body:JSON.stringify({passcode:dbgPass})});
    const Cookie=token.headers.get("Set-Cookie").split(";")[0];
    const html=await (await req("/try/opening-report",{Cookie})).text();
    assert.ok(html.includes("少于 10 份回答")&&html.includes("暂未购买的原因"));
    assert.ok(!(await (await req("",{Cookie})).text()).includes("watchReturn"));
    assert.ok((await (await req("?qa=1&surveyQA=1",{Cookie})).text()).includes("watchReturn"));
  }finally{db.close()}
});
test("owner-only opening dashboard and deliberately enrolled QA use independent routes",async()=>{
  const {disposableDB}=await import("./preview-sqlite.mjs");
  const db=disposableDB(),env={OPENING_DB:db},base=url+root;
  const browser={"User-Agent":"Mozilla/5.0"};
  const req=(path,headers={},options={})=>canonicalWorker.fetch(Object.assign(new Request(base+path,{headers:{...browser,...headers},...options}),{cf:{country:"MX"}}),env,{});
  const lab=await req("?qa=1&introQA=1&lang=es");
  assert.equal(lab.status,200);
  assert.ok(lab.headers.get("Content-Security-Policy").includes(base+"/try/opening-counts"));
  const html=await lab.text();
  assert.ok(html.includes("Privacidad de la tienda"));
  assert.ok(html.includes('page-counts-v1')&&!/button-bins-v2|function buttonRanges|device groups four taps/.test(html)&&html.includes('introQA","1"'));
  assert.doesNotMatch(html,/opt-in-v3|m13-intro-v3-/);
  assert.ok(html.includes('api.shopSignal("configured"')&&html.includes('api.shopSignal?.("handoff"'));
  assert.ok(html.includes('api.openingStats?.(type==="open"?"detail":"added")'));
  for(const signal of ['"open"', '"select"', '"checkout"', '"bag"', '"delete"', '"save"', '"raise"', '"lower"']){
    assert.ok(html.split("ext?.shopSignal?.(").slice(1).some(rest=>rest.slice(0,99).includes(signal)),signal);
  }
  // The individual photo-bag handoff shares the existing event gate.
  assert.equal((html.match(/ext\?\.shopSignal\?\.\(/g)||[]).length,12);
  assert.ok(html.includes("if(e.isTrusted)try{ext?.shopSignal?.(type,key)}"));
  for(const block of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(block[1]);
  for(const path of ["","?qa=1","?introQA=1"]){
    const normal=await req(path);
    assert.ok(!normal.headers.get("Content-Security-Policy").includes("/try/opening-counts"));
    assert.ok(!(await normal.text()).includes("intro-choice"));
  }
  const path="/try/opening-report";
  assert.equal((await req(path)).status,404);
  const token=await req("/try/debug-auth",{"Content-Type":"application/json",Origin:url},{method:"POST",body:JSON.stringify({passcode:dbgPass})});
  const Cookie=token.headers.get("Set-Cookie").split(";")[0];
  assert.equal((await req(path+"?day=1",{Cookie})).status,404);
  assert.equal((await req(path,{Cookie},{method:"POST"})).status,404);
  const result=await req(path,{Cookie});
  assert.equal(result.status,200);
  assert.ok(result.headers.get("Cache-Control").includes("no-store"));
  const reportHtml=await result.text();
  assert.ok(reportHtml.includes('id="report-data"')&&reportHtml.includes("Path to checkout")&&reportHtml.includes("购买路径"));
  const owner=await req("/try/debug-data",{Cookie});
  assert.equal((await owner.json()).openingReport,true);
  assert.ok(reportHtml.includes('href:"opening-check"'));
  const probe="/try/opening-check",post={method:"POST"};
  const h={Cookie,Origin:url,"Sec-Fetch-Site":"same-origin","Sec-Fetch-Mode":"same-origin",
    "Sec-Fetch-Dest":"empty","X-M13-Counter-Check":"run-v2","Content-Length":"0"};
  const untouched=()=>["seen","daily","products","funnel"].map(k=>db.prepare("SELECT COUNT(*) n FROM opening_"+k).first().n);
  assert.equal((await req(probe)).status,404);
  assert.equal((await req(probe,{...h,Cookie:"invalid"},post)).status,404);
  assert.equal((await req(probe+"?run=counter",h,post)).status,404);
  assert.equal((await req(probe,h,{method:"PUT"})).status,404);
  const page=await req(probe,{Cookie});
  assert.equal(page.status,200);
  assert.match(page.headers.get("Cache-Control"),/no-store/);
  assert.match(page.headers.get("Content-Security-Policy"),/frame-ancestors 'none'/);
  const probeHtml=await page.text();
  assert.match(probeHtml,/运行一次隔离自检/);
  assert.doesNotMatch(probeHtml,/<form|<input|document\.cookie|sessionStorage|localStorage/);
  assert.match(page.headers.get("Content-Security-Policy"),/form-action 'none'/);
  const script=probeHtml.match(/<script nonce="([0-9a-f]+)">([^]*?)<\/script>/);
  assert.ok(script&&page.headers.get("Content-Security-Policy").includes("'nonce-"+script[1]+"'"));
  new Function(script[2]);
  for(const updates of [{Origin:"https://other.invalid"},{"Content-Length":"99"},{"Content-Type":"text/plain"},
    {"X-M13-Counter-Check":"other"},{"Sec-Fetch-Dest":"iframe"},{"Sec-Fetch-Mode":"cors"},{"Sec-Fetch-Site":"same-site"},{"Content-Encoding":"gzip"}])
    assert.equal((await req(probe,{...h,...updates},post)).status,403);
  assert.equal((await req(probe,h,{...post,body:"run=changed"})).status,403);
  assert.deepEqual(untouched(),[0,0,0,0]);
  assert.equal((await req(probe,h,{...post,body:new Uint8Array([1])})).status,403);
  assert.deepEqual(untouched(),[0,0,0,0]);
  assert.equal((await req(probe,h,{...post,body:new Uint8Array(0)})).status,204);
  assert.deepEqual(untouched(),[0,0,0,0]);
  const completed=await req(probe,h,post);
  assert.equal(completed.status,204);
  assert.equal(await completed.text(),"");
  assert.deepEqual(untouched(),[0,0,0,0]);
  db.close();
});
test("Only the preview shopper shell negotiates automatic gzip for browsers that explicitly accept it",async()=>{
  const path=url+root+"?lang=es&currency=MXN&qa=1";
  const send=async(header,cf,method="GET",where=path)=>{
    const req=new Request(where,{method,headers:header?{"Accept-Encoding":header}:{}});
    if(cf!==undefined)Object.defineProperty(req,"cf",{value:{clientAcceptEncoding:cf}});
    return canonicalWorker.fetch(req,{},{});
  };
  for(const field of ["gzip","GZip, deflate, br, zstd","br, gzip;q=0.6","gzip ; q=1.000"]){
    const r=await send(field);
    assert.equal(r.headers.get("Content-Encoding"),"gzip");
    assert.equal(r.headers.get("Vary"),"Cookie, Accept-Encoding");
    assert.match(r.headers.get("Cache-Control"),/private, no-store, no-transform/);
    const body=await r.text();
    assert.equal(unpack(body).currency,"MXN");
    assert.equal(unpack(body).setup.owner,false);
    assert.ok(r.headers.get("Content-Security-Policy").includes("'nonce-"+body.match(/<script nonce="([^"]+)"/)[1]+"'"));
  }
  for(const field of ["","br","identity","*","gzip;q=0","xgzip","gzip;q=0.000","gzip;q=2","gzip;q=0,gzip","gzip,"+"a".repeat(513)]){
    const r=await send(field);
    assert.equal(r.headers.get("Content-Encoding"),null,field);
    assert.equal(r.headers.get("Vary"),"Cookie, Accept-Encoding");
  }
  assert.equal((await send("br,gzip","identity")).headers.get("Content-Encoding"),null);
  assert.equal((await send("br,gzip","")).headers.get("Content-Encoding"),null);
  assert.equal((await send("br","gzip")).headers.get("Content-Encoding"),"gzip");
  for(const r of [await send("gzip",undefined,"HEAD"),await send("gzip",undefined,"GET","https://m13-storefront.internal/"),
    await get(primary,"/",{"Accept-Encoding":"gzip"}),await get(canonicalWorker,root+"/try/debug-data",{"Accept-Encoding":"gzip"})]){
    assert.equal(r.headers.get("Content-Encoding"),null);
  }
});

test("Only prepared preview services get explicit capability flags. QA and live stay closed",async()=>{
  const env={DB:{},SHOP_SERVICE_KEY:randomBytes(32).toString("base64url"),
    SHOPIFY_CUSTOMER_CLIENT_ID:"fake-registered-value",SHOP_SUPPORT_RECIPIENT:"mision13store@outlook.com",
    SHOP_SUPPORT_FROM:"info@mision13.com",SHOP_SUPPORT_MAIL:{send:assert.fail}};
  for(const [address,ready] of [[url+root,true],[url+root+"?qa=1",false],["https://m13-storefront.internal/",false]]){
    const r=await canonicalWorker.fetch(new Request(address),env,{});
    assert.equal(r.status,200);
    const html=await r.text();
    assert.deepEqual(unpack(html).setup.services,ready?{orders:true,contact:true}:undefined);
    assert.ok(!html.includes(env.SHOP_SERVICE_KEY)&&!html.includes(env.SHOPIFY_CUSTOMER_CLIENT_ID));
    if(address.startsWith("https://m13-storefront.internal"))assert.doesNotMatch(html,/shop\/support|customerTools|service-form|recent-orders/);
  }
  const endpoint="/api/preview-member/shop/orders/recent";
  const req=origin=>new Request(origin+endpoint,{method:"POST",headers:{Origin:url,"Content-Type":"application/json","X-M13-Service":"1"},body:"{}"});
  assert.equal((await canonicalWorker.fetch(req(url),env,{})).status,401);
  assert.equal((await canonicalWorker.fetch(req(url),{},{})).status,404);
  assert.equal((await canonicalWorker.fetch(req("https://m13-storefront.internal"),env,{})).status,405);
});

test("Clip permissions, picker and uploads require a configured non-QA preview",async()=>{
  const env={DB:{},SHOP_SERVICE_KEY:randomBytes(32).toString("base64url"),
    SHOPIFY_CUSTOMER_CLIENT_ID:"local-registered-value",SHOP_CLIP_TERMS:"clips-20261228-1",
    SHOP_CLIP_STORAGE_POLICY:"private-28d",SHOP_CLIP_SAFETY:{inspect:assert.fail},
    SHOP_CLIP_BUCKET:{put:assert.fail,delete:assert.fail}};
  for(const [address,visible] of [[url+root+"?page=fan-clips",true],[url+root+"?qa=1&page=fan-clips",false],
    ["https://m13-storefront.internal/",false]]){
    const html=await (await canonicalWorker.fetch(new Request(address),env,{})).text();
    assert.equal(!!unpack(html).setup.services?.clips,visible);
    assert.equal(html.includes('id="clip-form"'),visible);
    assert.equal(html.includes('<input type="file" accept=".mp4,video/mp4"'),visible);
    if(address.startsWith(url)){
      assert.doesNotMatch(html,/data-local-form|data-local-submit|local-review|m13-qa-reviews-|mountCommunityPreview|mountVisualLab|PACK DEALS · PROPOSAL/);
      if(!visible)assert.doesNotMatch(html,/<input type="file"[^>]*accept="(?:video|image)/);
    }
    assert.equal(html.includes("/clips/upload"),visible);
    assert.doesNotMatch(html,/shop_creator_access|SHOP_CLIP_|shop_clip_passes|SHOP_SERVICE_KEY/);
    for(const [,source] of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(source));
  }
});

test("Six genuine fronts are preview-only. Redemption controls need configuration and a non-QA visit",async()=>{
  const env={DB:{},SHOP_SERVICE_KEY:randomBytes(32).toString("base64url"),
    SHOPIFY_CUSTOMER_CLIENT_ID:"local-registered-value",SHOP_REWARD_TERMS:"figures-20261228-1",
    SHOP_CARD_POLICY:"six-units-delivery-included",SHOP_CREDIT_POLICY:"individual-confirmed-terms"};
  for(const lang of ["en","es"]){
    const path=url+root+"?lang="+lang+"&page=free-figures";
    for(const [address,config,controls] of [[path,env,true],[path+"&qa=1",env,false],[path,{},false],
      ["https://m13-storefront.internal/?lang="+lang,env,false]]){
      const html=await (await canonicalWorker.fetch(new Request(address),config,{})).text();
      const front=address.startsWith(url);
      assert.equal(new Set([...html.matchAll(/\/assets\/collection-0[1-6]\.webp/g)].map(a=>a[0])).size,front?6:0);
      const features=unpack(html).setup.services||{};
      for(const key of ["cards","credit"])assert.equal(!!features[key],controls);
      for(const marker of ["<div hidden data-reward-zone>","rewards/reserve","rewards/status"])assert.equal(html.includes(marker),controls);
      if(controls){
        assert.ok(html.includes(lang==="en"?"Reserve with six cards":"Reservar con seis tarjetas"));
        assert.ok(html.includes(lang==="en"?"Reserve with a gift code":"Reservar con un código de regalo"));
        assert.match(html,/aria-labelledby="gift-/);
      }
      if(front&&!controls)assert.ok(html.includes(lang==="en"?"Redemption is closed":"Los canjes están cerrados"));
      assert.doesNotMatch(html,/shop_reward_(?:sources|slots|adults)|SHOP_REWARD_TERMS|SHOP_SERVICE_KEY|\/qr\/[1-6]\b/);
      assert.ok(!html.includes(env.SHOP_SERVICE_KEY));
      for(const [,source] of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(source));
    }
  }
});

test("Private hearts are reachable on preview. Group counts require policy and stay out of QA and public traffic",async()=>{
  const env={DB:{},SHOP_SERVICE_KEY:randomBytes(32).toString("base64url"),SHOPIFY_CUSTOMER_CLIENT_ID:"local-registered-value",
    SHOP_PICK_POLICY:"picks-20261228-1"};
  for(const [where,options,on] of [[url+root,env,true],[url+root+"?qa=1",env,false],[url+root,{},false],
    ["https://m13-storefront.internal/",env,false]]){
    const html=await (await canonicalWorker.fetch(new Request(where),options,{})).text();
    const inReview=where.startsWith(url);
    for(const name of ["data-local-total","function localSavedCount","function alignCatalog","pendingCatalog=requestAnimationFrame"])
      assert.equal(html.includes(name),inReview,name);
    for(const name of ["picks/counts","picks/mine","picks/forget","picks/add","Count my pick","Sumar mi voto"])
      assert.equal(html.includes(name),on,name);
    assert.equal(!!unpack(html).setup.services?.picks,on);
    assert.doesNotMatch(html,/preview_member_picks|preview_pick_access|SHOP_PICK_POLICY/);
    for(const [,source] of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(source));
  }
});

test("Each English and Spanish review page returns the same real catalog, account and checkout contracts",async()=>{
  for(const [lang,currency] of [["en","USD"],["es","MXN"]]){
    const entry=root+"?lang="+lang+"&currency="+currency;
    const original=unpack(await (await get(canonicalWorker,entry)).text());
    for(const page of ["shop","videos","game","free-figures","fan-clips","faq","feedback","account"]){
      const response=await get(canonicalWorker,entry+"&page="+page);
      assert.equal(response.status,200);
      const html=await response.text(), pageData=unpack(html);
      assert.deepEqual(pageData,original);
      const policy=response.headers.get("content-security-policy");
      assert.match(policy,/form-action 'none'/);
      assert.match(policy,/script-src 'nonce-/);
      assert.match(html,/data-page-link/);
      assert.match(html,/m13-arena-layer/);
      assert.doesNotMatch(html,/M13-BUNDLE-DUEL|data-m13-demo-store|initDemoStore|<form\b(?! id="support-form" method="post"| role="search" data-legends-submit class="ls-input" autocomplete="off")/i);
      assert.match(html,/<form id="support-form" method="post"/);
    assert.match(html,/Write a message/);assert.match(html,/Escribir un mensaje/);
    assert.match(html,/data-contact-email/);assert.match(html,/data-contact-copy/);
    assert.match(html,/post\(path,data,c\.signal,"omit"\)/);
      assert.doesNotMatch(html,/SHOP_SERVICE_KEY|SHOP_SUPPORT_FROM|SHOPIFY_CUSTOMER_CLIENT_ID|shop_order_flows/);
      assert.doesNotMatch(JSON.stringify(pageData),/aliexpress|admin\.shopify|dsersPortal|nssComponents|supplierOption/i);
      const scripts=[...html.matchAll(/<script nonce="([^"]+)">([^]*?)<\/script>/g)];
      assert.ok(scripts.length);
      for(const [,nonce,source] of scripts){
        assert.ok(policy.includes("'nonce-"+nonce+"'"));
        assert.doesNotThrow(()=>new Function(source));
      }
    }
  }
});

test("Saved items preserve exact variants, pack order and repeated colors without trusting stored display data",()=>{
  const product=(id,...codes)=>({id,choices:codes.map(code=>({code,limit:code==="green"?0:2}))});
  const base=product("new-squad-base","red","white","green"),kit=product("new-figure-kit","red","blue","white","gray","duo");
  const presets=product("new-multicolor","9","3","mix"),plain=product("new-hood");
  const byId=new Map([base,kit,presets,plain].map(p=>[p.id,p]));
  const read=value=>savedChoice(value,byId,id=>id==="new-assembled"?base.id:id,
    (p,code)=>p===kit?trioPicks(code,kit.choices,[2,3,6]):null);
  const selections=["new-squad-base~white","new-squad-base~green","new-figure-kit~pick.gray.blue.white",
    "new-figure-kit~pick.red.red","new-figure-kit~pick.duo.white.blue.blue.red.red","new-multicolor~9","new-multicolor~mix","new-hood"];
  const rows=selections.map(read);
  assert.deepEqual(rows.map(row=>row.id),selections);
  assert.ok(rows.every(row=>!row.choose&&row.p));
  assert.equal(rows[2].code,"pick.gray.blue.white");
  assert.equal(rows[1].p.choices.find(c=>c.code===rows[1].code).limit,0);
  assert.deepEqual(read("new-assembled"),{id:base.id,p:base,code:"",choose:true});
  assert.equal(read("new-squad-base~missing").choose,true);
  assert.equal(read("new-figure-kit~pick.red").choose,true);
  for(const invalid of ["new-unknown","new-hood~red","new-hood~",null,23,{},["new-hood"],
     'new-hood"><img>',"new-squad-base~white~green","new-squad-base~white:2","new-squad-base~"+"a".repeat(120)])assert.equal(read(invalid),null);
  byId.delete(kit.id);byId.delete(presets.id);
  for(const raw of selections.slice(2,7))assert.deepEqual(read(raw),{id:raw,missing:raw.split("~")[0]});
  for(const raw of ["new-multicolor~500","new-figure-kit~pick.red.unlisted","new-figure-kit~pick.rig.red"])assert.equal(read(raw),null);
});
test("The enhanced Saved view is confined to preview and provides no implicit buy option for legacy saves",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1&collection=saved")).text();
  const prod=await (await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{})).text();
  for(const piece of ["m13-drop-saved-options-v2","function renderSaved(","data-saved-choice","data-select-format",
    "if(!row?.p||!saved.has(row.id))return","const buyable=!choose&&lineLimit(p,code)>0",
    "function revealActiveFilter()","if(a.openChoice)","Changed in this tab only"]){
    assert.ok(doc.includes(piece),piece);assert.ok(!prod.includes(piece),piece);
  }
  assert.ok(doc.includes('localStorage.getItem(wishKey)??localStorage.getItem("m13-drop-saved-v1")'));
  assert.ok(!doc.includes('localStorage.setItem("m13-drop-saved-v1"'));
});
test("Sold-out color links keep the requested color and offer only actual alternatives",()=>{
  const label=en=>({en,es:en+" ES"});
  const color=(code,stock)=>({code,limit:stock,label:label(code),photo:code+".jpg"});
  const base={id:"new-squad-base",title:label("Base 13"),choices:[color("red",1),color("blue",0),color("green",0)]};
  const kit={id:"new-figure-kit",title:label("Base 13"),choices:[color("red",4),color("gray",3)]};
  const open=(code,extra={})=>optionRecovery({p:base,code,related:kit,lang:"en",market:"USD",format:"Assembled",
    limit:(p,k)=>p.choices.find(x=>x.code===k).limit,photo:file=>'<img src="'+file+'">',tr:en=>en,...extra});
  for(const code of ["","red",undefined])assert.equal(open(code),null);
  const blocked=open("green");
  assert.equal(blocked.route,"new-squad-base/green");
  assert.match(blocked.html,/green\.jpg/);
  assert.match(blocked.html,/Assembled · green/);
  assert.match(blocked.html,/This option is currently unavailable/);
  assert.match(blocked.html,/data-size="red"/);
  assert.doesNotMatch(blocked.html,/data-size="(blue|green)"|data-add|data-checkout|aria-pressed="true"/);
  const noFormat=open("gray");
  assert.equal(noFormat.route,"new-squad-base/gray");
  assert.match(noFormat.html,/View kit · gray/);
  assert.match(noFormat.html,/gray isn’t available in this format/);
  assert.match(noFormat.html,/data-available-for="new-figure-kit" data-size="gray"/);
  const choose=open("choose",{formats:[[base,"Assembled"],[kit,"Kit + stand"]]});
  assert.match(choose.html,/data-select-format="new-figure-kit" aria-pressed="false"/);
  assert.match(choose.html,/data-select-format="new-squad-base" aria-pressed="true"/);
  assert.doesNotMatch(choose.html,/data-add|data-checkout|data-size="(green|blue)"/);
  assert.doesNotMatch(blocked.html,/data-select-format/);
  const stale=open('"unknown"><x-test>');
  assert.equal(stale.route,"new-squad-base/choose");
  assert.doesNotMatch(stale.html,/x-test|unknown|data-add/);
  const mx=open("blue",{lang:"es",market:"MXN",p:{...base,blockedMarkets:["MXN"]},tr:(en,es)=>es,limit:()=>0});
  assert.match(mx.html,/no está disponible para este destino/);
  assert.doesNotMatch(mx.html,/data-size|data-add|data-checkout/);
});
test("Only enriched preview guards retired links, format changes and alternative selection",async()=>{
  const html=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  for(const anchor of ["function recoverOption(","if(recoverOption(p,size))return","recoverOption(target,code)","if(a.availableFor&&a.size","if(!item||!choice(item,a.size)||!lineLimit(item,a.size))return","sizes.set(item.id,a.size);list();detail(item)"]){
    assert.ok(html.includes(anchor),anchor);
  }
  const prod=await (await get(canonicalWorker,"https://m13-storefront.internal/?lang=en&currency=USD")).text();
  assert.doesNotMatch(prod,/function recoverOption\(|choice-summary|choose-panel|data-available-for/);
});
test("Kit colors have one shared allocation across singles, repetitions and different custom packs",()=>{
  const red={code:"red",limit:4},blue={code:"blue",limit:3},black={code:"black",limit:0};
  const choices={single:[red],pair:[red,red],trio:[red,red,red],mixed:[red,blue],three:[blue,blue,blue],blocked:[black]};
  const read=id=>({units:choices[id],cap:id==="blocked"?0:id==="assembled"||id==="preset"?1:4});
  const cart=new Map([["trio",1],["pair",1],["mixed",1],["blocked",1],["assembled",1]]);
  const plan=previewBagLimits(cart,read);
  assert.deepEqual([...plan.held],["pair","blocked"]);
  assert.deepEqual([...plan.limited],["pair"]);
  assert.equal(plan.check("trio").max,1);
  assert.equal(plan.check("single").max,0);
  assert.equal(plan.check("three").max,0);
  assert.ok(plan.check("assembled").full&&!plan.check("preset").full);
  assert.equal(plan.left(blue),2);
  assert.equal(plan.conflict(choices.three),2);
  assert.equal(plan.canPick(choices.pair,1,blue),true);
  assert.equal(plan.canPick(choices.pair,1,red),false);
  assert.equal(plan.canPick(choices.pair,0,black),false);
  cart.delete("trio");
  const after=previewBagLimits(cart,read,plan.limited);
  assert.equal(after.check("single").max,3);
  assert.equal(after.check("mixed").max,3);
  assert.ok(after.held.has("pair"),"A stale quantity cannot become chargeable when another line is removed");
  cart.delete("pair");
  assert.equal(previewBagLimits(cart,read,after.limited).check("pair").max,1);
  const stale=previewBagLimits(new Map([["preset",2]]),read);
  assert.ok(stale.limited.has("preset"));
  assert.equal(previewBagLimits(new Map(),()=>({units:[{code:"red",limit:9},{code:"red",limit:9}],cap:9})).check("duo").max,9);
  const hundred=new Map(Array.from({length:100},(_,i)=>["x"+i,1]));
  const crowded=previewBagLimits(hundred,read);
  assert.ok(crowded.check("pair").full&&!crowded.check("x3").full);
});

test("Mixed-quantity decisions agree with the checkout resolver across all five markets",()=>{
  const ops=structuredClone(dbgOpsFixture);
  for(const color of ["red","white","blue"]){
    const row=stockData.rows["figure-kit~"+color];
    ops.variants["figure-kit~"+color]={fallback:{equivalentVerified:true,variant:row.variant,stock:row.stock,provider:"DSers"}};
  }
  const skus=["red","white","pick.red.red","pick.white.red","pick.red.blue.red","pick.blue.white.white","pick.red.red.blue.blue.white.white"].map(x=>"new-figure-kit~"+x);
  const read=id=>{
    const units=id.split("~")[1].replace(/^pick\./,"").split(".").map(code=>({code,limit:4}));
    return {cap:4,units};
  };
  for(const currency of ["USD","MXN","CLP","EUR","PEN"]){
    for(const first of skus)for(const second of skus){
      if(first===second)continue;
      for(const q of [1,2,4]){
        const rows=[[first,q],[second,1]];
        const plan=previewBagLimits(new Map(rows),read);
        const resolved=canonicalMod.resolveCanonicalBag(rows,currency,ops);
        assert.deepEqual([...plan.held],resolved.blocked.map(r=>r.key));
        assert.deepEqual(rows.filter(([key])=>!plan.held.has(key)),resolved.lines);
      }
    }
  }
});

test("Preview guards full adds, preserves held lines and presents accessible choices without altering public cart logic",async()=>{
  const html=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1")).text();
  for(const marker of ["function planBag(","function previewBagLimits(","if(plan.held.has(id))","if(a.add&&(step.full||q>limit))","data-bag-limit","data-fix-mix","limited:[...pausedLines]","Límite alcanzado","Cantidad en espera","inventory.canPick(custom,slot,v)"]){
    assert.ok(html.includes(marker),marker);
  }
  const live=await (await get(canonicalWorker,"https://m13-storefront.internal/?lang=es&currency=MXN")).text();
  assert.doesNotMatch(live,/previewBagLimits|data-bag-limit|data-fix-mix|pausedLines/);
});


test("Help has a localized account link and one public mailbox with no order or session data",async()=>{
  for(const lang of ["en","es"]){
    const html=await (await get(canonicalWorker,root+"?lang="+lang+"&qa=1&page=feedback")).text();
    const source=html.match(/function storeHelp\([^]*?\r?\n\}/)?.[0];
    assert.ok(source);
    assert.doesNotMatch(source,/<(?:form|input|textarea|iframe)\b|fetch\(|sendBeacon|postMessage|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|\.value\b/i);
    const setup=unpack(html).setup;
    assert.equal(setup.accountBase,"https://nmx7ht-xp.myshopify.com");
    const tr=(en,es)=>lang==="es"?es:en;
    const handlers={};
    const element=()=>({addEventListener(){},setAttribute(){},cloneNode:element});
    const document={createElement:element,body:{append(){}},addEventListener:(name,fn)=>{handlers[name]=fn}};
    const window={addEventListener(){}},navigator={};
    const build=new Function("document","window","navigator","return ("+source+")")(document,window,navigator);
    const card=build({lang:()=>lang,setup,tr}).actions();
    const links=Array.from(card.matchAll(/href="([^"]+)"/g),m=>m[1]);
    assert.deepEqual(links,[setup.accountBase+"/"+lang+"/account",
      "mailto:mision13store@outlook.com?subject="+encodeURIComponent(tr("[MISIÓN13] Store help","[MISIÓN13] Ayuda con la tienda"))]);
    assert.match(card,/target="_blank" rel="noopener noreferrer"/);
    assert.ok(card.includes(tr("Track my order","Rastrear mi pedido")));
    assert.ok(card.includes(tr("Email us","Escríbenos por correo")));
    assert.match(card,/role="status" aria-live="polite"/);
    assert.doesNotMatch(html.slice(html.indexOf("function shopPages("),html.indexOf("function motion(")),/<details class="help-practice"|data-local-form|data-local-submit>Test message/);
    const status={},address={},result={querySelector:q=>q===".help-result"?status:address};
    const event={target:{closest:()=>({closest:()=>result})}};
    let copy,selected;
    navigator.clipboard={writeText:async v=>{copy=v}};
    await handlers.click(event);
    assert.equal(copy,"mision13store@outlook.com");
    assert.equal(status.textContent,tr("Email address copied.","Dirección de correo copiada."));
    navigator.clipboard={writeText:async()=>{throw new Error("clipboard unavailable")}};
    window.getSelection=()=>({selectAllChildren:v=>{selected=v}});
    await handlers.click(event);
    assert.equal(selected,address);
    assert.match(status.textContent,/manually|manualmente/);
  }
});

test("The preview Game reward is a bilingual plan with no claim, tracking or remote assets",async()=>{
  const page=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1&page=game")).text();
  const teaser=page.match(/<aside class="game-reward"[^>]*>[^]*?<\/aside>/g)??[];
  assert.equal(teaser.length,1,"One planned reward teaser in the Game template");
  const card=teaser[0];
  assert.match(card,/Planned · Not redeemable/);
  assert.match(card,/En proyecto · Aún no se puede canjear/);
  assert.match(card,/Complete the game\. Unlock a mystery real-world reward\./);
  assert.match(card,/Completa el juego\. Desbloquea una recompensa misteriosa en el mundo real\./);
  assert.doesNotMatch(card,/<(?:a|button|form|input|iframe|script|img|image|use)\b|\b(?:src|href|on\w+|data-\S+)=|(?:fetch|sendBeacon|postMessage|url)\(|XMLHttpRequest|Storage|https?:/i);
  assert.doesNotMatch(read("preview-style.mjs").split("\n").filter(s=>s.includes(".game-reward")).join(""),/url\s*\(/i);
});

test("Legacy storefront responses keep their original Help and do not opt into routed pages",async()=>{
  // The photo shelf repurposes the header icon for character search. Compare
  // the unmodified Help component in the conventional layout.
  const preview=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1&design=A")).text();
  const component=preview.match(/function storeHelp\([^]*?\r?\n\}/)?.[0];
  assert.ok(component);
  for(const page of ["shop","videos","game","free-figures","fan-clips","faq","feedback","account"]){
    const r=await canonicalWorker.fetch(new Request("https://m13-storefront.internal/?page="+page),{},{});
    assert.equal(r.status,200);
    const html=await r.text();
    assert.equal(unpack(html).setup.publicStore,true);
    assert.ok(html.includes(component),"Public Help uses the tested recipient and account actions");
    assert.equal(html.match(/function storeHelp\(/g)?.length,1);
    assert.doesNotMatch(html,/<details class="help-practice"|<div class="help-contact"|<form\b/i);
    assert.match(r.headers.get("content-security-policy"),/form-action 'none'/);
    assert.doesNotMatch(html,/m13-arena-layer|m13:page|pages-toggle|data-page-link|game-action\.png|game-reward|Not redeemable|Aún no se puede canjear|pack idea \(USD\)|pack-bag-note/);
  }
});

test("Help uses actual Shopify policy links and separates the shop sign-in from order identity",async()=>{
  const r=await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1&page=faq");
  const html=await r.text();
  for(const link of ["shipping-policy","refund-policy"])assert.ok(html.includes("https://nmx7ht-xp.myshopify.com/policies/"+link));
  for(const copy of ["unopened items","sin abrir en su empaque original","30 days","30 días","1 answer","1 respuesta","verifica tu identidad por separado","Shopify verifies your identity separately"])assert.ok(html.includes(copy),copy);
  assert.ok(!html.includes("90-day money back")&&!html.includes("100% safe material"));
});

test("The preview adapts its discount rows to each shelf card independently",async()=>{
  const page=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1")).text();
  for(const rule of ["container:offer / inline-size","@container offer (max-width:233px)",
    ".ct-email .ct-pct{grid-column:2;grid-row:1/3}",".ct-timer+.ct-pct{grid-column:2;grid-row:1/3}",
    ".ct-row .ct-name{white-space:normal;overflow-wrap:anywhere"])assert.ok(page.includes(rule),rule);
});

test("The preview headline follows active offers, language and actual expiry order",async()=>{
  const page=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const {setup:{promoEvents:ev}}=unpack(page);
  const [launch,year]=ev,soon={...year,endUtc:"2027-01-01T20:30:00Z"};
  const show=(list,lang="en")=>offerHeadline(list,lang,iso=>iso.slice(0,16));
  assert.equal(show([]),"");
  assert.match(show(ev),/^Launch −15% \+ New Year −10% · Ends in <time/);
  assert.match(show(ev,"es"),/^Lanzamiento −15% \+ Año Nuevo −10% · Termina en <time/);
  assert.match(show([launch]),/^Launch −15% · Ends in <time/);
  assert.match(show([year],"es"),/^Año Nuevo −10% · Termina en <time/);
  for(const list of [[launch,soon],[soon,launch]]){
    assert.match(show(list),/Next offer ends in <time data-end="2027-01-01T20:30:00\.000Z">2027-01-01T20:30<\/time>/);
    assert.match(show(list,"es"),/La próxima oferta termina en/);
  }
  assert.match(show([{...year,name:{en:"A & B <launch>"}}]),/A &amp; B &lt;launch&gt;/);
  for(const change of [{name:null},{pct:0},{pct:"5"},{pct:110},{endUtc:"bad"}])
    assert.equal(show([{...launch,...change}]),"");
  assert.ok(page.includes("function offerHeadline(")&&!page.includes("Launch −15% + New Year −10% · Ends in"));
});

test("Checkout guidance matches the market, with a separate caveat for a member estimate",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1")).text();
  const prod=await (await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{})).text();
  assert.ok(!prod.includes("function checkoutGuide(")&&!prod.includes("function offerHeadline("));
  const {runInNewContext}=await import("node:vm");
  const code=doc.slice(doc.indexOf("function checkoutGuide("),doc.indexOf("function renderSideCart("));
  assert.equal(doc.match(/checkoutGuide\(\)/g)?.length,3);
  const r=doc.slice(doc.indexOf("const region=code=>"),doc.indexOf("const unavailableLabel="));
  for(const [m,en,es] of [["USD","United States","Estados Unidos"],["MXN","Mexico","México"],["CLP","Chile","Chile"],["EUR","Spain","España"],["PEN","Peru","Perú"]]){
    for(const lang of ["en","es"])for(const identity of ["qualifying","signed_out"])for(const active of [true,false])for(const repeatMember of [true,false]){
      const guide=runInNewContext(r+code+";checkoutGuide()",{
        tr:(a,b)=>lang==="es"?b:a,m,setup:{shopifyPromoSynced:true},repeatMember,
        pricingIdentity:()=>identity,pricingEvents:()=>active?[{}]:[]
      });
      assert.ok(guide.includes((lang==="es"?es:en)+" ("+m+")"));
      assert.match(guide,/Shop Pay/);
      assert.equal(/5 ?%/.test(guide),identity==="qualifying"&&(active||repeatMember));
    }
  }
});

test("Only qualifying members keep 5% when the seasonal campaigns end",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const {setup,events,markets}=unpack(doc);
  assert.equal(setup.shopifyPromoSynced,true);
  assert.equal(setup.memberRule,"repeat-v1");
  const end=Date.parse("2027-01-03T18:51:00Z");
  const prod={regular:{USD:26.49,MXN:492},promoMarkets:markets};
  const data={markets:{USD:{dec:2},MXN:{dec:2}},shopifyFloor:true,emailSignupPct:5,repeatMember:true};
  for(const [m,before,after] of [["USD",18.56,25.17],["MXN",344.4,467.4]]){
    for(const at of [end-1,end,end+1,end+86400000]){
      const live=events.filter(e=>Date.parse(e.startUtc)<=at&&at<Date.parse(e.endUtc));
      const member=quoteUnit(prod,m,live,"qualifying",data);
      assert.equal(member.totalPct,at<end?30:5);
      assert.equal(member.finalPrice,at<end?before:after);
      assert.equal(member.promoActive,at<end);
      for(const state of ["signed_out","pending",undefined]){
        const guest=quoteUnit(prod,m,live,state,data);
        assert.equal(guest.emailApplied,false);
        assert.equal(guest.totalPct,at<end?25:0);
        if(at>=end)assert.equal(guest.finalPrice,prod.regular[m]);
      }
    }
    assert.equal(quoteUnit({...prod,promoMarkets:[]},m,[],"qualifying",data).totalPct,0);
    assert.equal(quoteUnit(prod,m,[],"qualifying",{...data,repeatMember:false}).totalPct,0);
  }
});

test("After expiry the cart rounds 5% once per eligible order and excludes held lines",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const {runInNewContext}=await import("node:vm");
  const {setup,markets}=unpack(doc);
  const code=doc.slice(doc.indexOf("function summary(skip)"),doc.indexOf("const testNote="));
  const promoData={markets:{USD:{dec:2}},shopifyFloor:true,emailSignupPct:5,repeatMember:true};
  const prod={regular:{USD:26.49},promoMarkets:markets};
  for(const status of ["qualifying","signed_out"]){
    const bill=runInNewContext(code+";summary()",{
      setup,canonical:true,m:"USD",l:"en",events:[],repeatMember:true,promoData,
      byId:new Map([["item",prod]]),cart:new Map([["item~red",3],["item~held",2]]),
      planBag:()=>({held:new Set(["item~held"])}),
      tr:en=>en,money:String,promoMode:()=>true,pricingEvents:()=>[],pricingIdentity:()=>status,
      quoteItem:p=>quoteUnit(p,"USD",[],status,promoData)
    });
    assert.equal(bill.held.length,1);
    assert.equal(bill.payload.lines.length,1);
    assert.equal(bill.payload.regularSub,7947);
    assert.equal(bill.payload.subtotal,status==="qualifying"?7550:7947);
    assert.equal(bill.payload.total,bill.payload.subtotal);
    assert.equal(bill.totals.includes("Member discount (−5%)"),status==="qualifying");
    assert.doesNotMatch(bill.totals,/−15%|−10%|−0%/);
  }
});

test("Build-your-own estimates use Shopify components in every market, keeping presets as one variant",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const {setup,markets}=unpack(doc),{runInNewContext}=await import("node:vm");
  assert.ok(doc.includes("function componentRegular("));
  const source=doc.slice(doc.indexOf("function quoteItem("),doc.indexOf("const badge=(text,kind"));
  const single=setup.baseFormats.find(p=>p.id==="new-figure-kit");
  const preset=setup.baseFormats.find(p=>p.id==="new-multicolor");
  const colors=single.choices.filter(c=>!c.count&&c.limit);
  assert.ok(colors.length>=2);
  let total=0;
  for(const [index,m] of markets.entries()){
    const dec=setup.rates[m][2],scale=10**dec;
    for(const identity of ["signed_out","qualifying"]){
      const f=runInNewContext("("+source.trim()+")",{
        setup,single,markets,canonical:true,events:setup.promoEvents,retail:true,m,
        quote:quoteUnit,guestCampaignRegular,precision:{[m]:dec},
        promoData:{markets:{[m]:{dec}},emailSignupPct:5,shopifyFloor:true},
        trio:(p,code)=>code.startsWith("pick."),packCount:(p,code)=>code.split(".").length-1,
        choice:(p,code)=>p.choices.find(c=>c.code===code),
        selectedUnits:(p,code)=>code.startsWith("pick.")?code.split(".").slice(1).map(color=>colors.find(c=>c.code===color)):null,
        promoMode:()=>true,pricingEvents:()=>[{pct:15},{pct:10}],pricingIdentity:()=>identity
      });
      for(const count of [2,3,6]){
        const picks=Array.from({length:count},(_,i)=>colors[i%2]);
        const result=f(single,"pick."+picks.map(c=>c.code).join("."));
        const sum=picks.reduce((v,c)=>v+Math.round(f(single,c.code).regular*scale),0);
        const off=[15,10,identity==="qualifying"?5:0].reduce((v,pct)=>v+Math.floor(sum*pct/100),0);
        assert.equal(result.regular,sum/scale);
        assert.equal(result.finalPrice,(sum-off)/scale);
        if(count===2&&m==="USD")assert.equal(result.finalPrice,identity==="qualifying"?37.11:39.75);
        total++;
      }
      for(const option of preset.choices){
        assert.equal(f(preset,option.code).regular,guestCampaignRegular(option.prices[index],dec));
      }
    }
  }
  assert.equal(total,30);
});

test("The bag explains free standard shipping at the member boundary in both languages",()=>{
  const show=(sub,reg,member,fee,threshold,es=false)=>memberDeliveryNote(
    sub,reg,member,fee,threshold,5,(a,b)=>es?b:a);
  assert.match(show(3487,4648,0,599,3300),/5% member discount.*free standard shipping/);
  assert.match(show(3255,4648,232,599,3300),/keep free standard shipping/);
  assert.match(show(12735,16978,0,2000,12500,true),/envío estándar gratis/);
  assert.match(show(30087,42978,2148,6000,31990,true),/envío estándar gratis/);
  assert.match(show(3300,4400,0,599,3300),/free standard shipping/);
  for(const args of [[0,0,0,599,3300],[3299,4399,0,599,3300],[3550,5000,0,599,3300],
    [3255,3255,232,599,3300],[3487,4648,0,0,3300],[3487,4648,0,599,NaN],[3487,4648,0,599,0]]){
    assert.equal(show(...args),"");
  }
});

test("Shopify shipping bands cover member crossings without giving a below-threshold guest free delivery",async()=>{
  // Shopify Standard rates match the discounted order amount. These are the
  // zero-cost exceptions in minor units. Reconcile the profile whenever the
  // catalog, quantity caps or discounts change. Include manual kit crossings.
  const exceptions={USD:[2783,2787,2792,2801,2802,2872],MXN:[66080,66829],
    EUR:[3081,3151,3220],CLP:[30078,30087,30787,31330],PEN:[11745,11887,11888,12015,12098,12265]};
  for(const [market,freeAt] of Object.entries(exceptions)){
    const {setup,markets,events}=unpack(await (await get(canonicalWorker,root+"?lang=en&currency="+market+"&qa=1")).text());
    const [,threshold,dec]=setup.rates[market],unit=10**dec,target=Math.round(threshold*unit);
    const idx=markets.indexOf(market),options=[];
    assert(idx>=0);
    for(const p of [...setup.catalog,...setup.baseFormats]){
      if(p.draftOnly||p.unresolved||p.rightsPending||p.testOnly||p.factoryOwned||p.blockedMarkets?.includes(market))continue;
      for(const c of p.choices?.length?p.choices:[p]){
        const cap=c.limit??p.limit;
        if(!cap)continue;
        const amount=Math.round(unit*(c.regularPrices?.[idx]??p.regularPrices?.[idx]??guestCampaignRegular((c.prices??p.prices)[idx],dec)));
        assert(Number.isSafeInteger(amount)&&amount>0);
        options.push({amount,cap});
      }
    }
    assert(options.length);
    const grossTotals=new Set(options.map(o=>o.amount));
    const maxDiscount=5+events.reduce((n,e)=>n+e.pct,0);
    assert(3*Math.min(...grossTotals)*(100-maxDiscount)>=100*target,
      market+" could cross the threshold with three or more items. Extend coverage before releasing.");
    for(const [i,item] of options.entries()){
      for(const other of options.slice(i+(item.cap<2?1:0)))grossTotals.add(item.amount+other.amount);
    }
    for(const gross of grossTotals)for(const active of [events,[]]){
      const basis=gross-active.reduce((n,e)=>n+Math.floor(gross*e.pct/100),0);
      for(const net of [basis,basis-Math.floor(gross*5/100)]){
        assert.equal(net>=target||freeAt.includes(net),basis>=target,
          market+" standard shipping needs reconciliation for "+net+" after discounts, "+basis+" before membership");
      }
    }
  }
});

test("Cart and offer use the post-seasonal, pre-member basis with one order-level rounding",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const {runInNewContext}=await import("node:vm");
  const {setup,markets,events}=unpack(doc);
  const code=doc.slice(doc.indexOf("function summary(skip)"),doc.indexOf("const testNote="));
  const pairs=[
    ["USD",4648,3487,3255,0],["EUR",4398,3300,3081,0],
    ["CLP",42978,32235,30087,0],["PEN",16978,12735,11887,0],
    ["MXN",85067,63801,59548,11900],["MXN",90000,67500,63000,0]
  ];
  let checked=0;
  function trial(m,gross,live,basis,net,shipping){
    const [,threshold,dec]=setup.rates[m],scale=10**dec;
    const prod=minor=>({regular:{[m]:minor/scale},promoMarkets:markets});
    const promoData={markets:{[m]:{dec,threshold}},shopifyFloor:true,emailSignupPct:5,repeatMember:true};
    const split=Math.floor(gross/2);
    const productMap=new Map([["a",prod(split)],["b",prod(gross-split)],["held",prod(999999)]]);
    for(const status of ["qualifying","signed_out"]){
      const bill=runInNewContext(code+";summary()",{
        setup,canonical:true,m,l:"en",events,repeatMember:true,promoData,
        byId:productMap,cart:new Map([["a",1],["b",1],["held",1]]),
        planBag:()=>({held:new Set(["held"])}),tr:en=>en,money:String,
        promoMode:()=>true,pricingEvents:()=>live,pricingIdentity:()=>status,
        quoteItem:p=>quoteUnit(p,m,live,status,promoData)
      });
      const amount=status==="qualifying"?net:basis;
      assert.equal(bill.payload.lines.length,2);
      assert.equal(bill.shippingBasis,basis);
      assert.equal(bill.payload.subtotal,amount);
      assert.equal(bill.payload.shipping,shipping);
      assert.equal(bill.payload.total,amount+shipping);
      assert.equal(quoteUnit(prod(gross),m,live,status,promoData).shipsFree,!shipping);
      assert.doesNotMatch(bill.totals,/total would go up|shipping exceeds|total estimado subiría/);
      checked++;
    }
  }
  for(const [m,gross,basis,net,fee] of pairs)trial(m,gross,events,basis,net,fee);
  for(const m of markets){
    const [fee,threshold,dec]=setup.rates[m],unit=10**dec;
    for(const delta of [-1,0,1]){
      const gross=Math.round(threshold*unit)+delta;
      trial(m,gross,[],gross,gross-Math.floor(gross*5/100),delta<0?Math.round(fee*unit):0);
    }
  }
  assert.equal(checked,42);
});

test("Only a generic hide notice reaches other open order views and observers close on exit",async()=>{
  const page=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const code=page.match(/function linkOrderViews\(signal,conceal\)\{[^]*?\r?\n  \}/)[0];
  assert.ok(page.includes('await post("orders/hide");concealOthers()'));
  const {runInNewContext}=await import("node:vm");
  const events=[],open=new Set();
  class BroadcastChannel{
    constructor(){open.add(this)}
    postMessage(data){events.push(data);for(const b of open)if(this!==b)b.onmessage({data})}
    close(){open.delete(this)}
  }
  const link=runInNewContext("("+code+")",{BroadcastChannel});
  let first=0,second=0;const a=new AbortController(),b=new AbortController();
  const send=link(a.signal,()=>first++),notify=link(b.signal,()=>second++);
  send();assert.equal(first,0);assert.equal(second,1);
  assert.deepEqual(events,["hide"]);
  for(const listener of open)listener.onmessage({data:"show"});
  assert.equal(first,0);assert.equal(second,1);
  b.abort();assert.equal(open.size,1);send();notify();assert.equal(second,1);assert.equal(first,0);
  a.abort();assert.equal(open.size,0);
  const offline=runInNewContext("("+code+")",{});
  offline(new AbortController().signal,()=>assert.fail())();
});

test("Owner and QA tabs never re-enable preview service writes on a clean URL",async()=>{
  const page=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1")).text();
  const code=page.match(/function isQA\(\)\{[^]*?\r?\n  \}/)[0];
  const {runInNewContext}=await import("node:vm");
  for(const [owner,query,marker,disabled] of [[true,"",null,true],[false,"?qa",null,true],
    [false,"?lang=es","1",true],[false,"?lang=en",null,false],[false,"","blocked",true]]){
    const run=runInNewContext("("+code+")",{setup:{owner},location:{search:query},URLSearchParams,
      sessionStorage:{getItem(key){
        assert.equal(key,"m13-internal-qa");
        if(marker==="blocked")throw Error("storage unavailable");
        return marker;
      }}});
    assert.equal(run(),disabled);
  }
  assert.ok(page.includes('if(isQA()||core.isDebug())throw Error("offline");'));
});

test("Account tab notices discard stale reads and never transmit shopper information",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const code=doc.match(/function watchAccountTabs\(invalidate,refresh\) \{[^]*?\r?\n\}/)[0];
  assert.doesNotMatch(code,/email|cookie|Storage|fetch\(|order|credentials|location/);
  assert.ok(doc.includes('if(!currentRead?.())return;'));
  assert.ok(doc.includes('panel.querySelector(".checkout")?review():selected&&detail(selected,false)'));
  const {runInNewContext}=await import("node:vm");
  for(const supported of [true,false]){
    const events={},sent=[],updates=[],channels=[];
    const document={hidden:false,addEventListener:(key,f)=>events[key]=f};
    const window={addEventListener:(key,f)=>events[key]=f};
    class BroadcastChannel{
      constructor(id){
        if(!supported)throw Error("Not available");
        assert.equal(id,"m13-preview-account-v1");channels.push(this);
      }
      postMessage(m){sent.push(m)}
      close(){this.closed=true}
    }
    const start=runInNewContext("("+code+")",{window,document,BroadcastChannel});
    const clearReasons=[];
    const accountRead=start(external=>{clearReasons.push(external);updates.push("clear")},()=>updates.push("recheck"));
    const earlier=accountRead(false),later=accountRead(true);
    assert.equal(earlier(),false);assert.equal(later(),true);
    assert.deepEqual(sent,supported?["changed"]:[]);
    document.hidden=true;events.visibilitychange();
    if(supported){
      channels[0].onmessage({data:"unknown"});assert.equal(updates.length,0);
      channels[0].onmessage({data:"changed"});
      assert.deepEqual(updates,["clear"]);assert.equal(later(),false);
    }
    document.hidden=false;events.visibilitychange();assert.deepEqual(updates,["clear","recheck"]);
    assert.deepEqual(clearReasons,[supported]);
    const active=accountRead(false);
    if(supported){
      channels[0].onmessage({data:"changed"});assert.equal(active(),false);
      assert.deepEqual(updates.slice(2),["clear","recheck"]);
    }
    const inFlight=accountRead(false);
    events.pagehide();assert.equal(inFlight(),false);
    if(supported)assert.ok(channels[0].closed);
    updates.length=0;events.pageshow({persisted:true});
    assert.deepEqual(updates,["clear","recheck"]);
    assert.equal(clearReasons.at(-1),false);
    assert.deepEqual(sent,supported?["changed"]:[]);
  }
});

test("The preview offer signs in first and removing the panel releases all login inputs",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const prod=await (await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{})).text();
  assert.ok(doc.includes('if(setup.previewMember&&!promoPreview){openMember("login");return;}'));
  assert.ok(doc.includes('data-member-mode="register"'));
  assert.ok(!prod.includes("clearAccountPanel"));
  const source=doc.match(/function memberView\(api\) \{[^]*?\r?\n\}/)[0];
  assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|sendBeacon|\.submit\(/);
  const {runInNewContext}=await import("node:vm");
  const listen={},window={addEventListener:(k,f)=>listen[k]=f};
  const dialog={open:false,addEventListener:(k,f)=>listen[k]=f,close(){this.open=false}};
  let removed=false,focus="",stops=0;
  const email={value:"",addEventListener:(k,f)=>listen[k]=f,closest:()=>form};
  const password={value:"",focus(){focus="password"}},heading={focus(){focus="heading"}};
  const form={querySelector:s=>s==="h2"?heading:s==="#member-password"?password:{},
    querySelectorAll:()=>[email,password],remove(){removed=true}};
  const panel={querySelector:s=>removed?null:s==="#member-email"?email:form};
  const adapter=runInNewContext("("+source+")",{window})({panel,dialog,tr:a=>a,show:()=>{dialog.open=true;removed=false}});
  adapter.show();assert.equal(email.autocapitalize,"none");assert.equal(email.spellcheck,false);
  const enter={key:"Enter",preventDefault:()=>stops++};
  listen.keydown({...enter,isComposing:true});assert.equal(stops,0);
  listen.keydown(enter);assert.equal(focus,"password");assert.equal(stops,1);
  adapter.show();assert.equal(focus,"heading");
  listen.close();assert.equal(removed,false);
  email.value=password.value="fixture";
  dialog.close();listen.close();assert.ok(removed);assert.equal(email.value+password.value,"");
  adapter.show();listen.pagehide();assert.ok(removed);assert.ok(!dialog.open);
});

test("The product sheet keeps the active variant next to Close and clears it outside products",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const source=doc.match(/function syncPanelHeading\(\)\{[^]*?\r?\n  \}/)[0];
  assert.doesNotMatch(source,/fetch\(|innerHTML|sessionStorage|\.click\(|shopEvent/);
  const {runInNewContext}=await import("node:vm");
  const label={},selection={id:"sheet-choice"},bar={classList:{toggle:(k,v)=>bar[k]=v}};
  const attributes={},add={setAttribute:(k,v)=>{attributes[k]=v}};
  const states={".actions :is([data-add],[data-open-bag],[data-fix-mix])":add};
  let slots=[],title=null;
  const p={querySelector:k=>states[k]||null,querySelectorAll:k=>slots.map(textContent=>({textContent}))};
  const panel={querySelector:()=>title};
  const sync=runInNewContext("("+source+")",{api:{panel},bar,label,selection});
  title={textContent:"Base 13",closest:()=>p};
  const pressed=g=>g+' button[aria-pressed="true"]';
  states[pressed(".formats")]={textContent:"Armada"};
  states[pressed(".sizes")]={textContent:"Rojo"};
  sync();
  assert.equal(selection.textContent,"Armada · Rojo");
  assert.equal(attributes['aria-describedby'],selection.id);
  assert.equal(bar["is-titled"],true);
  states[pressed(".sizes")].textContent="Azul";
  sync();assert.equal(selection.textContent,"Armada · Azul");
  states[pressed(".pack-count")]={getAttribute:()=>"3 figuras"};
  slots=["Azul","Blanca","Azul"];
  sync();assert.equal(selection.textContent,"3 figuras · Azul · Blanca · Azul");
  slots=[];delete states[pressed(".sizes")];
  states[".set-name"]={textContent:"Trío luminoso"};
  sync();assert.equal(selection.textContent,"3 figuras · Trío luminoso");
  title={textContent:"Tu bolsa",closest:()=>null};sync();
  assert.equal(label.textContent,"Tu bolsa");assert.equal(selection.textContent,"");
  title=null;sync();assert.equal(label.textContent,"");assert.equal(bar["is-titled"],false);
});

test("Only the routed preview synchronizes saves and compares actual preset offers",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1")).text();
  const prod=await (await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{})).text();
  for(const anchor of ["syncPanelHeading","panel-topline.is-titled","bar.append(repeat,dismiss)","helpDialog.open","Write a message","memberDeliveryNote","member-delivery-note","watchLocalSaves","componentRegular","a.packOption","bundle-option","packOptions(false)","bundle-colors","one-shown",'"1 of "+option.count+" shown"','"1 de "+option.count+" en foto"']){
    assert.ok(doc.includes(anchor),anchor);
    assert.ok(!prod.includes(anchor),anchor);
  }
  assert.ok(doc.includes("api.quoteItem(packs,v.code)"));
  assert.ok(doc.includes("api.lineLimit(packs,v.code)"));
  assert.ok(doc.includes("shipText"));
  assert.ok(!doc.includes("bundle-door"));
  const {runInNewContext}=await import("node:vm");
  const observer=doc.match(/function watchLocalSaves\([^]*?\r?\n\}/)[0];
  assert.doesNotMatch(observer,/fetch\(|setItem|\.click\(|shopEvent/);
  let text=null,updates=0;
  const listeners={},saved=new Set(["red"]);
  const install=runInNewContext("("+observer+")",{window:{addEventListener:(t,f)=>listeners[t]=f},document:{activeElement:null},localStorage:{getItem:()=>text}});
  install({wishKey:"w",saved,normalizeId:v=>v,byId:new Map([["red",{}],["blue",{}]]),list:()=>updates++,dialog:{open:false}});
  text='["blue","blue","fake",123]';listeners.storage({key:"other"});assert.equal(updates,0);
  listeners.storage({key:"w"});assert.deepEqual([...saved],["blue"]);
  listeners.storage({key:"w"});assert.equal(updates,1);
  text="invalid";listeners.storage({key:"w"});assert.equal(updates,1);
  text=null;listeners.pageshow({persisted:true});assert.equal(saved.size,0);assert.equal(updates,2);
});

test("A changed Base 13 format restores the same control, including after Forward",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const prod=await (await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{})).text();
  const source=doc.match(/function findTile\([^]*?\r?\n  \}/)[0];
  assert.doesNotMatch(prod,/function findTile\(|options:fromOptions/);
  const {runInNewContext}=await import("node:vm");
  const kit={dataset:{detail:"new-figure-kit"}},regular={dataset:{detail:"other"}},choice={},saved={};
  let savedFilter=null;
  const cards=[kit],shelf=[regular];
  const leadCard={querySelectorAll:()=>cards,contains:b=>cards.includes(b),querySelector:()=>choice};
  const find=runInNewContext("("+source+")",{
    setup:{baseId:"built"},leadCard,grid:{querySelectorAll:()=>shelf},filters:{querySelector:()=>savedFilter}
  });
  assert.equal(find("built",false),kit);
  assert.equal(find("built",true),choice);
  assert.equal(find("new-multicolor",true),choice);
  assert.equal(find("other",true),regular);
  assert.equal(find("missing",false),null);
  cards.pop();shelf.push(kit);
  assert.equal(find("built",true),kit);
  savedFilter=saved;shelf.pop();assert.equal(find("built",false),saved);
  const white={dataset:{detail:"built",openChoice:"new-squad-base~white"}};
  const green={dataset:{detail:"built",openChoice:"new-squad-base~green"}};
  shelf.push(green,white);
  assert.equal(find("built",false,white.dataset.openChoice),white);
  shelf.pop();
  assert.equal(find("built",false,white.dataset.openChoice),saved);
  const remembered=doc.match(/function rememberOrigin\([^]*?\r?\n  \}/)[0];
  const context={api:{byId:new Map([["built",{}]])},lastItem:"",lastPack:"",packY:0,fromOptions:false};
  const remember=runInNewContext("("+remembered+")",context);
  remember({dropPanel:true,tile:"built",options:true,openedY:300});
  assert.equal(context.lastItem,"built");assert.equal(context.packY,300);assert.ok(context.fromOptions);
  remember({dropPanel:true,tile:"missing",options:true,openedY:300});
  assert.equal(context.lastItem,"");assert.equal(context.packY,0);assert.ok(!context.fromOptions);
  remember({dropPanel:true,tile:"built",options:"true",openedY:-1});
  assert.equal(context.lastItem,"");assert.equal(context.packY,0);
});

test("A cart redraw keeps the active variant in view, including limits, unavailable lines and the last removal",async()=>{
  const page=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const {runInNewContext}=await import("node:vm");
  const pick=runInNewContext("("+page.match(/function nextCartControl\([^]*?\r?\n  \}/)[0]+")");
  const line=(id,capped=false,held=false)=>({querySelector(selector){
    if(selector===".qty button[data-less]")return held?null:{dataset:{less:id}};
    if(selector===".qty button:enabled,button[data-remove]:enabled")return held?id+"-remove":id+"-less";
    if(selector===".qty button[data-add]:enabled"&&!held&&!capped)return id+"-add";
    return null;
  }});
  const red=line("red"),blue=line("blue",true),held=line("gray",false,true);
  assert.equal(pick([blue,red],0,"add","red"),"red-add");
  assert.equal(pick([red,blue],1,"add","blue"),"blue-less");
  assert.equal(pick([red],1,"less","blue"),"red-less");
  assert.equal(pick([held],0,"less","red"),"gray-remove");
  assert.equal(pick([red],0,"remove","gray"),"red-less");
  assert.equal(pick([],0,"remove","gray"),undefined);
  assert.ok(page.includes('host.querySelector(".checkout [data-back]")||dismiss'));
  assert.ok(page.includes("viewport.scrollTop+=item.top-"));
  assert.ok(page.includes('getComputedStyle(lines).overflowY==="visible"'));
  assert.ok(page.includes('min-width:52px;min-height:36px;'));
});

test("Landscape product fits under one header and preserves the bag in ordinary document flow",async()=>{
  for(const locale of ["lang=en&currency=USD","lang=es&currency=MXN"]){
    const html=await (await get(canonicalWorker,root+"?qa=1&"+locale)).text();
    for(const value of ["@media(min-width:560px) and (max-height:520px)",
      "--stage:clamp(160px,calc(100svh - var(--head-gap,58px) - 42px",
      "#mobile-cart{position:static",'getComputedStyle(mobile).position==="fixed"',
      "#shop-lead .lead-offer .tile .cta{min-height:44px","body[data-page] #panel .member-panel .fine a{display:inline-flex"]){
      assert.ok(html.includes(value),value);
    }
  }
});

test("Restoring preset focus fits the sticky header and mobile bag in a single router scroll",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&qa=1&collection=packs")).text();
  const prod=await (await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{})).text();
  assert.ok(doc.includes('if(!ext?.returnToPack?.(y))'));assert.ok(!prod.includes("returnToPack"));
  for(const anchor of ["rememberOrigin(e.state)","...ext?.packOrigin?.()","priorPackY","x+pill.width+8<=w",
    "#new:not(.catalog-home){scroll-margin-top:var(--top-h,57px)"]){
    assert.ok(doc.includes(anchor),anchor);assert.ok(!prod.includes(anchor),anchor);
  }
  const {runInNewContext}=await import("node:vm");
  const target=runInNewContext("("+doc.match(/function packScroll\([^]*?\r?\n  \}/)[0]+")");
  assert.equal(target(215,273,515,68,0,631),193);
  assert.equal(target(236,509,233,57,0,780),236);
  assert.equal(target(10,498,233,57,66,720),89);
  assert.equal(target(710,722,820,57,66,720),653);
  for(const screen of [568,640,780,844,932]){
    for(const height of [150,245,510]){
      for(const requested of [0,250,500,900]){
        const y=target(requested,600,height,57,66,screen);
        assert.ok(y>=0&&600-y>=69);
        if(height<=screen-57-66-24)assert.ok(600-y+height<=screen-78);
      }
    }
  }
});

test("Shop shelves use the actual catalog and exclude the prototype panels",async()=>{
  const doc=await (await get(canonicalWorker,root+"?lang=en&currency=USD&qa=1")).text();
  const entry=doc.slice(doc.indexOf("function shopPages("),doc.indexOf("function motion("));
  assert.match(entry,/catalog-toggle/);
  assert.match(entry,/api\.lineLimit\(packs,v\.code\)/);
  assert.match(entry,/row\.append\(\.\.\.cards\)/);
  assert.match(entry,/mountPackLadder:null,mountReviews:null/);
  assert.doesNotMatch(entry,/labPanel|class="test-panel"|Test complete|preview only|sample prices|data-local-form/i);
  assert.match(entry,/new-multicolor/);
  assert.match(entry,/groupLabel\("anime"\)/);
  assert.match(entry,/Featured/);
  assert.match(entry,/Destacados/);
  assert.match(entry,/Saved/);
  assert.ok(doc.includes('scroll-snap-type:x mandatory'));
  assert.ok(doc.includes('aria-controls="catalog-links"'));
  assert.ok(doc.includes('data-answer='));
  assert.ok(doc.includes('free-figures'));
  assert.doesNotMatch(entry,/Best Sellers|Más vendidos|90.day|100% safe/i);
});

test("Preview navigation keeps a single row, centered options and scrollable phone menus",async()=>{
  const html=await (await get(canonicalWorker,root+"?lang=es&currency=MXN")).text();
  // Base button padding used to push the 22px icon against the right edge.
  const rule=selector=>html.split(selector+"{")[1]?.split("}")[0]||"";
  const more=rule("body[data-page] #top-nav [data-more]");
  assert.match(more,/place-items:center/);
  assert.match(more,/padding:0(?:;|$)/);
  assert.match(rule("body[data-page] header .row"),/flex-wrap:nowrap/);
  const menu=rule("body[data-page] #pages-toggle");
  assert.match(menu,/width:44px/);
  assert.match(menu,/height:44px/);
  const open=rule("body[data-page] .pages-open #top-nav");
  assert.match(open,/max-height:calc\(100dvh/);
  assert.match(open,/overflow:auto/);
  assert.match(open,/overscroll-behavior-y:contain/);
});

test("The Base 13 product dialog carries linked author, license and adaptation credits in both locales",async()=>{
  for(const query of ["?lang=en&currency=USD","?lang=es&currency=MXN"]){
    const html=await (await get(canonicalWorker,root+query)).text();
    const index=html.indexOf('class="model-credit"');
    assert.ok(index>0);
    const body=html.slice(index-62,index+535);
    assert.match(body,/details\(p\)\+\(family\(p\)\?/);
    assert.ok(body.includes("https://www.lucky13toys.com/13-series"));
    assert.ok(body.includes("https://creativecommons.org/licenses/by/4.0/"));
    for(const s of ["Dummy 13 by soozafone","Dummy 13 de soozafone","CC BY 4.0","MISIÓN13 adapted","MISIÓN13 adaptó"])assert.ok(body.includes(s),s);
  }
  const live=await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{});
  assert.doesNotMatch(await live.text(),/class="model-credit"|[?]v=(?:orbit6|crest7|gaze8)/);
});
test("The redesigned shop uses the scroll assembly, with no active duel or static face-off",async()=>{
  const resp=await get(canonicalWorker,root+"?lang=es&currency=MXN");
  const html=await resp.text();
  const sources=r=>r.headers.get("content-security-policy").split(";").map(x=>x.trim()).filter(x=>x.startsWith("media-src "));
  assert.deepEqual(sources(resp),["media-src "+url+"/assets/hero-duel.mp4"]);
  assert.doesNotMatch(html,/Pausar el duelo|Play the duel|m13-clash-camera|m13-film-toggle|hero-clash\.jpg|hero-duel\.mp4/);
  assert.match(html,/hero-assembly\.webp/);
  assert.match(html,/hero-assembly-start\.webp/);
  assert.match(html,/navigator\.connection\?\.saveData/);
  assert.match(html,/function presentFirst\(cards,browsing\)/);
  assert.doesNotMatch(html,/toggleStudy|m13-rig-stage|m13-rig-camera|m13-part\b/);
  assert.match(html,/prefers-reduced-motion: reduce/);
  const live=await canonicalWorker.fetch(new Request("https://m13-storefront.internal/"),{},{});
  assert.deepEqual(sources(live),[]);
  assert.doesNotMatch(await live.text(),/hero-duel|hero-assembly|gray-assembly|gray-study|m13-film|m13-assembly|m13-travel|data-appearance/);
  const media=filename=>readFileSync(new URL("../../_preview_src/assets/"+filename,import.meta.url));
  const mp4=media("hero-duel.mp4"),atlas=media("hero-assembly.webp");
  assert.ok(mp4.length<800000&&atlas.length<800000);
  assert.equal(mp4.toString("ascii",4,8),"ftyp");
  assert.ok(mp4.indexOf("moov")>=0&&mp4.indexOf("moov")<mp4.indexOf("mdat"));
  const tracks=mp4.subarray(0,mp4.indexOf("mdat"));
  assert.ok(tracks.includes("vide")&&!tracks.includes("soun"));
  assert.equal(atlas.toString("ascii",8,12),"WEBP");
  // The intermediate poses are independently composited from alpha cells.
  assert.equal(atlas.toString("ascii",12,16),"VP8X");
  assert.equal(atlas[20],16);
  assert.equal(atlas.readUIntLE(24,3)+1,1920);
  assert.equal(atlas.readUIntLE(27,3)+1,1852);
  const poster=media("hero-assembly-start.webp");
  assert.ok(poster.length<30000);
  assert.equal(poster.readUInt16LE(26)&0x3fff,384);
  assert.equal(poster.readUInt16LE(28)&0x3fff,480);
  const gray=media("gray-assembly.webp");
  assert.ok(gray.length<330000);
  assert.equal(gray.toString("ascii",8,12),"WEBP");
  assert.equal(gray.readUInt16LE(26)&0x3fff,8*320);
  assert.equal(gray.readUInt16LE(28)&0x3fff,5*320);
});

test("The served customer script has a single reversible opening and a real final photo",async()=>{
  const html=await (await get(canonicalWorker,root+"?lang=en&currency=USD")).text();
  assert.equal(html.split("function firstLook(").length,2);
  assert.equal(html.split("function requestAssembly(").length,2);
  assert.equal(html.match(/[?]v=gaze8/g).length,7);
  for(const fn of ["tracks","place","paintAt","holdLastFrame"])assert.ok(html.includes("function "+fn+"("),fn);
  assert.match(html,/ctx\.drawImage\(photo,/);
  assert.doesNotMatch(html,/shown===47|v=orbit6|f%8\)\*384/);
});

test("The preview duel supports phone playback probes and seeking, without exposing it on the shop",async()=>{
  const path="/assets/hero-duel.mp4",clip=readFileSync(new URL("../../_preview_src"+path,import.meta.url));
  const tag='"test-duel"',date="Sun, 27 Dec 2026 22:00:00 GMT";
  let reads=0;
  const env={ASSETS:{async fetch(req){
    reads++;
    assert.equal(new URL(req.url).pathname,path);
    return new Response(req.method==="HEAD"?null:clip,{headers:{
      "Content-Type":"video/mp4","Content-Length":String(clip.length),ETag:tag,"Last-Modified":date
    }});
  }}};
  const request=(range,validator,method="GET",origin=url)=>{
    const headers={};
    if(range)headers.Range=range;
    if(validator)headers["If-Range"]=validator;
    return canonicalWorker.fetch(new Request(origin+path,{method,headers}),env,{});
  };
  for(const [range,start,end,validator] of [
    ["bytes=0-1",0,1],["bytes=700-731",700,731,tag],["bytes=283-",283,clip.length-1,date],
    ["bytes=-16",clip.length-16,clip.length-1],["bytes=1-999999",1,clip.length-1],
    ["bytes=-999999",0,clip.length-1],["bytes=0-0",0,0]
  ]){
    const r=await request(range,validator);
    assert.equal(r.status,206,range);
    assert.equal(r.headers.get("Content-Type"),"video/mp4");
    assert.equal(r.headers.get("Accept-Ranges"),"bytes");
    assert.equal(r.headers.get("Content-Range"),"bytes "+start+"-"+end+"/"+clip.length);
    assert.equal(r.headers.get("Content-Length"),String(end-start+1));
    assert.match(r.headers.get("X-Robots-Tag"),/noindex/);
    assert.ok(Buffer.from(await r.arrayBuffer()).equals(clip.subarray(start,end+1)));
  }
  for(const range of ["bytes="+clip.length+"-","bytes=-0","bytes=25-12"]){
    const r=await request(range);
    assert.equal(r.status,416);
    assert.equal(r.headers.get("Content-Range"),"bytes */"+clip.length);
    assert.equal((await r.arrayBuffer()).byteLength,0);
  }
  for(const [range,validator] of [[null],["bytes=-"],["bytes=0-1,5-6"],["bytes=0-1",'"older"'],["bytes=0-1","W/"+tag]]){
    const r=await request(range,validator);
    assert.equal(r.status,200);
    assert.equal(r.headers.get("Content-Range"),null);
    assert.ok(Buffer.from(await r.arrayBuffer()).equals(clip));
  }
  const head=await request("bytes=0-1",null,"HEAD");
  assert.equal(head.status,200);
  assert.equal(head.headers.get("Accept-Ranges"),"bytes");
  assert.equal(head.headers.get("Content-Length"),String(clip.length));
  assert.equal(head.body,null);
  const before=reads;
  assert.equal((await request("bytes=0-1",null,"GET","https://m13-storefront.internal")).status,404);
  assert.equal((await request("bytes=0-1",null,"POST")).status,404);
  assert.equal(reads,before);
});

test("Legacy public asset proxy excludes motion, game gallery and collection card fronts",async()=>{
  const seen=[];
  const env={ASSETS:{async fetch(req){
    seen.push([new URL(req.url).pathname,req.method]);
    return new Response(req.method==="HEAD"?null:"fixture",{headers:{"Content-Type":"image/png"}});
  }}};
  const readAsset=(origin,path,method)=>canonicalWorker.fetch(new Request(origin+path,{method}),env,{});
  const proxy="https://m13-storefront.internal",review="https://preview.mision13.com";
  for(const path of ["/assets/game-action.png","/assets/game-figure.png","/assets/game-upgrades.png","/assets/hero-duel.mp4","/assets/hero-assembly.webp","/assets/hero-assembly-start.webp","/assets/gray-assembly.webp",
    ...["phone","wide","phone-start","wide-start","red-final","gray-final"].map(a=>"/assets/assembly-"+a+".webp"),
    ...[1,2,3,4,5,6].map(i=>"/assets/collection-0"+i+".webp")]){
    for(const method of ["GET","HEAD"]){
      const before=seen.length;
      const publicAsset=await readAsset(proxy,path+"?v=1",method);
      assert.equal(publicAsset.status,404);
      assert.equal(seen.length,before);
      const previewAsset=await readAsset(review,path,method);
      assert.equal(previewAsset.status,200);
      assert.match(previewAsset.headers.get("X-Robots-Tag"),/noindex/);
      assert.deepEqual(seen.at(-1),[path,method]);
    }
  }
  for(const path of ["/assets/game-mystery-box.jpg","/assets/hero-clash.jpg"]){
    const existing=await readAsset(proxy,path,"GET");
    assert.equal(existing.status,200);
    assert.deepEqual(seen.at(-1),[path,"GET"]);
  }
});

test("Arena artwork has no alternative product mappings, network calls, or pricing logic",()=>{
  const source=read("preview-motion.mjs");
  // There is no longer a duplicate product CTA beneath the catalog.
  assert.doesNotMatch(source,/dataset\.detail|data-detail|data-add|m13-open-base|m13-clash|m13-film|freeze the action|congela la acción|freeze-spotlight|scene-slider/i);
  assert.match(source,/requestAssembly/);
  assert.match(source,/prefers-reduced-motion: reduce/);
  assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|sendBeacon|\.postMessage\(|new WebSocket|localStorage|sessionStorage|data-add=|try\/shopify|sku=|data-sku|discount=|price\s*[:=]/i);
  // Only complete CSS units count. Random fragments such as "799vwAA"
  // in base64 camera data cannot set the height of the document.
  assert.doesNotMatch(source,/[2-9]\d\d(?:\.\d+)?(?:s|l|d)?v(?:h|w|b|i|min|max)\b/i);
  assert.match(source,/photo\.complete&&photo\.naturalWidth>0/);
  assert.match(source,/canvas\.hidden=true/);
  assert.doesNotMatch(source,/addEventListener\(["'](?:wheel|touchmove)["']|preventDefault\(|scrollTo\(/);
  assert.match(source,/getBoundingClientRect\(\)/);
});

test("Canonical customer mode shows ONE Base 13, ONE Clone 8, themed editions, and zero sourcing or admin leaks",async()=>{
  const r=await get(canonicalWorker,root+"?lang=en&currency=USD");
  assert.equal(r.status,200);
  const doc=await r.text();
  const data=unpack(doc);
  assert.equal(data.items.length,0);
  assert.equal(data.setup.canonical,true);
  assert.equal(data.setup.debugAvailable,true);
  assert.equal(data.setup.catalog.length,27);
  const kit=data.setup.catalog.find(p=>p.id==="new-prototype-1006");
  assert.deepEqual(kit.choices.map(c=>c.code),["prototype","test-subject"]);
  assert.equal(new Set(kit.choices.map(c=>c.photo)).size,2);
  assert.equal(kit.photo,kit.choices[0].photo);
  assert.deepEqual(kit.choices.map(c=>new URL(c.photo).pathname.split("/").pop()),["01-Prototype-1006.png","02-Test-Subject.png"]);
  assert.deepEqual(kit.choices.map(c=>c.photos.length),[4,2]);
  for(const choice of kit.choices)assert.equal(choice.photos[0],choice.photo);
  assert.equal(new Set(kit.choices.flatMap(c=>c.photos)).size,6);
  assert.deepEqual(kit.regularPrices,[52.83,955.99,44.98,48694,167.76]);
  assert.equal(kit.prices[0],39.63);
  const kitQuote=(status,active)=>quoteUnit({regular:{USD:kit.regularPrices[0]},promoMarkets:["USD"]},
    "USD",active,status,{markets:{USD:{dec:2,threshold:29}},shopifyFloor:true,emailSignupPct:5,repeatMember:true});
  const promos=data.setup.promoEvents;
  const guest=kitQuote("signed_out",promos), member=kitQuote("qualifying",promos);
  assert.equal(guest.finalPrice,kit.prices[0]);
  assert.deepEqual(guest.rows.map(r=>r.off),[7.92,5.28]);
  assert.equal(member.emailOff,2.64);
  assert.equal(member.finalPrice,36.99);
  assert.equal(guest.memberPrice,member.finalPrice);
  assert.equal(member.memberPrice,null);
  assert.equal(kitQuote("signed_out",[]).memberPrice,50.19);
  assert.ok(guest.shipsFree&&member.shipsFree);
  assert.equal(kitQuote("signed_out",[]).finalPrice,52.83);
  assert.equal(kitQuote("qualifying",[]).finalPrice,50.19);
  const ids=data.setup.catalog.map(p=>p.id);
  assert.ok(ids.includes("new-squad-base")&&ids.includes("new-clone-8")&&!ids.includes("new-capsule-03")&&ids.includes("new-ref-02"));
  assert.ok(!ids.includes("new-figure-kit")&&!ids.includes("new-assembled")&&!ids.includes("new-multicolor")&&!ids.includes("new-joint-kit"));
  const base13=data.setup.catalog.find(p=>p.id==="new-squad-base");
  assert.deepEqual(base13.choices.filter(c=>c.limit>0).map(c=>c.code),["red","blue","black","white","yellow"]);
  assert.equal(base13.choices.find(c=>c.code==="white").limit,1);
  assert.equal(base13.choices.find(c=>c.code==="green").limit,0);
  assert.deepEqual(data.setup.baseFormats.map(p=>p.id),["new-figure-kit","new-multicolor"]);
  assert.doesNotMatch(doc,/Capsule minis|new-capsule-03|Ready to pose|Minifiguras · Serie 03/i);
  assert.equal(data.setup.catalog.find(p=>p.id==="new-ref-02").choices.find(c=>c.code==="grey").limit,9);
  assert.doesNotMatch(doc,/aliexpress\.us|3256810267362882|M13-688-51-RED|Hidden DIY backup|Load costs|Factory · NSS|Drafts \/ Hold|admin\.shopify\.com/i);
  assert.doesNotMatch(doc.replace(/\/cdn\/shop\/files\/S\w{32,34}\.webp/g,""),/\d{13,}/);
  for(const script of doc.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(script[1]);
});

test("Dynamic routing enforces NSS primary -> vetted equivalent DSers fallback -> unavailable and prevents double fulfillment",async()=>{
  // 1. Valid fallbacks can ship together. An unavailable fourth item stops the whole cart.
  const valid="new-squad-base~red:1,new-clone-8~gray:1,new-ref-02~grey:1";
  assertCartConflict(await get(canonicalWorker,nativeUrl(valid+",new-capsule-03~single:1")));
  const fb=await get(canonicalWorker,nativeUrl(valid));
  assert.equal(fb.status,303);
  assert.equal(new URL(fb.headers.get("location")).pathname,"/buy/"+[fake(2101)+":1",fake(2201)+":1",fake(2601)+":1"].join(","));
  for(const bad of ["new-capsule-03~single:1","new-capsule-03~four:1","new-squad-base~green:1","new-squad-base~white:2","new-clone-8~black:1","new-pack-trio-rgb:1","new-filo-oscuro~redblk:1","new-hoodie~black:1"]){
    assertCartConflict(await get(canonicalWorker,nativeUrl(bad)));
  }
  // 2. NSS Primary when stock > 0 + Bundle + Mixed NSS/DSers basket with BOM pool deduction & zero double fulfillment
  const stockedOps=structuredClone(dbgOpsFixture);
  stockedOps.nssComponents["M13-688-51-RED"]=1;
  stockedOps.nssComponents["M13-688-51-BLUE"]=1;
  stockedOps.nssComponents["M13-688-51-GREEN"]=1;
  stockedOps.nssComponents["M13-688-25-STAND"]=1;
  // Single Base 13 Red uses NSS Primary (not DSers)
  const priRoute=canonicalMod.computeOptionRoute("squad-base~red",1,stockedOps);
  assert.equal(priRoute.mode,"nss_primary");
  assert.equal(priRoute.variant,fake(1101));
  // Mixed basket: RGB Trio consumes the 1 NSS Red/Blue/Green/Stand -> Base 13 Red falls back to vetted DSers -> Trail Bike & Gojo use direct DSers
  const mixed=canonicalMod.resolveCanonicalBag([["new-pack-trio-rgb",1],["new-squad-base~red",1],["new-trail-bike",1],["new-ref-02~grey",1]],"USD",stockedOps);
  assert.equal(mixed.blocked.length,0);
  assert.equal(mixed.matched,4);
  assert.deepEqual(mixed.routed.map(r=>[r.opKey,r.mode,r.variant]),[
    ["pack-trio-rgb","nss_primary",fake(1302)],
    ["squad-base~red","dsers_fallback",fake(2101)],
    ["trail-bike","dsers_direct",fake(2301)],
    ["ref-02~grey","dsers_direct",fake(2601)]
  ]);
  // Two NSS bundles competing for 1 stand: first succeeds via NSS primary, second is honestly blocked
  const compete=canonicalMod.resolveCanonicalBag([["new-pack-trio-rgb",1],["new-pack-duo-base-13",1]],"USD",stockedOps);
  assert.equal(compete.lines.length,1);
  assert.deepEqual(compete.blocked,[{key:"new-pack-duo-base-13",reason:"unavailable"}]);
});

test("The last unit stays buyable, but the bag cannot reserve a second unit or block other items", async()=>{
  const ops=structuredClone(dbgOpsFixture);
  assert.equal(canonicalMod.computeOptionRoute("ref-05",1,ops).limit,1);
  ops.variants["ref-05"].fallback.stock=1;
  const single=canonicalMod.resolveCanonicalBag([["new-ref-05",1]],"MXN",ops);
  assert.equal(single.subtotal,27900);
  const held=canonicalMod.resolveCanonicalBag([["new-ref-05",2],["new-squad-base~red",1]],"MXN",ops);
  assert.equal(held.items,"new-squad-base~red:1");
  assert.equal(held.subtotal,36900);
  assert.equal(held.blocked.length,1);
  ops.variants["squad-base~green"].fallback.stock=3;
  assert.equal(canonicalMod.computeOptionRoute("squad-base~green",1,ops).limit,3);
  const shown=canonicalMod.canonicalCatalog(ops).find(p=>p.id==="new-squad-base");
  assert.equal(shown.choices.find(c=>c.code==="green").limit,3);
});

test("A stale kit or a repeated custom color cannot override an available assembled figure",()=>{
  const ops=structuredClone(dbgOpsFixture);
  const kit=ops.variants["figure-kit~red"]={fallback:{
    equivalentVerified:true,variant:fake(500),stock:1,provider:"DSers"}};
  const order=(...extras)=>canonicalMod.resolveCanonicalBag([...extras,["new-assembled~red",1]],"USD",ops);
  assert.equal(order(["new-figure-kit~red",1]).matched,2);
  assert.equal(order(["new-figure-kit~pick.red.red",1]).items,"new-assembled~red:1");
  assert.equal(order(["new-figure-kit~red",1],["new-figure-kit~pick.red.white",1]).matched,2);
  kit.fallback.stock=0;
  assert.equal(order(["new-figure-kit~red",1]).subtotal,1987);
  kit.fallback.stock=9;
  kit.fallback.variant=fake(502);
  assert.equal(order(["new-figure-kit~red",1]).subtotal,1987);
});

test("Saved kits, preset packs and assembled colors stay distinct when the catalog changes",async()=>{
  const cart=[["new-figure-kit~red",1],["new-multicolor~2",1],["new-assembled~red",1],
    ["new-clone-8~gray",1],["new-capsule-03~single",1],["new-squad-base~green",1]];
  const b=canonicalMod.resolveCanonicalBag(cart,"MXN");
  assert.equal(b.subtotal,(369+529+369+579)*100);
  assert.equal(b.shipping,0);
  assert.equal(b.lines.length,4);
  assert.equal(b.blocked.length,2);
  const link=nativeUrl(cart.map(([key,n])=>key+":"+n).join(",")).replace("USD","MXN");
  assertCartConflict(await get(canonicalWorker,link));
  // Only a new request with the reviewed cart may continue.
  const res=await get(canonicalWorker,nativeUrl(b.items).replace("USD","MXN"));
  assert.equal(res.status,303);
  const to=new URL(res.headers.get("location"));
  assert.equal(to.pathname,"/buy/"+[fake(500)+":1",fake(550)+":1",fake(2101)+":1",fake(2201)+":1"].join(","));
  assert.equal(to.searchParams.get("context/address_country"),"MX");
  const custom=await get(canonicalWorker,nativeUrl("new-figure-kit~pick.red.red.white:1,new-figure-kit~white:1,new-multicolor~mono:1"));
  assert.equal(new URL(custom.headers.get("location")).pathname,"/buy/"+[fake(500)+":2",fake(501)+":2",fake(510)+":1"].join(","));
  for(const bad of ["new-figure-kit~pick.green.gray:1","new-multicolor~fake:1","new-assembled~invalid:1"]){
    assertCartConflict(await get(canonicalWorker,nativeUrl(bad)));
  }
});
test("Owner Debug endpoints require server-side passcode auth and lock operational data when unauthenticated",async()=>{
  assert.equal((await get(canonicalWorker,root+"/try/debug-data")).status,401);
  assert.equal((await get(canonicalWorker,root+"/try/record?item=squad-base&option=red&layer=primary")).status,404);
  assert.equal((await get(canonicalWorker,root+"/try/sample-cart?lang=en&currency=USD&items=new-squad-base~red:1&layer=primary")).status,404);
  const badAuth=await canonicalWorker.fetch(new Request(url+root+"/try/debug-auth",{method:"POST",headers:{Origin:url,"Content-Type":"application/json"},body:JSON.stringify({passcode:"WRONG"})}),{},{});
  assert.equal(badAuth.status,403);
  const okAuth=await canonicalWorker.fetch(new Request(url+root+"/try/debug-auth",{method:"POST",headers:{Origin:url,"Content-Type":"application/json"},body:JSON.stringify({passcode:dbgPass})}),{},{});
  assert.equal(okAuth.status,200);
  const cookieHeader=okAuth.headers.get("Set-Cookie");
  assert.match(cookieHeader,/__Host-m13-debug=[0-9a-f]{64}; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=43200/);
  const dbgCookie={Cookie:cookieHeader.split(";")[0]};
  const dataRes=await get(canonicalWorker,root+"/try/debug-data",dbgCookie);
  assert.equal(dataRes.status,200);
  const payload=await dataRes.json();
  assert.equal(payload.variants["squad-base~red"].route.mode,"dsers_fallback");
  assert.equal(payload.variants["squad-base~green"].route.mode,"unavailable");
  assert.equal(payload.debugOnlyCatalog.length,2);
  const recPri=await get(canonicalWorker,root+"/try/record?item=squad-base&option=red&layer=primary",dbgCookie);
  assert.equal(recPri.status,303);
  assert.equal(recPri.headers.get("Location"),"https://admin.shopify.com/store/nmx7ht-xp/products/"+fake(101)+"/variants/"+fake(1101));
  const recFb=await get(canonicalWorker,root+"/try/record?item=squad-base&option=red&layer=fallback",dbgCookie);
  assert.equal(recFb.status,303);
  assert.equal(recFb.headers.get("Location"),"https://admin.shopify.com/store/nmx7ht-xp/products/"+fake(201)+"/variants/"+fake(2101));
  const recHidden=await get(canonicalWorker,root+"/try/record?item=figure-kit&option=default&layer=fallback",dbgCookie);
  assert.equal(recHidden.status,303);
  assert.equal(recHidden.headers.get("Location"),"https://admin.shopify.com/store/nmx7ht-xp/products/"+fake(901)+"/variants/"+fake(902));
  assert.equal((await get(canonicalWorker,root+"/try/record?item=squad-base&option=red&next=evil",dbgCookie)).status,404);
  const samplePri=await get(canonicalWorker,root+"/try/sample-cart?lang=en&currency=USD&items=new-squad-base~red:1&layer=primary",dbgCookie);
  assert.equal(samplePri.status,303);
  assert.equal(new URL(samplePri.headers.get("Location")).pathname,"/buy/"+fake(1101)+":1");
  const out=await canonicalWorker.fetch(new Request(url+root+"/try/debug-logout",{method:"POST",headers:{Origin:url}}),{},{});
  assert.equal(out.status,200);
  assert.match(out.headers.get("Set-Cookie"),/Max-Age=0/);
});

test("Canonical branded storefront, exact ref01-05 names/photos, Clone 8 MX guard, warehouse freshness & owner promo preview math",async()=>{
  const r=await get(canonicalWorker,root+"?lang=en&currency=USD");
  const doc=await r.text(),{setup}=unpack(doc);
  assert.equal(setup.shopifyPromoSynced,true);
  assert.equal(setup.accountBase,"https://nmx7ht-xp.myshopify.com");
  assert.equal(setup.heroImage,"/assets/squad-red.jpg");
  assert.equal(setup.brand.socials.length,3);
  assert.equal(setup.brand.episodes.length,3);
  assert.equal(setup.brand.squad.length,6);
  // Exact independent names synced with Shopify Admin
  const byId=new Map(setup.catalog.map(p=>[p.id,p]));
  assert.equal(byId.get("new-ref-01").title.en,"Infinity Sorcerer · 14 cm");
  assert.equal(byId.get("new-ref-02").title.en,"Cursed Duelists · 5 Editions");
  assert.equal(byId.get("new-ref-03").title.en,"Solar Striker · Martial Edition");
  assert.equal(byId.get("new-ref-04").title.en,"Apex Vanguard · Cape Edition");
  assert.equal(byId.get("new-ref-05").title.en,"Pocket Striker · Compact Edition");
  // Exact 7 watermark-cleaned first-party Collector Series WebP assets for ref-02 (5 variants), ref-03 & ref-04
  const ref02Stems=Object.fromEntries(byId.get("new-ref-02").choices.map(c=>[c.code,c.photo]));
  assert.equal(ref02Stems.dark,"/assets/drop-collector-ref02-dark.webp");
  assert.equal(ref02Stems.grey,"/assets/drop-collector-ref02-grey.webp");
  assert.equal(ref02Stems.black,"/assets/drop-collector-ref02-black.webp");
  assert.equal(ref02Stems.black1,"/assets/drop-collector-ref02-black1.webp");
  assert.equal(ref02Stems.split,"/assets/drop-collector-ref02-split.webp");
  assert.equal(byId.get("new-ref-03").photo,"/assets/drop-collector-ref03.webp");
  assert.equal(byId.get("new-ref-04").photo,"/assets/drop-collector-ref04.webp");
  // Backward-calculated promo ladder math hits exact target at -30% with zero .5 ties and matches exact Dec 27-Jan 3 schedule
  const prec={USD:2,MXN:0,EUR:2,CLP:0,PEN:2};
  const pData={emailSignupPct:5,markets:Object.fromEntries(Object.entries(prec).map(([k,dec])=>[k,{dec,threshold:Infinity}]))};
  const events=setup.promoEvents;
  assert.deepEqual(events.map(e=>[e.id,e.pct,e.startUtc,e.endUtc]),[
    ["launch_drop",15,"2026-12-26T18:51:00Z","2027-01-03T18:51:00Z"],
    ["new_year_eve",10,"2026-12-26T18:51:00Z","2027-01-03T18:51:00Z"]
  ]);
  assert.doesNotMatch(doc,/0 active|only 2 expired|Shopify Discounts|电子邮件订阅者|awaiting 68-variant/i);
  const targets={USD:19.87,MXN:369,EUR:17.99,CLP:17242,PEN:63.67};
  for(const [cur,target] of Object.entries(targets)){
    const reg=promoRegular(target,prec[cur]);
    const u=Math.round(reg*(10**prec[cur]));
    for(const pct of [15,10,5])assert.notEqual((u*pct)%100,50,"tie-free "+cur);
    const prod={regular:{[cur]:reg},promoMarkets:Object.keys(prec)};
    const at30=quoteUnit(prod,cur,events,"qualifying",pData);
    const at25=quoteUnit(prod,cur,events,"signed_out",pData);
    const post=quoteUnit(prod,cur,[],"qualifying",pData);
    assert.equal(at30.finalPrice,target,"exact -30% target for "+cur);
    assert.equal(at30.totalPct,30);
    assert.equal(at25.totalPct,25);
    assert.ok(at25.finalPrice>target&&at25.finalPrice<reg);
    assert.equal(post.finalPrice,reg);
    assert.equal(post.promoActive,false);
  }
  // Tie-free verification for boundary pack prices (e.g. $78.74 -> $112.48, not $112.50)
  assert.equal(promoRegular(78.74,2),112.48);
  assert.equal(promoRegular(57742,0),82488);
  // Clone 8 MX 404 route guard when mapped to 3256813212869977 + warehouse freshness normalization
  const mxOps=structuredClone(dbgOpsFixture);
  mxOps.variants["clone-8~gray"].fallback.aliexpressUrl="https://www.aliexpress.us/item/3256813212869977.html";
  assert.equal(canonicalMod.computeOptionRoute("clone-8~gray",1,mxOps,null,"USD").mode,"dsers_fallback");
  assert.equal(canonicalMod.computeOptionRoute("clone-8~gray",1,mxOps,null,"MXN").mode,"unavailable");
  assert.deepEqual(canonicalMod.canonicalCatalog(mxOps).find(p=>p.id==="new-clone-8").blockedMarkets,["MXN"]);
  assert.equal(canonicalMod.resolveCanonicalBag([["new-clone-8~gray",1]],"MXN",mxOps).lines.length,0);
  const okAuth=await canonicalWorker.fetch(new Request(url+root+"/try/debug-auth",{method:"POST",headers:{Origin:url,"Content-Type":"application/json"},body:JSON.stringify({passcode:dbgPass})}),{},{});
  const dbgCookie={Cookie:okAuth.headers.get("Set-Cookie").split(";")[0]};
  const dbgJson=await (await get(canonicalWorker,root+"/try/debug-data",dbgCookie)).json();
  assert.match(dbgJson.nssFreshness,/signed 12:10 Dec 26 CST/);
  assert.doesNotMatch(dbgJson.nssFreshness,/12:00 PT|in transit/i);
  assert.match(dbgJson.promoSyncStatus,/Launch 15% and New Year 10% end Jan 3, 2027 at 10:51 AM PST/);
  assert.match(dbgJson.promoSyncStatus,/Member 5% has no scheduled end date/);
});

test("Public storefront service renders clean catalog, denies Debug and rejects incomplete carts",async()=>{
  const pub="https://m13-storefront.internal";
  const page=await canonicalWorker.fetch(new Request(pub+"/?lang=es&currency=MXN",{headers:{"X-M13-Country":"MX"}}),{},{});
  assert.equal(page.status,200);
  const doc=await page.text(), data=unpack(doc);
  assert.equal(data.setup.publicStore,true);
  assert.equal(data.setup.previewMember,true);
  assert.equal(data.setup.shopifyPromoSynced,true);
  assert.equal(data.setup.debugAvailable,false);
  assert.equal(data.setup.owner,false);
  assert.equal(data.currency,"MXN");
  assert.ok(data.setup.catalog.some(p=>p.id==="new-squad-base"));
  assert.ok(data.setup.catalog.every(p=>p.limit>0));
  assert.doesNotMatch(JSON.stringify(data),/aliexpress|admin.shopify|dsersPortal|nssComponents|supplierOption/i);
  assert.doesNotMatch(doc,/<meta name="robots" content="noindex/);
  for(const path of ["/try/debug-data","/try/debug-auth","/try/record","/try/sample-cart","/api/wishlist"]){
    const r=await canonicalWorker.fetch(new Request(pub+path),{},{});
    assert.equal(r.status,404,path);
  }
  const good=await canonicalWorker.fetch(new Request(pub+"/try/shopify?lang=en&currency=USD&items=new-squad-base~red:1"),{},{});
  assert.equal(good.status,303);
  assert.match(good.headers.get("Location"),/^https:\/\/nmx7ht-xp\.myshopify\.com\/buy\//);
  const bad=await canonicalWorker.fetch(new Request(pub+"/try/shopify?lang=en&currency=USD&items=new-squad-base~red:1,new-squad-base~green:1"),{},{});
  assert.equal(bad.status,409);
});

const published="https://m13-storefront.internal";

test("The public gift tab is isolated from real rewards, account prompts and the private preview",async()=>{
  const released={"X-M13-Shop-Edition":"shelves-2"},enabled={...released,"X-M13-Gifts":"collection-v1"};
  for(const market of ["lang=en&currency=USD","lang=es&currency=MXN","lang=pt&currency=USD"]){
    const q="/?page=free-figures&"+market+"&holiday=reyes&qa=1";
    const old=await (await storefront(q,released)).text();
    const now=await (await storefront(q,enabled)).text();
    assert.ok(!old.includes("function publicCollection("));
    assert.ok(now.includes("function publicCollection(")&&now.includes("function wheelDeck("));
    assert.ok(now.includes("Practice spins don’t award prizes.")&&now.includes("Giros de treino não dão prêmios."));
    assert.ok(!/M13_GIFT|debug-spin|debug-win|!single-gift|sg-card-code|sg-prize-modal|data-free-gift|preview_wheel|previewFixedSlot|singleGiftPanel|Guaranteed win|Premio seguro|Prêmio garantido|holiday=reyes|game-action\.png/.test(now));
    assert.deepEqual(unpack(now).setup,unpack(old).setup);
    assert.ok(!unpack(now).setup.services);
    assert.equal(new Set([...now.matchAll(/\/assets\/collection-0[1-6]\.webp/g)].map(m=>m[0])).size,6);
    for(const script of now.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(script[1]);
  }
  const address="/api/preview-member/shop/single-gift/";
  for(const action of ["status","spin","hold","card","review"]){
    const blocked=await storefront(address+action,enabled,{method:"POST"});
    assert.ok([403,404,405].includes(blocked.status));
  }
  for(const item of ["new-squad-base~red:1","new-ref-03:1","new-bogus~red:1"]){
    const url="/try/shopify?lang=es&currency=MXN&items="+item;
    const prev=await storefront(url,released),next=await storefront(url,enabled);
    assert.equal(prev.status,next.status);
    assert.equal(prev.headers.get("location"),next.headers.get("location"));
  }
});

test("Only the six front images join released assets, and game routes stay private",async()=>{
  const enabled={"X-M13-Shop-Edition":"shelves-2","X-M13-Gifts":"collection-v1"};
  const env={ASSETS:{fetch(req){return new Response(new URL(req.url).pathname)}}};
  for(let n=1;n<=6;n++){
    const path="/assets/collection-0"+n+".webp";
    assert.equal(await (await storefront(path,enabled,{},env)).text(),path);
    assert.equal((await storefront(path,edition,{},env)).status,404);
  }
  for (const path of ["/assets/game-action.png","/assets/game-upgrades.png","/assets/game-mystery-box.jpg","/assets/card-game.jpg"]){
    assert.equal((await storefront(path,enabled,{},env)).status,404);
  }
});
const edition={"X-M13-Shop-Edition":"orbit-1"};
const storefront=(path,headers={},options={},env={})=>canonicalWorker.fetch(
  new Request(published+path,{headers,...options}),env,{});

test("Legends search resolves Spider, human names, nicknames and size variants without changing the product",async()=>{
  const docs=await Promise.all([
    storefront("/?lang=en&currency=USD",{"X-M13-Shop-Edition":"shelves-2"}),
    get(canonicalWorker,root+"?lang=es&currency=MXN"),
    get(canonicalWorker,root+"?lang=pt&currency=USD")
  ]);
  for(const doc of docs){
    const {catalog}=unpack(await doc.text()).setup;
    const id="new-skyline-sentinel",p=catalog.find(v=>v.id===id);
    assert.deepEqual(Object.values(p.title),["Skyline Sentinel","Skyline Sentinel","Skyline Sentinel"]);
    for(const term of ["spider"," SPIDER ","Spider‑Man","Spider Man","spiderman","Spidey","Peter","Parker","Peter Parker",
      "Peter B. Parker","Peter Benjamin Parker","Peter Parker (Spider-Man)","Spider-Man (Peter Parker)",
      "Spider-Man figure","Figuras de Spider","El Hombre Araña","Araña","Homem-Aranha","Miranha","Aranha",
      "Tobey Maguire","Andrew Garfield","Tom Holland","The Amazing Spider-Man","Skyline","Sentinel","Skynet Sentinel Shadow",
      "\u8718\u86db\u4fa0","\u8718\u86db\u4fe0"]){
      assert.deepEqual(matchArrival(term,catalog),{id,kind:"exact"},term);
    }
    for(const [term,code] of [["spider 18cm","large"],["Peter Parker 4 in","four"],["18 cm spider","large"],
      ["Hombre Araña 4 pulgadas","four"],["Miranha 18 cm","large"]]){
      assert.deepEqual(matchArrival(term,catalog),{id,kind:"exact",code},term);
    }
    for(const term of ["Miles Morales","Miles","Gwen Stacy","Miguel O’Hara","Spider-Verse","Spider-Man 2099"])
      assert.deepEqual(matchArrival(term,catalog),{id,kind:"series"},term);
    for(const term of ["Spider Mech","Spider 18 inch","man","spinner","superman","spider unrelated","spiderwebs"])
      assert.equal(matchArrival(term,catalog),null,term);
    assert.equal(matchArrival("Shadow",catalog).id,"new-ring-rush");
    assert.equal(matchArrival("spider",catalog.filter(p=>p.id!==id)),null);
  }
});

test("The four newest Legends can be found by short names and alternate spellings",async()=>{
  const doc=await storefront("/?lang=es&currency=MXN",{"X-M13-Shop-Edition":"shelves-2"});
  const {catalog}=unpack(await doc.text()).setup;
  const cases=[
    ["skyline-sentinel",["Spider","Spidey","Peter Parker","Spider-Man","\u8718\u86db\u4fa0"]],
    ["ring-rush",["Sonic","SONIK","Sonic Running","Sonic el erizo","Sonic o Ouriço","Ring","Rush","\u7d22\u5c3c\u514b"]],
    ["backstage-bunny",["Bonnie","Boni","Bonnie Bunny","FNAF 1 Bonnie","Bunny","Backstage","\u90a6\u5c3c","\u90a6\u59ae"]],
    ["frostback",["Godzilla"," GODZ ","Zilla","Gozilla","Godzila","Gojira","Godzilla azul","Glacial","\u54e5\u65af\u62c9","\u679c\u5b50\u62c9","\u30b4\u30b8\u30e9"]]
  ];
  for(const [slug,queries] of cases)for(const query of queries)
    assert.deepEqual(matchArrival(query,catalog),{id:"new-"+slug,kind:"exact"},query);
  for(const term of ["Godzilla vs Kong","King Kong","Kaiju","Gorilla"])
    assert.deepEqual(matchArrival(term,catalog),{id:"new-frostback",kind:"series"});
  for(const term of ["go","bo","zillions","sonic godzilla","missing bunny"])assert.equal(matchArrival(term,catalog),null,term);
});

test("Legends accepts partial names from three letters without guessing an unsupported size",async()=>{
  const doc=await storefront("/?lang=en&currency=USD",{"X-M13-Shop-Edition":"shelves-2"});
  const {catalog}=unpack(await doc.text()).setup;
  const ids=new Map([["frostback",["God","G-O-D","G O D","g.o.d.","Gód","Figuras de God","Fro","Lomo Gl","Dorso G"]],
    ["skyline-sentinel",["spi","pet","Peter Pa","Hombre Ara","Homem-Ara","Sky"]],
    ["ring-rush",["son","Són","Sonic the H","Ring Ru"]],["backstage-bunny",["bon","bonn","Conej","Coel","Backst"]]]);
  for(const [name,terms] of ids)for(const term of terms)
    assert.deepEqual(matchArrival(term,catalog.values()),{id:"new-"+name,kind:"exact"},term);
  for(const [q,code] of [["spi 18cm","large"],["4in spi","four"],["Peter Pa 10cm","four"]])
    assert.deepEqual(matchArrival(q,catalog),{id:"new-skyline-sentinel",kind:"exact",code},q);
  for(const [term,name] of [["fna","backstage-bunny"],["Gwen","skyline-sentinel"],["Monsterv","frostback"]])
    assert.deepEqual(matchArrival(term,catalog),{id:"new-"+name,kind:"series"},term);
  for(const term of ["go","G-O","18","4in","spi 18 inches","godzilla999","godlike","bonx","xyzzy","!???"])
    assert.equal(matchArrival(term,catalog),null,term);
  assert.equal(matchArrival("god",catalog.filter(p=>p.id!=="new-frostback")),null);
  for(const q of ["Protot","Prototip","Test Sub","Sujeto de Pr","Sujeito de Te","1006"])assert.equal(matchBuildingKit(q),"exact",q);
  for(const q of ["Popp","Poppy Play","Catn","Playt"])assert.equal(matchBuildingKit(q),"series",q);
  for(const q of ["God","te","pr","prototype 888"])assert.equal(matchBuildingKit(q),"",q);
});

test("Spelling a name letter by letter does not create an unrelated hit for each letter",()=>{
  const rows=liveLegends();
  const results=q=>rows.map(row=>[row.key,legendSearchRank(row,q,foldSearchWords)])
    .filter(([,score])=>score).sort((a,b)=>b[1]-a[1]).map(([key])=>key);
  for(const term of ["god","G-O-D","G. O. D.","G O D"])assert.deepEqual(results(term),[]);
  for(const [q,key] of [["G-O-J-O","infinity"],["Gok","solar"],["L-U-F","captain"],["Straw Cap","captain"],["Capitão de Palha","captain"]])
    assert.equal(results(q)[0],key,q);
  assert.deepEqual(results(""),rows.map(r=>r.key));
  for(const row of rows)for(const title of row.names)assert.ok(results(title).includes(row.key),title);
  assert.deepEqual(results("!!!"),[]);
  assert.deepEqual(results("F.N.A.F."),results("fnaf"));
  assert.ok(results("fnaf").length>0);
});

const reviewItems=[
  ["new-skyline-sentinel~four","60016198811814","Spider-Man 4 inch","Hombre araña 4 pulgadas","Homem-Aranha 4 polegadas","Miles Morales"],
  ["new-skyline-sentinel~large","60016217424038","Spider Man 18 cm","El Hombre Araña 18cm","Homem-Aranha 18 cm","Miles Morales"],
  ["new-ring-rush","60016174792870","Sonic Running","Sonic corriendo","Sonic correndo","Tails"],
  ["new-backstage-bunny","60015865626790","Bonnie","Bonnie con guitarra","Bonnie com guitarra","Five Nights at Freddy’s"],
  ["new-frostback","60013235437734","Godzilla","Godzilla azul","Godzilla rei dos monstros","MonsterVerse"]
];
test("Four preview Legends cards cover five individually priced DSers options in all languages",async()=>{
  const {catalog,promoEvents}=unpack(await (await get(canonicalWorker,root+"?lang=es&currency=MXN")).text()).setup;
  assert.deepEqual(catalog.slice(0,7).map(x=>x.id),["new-squad-base","new-prototype-1006","new-skyline-sentinel","new-ring-rush","new-backstage-bunny","new-frostback","new-clone-8"]);
  assert.deepEqual(catalog.filter(p=>p.legendEdition).map(p=>[p.type,p.title.en,p.choices.length]),[["anime","Skyline Sentinel",2],["anime","Ring Rush",0],["anime","Backstage Bunny",0],["anime","Frostback",0]]);
  const photos=new Set();
  for(const [key,variant,en,es,pt,related] of reviewItems){
    const [id,code]=key.split("~");
    const p=catalog.find(item=>item.id===id);
    const v=code?p.choices.find(c=>c.code===code):p;
    assert.ok(v.limit>0&&p.title.pt&&v.subtitle.pt&&v.specPt.length===3);
    const compact=id==="new-ring-rush"||code==="four";
    assert.deepEqual(v.regularPrices,compact?[47.11,852.49,40.11,42978,149.6]:[52.83,955.99,44.98,48694,167.76]);
    assert.deepEqual(v.prices,compact?[35.34,639.38,30.09,32235,112.2]:[39.63,717.01,33.75,36521,125.83]);
    for(const [market,i] of ["USD","MXN","EUR","CLP","PEN"].map((x,i)=>[x,i])){
      const quote=(who,active)=>quoteUnit({regular:{[market]:v.regularPrices[i]},promoMarkets:[market]},market,active,who,
        {markets:{[market]:{dec:i===3?0:2,threshold:29}},shopifyFloor:true,emailSignupPct:5,repeatMember:true});
      assert.equal(quote("signed_out",promoEvents).finalPrice,v.prices[i]);
      assert.equal(quote("signed_out",[]).finalPrice,v.regularPrices[i]);
      assert.equal(quote("signed_out",promoEvents).memberPrice,quote("qualifying",promoEvents).finalPrice);
      if(!i)assert.equal(quote("qualifying",promoEvents).finalPrice,compact?32.99:36.99);
    }
    assert.equal(new URL(v.photo).hostname,"nmx7ht-xp.myshopify.com");
    photos.add(v.photo);
    assert.ok(!JSON.stringify(p).includes(variant));
    const {arrivalSearch,...publicText}=p;
    assert.doesNotMatch(JSON.stringify(publicText),/spider[ -]?man|sonic|spidey|peter parker|hombre araña|homem.ar[aã]nha|18 inch/i);
    for(const term of [en,es,pt])assert.deepEqual(matchArrival(term,catalog),{id,kind:"exact",...(code?{code}:{})},term);
    for(const term of Object.values(p.title))assert.deepEqual(matchArrival(term,catalog),{id,kind:"exact"},term);
    assert.deepEqual(matchArrival(related,catalog),{id,kind:"series"});
  }
  assert.equal(photos.size,5);
  assert.equal(matchArrival("FNAF",catalog).id,"new-backstage-bunny");
  for(const s of ["Spider-Man","spiderman","Peter Parker","Homem-Aranha","El Hombre Araña"])assert.equal(matchArrival(s,catalog).id,"new-skyline-sentinel");
  for(const s of ["Sonic","running Sonic","Sonic the Hedgehog","Sonic o Ouriço"])assert.equal(matchArrival(s,catalog).id,"new-ring-rush");
  for(const term of ["","???","unrelated","Prototype 1006","Halo","Master Chief","spartan 117"])assert.equal(matchArrival(term,catalog),null);
});
for(const scenario of ["binding","scope","limits","review","lifecycle","colors","mixed-legends"]){
  test("Preview single physical gift • "+scenario,async()=>{
    const {giftHarness}=await import("./gift-fixture.mjs");
    const h=giftHarness(canonicalWorker,root),a=h.client(),b=h.client();
    try{
      const hold={color:"red",code:h.code};
      const reserved=async()=>a.read("hold",hold);
      if(scenario==="scope"){
        await a.read("hold",hold,401);
        assert.equal((await a.post("hold",hold,{"X-M13-QA":"1"})).status,404);
        assert.equal((await a.post("hold",hold,{Origin:"https://mision13.com"})).status,403);
        assert.equal((await a.post("hold",hold,{"Sec-Fetch-Site":"cross-origin"})).status,403);
        assert.equal((await a.post("hold",hold,{}, {DB:h.db})).status,404);
        assert.equal((await a.post("hold",hold,{}, {...h.env,M13_GIFT_PREVIEW:"malformed"})).status,404);
        const conf=JSON.parse(h.env.M13_GIFT_PREVIEW);conf.until=1;
        assert.equal((await a.post("hold",hold,{}, {...h.env,M13_GIFT_PREVIEW:JSON.stringify(conf)})).status,404);
        const path="/api/preview-member/shop/single-gift/hold";
        const internal=await canonicalWorker.fetch(new Request("https://m13-storefront.internal"+path,{method:"POST",headers:{"X-M13-Shop-Edition":"shelves-2"}}),h.env,{});
        assert.notEqual(internal.status,200);
        assert.equal((await a.post("paid",{})).status,404);
        return;
      }
      await a.account("register");
      if(scenario==="binding"){
        await b.account("register");
        const claims=await Promise.all([a.post("hold",hold),b.post("hold",hold)]);
        assert.deepEqual(claims.map(r=>r.status).sort(),[200,422]);
        const [winner,other]=claims[0].ok?[a,b]:[b,a];
        assert.equal((await other.read()).gift,null);
        await other.read("change",{enabled:true,color:"blue",revision:1},409);
        const attempts=await Promise.all([winner.read("hold",hold),winner.read("hold",{...hold,color:"black"})]);
        for(const s of attempts)assert.deepEqual(s.gift,{enabled:true,revision:1,color:"red",available:true});
        assert.equal(h.db.prepare("SELECT count(*) n FROM preview_single_gifts").first().n,1);
        const rec=h.db.prepare("SELECT * FROM preview_single_gifts").first();
        assert.ok(!JSON.stringify(rec).includes("@")&&!JSON.stringify(rec).includes(h.code));
        assert.ok(!rec.paid_at&&!rec.paid_receipt);
        return;
      }
      if(scenario==="limits"){
        for(const bad of ["1"+h.code.slice(1),h.code.slice(1),h.code+"0","",null,123])await a.read("hold",{color:"red",code:bad},422);
        await a.read("hold",hold,429);
        assert.equal((await a.read()).gift,null);
        return;
      }
      if(scenario==="colors"){
        const state=await a.read();
        assert.ok(state.available.includes("red")&&!state.available.includes("green"));
        await a.read("hold",{...hold,color:"green"},409);
        await a.read("hold",{...hold,color:"<b>"},409);
        await a.read("hold",{...hold,quantity:2},400);
        await a.read("hold",{...hold,currency:"BRL"},400);
        await a.read("status",{owner:"different"},400);
        await a.read("hold",{...hold,color:"white"});
        const gross=2649;
        const basis=gross-unpack(await h.html()).setup.promoEvents.reduce((s,e)=>s+(Date.parse(e.startUtc)<=Date.now()&&Date.parse(e.endUtc)>Date.now()?Math.floor(gross*e.pct/100):0),0);
        await a.read("review",{revision:1,paid:{currency:"USD",lang:"en",lines:[["new-squad-base~white",1]],selected:[],gross,basis}},409);
        return;
      }
      await reserved();
      if(scenario==="lifecycle"){
        const stale=a.getCookie();
        await a.account("logout");await a.read("status",{},401);
        assert.equal((await a.post("status",{},{Cookie:stale})).status,401);
        await a.account("login");
        assert.equal((await a.read()).gift.color,"red");
        const actions=await Promise.all(["black","blue"].map(color=>a.post("change",{revision:1,color,enabled:true})));
        assert.deepEqual(actions.map(x=>x.status).sort(),[200,409]);
        await a.read("change",{revision:1,color:"red",enabled:false},409);
        const gift=(await a.read()).gift;
        assert.equal(gift.revision,2);
        const off=await a.read("change",{revision:2,enabled:false,color:"red"});
        assert.equal(off.gift.enabled,false);
        assert.equal(off.gift.color,gift.color);
        await a.read("review",{revision:3,paid:null},409);
        assert.equal((await a.read("change",{revision:3,color:"blue",enabled:true})).gift.revision,4);
        assert.equal((await a.read("review",{revision:4,paid:null})).total,650);
        assert.equal((await a.read()).gift.enabled,true);
        return;
      }
      if(scenario==="mixed-legends"){
        const base={lines:[],selected:[],gross:0,basis:0,currency:"USD",lang:"en"};
        const check=(legends,more={},expected=200)=>a.read("review",{revision:1,currency:more.currency||"USD",paid:{...base,legends,...more}},expected);
        const trio=[["M13-LG-THREE-BLADES-01","M13P1C-THREE-BLADES-1"],["M13-LG-CAPTAIN-01","M13P1D-CAPTAIN-1"],["M13-LG-NAVIGATOR-01","M13P1D-NAVIGATOR-1"]];
        const single=[["M13-LG-THREE-BLADES-01","M13P1A-THREE-BLADES-1"]];
        const pair=[...single,["M13-LG-CAPTAIN-01","M13P1B-CAPTAIN-1"]];
        const {setup}=unpack(await h.html());
        const rates=setup.promoEvents.filter(e=>Date.parse(e.startUtc)<=Date.now()&&Date.parse(e.endUtc)>Date.now());
        const net=gross=>gross-rates.reduce((s,e)=>s+Math.floor(gross*e.pct/100),0);
        const verify=(result,gross,cur)=>{
          const [fee,threshold,dec]=setup.rates[cur];
          assert.equal(result.basis,net(gross));
          assert.equal(result.subtotal,net(gross)-Math.floor(gross*5/100));
          assert.equal(result.shipping,result.basis>=Math.round(threshold*10**dec)?0:Math.round(fee*10**dec));
          assert.equal(result.total,result.subtotal+result.shipping);
          assert.deepEqual(result.item,{id:"new-squad-base~red",quantity:1,amount:0});
          assert.equal(result.checkout,false);
        };
        for(const [currency,price] of Object.entries({USD:4099,MXN:75867,CLP:36489,EUR:3599,PEN:14289})){
          for(const [legends,gross] of [[single,price],[pair,price+Math.ceil(price/2)],[trio,price+2*Math.ceil(price/2)],[[...trio,...single],2*price+2*Math.ceil(price/2)]]){
            verify(await check(legends,{currency}),gross,currency);
          }
        }
        const paid={lines:[["new-squad-base~red",1]],gross:2649,basis:net(2649)};
        verify(await check(trio,paid),8199+2649,"USD");
        for(const wrong of [[],[trio[1]],trio.slice(0,2),[...single,trio[1]],[[trio[2][0],single[0][1]]],
          [["fake",single[0][1]]],[[...single[0],1]],[""],null,Array(161).fill(single[0])]){
          await check(wrong,{},409);
        }
        for(const wrong of [{...paid,gross:0},{...paid,basis:1},{gross:1},{amount:0},{lines:null},{selected:[{n:1}]}]){
          await check(trio,wrong,409);
        }
        assert.equal((await a.read()).gift.revision,1);
        return;
      }
      if(scenario==="review"){
        const quote=(paid=null,currency="USD",expected=200)=>a.read("review",{paid,revision:1,currency},expected);
        const solo=await quote();
        assert.deepEqual(solo,{kind:"gift-only",currency:"USD",item:{id:"new-squad-base~red",quantity:1,amount:0},shipping:650,subtotal:0,total:650,checkout:false});
        for(const currency of ["EUR","MXN","CLP","PEN"])assert.equal((await quote(null,currency)).total,null);
        const {setup}=unpack(await h.html());
        const promo=setup.promoEvents.filter(e=>Date.parse(e.startUtc)<=Date.now()&&Date.parse(e.endUtc)>Date.now());
        for(const n of [1,2,5]){
          const gross=n*2649,basis=gross-promo.reduce((s,e)=>s+Math.floor(gross*e.pct/100),0);
          const paid={currency:"USD",lang:"en",lines:[["new-squad-base~red",n]],selected:[],gross,basis};
          const got=await quote(paid);
          assert.equal(got.basis,basis);
          assert.equal(got.shipping,n===1?599:0);
          assert.equal(got.subtotal,basis-Math.floor(gross*5/100));
          assert.equal(got.total,got.subtotal+got.shipping);
          assert.deepEqual(got.item,solo.item);assert.equal(got.checkout,false);
          await quote({...paid,gross:0},"USD",409);
          await quote({...paid,basis:basis+1},"USD",409);
          await quote({...paid,lines:[...paid.lines,["free-gift",1]]},"USD",409);
        }
        assert.equal(h.db.prepare("SELECT count(*) n FROM preview_single_gifts WHERE paid_at IS NULL").first().n,1);
      }
    }finally{h.close()}
  });
}

test("The hundred stops match the five 1% prizes and 95 blanks in every drawing",async()=>{
  const {wheelPrize,wheelDeck,prizeKeys}=await import("../../_preview_src/shop-wheel.mjs");
  const deck=wheelDeck(en=>en,prizeKeys);
  const stops=Array.from({length:100},(_,i)=>wheelPrize(i));
  assert.equal(stops.filter(k=>!k).length,95);
  assert.deepEqual(stops.filter(Boolean),["base~red","clone~gray","filo~redblk","aracno~blue","unidad~purple"]);
  for(const [i,sku] of stops.entries())assert.equal(deck.winner(i)?.key??null,sku);
  for(const invalid of [null,"0",false,-20,100,1.5,NaN,Infinity])assert.equal(wheelPrize(invalid),null);
  assert.equal((deck.odds().match(/1%/g)||[]).length,5);
  assert.equal((deck.machine(20).match(/<g transform=/g)||[]).length,100);
  assert.ok(deck.machine(20).includes('data-angle="-72"'));
});

test("Red rehearsal pulls out to the persisted frame and reduced motion needs no animation",async()=>{
  const {wheelDeck,prizeKeys,previewFixedSlot}=await import("../../_preview_src/shop-wheel.mjs");
  const deck=wheelDeck(en=>en,prizeKeys),slot=previewFixedSlot;
  assert.equal(slot,0);assert.equal(deck.winner(slot).key,"base~red");
  const media=globalThis.matchMedia;
  try{
    for(const reduced of [true,false]){
      globalThis.matchMedia=()=>({matches:reduced});
      const frames=[],element=()=>({
        dataset:{},style:{},animate(steps,options){
          frames.push({steps,options});return {finished:Promise.resolve(),cancel(){}};
        }
      });
      const camera=element(),dial=element(),pointer=element(),classList={add(){},remove(){}};
      const arms=prizeKeys.map(element),photos=prizeKeys.map(element);
      const targets={".sw-camera":camera,".sw-dial":dial,".sw-pointer":pointer,".sw-arm":arms,".sw-portrait":photos};
      const find=name=>targets[name];
      await deck.play({querySelector:find,querySelectorAll:find,isConnected:true,classList},slot);
      assert.equal(dial.dataset.angle,"0");
      assert.deepEqual(arms.map(a=>a.dataset.hit),["true","false","false","false","false"]);
      assert.ok(deck.machine(slot).includes(camera.style.transform));
      if(reduced){assert.equal(frames.length,0);continue}
      const pull=frames.find(f=>f.steps.some(s=>s.transform.includes("scale(1.64)")));
      assert.equal(pull.options.duration,6800);
      assert.equal(pull.steps.at(-1).transform,"translateY(0%) scale(.83)");
      assert.equal(pull.steps.at(-1).transform,camera.style.transform);
      assert.equal(frames[0].steps.at(-1).transform,"rotate(2520deg)");
    }
  }finally{
    if(media===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=media;
  }
});

for(const scenario of ["sign-in","signed-out","pause","lost","win","consumed","full-bag","cards","all-six","race","limits","independent","no-color","off","returning"]){
  test("Isolated wheel and six-card preview • "+scenario,async()=>{
    const {giftHarness}=await import("./gift-fixture.mjs");
    const h=giftHarness(canonicalWorker,root),a=h.client(),b=h.client();
    const card=(design,user=a,expected=200,code=h.cards[design-1])=>user.read("card",{design,code},expected);
    const album=async(count=6)=>{let s;for(let i=1;i<=count;i++)s=await card(i);return s};
    const choose=(revision,color="red",enabled=true,status=200)=>a.read("album-change",{revision,color,enabled},status);
    const toggle=(revision,enabled=true,status=200)=>a.read("spin-change",{revision,enabled},status);
    const review=(args={},status=200)=>a.read("review",{paid:null,revision:null,...args},status);
    const fakeStop=async(slot,sku)=>{
      await a.read("spin");
      h.db.prepare("UPDATE preview_wheel_spins SET slot=?,prize=?").bind(slot,sku).run();
    };
    const numbers=async()=>{
      const {setup}=unpack(await h.html());
      const gross=2649,now=Date.now(),basis=gross-setup.promoEvents.filter(e=>Date.parse(e.startUtc)<=now&&now<Date.parse(e.endUtc))
        .reduce((sum,e)=>sum+Math.floor(gross*e.pct/100),0);
      return {currency:"USD",lang:"en",lines:[["new-squad-base~red",1]],selected:[],gross,basis};
    };
    const cap=n=>{
      const obj=JSON.parse(h.env.M13_MANUAL_CAPS);
      obj.items.find(([k])=>k==="base~red")[2]=n;
      h.env.M13_MANUAL_CAPS=JSON.stringify(obj);
    };
    try{
      if(scenario==="signed-out"){
        for(const action of ["card","spin","album-change","album-retry","spin-change","review"])await a.read(action,{},401);
        assert.equal((await a.post("spin",{},{Origin:"https://mision13.com"})).status,403);
        assert.equal((await a.post("spin",{}, {},{DB:h.db})).status,404);
        return;
      }
      await a.account("register");
      const before=await a.read();
      assert.ok(!Object.hasOwn(before,"welcome")&&!Object.hasOwn(before,"welcomeColors"));
      assert.equal(before.gift,null);assert.equal(before.album,null);
      assert.equal(before.spin,null);assert.deepEqual(before.faces,[]);assert.ok(before.cardsReady&&before.wheelReady);
      if(scenario==="sign-in"){
        await a.read("welcome",{},404);
        for(const key of ["spin-reset","debug-spin","debug-win","reset"])await a.read(key,{},404);
        for(const data of [{slot:0},{owner:"other"},{prize:"clone~gray"},{debug:true},{reset:true}])await a.read("spin",data,400);
        assert.equal(h.db.prepare("SELECT count(*) n FROM preview_single_gifts").first().n,0);
        assert.equal(h.db.prepare("SELECT count(*) n FROM preview_wheel_spins").first().n,0);
        const tries=await Promise.all(Array.from({length:8},()=>a.read("spin")));
        assert.equal(tries.filter(r=>r.spinNew).length,1);
        assert.deepEqual(tries[0].spin,{slot:0,enabled:false,revision:1,available:true});
        for(const r of tries)assert.deepEqual(r.spin,tries[0].spin);
        assert.equal(h.db.prepare("SELECT count(*) n FROM preview_wheel_spins").first().n,1);
        await a.account("logout");await a.read("spin",{},401);await a.account("login");
        assert.deepEqual((await a.read()).spin,tries[0].spin);
        const retry=await a.read("spin");assert.equal(retry.spinNew,false);
        await b.account("register");assert.equal((await b.read()).spin,null);
        const second=await b.read("spin");
        assert.ok(second.spinNew);assert.equal(second.spin.slot,0);
        await toggle(1);
        assert.deepEqual((await review({spinRevision:2})).item,{id:"kit~base~red",quantity:1,amount:0});
        return;
      }
      if(scenario==="pause"){
        cap(0);assert.equal((await a.read()).wheelReady,false);await a.read("spin",{},409);
        assert.equal((await a.read()).spin,null);cap(2);assert.equal((await a.read("spin")).spinNew,true);
        return;
      }
      if(scenario==="lost"){
        await fakeStop(1,null);
        await toggle(1,true,409);await toggle(1,false,409);
        const s=await a.read("spin");assert.deepEqual(s.spin,{slot:1,enabled:false,available:false,revision:1});
        assert.equal(s.spinNew,false);await review({spinRevision:1},409);return;
      }
      if(scenario==="win"){
        await fakeStop(20,"clone~gray");
        const results=await Promise.all([a.post("spin-change",{revision:1,enabled:true}),a.post("spin-change",{revision:1,enabled:true})]);
        assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
        const win=await a.read();
        assert.deepEqual(win.spin,{slot:20,available:true,enabled:true,revision:2});
        await review({},409);await review({spinRevision:1},409);
        const plan=await review({spinRevision:2});
        assert.deepEqual(plan.item,{id:"kit~clone~gray",quantity:1,amount:0});
        assert.equal(plan.total,650);assert.equal(plan.checkout,false);
        assert.equal((await toggle(2,false)).spin.enabled,false);await review({spinRevision:3},409);
        assert.equal((await toggle(3)).spin.enabled,true);
        assert.equal((await review({spinRevision:4,currency:"MXN"})).total,null);
        return;
      }
      if(scenario==="consumed"){
        await fakeStop(0,"base~red");await toggle(1);await album();
        h.db.prepare("UPDATE preview_wheel_spins SET paid_receipt='fixture',enabled=0").run();
        h.db.prepare("UPDATE preview_single_gifts SET paid_receipt='fixture',paid_at=created,enabled=0").run();
        const after=await a.read("spin");
        assert.ok(!after.spinNew&&!after.spin.available&&!after.spin.enabled);
        assert.ok(after.albumClosed&&!after.album);
        await toggle(2,true,409);await choose(1,"blue",true,409);
        assert.equal((await card(6)).album,null);await review({spinRevision:2,albumRevision:1},409);return;
      }
      if(scenario==="full-bag"){
        await fakeStop(0,"base~red");await toggle(1);
        const paid={...await numbers(),lines:[],selected:[{kind:"kit",id:"base",colors:["red"],n:1}]};
        cap(2);const p=await review({spinRevision:2,paid});assert.equal(p.item.id,"kit~base~red");
        cap(1);await review({spinRevision:2,paid},409);
        paid.selected[0].colors=["blue"];assert.equal((await review({spinRevision:2,paid})).kind,"mixed");
        cap(0);await review({spinRevision:2},409);assert.equal((await toggle(2,false)).spin.enabled,false);
        return;
      }
      if(scenario==="cards"){
        await card(1,a,422,h.cards[1]);await card(1,a,422,h.code);
        await a.read("card",{code:h.cards[0],design:0},400);
        await a.read("card",{code:h.cards[0],design:1,owner:"other"},400);
        assert.deepEqual((await a.read()).faces,[]);
        const code=h.cards[0].toLowerCase();
        const s=await card(1,a,200,code.slice(0,4)+"-"+code.slice(4));
        assert.deepEqual(s.faces,[1]);assert.deepEqual((await card(1)).faces,[1]);
        assert.equal(s.album,null);await b.account("register");await card(1,b,422);
        assert.deepEqual((await b.read()).faces,[]);await a.account("logout");await a.account("login");
        assert.deepEqual((await a.read()).faces,[1]);
        const {results}=h.db.prepare("SELECT * FROM preview_card_marks").all();
        assert.equal(results.length,1);
        assert.ok(h.cards.every(c=>!JSON.stringify(results).includes(c)));
        return;
      }
      if(scenario==="all-six"){
        await album(5);assert.equal((await a.read("album-retry")).album,null);
        const claims=await Promise.all(Array.from({length:5},()=>card(6)));
        for(const s of claims){
          assert.deepEqual(s.faces,[1,2,3,4,5,6]);
          assert.deepEqual(s.album,{color:"red",enabled:true,revision:1,available:true});
        }
        assert.equal(h.db.prepare("SELECT COUNT(*) n FROM preview_single_gifts").first().n,1);
        assert.equal(h.db.prepare("SELECT COUNT(*) n FROM preview_card_marks").first().n,6);
        assert.equal((await review({albumRevision:1})).total,650);
        assert.equal((await choose(1,"blue")).album.color,"blue");
        await choose(1,"red",true,409);await choose(2,"green",true,409);
        assert.equal((await review({albumRevision:2})).item.id,"new-squad-base~blue");
        assert.equal((await choose(2,"blue",false)).album.enabled,false);
        assert.equal((await card(6)).album.enabled,false);
        assert.equal((await a.read("album-retry")).album.enabled,false);
        assert.equal((await choose(3)).album.enabled,true);
        return;
      }
      if(scenario==="race"){
        await b.account("register");
        const results=await Promise.all([a,b].map(u=>u.post("card",{design:4,code:h.cards[3]})));
        assert.deepEqual(results.map(r=>r.status).sort(),[200,422]);
        const rest=await Promise.all([a.read(),b.read()]);
        assert.equal(rest.filter(s=>s.faces.includes(4)).length,1);
        assert.equal(h.db.prepare("SELECT COUNT(*) n FROM preview_card_marks").first().n,1);
        return;
      }
      if(scenario==="limits"){
        for(let i=0;i<16;i++)await card(1,a,422,"Z".repeat(8));
        await card(1,a,429);assert.deepEqual((await a.read()).faces,[]);
        assert.ok((await a.read("hold",{code:h.code,color:"red"})).gift.enabled);
        return;
      }
      if(scenario==="independent"){
        await fakeStop(40,"filo~redblk");await toggle(1);await album();
        const s=await a.read("hold",{code:h.code,color:"white"});
        assert.ok(s.spin.enabled&&s.album.enabled&&s.gift.enabled);
        assert.ok(!s.albumColors.includes("white")&&s.available.includes("white"));
        await choose(1,"white",true,409);
        const rev={revision:1,spinRevision:2,albumRevision:1};
        await review({revision:1},409);
        const multi=await review(rev);
        assert.equal(multi.shipping,null);assert.equal(multi.total,null);
        assert.deepEqual(multi.items.map(i=>[i.id,i.amount,i.quantity]),[["kit~filo~redblk",0,1],["new-squad-base~red",0,1],["new-squad-base~white",0,1]]);
        const paid=await numbers(),mixed=await review({...rev,paid});
        assert.equal(mixed.items.length,3);assert.equal(mixed.subtotal,paid.basis-Math.floor(paid.gross*5/100));
        assert.equal(mixed.shipping,599);assert.equal(mixed.total,mixed.subtotal+599);
        assert.equal(mixed.checkout,false);return;
      }
      if(scenario==="no-color"){
        await a.read("hold",{code:h.code,color:"white"});await album();
        await choose(1,"white",true,409);
        await a.read("change",{revision:1,color:"white",enabled:false});
        const s=await choose(1,"white");assert.ok(s.album.enabled&&!s.available.includes("white"));
        await a.read("change",{revision:2,color:"white",enabled:true},409);
        assert.equal((await review({albumRevision:2})).total,650);return;
      }
      if(scenario==="off"){
        delete h.env.M13_GIFT_CARDS_PREVIEW;
        assert.equal((await a.read()).cardsReady,false);await card(1,a,409);
        assert.ok((await a.read("spin")).spinNew);return;
      }
      // A saved legacy sign-in grant and the original odds-based spin persist
      // privately but neither alters the bag or the current red rehearsal.
      await a.read("welcome-change",{color:"blue",enabled:true,revision:1},404);
      const {createHmac}=await import("node:crypto");
      await a.read("hold",{code:h.code,color:"red"});
      const owner=h.db.prepare("SELECT owner FROM preview_single_gifts").first().owner;
      const mac=prefix=>createHmac("sha256",Buffer.from(JSON.parse(h.env.M13_GIFT_PREVIEW).key,"base64url")).update(prefix+":"+owner).digest("base64url");
      h.db.prepare("INSERT INTO preview_single_gifts(ticket,owner,grant_ref,color,variant,enabled,created,valid_until) SELECT ?,?,'fixture',color,variant,0,created,valid_until FROM preview_single_gifts")
        .bind(mac("signin-ticket:v1"),mac("signin-owner:v1")).run();
      h.db.prepare("UPDATE preview_single_gifts SET revision=2,enabled=1 WHERE grant_ref='fixture'").run();
      h.db.prepare("INSERT INTO preview_wheel_spins(owner,slot,prize,enabled,created,valid_until) SELECT ?,20,'clone~gray',1,created,valid_until FROM preview_single_gifts WHERE grant_ref='fixture'")
        .bind(mac("wheel:v1")).run();
      const old=await a.read();
      assert.ok(!Object.hasOwn(old,"welcome"));assert.equal(old.spin,null);
      await review({revision:1,welcomeRevision:2},400);
      await a.read("welcome-change",{revision:2,color:"blue",enabled:false},404);
      assert.equal((await review({revision:1})).total,650);
      const win=await a.read("spin");assert.equal(win.spin.slot,0);assert.ok(win.spinNew);
      assert.equal(h.db.prepare("SELECT COUNT(*) n FROM preview_wheel_spins").first().n,2);
      assert.equal(h.db.prepare("SELECT enabled FROM preview_single_gifts WHERE grant_ref='fixture'").first().enabled,1);
      await toggle(1);
      assert.deepEqual((await review({revision:1,spinRevision:2})).items.map(i=>i.id),["kit~base~red","new-squad-base~red"]);
    }finally{h.close()}
  });
}

test("The gift interface is server gated, separate from the printed album, hidden from main, available in owner rehearsal and contains no secrets",async()=>{
  const {giftHarness}=await import("./gift-fixture.mjs");
  const h=giftHarness(canonicalWorker,root);
  try{
    const route="?page=free-figures&lang=";
    for(const lang of ["es","en","pt"]){
      const html=await h.html(route+lang);
      assert.equal(unpack(html).setup.services.singleGift,true);
      for(const part of ["single-gift-code","data-free-gift","inputmode=\"numeric\"","card-album","data-sg-status",
          "Free Gift","Regalo gratis","Presente grátis","/api/preview-member/shop/single-gift/","m13p1-07-captain-1.jpg"]){
        assert.ok(html.includes(part),part);
      }
      for(const [,js] of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(js);
      assert.ok(!html.includes(h.code)&&!html.includes(h.verifier)&&!html.includes(JSON.parse(h.env.M13_GIFT_PREVIEW).key));
      assert.ok([...h.cards,...JSON.parse(h.env.M13_GIFT_CARDS_PREVIEW)].every(s=>!html.includes(s)));
      assert.doesNotMatch(html,/M13_GIFT_PREVIEW|M13_GIFT_CARDS_PREVIEW|preview_single_gifts|preview_card_marks|preview_wheel_spins|preview-figure-v1|grant_ref/);
      for(const part of ["data-prize-wheel","Sign in to spin","debug-spin","sg-card-code","sg-prize-modal","album-retry","sg-team-help","sg-team-message"])assert.ok(html.includes(part),part);
      assert.doesNotMatch(html,/Guaranteed win|Premio seguro|Prêmio garantido|sw-fixed/);
      assert.doesNotMatch(html,/Sign-in gift|!welcome-gift|welcome-change|data-welcome-color|welcomeRevision/);
    }
    const main=await canonicalWorker.fetch(new Request("https://m13-storefront.internal/?page=free-figures",
      {headers:{"X-M13-Shop-Edition":"shelves-2"}}),h.env,{});
    for(const headers of [sessionCookie,{}]){
      for(const q of ["","&qa=1"]){
        const r=await canonicalWorker.fetch(new Request(url+root+route+"en"+q,{headers}),h.env,{});
        const doc=await r.text();
        assert.equal(unpack(doc).setup.owner,!!headers.Cookie);
        assert.ok(doc.includes("single-gift-code")&&doc.includes("Sign in to claim")&&doc.includes("m13p1-07-captain-1.jpg"));
        assert.ok(!doc.includes(ticket));
        if(q)assert.deepEqual(unpack(doc).setup.services,{singleGift:true});
      }
    }
    for(const html of [await main.text(),await h.html(route+"es",{}),await h.html("?qa=1&design=A")])
      assert.doesNotMatch(html,/single-gift-code|data-free-gift|preview_single_gifts|singleGiftPanel|!single-gift|data-prize-wheel|sg-card-code|debug-win/);
    assert.equal(await h.html("?qa=1",{}).then(x=>x.includes("m13p1-07-captain-1.jpg")),true);
  }finally{h.close()}
});

test("The review homepage includes all live photo characters, horizontal browsing and only its own checkout",async()=>{
  const live=await (await storefront("/?lang=en&currency=USD",{"X-M13-Shop-Edition":"shelves-2"})).text();
  const roster=doc=>[...doc.matchAll(/^\{"key":"([\w-]+)","group":/gm)].map(m=>m[1]);
  assert.equal(roster(live).length,83);
  assert.doesNotMatch(live,/\/try\/legend-bag|free-figures/);
  assert.equal(unpack(live).setup.catalog.filter(p=>p.legendEdition&&p.type==="anime").length,4);
  assert.ok(live.includes("if(!query.trim()&&!family)filtered.push(...other);"));
  for(const [lang,currency] of [["en","USD"],["es","MXN"],["pt","EUR"]]){
    const res=await get(canonicalWorker,root+"?lang="+lang+"&currency="+currency);
    const html=await res.text();
    assert.equal(res.status,200);
    assert.deepEqual(roster(html),roster(live));
    for(const text of ["Straw Captain","m13p1-07-captain-1.jpg","strawberry captain","data-legends-submit",
       "grid-auto-flow:column!important","overflow-x:auto!important","pv-rail","/try/legend-bag","function fullBag("])assert.ok(html.includes(text),text);
    assert.ok(res.headers.get("Content-Security-Policy").includes(root+"/try/legend-bag"));
    assert.doesNotMatch(html,/const photoURL="\/api|\/api\/search-demand|data-ls-src|9l[\s-]?3d/i);
    assert.equal(unpack(html).setup.catalog.filter(p=>p.legendEdition&&p.type==="anime").length,4);
  }
});

test("The release and preview resolve the same five DSers variants, alone and in a mixed checkout",async()=>{
  const opts={"X-M13-Shop-Edition":"shelves-2","X-M13-Country":"US"};
  const live=await (await storefront("/?lang=en&currency=USD",opts)).text();
  assert.ok(unpack(live).setup.catalog.some(p=>p.id==="new-prototype-1006"));
  for(const [id,variant] of reviewItems){
    assert.ok(live.includes(id.split("~")[0])&&!live.includes(variant));
    const res=await get(canonicalWorker,nativeUrl(id+":1"));
    assert.equal(res.status,303);
    assert.equal(new URL(res.headers.get("Location")).pathname,"/buy/"+variant+":1");
    const published=await storefront("/try/shopify?lang=en&currency=USD&items="+id+":1",opts);
    assert.equal(published.status,303);
    assert.equal(published.headers.get("Location"),res.headers.get("Location"));
    assertCartConflict(await storefront("/try/shopify?lang=en&currency=USD&items="+id+"~red:1",opts));
    assertCartConflict(await get(canonicalWorker,nativeUrl(id+"~red:1")));
  }
  for(const stale of ["new-spartan-117","new-blue-dash","new-web-runner","new-skyline-sentinel","new-skyline-sentinel~18in","new-skyline-sentinel~red"]){
    assertCartConflict(await get(canonicalWorker,nativeUrl("new-ring-rush:1,"+stale+":1")));
  }
  const lines=reviewItems.map(([id])=>id+":1").join(",")+",new-prototype-1006~prototype:1";
  const res=await get(canonicalWorker,nativeUrl(lines).replace("USD","MXN").replace("lang=en","lang=es"));
  assert.equal(res.status,303);
  const dest=new URL(res.headers.get("Location"));
  assert.equal(dest.pathname,"/buy/"+reviewItems.map(([,v])=>v+":1").join(",")+",59998300831910:1");
  assert.equal(dest.searchParams.get("context/address_country"),"MX");
  assert.equal(dest.searchParams.get("context/language"),"es");
  assertCartConflict(await get(canonicalWorker,nativeUrl(lines+",new-not-a-product:1")));
  const result=await storefront("/try/shopify?lang=en&currency=USD&items="+encodeURIComponent(lines),opts);
  assert.equal(result.status,303);
  assert.equal(new URL(result.headers.get("Location")).pathname,dest.pathname);
});

test("Shopify language follows an explicit choice for orders, policies, the cart and an unavailable item",async()=>{
  const opts={"X-M13-Shop-Edition":"shelves-2"};
  const html=await (await storefront("/?lang=pt-BR",opts)).text();
  assert.match(html,/data-read-policy/);
  assert.match(html,/query StorePolicy/);
  assert.doesNotMatch(html,/pt-br\/(?:account|policies)/i);
  for(const [code,locale,notice] of [["pt","pt-BR","Alguns itens"],["es","es","Algunos artículos"],["en","en","Some items"]]){
    const route="/try/shopify?lang="+code+"&currency=USD&items=new-squad-base~red:1";
    const ok=await storefront(route,opts);
    assert.equal(ok.status,303);
    const target=new URL(ok.headers.get("Location"));
    assert.equal(target.searchParams.get("context/language"),locale);
    assert.equal(target.searchParams.get("context/address_country"),"US");
    const bad=await storefront(route+",new-squad-base~green:1",opts);
    assertCartConflict(bad);
    assert.equal(bad.headers.get("content-language"),locale);
    assert.ok((await bad.text()).startsWith(notice));
  }
});

test("Portuguese preferences never select a different market, edition, or product catalog",async()=>{
  const edition={"X-M13-Shop-Edition":"shelves-2","Accept-Language":"pt-BR,pt;q=0.9,en;q=0.8","X-M13-Country":"US"};
  const shop=async (q,extra={})=>unpack(await (await storefront("/?"+q,{...edition,...extra})).text());
  const original=await shop("lang=es&currency=MXN");
  assert.equal(original.lang,"es");
  assert.equal((await shop("lang=en")).lang,"en");
  for(const [query,market] of [["","USD"],["lang=pt&currency=MXN","MXN"],["lang=pt-BR&currency=EUR","EUR"],
    ["lang=PT_BR&currency=CLP","CLP"],["lang=pt-br&currency=PEN","PEN"],["lang=pt&currency=BRL","USD"]]){
    const data=await shop(query,query?{"Accept-Language":"en-US"}:{});
    assert.equal(data.lang,"pt");
    assert.equal(data.currency,market);
    assert.equal(data.ptBR.Red,"Vermelho");
    assert.equal(data.ptBR.Blue,"Azul");
    assert.equal(data.ptBR.Videos,"Vídeos");
    assert.equal(data.ptBR["Shop privacy"],"Privacidade da loja");
    assert.ok(!data.markets.includes("BRL"));
    for(const key of ["catalog","baseFormats","rates","promoEvents","memberRule"])assert.deepEqual(data.setup[key],original.setup[key]);
  }
});

test("Released shop serves the approved opening, six destinations and the original checkout data",async()=>{
  for(const query of ["?lang=en&currency=USD","?lang=es&currency=MXN"]){
    const old=unpack(await (await storefront("/"+query)).text());
    for(const route of ["shop","videos","faq","account","feedback","fan-clips","game","free-figures"]){
      const suffix="/"+query+"&page="+route+"&qa=1&version=combined";
      const r=await storefront(suffix,edition);
      assert.equal(r.status,200);
      const html=await r.text(),data=unpack(html);
      assert.equal(data.setup.publicStore,true);
      assert.ok(!data.setup.debugAvailable&&!data.setup.owner&&!data.setup.services);
      assert.equal(data.setup.previewMember,true);
      assert.deepEqual(data.setup.catalog,old.setup.catalog);
      assert.deepEqual(data.setup.rates,old.setup.rates);
      assert.deepEqual(data.events,old.events);
      assert.equal(data.currency,old.currency);
      assert.equal(data.lang,old.lang);
      assert.match(html,/function firstLook\(/);
      assert.match(html,/assembly-phone-start\.webp/);
      assert.match(html,/assembly-red-final\.webp/);
      assert.match(html,/function shopPages\(/);
      assert.match(html,/function storeHelp\(/);
      assert.match(html,/function storeTools\(/);
      assert.match(html,/function contactEditor\(/);
      assert.match(html,/function clipLesson\(/);
      assert.match(html,/function recoverOption\(/);
      assert.match(html,/Dummy 13 by soozafone/);
      assert.match(html,/CC BY 4\.0/);
      assert.doesNotMatch(html,/name="robots" content="noindex|free-figures|studio-mark|studioSections|game-action\.png|game-reward|#game|account-codes|Team codes|How gifts work|customerTools|cardGallery|\/api\/preview-member\/shop\/|m13:measurement/);
      assert.match(r.headers.get("content-security-policy"),/form-action 'none'/);
      for(const block of html.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(block[1]);
    }
    for(const item of ["new-squad-base~red:1","new-squad-base~blue:2","new-bogus~red:1"]){
      const path="/try/shopify"+query+"&items="+item;
      const a=await storefront(path),b=await storefront(path,edition);
      assert.equal(b.status,a.status);
      assert.equal(b.headers.get("location"),a.headers.get("location"));
      if(item.endsWith("~red:1")&&!item.includes("bogus"))assert.equal(b.status,303);
    }
  }
  for(const path of ["/?edition=orbit-1","/?page=game","/?page=free-figures&version=combined"]){
    const old=await storefront(path,{"X-M13-Shop-Edition":"preview"});
    assert.doesNotMatch(await old.text(),/function firstLook\(|studioSections/);
  }
});

test("Stars and their accessible bilingual labels are confined to the two development pages in preview",async()=>{
  for(const page of ["game","free-figures"]){
    const doc=await (await get(canonicalWorker,root+"?lang=es&currency=MXN&page="+page+"&qa=1")).text();
    assert.match(doc,/function studioSections\(/);
    assert.match(doc,/<sup class="studio-mark"[^>]*>\*<\/sup>/);
    assert.match(doc,/In development","En desarrollo/);
    assert.match(doc,/game-action\.png/);
    assert.match(doc,/Team codes & free figures/);
    assert.match(doc,/How gifts work/);
  }
});

test("The released asset proxy allows assembly media but rejects games, card fronts and service paths",async()=>{
  let calls=0;
  const env={ASSETS:{fetch:()=>{calls++;return new Response(null)}}};
  for(const method of ["GET","HEAD"]){
    for(const id of ["hero-assembly","hero-assembly-start","gray-assembly","assembly-phone","assembly-wide",
        "assembly-phone-start","assembly-wide-start","assembly-gray-final","assembly-red-final"]){
      const path="/assets/"+id+".webp?v=gaze8";
      assert.equal((await storefront(path,edition,{method},env)).status,200);
      assert.equal((await storefront(path,{}, {method},env)).status,404);
    }
    for(const path of ["/assets/game-action.png","/assets/game-figure.png","/assets/game-upgrades.png",
        "/assets/card-game.jpg","/assets/game-mystery-box.jpg","/assets/hero-duel.mp4","/api/preview-member/shop/rewards/status",
        ...[1,2,3,4,5,6].map(n=>"/assets/collection-0"+n+".webp")]){
      assert.equal((await storefront(path,edition,{method},env)).status,404);
    }
  }
  assert.equal(calls,18);
});

test("Released shelves include the complete customer catalog without private pages, QA tools or extra native stock",async()=>{
  const released={"X-M13-Shop-Edition":"shelves-2"};
  for(const q of ["?lang=en&currency=USD","?lang=es&currency=MXN&design=A&page=game&version=combined"]){
    const previous=unpack(await (await storefront("/"+q,edition)).text());
    const r=await storefront("/"+q,released);
    assert.equal(r.status,200);
    const doc=await r.text(),d=unpack(doc);
    assert.ok(d.setup.publicStore&&!d.setup.debugAvailable&&!d.setup.owner&&!d.setup.services);
    const manual=p=>/^new-ref-0[1-5]$/.test(p.id);
    assert.deepEqual(d.setup.catalog.filter(p=>!p.legendEdition&&!manual(p)&&(p.limit>0||p.id===d.setup.baseId))
      .map(p=>({...p,choices:p.choices.filter(c=>c.limit>0)})),previous.setup.catalog.filter(p=>!manual(p)));
    assert.equal(d.setup.catalog.filter(manual).length,5);
    for(const p of d.setup.catalog.filter(manual))assert.ok(p.limit===9&&p.choices.every(x=>x.limit===9));
    for(const t of ["function individualMerchant(","function fullBag(","data-legends-submit","function paymentUI(","function withIndividualChecks(","m13p1-","/api/selected-bag"])assert.ok(doc.includes(t),t);
    assert.doesNotMatch(doc,/Private preview|Vista privada|\/try\/photo-plan|\/references\/|data-ls-src|9l[\s-]?3d/i);
    for(const key of ["baseFormats","rates","promoEvents","memberRule"])assert.deepEqual(d.setup[key],previous.setup[key]);
    for(const id of ["squad-base","clone-8","spider-mech","filo-oscuro","dummy-9","action-stand-13"])
      assert.ok(d.setup.catalog.some(p=>p.id==="new-"+id));
    for(const feature of ["function firstLook(","function arrivalCollection(","function figurePlanner(","function roster(",
        "function storefrontAdapter(","/api/selected-bag","function storeTools(","CC BY 4.0","Boss Squad","Surprise Six","Glow Trio","Boss Collection"])
      assert.ok(doc.includes(feature),feature);
    assert.ok(!/free-figures|function game\(|developmentSections|studio-mark|game-action\.png|game-reward|account-codes|function layoutLab\(|name="robots" content="noindex/.test(doc));
    const csp=r.headers.get("content-security-policy");
    assert.ok(csp.includes("https://nmx7ht-xp.myshopify.com/api/2026-10/graphql.json;"));
    assert.ok(csp.includes("form-action 'none'"));
    for(const block of doc.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(block[1]);
  }
});
test("Released bag validates selections on the bound service and rejects unknown configurations",async()=>{
  const headers={"X-M13-Shop-Edition":"shelves-2","Content-Type":"application/json",Origin:"https://mision13.com"};
  const send=(data,h={})=>storefront("/api/selected-bag",{...headers,...h},{method:"POST",body:JSON.stringify(data)});
  const setup=unpack(await(await storefront("/?lang=en&currency=USD",headers)).text()).setup;
  const price=setup.catalog.find(p=>p.id==="new-action-stand-13").prices[0];
  const gross=Math.round(guestCampaignRegular(price,2)*100);
  const basis=gross-setup.promoEvents.filter(p=>Date.parse(p.startUtc)<=Date.now()&&Date.parse(p.endUtc)>Date.now())
    .reduce((sum,p)=>sum+Math.floor(gross*p.pct/100),0);
  const selected=[{kind:"kit",id:"stand",colors:["black"],n:1}],bag={selected,lines:[],lang:"en",currency:"USD",gross,basis};
  const valid=await send(bag);
  assert.equal(valid.status,200);
  assert.equal(valid.headers.get("Cache-Control"),"no-store");
  const {plan}=await valid.json();
  assert.equal(plan.manual[0].sku,"M13-PICK-KIT-STAND-BLACK");
  assert.equal(plan.basis,basis);
  assert.equal((await send({...bag,basis:0})).status,409);
  assert.equal((await send({...bag,email:"invalid"})).status,409);
  assert.notEqual((await send(bag,{Origin:"https://preview.mision13.com"})).status,200);
  assert.notEqual((await send(bag,edition)).status,200);
});

test("public shop uses anonymous totals with separate QA and supports earlier consented pages",async()=>{
  const {disposableDB}=await import("./preview-sqlite.mjs");
  const {default:brand}=await import("../../worker.js");
  const {openingSummary}=await import("../../_preview_src/opening-counts.mjs");
  const db=disposableDB(),inner={OPENING_DB:db};
  const env={STOREFRONT:{fetch:r=>canonicalWorker.fetch(r,inner,{})}};
  const get=async(path="",headers={})=>brand.fetch(Object.assign(new Request("https://mision13.com/"+path,
    {headers:{"User-Agent":"Mozilla/5.0",...headers}}),{cf:{country:"MX"}}),env,{});
  try{
    for(const [uri,headers,expected] of [
      ["?lang=es&currency=MXN",{},"/api/opening-counts"],["catalog/?lang=en&currency=USD",{},"/api/opening-counts"],
      ["?qa=1&introQA=1",{},"/api/opening-counts-qa"],["?qa=1",{},null],["?test",{},null],
      ["?page=account",{},"search-only"],["?page=feedback",{},"search-only"],["?staff=1",{},null],["",{DNT:"1"},null],
      ["",{"Sec-GPC":"1"},null],["",{"X-M13-QA":"1"},null]]){
      const page=await get(uri,headers);
      assert.equal(page.status,200,uri);
      const body=await page.text();
      if(!expected){assert.ok(!body.includes("intro-choice"),uri);continue}
      // These pages report submitted searches, never page counts.
      if(expected==="search-only"){assert.ok(body.includes('"searchOnly":true')&&body.includes('"/api/search-demand"'),uri);continue}
      assert.ok(!body.includes('"searchOnly":true'),uri);
      assert.ok(body.includes('"'+expected+'"')&&body.includes("page-counts-v1")&&body.includes("function buttonRanges")&&body.includes('"touch":true')&&!/agrupa cuatro toques/.test(body)&&
        !body.includes("m13-intro-v3-")&&!body.includes("opt-in-v3"),uri);
      assert.ok(page.headers.get("Content-Security-Policy").includes("connect-src 'self'"));
      assert.ok(body.includes("new-kit-")&&body.includes('api.shopSignal("configured"')&&body.includes('resultSignal("ready")'));
      for(const block of body.matchAll(/<script nonce="[^"]+">([^]*?)<\/script>/g))new Function(block[1]);
    }
    assert.equal((await openingSummary(inner)).find(r=>r.lane==="qa").steps.opted,0);
    const now=Date.now(),body=JSON.stringify({v:3,cohort:Math.floor(now/86400000),slot:Math.floor(now/600000),nonce:crypto.randomUUID(),
      mask:1,shop:1,items:[],flow:0});
    const send=(kind,payload)=>brand.fetch(Object.assign(new Request("https://mision13.com/api/opening-counts-qa",{method:"POST",body:payload,headers:{
      "User-Agent":"Mozilla/5.0","Sec-Fetch-Site":"same-origin",Origin:"https://mision13.com",
      "X-M13-Opening":kind,"Content-Type":"application/json","Content-Length":String(payload.length)}}),{cf:{country:"MX"}}),env,{});
    assert.equal((await send("opt-in-v3",body)).status,403);
    assert.equal((await send("button-ranges-v1","[0,0,0,0,4]")).status,403);
    assert.equal((await send("page-counts-v1","[1,1,0,[]]")).status,204);
    const report=await openingSummary(inner);
    assert.equal(report.find(r=>r.lane==="pageQA"&&r.days===30).steps.opted,1);
    assert.equal(report.find(r=>r.lane==="qa"&&r.days===30).steps.opted,0);
    assert.equal(report.find(r=>r.lane==="lab").steps.opted,0);
    assert.equal(report.find(r=>r.lane==="shop").steps,null);
  }finally{db.close()}
});
