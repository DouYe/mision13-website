import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptSelection,bindSwipes,characterRows,colorPlan,compareFigures,figurePlanner,horizontalStep,selectionShelves,sorcererEditions,detailClock,saleTime,saleStrip} from "../../_preview_src/catalog-select.mjs";
import {withShopPages,arrivalCollection} from "../../_preview_src/preview-pages.mjs";

const src=readFileSync(new URL("../../_preview_src/first-drop.mjs",import.meta.url),"utf8").replaceAll("\r\n","\n");
const start=src.slice(src.indexOf("function start(quote,"),src.indexOf("const cartLayoutStyles=")).trim();
const build=publicStore=>withShopPages({setup:{canonical:true,publicStore,catalog:[]},client:"api=>({})",styles:""},{},publicStore);

test("The emitted controller mounts the phone roster only in preview and keeps the commercial paths",()=>{
  const live=build(true),lab=build(false),base=live.adaptCatalog(start),code=lab.adaptCatalog(start);
  assert.doesNotMatch(base+live.styles+live.client,/m13-roster|rosterOption|data-edition|shelf-index/);
  for(const feature of ["rosterOption:","function characterRows(","if(a.edition)","if(a.rosterFinish","function singleEdition("])assert.ok(code.includes(feature),feature);
  for(const feature of ["function roster(","function horizontalStep(","dataset.edition===choice","shelf-index","data-catalog-kit","prefers-reduced-motion","function firstLook("])assert.ok(lab.client.includes(feature),feature);
  for(const [first,last] of [["const lineLimit=","const family="],["function quoteItem(","function controls("],["function offerBox(","function login("],["function planBag(","function labelFullChoices("],["if(a.add||a.less){",'if("back" in a)']]){
    const section=text=>text.slice(text.indexOf(first),text.indexOf(last,text.indexOf(first)));
    assert.ok(base.includes(first)&&base.includes(last),first);
    assert.equal(section(code),section(base));
  }
  new Function("return ("+code+")");
  new Function("return ("+lab.client+")");
  assert.equal(adaptSelection("function start(){}"),"function start(){}");
  assert.equal(selectionShelves("function view(){}"),"function view(){}");
});
test("Only mapped character choices with a photo and positive line limit receive direct keys, in source order",()=>{
  const p={id:"new-ref-02",type:"anime",formatChoice:true,
    choices:["dark","grey","black","black1","split"].map(code=>({code,photo:code+".jpg"}))};
  const get=(parent,code)=>parent===p&&code!=="black"?1:0;
  assert.deepEqual(characterRows(p,get).map(row=>row.id),["new-ref-02~dark","new-ref-02~grey","new-ref-02~black1","new-ref-02~split"]);
  assert.deepEqual(characterRows(p,()=>0),[]);
  p.choices[0].photo="";
  assert.equal(characterRows(p,get)[0].character.photo,"grey.jpg");
  for(const invalid of [{id:"new-clone-8"},{id:"new-squad-base"},{type:"packs"},{formatChoice:false}])assert.equal(characterRows({...p,...invalid},()=>1),null);
  assert.equal(characterRows({...p,choices:Array.from({length:100},(_,i)=>({code:"k"+i,photo:i+".jpg"}))},()=>1).length,100);
});
test("The stage tracks one horizontal gesture only, with no vertical page or multi-touch interception",()=>{
  const listeners={},moves=[];
  bindSwipes({addEventListener:(name,f,options)=>{listeners[name]=f;if(name!=="click")assert.equal(options.passive,true)}},s=>moves.push(s),horizontalStep);
  const touch=(name,x,y,extra={})=>listeners[name]({pointerId:5,button:0,isPrimary:true,clientX:x,clientY:y,...extra});
  const start=()=>touch("pointerdown",110,110);
  start();touch("pointerup",120,108);
  start();touch("pointerup",55,50);
  start();touch("pointermove",120,128);touch("pointerup",200,128);
  start();touch("pointercancel",40,110);touch("pointerup",40,111);
  start();touch("pointerdown",20,110,{pointerId:8,isPrimary:false});touch("pointerup",30,111);
  assert.deepEqual(moves,[]);
  start();touch("pointerup",65,111);touch("pointerup",50,111);
  let stop=0;
  const click=n=>listeners.click({detail:n,preventDefault(){stop++},stopImmediatePropagation(){stop++}});
  click(0);assert.equal(stop,0);
  click(1);click(1);assert.equal(stop,2);
  start();touch("pointerup",151,106);
  assert.deepEqual(moves,[1,-1]);
});

test("One Sorcerer family retains exact eligible keys and excludes Shadow Summoner in either language",()=>{
  const pool=[
    {id:"new-ref-01",type:"anime",choices:[],photo:"original.jpg"},
    {id:"new-ref-02",type:"anime",formatChoice:true,choices:["grey","black","black1","split","dark"].map(code=>({code,photo:code+".jpg"}))}
  ];
  for(const tr of [a=>a,(a,b)=>b]){
    const rows=sorcererEditions(pool,()=>4,tr);
    assert.deepEqual(rows.map(x=>x.id),["new-ref-02~grey","new-ref-02~black","new-ref-02~black1","new-ref-02~split","new-ref-01"]);
    assert.equal(new Set(rows.map(x=>x.label)).size,5);
    for(const row of rows)assert.equal(row.photo,(row.code||"original")+".jpg");
    assert.equal(sorcererEditions(pool,()=>0,tr).length,0);
    assert.deepEqual(sorcererEditions(pool,(p,c)=>Number(c==="black1"),tr).map(x=>x.id),["new-ref-02~black1"]);
    assert.equal(sorcererEditions([{...pool[0],separateTab:true}],()=>4,tr).length,0);
  }
  const normal=build(false),publicView=build(true);
  assert.match(normal.client,/classList.add\("shelf-grid"\)/);
  const cardCode=normal.adaptCatalog(start);
  assert.match(cardCode,/if\(a.styleKey\)/);
  assert.match(cardCode,/const lineName=styleOf\(p,size\)\?\.title\|\|p\.title\[l\]/);
  for(const label of ["Add one ","Remove one "])assert.ok(cardCode.split('tr("'+label+'"')[1].split("\n")[0].includes("+lineName"));
  assert.doesNotMatch(publicView.adaptCatalog(start)+publicView.client+publicView.styles,/sorcerer-styles|sorcererEditions|detailClock|offer-expiry/);
});

test("Only real seasonal deadlines share a ticking detail price. Membership alone has no countdown",()=>{
  const decorate=new Function("document","return ("+detailClock+")")({createElement:()=>({append(clock){this.clock=clock}})});
  const times=["2027-01-03T18:51:00Z","2027-01-04T18:51:00Z"];
  function run(ends,now=0){
    const clocks=ends.map(end=>({dataset:{end},parentElement:{classList:{add(){}}},remove(){this.removed=true},setAttribute(){}}));
    const box={querySelector:()=>({}),querySelectorAll:()=>clocks,classList:{add(){}},prepend(price,bar){this.bar=bar}};
    decorate({querySelector:()=>box},a=>a,now);return {bar:box.bar,clocks};
  }
  const same=run([times[0],times[0]]);
  assert.equal(same.bar.clock.dateTime,times[0]);
  assert.ok(same.clocks.every(c=>c.removed));
  const separate=run([...times].reverse());
  assert.equal(separate.bar.clock.dateTime,times[0]);
  assert.ok(!separate.clocks[0].removed);
  for(const dates of [[],["bad"],[times[0]]])assert.equal(run(dates,Date.parse(times[0])).bar,undefined);
});

test("Preview clock counts total remaining hours with no rollover or extension",()=>{
  const now=Date.parse("2026-12-30T00:00:00Z");
  const iso=offset=>new Date(now+offset*1000).toISOString();
  const ev={name:{en:"Sale"},pct:15,startUtc:iso(-360),endUtc:iso(106*3600+59)};
  const countdown=end=>saleTime(end,now);
  assert.equal(countdown(ev.endUtc),"106:00:59");
  assert.equal(saleTime(ev.endUtc,now+1000),"106:00:58");
  assert.equal(countdown(iso(86400)),"24:00:00");
  assert.equal(countdown(iso(0.1)),"00:00:01");
  assert.equal(countdown(iso(-2)),"00:00:00");
  assert.equal(countdown("no date"),"");
  assert.equal(saleStrip([ev],a=>a,countdown,Date.parse(ev.endUtc)),"");
  assert.equal(saleStrip([{...ev,startUtc:iso(1)}],a=>a,countdown,now),"");
  assert.equal(saleStrip([],a=>a,countdown,now),"");
  assert.match(saleStrip([ev,ev],(a,b)=>b,countdown,now),/La oferta termina en.*106:00:59/);
  assert.match(saleStrip([ev,{...ev,endUtc:iso(60)}],a=>a,countdown,now),/Next offer ends in.*00:01:00/);
  const preview=build(false),live=build(true);
  const script=preview.adaptCatalog(start);
  assert.match(script,/function saleTime\(/);
  assert.match(script,/strip.id="catalog-sale"/);
  assert.doesNotMatch(script,/Math.floor\(seconds\/86400\)/);
  assert.doesNotMatch(live.adaptCatalog(start)+live.styles,/catalog-sale|function saleTime\(/);
  assert.match(preview.styles,/repeat\(auto-fill,minmax\(min\(224px,100%\),1fr\)\)/);
  assert.match(preview.styles,/grid-template-rows:auto;grid-auto-flow:column;grid-auto-columns:min\(77vw,316px\)/);
  assert.doesNotMatch(preview.client,/querySelector\("\.shelf-controls"\)\?\.remove/);
});

test("Only the preview can request a verified Shopify handoff for selected sets",()=>{
  const preview=build(false),live=build(true);
  assert.match(preview.adaptCatalog(start),/mountPlanner\?\.\(p,selection,/);
  assert.match(preview.client,/core\.isDebug\(\)\?\[\]:planner\.cards\(\)/);
  assert.match(preview.client,/v\.code==="9"/);
  assert.match(preview.client,/bill\.combo\?planner.checkout\(bill\):core.shopLink\(bill\)/);
  assert.match(preview.adaptCatalog(start),/restore\(state.configured\)/);
  assert.match(preview.adaptCatalog(start),/planner\?\.combine\(bill\)/);
  const summary=script=>script.slice(script.indexOf("function summary(){"),script.indexOf("const testNote=",script.indexOf("function summary(){")));
  assert.equal(summary(preview.adaptCatalog(start)),summary(live.adaptCatalog(start)));
  assert.equal(preview.adaptCatalog(start).match(/displayBill\(\)/g).length,4);
  assert.match(preview.styles,/data-arrival=base[^\n]+\.arrival-image/);
  assert.match(preview.styles,/\.mix-n7 button:nth-child\(4\)\{grid-column:1\/span 2/);
  assert.match(preview.client,/planner\.arrival\(modal,slug,selection\(p\).key\)/);
  assert.equal(preview.client.split("function arrivalCollection(").length,2);
  assert.doesNotMatch(live.client+live.styles+live.adaptCatalog(start),/mix-compare|mix-launch|figurePlanner|mountPlanner|data-mix-|compareFigures/);
  assert.doesNotMatch([figurePlanner,colorPlan,compareFigures].join(""),/data-(?:add|detail|size|pick|checkout|count|slot|bag|wish)=|localStorage|sessionStorage|sample\b|<form\b/i);
  assert.match(String(figurePlanner),/\/try\/selected-bag/);
  assert.match(String(figurePlanner),/credentials:"omit",redirect:"error"/);
  assert.doesNotMatch(live.client+live.adaptCatalog(start),/selected-bag|data-mix-checkout/);
  assert.doesNotMatch(String(figurePlanner),/Estimate only|Solo estimación|Keep on this page|Not applied at checkout|Translucent Duo/);
  assert.match(String(figurePlanner),/data-mix-add/);
  assert.match(String(figurePlanner),/reviewBag\(\)/);
});

test("All 18 figure finishes in either language keep their exact images through repeated picks and resizing",()=>{
  for(const tr of [(en,es)=>en,(en,es)=>es]){
    const families=arrivalCollection(tr),snapshot=JSON.stringify(families);
    const p=colorPlan(families);
    assert.equal(p.current.count,3);
    assert.deepEqual(p.sizes,[2,3,6,9]);
    assert.equal(p.models.flatMap(m=>m.colors).length,18);
    p.resize(9);
    for(const model of p.models)for(const c of model.colors){
      p.choose(8,model.slug,c.key);p.choose(1,model.slug,c.key);
      assert.equal(p.read(8).color.image,c.image);
      assert.equal(p.read(1).color.label,c.label);
      p.resize(2);p.choose(8,"stand","black");p.resize(6);p.resize(9);
      assert.equal(p.read(8).color.image,c.image);
      assert.equal(p.read(0).color.key,"red");
    }
    const prior=JSON.stringify(p.current),copy=colorPlan(families,p.current);
    copy.choose(0,"clone","gray");copy.resize(2);
    assert.equal(JSON.stringify(p.current),prior);
    copy.choose(0,"clone","green");copy.resize(19);copy.choose(0,"stand","black");
    assert.equal(copy.current.count,2);assert.equal(copy.read(0).color.key,"gray");
    assert.equal(JSON.stringify(families),snapshot);
  }
});

test("Offer halves the already-discounted second and third figure, including the member price",()=>{
  const us=Object.freeze({regular:26.49,finalPrice:19.88});
  assert.deepEqual(compareFigures(us,1,2),{first:19.88,next:9.94,total:19.88,saving:0});
  assert.deepEqual(compareFigures(us,2,2),{first:19.88,next:9.94,total:29.82,saving:9.94});
  assert.deepEqual(compareFigures(us,3,2),{first:19.88,next:9.94,total:39.76,saving:19.88});
  assert.equal(compareFigures({...us,finalPrice:18.56},3,2).total,37.12);
  assert.equal(compareFigures({regular:492,finalPrice:369},3,2).total,738);
  assert.equal(compareFigures({regular:31991,finalPrice:23994},3,0).total,47988);
  for(const n of [0,4,2.1,"2"])assert.equal(compareFigures(us,n,2),null);
  for(const price of [0,NaN,Infinity,30])assert.equal(compareFigures({...us,finalPrice:price},2,2),null);
  assert.equal(compareFigures(us,2,undefined),null);
});

function cartFixture(es=false){
  const tr=(a,b)=>es?b:a;
  const lang=()=>es?"es":"en",currency=()=>es?"MXN":"USD";
  const catalog=arrivalCollection(tr).map((f,i)=>({
    id:["new-squad-base","new-filo-oscuro","new-spider-mech","new-dummy-9","new-clone-8","new-action-stand-13"][i],
    type:f.category,title:{en:f.name,es:f.name},photo:f.colors[0].image,
    choices:f.colors.map(c=>({code:c.key,photo:c.image,label:{en:c.label,es:c.label}}))
  }));
  const api={tr,lang,currency,setup:{catalog,rates:{USD:[5.99,33,2],MXN:[119,669,2]}},byId:new Map(catalog.map(p=>[p.id,p])),
    lineLimit:(_,key)=>key==="white"?1:9,existingLines:()=>[],money:n=>String(n),
    quoteItem:(p,code)=>code==="3"?{regular:52.99,finalPrice:39.76}:code==="6"?{regular:104.99,finalPrice:78.76}:
      es?{regular:492,finalPrice:369}:{regular:26.49,finalPrice:19.88}
  };
  return {api,make:()=>figurePlanner(api,String,arrivalCollection,colorPlan,compareFigures)};
}
const emptyCart=()=>({shippingBasis:0,payload:{regularSub:0,subtotal:0,lines:[]}});

test("Four bosses include Clone 8 once, and Boss Squad contains exactly three more Dummy 13 figures",()=>{
  for(const es of [false,true]){
    const {make}=cartFixture(es),plans=make();
    const names=["filo","aracno","unidad","clone"];
    for(const [key,models] of [["glow",Array(3).fill("base")],["six",Array(6).fill("base")],["bosses",names],["squad",["base","base","base",...names]]]){
      const entry=plans.preset(key);
      assert.deepEqual(plans.read(entry).parts.map(p=>p.model.slug),models);
      for(const [i,part] of plans.read(entry).parts.entries()){
        for(const color of part.model.colors){
          entry.colors[i]=color.key;
          assert.equal(plans.read(entry).parts[i].color.image,color.image);
        }
      }
      plans.restore([entry]);
    }
    assert.equal(plans.count(),20);
    assert.equal(plans.read(plans.preset("squad")).total,plans.read(plans.preset("bosses")).total+3976);
    const reloaded=make();reloaded.restore(JSON.parse(JSON.stringify(plans.save())));
    assert.deepEqual(reloaded.save(),plans.save());
    assert.equal(reloaded.combine(emptyCart()).payload.lines.length,4);
    assert.equal(reloaded.checkout(), "");
    assert.match(reloaded.checkout(reloaded.combine(emptyCart())),/data-mix-checkout.*Shopify/);
  }
});
test("Two and three figure lines accept repeats, combine with regular lines, and reprice on restore",()=>{
  for(const es of [false,true]){
    const {make,api}=cartFixture(es);
    const line={kind:"offer",id:"new-squad-base",colors:["red","red"],n:1,total:1};
    const plans=make();
    plans.restore([line,{...line,colors:["red","blue","red"]}]);
    assert.equal(plans.count(),5);
    const base={shippingBasis:2000,payload:{regularSub:2500,subtotal:1900,lines:[["regular",1]]}};
    const out=plans.combine(base);
    assert.equal(out.payload.total,1900+(es?55350+73800:2982+3976));
    assert.equal(out.payload.shipping,0);
    assert.deepEqual(out.payload.lines,[["regular",1],["@0",2],["@1",3]]);
    assert.deepEqual(base.payload.lines,[["regular",1]]);
    assert.equal(plans.save()[0].total,undefined);
    const bad=make();
    bad.restore([null,{...line,n:-1},{...line,n:10},{...line,colors:["white","white"]},
      {...line,colors:["red","unknown"]},{...line,kind:"squad"},{...line,kind:"__proto__"}]);
    assert.equal(bad.count(),0);
    assert.equal(bad.combine(base),base);
    api.existingLines=()=>[["new-squad-base~red",8]];
    bad.restore([line]);assert.equal(bad.count(),0);
  }
});
test("Membership cannot forfeit free shipping on a multi-figure deal",()=>{
  const {make,api}=cartFixture();
  api.quoteItem=()=>({regular:26.49,finalPrice:18.56,emailOff:1.32});
  const plans=make();
  plans.restore([{kind:"kit",id:"base",colors:["green","green"],n:1}]);
  const out=plans.combine(emptyCart());
  assert.equal(out.payload.subtotal,2784);
  assert.equal(out.shippingBasis,2982);
  assert.equal(out.payload.shipping,599);
  const withExtra=plans.combine({shippingBasis:400,payload:{lines:[["extra",1]],regularSub:450,subtotal:380}});
  assert.equal(withExtra.shippingBasis,3382);
  assert.equal(withExtra.payload.subtotal,3164);
  assert.equal(withExtra.payload.shipping,0);
});
