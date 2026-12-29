import {test} from "node:test";
import assert from "node:assert/strict";
import {statSync} from "node:fs";
import {arrivalCollection,arrivalListPrice,withShopPages} from "../../_preview_src/preview-pages.mjs";

test("arrivals are bilingual, with assembly kits separate from ready-to-pose figures",()=>{
  const en=arrivalCollection(a=>a),es=arrivalCollection((a,b)=>b);
  const finishes=list=>Object.fromEntries(list.map(p=>[p.slug,p.colors.map(c=>c.key).sort()]));
  assert.deepEqual(finishes(en),{
    filo:["redblk","whtblu","whtred"],aracno:["black","blue","red"],
    unidad:["clear","purple","red"],base:["black","blue","green","red","white","yellow"],
    clone:["black","gray","white"],stand:["black"]
  });
  assert.deepEqual(finishes(en),finishes(es));
  assert.deepEqual(en.filter(p=>p.category==="gear").map(p=>p.slug),["stand"]);
  assert.equal(en.filter(p=>p.category==="figures").length,5);
  assert.match(en.find(p=>p.slug==="base").summary,/Stand sold separately/);
  assert.match(es.find(p=>p.slug==="base").summary,/soporte se vende por separado/);
  assert.equal(new Set(en.flatMap(p=>p.colors.map(c=>c.image))).size,19);
  for(const [index,p] of es.entries()){
    assert.notEqual(p.summary,en[index].summary);
    for(const c of p.colors){
      assert.ok(c.label);
      assert.match(c.image,/^\/assets\/[a-z0-9-]+\.(?:webp|jpg)$/);
      assert.ok(statSync(new URL("../../_preview_src"+c.image,import.meta.url)).size>100);

    }
  }
});

test("collection content is preview-only and independent of sellable offers",()=>{
  const catalog=Object.freeze([{id:"existing",limit:1,choices:[{code:"red",limit:1}]}]);
  const build=publicStore=>withShopPages({setup:{canonical:true,publicStore,catalog},
    client:"api=>({})",styles:""},{},publicStore);
  const live=build(true),preview=build(false);
  for(const result of [live,preview]){
    assert.strictEqual(result.setup.catalog,catalog);
    assert.doesNotThrow(()=>new Function("return ("+result.client+")"));
  }
  assert.match(preview.client,/function arrivalCollection\(/);
  assert.match(preview.styles,/\.arrival-grid/);
  assert.doesNotMatch(live.client+live.styles,/data-arrival|arrivalCollection|arrival-grid|arrival-view|Novedades/);
  const collectionOnly=preview.client.slice(preview.client.indexOf("function studioSections("),preview.client.indexOf("function game()"));
  assert.ok(collectionOnly.includes("data-arrival-filter"));
  assert.doesNotMatch(collectionOnly,/data-(?:add|detail|wish|open-bag|checkout)|fetch\(|localStorage|sessionStorage|\/try\/|shopify|<form\b/i);
  assert.doesNotMatch(JSON.stringify(arrivalCollection(en=>en)),/barcode|warehouse|inventory|fulfillment|price|checkout|variantId|sku\b/i);
});

test("only matching formats show the current regular price, never a future discount",()=>{
  const api={currency:()=>"USD",money:String,quoteItem:(_p,k)=>({regular:k==="red"?40.99:13.29,finalPrice:1}),
    setup:{catalog:[{id:"new-dummy-9",choices:[{code:"red"}]},{id:"new-action-stand-13",choices:[]}]}};
  assert.equal(arrivalListPrice(api,"unidad","red"),"40.99");
  assert.equal(arrivalListPrice(api,"stand","black"),"13.29");
  for(const slug of ["base","clone","filo","aracno"])assert.equal(arrivalListPrice(api,slug,"red"),"");
  assert.equal(arrivalListPrice(api,"unidad","gray"),"");
  assert.equal(arrivalListPrice({...api,currency:()=>"EUR"},"unidad","red"),"");
});
