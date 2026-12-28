import {test} from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {motion,motionStyle} from "../../_preview_src/preview-motion.mjs";

// Drive the same entry point as the serialized storefront client. No pixels,
// timers, server calls, or shopper data are necessary to verify the timeline.
function fixture({reduce=false,lite=false,red=true}={}){
  const handlers={},loads=[],pending=new Map(),draw=[];
  let n=0,visual=null;
  const node=more=>{
    const names=new Set(),style=new Map();
    return {classList:{add:a=>names.add(a),remove:(...ns)=>ns.forEach(a=>names.delete(a)),toggle:(a,b)=>b?names.add(a):names.delete(a),contains:k=>names.has(k)},
      style:{setProperty:(k,v)=>style.set(k,v),getPropertyValue:k=>style.get(k),removeProperty:k=>style.delete(k)},
      addEventListener:(name,cb)=>{handlers[name]=cb},setAttribute(){},...more}
  };
  const media=node({matches:reduce});
  const win=node({matchMedia:()=>media,scrollY:0});
  const img=node({complete:true,naturalWidth:640});
  const picture=node({querySelector:()=>img,append:x=>{visual=x}});
  const hinge=node({offsetHeight:452,querySelector:()=>picture});
  const run=node({querySelector:()=>hinge,getBoundingClientRect:()=>({top:206-win.scrollY,height:502,bottom:708-win.scrollY})});
  const leadCard=node({querySelector:()=>red?run:null});
  leadCard.style.setProperty("--head-gap","56px");
  const ctx={drawImage:(src,x,y,w,h)=>draw.push([src.src,x,y,w,h])};
  const doc=node({createElement:name=>name==="canvas"?node({getContext:()=>ctx,remove:()=>{visual=null}}):node({querySelector:()=>({getContext:()=>null})})});
  class Observer{constructor(fn){this.fn=fn}observe(el){el.mutated=this.fn}}
  const dialog=node({open:false});
  const main=node({before(){},querySelector:()=>node()});
  const env={window:win,navigator:{connection:{saveData:lite}},document:doc,
    Image:class{constructor(){loads.push(this)}},MutationObserver:Observer,
    requestAnimationFrame:fn=>{pending.set(++n,fn);return n},cancelAnimationFrame:k=>pending.delete(k)};
  const start=runInNewContext("("+motion.toString()+")",env);
  start({api:{dialog},main,leadCard});
  const flush=()=>{for(const [k,fn] of pending){pending.delete(k);fn()}};
  const page=page=>handlers["m13:page"]({detail:{page,lang:"en"}});
  page("shop");flush();
  return {draw,loads,run,hinge,media,handlers,dialog,page,img,visible:()=>!!visual&&!visual.hidden,
    match:v=>{red=v;leadCard.mutated();flush()},
    load:()=>{Object.assign(loads[1],{naturalWidth:3072,naturalHeight:2880}).onload();flush()},
    scroll:y=>{win.scrollY=y;handlers.scroll();flush();return Number(hinge.style.getPropertyValue("--built"))},
    flush};
}

test("The very first pose is available without a request and survives a poster failure",()=>{
  const t=fixture(), bytes=Buffer.from(motionStyle.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)[1],"base64");
  assert.equal(bytes.toString("ascii",8,12),"WEBP");
  assert.ok(bytes.length>1000&&bytes.length<4800);
  assert.ok(t.hinge.classList.contains("is-waiting"));
  t.loads[0].onerror();t.flush();
  assert.ok(t.hinge.classList.contains("is-waiting"));
  t.scroll(220);
  assert.ok(!t.hinge.classList.contains("is-waiting")&&!t.visible());
  t.load();assert.ok(!t.visible());
  t.scroll(0);assert.ok(t.visible());
  assert.ok(!t.hinge.classList.contains("is-waiting"));
});
test("Natural scrolling advances independent poses then shows the actual still and reverses",()=>{
  const t=fixture();
  assert.equal(t.loads.filter(a=>a.src).length,2);
  t.loads[0].onload();t.flush();assert.ok(t.visible());
  t.load();
  for(const y of [0,50,100,150,200,400,80,0]){
    assert.equal(t.scroll(y),Math.min(1,y/200));
    assert.equal(t.visible(),y<200);
    const f=Math.round(Math.min(1,y/172)*47);
    assert.deepEqual(t.draw.at(-1).slice(1),[f%8*384,Math.floor(f/8)*480,384,480]);
  }
  t.match(false);assert.equal(t.visible(),false);
  t.match(true);assert.ok(t.visible());
  t.page("game");assert.ok(!t.visible());
  t.page("shop");assert.ok(t.visible());
  t.media.matches=true;t.handlers.change();assert.ok(!t.visible());
});
test("Reduced motion, data saver and other colors never request either image",()=>{
  for(const opts of [{reduce:true},{lite:true},{red:false}]){
    const t=fixture(opts);t.scroll(40);
    assert.equal(t.loads.some(a=>a.src),false);
    assert.ok(!t.visible()&&!t.run.classList.contains("assembling"));
  }
});
test("Late loading does not rewind the photo and a missing sheet removes sticky space",()=>{
  const t=fixture();
  t.loads[0].onload();t.scroll(124);
  assert.ok(!t.visible());t.load();assert.ok(!t.visible());
  t.scroll(0);assert.ok(t.visible());
  t.loads[1].onerror();t.flush();
  assert.ok(!t.visible()&&!t.run.classList.contains("assembling"));
});
test("The assembled frame remains when the actual photograph is still loading",()=>{
  const t=fixture();
  t.img.complete=false;t.load();t.scroll(206);assert.ok(t.visible());
  t.img.complete=true;t.handlers.load();t.flush();assert.ok(!t.visible());
});
