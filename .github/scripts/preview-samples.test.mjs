import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash,randomBytes} from "node:crypto";
import primary from "../../_preview_src/worker.js";
import {renderFirstDrop} from "../../_preview_src/first-drop.mjs";

const url="https://preview.mision13.com";
const get=(worker,path,headers={})=>worker.fetch(new Request(url+path,{headers}),{},{});
const unpack=page=>JSON.parse(page.match(/id="drop-data">([^<]+)<\/script>/)[1]);
const fake=n=>String(11000000000000+n);
const session={v:1,r:randomBytes(32).toString("base64url"),colors:[1,2,3,4,5,6].map(fake),
  records:[7,8,9,10].map(i=>[fake(100+i),fake(200+i)]),pack:fake(11)};
const code=s=>"data:text/javascript;base64,"+Buffer.from(s).toString("base64");
const read=n=>readFileSync(new URL("../../_preview_src/"+n,import.meta.url),"utf8");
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
  const cases=[["USD","US",1987,599],["MXN","MX",369,119],["EUR","ES",1799,499],["CLP","CL",17242,6000],["PEN","PE",6367,2000]];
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
test("Only in-stock SKUs are included in a mixed bag. Held stock cannot redirect or be billed on its own",async()=>{
  for(const key of ["new-clone-8~black","new-squad-base~red","new-bastion-knights","new-hoodie~black","new-assembled~green","new-figure-kit~pick.red.red.red.red.red.red","new-ref-01","new-ref-02~grey","new-ref-05","new-joint-kit"]){
    const q=quote([key,1],["new-trail-bike",1]);
    assert.equal(q.items,"new-trail-bike:1",key);
    assert.equal(q.blocked[0].key,key);
    assert.equal(q.total,4499);
    assert.equal((await get(routed,nativeUrl(key+":1"))).status,404);
    const mixed=await get(routed,nativeUrl(key+":1,new-trail-bike:1"));
    assert.equal(mixed.status,303);
    assert.equal(new URL(mixed.headers.get("location")).pathname,"/buy/"+fake(520)+":1");
    assert.equal((await get(routed,sampleCartUrl(key+":1"))).status,404);
  }
  for(const color of ["gray","yellow","red","blue"]){
    const bag=quote(["new-clone-8~"+color,1]);
    assert.equal(bag.subtotal,3112);
    const res=await get(routed,nativeUrl(bag.items));
    assert.equal(new URL(res.headers.get("location")).pathname,"/buy/"+catalog["clone-8"].variants[color]+":1");
  }
  for(const qs of ["lang=es&items=new-trail-bike:1","lang=en&currency=CAD&items=new-trail-bike:1","lang=en&lang=es&items=new-trail-bike:1","lang=es&currency=MXN&items=new-trail-bike:1&price=1","lang=es&currency=MXN&items=new-capsule-03~single:1"]){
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
  for(const unsafe of ["new-assembled~green:1","new-no-such-item:1","new-joint-kit:1","new-trail-bike:2,new-trail-bike:1",fake(230)+":1","new-trail-bike:0","new-multicolor~notvalid:1"]){
    assert.equal((await get(routed,nativeUrl(unsafe))).status,404);
  }
});
