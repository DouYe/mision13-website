import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gzipSync} from "node:zlib";
import {quoteUnit} from "../../_preview_src/first-drop.mjs";
import {setAmount} from "../../_preview_src/catalog-select.mjs";
import {withPreviewCollection,withShopPages} from "../../_preview_src/preview-pages.mjs";
import {foldLegend,matchLegend,legendRoster,legendArt,legendStudio,previewLineup} from "../../_preview_src/legend-shelf.mjs";

const src=readFileSync(new URL("../../_preview_src/first-drop.mjs",import.meta.url),"utf8").replaceAll("\r\n","\n");
const controller=src.slice(src.indexOf("function start(quote,"),src.indexOf("const cartLayoutStyles=")).trim();
const rows=legendRoster(), all=rows.filter(r=>r.symbol);
const names=q=>rows.filter(r=>matchLegend(r,q,foldLegend)).map(r=>r.key);
const team=rows.filter(r=>r.group==="tide");
const mock=()=>({setup:{canonical:true,publicStore:false,catalog:[{type:"anime",id:"new-ref-03"}]},client:"api=>({})",styles:""});
const req=(query="",origin="https://preview.mision13.com")=>new Request(origin+"/shop?"+query);
const render=(q="",base=mock(),origin)=>withPreviewCollection(base,{},req(q,origin));
const payload=v=>v.styles+v.client+(v.adaptCatalog?.(controller)??"");
const quote=(dec,member,discounts,price)=>quoteUnit({regular:{USD:price},promoMarkets:["USD"]},
  "USD",discounts.map(pct=>({pct})),member?"qualifying":"signed_out",
  {repeatMember:true,emailSignupPct:5,shopifyFloor:true,markets:{USD:{dec,threshold:29}}});

test("Twenty concepts stay separate from the five commerce cards and styles",()=>{
  assert.equal(rows.length,25);
  assert.equal(new Set(rows.map(r=>r.key)).size,25);
  assert.deepEqual(rows.filter(r=>!r.symbol).map(r=>r.key),["infinity","solar","apex","summoner","pocket"]);
  assert.equal(all.length,20);
  assert.ok(rows.filter(r=>r.group==="veil").length>3);
  const art=legendArt();
  for(const r of rows){
    assert.match(r.key,/^[a-z-]+$/);
    assert.equal(r.names.length,3);
    assert.equal(r.series.length,3);
    assert.equal(r.story.length,r.symbol?3:0);
    for(const phrase of [...r.names,...r.series,...r.story]){
      assert.ok(phrase.length>2);
      assert.doesNotMatch(phrase,/[\p{Script=Han}<>]|aliexpress|1688|supplier|officially licensed|best.?sell/iu);
    }
    if(!r.symbol)continue;
    assert.ok(!("sku" in r||"id" in r||"stock" in r||"price" in r));
    for(const cover of [true,false]){
      const svg=art.svg(r.symbol,r.tone,cover,r.number);
      assert.match(svg,/^<svg aria-hidden="true"/);
      assert.doesNotMatch(svg,/undefined|NaN|<script|<image|onerror|href=/);
    }
  }
  for(const i of [0,1,2])assert.equal(new Set(rows.map(r=>r.names[i])).size,25);
});

test("Multilingual names, aliases and series searches are local, accent insensitive and safely clearable",()=>{
  for(const row of rows)for(const name of row.names)assert.ok(names(name).includes(row.key));
  assert.deepEqual(names("lóffyzzz"),[]);
  assert.deepEqual(names(" SátorU GOJO "),["infinity"]);
  assert.deepEqual(names("hechicero infinito"),["infinity"]);
  assert.deepEqual(names("Luffy"),["captain"]);
  assert.deepEqual(names("capitao de palha"),["captain"]);
  assert.deepEqual(names("ONE-PIECE"),team.map(r=>r.key));
  assert.deepEqual(names("tres Espadas"),["three-blades"]);
  assert.deepEqual(names("<mock-invalid-search>"),[]);
  assert.deepEqual(names("…"),[]);
  assert.equal(names(" ").length,25);
  assert.doesNotMatch(String(legendStudio)+String(matchLegend),/storage|navigator\.|fetch\(|\.sendBeacon|console\.|location\.|\.pushState|\.replaceState|\.cookie|shopEvent|\.checkout\(|\.setItem\(/i);
});

test("Related display never invents a match, expands cart quantities or uses more than three",()=>{
  const price=()=>quote(2,false,[15,10],40.99);
  const calc=list=>previewLineup(list,price,setAmount,2);
  for(const invalid of [[],[null],[team[0],team[0]],[team[0],rows[0]],team])assert.equal(calc(invalid),null);
  assert.deepEqual(calc(team.slice(0,1)),{total:3076,amounts:[3076]});
  assert.deepEqual(calc(team.slice(0,2)),{total:4613,amounts:[3076,1537]});
  assert.deepEqual(calc(team.slice(0,3)),{total:6151,amounts:[3076,1537,1538]});
  assert.equal(calc([team[0],team[2]]).total,4613);
  assert.equal(previewLineup([team[0]],()=>null,setAmount,2),null);
  assert.equal(previewLineup([team[0]],()=>({...price(),finalPrice:NaN}),setAmount,2),null);
  assert.equal(previewLineup(team.slice(0,2),r=>quote(2,false,r===team[0]?[15,10]:[15],40.99),setAmount,2),null);
  assert.equal(previewLineup(team.slice(0,2),r=>quote(2,r===team[0],[],40.99),setAmount,2),null);
});

test("Mixed comparisons match the actual active planner rounding with and without events and membership",()=>{
  for(const [dec,regular] of [[2,40.99],[2,799.49],[0,32190]])for(const member of [true,false])for(const rates of [[15,10],[15],[]]){
    const get=r=>quote(dec,member,rates,regular+(r===team[2]?3:0));
    for(const n of [1,2,3]){
      const group=team.slice(0,n);
      const expected=setAmount(group.map(get),n>1,dec);
      const result=previewLineup(group,get,setAmount,dec);
      assert.equal(result.total,expected.total);
      assert.equal(result.amounts.reduce((x,y)=>x+y),expected.total);
      assert.equal(result.amounts[0],Math.round(get(group[0]).finalPrice*10**dec));
      assert.ok(result.amounts.every(v=>Number.isSafeInteger(v)&&v>0));
    }
  }
});

test("Review shell only. Excludes the production binding, shared host, gallery, experiment, owner and empty feeds",()=>{
  const title=/function legendStudio\(|ls-summary|openLegendStudy:|data-ls-pick/;
  const pub=mock();pub.setup.publicStore=true;
  const owner=mock();owner.setup.owner=true;
  const other=mock();other.setup.catalog=[];
  for(const page of [withShopPages(pub,{},true,null,true),render("",pub),render("",other),render("",owner),
    ...["https://mision13.com","https://m13-storefront.internal","https://preview.mision13.com.invalid","http://preview.mision13.com","https://preview.mision13.com:8443"].map(host=>render("",mock(),host)),
    ...["A","B","split","A-cutout","wheel"].map(arm=>render("qa=1&design="+arm))]){
    assert.doesNotMatch(payload(page),title);
  }
  for(const query of ["","lang=es&currency=MXN","qa=1&collection=legends","lang=en&currency=USD"]){
    const base=mock(),page=render(query,base),plain=withShopPages(base,{},false,req(query));
    assert.deepEqual(page.setup,plain.setup);
    assert.match(page.client,/function legendStudio\(/);
    assert.match(page.client,/function firstLook\(/);
    assert.ok(page.styles.includes("#shelf-anime.shelf-grid"));
    const code=page.adaptCatalog(controller);
    assert.equal(page.adaptCatalog(controller.replaceAll("\n","\r\n")),code);
    assert.match(code,/openLegendStudy:/);
    for(const text of [code,page.client])new Function("return ("+text+")");
    assert.ok(gzipSync(payload(page)).length-gzipSync(payload(plain)).length<23000);
  }
});
