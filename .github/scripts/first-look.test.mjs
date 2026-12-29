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
    const prefix=mode==="classic"?"hero-assembly":"assembly-"+mode;
    assert.deepEqual(t.images.map(i=>i.src),["/assets/"+prefix+"-start.webp?v=orbit6","/assets/"+prefix+".webp?v=orbit6"]);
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
    t.scroll(.906);assert.equal(t.host.style.opacity,"0");
    assert.equal(t.stage.style["--veil"],"0");assert.ok(!t.photo.classList.contains("take-hidden"));
    t.scroll(.94);assert.equal(t.host.style.opacity,"0");assert.ok(!t.photo.classList.contains("take-hidden"));
    t.scroll(1.3);assert.ok(t.stage.hidden);
    t.scroll(.20);assert.ok(!t.stage.hidden);assert.equal(t.host.style.opacity,"1");
    assert.equal(t.skips(),0);
  }
});
test("Scroll can scrub every orbital pose in both directions, with the original card at rest",()=>{
  for(const [width,height,asset,cols,fw,fh] of [[320,640,"assembly-phone",8,360,660],
    [390,844,"assembly-phone",8,360,660],[768,1024,"hero-assembly",8,384,480],[1440,900,"assembly-wide",6,672,400]]){
    const bytes=readFileSync(new URL("../../_preview_src/assets/"+asset+".webp",import.meta.url));
    const aw=bytes.readUInt16LE(26)&0x3fff,ah=bytes.readUInt16LE(28)&0x3fff;
    assert.equal(bytes.toString("ascii",12,16),"VP8 ");
    assert.deepEqual([aw,ah],[cols*fw,48/cols*fh]);
    const t=visit({width,height});t.load(aw,ah);
    const [start,film]=t.images.map(x=>x.src);
    const pose=frame=>{
      t.scroll(frame*.855/47);
      assert.deepEqual(t.draws.at(-1),frame?[film,frame%cols*fw,Math.floor(frame/cols)*fh]:[start,0,0]);
      assert.equal(t.host.style.opacity,"1");
      assert.ok(t.photo.classList.contains("take-hidden"));
    };
    for(let i=0;i<=47;i++)pose(i);
    t.scroll(.884);
    assert.ok(!t.photo.classList.contains("take-hidden"));
    assert.equal(t.host.style.opacity,"0");
    for(let i=47;i>=0;i--)pose(i);
    assert.equal(t.images.length,2);
  }
});
test("Opening and header preserve the proportions of the supplied mark, including compact widths",()=>{
  const bytes=readFileSync(new URL("../../_preview_src/assets/logo-13-white.png",import.meta.url));
  const t=visit(),mark=t.stage.children[1].children[0];
  assert.equal(mark.src,"/assets/logo-13-white.png");
  assert.deepEqual([mark.width,mark.height],[bytes.readUInt32BE(16),bytes.readUInt32BE(20)]);
  for(const [name,sel] of [["motion",".opening-brand img{"],["style","header .mark img{"]]){
    const source=readFileSync(new URL("../../_preview_src/preview-"+name+".mjs",import.meta.url),"utf8");
    const rules=source.split(sel).slice(1).map(block=>block.split("}")[0]);
    assert.match(rules[0],/height:auto/);assert.match(rules[0],/object-fit:contain/);
    assert.doesNotMatch(rules.join(";"),/height:\d/);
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
    assert.ok(!t.stage.classList.contains("docked"));
    t.scroll(.85);
    assert.ok(t.stage.classList.contains("docked"));
    assert.equal(t.stage.style.transform,"translate3d(0,"+t.win.scrollY+"px,0)");
    assert.ok(+t.stage.style["--veil"]<.3&&+t.stage.style["--veil"]>.15);
    assert.ok(t.stage.classList.contains("release"));
    const [,y,s]=t.host.style.transform.match(/translate3d\([-\.\d]+px,([-.\d]+)px,0\) scale\(([.\d]+)\)/).map(Number);
    assert.ok(Math.abs(y+s*105-t.photo.getBoundingClientRect().top)<.1);
    t.scroll(.925);assert.equal(t.stage.style["--veil"],"0");
    t.scroll(.25);assert.equal(t.stage.style["--veil"],"1");
    assert.equal(t.stage.style.transform,"");
    assert.ok(!t.stage.classList.contains("docked"));
    const late=visit({width,height});late.scroll(.55);late.load();
    assert.ok(+late.stage.style["--veil"]>+late.host.style.opacity);
  }
});
test("Pausing or flicking across the seam never paints a second moving copy",()=>{
  for(const quick of [false,true]){
    const t=visit({width:320,height:700});
    if(quick)t.scroll(.55);
    t.load();
    for(const p of [.61,.615,.67,.82,.85,.882,.883,.89,.906,.911,.95,1.12,.897,.878,.54,.35,.91,.01]){
      t.scroll(p);
      const portrait=!t.stage.hidden&&Number(t.host.style.opacity)>0;
      const product=!t.photo.classList.contains("take-hidden");
      assert.notEqual(portrait,product,"One visible pose at "+p);
      if(!quick&&p>=.883)assert.ok(product);
    }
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
test("A delayed red still holds the exact centered final frame, then yields to the full card",()=>{
  for(const [width,height,w,h,sw,sh,x,y] of [[360,800,2880,3960,360,450,2520,3405],
    [768,1024,3072,2880,384,480,2688,2400],[1280,800,4032,3200,320,400,3536,2800]]){
    const t=visit({width,height}),held=[];t.load(w,h);
    Object.assign(t.photo,{complete:false,naturalWidth:0,after(node){held.push(node)}});
    t.scroll(.88);assert.equal(held.length,0);
    t.photo.dataset.final="red";
    t.scroll(.94);t.scroll(1.1);t.scroll(.99);
    assert.equal(held.length,1);
    assert.deepEqual([held[0].width,held[0].height],[sw,sh]);
    assert.deepEqual(t.draws.at(-1).slice(1),[x,y]);
    assert.equal(t.host.style.opacity,"0");
    t.photo.complete=true;t.photo.naturalWidth=768;t.events.get("load")();
    assert.ok(held[0].removed);
  }
});
test("The three opening crops and stills keep a bounded payload and a common red version",()=>{
  const pages=readFileSync(new URL("../../_preview_src/preview-pages.mjs",import.meta.url),"utf8");
  assert.ok(pages.includes('/assets/assembly-red-final.webp?v=studio3'));
  const classic=readFileSync(new URL("../../_preview_src/assets/hero-assembly.webp",import.meta.url));
  assert.ok(classic.length>1000&&classic.length<500000);
  for(const [name,limit] of [["phone",540000],["wide",500000],["phone-start",50000],["wide-start",50000],["red-final",45000],["gray-final",40000]]){
    const bytes=readFileSync(new URL("../../_preview_src/assets/assembly-"+name+".webp",import.meta.url));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");assert.ok(bytes.length>1000&&bytes.length<=limit,name);
  }
});
