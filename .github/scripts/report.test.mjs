import assert from "node:assert/strict";
import test from "node:test";
import {disposableDB} from "./preview-sqlite.mjs";
import {reportData} from "./report-fixture.mjs";
import {previewReport,openingHistory,products,fields,stages,handoffs,perProduct} from "../../_preview_src/opening-counts.mjs";
import {columns,sourceNames,laneNames,describeProducts} from "../../_preview_src/report-metrics.mjs";
import {liveLegends} from "../../_preview_src/legend-live.mjs";
const day=86400000,now=day*21000+3600000,today=21000;
function shop(t){
  const db=disposableDB(),env={OPENING_DB:db};t.after(()=>db.close());
  const put=(table,row)=>db.prepare(`INSERT INTO ${table}(${Object.keys(row)}) VALUES(${Object.keys(row).map(()=>"?")})`).bind(...Object.values(row)).run();
  const visits=(ago,n,lane="pages")=>{
    put("opening_daily",{lane,cohort:today-ago,batches:n,sessions:n,viewed:n});
    put("opening_funnel",{lane,cohort:today-ago,opted:n,addedItem:1});
    put("opening_handoffs",{lane,cohort:today-ago,configuredStart:1});
  };
  return {db,env,put,visits};
}
test("every stored column, table, traffic source and product has a name in both languages",async t=>{
  const {env}=shop(t),{sources}=await openingHistory(env,now);
  for(const key of [...fields,...stages,...handoffs,...perProduct,...sources.flatMap(s=>[...s.keys,...s.columns])])
    assert.ok(columns[key]?.length===2&&columns[key].every(Boolean),key);
  for(const s of sources)assert.equal(sourceNames[s.id]?.flat().length,4,s.id);
  for(const lane of ["live","pages","basic","pageQA","basicQA","pageLab","basicLab","shop","qa","lab"])assert.equal(laneNames[lane]?.length,2);
  const named=describeProducts(products),names=named.map(p=>p.name);
  assert.equal(new Set(names).size,names.length);assert.ok(names.every(n=>n&&!/undefined|~/.test(n)));
});
test("every live Legend has its own product code, in an append-only list",()=>{
  for(const r of liveLegends().filter(r=>r.concept))assert.ok(products.includes("new-legend-"+r.key),r.key);
  // Stored rows point at these positions. Moving one would rename old numbers.
  assert.equal(products[0],"new-squad-base~red");assert.equal(products.indexOf("new-legend-captain"),106);assert.equal(products.indexOf("new-legend-bronze-regent"),183);
});
test("the previous week is compared only when it was fully covered, and never mixed into the current one",async t=>{
  const {env,visits,put}=shop(t);await previewReport(env,now);
  for(let ago=0;ago<13;ago++)visits(ago,ago<7?20:50);
  const week=async()=>(await openingHistory(env,now)).before.find(r=>r.lane==="pages"&&r.days===7);
  assert.equal(await week(),undefined);
  visits(13,50);
  assert.equal((await week()).steps.opted,350);
  assert.equal((await openingHistory(env,now)).summaries.find(r=>r.lane==="pages"&&r.days===7).steps.opted,140);
});
test("the wider count is never compared with the five-country one",async t=>{
  const {env,visits}=shop(t),first=20819;await previewReport(env,now);
  for(let d=first-20;d<=first+20;d++)visits(today-d,50);
  const has=async d=>{const r=(await openingHistory(env,d*day+1)).before;return ["live","pages"].map(l=>r.some(x=>x.lane===l&&x.days===7))};
  assert.deepEqual(await has(first+13),[false,true]);assert.deepEqual(await has(first+14),[true,true]);
});
test("source rows keep quiet public days without their numbers, while test traffic stays whole",async t=>{
  const {env,visits}=shop(t);await previewReport(env,now);
  visits(0,9);visits(1,10);visits(0,2,"pageQA");
  const {data}=await reportData(await previewReport(env,now));
  for(const id of ["opening_daily","opening_funnel","opening_handoffs"]){
    const rows=data.sources.find(s=>s.id===id).rows,row=(lane,ago)=>rows.find(r=>r[1]===lane&&r[0]===today-ago).slice(2);
    assert.ok(row("pages",0).every(v=>v===null),id);
    assert.ok(row("pages",1).some(v=>v>0),id);assert.ok(row("pageQA",0).some(v=>v>0),id);
  }
});
