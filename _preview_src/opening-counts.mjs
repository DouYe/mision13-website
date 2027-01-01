// Separate anonymous shop counters. No raw touches, persistent visitor key,
// customer identifiers or join with the customer or order database.
import {instrumentOpening} from "./opening-client.mjs";
import {receiveReason,purchaseQuestion,reasonSummary} from "./back-question.mjs";
import {searchReport} from "./search-demand.mjs";

// Keep the pilot on the disposable measurement binding. It never reads the
// account database or shares anything with the session counters above.
export function previewQuestion(view,req,env,prefix,debug){
  return !enabled(env)||blocked(req)?view:purchaseQuestion(view,req,prefix,debug);
}
export function previewReason(req,env){
  return blocked(req)?response(403):receiveReason(req,enabled(env)?env.OPENING_DB:null);
}
export function previewReport(env){
  const db=enabled(env)?env.OPENING_DB:null;
  return Promise.all([openingSummary(env),reasonSummary(db),searchReport(db)])
    .then(([stats,answers,searches])=>renderReport(stats,answers,searches));
}

const minute=60000,dayMs=1440*minute,packetMs=10*minute;
const limits=Object.freeze({shop:2500,qa:180,lab:180});

// Independent aggregate series. Old opt-in cohorts must never be added to
// these page counts. The edge sends a scope, never a visitor or country.
const pageLimits=Object.freeze({pages:3700,basic:450,pageQA:100,pageLab:100,basicQA:40,basicLab:40});
const isPublic=lane=>lane==="shop"||lane==="pages"||lane==="basic";
const isBasic=lane=>lane.startsWith("basic");
function regionalMode(req){
  const cc=req.cf?.country;
  if(["US","MX","CL","PE"].includes(cc))return "page-buttons";
  return cc==="ES"?"page-basic":"";
}
function pageChannel(lane,mode){
  if(mode==="page-basic")return lane==="shop"?"basic":lane==="qa"?"basicQA":"basicLab";
  if(mode==="page-buttons")return lane==="shop"?"pages":lane==="qa"?"pageQA":"pageLab";
  return "";
}
function decodePage(input,lane){
  if(!Array.isArray(input)||input.length!==4)return null;
  const [mask,shop,flow,items]=input;
  const packet={v:4,mask,shop,flow,items};
  if(!bounded(mask,fields)||!bounded(flow,handoffs)||!validShopping(packet))return null;
  if(isBasic(lane)&&(items.length||flow||shop>=options.stages.english))return null;
  if(duration.filter(k=>mask&bits[k]).length!==Number(!!(mask&bits.assembled)))return null;
  if(!!(mask&bits.sessions)!==!!(shop&options.stages.opted))return null;
  return packet;
}
// Each request is already composed of deltas. All updates see the same daily
// budget inside D1's transaction. The last write advances that budget. No
// request row, nonce, timestamp or event stream is persisted for these counts.
async function receivePage(input,db,lane,now){
  const packet=decodePage(input,lane);
  if(!packet)return response(400);
  const day=Math.floor(now/dayMs),cap=pageLimits[lane];
  const add=(table,columns,mask,product=0,daily=false)=>{
    const keys=["cohort","lane",...(product?["product"]:[])];
    const names=[...columns,...(daily?["batches"]:[])];
    const values=[day,lane,...(product?[product]:[]),...columns.map((_,i)=>(mask>>>i)&1),...(daily?[1]:[])];
    return db.prepare(`INSERT INTO ${table}(${[...keys,...names].join(",")})
      SELECT ${values.map(()=>"?").join(",")}
      WHERE COALESCE((SELECT batches FROM opening_daily WHERE lane=? AND cohort=?),0)<?
      ON CONFLICT(${keys.join(",")}) DO UPDATE SET ${names.map(k=>k+"="+k+"+excluded."+k).join(",")}`)
      .bind(...values,lane,day,cap);
  };
  try{
    await prepare(db);
    const result=await db.batch([...prune(db,now),
      ...(packet.shop?[add("opening_funnel",stages,packet.shop)]:[]),
      ...(packet.flow?[add("opening_handoffs",handoffs,packet.flow)]:[]),
      ...packet.items.map(([id,flags])=>add("opening_products",perProduct,flags,id)),
      add("opening_daily",fields,packet.mask,0,true)]);
    return countReply(lane,result.at(-1)?.meta?.changes);
  }catch{return response(503)}
}

export const fields=Object.freeze([
  "sessions","viewed","engaged","quarter","half","thirdQuarter","endTrack","assembled",
  "backscroll","replay","shopJump","productVisible","detail","added","detailAdd","completedAdd",
  "jumpAdd","finish2","finish5","finish10","finish30","finishLater","animated","fallback",
  "shelfDetail","shelfAdd","assemblyToShelf","skippedToShelf","lateStart","reduced"
]);
const duration=fields.slice(17,22);
export const bits=Object.freeze(Object.fromEntries(fields.map((key,i)=>[key,2**i])));
const sqlColumns=fields.join(",");
const markers=fields.map(()=>"?").join(",");
// Insert-only dictionary of public catalog labels. A custom set is classified by
// its size only. Its color sequence, cart keys and buyer never leave the device.
export const products=Object.freeze([
  ...["red","blue","green","white","black","yellow"].map(c=>"new-squad-base~"+c),
  ...["white","black","gray","yellow","blue","red"].map(c=>"new-clone-8~"+c),
  "new-trail-bike","new-cloak","new-silver-knight","new-mech-stand","new-robot-dog",
  "new-hoodie~black","new-hoodie~red","new-ref-01",
  ...["dark","grey","black","black1","split"].map(c=>"new-ref-02~"+c),
  "new-ref-03","new-ref-04","new-ref-05",
  ...["red","blue","black","white","gray","duo","rig","pick2","pick3","pick6"].map(c=>"new-figure-kit~"+c),
  ...["2","3","6","9","mix","mono","surprise"].map(c=>"new-multicolor~"+c),
  ...["redblk","whtred","whtblu"].map(c=>"new-filo-oscuro~"+c),
  ...["black","red","blue"].map(c=>"new-spider-mech~"+c),
  ...["purple","clear","red"].map(c=>"new-dummy-9~"+c),
  "new-action-stand-13",
  // Keep every legacy code stable. Singles identify the public finish.
  // Multi-figure lines use one family/size code, never a list of components.
  ...Object.entries({base:"red blue green white black yellow",clone:"white black gray",
    filo:"redblk whtred whtblu",aracno:"red blue black",unidad:"clear red purple",stand:"black"})
    .flatMap(([slug,colors])=>colors.split(" ").map(c=>"new-kit-"+slug+"~"+c)),
  ...["glow","six","bosses","squad"].map(k=>"new-set-"+k),
  ...["base","clone","filo","aracno","unidad"].flatMap(k=>[2,3].map(n=>"new-kit-"+k+"~"+n)),
  ...["squad-base","figure-kit","clone-8","cloak","silver-knight","robot-dog","ref-01","ref-03","ref-04"]
    .flatMap(k=>[2,3].map(n=>"new-offer-"+k+"~"+n))
]);
export const stages=Object.freeze(["opted","cardSeen","inspected","optionChange","packView","packAdd",
  "savedItem","unsavedItem","addedItem","moreUnits","fewerUnits","deletedLine","openedBag",
  "checkoutStart","afterDetailAdd","afterAddCheckout","afterCardDetail","afterCardAdd","heldView",
  "atLeast10","atLeast30","atLeast120","english","spanish","usd","mxn","otherMarket","phone","tablet","desktop"]);
export const perProduct=Object.freeze(["reach","impression","available","held","opened","chosen","saved","unsaved",
  "addSku","increaseSku","decreaseSku","removeLine","atCheckout","lookThenAdd","detailThenAdd","addThenCheckout"]);
const maskOf=names=>Object.fromEntries(names.map((name,i)=>[name,2**i]));
// A separate rollup leaves old daily tables and packets readable without a migration.
export const handoffs=Object.freeze(["configuredStart","configuredReady","configuredStop","stockStop",
  "priceStop","networkStop","changedBag","recovered","standardClick"]);
const options={stages:maskOf(stages),actions:maskOf(perProduct),products,flow:maskOf(handoffs)};
const shopperTables=[
  ["opening_funnel",stages],["opening_products",perProduct],["opening_handoffs",handoffs]
];
function makeTotals(table,names,code=false){
  return `CREATE TABLE IF NOT EXISTS ${table}(
    cohort INTEGER NOT NULL,lane TEXT NOT NULL,${code?"product INTEGER NOT NULL,":""}
    ${names.map(f=>f+" INTEGER NOT NULL DEFAULT 0").join(",")},
    PRIMARY KEY(cohort,lane${code?",product":""})
  ) WITHOUT ROWID`;
}
function addTotals(db,packet,lane,stamp,names,mask,table,product){
  const keys=product?["cohort","lane","product"]:["cohort","lane"];
  const prefix=product?[packet.cohort,lane,product]:[packet.cohort,lane];
  return db.prepare(`INSERT INTO ${table}(${[...keys,...names].join(",")})
    SELECT ${[...keys,...names].map(()=>"?").join(",")} WHERE EXISTS(
        SELECT 1 FROM opening_seen WHERE slot=? AND lane=? AND nonce=? AND stamp=?)
    ON CONFLICT(${keys.join(",")}) DO UPDATE SET ${names.map(f=>f+"="+f+"+excluded."+f).join(",")}`)
    .bind(...prefix,...names.map((_,i)=>(mask>>>i)&1),packet.slot,lane,packet.nonce,stamp);
}
function shoppingQueries(db,packet,lane,stamp){
  if(packet.v===1)return [];
  const result=packet.shop?[addTotals(db,packet,lane,stamp,stages,packet.shop,"opening_funnel")]:[];
  if(packet.v===3&&packet.flow)result.push(addTotals(db,packet,lane,stamp,handoffs,packet.flow,"opening_handoffs"));
  for(const [code,mask] of packet.items)result.push(addTotals(db,packet,lane,stamp,perProduct,mask,"opening_products",code));
  return result;
}
const bounded=(n,names)=>Number.isSafeInteger(n)&&n>=0&&n<2**names.length;
function validShopping(x){
  if(!bounded(x.shop,stages)||!Array.isArray(x.items)||x.items.length>(x.v===4?8:x.v===3?4:5)||
    x.v===3&&!bounded(x.flow,handoffs)||!(x.mask||x.shop||x.flow||x.items.length))return false;
  let prev=0;
  for(const pair of x.items){
    if(!Array.isArray(pair)||pair.length!==2)return false;
    const [code,flags]=pair;
    if(!Number.isInteger(code)||code<=prev||code>products.length||!flags||!bounded(flags,perProduct))return false;
    prev=code;
  }
  const a=options.stages;
  return [[a.english,a.spanish],[a.usd,a.mxn,a.otherMarket],[a.phone,a.tablet,a.desktop]]
    .every(group=>group.filter(bit=>x.shop&bit).length<=1);
}
function roll(rows,names){
  const out=Object.fromEntries(names.map(k=>[k,0]));
  for(const row of rows)for(const k of names)out[k]+=Number(row[k])||0;
  return out;
}
async function shopTotals(db,today){
  const [stagesByDay,items,flow]=await Promise.all(shopperTables.map(([table])=>db.prepare(
    `SELECT * FROM ${table} WHERE cohort BETWEEN ? AND ? ORDER BY cohort DESC`
  ).bind(today-29,today).all()));
  return (lane,days)=>{
    const within=r=>r.lane===lane&&r.cohort>today-days;
    const steps={...roll(stagesByDay.results.filter(within),stages),...roll(flow.results.filter(within),handoffs)};
    if(isPublic(lane)&&steps.opted<10)return {steps:null,items:[]};
    const grouped=new Map();
    for(const row of items.results){
      if(!within(row)||!products[row.product-1])continue;
      if(!grouped.has(row.product))grouped.set(row.product,[]);
      grouped.get(row.product).push(row);
    }
    const list=Array.from(grouped,([code,rows])=>({code,...roll(rows,perProduct)}))
      .filter(item=>!isPublic(lane)||item.reach>=10)
      .sort((a,b)=>b.addSku-a.addSku||b.impression-a.impression||a.code-b.code);
    return {steps,items:list};
  };
}

// No time, item, browser, account, nonce or session key. Each row is one
// day's marginal distribution for one axis in just one environment.
const rangeLimits={shop:500,qa:40,lab:40,pages:500,pageQA:40,pageLab:40};
const schema=[
  `CREATE TABLE IF NOT EXISTS opening_buttons(
    cohort INTEGER NOT NULL,lane TEXT NOT NULL,axis INTEGER NOT NULL,
    batches INTEGER NOT NULL,unknown INTEGER NOT NULL,small INTEGER NOT NULL,
    medium INTEGER NOT NULL,large INTEGER NOT NULL,
    PRIMARY KEY(cohort,lane,axis)
  ) WITHOUT ROWID`,
  ...shopperTables.map(([table,names],i)=>makeTotals(table,names,i===1)),
  `CREATE TABLE IF NOT EXISTS opening_daily(
    lane TEXT NOT NULL,cohort INTEGER NOT NULL,batches INTEGER NOT NULL,
    ${fields.map(f=>f+" INTEGER NOT NULL DEFAULT 0").join(",")},PRIMARY KEY(lane,cohort)
  ) WITHOUT ROWID`,
  // Only a one-use transport nonce and a coarse expiry slot are retained.
  // A nonce identifies one retry, never subsequent activity in a tab.
  `CREATE TABLE IF NOT EXISTS opening_seen(
    slot INTEGER NOT NULL,lane TEXT NOT NULL,nonce TEXT NOT NULL,stamp TEXT NOT NULL,
    PRIMARY KEY(slot,lane,nonce)
  ) WITHOUT ROWID`
];
const ready=new WeakSet();
const nonce=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const response=(status,extra={})=>new Response(null,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex",...extra}});
export const enabled=env=>!!(env?.OPENING_DB?.batch&&env.OPENING_DB.prepare&&env.OPENING_DB!==env.DB&&env.OPENING_DB!==env.SHOP_METRICS_DB);
export function openingPage(view,req,env,preview=false,prefix=""){
  if(!enabled(env)||!view?.setup?.canonical||view.setup.owner||req.method!=="GET")return view;
  const url=new URL(req.url),params=url.searchParams;
  const qa=params.get("qa")==="1"&&params.get("introQA")==="1";
  const mode=preview?regionalMode(req):req.headers.get("X-M13-Opening");
  const shopPage=!params.has("page")||["shop","arrivals"].includes(params.get("page"));
  // Page counts only start on the shop. A visit can start on another page and
  // search later, so those pages load the search reporter without page counts.
  const counted=shopPage&&["page-buttons","page-basic"].includes(mode);
  // The public Worker alone decides whether searches are recorded.
  const search=!preview&&req.headers.get("X-M13-Search")==="submit-v1";
  if((preview&&!qa)||!(counted||search))return view;
  if(!qa&&[...params.keys()].some(k=>/^(?:qa|introQA|debug|surveyQA|m13_stats|staff|test|preview|design|owner|measure|experiment|trial)$/i.test(k)))return view;
  if(preview&&blocked(req))return view;
  const lane=preview?"lab":qa?"qa":"shop";
  const path=preview?prefix+"/try/opening-counts":"/api/opening-counts"+(qa?"-qa":"");
  return instrumentOpening(view,lane,path,bits,options,counted?mode:"search-only",search?"/api/search-demand"+(qa?"-qa":""):"");
}
function blocked(req){
  const h=req.headers,ua=h.get("User-Agent")||"";
  return !ua||req.cf?.botManagement?.verifiedBot||h.has("X-M13-QA")||
    h.get("Sec-GPC")==="1"||/^(1|yes)$/i.test(h.get("DNT")||"")||
    /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed|MISI[OÓ]N13-QA|^node$|playwright|selenium|python-requests/i.test(ua)||
    ["purpose","sec-purpose","x-purpose"].some(k=>/prefetch|prerender|preview/i.test(h.get(k)||""));
}
async function prepare(db){
  if(ready.has(db))return;
  await db.batch(schema.map(q=>db.prepare(q)));
  ready.add(db);
}
function prune(db,now){
  return [
    db.prepare("DELETE FROM opening_buttons WHERE cohort<?").bind(Math.floor(now/dayMs)-29),
    ...shopperTables.map(([table])=>db.prepare(`DELETE FROM ${table} WHERE cohort<?`).bind(Math.floor(now/dayMs)-29)),
    db.prepare("DELETE FROM opening_seen WHERE slot<?").bind(Math.floor(now/packetMs)-1),
    db.prepare("DELETE FROM opening_daily WHERE cohort<?").bind(Math.floor(now/dayMs)-29)
  ];
}
export function readDelta(input,now){
  const old=input?.v===1;
  const keys=old?"cohort,mask,nonce,slot,v":input?.v===3?"cohort,flow,items,mask,nonce,shop,slot,v":"cohort,items,mask,nonce,shop,slot,v";
  if(!input||Object.keys(input).sort().join(",")!==keys||(!old&&(![2,3].includes(input.v)||!validShopping(input)))||
     typeof input.nonce!=="string"||!nonce.test(input.nonce)||!Number.isSafeInteger(input.slot)||
     !Number.isSafeInteger(input.cohort)||!Number.isSafeInteger(input.mask)||input.mask<(old?1:0)||input.mask>=2**fields.length)return null;
  const slot=Math.floor(now/packetMs);
  if(input.slot>slot||input.slot<slot-1||input.cohort>Math.floor(now/dayMs)||
     input.cohort<Math.floor((now-30*minute)/dayMs))return null;
  const has=name=>!!(input.mask&bits[name]);
  if(duration.filter(has).length!==Number(has("assembled")))return null;
  return fields.map(f=>Number(has(f)));
}
function counterStatements(db,packet,delta,lane,stamp,cap){
  const {slot,cohort,nonce:token}=packet;
  const updates=fields.map(f=>f+"="+f+"+excluded."+f).join(",");
  return [
    db.prepare(`INSERT OR IGNORE INTO opening_seen(slot,lane,nonce,stamp)
      SELECT ?,?,?,? WHERE COALESCE((SELECT batches FROM opening_daily WHERE lane=? AND cohort=?),0)<?`)
      .bind(slot,lane,token,stamp,lane,cohort,cap),
    db.prepare(`INSERT INTO opening_daily(lane,cohort,batches,${sqlColumns})
      SELECT ?,?,1,${markers} WHERE EXISTS(
        SELECT 1 FROM opening_seen WHERE slot=? AND lane=? AND nonce=? AND stamp=?)
      ON CONFLICT(lane,cohort) DO UPDATE SET batches=batches+1,${updates}`)
      .bind(lane,cohort,...delta,slot,lane,token,stamp),
    ...shoppingQueries(db,packet,lane,stamp)
  ];
}

// Isolated transaction for the authenticated preview owner. A server-generated
// namespace unreachable from any request is created and emptied inside ONE D1
// batch. No enrollment, browsing data, report totals or contact measurements.
async function verifyCounter(db,now){
  const lane="diagnostic-"+crypto.randomUUID(),stamp=crypto.randomUUID();
  const f=options.stages,a=options.actions;
  const packet={v:3,flow:options.flow.configuredStart|options.flow.configuredReady,cohort:Math.floor(now/dayMs),slot:Math.floor(now/packetMs),nonce:crypto.randomUUID(),
    mask:bits.sessions|bits.viewed|bits.engaged|bits.quarter|bits.half|bits.thirdQuarter|bits.endTrack|bits.assembled|bits.finish5|bits.backscroll|bits.replay|bits.added,
    shop:f.opted|f.cardSeen|f.addedItem|f.checkoutStart|f.afterAddCheckout,
    items:[[1,a.reach|a.impression|a.available|a.addSku|a.atCheckout|a.addThenCheckout]]};
  const delta=readDelta(packet,now);
  if(!delta||JSON.stringify(packet).length>192)return false;
  await prepare(db);
  const criteria=[
    ["opening_seen","slot=? AND nonce=? AND stamp=?",[packet.slot,packet.nonce,stamp]],
    ["opening_daily","cohort=? AND batches=1 AND sessions=1 AND viewed=1 AND engaged=1 AND quarter=1 AND half=1 AND thirdQuarter=1 AND endTrack=1 AND assembled=1 AND finish5=1 AND backscroll=1 AND replay=1 AND added=1",[packet.cohort]],
    ["opening_funnel","cohort=? AND opted=1 AND cardSeen=1 AND addedItem=1 AND checkoutStart=1 AND afterAddCheckout=1",[packet.cohort]],
    ["opening_handoffs","cohort=? AND configuredStart=1 AND configuredReady=1 AND configuredStop=0",[packet.cohort]],
    ["opening_products","cohort=? AND product=1 AND reach=1 AND impression=1 AND available=1 AND addSku=1 AND atCheckout=1 AND addThenCheckout=1",[packet.cohort]]
  ];
  // Every cleanup is scoped by both the private test namespace and the indexed
  // time key. A failed SQL statement rolls back the entire diagnostic batch.
  const statements=[
    ...counterStatements(db,packet,delta,lane,stamp,2),
    ...counterStatements(db,packet,delta,lane,crypto.randomUUID(),2),
    ...criteria.map(([table,where,args])=>db.prepare("DELETE FROM "+table+" WHERE lane=? AND "+where).bind(lane,...args)),
    ...criteria.map(([table])=>table==="opening_seen"
      ?db.prepare("DELETE FROM opening_seen WHERE slot=? AND lane=?").bind(packet.slot,lane)
      :db.prepare("DELETE FROM "+table+" WHERE cohort=? AND lane=?").bind(packet.cohort,lane))
  ];
  const result=await db.batch(statements);
  const n=criteria.length;
  return result.length===4*n&&result.every((r,i)=>r.success&&r.meta?.changes===(i%(2*n)<n?1:0));
}

// The caller enforces the existing owner session, preview host, path and query.
export async function openingCheck(req,env){
  if(!enabled(env))return response(404);
  if(req.method==="POST"){
    const h=req.headers;
    if(h.get("Origin")!==new URL(req.url).origin||h.get("Sec-Fetch-Site")!=="same-origin"||
      h.get("Sec-Fetch-Mode")!=="same-origin"||h.get("Sec-Fetch-Dest")!=="empty"||
      h.get("X-M13-Counter-Check")!=="run-v2"||h.has("Content-Type")||h.has("Content-Encoding")||
      h.has("Content-Length")&&h.get("Content-Length")!=="0")return response(403);
    // workerd may expose a zero-length stream for an empty same-origin POST.
    if(req.body!==null){
      if(h.get("Content-Length")!=="0")return response(403);
      try{if((await req.arrayBuffer()).byteLength!==0)return response(403)}catch{return response(403)}
    }
    try{return response(await verifyCounter(env.OPENING_DB,Date.now())?204:503)}catch{return response(503)}
  }
  if(req.method!=="GET")return response(404);
  const nonce=crypto.randomUUID().replaceAll("-","");
  return new Response(`<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>计数自检 · MISIÓN13</title><style>body{font:16px/1.6 system-ui;background:#101012;color:#f8f8fa;margin:8vh auto;padding:0 20px;max-width:32em}
    h1{font-size:1.6rem}button{font:inherit;font-weight:700;cursor:pointer;background:#fff;color:#161619;border:none;padding:12px 18px;border-radius:10px}a{color:#ff9ba4}</style>
    <h1>计数自检</h1><p>仅限店主。用同一份固定样本检验数据库写入与重复投递。样本不进入报表，不使用顾客资料，也不执行购买。</p>
    <button type="button" id="verify">运行一次隔离自检</button><p role="status" aria-live="polite"></p>
    <p>此检查不代表已有顾客选择参加或完成付款。</p><a href="opening-report">返回统计报表</a>
    <script nonce="${nonce}">const button=document.getElementById("verify"),result=document.querySelector("[role=status]");
      button.addEventListener("click",async e=>{
        if(!e.isTrusted||button.disabled)return;
        button.disabled=true;result.textContent="正在检查…";
        try{
          const r=await fetch("opening-check",{method:"POST",headers:{"X-M13-Counter-Check":"run-v2"},
            mode:"same-origin",credentials:"same-origin",redirect:"error",referrerPolicy:"no-referrer"});
          if(r.status!==204)throw Error();
          result.textContent="自检通过。开场、购物步骤、款色、结账链接和去重均正确。重复投递没有多计，临时记录已在事务内清理。";
        }catch{result.textContent="自检未通过。请核对店主登录状态和隔离数据库，刷新后重试。"}
      });</script></html>`,{
      headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store",
      "X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
}
function countReply(lane,changed){
  return response(204,isPublic(lane)?{}:{"X-M13-Counted":String(Number(changed>0))});
}

async function receiveRanges(values,db,lane,now){
  // Five bounded integers only. Four taps, one axis. Reject extra fields,
  // disallow dimension pairs and reject accidental funnel/identifier payloads.
  if(!Array.isArray(values)||values.length!==5||![0,1].includes(values[0])||
     !values.every(x=>Number.isInteger(x)&&x>=0&&x<=4)||values.slice(1).reduce((a,b)=>a+b,0)!==4)return response(400);
  const today=Math.floor(now/dayMs);
  try{
    await prepare(db);
    const result=await db.batch([
      db.prepare("DELETE FROM opening_buttons WHERE cohort<?").bind(today-29),
      db.prepare(`INSERT INTO opening_buttons(cohort,lane,axis,batches,unknown,small,medium,large)
        VALUES(?,?,?,1,?,?,?,?)
        ON CONFLICT(cohort,lane,axis) DO UPDATE SET
          batches=batches+1,unknown=unknown+excluded.unknown,small=small+excluded.small,
          medium=medium+excluded.medium,large=large+excluded.large
        WHERE opening_buttons.batches<?`).bind(today,lane,...values,rangeLimits[lane])
    ]);
    return countReply(lane,result.at(-1)?.meta?.changes);
  }catch{return response(503)}
}

// Network requests, including preview QA, are restricted to the current
// anonymous formats. Keep the historical decoder isolated for migration tests.
export async function receiveOpening(req,env,lane,now=Date.now()){
  if(req.headers.get("X-M13-Opening")!=="page-counts-v1")return response(403);
  return decodeOpening(req,env,lane,now);
}
export async function decodeOpening(req,env,lane,now=Date.now()){
  if(!enabled(env)||!Object.hasOwn(limits,lane))return response(404);
  const url=new URL(req.url),h=req.headers;
  if(req.method!=="POST"||url.search||h.has("Cookie")||h.has("Authorization")||h.has("Referer")||
    h.get("Content-Type")!=="application/json"||!["opt-in-v1","opt-in-v2","opt-in-v3","button-ranges-v1","page-counts-v1","button-bins-v2"].includes(h.get("X-M13-Opening"))||
    h.has("Content-Encoding"))return response(403);
  // The other lanes can only arrive through the origin-checked public service binding.
  if(lane==="lab"&&(h.get("Origin")!==url.origin||h.get("Sec-Fetch-Site")!=="same-origin"||blocked(req)))return response(403);
  if(lane!=="lab"&&(url.origin!=="https://m13-storefront.internal"||!["shelves-2","orbit-1"].includes(h.get("X-M13-Shop-Edition"))))return response(403);
  if(!/^[1-9]\d{0,2}$/.test(h.get("Content-Length")||"")||Number(h.get("Content-Length"))>192)return response(413);
  let packet;
  try{
    const text=await req.text();
    if(text.length>192)return response(413);
    packet=JSON.parse(text);
    if(text!==JSON.stringify(packet))return response(400);
  }catch{return response(400)}
  const kind=h.get("X-M13-Opening");
  if(kind==="page-counts-v1"||kind==="button-bins-v2"){
    if(lane!=="lab"&&h.get("X-M13-Shop-Edition")!=="shelves-2")return response(403);
    const mode=lane==="lab"?regionalMode(req):h.get("X-M13-Count-Scope");
    const dest=pageChannel(lane,mode);
    if(!dest||kind==="button-bins-v2"&&mode!=="page-buttons")return response(403);
    if(kind==="button-bins-v2")return receiveRanges(packet,env.OPENING_DB,dest,now);
    if(JSON.stringify(packet).length>160)return response(413);
    return receivePage(packet,env.OPENING_DB,dest,now);
  }
  if(h.get("X-M13-Opening")==="button-ranges-v1"){
    if(lane!=="lab"&&h.get("X-M13-Shop-Edition")!=="shelves-2")return response(403);
    return receiveRanges(packet,env.OPENING_DB,lane,now);
  }
  const delta=readDelta(packet,now);
  if(!delta||h.get("X-M13-Opening")!=="opt-in-v"+packet.v)return response(400);
  if(lane!=="lab"&&h.get("X-M13-Shop-Edition")==="shelves-2"&&packet.v!==3)return response(403);
  const db=env.OPENING_DB,stamp=crypto.randomUUID();
  try{
    await prepare(db);
    // One atomic D1 batch. Only the transaction that claimed this one packet
    // can add its fixed deltas. No rows store a full funnel or event sequence.
    const result=await db.batch([
      ...prune(db,now),...counterStatements(db,packet,delta,lane,stamp,limits[lane])
    ]);
    return countReply(lane,result.at(-1)?.meta?.changes);
  }catch{return response(503)}
}
export async function openingSummary(env,now=Date.now()){
  if(!enabled(env))throw new Error("opening_off");
  const db=env.OPENING_DB;
  await prepare(db);
  await db.batch(prune(db,now));
  const today=Math.floor(now/dayMs);
  const {results}=await db.prepare(`SELECT lane,cohort,batches,${sqlColumns} FROM opening_daily
    WHERE cohort BETWEEN ? AND ? ORDER BY cohort DESC`).bind(today-29,today).all();
  const shopping=await shopTotals(db,today);
  const ranges=await db.prepare("SELECT * FROM opening_buttons WHERE cohort BETWEEN ? AND ?").bind(today-29,today).all();
  const allLimits={...limits,...pageLimits};
  const channels=Object.keys(allLimits).filter(lane=>Object.hasOwn(limits,lane)||
    results.some(row=>row.lane===lane)||ranges.results.some(row=>row.lane===lane));
  return channels.flatMap(lane=>[1,7,30].map(days=>{
    const selected=results.filter(row=>row.lane===lane&&row.cohort>today-days);
    const totals=Object.fromEntries(fields.map(f=>[f,selected.reduce((n,r)=>n+r[f],0)]));
    const buttons=[0,1].map(axis=>{
      const groups=ranges.results.filter(r=>r.lane===lane&&r.axis===axis&&r.cohort>today-days);
      const counts=roll(groups,["batches","unknown","small","medium","large"]);
      if(!counts.batches||isPublic(lane)&&counts.batches<10)return null;
      return {...counts,capped:groups.some(r=>r.batches>=rangeLimits[lane])};
    });
    return {lane,days,buttons,...shopping(lane,days),capped:selected.some(r=>r.batches>=allLimits[lane]),counts:isPublic(lane)&&totals.sessions<10?null:totals};
  }));
}

const rows=[
  ["参加的会话","sessions"],["看到开场 · 0%","viewed","sessions"],["开始滚动 · ≥5%","engaged","viewed"],
  ["滚过 25%","quarter","viewed"],["滚过 50%","half","viewed"],["滚过 75%","thirdQuarter","viewed"],
  ["走完滚动区 · 100%","endTrack","viewed"],["看到动画中间帧","animated","viewed"],
  ["看到拼装完成","assembled","viewed"],["回滚 ≥20 个百分点","backscroll","viewed"],
  ["完成后重新播放","replay","assembled"],["跳至商店 · 按钮或 Esc","shopJump","viewed"],
  ["进入首件商品","productVisible","viewed"],["完成后进入商品","assemblyToShelf","assembled"],
  ["跳过后进入商品","skippedToShelf","shopJump"],["打开任意商品详情","detail","viewed"],
  ["首件曝光后浏览详情","shelfDetail","productVisible"],["浏览详情后加购","detailAdd","detail"],
  ["首件曝光后加购","shelfAdd","productVisible"],["完成后加购","completedAdd","assembled"],
  ["跳过后加购","jumpAdd","shopJump"],["实际加购","added","viewed"],
  ["静态交接","fallback","endTrack"],["进入时已跳过开头","lateStart","sessions"],
  ["选择减少动态效果","reduced","sessions"],
  ...["不足 2 秒","2 至不足 5 秒","5 至不足 10 秒","10 至不足 30 秒","30 秒及以上"].map((label,i)=>[label,duration[i],"assembled"])
];
const funnelRows=[
  ["主动参加购物统计","opted"],["商品卡曝光","cardSeen","opted"],["浏览详情","inspected","opted"],
  ["曝光后进详情","afterCardDetail","cardSeen"],["选择款色或规格","optionChange","opted"],
  ["查看组合","packView","opted"],["组合加购","packAdd","opted"],["添加收藏","savedItem","opted"],
  ["取消收藏","unsavedItem","opted"],["加入购物袋","addedItem","opted"],["曝光后加购","afterCardAdd","cardSeen"],
  ["看详情后加购","afterDetailAdd","inspected"],["增加件数","moreUnits","addedItem"],
  ["减少件数","fewerUnits","opted"],["移除整行","deletedLine","opted"],["打开购物袋","openedBag","opted"],
  ["点击结账","checkoutStart","opted"],["加购后点击结账","afterAddCheckout","addedItem"],
  ["普通购物袋点击结账","standardClick","checkoutStart"],["含自选商品的结账请求","configuredStart","checkoutStart"],
  ["自选购物袋取得有效链接","configuredReady","configuredStart"],["自选购物袋遇到阻碍","configuredStop","configuredStart"],
  ["库存或款色限制","stockStop","configuredStop"],["价格变化","priceStop","configuredStop"],
  ["连接或服务异常","networkStop","configuredStop"],["请求中修改购物袋","changedBag","configuredStop"],
  ["重试后取得有效链接","recovered","configuredStop"],
  ["看到不可售选项","heldView","opted"],["停留 ≥10 秒","atLeast10","opted"],
  ["停留 ≥30 秒","atLeast30","opted"],["停留 ≥2 分钟","atLeast120","opted"],
  ["英语","english","opted"],["西班牙语","spanish","opted"],["美元","usd","opted"],["墨西哥比索","mxn","opted"],
  ["其他币种","otherMarket","opted"],["窄屏","phone","opted"],["中屏","tablet","opted"],["大屏","desktop","opted"]
];
function shopReport(steps,items,page=false,basic=false){
  if(!steps)return "";
  const percent=(n,total)=>total>=n&&total>0?(100*n/total).toFixed(1)+"%":n>total?"数据不齐":"—";
  const head=[["曝光","impression"],["可售","available"],["不可售","held"],["详情","opened"],["选择","chosen"],
    ["收藏","saved"],["取消收藏","unsaved"],["加购","addSku"],["加量","increaseSku"],["减量","decreaseSku"],["移除","removeLine"],
    ["点击结账","atCheckout"]];
  const label=page?"页面":"会话";
  const measures=basic?funnelRows.filter(([,key])=>stages.includes(key)&&options.stages[key]<options.stages.english):funnelRows;
  const detail=items?.length?`<div class="wide" tabindex="0" role="region" aria-label="按商品与款色统计"><table>
    <thead><tr><th>商品及款色</th>${head.map(([k])=>"<th>"+k+"</th>").join("")}<th>曝光后加购</th><th>详情后加购</th><th>加购后结账</th></tr></thead>
    <tbody>${items.map(r=>`<tr><th scope="row">${products[r.code-1].slice(4).replace("~"," · ")}</th>${head.map(([,k])=>"<td>"+r[k]+"</td>").join("")}
      <td>${percent(r.lookThenAdd,r.impression)}</td><td>${percent(r.detailThenAdd,r.opened)}</td><td>${percent(r.addThenCheckout,r.addSku)}</td></tr>`).join("")}</tbody></table></div>`:"<p>当前没有可显示的款色。</p>";
  return `<h2>购物行为</h2>
    <p>加购后暂未点击结账的${label}约 ${Math.max(0,steps.addedItem-steps.afterAddCheckout)} 次。顾客可能还在浏览。${basic?"本组只计汇总操作。":"普通购物袋只计点击，自选购物袋另计链接就绪与阻碍。"}收款和退款以 Shopify 为准。</p>
    <table><thead><tr><th>行为</th><th>${label} / 分母</th><th>占比</th></tr></thead><tbody>${measures.map(([title,key,den])=>
      `<tr><th scope="row">${page&&key==="opted"?"购物页面加载":title}</th><td>${steps[key]}${den?" / "+steps[den]:""}</td><td>${den?percent(steps[key],steps[den]):"—"}</td></tr>`).join("")}</tbody></table>
    ${basic?"":`<h2>款色表现</h2><p>可横向滑动。每款每项每个${label}最多一次。曝光需商品卡至少一半可见且持续 0.8 秒。可售性按曝光当时的购买资格统计，不代表实时库存。自选组合仅按款式或件数统计。详情和结账可以来自其他入口，转化比例只计同款先后发生的两步。正式站单款少于 10 次触达时隐藏。</p>${detail}`}`;
}

function buttonReport(buttons,page=false){
  if(!buttons?.some(Boolean))return "";
  const content=buttons.map((r,i)=>{
    if(!r)return "";
    const n=r.small+r.medium+r.large;
    const rate=x=>n?(100*x/n).toFixed(1)+"%":"—";
    return `<tr><th scope="row">${i?"高":"宽"}${r.capped?"（已限量）":""}</th><td>${n}</td><td>${rate(r.small)}</td><td>${rate(r.medium)}</td><td>${rate(r.large)}</td><td>${r.unknown}</td></tr>`;
  }).join("");
  return `<h2>商品按钮触点范围</h2><p>${page?"历史数据。已停止采集。":"旧版仅限额外同意的成年人。"}每组 4 次触碰，只统计随机选取的宽或高。以下为 CSS 像素范围在有效触碰中的占比，默认值和无读数另列。按接收日汇总，和上面的购物记录分开。每一维不足 10 组时隐藏正式站数据。</p>
    <div class="wide" tabindex="0"><table><thead><tr><th>维度</th><th>有效触碰</th><th>小于 8</th><th>8 至不足 16</th><th>16 及以上</th><th>无读数</th></tr></thead><tbody>${content}</tbody></table></div>`;
}
export function renderReport(summaries,answers="",searches=""){
  const name={pages:"正式站 · 匿名页面",basic:"正式站 · 基础页面",pageQA:"正式站测试 · 匿名页面",pageLab:"预览测试 · 匿名页面",
    basicQA:"正式站测试 · 基础页面",basicLab:"预览测试 · 基础页面",lab:"旧版预览测试",qa:"旧版正式站测试",shop:"旧版正式站 · 自愿参与"};
  const order=Object.keys(name);
  const current=summaries.some(row=>row.lane==="pages");
  const body=[...summaries].sort((a,b)=>order.indexOf(a.lane)-order.indexOf(b.lane)||a.days-b.days).map(({lane,days,counts,capped,steps,items,buttons})=>{
    const title=name[lane]+" · "+(days===1?"今天":"近 "+days+" 天");
    const page=Object.hasOwn(pageLimits,lane),unit=page?"页面":"会话";
    const table=counts?`<table><thead><tr><th>步骤</th><th>${unit} / 分母</th><th>比率</th></tr></thead><tbody>${rows.map(([label,key,den])=>{
      const n=counts[key],total=counts[den],valid=total>0&&n<=total;
      return `<tr><th scope="row">${page&&key==="sessions"?"页面加载":label}</th><td>${n}${den?" / "+total:""}</td><td>${valid?(n/total*100).toFixed(1)+"%":total&&n>total?"数据不齐":"—"}</td></tr>`;
    }).join("")}</tbody></table>`:`<p>当前时段少于 10 次${page?"页面加载":"自愿参与"}，暂不显示。</p>`;
    return `<details${days===1&&(isPublic(lane)&&page||!current&&!page)?" open":""}><summary>${title}</summary>${capped?"<p>达到计数上限，数据不完整。</p>":""}${table}${counts?shopReport(steps,items,page,isBasic(lane)):""}${buttonReport(buttons,page)}</details>`;
  }).join("");
  return new Response(`<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>MISIÓN13 · 开场表现</title><style>
    .wide{max-width:100%;overflow-x:auto}.wide:focus-visible{outline:2px solid #ff7580}.wide th,.wide td{white-space:nowrap;padding:7px}.wide tr>:first-child{position:sticky;left:0;background:#1d1e22;border-right:1px solid #303039}
    h2{margin-top:1.6rem;font-size:19px}
    body{max-width:990px;margin:2rem auto;padding:0 15px;color:#f9f9fb;background:#101012;font:15px/1.6 system-ui,sans-serif}
    b{color:#ff7580;letter-spacing:.1em}h1{margin:.4rem 0;font-size:28px}p{color:#bbbcc3}details{margin:12px 0;padding:10px;background:#1d1e22;border-radius:13px}
    summary{cursor:pointer;font-weight:750;line-height:2.7}table{width:100%;border-collapse:collapse;font-size:clamp(12px,3.5vw,15px);font-variant-numeric:tabular-nums}
    td,th{padding:8px 2px;border-top:1px solid #35363b;text-align:right}td,thead th{white-space:nowrap}tr>:first-child{text-align:left;font-weight:500}td:last-child{color:#a4ebca}
    </style><b>MISIÓN13</b><h1>开场动画与购物表现</h1>
    <p>按 UTC 收到日期统计，含今天。新版从首次打开商店计数，刷新会另计，同一页内每项最多一次，最长 30 分钟。数字表示页面次数，不代表独立访客。拒绝跟踪和测试流量排除。跨日、退出或网络中断可能影响比率。</p>
    <p>滚动比例按开场高度计算。完成需看到运动中间帧和拼装终点，快速划过或静态图不算。时长从首次看到开场起算，扣除后台时间。加购只计购物袋实际增加，不表示成交。丢包会导致数据不齐。</p><p><a style="color:#ff9ba4" href="opening-check">计数自检</a> · 仅使用隔离样本</p>
    <p>匿名页面包括美国、墨西哥、秘鲁和智利。西班牙单列基础页面，不记录单款数据。所有地区均已停止采集触点尺寸。旧版需主动重播，和新版分开统计。</p>
    ${current?"":"<p>正式站匿名页面尚无可展示的汇总。</p>"}${searches}${body}${answers}</html>`,{
    headers:{"Cache-Control":"no-store, private","Content-Type":"text/html; charset=utf-8","Referrer-Policy":"no-referrer",
      "X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","X-Frame-Options":"DENY",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
  });
}
