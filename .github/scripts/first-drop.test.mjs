import test from "node:test";
import assert from "node:assert/strict";
import preview from "../../_preview_src/worker.js";
import {firstDropItems,combinedPreview,renderFirstDrop} from "../../_preview_src/first-drop.mjs";

const base="https://preview.mision13.com/";
test("Both previews default to the 21 curated listings only and retain the same deep links",()=>{
  const ids=firstDropItems().map(p=>p.id);
  assert.equal(new Set(ids).size,21);
  for(const mobile of [false,true]){
    const doc=renderFirstDrop("example",new URL(base+"?lang=es&currency=MXN"),"US","en",mobile);
    const data=JSON.parse(doc.match(/id="drop-data">([^<]+)<\/script>/)[1]);
    assert.equal(data.currency,"MXN");
    assert.equal(data.lang,"es");
    assert.deepEqual(data.items.map(p=>p.id),ids);
    assert.doesNotMatch(doc,/aliexpress|alibaba|nextsmartship|\bdsers\b|\bSUP-\d+|\/api\/|<form|<input|squad-base|pack-trio-rgb|new-robot-keychain|new-transform-kit|new-sorcerer|new-sentinel/i);
    for(const p of data.items){
      assert.ok(p.photo||p.diagram);
      if(p.prices)assert.ok(p.prices.length===5 && p.prices.every(v=>v>0 && Number.isFinite(v)));
      if(p.photo)assert.ok(p.photo.startsWith(mobile?"/catalog/assets/drop-":"/assets/drop-"));
    }
  }
});
test("Only an unambiguous combined selection loads the full catalog",async()=>{
  for(const q of ["","?version=first","?version=combined&version=first","?combined","?version=unknown"]){
    assert.equal(combinedPreview(new URL(base+q)),false);
    const r=await preview.fetch(new Request(base+q),{},{});
    assert.equal(r.status,200);
    assert.match(r.headers.get("Content-Security-Policy"),/connect-src 'none'/);
    assert.match(r.headers.get("X-Robots-Tag"),/noindex/);
    assert.match(await r.text(),/data-version="first"/);
  }
  const r=await preview.fetch(new Request(base+"?version=combined&lang=en"),{ASSETS:{fetch:async()=>new Response("full catalog",{headers:{"Content-Type":"text/html"}})}},{});
  assert.equal(await r.text(),"full catalog");
  assert.equal((await preview.fetch(new Request(base,{method:"HEAD"}),{},{})).body,null);
  assert.equal((await preview.fetch(new Request(base,{method:"POST"}),{},{})).status,405);
});
