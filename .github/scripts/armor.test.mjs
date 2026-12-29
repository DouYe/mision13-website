import {test} from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {armorStudy} from "../../_preview_src/preview-motion.mjs";

function fixture({eligible=true,enabled=true,off=false}={}){
  const calls=[],imgs=[];
  let cb,mutate,watching,layer=null,locale="en",top=930,scheduled=0;
  const still={complete:true};
  const target={getBoundingClientRect:()=>({top,bottom:top+240,width:240,height:240,left:20,right:260}),
    querySelector:selector=>selector===".gray-final"?still:null,
    append(node){layer=node}};
  const grid={querySelector:s=>s==='[data-gray-art] .card .picture'&&eligible?target:null};
  const win={innerWidth:390,innerHeight:850,scrollY:0};
  const start=runInNewContext("("+armorStudy.toString()+")",{
    IntersectionObserver:off?undefined:class{constructor(fn){cb=fn}observe(v){watching=v}disconnect(){watching=null}},
    MutationObserver:class{constructor(fn){mutate=fn}observe(g){assert.equal(g,grid)}},
    Image:class{constructor(){imgs.push(this)}},
    document:{createElement(tag){return {tag,setAttribute(){},style:{},remove(){layer=null},append(...els){this.parts=els},
      getContext:()=>({drawImage:(_,x,y)=>calls.push(x/320+8*y/320)})}}},
    window:win
  });
  const s=start({grid,enabled:()=>enabled,schedule:()=>scheduled++,locale:()=>locale});
  if(!s)return null;
  s.sync();
  return {calls,still,loaded:()=>!!imgs[0]?.src,view:()=>layer,lang:l=>{locale=l;s.sync()},hooked:()=>!!watching,
    show:value=>cb([{target,isIntersecting:value}]),
    visit:(y,t)=>{win.scrollY=y;top=t;s.draw()},
    active:v=>{enabled=v;s.sync()},sku:v=>{eligible=v;mutate()},
    load:(w=2560)=>{Object.assign(imgs[0],{naturalWidth:w,naturalHeight:1600}).onload();s.draw()},
    error:()=>imgs[0].onerror(),frames:()=>scheduled};
}
test("No extra media before scrolling near the matching card or on reduced motion",()=>{
  assert.equal(fixture({off:true}),null);
  for(const opts of [{eligible:false},{enabled:false}]){
    const t=fixture(opts);
    assert.equal(t.hooked(),false);t.show(true);t.visit(151,740);
    assert.equal(t.loaded(),false);assert.equal(t.view(),null);
  }
  const t=fixture();t.visit(120,841);assert.ok(!t.loaded());
  t.show(true);t.visit(0,900);assert.ok(!t.loaded());
  t.visit(126,900);assert.ok(t.loaded());
  t.load();assert.equal(t.view(),null);
  t.visit(220,826);assert.deepEqual(t.calls,[0]);
  t.visit(240,825);assert.deepEqual(t.calls,[0]);
  t.visit(402,625);assert.ok(t.calls.at(-1)>0&&t.calls.at(-1)<39);
  assert.equal(t.view().parts[1].textContent,"3D illustration");
  t.lang("es");assert.equal(t.view().parts[1].textContent,"Ilustración 3D");
  t.visit(590,446);assert.equal(t.calls.at(-1),39);
  t.visit(680,351);assert.ok(t.view().hidden);
  t.visit(406,624);assert.ok(!t.view().hidden&&t.calls.at(-1)<39);
  t.show(false);assert.ok(t.view().hidden);
  t.active(false);assert.ok(!t.hooked()&&!t.view());
});
test("A late sheet cannot cover the real photo mid-scroll or replace another finish",()=>{
  const t=fixture();t.show(true);t.visit(490,547);t.load();
  assert.equal(t.view(),null);t.visit(217,831);assert.ok(!t.view().hidden);
  t.sku(false);assert.equal(t.view(),null);assert.equal(t.hooked(),false);
  t.show(true);t.visit(300,749);assert.equal(t.view(),null);
});
test("An invalid sheet or an image error leaves the original card untouched",()=>{
  for(const mode of ["fetch","shape"]){
    const t=fixture();t.show(true);t.visit(290,777);
    if(mode==="fetch")t.error();else t.load(300);
    t.sku(true);assert.equal(t.view(),null);assert.equal(t.hooked(),false);
  }
});
test("A slow Clone 8 still keeps the same final frame until the card is ready",()=>{
  const t=fixture();t.still.complete=false;t.show(true);
  t.visit(200,837);t.load();t.visit(670,362);
  assert.equal(t.calls.at(-1),39);assert.equal(t.view().hidden,false);
  t.still.complete=true;t.visit(673,359);
  assert.ok(t.view().hidden);
});
