import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptSelection,bindSwipes,characterRows,horizontalStep,selectionShelves,sorcererEditions,detailClock} from "../../_preview_src/catalog-select.mjs";
import {withShopPages} from "../../_preview_src/preview-pages.mjs";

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
