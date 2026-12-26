import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {renderDemoHtml,packModel,quoteUnit,quoteCart} from "../../private-demo.mjs";
import {newCollection,collectionArt,mountCollection,previewPacks} from "../../_preview_src/discover.js";

const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const html=renderDemoHtml("local-check");
const data=JSON.parse(html.match(/id="demo-data">([^<]+)</)[1]);
const model=packModel(data);
const sandbox={window:{}};
runInNewContext(read("_preview_src/catalog-data.js"),sandbox);
const classic=JSON.parse(JSON.stringify(sandbox.window.MISION13_PREVIEW));
function store(){
  const map=new Map(classic.products.flatMap(product=>product.variants.map(v=>[v.sku,{...v,product}])));
  return {map,kit:previewPacks(classic.products,map)};
}
const packs=data.products.filter(p=>p.pack);
const cost=(prod,currency="USD",status="signed_out",period=data.events)=>quoteUnit(prod,currency,period,status,data).finalPrice;
const line=p=>p.pack?model.key(p,model.initial(p)):p.id+"::"+p.variants[0].id;
const cart=(entries,currency,status,period=data.events)=>quoteCart({cart:new Map(entries),currency,lang:"en"},data,model,period,status,"Email",quoteUnit);

test("New arrivals are a shared, top-level catalog and can never enter either cart",()=>{
  assert.deepEqual(data.newArrivals,newCollection());
  assert.equal(new Set(data.newArrivals.map(x=>x.id)).size,30);
  const {kit}=store();
  for(const item of data.newArrivals){
    for(const lang of ["en","es"])assert.ok(item.title[lang] && item.subtitle[lang]);
    assert.match(collectionArt(item.art),/^<svg /);
    assert.doesNotMatch(collectionArt(item.art),/script|href|<image\b/i);
    assert.equal(model.resolve(item.id+"::red"),null);
    assert.equal(kit.restore(item.id),null);
    assert.throws(()=>cart([[item.id,1]],"USD","signed_out"),RangeError);
  }
  for(const p of ["_preview_src/index.html","_preview_src/app.js","_preview_src/catalog-data.js","_preview_src/discover.js"]){
    assert.doesNotMatch(read(p),/aliexpress|alibaba|\bdsers\b|\bSUP-\d+|private-testing|M13-1001|xwechat_files|23dream|@gmail\.com/i);
  }
  const page=read("_preview_src/index.html");
  assert.ok(page.indexOf('id="new"')>=0 && page.indexOf('id="new"')<page.indexOf('class="hero"'));
  assert.ok(html.indexOf('id="new-arrivals-section"')<html.indexOf('id="product-grid"'));
  assert.match(read("_preview_src/app.js"),/mountCollection\(newSection,newCollection\(\),collectionArt\)/);
  assert.match(html,/mountCollection\(discovery,DATA.newArrivals/);
});

test("All 93,816 color and stand combinations preserve order, repeats and optional stands",()=>{
  let count=0;
  for(const p of packs.filter(p=>p.pack.bare)){
    const keys=new Set();
    for(let i=0;i<6**p.pack.colors.length;i++){
      const colors=p.pack.colors.map((_,place)=>model.colors[Math.floor(i/(6**place))%6].id);
      for(const stands of [p.pack.stands,0]){
        const selection={colors,stands,bosses:[]}, key=model.key(p,selection);
        const item=model.resolve(key);
        assert.deepEqual(item.selection,selection);
        assert.deepEqual(item.variant.figures.map(v=>v.id),colors);
        assert.equal(item.prod.regular,stands?p.regular:p.pack.bare);
        assert.ok(!keys.has(key)); keys.add(key); count++;
      }
    }
  }
  assert.equal(count,(36+216+46656)*2);
});

test("All 456 Duel and Vault choices resolve the exact opponent or finish",()=>{
  let count=0;
  for(const p of packs.filter(p=>p.pack.bosses)){
    for(let i=0;i<6**p.pack.colors.length;i++){
      const s=model.initial(p);
      s.colors=s.colors.map((_,j)=>model.colors[Math.floor(i/(6**j))%6].id);
      const idx=p.pack.bosses.findIndex(a=>a.length>1);
      for(const pick of p.pack.bosses[idx]){
        s.bosses[idx]=pick;
        const item=model.resolve(model.key(p,s));
        assert.deepEqual(item.selection,s);
        assert.equal(item.variant.figures.at(-1).id,pick);
        assert.ok(item.variant.images.every(v=>v?.startsWith("/catalog/assets/")));
        count++;
      }
    }
  }
  assert.equal(count,456);
});

test("Invalid mixes and fixed pack aliases fail closed. Edits preserve quantities, merge equivalents and respect limits",()=>{
  const p=model.product("pack-trio-rgb"), start=line(p);
  const mix=model.key(p,{...model.initial(p),colors:["white","white","black"],stands:0});
  const other=line(model.product("pack-squad-6"));
  const basket=new Map([[start,3],[mix,4],[other,1]]);
  for(const bad of ["pack-trio-rgb::trio-rgb",start+"::extra",start.replace("red","brown"),start.replace("red.",""),start.replace(/1$/,"2"),"squad-base::bad",start.replace("::::","::filo::")]){
    assert.equal(model.resolve(bad),null);
    assert.equal(model.replace(basket,start,bad),false);
  }
  assert.equal(model.replace(basket,start,other),false);
  assert.ok(model.replace(basket,start,mix));
  assert.deepEqual([...basket],[[mix,7],[other,1]]);
  basket.set(start,4);
  assert.equal(model.replace(basket,start,mix),false);
  assert.deepEqual([...basket],[[mix,7],[other,1],[start,4]]);
});

test("The classic preview restores validated components after reload and preserves the original preset",()=>{
  const {kit,map}=store();
  for(const p of kit.bundles){
    const original=map.get(p.variants[0].sku);
    let item=original;
    const contents=[...item.components];
    const choices=kit.options(item);
    for(let j=0;j<choices.length;j++)item=kit.change(item,j,choices[j].at(-1));
    if(p.bare)item=kit.change(item,choices.length,"0");
    const after=store().kit.restore(item.sku);
    assert.deepEqual(after.components,item.components);
    assert.deepEqual(original.components,contents);
    assert.ok(item.custom);
    assert.equal(kit.change(item,0,kit.stand),null);
    assert.equal(kit.change(item,-1,""),original);
    assert.equal(kit.restore(item.sku+".5"),null);
    assert.equal(kit.restore(item.sku.replace(".5.",".9.")),null);
    assert.equal(kit.restore("mix.__proto__.0.0.0"),null);
  }
});

test("Classic and mobile prices agree in five markets with either stand choice. MX excludes discounts",()=>{
  for(const p of data.products){
    const c=classic.products.find(q=>q.id===p.id);
    for(const currency of Object.keys(data.markets)){
      assert.equal(c.prices[currency],p.regular[currency]);
      assert.equal(c.eventPrices[currency],cost(p,currency));
      if(p.pack?.bare){
        assert.equal(c.bare.prices[currency],p.pack.bare[currency]);
        assert.equal(c.bare.eventPrices[currency],cost({...p,regular:p.pack.bare},currency));
      }
      if(currency==="MXN")assert.equal(cost(p,currency,"qualifying"),p.regular.MXN);
    }
  }
  for(const [id,us,mx,usBare,mxBare] of [["squad-base",19.87,369],["pack-duo-base-13",39.74,699,29.99,529],
    ["pack-trio-rgb",49.49,899,39.74,729],["pack-squad-6",97.49,1789,78.74,1449],["action-stand-13",9.97,179]]){
    const p=model.product(id);
    assert.equal(cost(p),us);assert.equal(cost(p,"MXN"),mx);
    if(usBare){
      const bare=model.prepare(p,{...model.initial(p),stands:0}).prod;
      assert.equal(cost(bare),usBare);assert.equal(cost(bare,"MXN"),mxBare);
      for(const currency of ["USD","MXN"])for(const status of ["signed_out","qualifying"]){
        const stand=cost(model.product("action-stand-13"),currency,status);
        assert.ok(cost(p,currency,status)<cost(bare,currency,status)+stand*p.pack.stands);
      }
    }
  }
});

test("Per-unit prices, cart lines, total discount and receipt agree over 4,840 market/offer baskets",()=>{
  const inputs=data.products.map(line);
  const cases=inputs.flatMap((key,i)=>[...Array.from({length:6},(_,n)=>[[key,n+1]]),...inputs.slice(i+1).map(other=>[[key,1],[other,1]])]);
  let count=0;
  for(const currency of Object.keys(data.markets))for(const status of ["signed_out","qualifying"])
    for(const period of [[],[data.events[0]],data.events,[data.events[1]]]) for(const entries of cases){
      const q=cart(entries,currency,status,period);
      const minor=v=>Math.round(v*(10**data.markets[currency].dec));
      assert.equal(q.lines.reduce((n,l)=>n+minor(l.lineNet),0),minor(q.netSub));
      assert.equal(q.lines.reduce((n,l)=>n+minor(l.unitNet)*l.qty,0)+minor(q.shipping),minor(q.grandTotal));
      assert.equal(q.discLines.reduce((n,d)=>n+minor(d.amt),0),minor(q.totalSaved));
      assert.equal(minor(q.regularSub)-minor(q.totalSaved),minor(q.netSub));
      if(currency==="MXN" || !period.length)assert.equal(q.totalSaved,0);
      if(status!=="qualifying")assert.equal(q.emailRewardUsed,false);
      count++;
    }
  assert.equal(count,4840);
});


test("Phone defaults honor market hints without embedding request data. Countdown rows are valid on first render",()=>{
  for(const [input,code] of [["MX","MXN"],["US","USD"],["PE","PEN"],["ES","EUR"],["CL","CLP"],["unknown-location","USD"]]){
    const page=renderDemoHtml("local-check",input);
    const cfg=JSON.parse(page.match(/id="demo-data">([^<]+)</)[1]);
    assert.equal(cfg.defaultCurrency,code);
    assert.doesNotMatch(page,/unknown-location|r\.remainingMs/);
    assert.match(page,/fmtTableTimer\(Date.parse\(r.ev.endUtc\) - ms\)/);
  }
  const p=model.product("pack-trio-rgb");
  for(const bad of [null,undefined,{},[],42])assert.equal(model.resolve(bad),null);
  assert.equal(model.valid(p,{...model.initial(p),colors:Array(3)}),false);
});

test("Every deep link opens its own product first. Filtering and saved items never touch an account",()=>{
  const storage=new Map();
  const scope={
    document:{createElement:()=>({}),head:{appendChild:()=>{}}},
    sessionStorage:{getItem:key=>storage.get(key)??null,setItem:(k,v)=>storage.set(k,v)},
    location:{hash:"#new",pathname:"/",search:""}, history:{replaceState:()=>{}}
  };
  const mount=runInNewContext("("+mountCollection.toString()+")",scope);
  const root={classList:{add(){},toggle(){}},setAttribute(){},contains:()=>true,scrollIntoView(){},querySelector:()=>null,
    addEventListener:(name,fn)=>{root.click=dataset=>fn({target:{closest:()=>({dataset})}})}};
  const items=newCollection();
  let view=mount(root,items,collectionArt);
  assert.equal(view.isRoute("#new"),true);
  assert.equal(view.isRoute("#new-unknown"),false);
  view.set("en","USD",true);
  for(const x of items){
    scope.location.hash="#"+x.id;
    assert.equal(view.isRoute(scope.location.hash),true);
    view.jump();
    assert.equal(root.innerHTML.match(/data-new-id="([^"]+)"/)[1],x.id);
    assert.equal((root.innerHTML.match(/<article /g)||[]).length,30);
  }
  root.click({ncFilter:"gear"});
  assert.equal((root.innerHTML.match(/<article /g)||[]).length,items.filter(x=>x.type==="gear").length);
  root.click({ncSave:"new-trail-bike"});
  view=mount(root,items,collectionArt);
  view.set("es","MXN",true);
  root.click({ncFilter:"saved"});
  assert.equal((root.innerHTML.match(/<article /g)||[]).length,1);
  assert.match(root.innerHTML,/Moto de montaña/);
  root.click({ncSave:"new-trail-bike"});
  assert.match(root.innerHTML,/role="status"/);
  assert.doesNotMatch(root.innerHTML,/<article /);
});
