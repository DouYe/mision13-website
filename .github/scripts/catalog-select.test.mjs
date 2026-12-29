import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptSelection,bindSwipes,characterRows,horizontalStep,selectionShelves} from "../../_preview_src/catalog-select.mjs";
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
