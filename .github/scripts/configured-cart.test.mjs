import test from "node:test";
import assert from "node:assert/strict";
import {buildSelection,createSelection,configuredCheckout,cleanShopLink,readStockCaps,photoCheckout} from "../../_preview_src/configured-cart.mjs";
import {setAmount,figurePlanner,compareFigures,colorPlan} from "../../_preview_src/catalog-select.mjs";
import {arrivalCollection} from "../../_preview_src/preview-pages.mjs";
import {guestCampaignRegular,quoteUnit} from "../../_preview_src/first-drop.mjs";

const host="https://preview.mision13.com",shop="https://unit-test.myshopify.com";
const rates={USD:[5.99,29,2],MXN:[119,669,2],EUR:[4.99,33,2],CLP:[6000,31990,0],PEN:[20,125,2]};
const markets=new Map(["US","MX","ES","CL","PE"].map((c,i)=>[c,Object.keys(rates)[i]]));
const families=arrivalCollection(a=>a);
const kinds=["squad-base","filo-oscuro","spider-mech","dummy-9","clone-8","action-stand-13"];
const catalog=families.map((f,i)=>({id:"new-"+kinds[i],type:f.category,limit:i===0?9:0,
  choices:f.colors.map(c=>({code:c.key,label:{en:c.label,es:c.label},limit:9})),title:{en:f.name,es:f.name},
  prices:i===0?[19.87,369,17.99,17242,63.67]:i===4?[31.12,579,28.49,28117,110.17]:
    i===5?[9.97,179,9.74,9742,35.9]:[30.74,569,26.99,27367,107.17]}));
const baseFormats=[{id:"new-multicolor",choices:[{code:"3",prices:[39.74,729,29.99,29242,112.42]},{code:"6",prices:[78.74,1449,52.49,50242,194.92]}]}];
const promoEvents=[15,10].map(pct=>({pct,name:pct===15?{en:"Launch",es:"Lanzamiento"}:{en:"New Year",es:"Año Nuevo"},startUtc:"2026-12-26T18:51:00Z",endUtc:"2027-01-03T18:51:00Z"}));
const setup={catalog,baseFormats,rates,promoEvents,memberRule:"repeat-v1",shopifyPromoSynced:true};
const resolve=lines=>({lines,blocked:[],routed:lines.map(([key,qty])=>({key,qty,variant:"12345678901234"}))});
const context={cc:"US",setup,resolve,now:Date.parse("2026-12-30T02:00:00Z"),markets,host,shop};
const duo={kind:"offer",id:"new-squad-base",colors:["red","blue"],n:1};
const body={currency:"USD",lang:"en",gross:3974,basis:2981,lines:[],selected:[duo]};
test("PT_BR selection localizes fulfillment labels without changing items, market, quantity, or prices",()=>{
  const base=buildSelection(body,context);
  const br=buildSelection({...body,lang:"pt"},context);
  assert.equal(br.language,"PT_BR");
  assert.deepEqual(br.manual[0].attributes,[{key:"Figura 1",value:"Vermelho"},{key:"Figura 2",value:"Azul"}]);
  assert.deepEqual({...br,language:"EN",manual:br.manual.map((p,i)=>({...p,attributes:base.manual[i].attributes}))},base);
  assert.equal(buildSelection({...body,lang:"es"},context).language,"ES");
  assert.equal(buildSelection({...body,lang:"zz"},context),undefined);
});
function capture(entries,cc,member=false,active=true,lines=[]){
  const m=markets.get(cc),lang=cc==="US"?"en":"es",tr=(a,b)=>lang==="es"?b:a;
  const byId=new Map([...catalog,...baseFormats].map(p=>[p.id,p]));
  const dec=rates[m][2],k=10**dec;
  function quoteItem(p,c){
    const price=(p.choices.find(x=>x.code===c)?.prices||p.prices)[Object.keys(rates).indexOf(m)];
    return quoteUnit({regular:{[m]:guestCampaignRegular(price,dec)},promoMarkets:[m]},m,active?promoEvents:[],member?"qualifying":"signed_out",
      {markets:{[m]:{dec,threshold:Infinity}},shopifyFloor:true,emailSignupPct:5,repeatMember:true});
  }
  const api={setup,byId,tr,currency:()=>m,lang:()=>lang,existingLines:()=>lines,lineLimit:()=>9,money:String,quoteItem};
  const p=figurePlanner(api,String,arrivalCollection,colorPlan,compareFigures,setAmount);
  p.restore(entries);
  assert.deepEqual(p.save().length,entries.length);
  const regularSub=lines.reduce((sum,[_key,n])=>sum+n*Math.round(quoteItem(catalog[0],"red").regular*k),0);
  const b=p.combine({shippingBasis:0,payload:{lines,subtotal:0,regularSub}});
  const input={selected:p.save(),lines,currency:m,lang,gross:b.gross,basis:b.shippingBasis};
  const plan=buildSelection(input,{...context,cc,now:active?context.now:Date.parse("2027-01-03T18:51:00Z")});
  assert.ok(plan);
  assert.equal(plan.gross,b.gross);
  assert.equal(plan.basis,b.shippingBasis);
  assert.equal(b.payload.subtotal,b.shippingBasis-(member?Math.floor(b.gross*5/100):0));
  assert.match(p.checkout(b),/data-mix-checkout/);
  return {b,plan,input,display:p.read(entries[0]),p};
}
test("All 19 singles, 2/3, set compositions and regular lines agree in five markets before and after campaign expiry",()=>{
  for(const cc of markets.keys())for(const member of [false,true])for(const active of [true,false]){
    let finishes=0;
    for(const f of families)for(const c of f.colors){
      for(const n of f.slug==="stand"?[1]:[1,2,3]){
        const r=capture([{kind:"kit",id:f.slug,colors:Array(n).fill(c.key),n:1}],cc,member,active);
        assert.equal(r.plan.manual[0].attributes.length,n);
        assert.equal(r.plan.manual[0].handle.endsWith("-core"),n>1);
      }
      finishes++;
    }
    assert.equal(finishes,19);
    const line=(kind,colors)=>({kind,colors,n:1});
    const result=capture([duo,line("glow",["blue","blue","red"]),line("six",["green","red","blue","black","white","yellow"]),
      line("bosses",["redblk","blue","red","white"]),line("squad",["red","red","blue","whtblu","black","clear","gray"])],
      cc,member,active,[["new-squad-base~red",1]]);
    assert.deepEqual(result.plan.manual.map(l=>l.attributes.length),[2,3,6,4,7]);
    assert.equal(result.plan.plain.length,1);
    assert.equal(result.b.payload.shipping,0);
  }
});
test("Selected bag preserves repeats, the exact guest offer and pre-member shipping basis",()=>{
  for(const [cc,two,three] of [["US",2981,3976],["MX",55350,73800]]){
    assert.equal(capture([duo],cc).b.payload.subtotal,two);
    const repeated=capture([{...duo,colors:["red","red","blue"]}],cc);
    assert.equal(repeated.b.payload.subtotal,three);
    const v=repeated.plan.manual[0].attributes;
    assert.equal(v[0].value,v[1].value);assert.notEqual(v[0].key,v[1].key);
    assert.equal(capture([duo],cc,true).b.payload.shipping,cc==="US"?0:11900);
  }
});
test("No partial checkout, arbitrary product keys, stock bypass, price overrides or customer fields",()=>{
  assert.ok(buildSelection(body,context));
  for(const change of [{basis:1},{gross:1},{lang:"xx"},{email:"invalid"},{selected:[]},
    {selected:[{...duo,colors:["red","green","unknown"]}]},{selected:[{...duo,n:0}]},
    {selected:[{...duo,id:"new-mech-stand"}]},{selected:[{...duo,id:"new-squad-base",discount:1}]},
    {selected:[{...duo,kind:"constructor"}]},{selected:[{...duo,kind:"kit",id:"stand"}]},
    {selected:[{...duo,kind:"squad"}]},{selected:[{...duo,colors:["red","blue","red","blue"]}]}]){
    assert.equal(buildSelection({...body,...change},context),undefined);
  }
  assert.equal(buildSelection(body,{...context,resolve:()=>({lines:[],routed:[],blocked:[{reason:"quantity"}]})}),undefined);
  assert.equal(setAmount([],false,2),null);
});
test("Storefront response must match every requested SKU, color, total, quantity and the approved destination",async()=>{
  const plan=buildSelection(body,context);
  const id="gid://shopify/ProductVariant/12345678123456",url=shop+"/en/cart/c/example?key=demo";
  const amount=amount=>({amount,currencyCode:"USD"});
  const node={quantity:1,attributes:plan.manual[0].attributes,merchandise:{id}};
  const cart={checkoutUrl:url,totalQuantity:1,cost:{subtotalAmount:amount("39.74"),totalAmount:amount("29.81")},
    lines:{pageInfo:{hasNextPage:false},nodes:[node]}};
  const send=(edits={},mods={},alerts=[])=>async(q,v)=>{
    if(q.includes("MatchSelections"))return {p0:{variants:{nodes:[{id,availableForSale:true,sku:plan.manual[0].sku,price:amount("39.74"),...mods}]}}};
    assert.deepEqual(v.cart.buyerIdentity,{countryCode:"US"});
    assert.equal(v.cart.lines[0].merchandiseId,id);
    assert.equal(v.cart.lines[0].attributes.length,2);
    return {cartCreate:{cart:{...cart,...edits},warnings:alerts,userErrors:[]}};
  };
  assert.deepEqual(await createSelection(plan,send(),shop),{url});
  for(const v of [{totalQuantity:0},{checkoutUrl:"https://other.example/cart/c/example"},{lines:{...cart.lines,nodes:[]}},
      {cost:{...cart.cost,totalAmount:amount("29.82")}},{lines:{...cart.lines,nodes:[{...node,attributes:[]}]}}])
    assert.ok((await createSelection(plan,send(v),shop)).issue);
  for(const v of [{availableForSale:false},{sku:"OTHER"},{price:amount("1")}])assert.ok((await createSelection(plan,send({},v),shop)).issue);
  assert.ok((await createSelection(plan,send({},{},[{code:"MERCHANDISE_OUT_OF_STOCK"}]),shop)).issue);
  for(const u of [shop+"/account",shop+"@other.example/cart/c/1","/cart/c/1",shop+"/admin"])assert.equal(cleanShopLink(u,shop),undefined);
});
test("Only bounded same-origin JSON POSTs reach the cart adapter",async()=>{
  const url=host+"/review/try/selected-bag",headers={Origin:host,"Content-Type":"application/json"};
  for(const req of [new Request(url),new Request(url,{method:"POST",body:"{}",headers:{...headers,Origin:"null"}}),
      new Request(url,{method:"POST",body:"{}",headers:{...headers,"Sec-Fetch-Site":"cross-site"}}),new Request(url+"?price=0",{method:"POST",headers,body:"{}"}),
      new Request(url,{method:"POST",headers,body:"x".repeat(12290)}),new Request(url,{method:"POST",headers,body:"{}"})]){
    const res=await configuredCheckout(req,context);
    assert.ok([403,409,413].includes(res.status));assert.equal(res.headers.get("cache-control"),"no-store");
  }
});

test("Only canonical merchandise leaves the preview preflight, then checkout works without a server token", async()=>{
  const req=new Request(host+"/review/try/selected-bag",{method:"POST",body:JSON.stringify(body),
    headers:{Origin:host,"Content-Type":"application/json","Sec-Fetch-Site":"same-origin"}});
  const res=await configuredCheckout(req,{...context,setup:{...setup,promoEvents:setup.promoEvents.map(p=>({...p,startUtc:"2001-01-01T00:00:00Z",endUtc:"2099-01-01T00:00:00Z"}))}});
  assert.equal(res.status,200);
  const output=await res.json();
  assert.deepEqual(output,{plan:buildSelection(body,context)});
  assert.equal(res.headers.get("cache-control"),"no-store");
  assert.match(String(figurePlanner),/referrerPolicy:"origin"/);
  assert.match(String(figurePlanner),/mode:"cors",referrerPolicy:"no-referrer",credentials:"omit"/);
});

test("A $25 figure on sale for $20 costs $30 for two or $40 for three",()=>{
  for(const [pct,member] of [[[20],false],[[10,10],false],[[15],true],[[15,5],false]]){
    const q=Object.freeze({regular:25,finalPrice:20,rows:pct.map(pct=>({pct})),emailApplied:member});
    for(const n of [2,3]){
      const target=n===2?30:40;
      assert.equal(compareFigures(q,n,2).total,target);
      const actual=setAmount(Array(n).fill(q),true,2);
      // Two .5-cent savings are each floored independently by Shopify.
      // Customer-visible totals must agree with the exact payable amount.
      const splitRounding=n===2&&pct[0]===15?1:0;
      assert.equal(actual.total,target*100+splitRounding);
    }
  }
  assert.equal(setAmount([{regular:25,rows:[{pct:20}]},{regular:30}],true,2).total,3200);
  assert.equal(setAmount([{regular:25,rows:[{pct:20}]},{regular:30}],false,2).total,4400);
});

test("CORE handoff matches the discounted UI, member price and Shopify order rounding",()=>{
  for(const cc of markets.keys())for(const member of [true,false])for(const live of [true,false]){
    const k=10**rates[markets.get(cc)][2];
    for(const f of families.filter(f=>f.slug!=="stand"))for(const n of [2,3]){
      const entry={kind:"kit",id:f.slug,colors:Array.from({length:n},(_,i)=>f.colors[i%2].key),n:1};
      const {display,plan,b}=capture([entry],cc,member,live);
      assert.match(plan.manual[0].sku,/-CORE-[23]$/);
      assert.equal(display.total,b.payload.subtotal);
      assert.equal(display.total,display.quotes.reduce((sum,q)=>sum+Math.round(k*q.finalPrice),0));
      const single=capture([{...entry,colors:[entry.colors[0]]}],cc,member,live).b.payload.subtotal;
      assert.equal(Math.round(display.quotes[0].finalPrice*k),single);
      // Shopify rounds each percentage once on the entire cart.
      assert.ok(Math.abs(display.total-single*(n+1)/2)<=3);
      assert.equal(b.payload.shipping,plan.basis>=Math.round(k*rates[markets.get(cc)][1])?0:Math.round(k*rates[markets.get(cc)][0]));
    }
  }
  assert.equal(capture([duo],"US",true).b.payload.subtotal,2783);
  assert.equal(capture([duo],"MX",true).b.payload.subtotal,51660);
  assert.equal(capture([{...duo,colors:["red","red","blue"]}],"MX",true).b.payload.subtotal,68880);
  assert.equal(buildSelection({...body,gross:4416,basis:3313},context),undefined);
});

test("Repeated selections use whole-line discount rounding in the cart",()=>{
  for(const input of [duo,{kind:"six",colors:Array(6).fill("red")}]){
    const {b,p}=capture([{...input,n:2}],"US");
    assert.ok(p.row(0).includes("<b>"+b.payload.subtotal/100+"</b>"));
    if(input.kind==="six")assert.equal(b.payload.subtotal,13999);
  }
});

const named=[
  {kind:"six",colors:["red","blue","green","yellow","white","black"],n:1},
  {kind:"bosses",colors:["redblk","blue","red","white"],n:1},
  {kind:"squad",colors:["red","green","white","redblk","blue","red","gray"],n:1}
];
test("Product offer precedes whole-order events and permanent membership on the three named sets",()=>{
  for(const [i,line] of named.entries()){
    const {b,plan}=capture([line],"US");
    assert.equal(plan.manual[0].unit,[10499,16446,21745][i]);
    assert.equal(plan.manual[0].code,"BUNDLE-DISCOUNT-"+line.kind.toUpperCase());
    assert.equal(b.gross,[9332,13200,16000][i]);
    assert.equal(b.payload.total,[7000,9900,12000][i]);
    assert.equal(capture([line],"US",true).b.payload.total,[6534,9240,11200][i]);
    assert.match(b.totals,/Bundle discount.*Launch.*New Year.*With membership.*Member total/);
    const expired=capture([line],"US",true,false).b;
    assert.doesNotMatch(expired.totals,/Launch|New Year|With membership/);
    assert.equal(expired.payload.total,b.gross-Math.floor(b.gross*5/100));
  }
  const {b}=capture(named,"US");
  assert.equal(b.payload.total,28900);
  assert.equal(b.lineTotals.reduce((x,y)=>x+y,0),28900);
  assert.equal(capture([{...named[0],n:3}],"US").b.gross,27996);
  assert.match(capture(named,"MX").b.totals,/Descuento de paquete.*Lanzamiento.*Año Nuevo.*Total de miembro/);
});
test("Guest and signed-in totals match the US two-pair example, including the rounding cent and free shipping",()=>{
  const pair={kind:"kit",id:"base",colors:["red","blue"],n:1};
  const other={kind:"kit",id:"aracno",colors:["black","red"],n:1};
  for(const member of [false,true]){
    const {b,p}=capture([pair,other],"US",member);
    assert.equal(b.payload.regularSub,13496);assert.equal(b.gross,10123);
    assert.equal(b.shippingBasis,7593);assert.equal(b.payload.subtotal,member?7087:7593);
    assert.equal(b.payload.shipping,0);
    assert.equal(b.lineTotals.reduce((x,y)=>x+y,0),b.payload.total);
    assert.ok(p.row(1,b.lineTotals[1]).endsWith("<b>"+b.lineTotals[1]/100+"</b></div>"));
    assert.match(b.totals,/33.73.*101.23.*Launch \(−15%\).*−15.18.*New Year \(−10%\).*−10.12.*−5.06.*70.87/);
    assert.equal(b.totals.includes("member-quote"),!member);
    assert.equal(b.totals.includes("Member discount (−5%)"),member);
    const two=capture([pair],"US",member).b;
    assert.equal(two.shippingBasis,2981);assert.equal(two.payload.total,member?2783:2981);
    assert.equal(two.payload.shipping,0);
    assert.equal(capture([{...pair,colors:["red"]}],"US",member).b.payload.shipping,599);
  }
});
test("The selected-bag adapter passes only server-derived product codes once, and refuses missing discounts",async()=>{
  const {plan}=capture([...named,{...named[0],colors:Array(6).fill("blue")}],"US");
  const codes=named.map(line=>"BUNDLE-DISCOUNT-"+line.kind.toUpperCase());
  const amount=n=>({currencyCode:"USD",amount:String(n/100)});
  const url=shop+"/en/cart/c/bundles";
  const send=(missing=false)=>async(q,v)=>{
    if(q.includes("MatchSelections"))return Object.fromEntries(plan.manual.slice(0,3).map((m,i)=>["p"+i,{variants:{nodes:[
      {id:"gid://shopify/ProductVariant/1234567812345"+i,sku:m.sku,price:amount(m.unit),availableForSale:true}
    ]}}]));
    assert.deepEqual(v.cart.discountCodes,codes);
    return {cartCreate:{cart:{checkoutUrl:url,totalQuantity:4,
      discountCodes:codes.map(code=>({code,applicable:!missing})),
      cost:{subtotalAmount:amount(plan.gross),totalAmount:amount(plan.basis)},
      lines:{pageInfo:{hasNextPage:false},nodes:v.cart.lines.map(x=>({...x,merchandise:{id:x.merchandiseId}}))}}}};
  };
  assert.deepEqual(await createSelection(plan,send(),shop),{url});
  assert.deepEqual(await createSelection(plan,send(true),shop),{issue:"price"});
  assert.equal(buildSelection({...body,discountCodes:codes},context),undefined);
  assert.equal(buildSelection({...body,selected:[{...duo,code:codes[0]}]},context),undefined);
});

// Synthetic quantities only. Real limits and physical identifiers stay out of the repository.
const keys=families.flatMap(f=>f.colors.map(c=>f.slug+"~"+c.key));
const caps=(override={})=>JSON.stringify({version:1,checkedAt:"2025-01-01T00:00:00Z",
  items:keys.map((k,i)=>[k,"M13-TEST-"+i,override[k]??100])});
const repeated=(kind,color,n=1,id)=>({kind,...(id?{id}:{}),colors:Array(kind==="six"?6:kind==="glow"?3:1).fill(color),n});
const frozen={...context,setup:{...setup,promoEvents:promoEvents.map(p=>({...p,startUtc:"2001-01-01T00:00:00Z",endUtc:"2099-01-01T00:00:00Z"}))}};
const checkBag=async(input,stockCaps,extras={})=>{
  const req=new Request(host+"/try/selected-bag",{method:"POST",body:JSON.stringify(input),
    headers:{Origin:host,"Content-Type":"application/json","Sec-Fetch-Site":"same-origin"}});
  const response=await configuredCheckout(req,{...frozen,stockCaps,...extras});
  assert.equal(response.headers.get("cache-control"),"no-store");
  return {status:response.status,...await response.json()};
};

test("Each physical finish has its own private ceiling, including zero, in all five markets",()=>{
  for(const [i,key] of keys.entries()){
    const [id,color]=key.split("~"),e=repeated("kit",color,2,id);
    for(const cc of markets.keys())for(const active of [false,true]){
      const {input,plan}=capture([e],cc,false,active),cfg={...context,cc,now:active?context.now:Date.parse("2027-01-03T18:51:00Z")};
      assert.deepEqual(buildSelection(input,{...cfg,stockCaps:caps({[key]:2})}),plan);
      for(const limit of [0,1])assert.equal(buildSelection(input,{...cfg,stockCaps:caps({[key]:limit})}),undefined);
      assert.deepEqual(buildSelection(input,{...cfg,stockCaps:caps({[keys[(i+1)%keys.length]]:0})}),plan);
    }
  }
});
test("Server counts repeated slots, restores and line multipliers across singles, trios, sixes and both boss packs",async()=>{
  const six=repeated("six","yellow",2),limit=caps({"base~yellow":11});
  const {input}=capture([six],"US");
  assert.deepEqual(await checkBag(input,limit),{status:409,issue:"component-limit",row:0,slot:5});
  const split=capture([{...six,n:1},{...six,n:1}],"US");
  assert.equal((await checkBag(split.input,limit)).status,409);
  const entries=[repeated("kit","yellow",1,"base"),{kind:"kit",id:"base",colors:["yellow","red","yellow"],n:2},
    repeated("glow","yellow"),{kind:"bosses",colors:["whtred","red","purple","gray"],n:1},
    {kind:"squad",colors:["yellow","blue","yellow","whtred","red","clear","gray"],n:2}];
  const mix=capture(JSON.parse(JSON.stringify(entries)),"MX",true,true,[["new-squad-base~red",1]]);
  assert.equal((await checkBag(mix.input,limit)).status,409);
  const exact=caps({"base~yellow":12,"aracno~red":3,"filo~whtred":3,"clone~gray":3});
  assert.deepEqual(await checkBag(mix.input,exact),{status:200,plan:mix.plan});
  for(const key of ["aracno~red","filo~whtred","clone~gray"]){
    const result=await checkBag(mix.input,caps({[key]:2}));
    assert.equal(result.status,409);
    assert.equal(result.row,4);
    assert.deepEqual(Object.keys(result).sort(),["issue","row","slot","status"]);
  }
  const stand=repeated("kit","black",1,"stand");
  assert.equal((await checkBag(capture([stand,stand],"US").input,caps({"stand~black":1}))).status,409);
});
test("Unusable inputs stop warehouse selections before handoff and never expose inventory",async()=>{
  const {input}=capture([repeated("kit","red",1,"base")],"US");
  const src=JSON.parse(caps()),dup=structuredClone(src);
  dup.items[0][1]=dup.items[1][1];
  for(const raw of [undefined,"",null,"{}",caps({"base~red":-1}),caps({"base~red":"7"}),caps({"base~red":2.1}),
      JSON.stringify(dup),JSON.stringify({...src,items:src.items.slice(1)}),JSON.stringify({...src,checkedAt:"invalid"}),
      JSON.stringify({...src,checkedAt:"2026-02-31T12:00:00Z"}),JSON.stringify({...src,checkedAt:"0"})]){
    assert.equal(readStockCaps(raw),null);
    assert.deepEqual(await checkBag(input,raw),{status:503,issue:"stock-check"});
  }
  assert.equal((await checkBag({...input,stockCaps:caps()},caps())).status,409);
  assert.equal((await checkBag({...input,selected:[{...input.selected[0],limit:10}]},caps())).status,409);
  assert.equal((await checkBag(body,undefined)).status,200);
  const classic=capture([duo,repeated("kit","red",1,"base")],"US");
  const one=caps({"base~red":1});
  assert.equal((await checkBag(classic.input,one)).status,200);
  const nss=lines=>({...resolve(lines),routed:resolve(lines).routed.map(r=>({...r,opKey:r.key,mode:"nss_primary"}))});
  const shared={resolve:nss,bom:k=>k.endsWith("red")?{"M13-TEST-0":1}:{"M13-TEST-1":1}};
  assert.equal((await checkBag(classic.input,one,shared)).status,409);
  assert.equal((await checkBag(classic.input,caps({"base~red":2}),shared)).status,200);
});

test("An offer routed to physical stock checks the same ceiling even without a custom line",async()=>{
  const shared={resolve:lines=>({...resolve(lines),routed:resolve(lines).routed.map(r=>({...r,opKey:r.key,mode:"nss_primary"}))}),
    bom:()=>({"M13-TEST-0":1})};
  const two=caps({"base~red":2}),one=caps({"base~red":1});
  assert.equal((await checkBag(body,two,shared)).status,200);
  assert.deepEqual(await checkBag(body,one,shared),{status:409,issue:"quantity"});
  assert.deepEqual(await checkBag(body,two,{...shared,bom:()=>null}),{status:503,issue:"stock-check"});
  assert.equal((await checkBag(body,two,{...shared,bom:()=>({"M13-OTHER":1})})).status,200);
});

const photo="https://m13-review-68315ed60e12.mision13.workers.dev";
const photos=(body,headers={},ctx={},method="POST",extra="")=>photoCheckout(
  new Request(host+"/private/try/photo-plan"+extra,{method,
    headers:{Origin:photo,"Content-Type":"application/json","Sec-Fetch-Site":"cross-site","Sec-Fetch-Mode":"cors",...headers},
    ...(method==="POST"?{body:JSON.stringify(body)}:{})}),{...frozen,stockCaps:caps(),...ctx});
test("Photo shop preflight permits exactly the two isolated anonymous storefronts, JSON and POST",async()=>{
 const pre={"Access-Control-Request-Headers":"content-type","Access-Control-Request-Method":"POST"};
 const r=await photos(null,pre,{},"OPTIONS");
 assert.equal(r.status,204);assert.equal(r.headers.get("Access-Control-Allow-Origin"),photo);
 assert.equal(r.headers.get("Access-Control-Allow-Credentials"),null);
  const expanded="https://m13-review-c0f8306ba6ee.mision13.workers.dev";
  const next=await photos(null,{...pre,Origin:expanded},{},"OPTIONS");
  assert.equal(next.status,204);assert.equal(next.headers.get("Access-Control-Allow-Origin"),expanded);
  assert.equal(next.headers.get("Access-Control-Allow-Credentials"),null);
  for(const h of [{Origin:expanded+".invalid"},{Origin:expanded,Cookie:"no=1"},{Origin:expanded,Authorization:"no"}])
    assert.equal((await photos(null,{...pre,...h},{},"OPTIONS")).status,403);
 for(const h of [{Origin:"null"},{Origin:photo+".test"},{Origin:host},{Origin:"https://mision13.com"},
    {Cookie:"example=1"},{Authorization:"example"},{"Sec-Fetch-Mode":"navigate"},{"Sec-Fetch-Site":"same-origin"},{"Content-Type":"text/plain"}]){
    const no=await photos(body,h);assert.equal(no.status,403);assert.equal(no.headers.get("Access-Control-Allow-Origin"),null);
 }
 for(const h of [{"Access-Control-Request-Headers":"content-type,authorization"},{"Access-Control-Request-Method":"PUT"}])
    assert.equal((await photos(null,{...pre,...h},{},"OPTIONS")).status,403);
 assert.equal((await photos(body,{},{},"GET")).status,403);
 assert.equal((await photos(body,{},{},"POST","?utm_source=1")).status,403);
 assert.equal((await photos(body,{},{host:"https://mision13.com"})).status,403);
 const direct=await configuredCheckout(new Request(host+"/try/selected-bag",{method:"POST",body:JSON.stringify(body),
   headers:{Origin:photo,"Content-Type":"application/json","Sec-Fetch-Site":"cross-site"}}),frozen);
 assert.equal(direct.status,403);
});
test("Photo shop validates singles, complete mixed carts, stock and totals with the existing resolver",async()=>{
 const one={...body,lines:[["new-squad-base~red",1]],selected:[],gross:2649,basis:1988};
 one.gross=Math.round(guestCampaignRegular(catalog[0].prices[0],2)*100);
 one.basis=one.gross-Math.floor(one.gross*.15)-Math.floor(one.gross*.1);
 for(const request of [one,body,capture([repeated("kit","red",1,"base")],"US",false,true,one.lines).input]){
  const response=await photos(request);
  assert.equal(response.status,200);assert.equal(response.headers.get("Access-Control-Allow-Origin"),photo);
  const {plan}=await response.json();assert.equal(plan.plain.length,request.lines.length);assert.equal(plan.manual.length,request.selected.length);
  assert.equal(plan.gross,request.gross);assert.equal(plan.basis,request.basis);
  assert.doesNotMatch(JSON.stringify(plan),/stockCaps|fallback|buyer|debugOps|M13-TEST/);
  assert.equal((await photos({...request,gross:request.gross+1})).status,409);
 }
 assert.equal((await photos(one,{},{resolve:()=>({lines:[],blocked:[],routed:[]})})).status,409);
 assert.equal((await photos({...one,lines:[]})).status,409);
 assert.equal((await checkBag(one,caps())).status,409);
 const kit=capture([repeated("kit","red",1,"base")],"US").input;
 assert.equal((await photos(kit,{},{stockCaps:null})).status,503);
 assert.equal((await photos(kit,{},{stockCaps:caps({"base~red":0})})).status,409);
});
