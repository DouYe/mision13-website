import {test} from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {motion,motionStyle,firstLook} from "../../_preview_src/preview-motion.mjs";

// Run the same two serialized functions as the storefront. Both subscribe to
// normal scroll events. Nothing in this fixture can access a shopper or network.
function fixture({reduce=false,lite=false,red=true}={}){
  const handlers=new Map(),images=[],pending=new Map(),draw=[];
  let id=0,stage,space,canvas,hero,poster,focused;
  function trigger(name,event={}){
    for(const cb of [...(handlers.get(name)||[])])cb(event);
  }
  function node(extra={}){
    const names=new Set(),attrs=new Map();
    const el={
      classList:{add:k=>names.add(k),remove:k=>names.delete(k),toggle:(k,b)=>b?names.add(k):names.delete(k),contains:k=>names.has(k)},
      style:{setProperty(k,v){this[k]=v}},dataset:{},children:[],
      addEventListener(name,fn){if(!handlers.has(name))handlers.set(name,new Set());handlers.get(name).add(fn)},
      removeEventListener(name,fn){handlers.get(name)?.delete(fn)},
      setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),hasAttribute:k=>attrs.has(k),
      remove(){this.removed=true},focus(){focused=el},append(...a){this.children.push(...a)},prepend(a){this.firstChild=a},
      querySelector:()=>({getContext:()=>null}),
      getContext:()=>({canvas:el,fillRect(){},setTransform(){},globalAlpha:1,drawImage(img,...args){
        if(el===canvas)draw.push([img===photo?"photo":img.src||"composite",...args]);
      }}),...extra};
    return el;
  }
  const promo=node({before(d,s){space=d;stage=s;space.offsetHeight=800;hero=s.children[0];canvas=hero.children[0]},scrollIntoView(){}});
  const media=node({matches:reduce}),win=node({matchMedia:()=>media,scrollY:0,innerHeight:860});
  const photo=node({complete:true,naturalWidth:640,dataset:{final:"red"},
    after(layer){poster=layer},getBoundingClientRect:()=>({top:937-win.scrollY,width:352,height:440,left:16})});
  const card=node({querySelector:()=>photo}),run=node({querySelector:()=>card});
  const leadCard=node({querySelector:()=>red?run:null});
  const doc=node({body:node(),documentElement:{clientWidth:384},getElementById:()=>promo,createElement:()=>node()});
  class Observer{constructor(fn){this.fn=fn}observe(el){el.mutated=this.fn}}
  const dialog=node({open:false}),main=node({before(){},querySelector:()=>node()});
  const env={window:win,navigator:{connection:{saveData:lite}},document:doc,location:new URL("https://example.org/shop"),URL,atob,
    Image:class{constructor(){this.style={};images.push(this)}remove(){}},MutationObserver:Observer,
    requestAnimationFrame:fn=>{pending.set(++id,fn);return id},cancelAnimationFrame:k=>pending.delete(k)};
  const start=runInNewContext("("+motion.toString()+")",env),opening=runInNewContext("("+firstLook.toString()+")",env);
  start({api:{dialog,tr:s=>s},main,leadCard,opening});
  const flush=()=>{for(const [k,fn] of [...pending]){pending.delete(k);fn()}};
  const page=page=>{trigger("m13:page",{detail:{page,lang:"en"}});flush()};
  page("shop");
  return {draw,images,media,dialog,page,photo,stage,canvas,hero,flush,trigger,
    expires:()=>!!stage?.removed,active:()=>doc.body.hasAttribute("data-opening"),held:()=>poster,focused:()=>focused,
    match:v=>{red=v;leadCard.mutated();flush()},
    load:()=>{Object.assign(images[1],{naturalWidth:2112,naturalHeight:1848}).onload();flush()},
    scroll:y=>{win.scrollY=y;trigger("scroll");flush()}};
}

test("The first logo is embedded for each crop. A poster failure still permits assembly",()=>{
  const t=fixture();
  for(const shape of ["phone","wide","classic"]){
    const mark=motionStyle.slice(motionStyle.indexOf("#opening-stage[data-shape="+shape+"]"));
    const bytes=Buffer.from(mark.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)[1],"base64");
    assert.equal(bytes.toString("ascii",8,12),"WEBP");assert.ok(bytes.length>1000&&bytes.length<4800);
  }
  assert.ok(t.active()&&t.canvas.hidden);
  t.images[0].onerror?.();t.flush();assert.ok(t.canvas.hidden);
  t.load();assert.ok(!t.canvas.hidden);
  assert.equal(t.draw.filter(d=>d[0]===t.images[1].src).length,53);
});
test("Natural scroll blends neighboring camera views. The real product remains the final frame",()=>{
  const t=fixture();
  assert.equal(t.images.length,2);t.images[0].onload();t.load();
  t.scroll(380);assert.equal(t.draw.at(-1)[0],t.images[1].src); // exact camera key
  t.scroll(381);assert.equal(t.draw.at(-1)[0],"composite");
  t.scroll(690);assert.equal(t.draw.at(-1)[0],"photo");
  t.scroll(709);assert.equal(t.hero.style.opacity,"0");assert.ok(!t.photo.classList.contains("take-hidden"));
  t.scroll(850);assert.ok(!t.active());
  t.scroll(300);assert.equal(t.draw.at(-1)[0],"composite");assert.ok(t.active());
  t.scroll(0);assert.ok(!t.images[0].hidden);
  t.match(false);assert.ok(t.expires()&&!t.active());
  t.match(true);t.page("game");t.page("shop");assert.ok(!t.active());assert.equal(t.images.length,2);
});
test("Reduced motion, data saver and other colors never request either image",()=>{
  for(const opts of [{reduce:true},{lite:true},{red:false}]){
    const t=fixture(opts);t.scroll(40);assert.equal(t.images.length,0);
    assert.ok(!t.stage&&!t.active());
  }
  const t=fixture();t.load();t.media.matches=true;t.trigger("change");assert.ok(t.expires()&&!t.active());
});
test("Late and failed textures never rewind the shop or block access to the real card",()=>{
  const t=fixture();t.images[0].onload();t.scroll(565);t.load();
  assert.equal(t.hero.style.opacity,"0");assert.ok(!t.photo.classList.contains("take-hidden"));
  t.scroll(0);assert.ok(!t.canvas.hidden);
  const missing=fixture();missing.images[1].onerror();missing.scroll(650);
  assert.equal(missing.hero.style.opacity,"0");assert.ok(!missing.photo.classList.contains("take-hidden"));
  missing.trigger("keydown",{key:"Escape"});assert.ok(missing.focused()&&!missing.active());
});
test("The assembled render covers delayed catalog images until load, including on reverse scroll",()=>{
  const t=fixture();t.photo.complete=false;t.load();t.scroll(760);
  assert.ok(t.held()&&!t.held().removed);assert.equal(t.held().className,"arrival");
  t.scroll(400);assert.ok(t.photo.classList.contains("take-hidden"));
  t.scroll(800);t.photo.complete=true;t.trigger("load");t.flush();
  assert.ok(t.held().removed&&!t.active());
});
