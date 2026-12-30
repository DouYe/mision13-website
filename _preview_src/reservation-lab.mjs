// Owner-only isolated checkout rehearsal. The public service never reaches this
// route. All baskets are fixed on the server; no real carts, data or network.
import {arrivalCollection} from "./preview-pages.mjs";
import {buildSelection,createSelection} from "./configured-cart.mjs";
import {quoteUnit,guestCampaignRegular} from "./first-drop.mjs";
import {figurePlanner,colorPlan,compareFigures,setAmount} from "./catalog-select.mjs";
import {labStore,inventory,step} from "./reservation-state.mjs";

const host="https://preview.mision13.com";
const keys=arrivalCollection(a=>a).flatMap(f=>f.colors.map(c=>f.slug+"~"+c.key));
const kit=(id,...colors)=>({kind:"kit",id,colors,n:1});
const glow={kind:"glow",colors:["yellow","red","blue"],n:1};
const bosses={kind:"bosses",colors:["redblk","black","clear","gray"],n:1};
const squad={kind:"squad",colors:[...glow.colors,...bosses.colors],n:1};
const six={kind:"six",colors:["yellow","red","yellow","blue","blue","white"],n:1};
const single=kit("base","yellow"),stand=kit("stand","black");
const fixtures=[
  ["单件与三件套","同一件黄色人偶只能生成一次付款交接。释放前须核对链接失效和未付款。","base~yellow",1,[single],[glow]],
  ["四人组与七人组","两套都需要灰色 Clone 8。核对付款、重复通知、分配、撤单和实际回库。","clone~gray",1,[bosses],[squad]],
  ["重复选色与混合购物袋","六件套与双黄加支架都要两件黄色。付款撤销和仓库取消都核实后，才能释放未分配的部分。","base~yellow",2,[kit("base","yellow","yellow"),stand],[six]],
  ["取消与到期","预留尚未发出付款链接。取消立即释放，重试不续期，到期后可重新分配。","base~yellow",1,[single],[glow]],
  ["交接结果不明","响应丢失时保留占用。迟到的付款若与已撤销的链接冲突，暂停新分配。","base~yellow",1,[single],[glow]],
  ["重复扣款与库存差异","相同通知只处理一次。不同付款凭证产生第二笔欠货，进入复核。","stand~black",1,[stand],[single,stand]]
];
const ensure=(ok,code="invariant")=>{if(!ok)throw new Error(code)};
const qty=(a,n)=>a.reduce((sum,x)=>sum+x,0)===n;
function fixture(index){
  const [,,key,available,A,B]=fixtures[index];
  const target=keys.indexOf(key);
  const values=keys.map((_,i)=>i===target?available:24);
  const stock={available:values,onHand:values.map(n=>n+2),occupied:keys.map(()=>2)};
  return {target,available,stock,A,B};
}

// Use the shop's own restored cart, offer math AND authoritative selection
// validation, with a wholly synthetic stock map and no external inventory.
export function rehearsalCart(setup,entries,mexico=false,now=Date.now()){
  const lang=mexico?"es":"en",currency=mexico?"MXN":"USD",cc=mexico?"MX":"US";
  const rates=setup.promoEvents.filter(e=>now>=Date.parse(e.startUtc)&&now<Date.parse(e.endUtc));
  const dec=setup.rates[currency][2],m=Object.keys(setup.rates).indexOf(currency);
  const byId=new Map([...setup.catalog,...setup.baseFormats].map(p=>[p.id,p]));
  const quoteItem=(p,code)=>quoteUnit({regular:{[currency]:guestCampaignRegular(
    (p.choices.find(x=>x.code===code)?.prices||p.prices)[m],dec)},promoMarkets:[currency]},
    currency,rates,"signed_out",{markets:{[currency]:{dec,threshold:Infinity}},shopifyFloor:true,emailSignupPct:5,repeatMember:true});
  const api={setup,byId,tr:(en,es)=>mexico?es:en,currency:()=>currency,lang:()=>lang,
    existingLines:()=>[],lineLimit:()=>9,money:String,quoteItem};
  const planner=figurePlanner(api,String,arrivalCollection,colorPlan,compareFigures,setAmount);
  planner.restore(structuredClone(entries));
  const selected=planner.save(),bill=planner.combine({shippingBasis:0,payload:{lines:[],regularSub:0,subtotal:0}});
  ensure(keys.length===19&&new Set(keys).size===19&&selected.length===entries.length,"catalog");
  const items=keys.map((k,i)=>[k,"M13-LAB-"+i,100]);
  const stockCaps=JSON.stringify({version:1,checkedAt:"2020-01-01T00:00:00Z",items});
  let units;
  const plan=buildSelection({currency,lang,lines:[],selected,gross:bill.gross,basis:bill.shippingBasis},{
    setup,now,cc,stockCaps,resolve:()=>{throw new Error("route")},
    onValidatedDemand:used=>{units=items.map(([,sku])=>used.get(sku)||0)}
  });
  ensure(plan&&units&&!plan.plain.length&&plan.manual.length===selected.length&&
    qty(units,entries.reduce((n,e)=>n+e.colors.length*e.n,0)),"selection");
  const recipe=selected.map(x=>[x.kind,x.id||"_",x.n,...x.colors].join(".")).join("|");
  return {plan,bag:{quote:[cc,plan.gross,plan.basis,recipe].join(":"),units}};
}

// The normal adapter verifies every returned option, price, quantity, currency
// and line attribute. Its transport here is an in-memory fixture, never fetch().
export async function simulateLink(plan){
  const origin="https://checkout.invalid";
  const money=n=>({currencyCode:plan.currency,amount:String(n/plan.factor)});
  let sent=0;
  const result=await createSelection(plan,async(query,vars)=>{
    ensure(vars.cc===plan.cc&&vars.language===plan.language,"market");
    if(query.includes("MatchSelections")){
      const response={};
      const handles=[...new Set(plan.manual.map(x=>x.handle))];
      handles.forEach((key,i)=>{
        ensure(vars["h"+i]===key,"handle");
        const variants=new Map();
        for(const x of plan.manual.filter(v=>v.handle===key))variants.set(x.sku,{
          sku:x.sku,id:"fixture-"+x.sku,availableForSale:true,price:money(x.unit)});
        response["p"+i]={variants:{nodes:[...variants.values()]}};
      });
      return response;
    }
    ensure(query.includes("cartCreate")&&++sent===1,"dispatch");
    const lines=vars.cart.lines;
    ensure(lines.length===plan.manual.length&&lines.every((line,i)=>{
      const expected=plan.manual[i];
      return line.merchandiseId==="fixture-"+expected.sku&&line.quantity===expected.quantity&&
        JSON.stringify(line.attributes)===JSON.stringify(expected.attributes);
    }),"line");
    return {cartCreate:{warnings:[],userErrors:[],cart:{
      checkoutUrl:origin+"/cart/c/synthetic",totalQuantity:lines.reduce((a,l)=>a+l.quantity,0),
      discountCodes:(vars.cart.discountCodes||[]).map(code=>({code,applicable:true})),
      lines:{pageInfo:{hasNextPage:false},nodes:lines.map(l=>({merchandise:{id:l.merchandiseId},quantity:l.quantity,attributes:l.attributes}))},
      cost:{subtotalAmount:money(plan.gross),totalAmount:money(plan.basis)}
    }}};
  },origin);
  ensure(result.url===origin+"/cart/c/synthetic"&&sent===1,"handoff");
}

async function run(db,setup,index,op,generation){
  const {target,available,stock,A,B}=fixture(index),store=labStore(db,index);
  if(op==="start")return {generation:await store.begin(stock)};
  const cart=which=>rehearsalCart(setup,which==="A"?A:B,!!(index%2));
  if(op==="A"||op==="B"){
    const {bag,plan}=cart(op);
    ensure(bag.units[target]===available);
    const claim=await store.apply(generation,p=>{
      if(p.done)return "finished";
      const result=step(p,{action:"claim",id:op,bag,at:1,send:index!==3});
      p.bids??={};
      p.bids[op]??=result;
      return result;
    });
    if(claim.answer==="dispatch"&&index!==4){
      await simulateLink(plan);
      // Persist ACK separately. A lost response cannot expose a second link.
      const ack=await store.apply(generation,p=>{
        const state=step(p,{action:"ack",id:op,at:2});
        if(state==="issued")p.links=(p.links||0)+1;
        return state;
      });
      ensure(ack.answer==="issued");
    }
    return {result:claim.answer,attempts:claim.attempts};
  }
  const a=cart("A").bag,b=cart("B").bag;
  const report=await store.apply(generation,p=>{
    if(p.done)return p.done;
    const ids=Object.keys(p.book);
    ensure(ids.length===1&&inventory(p).free[target]===0,"winner");
    const id=ids[0],other=id==="A"?"B":"A",bag=id==="A"?a:b,different=id==="A"?b:a;
    let checks=0;
    const expect=(actual,wanted)=>{ensure(actual===wanted,"scenario");checks++};
    const check=(answer,action,at,more={})=>expect(step(p,{action,id,bag,at,...more}),answer);
    const free=n=>expect(inventory(p).free[target],n);
    const pay={payment:"P"};
    const lose={id:other,bag:different};
    const after=(n,version,at)=>{const next=structuredClone(stock);
      next.available[target]-=n;next.occupied[target]+=n;
      return {version,observed:at,stock:next}};
    expect(p.bids[id],index===3?"held":"dispatch");
    expect(p.bids[other],"unavailable");
    expect(p.book[id].state,index===3?"held":index===4?"sending":"issued");
    check("different-cart","claim",3,{bag:different});
    check("unavailable","claim",3,lose);
    if(index===0){
      check("reuse","claim",4);
      check("must-confirm-invalid","cancel",59);
      check("unavailable","claim",60,lose);
      check("verifying","cancel",61,{invalidated:true});
      check("confirmation-required","unpaid",61,{verified:true,asOf:61});
      check("unavailable","claim",62,lose);
      free(0);
      check("closed","unpaid",63,{verified:true,asOf:63});
      check("closed","claim",63);
      free(1);
      check("held","claim",64,{...lose,send:false});
      free(0);
    }else if(index===1||index===2){
      check("paid","pay",5,pay);
      check("duplicate","pay",6,pay);
      free(0);
      check("unavailable","claim",7,lose);
      check("stale","snapshot",8,after(0,1,8));
      const moved={...pay,part:target,covered:1};
      check("mismatch","snapshot",9,{...after(0,2,9),moves:[moved]});
      expect(p.version,1);
      check("refresh","claim",9,lose);
      check("applied","snapshot",10,{...after(1,2,10),moves:[moved]});
      free(0);
      expect(inventory(p).owed[target],available-1);
      check("confirmation-required","void",11,pay);
      check("confirmation-required","void",11,{...pay,verified:true});
      expect(inventory(p).owed[target],available-1);
      const stopped={...pay,verified:true,warehouseCancelled:true,asOf:12};
      check("voided","void",12,stopped);
      check("duplicate","void",12,stopped);
      check("duplicate","pay",13,pay);
      free(available-1);
      check("unavailable","claim",13,lose);
      check("mismatch","snapshot",14,after(0,3,14));
      check("refresh","claim",14,lose);
      check("applied","snapshot",15,{...after(0,3,15),moves:[{...moved,returned:1}]});
      free(available);
      check("held","claim",16,{...lose,send:false});
      free(0);
    }else if(index===3){
      check("closed","cancel",4);
      free(1);
      check("held","claim",5,{...lose,send:false});
      check("held","claim",34,{...lose,send:false});
      free(0);
      check("expired","claim",35,lose);
      free(1);
      check("refresh","claim",600,{id:"C"});
      check("applied","snapshot",601,after(0,2,601));
      check("held","claim",602,{id:"C",send:false});
      free(0);
    }else if(index===4){
      check("in-flight","claim",60);
      check("must-confirm-invalid","cancel",61);
      check("unavailable","claim",62,lose);
      check("verifying","cancel",63,{invalidated:true});
      check("closed","unpaid",64,{verified:true,asOf:64});
      check("held","claim",64,{...lose,send:false});
      check("unmatched-payment","pay",65,pay);
      free(-1);
      check("review","claim",66,{id:"C"});
      expect(p.flags.includes("shortage"),true);
    }else{
      check("paid","pay",5,pay);
      check("duplicate","pay",6,pay);
      check("second-payment","pay",7,{payment:"Q"});
      free(-1);
      check("review","claim",8,lose);
      expect(p.flags.includes("shortage"),true);
    }
    expect(p.links||0,[3,4].includes(index)?0:1);
    expect(!!p.needsVersion,false);
    p.done={winner:id,checks,review:p.flags.length>0,links:p.links||0};
    return p.done;
  });
  return report.answer;
}

const headers={
  "Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow",
  "X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Cross-Origin-Resource-Policy":"same-origin"
};
function screen(){
  const nonce=crypto.randomUUID().replaceAll("-","");
  const cards=fixtures.map(([name,info],i)=>`<li><span>0${i+1} · ${i%2?"MXN":"USD"}</span>
    <h2>${name}</h2><p>${info}</p><output>未运行</output></li>`).join("");
  return new Response(`<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>购物袋预留检查 · MISIÓN13</title>
  <style nonce="${nonce}">
  *{box-sizing:border-box}body{margin:0;color:#f6f4ef;background:#101114;font:16px/1.6 system-ui,sans-serif}
  main{max-width:880px;margin:auto;padding:clamp(18px,5vw,52px)}header{padding-bottom:22px;border-bottom:1px solid #414349}
  header b{color:#ff8175}h1{font-size:clamp(1.65rem,6vw,2.5rem);letter-spacing:-.03em;margin:.5em 0 .3em}
  p{margin:0;color:#c0c1c9}button{margin-top:1.3rem;font:inherit;font-weight:700;background:#f5f4ef;color:#111217;border:0;border-radius:9px;padding:12px 20px;min-height:48px;cursor:pointer}
  button:focus-visible{outline:3px solid #ff8175;outline-offset:5px}button:disabled{opacity:.68;cursor:progress}
  ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}
  li{padding:1.1rem;background:#1b1c21;border-radius:14px;display:flex;flex-direction:column}li p{flex:1;font-size:.92rem}
  span,output{font-variant-numeric:tabular-nums;font-size:.87rem;color:#bcbec7}h2{margin:5px 0 8px;font-size:1.13rem}
  output{display:block;padding-top:15px;font-weight:600}.pass{color:#6ee5b5}.error{color:#ff9388}
  [role=status]{margin:16px 0 0;font-weight:600}footer{font-size:.86rem;color:#babdc5}
  </style></head><body><main><header><b>MISIÓN13 &nbsp; / &nbsp; 店主预览</b>
  <h1>购物袋预留检查</h1><p>用两只购物袋争同一份余量。只使用虚拟库存和模拟付款，不会生成真实订单。</p>
  <button type="button">运行 6 项检查</button><div role="status" aria-live="polite">就绪</div></header>
  <ol>${cards}</ol><footer>每次运行都会替换上一次演练。先读到库存的购物袋未必先获得预留，A 或 B 都可能胜出。冲突时暂停分配并转入复核，属于预期结果。</footer>
  <script nonce="${nonce}">
  const button=document.querySelector("button"),statusLine=document.querySelector("[role=status]"),results=[...document.querySelectorAll("output")];
  async function send(index,op,generation=0){
    const r=await fetch(location.pathname,{method:"POST",credentials:"same-origin",mode:"same-origin",redirect:"error",
      cache:"no-store",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json","X-M13-Rehearsal":"v1"},
      body:JSON.stringify([index,op,generation])});
    if(!r.ok)throw Error("check");
    return r.json();
  }
  button.addEventListener("click",async event=>{
    if(!event.isTrusted||button.disabled)return;
    button.disabled=true;
    let passed=0,total=0,links=0;
    for(const el of results){el.textContent="等待检查";el.className=""}
    for(const [index,el] of results.entries()){
      statusLine.textContent="正在检查 "+(index+1)+" / "+results.length;
      el.textContent="两只购物袋正在提交…";
      try{
        const {generation}=await send(index,"start");
        const claims=await Promise.all([send(index,"A",generation),send(index,"B",generation)]);
        const win=claims.findIndex(c=>c.result==="dispatch"||c.result==="held");
        if(win<0||claims[1-win].result!=="unavailable")throw Error("winner");
        const r=await send(index,"finish",generation);
        if(r.winner!==["A","B"][win]||!(r.checks>0))throw Error("round");
        passed++;total+=r.checks;links+=r.links;
        el.className="pass";el.textContent="通过 · "+r.winner+" 获得预留 · "+r.checks+" 项核对"+(r.review?" · 已拦截冲突":"");
      }catch{
        el.className="error";el.textContent="未通过。请检查店主登录或是否有其他演练在运行。";
      }
    }
    statusLine.textContent=passed+" / "+results.length+" 通过 · "+total+" 项核对 · "+links+" 次模拟交接";
    button.textContent="重新运行";button.disabled=false;
  });
  </script></main></body></html>`,{headers:{...headers,"Content-Type":"text/html; charset=utf-8",
    "Content-Security-Policy":"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'self'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'"}});
}

export async function reservationLab(req,db,readSetup){
  const url=new URL(req.url),h=req.headers;
  const reject=status=>new Response(null,{status,headers});
  if(!db?.prepare||url.origin!==host||url.search||!url.pathname.endsWith("/try/reservation-check"))return reject(404);
  if(req.method==="GET")return screen();
  if(req.method!=="POST"||h.get("Origin")!==host||h.get("Sec-Fetch-Site")!=="same-origin"||
    h.get("Content-Type")!=="application/json"||h.get("X-M13-Rehearsal")!=="v1"||
    h.has("Content-Encoding")||h.has("Authorization"))return reject(403);
  const size=Number(h.get("Content-Length"));
  if(!Number.isInteger(size)||size<=0||size>48||!req.body)return reject(413);
  let packet;
  try{
    const reader=req.body.getReader(),buf=new Uint8Array(size);
    let read=0;
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if(read+value.byteLength>size){void reader.cancel();return reject(413)}
      buf.set(value,read);read+=value.byteLength;
    }
    const input=new TextDecoder().decode(buf);
    packet=JSON.parse(input);
    if(read!==size||JSON.stringify(packet)!==input||!Array.isArray(packet)||packet.length!==3)return reject(400);
  }catch{return reject(400)}
  const [index,op,generation]=packet;
  if(!Number.isInteger(index)||index<0||index>=fixtures.length||!["start","A","B","finish"].includes(op)||
    !Number.isSafeInteger(generation)||(op==="start"?generation!==0:generation<1))return reject(400);
  try{
    const data=await run(db,op==="start"?null:readSetup(),index,op,generation);
    return Response.json(data,{headers});
  }catch(err){return reject(err.message==="superseded"?409:503)}
}
