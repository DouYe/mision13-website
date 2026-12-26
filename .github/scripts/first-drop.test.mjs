import test from "node:test";
import assert from "node:assert/strict";
import preview,{listingNotes} from "../../_preview_src/worker.js";
import {firstDropItems,resolveDropOption,combinedPreview,renderFirstDrop,offerEvents,quoteUnit} from "../../_preview_src/first-drop.mjs";

const base="https://preview.mision13.com/";
test("Both previews default to the 18 photo listings only and retain the same deep links",()=>{
  const ids=firstDropItems().map(p=>p.id);
  assert.equal(new Set(ids).size,18);
  for(const mobile of [false,true]){
    const doc=renderFirstDrop("example",new URL(base+"?lang=es&currency=MXN"),"US","en",mobile);
    const data=JSON.parse(doc.match(/id="drop-data">([^<]+)<\/script>/)[1]);
    assert.equal(data.currency,"MXN");
    assert.equal(data.lang,"es");
    assert.deepEqual(data.items.map(p=>p.id),ids);
    assert.doesNotMatch(doc,/aliexpress|alibaba|nextsmartship|\bdsers\b|\bSUP-\d+|\/api\/|<form|<input|squad-base|pack-trio-rgb|new-robot-keychain|new-transform-kit|new-sorcerer|new-sentinel/i);
    for(const p of data.items){
      assert.ok(p.photo&&p.photo.includes('drop-photo-')&&!p.diagram);
      if(p.prices)assert.ok(p.prices.length===5 && p.prices.every(v=>v>0 && Number.isFinite(v)));
      if(p.photo)assert.ok(p.photo.startsWith(mobile?"/catalog/assets/drop-":"/assets/drop-"));
    }
  }
});
test("Marketplace product links exist only on the preview origin, exclusively inside product details",()=>{
  const link="https://www.aliexpress.us/item/1234567890123456.html";
  const cfg={"figure-kit":link,"mono-3pack":link,"trail-bike":link+"?extra=1","x":'https://example.org/','evil':link+'"><x>'};
  const url=new URL(base+"?lang=es&currency=MXN");
  const notes=listingNotes(url,cfg);
  assert.deepEqual(Object.keys(notes),["new-figure-kit","new-mono-3pack"]);
  for(const key of Object.keys(notes))for(const lang of ["en","es"]){
    const s=notes[key][lang];
    assert.ok(s.includes('href="'+link+'"') && s.includes('target="_blank"') && s.includes('noopener noreferrer nofollow') && s.includes('referrerpolicy="no-referrer"'));
    assert.ok(s.includes(lang==="es"?"Original en AliExpress":"Original on AliExpress"));
  }
  const doc=renderFirstDrop("fixture",url,"US","en",false,notes);
  const data=JSON.parse(doc.match(/id="drop-data">([^<]+)<\/script>/)[1]);
  assert.equal(data.items.filter(p=>p.note).length,2);
  assert.doesNotMatch(doc.split('id="drop-data">')[0],/aliexpress/i);
  const forbid=/aliexpress|alibaba|data-review-only|1234567890123456/i;
  for(const target of ["https://mision13.com/?version=first&preview=1","https://www.mision13.com/catalog/","https://mision13.com/private-testing/example","https://preview.mision13.com.example.org/",base+"?version=combined","http://preview.mision13.com/"]){
    const other=new URL(target);
    assert.equal(listingNotes(other,cfg),null);
    assert.doesNotMatch(renderFirstDrop("fixture",other,"US","en",false,notes),forbid);
  }
  assert.doesNotMatch(renderFirstDrop("fixture",url,"US","en",true,notes),forbid);
  assert.equal(listingNotes(url,null),null);
  assert.equal(listingNotes(new URL(base+"other"),cfg),null);
});

test("Only an unambiguous combined selection loads the full catalog",async()=>{
  for(const q of ["","?version=first","?version=combined&version=first","?combined","?version=unknown"]){
    assert.equal(combinedPreview(new URL(base+q)),false);
    const r=await preview.fetch(new Request(base+q),{},{});
    assert.equal(r.status,200);
    assert.match(r.headers.get("Content-Security-Policy"),/connect-src 'none'/);
    assert.match(r.headers.get("X-Robots-Tag"),/noindex/);
    assert.match(await r.text(),/data-version="first"/);
  }
  const r=await preview.fetch(new Request(base+"?version=combined&lang=en"),{ASSETS:{fetch:async()=>new Response("full catalog",{headers:{"Content-Type":"text/html"}})}},{});
  assert.equal(await r.text(),"full catalog");
  assert.equal((await preview.fetch(new Request(base,{method:"HEAD"}),{},{})).body,null);
  assert.equal((await preview.fetch(new Request(base,{method:"POST"}),{},{})).status,405);
});

test("Shared promotions round once per discount and respect simulated signup eligibility",()=>{
  const list=firstDropItems();
  const markets={USD:{dec:2},MXN:{dec:0}};
  const data={markets,emailSignupPct:5};
  for(const [slug,usd,usdFirst,mxn,mxnFirst] of [
    ["figure-kit",19.87,18.55,369,344],["motion-trio",39.74,37.09,729,680],
    ["random-6pack",78.74,73.49,1449,1352],["motion-stand",16.87,15.75,309,288],
  ]){
    const [USD,MXN]=list.find(p=>p.id==="new-"+slug).prices;
    const prod={regular:{USD,MXN},promoMarkets:["USD","MXN"]};
    for(const [currency,v,first] of [["USD",usd,usdFirst],["MXN",mxn,mxnFirst]]){
      for(const state of ["signed_out","pending","redeemed","qualifying"]){
        const q=quoteUnit(prod,currency,offerEvents,state,data);
        assert.equal(q.finalPrice,state==="qualifying"?first:v,slug+" "+currency+" "+state);
        assert.equal(q.totalPct,state==="qualifying"?30:25);
        assert.equal(quoteUnit(prod,currency,[],state,data).finalPrice,prod.regular[currency]);
      }
    }
  }
});
test("All 18 product sheets carry bilingual specifications, consistent prices and language-safe media",()=>{
  for(const p of firstDropItems()){
    assert.equal(p.spec.length,6);
    assert.ok(p.spec.every(v=>typeof v==="string"&&v.trim()));
    assert.ok(p.prices.every(v=>Number.isFinite(v)&&v>0));
    assert.doesNotMatch(JSON.stringify(p),/\p{Script=Han}/u);
    for(const {prices:q} of p.choices) assert.ok(q.length===5&&q.every(v=>v>0));
  }
});

test("The worker binds each selectable option exactly once, without exposing references",()=>{
  const items=firstDropItems(),index={};
  let seq=10000000000000;
  for(const p of items){
    const slug=p.id.slice(4);
    const opts=p.choices.length?p.choices:[{code:"default"}];
    index[slug]={product:String(++seq),variants:Object.fromEntries(opts.map(c=>[c.code,String(++seq)]))};
  }
  index["figure-kit"].product=index["mono-3pack"].product;
  assert.equal(Object.values(index).flatMap(p=>Object.values(p.variants)).length,30);
  for(const [slug,v] of Object.entries(index))for(const [op,id] of Object.entries(v.variants)){
    assert.deepEqual(resolveDropOption(slug,op,index),{product:v.product,variant:id,checkout:false});
    assert.equal(resolveDropOption(slug,"__proto__",index),null);
  }
  assert.equal(resolveDropOption("diy","default",index),null);
  assert.ok(!items.some(p=>["new-diy","new-joint-kit"].includes(p.id)));
  const shopper=firstDropItems(false,index);
  assert.equal(shopper.length,18);
  assert.ok(shopper.every(p=>p.linked));
  assert.doesNotMatch(JSON.stringify(shopper),/\d{13}|admin\.shopify|myshopify\.com|\.aliexpress/);
  delete index.multicolor.variants["3"];
  assert.ok(!firstDropItems(false,index).some(p=>p.id==="new-multicolor"));
  assert.equal(firstDropItems(false,{}).length,0);
  assert.ok(!items.some(p=>["new-red-figure","new-bastion-knights"].includes(p.id)));
  assert.equal(resolveDropOption("red-figure","default",index),null);
  assert.equal(resolveDropOption("bastion-knights","default",index),null);
});
test("Source images and pack size labels follow the supplier options",()=>{
  const rows=firstDropItems(true);
  for(const r of rows){
    assert.ok(r.photos.every(f=>f.startsWith("/catalog/assets/drop-photo-")));
    for(const o of r.choices)assert.ok(o.photo.startsWith("/catalog/assets/drop-photo-"));
  }
  const find=slug=>rows.find(i=>i.id==="new-"+slug);
  assert.deepEqual(find("multicolor").choices.map(c=>c.code),["2","3","9"]);
  assert.deepEqual(find("hoodie").choices.map(c=>c.code),["black","red"]);
  assert.match(find("motion-trio").subtitle.es,/al azar/);
  assert.match(find("robot-dog").subtitle.es,/solo el perro/);
  assert.match(find("black-bases").title.en,/Black/);
  assert.match(find("black-bases").spec[1],/rectangulares/);
});

test("All 216 custom trios resolve to exactly three correct individual kits without enabling orders",()=>{
  const colors=firstDropItems().find(p=>p.id==="new-figure-kit").choices.map(c=>c.code);
  assert.equal(colors.length,6);
  const product="10000000000000";
  const kits=Object.fromEntries(colors.map((c,i)=>[c,String(10000000000100+i)]));
  const idx={"mono-3pack":{product,variants:{mono:"10000000000200",mix:"10000000000201"}},"figure-kit":{product,variants:kits}};
  for(const a of colors)for(const b of colors)for(const c of colors){
    const chosen=[a,b,c],code="pick."+chosen.join(".");
    const r=resolveDropOption("mono-3pack",code,idx);
    assert.equal(r.checkout,false);
    assert.deepEqual(r.components.flatMap(x=>Array(x.quantity).fill(x.variant)).sort(),chosen.map(k=>kits[k]).sort());
    assert.equal(r.components.length,new Set(chosen).size);
  }
  for(const bad of ["pick.red.blue","pick.red.blue.gold","pick.red.blue.white.black","pick.red.blue.__proto__","pick.red..white","default"]){
    assert.equal(resolveDropOption("mono-3pack",bad,idx),null);
  }
  delete kits.red;
  assert.equal(resolveDropOption("mono-3pack","pick.red.white.blue",idx),null);
  idx["figure-kit"].product="10000000000115";
  assert.equal(resolveDropOption("mono-3pack","pick.blue.white.gray",idx),null);
});

test("With only the old mono preset the color picker stays visual and unbound variants fail closed",()=>{
  const trio={product:"10000000000001",variants:{mono:"10000000000002"},previewColors:true};
  const old={"mono-3pack":trio};
  const cards=firstDropItems(false,old);
  assert.deepEqual(cards.map(s=>s.id).sort(),["new-figure-kit","new-mono-3pack"]);
  assert.ok(cards.every(s=>!s.linked));
  assert.equal(resolveDropOption("mono-3pack","mono",old).variant,trio.variants.mono);
  assert.equal(resolveDropOption("mono-3pack","mix",old),null);
  assert.equal(resolveDropOption("mono-3pack","pick.blue.blue.gray",old),null);
  assert.equal(resolveDropOption("figure-kit","blue",old),null);
  delete trio.variants.mono;
  assert.equal(firstDropItems(false,old).length,0);
});

test("The seller's set includes the rider, and build and color constraints stay visible",()=>{
  const items=firstDropItems();
  const item=s=>items.find(p=>p.id==="new-"+s);
  assert.match(item("trail-bike").spec[0],/rider/);
  assert.match(item("trail-bike").spec[1],/piloto/);
  assert.doesNotMatch(JSON.stringify(item("trail-bike")),/bike only|sold separately|1:12|solo la moto|por separado/i);
  assert.match(item("mono-3pack").spec[2],/assembly required/);
  assert.match(item("multicolor").spec[3],/armado/);
  assert.deepEqual(item("mono-3pack").choices.map(x=>x.code),["mono","mix"]);
  assert.equal(new Set(item("figure-kit").choices.map(c=>c.photo)).size,6);
  const html=renderFirstDrop("example",new URL(base));
  new Function(html.split('<script nonce="example">').at(-1).split('</script>')[0]);
});
