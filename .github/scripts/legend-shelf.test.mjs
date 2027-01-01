import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gzipSync} from "node:zlib";
import {quoteUnit} from "../../_preview_src/first-drop.mjs";
import {setAmount} from "../../_preview_src/catalog-select.mjs";
import {withPreviewCollection,withShopPages} from "../../_preview_src/preview-pages.mjs";
import {foldLegend,matchLegend,legendRoster,chooseLegend,lineupAction,legendStudio,previewLineup,legendCardPrices} from "../../_preview_src/legend-shelf.mjs";

const src=readFileSync(new URL("../../_preview_src/first-drop.mjs",import.meta.url),"utf8").replaceAll("\r\n","\n");
const controller=src.slice(src.indexOf("function start(quote,"),src.indexOf("const cartLayoutStyles=")).trim();
const rows=legendRoster(), all=rows.filter(r=>r.concept);
const names=q=>rows.filter(r=>matchLegend(r,q,foldLegend)).map(r=>r.key);
const team=rows.filter(r=>r.group==="tide");
const mock=()=>({setup:{canonical:true,publicStore:false,catalog:[{type:"anime",id:"new-ref-03"}]},client:"api=>({})",styles:""});
const req=(query="",origin="https://preview.mision13.com")=>new Request(origin+"/shop?"+query);
const render=(q="",base=mock(),origin)=>withPreviewCollection(base,{},req(q,origin));
const payload=v=>v.styles+v.client+(v.adaptCatalog?.(controller)??"");
const quote=(dec,member,discounts,price)=>quoteUnit({regular:{USD:price},promoMarkets:["USD"]},
  "USD",discounts.map(pct=>({pct})),member?"qualifying":"signed_out",
  {repeatMember:true,emailSignupPct:5,shopifyFloor:true,markets:{USD:{dec,threshold:29}}});

test("Shelf prices use one quote, including member pricing, and no false strike after the sale",()=>{
  const usd=n=>"$"+n.toFixed(2),mxn=n=>"MX$"+n.toFixed(2);
  for(const member of [false,true])for(const alerts of [[15,10],[10],[]]){
    const q=quote(2,member,alerts,40.99);
    assert.deepEqual(legendCardPrices(q,usd,2),{price:usd(q.finalPrice),before:member||alerts.length?"$40.99":""});
  }
  assert.deepEqual(legendCardPrices({regular:758.66,finalPrice:569.01},mxn,2),{price:"MX$569.01",before:"MX$758.66"});
  for(const regular of [undefined,NaN,Infinity,9,10,10.004]){
    assert.deepEqual(legendCardPrices({regular,finalPrice:10},usd,2),{price:"$10.00",before:""});
  }
  for(const value of [null,{regular:60,finalPrice:0},{regular:60,finalPrice:NaN}]){
    assert.deepEqual(legendCardPrices(value,usd,2),{price:"",before:""});
  }
});

test("Twenty concepts stay separate from the five commerce cards and styles",()=>{
  assert.equal(rows.length,25);
  assert.equal(new Set(rows.map(r=>r.key)).size,25);
  assert.deepEqual(rows.filter(r=>!r.concept).map(r=>r.key),["infinity","solar","apex","summoner","pocket"]);
  assert.equal(all.length,20);
  assert.ok(rows.filter(r=>r.group==="veil").length>3);
  for(const r of rows){
    assert.match(r.key,/^[a-z-]+$/);
    assert.equal(r.names.length,3);
    assert.equal(r.series.length,3);
    assert.equal(r.story.length,r.concept?3:0);
    for(const phrase of [...r.names,...r.series,...r.story]){
      assert.ok(phrase.length>2);
      assert.doesNotMatch(phrase,/[\p{Script=Han}<>]|aliexpress|1688|supplier|officially licensed|best.?sell/iu);
    }
    if(!r.concept)continue;
    assert.ok(!("sku" in r||"id" in r||"stock" in r||"price" in r));
    assert.ok(!("photo" in r||"symbol" in r||"merchandiseId" in r));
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

test("Related choices replace only the requested extra, follow the new first, and cannot cross a series",()=>{
  const [a,b,c,d]=team;
  assert.deepEqual(chooseLegend([a],b),[a,b]);
  assert.deepEqual(chooseLegend([a,b],c),[a,b,c]);
  assert.deepEqual(chooseLegend([a,b,c],d),[a,b,d]);
  assert.deepEqual(chooseLegend([a,b,c],d,"pick",1),[a,d,c]);
  assert.deepEqual(chooseLegend([a,b,c],a,"remove"),[b,c]);
  assert.deepEqual(chooseLegend([b,c],a),[b,c,a]);
  assert.deepEqual(chooseLegend([b],b,"remove"),[]);
  for(const v of [chooseLegend([a],rows[0]),chooseLegend([a],a),chooseLegend([a,b,c],d,"pick",0),chooseLegend([a,b],d,"remove"),chooseLegend([a,a],b),chooseLegend([a],null)])assert.equal(v,null);
});

test("No comparison, unconfigured or reference item can fall through to an order action",()=>{
  const real=rows.filter(r=>!r.concept);
  assert.equal(real.length,5);
  for(const origin of rows){
    const same=rows.filter(r=>r!==origin&&r.group===origin.group);
    assert.equal(lineupAction(origin,[origin],false),origin.concept?"concept":"native");
    for(const x of same){
      assert.equal(lineupAction(origin,[origin,x],false),origin.concept||x.concept?"review":"separate");
      assert.equal(lineupAction(origin,[x],false),x.concept?"review":"details");
      if(!origin.concept)assert.equal(lineupAction(origin,[origin,x],true),"pack");
    }
  }
  assert.equal(lineupAction(rows[0],[],false),"blocked");
  const html=payload(render("lang=es&currency=MXN"));
  assert.match(html,/ls-mini-price/);
  assert.match(html,/ls-review/);
  assert.match(html,/Photo pending/);
  assert.doesNotMatch(html,/Character emblem|Add Solar Striker only|function legendArt/);
});

test("Half-price examples preserve per-character pennies on reorder and reprice on changing the lead",()=>{
  const [a,b,c]=team;
  const varied=[[2,4099,3049,5599],[2,75867,45399,62950],[0,32190,24599,28000]];
  for(const x of [1999,2500,3049,4900,5175])for(const y of [2249,2300,2499,4099])for(const z of [1149,2000,3125,4000,5995])varied.push([2,x,y,z]);
  for(const [dec,...cents] of varied)for(const member of [false,true])for(const discounts of [[15,10],[15],[]]){
    const k=10**dec;
    const get=r=>quote(dec,member,discounts,cents[team.indexOf(r)]/k);
    const calc=order=>previewLineup(order,get,setAmount,dec);
    for(const order of [[a,b,c],[a,c,b],[b,c],[c,b],[b,c,a],[a,c],[b]]){
      const price=calc(order);
      const raw=order.map(r=>cents[team.indexOf(r)]);
      const base=raw[0]+raw.slice(1).reduce((sum,n)=>sum+Math.ceil(n/2),0);
      const expected=gross=>gross-[...discounts,...(member?[5]:[])].reduce((sum,p)=>sum+Math.floor(gross*p/100),0);
      assert.equal(price.total,expected(base));
      assert.equal(price.amounts[0],expected(raw[0]));
      assert.equal(price.amounts.reduce((x,y)=>x+y,0),price.total);
    }
    const standard=calc([a,b,c]), swapped=calc([a,c,b]);
    assert.deepEqual(swapped.amounts,[standard.amounts[0],standard.amounts[2],standard.amounts[1]]);
  }
});

test("Mixed currency, stale quote, stale event and invalid minor units never show half-off totals",()=>{
  const [a,b]=team;
  const current=quote(2,false,[15,10],40.99);
  for(const change of [{finalPrice:30},{currency:"EUR"},{regular:0},{rows:[null]},{rows:current.rows.map(row=>({...row,ev:{id:"new"}}))}]){
    assert.equal(previewLineup([a,b],r=>r===a?current:{...current,...change},setAmount,2),null);
  }
  assert.equal(previewLineup([a,b],()=>current,setAmount,1),null);
  assert.equal(previewLineup([a,b],()=>current,(xs,isExtra)=>isExtra?{total:1}:setAmount(xs,false,2),2),null);
});

test("Production shelves use the purchase renderer. Exclude other hosts, gallery, experiment, owner and empty feeds",()=>{
  const title=/function legendStudio\(|ls-summary|openLegendStudy:|data-ls-pick/;
  const pub=mock();pub.setup.publicStore=true;
  const owner=mock();owner.setup.owner=true;
  const other=mock();other.setup.catalog=[];
  const release=withShopPages(pub,{},true,null,true);
  assert.equal(typeof release.finishLegends,"function");
  assert.match(payload(release),title);
  for(const page of [withShopPages(pub,{},true,null,false),render("",pub),render("",other),render("",owner),
    ...["https://mision13.com","https://m13-storefront.internal","https://preview.mision13.com.invalid","http://preview.mision13.com","https://preview.mision13.com:8443"].map(host=>render("",mock(),host)),
    ...["A","B","split","A-cutout","wheel"].map(arm=>render("qa=1&design="+arm))]){
    assert.doesNotMatch(payload(page),title);
  }
  for(const query of ["","lang=es&currency=MXN","qa=1&collection=legends","lang=en&currency=USD"]){
    const base=mock(),page=render(query,base),plain=withShopPages(base,{},false,req(query));
    assert.deepEqual(page.setup,plain.setup);
    assert.match(page.client,/function legendStudio\(/);
    assert.ok(page.client.includes('t("Add","Agregar","Adicionar")'));
    assert.ok(page.client.includes('b.dataset.lsAction=active?"remove":full?"swap":"add"'));
    assert.match(page.styles,/\.ls-toggle\[data-ls-action="add"\]\{[^}]*background:#62e6aa;[^}]*min-height:44px/);
    assert.doesNotMatch(payload(page),/9L[\s-]?3D|data-ls-src|Printed Toys Store/i);
    assert.match(page.client,/function firstLook\(/);
    assert.ok(page.styles.includes("#shelf-anime.shelf-grid"));
    assert.match(page.styles,/#shelf-anime\[data-legend-rows="2"\]:not\(\[hidden\]\)\{[^}]*grid-template-rows:repeat\(2,max-content\)!important;[^}]*grid-auto-flow:column!important/);
    assert.match(page.styles,/height:44px!important;min-height:44px!important/);
    assert.match(page.client,/row\.dataset\.legendRows="2"/);
    assert.match(page.client,/const pitch=row\.children\[stride\]\.offsetLeft/);
    assert.match(page.client,/Math\.round\(pos\/Math\.max\(1,pitch\)\)\*stride\+1/);
    assert.match(page.client,/tile\.replaceChildren\(action\)/);
    assert.match(page.client,/desc\.replaceChildren\(title,unit\)/);
    assert.match(page.client,/function legendCardPrices\(/);
    assert.match(page.client,/unit\.append\(old\)/);
    assert.match(page.styles,/\.lp-unit s\{[^}]*text-decoration:line-through/);
    const code=page.adaptCatalog(controller);
    assert.equal(page.adaptCatalog(controller.replaceAll("\n","\r\n")),code);
    assert.match(code,/openLegendStudy:/);
    for(const text of [code,page.client])new Function("return ("+text+")");
    assert.ok(gzipSync(payload(page)).length-gzipSync(payload(plain)).length<23000);
  }
});
