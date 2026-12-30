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

test("only the preview FAQ distinguishes the loose single kit from the kit with a stand in both languages",()=>{
  const build=publicStore=>withShopPages({setup:{canonical:true,publicStore,catalog:[]},
    client:"api=>({})",styles:""},{},publicStore).client;
  const answer=client=>client.split('tr("Does Base 13 come assembled?"')[1].split('tr("Can I choose the colors in a bundle?"')[0];
  const before=answer(build(true)),after=answer(build(false));
  assert.match(before,/The DIY kit needs assembly/);
  assert.match(before,/El kit para armar incluye soporte/);
  assert.doesNotMatch(before,/Single kit|Kit individual/);
  assert.doesNotMatch(after,/The DIY kit needs assembly|El kit para armar incluye soporte/);
  assert.match(after,/assembled figure comes without a stand.+Both kits require assembly.+Kit \+ stand.+Single kit, the stand is sold separately/);
  assert.match(after,/armada está lista para posar y viene sin soporte.+dos kits requieren armado.+Kit con soporte.+Kit individual, el soporte se vende por separado/);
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

test("the shop itself includes the six groups without inventing purchasable variants",()=>{
  const build=publicStore=>withShopPages({setup:{canonical:true,publicStore,catalog:[]},client:"api=>({})",styles:""},{},publicStore);
  const live=build(true),preview=build(false);
  assert.doesNotMatch(live.client+live.styles,/extra\.merchandise|kit-related|kit-title|data-catalog-kit/);
  assert.doesNotMatch(preview.client+preview.styles,/arrival-strip/);
  assert.match(preview.client,/extra\.merchandise\(currentFilter,browsing\|\|rail,grid,fillShelf\)/);
  assert.match(preview.client,/name=id==="arrivals"\?extra\.names\(\).arrivals:groupLabel\(id\)/);
  assert.match(preview.client,/data-related/);
  assert.equal(arrivalCollection(a=>a).reduce((total,p)=>total+p.colors.length,0),19);
  const source=preview.client.slice(preview.client.indexOf("function merchandise("),preview.client.indexOf("const credit=()=>",preview.client.indexOf("function merchandise(")));
  for(const filter of ["all","figures","gear","saved","anime","packs"]){
    for(const hasOriginal of [true,false]){
      const rows=[],related=[],ids=[],count={textContent:"3"};
      const document={createElement:()=>({dataset:{}})};
      const home={querySelector:()=>count};
      const grid={
        querySelector:id=>hasOriginal&&id==="#new-clone-8"?{
          querySelector:()=>null,insertAdjacentHTML:(_where,html)=>related.push(html)
        }:null,append:(...items)=>rows.push(...items)
      };
      const shelf=(id,cards)=>{ids.push(id);rows.push(...cards)};
      const mount=new Function("document","home","collection","tr","tile","kitType","availableLater","escape","arrow","pendingPhotos",source+";return merchandise")(
        document,home,arrivalCollection,a=>a,p=>p.slug,()=>"Kit",()=>"Just arrived",s=>s,"",new Map()
      );
      mount(filter,filter==="all",grid,shelf);
      const eligible=arrivalCollection(a=>a).filter(p=>filter==="all"||filter===p.category);
      const keep=eligible.filter(p=>!(hasOriginal&&p.slug==="clone"));
      assert.deepEqual(rows.map(w=>w.dataset.catalogKit),keep.map(p=>p.slug));
      assert.equal(Number(count.textContent),3+keep.length);
      assert.equal(related.length,eligible.length-keep.length);
      if(related.length)assert.match(related[0],/data-related="clone".*Kit · 3 colors/);
      assert.deepEqual(ids,filter==="all"?["arrivals","gear"]:[]);
    }
  }
});

test("All 19 display options use matching market list prices even when ordering is disabled",()=>{
  const ids={base:"squad-base",clone:"clone-8",filo:"filo-oscuro",aracno:"spider-mech",unidad:"dummy-9",stand:"action-stand-13"};
  const families=arrivalCollection(a=>a);
  const markets=["USD","MXN","EUR","CLP","PEN"];
  const catalog=families.map(({slug,colors},i)=>({id:"new-"+ids[slug],limit:0,prices:markets.map((_,j)=>100+i*10+j),choices:slug==="stand"?[]:colors.map(({key})=>({code:key,limit:0}))}));
  for(const [m,market] of markets.entries()){
    const api={markets,setup:{catalog},currency:()=>market,money:String,
      quoteItem:(p,key)=>{assert.ok(p.choices.length?p.choices.some(x=>x.code===key):key===undefined);return {regular:p.prices[m],finalPrice:0}}};
    let n=0;
    for(const [i,p] of families.entries())for(const c of p.colors){
      assert.equal(arrivalListPrice(api,p.slug,c.key),String(100+i*10+m));n++;
    }
    assert.equal(n,19);
    assert.equal(arrivalListPrice(api,"clone","blue"),"");
    assert.equal(arrivalListPrice(api,"stand","white"),"");
    assert.equal(arrivalListPrice({...api,currency:()=>"BRL"},"stand","black"),"");
  }
});
