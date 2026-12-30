import {test} from "node:test";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {withShopPages} from "../../_preview_src/preview-pages.mjs";
import {galleryRequest,galleryView,turnDistance,landing} from "../../_preview_src/catalog-gallery.mjs";
import {shapes} from "../../_preview_src/catalog-shapes.mjs";
import {designRequest} from "../../_preview_src/catalog-study.mjs";

const url=(q,origin="https://preview.mision13.com")=>new Request(origin+"/?"+q);
const show=(q,pub=false,owner=false)=>withShopPages({
  setup:{canonical:true,publicStore:pub,owner,catalog:[]},client:"api=>({})",styles:""
},{},pub,url(q));
test("Gallery has explicit QA links on the preview only, outside the A/B study",()=>{
  for(const name of ["wheel","A-cutout"]){
    const q="qa=1&design="+name;
    assert.equal(galleryRequest(url(q)),name);
    assert.equal(designRequest(url(q)),null);
    for(const domain of ["http://preview.mision13.com","https://shop.mision13.com","https://mision13.com","https://preview.mision13.com:8443","https://preview.mision13.com.example"])assert.equal(galleryRequest(url(q,domain)),null);
    for(const arg of ["qa=1","design=A","design="+name,"debug","measure=1","trial=0","introQA=1","surveyQA=1","experiment=1"])assert.equal(galleryRequest(url(q+"&"+arg)),null);
    assert.equal(galleryRequest(new Request(url(q),{method:"POST"})),null);
  }
  for(const q of ["","design=A-cutout","qa=0&design=wheel","qa=1&design=Wheel","qa=1&design=B","qa=1&design=A","qa=1&design=split"])assert.equal(galleryRequest(url(q)),null);
});
test("Full storefront and A/B pages keep their client, styles and data",()=>{
  for(const q of ["qa=1&design=A","qa=1&design=B","qa=1&design=split","qa=1",""]){
    const v=show(q);
    assert.doesNotMatch(v.client+v.styles,/ga-arena|ga-portrait|ga-media-/);
  }
  for(const name of ["wheel","A-cutout"]){
    const q="qa=1&design="+name,p=show(q,true),same=show("",true);
    assert.equal(p.client,same.client);assert.equal(p.styles,same.styles);
    for(const owner of [true,false]){
      const v=show(q,false,owner);
      assert.match(v.client,/ga-media-/);assert.match(v.styles,/ga-portrait/);
      assert.equal(v.styles.includes("ga-orbit"),name==="wheel");
      assert.ok(v.client.includes('q.set("design","'+name+'")'));
      assert.doesNotMatch(v.client,/const observe=\(function layoutLab/);
      assert.deepEqual(v.setup,show("qa=1",false,owner).setup);
      assert.doesNotThrow(()=>new Function("return ("+v.client+")"));
    }
  }
});
test("A changed base renderer safely falls back, without a partial theme",()=>{
  const input={setup:{canonical:true},client:"x=>x",styles:""};
  assert.equal(galleryView(input,"wheel"),input);
  const pub={...input,setup:{...input.setup,publicStore:true}};
  assert.equal(galleryView(pub,"wheel"),pub);
  assert.equal(galleryView(input,"unknown"),input);
});
test("Swipes choose a bounded nearest equivalent after arbitrary revolutions, including ties",()=>{
  for(const n of [3,4,6,9,13,85]){
    for(const phase of [-n*7.2,-.6,0,1.25,n+1,n*6+.125])for(let i=0;i<n;i++){
      const d=turnDistance(i,phase,n);
      assert.ok(d>-n/2&&d<=n/2);
      assert.ok(Math.abs((phase+d-i)/n-Math.round((phase+d-i)/n))<1e-8);
    }
    assert.equal(landing(.46,1,n,true),0);
    assert.equal(landing(-.62,1,n,true),-1);
    assert.equal(landing(1.15,0,n,false),1);
    assert.ok(landing(.49,50,n,false)<=3&&landing(.49,50,n,false)>0);
    assert.ok(landing(-.49,-50,n,false)>=-3&&landing(-.49,-50,n,false)<0);
  }
});
test("Only bounded clip geometry and local filenames, never executable markup or links",()=>{
  assert.ok(Object.keys(shapes).length>25);
  for(const [k,[x,y,w,h,ratio,d]] of Object.entries(shapes)){
    assert.match(k,/^[\w.-]+\.(?:jpg|webp|png)$/);
    assert.ok(x>=0&&y>=0&&x+w<=300.001&&y+h<=300.001&&w>0&&h>0&&ratio>0,k);
    assert.match(d,/^(?:M[\d .]+Z)+$/);
    for(const path of d.matchAll(/M([^Z]+)Z/g)){
      assert.equal(path[1].split(" ").length%2,0);
      assert.ok(path[1].split(" ").length>=6);
    }
  }
  const moduleSource=readFileSync(new URL("../../_preview_src/catalog-gallery.mjs",import.meta.url),"utf8");
  assert.doesNotMatch(moduleSource,/localStorage|sessionStorage|sendBeacon|fetch\(|postMessage\(|[?&]checkout/i);
  assert.match(moduleSource,/touch-action:pan-y pinch-zoom/);
  assert.match(moduleSource,/prefers-reduced-motion: reduce/);
});
