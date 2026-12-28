import { test } from "node:test";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {firstLook} from "../../_preview_src/preview-motion.mjs";

function visit({width=360,height=800,link="",reduce=false,initial=0}={}){
  const images=[],nodes=[],events=new Map(),draws=[],tasks=new Map();
  let next=0,stage,spacer,focus,skips=0;
  function element(props={}){
    const attrs=new Map(),classes=new Set();
    const el={
      style:{setProperty(k,v){this[k]=v}},dataset:{},
      setAttribute:(k,v)=>attrs.set(k,v),hasAttribute:k=>attrs.has(k),removeAttribute:k=>attrs.delete(k),
      addEventListener(k,v){events.set(k,v)},removeEventListener(k){events.delete(k)},
      classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
      children:[],append(...m){this.children.push(...m)},prepend(m){this.firstChild=m;this.children.unshift(m)},
      contains:x=>el.children.includes(x),remove(){this.removed=true},focus(){focus=el},
      getContext:()=>({drawImage:(src,x,y)=>draws.push([src.src,x,y])}),...props};
    nodes.push(el);
    return el;
  }
  const win=element({scrollY:initial,innerHeight:height}),leadCard=element(),dialog=element({open:false});
  const photo=element({complete:true,naturalWidth:768,getBoundingClientRect(){
    const w=Math.min(width-30,384);
    return {top:126+spacer.offsetHeight-win.scrollY,width:w,height:w*1.25,left:15};
  }});
  const card=element({querySelector:()=>photo}),tray=element({querySelector:()=>card});
  const promo=element({before(d,s){stage=s;spacer=d;spacer.offsetHeight=Math.round(height*.72)},scrollIntoView(){skips++}});
  const doc=element({body:element(),documentElement:{clientWidth:width},createElement:()=>element(),getElementById:()=>promo});
  const env={document:doc,window:win,location:new URL("https://example.org/shop"+link),URL,
    Image:class{constructor(){images.push(this)}remove(){}},
    requestAnimationFrame:fn=>{tasks.set(++next,fn);return next},cancelAnimationFrame:id=>tasks.delete(id)};
  const run=runInNewContext("("+firstLook.toString()+")",env);
  const passage=run({api:{dialog,tr:s=>s},leadCard,reduced:()=>reduce});
  const flush=()=>{for(const [id,fn] of tasks){tasks.delete(id);fn()}};
  const go=(page="shop",found=true)=>{passage.connect(found?tray:null,page);flush()};
  go();
  return {win,images,events,stage,draws,photo,card,dialog,go,location:env.location,focused:()=>focus,skips:()=>skips,
    host:stage?.children[0],button:stage?.children[2],
    scroll(p){win.scrollY=p*spacer.offsetHeight;events.get("scroll")?.();flush()},
    load(w=2880,h=3960){images[0].onload();Object.assign(images[1],{naturalWidth:w,naturalHeight:h}).onload();flush()}};
}

test("The opening joins the actual lead card at the same center and scale on both phone widths, tablet and desktop",()=>{
  for(const [width,height,w,h,fw,fh,mode] of [[360,800,2880,3960,360,660,"phone"],[390,844,2880,3960,360,660,"phone"],
    [768,1024,3072,2880,384,480,"classic"],[1280,800,4032,3200,672,400,"wide"]]){
    const t=visit({width,height});t.load(w,h);
    assert.equal(t.stage.dataset.shape,mode);assert.equal(t.images.length,2);
    for(const p of [.25,.5,.75,.88]){
      t.scroll(p);
      assert.equal(t.photo.classList.contains("take-hidden"),true);
      const frame=Math.round(Math.min(1,p/.855)*47),cols=w/fw;
      assert.deepEqual(t.draws.at(-1).slice(1),[frame%cols*fw,Math.floor(frame/cols)*fh]);
    }
    const r=t.photo.getBoundingClientRect();
    const [x,y,s]=t.host.style.transform.match(/translate3d\(([-.\d]+)px,([-.\d]+)px,0\) scale\(([.\d]+)\)/).slice(1).map(Number);
    assert.ok(Math.abs(x+s*fw/2-r.left-r.width/2)<.1);
    assert.ok(Math.abs(y+s*fh/2-r.top-r.height/2)<.1);
    assert.ok(Math.abs(Math.min(s*fw,s*fh*.8)-r.width)<.1);
    t.scroll(.906);assert.ok(Math.abs(+t.host.style.opacity-.5)<.001);
    assert.equal(t.stage.style["--veil"],"0");assert.ok(!t.photo.classList.contains("take-hidden"));
    t.scroll(.94);assert.equal(t.host.style.opacity,"0");assert.ok(!t.photo.classList.contains("take-hidden"));
    t.scroll(1.3);assert.ok(t.stage.hidden);
    t.scroll(.20);assert.ok(!t.stage.hidden);assert.equal(t.host.style.opacity,"1");
    assert.equal(t.skips(),0);
  }
});
test("Direct arrivals, data-saving mode and restored scroll skip all opening downloads",()=>{
  for(const opt of [{link:"#new"},{link:"#new-squad-base/blue"},{link:"#bag"},{link:"#help"},
    {link:"?page=account"},{link:"?collection=saved"},{initial:320},{reduce:true}]){
    const t=visit(opt);assert.equal(t.stage,undefined);assert.equal(t.images.length,0);
  }
});
test("The phone menu only returns once the figure is inside its footprint",()=>{
  for(const [width,height] of [[320,650],[360,800],[390,844],[430,932]]){
    const t=visit({width,height});t.load();
    t.scroll(.75);
    assert.equal(t.stage.style["--veil"],"1");
    assert.ok(!t.stage.classList.contains("release"));
    t.scroll(.85);
    assert.ok(+t.stage.style["--veil"]<.3&&+t.stage.style["--veil"]>.15);
    assert.ok(t.stage.classList.contains("release"));
    const [,y,s]=t.host.style.transform.match(/translate3d\([-\.\d]+px,([-.\d]+)px,0\) scale\(([.\d]+)\)/).map(Number);
    assert.ok(Math.abs(y+s*105-t.photo.getBoundingClientRect().top)<.1);
    t.scroll(.925);assert.equal(t.stage.style["--veil"],"0");
    t.scroll(.25);assert.equal(t.stage.style["--veil"],"1");
    const late=visit({width,height});late.scroll(.55);late.load();
    assert.equal(late.stage.style["--veil"],late.host.style.opacity);
  }
});
test("Keyboard access, an explicit skip and an in-place product dialog preserve navigation",()=>{
  const t=visit();t.load();t.scroll(1.2);
  t.dialog.open=true;t.location.hash="#new-squad-base/red";t.go();
  t.dialog.open=false;t.location.hash="#new";t.go();
  assert.ok(t.stage.hidden&&!t.stage.removed);assert.equal(t.skips(),0);
  t.scroll(.35);assert.equal(t.button.style.pointerEvents,"auto");
  t.events.get("click")();assert.equal(t.skips(),1);assert.equal(t.focused(),t.card);
  assert.ok(t.stage.removed&&!t.events.has("scroll"));
  const a=visit();a.events.get("focusin")({target:{}});assert.ok(a.stage.removed);assert.equal(a.skips(),0);
  const b=visit();b.events.get("keydown")({key:"Escape"});assert.equal(b.focused(),b.card);
  const c=visit();c.go("game");assert.ok(c.stage.removed);assert.ok(!c.photo.classList.contains("take-hidden"));
});
test("Late or broken sheets cannot rewind a shopper, and losing the eligible card exits cleanly",()=>{
  for(const w of [0,2880]){
    const t=visit();t.scroll(.55);t.load(w);t.scroll(.88);assert.equal(t.host.style.opacity,"0");
    t.scroll(.95);assert.ok(!t.photo.classList.contains("take-hidden"));
    t.go("shop",false);assert.ok(t.stage.removed);
  }
});
test("The two opening crops and the stills keep a bounded payload",()=>{
  for(const [name,limit] of [["phone",540000],["wide",500000],["phone-start",50000],["wide-start",50000],["red-final",45000],["gray-final",40000]]){
    const bytes=readFileSync(new URL("../../_preview_src/assets/assembly-"+name+".webp",import.meta.url));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");assert.ok(bytes.length>1000&&bytes.length<=limit,name);
  }
});
