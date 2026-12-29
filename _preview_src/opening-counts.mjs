// A separate, optional counter. No contact samples, persistent visitor key,
// catalog identifiers or join with the customer or order database.
import {instrumentOpening} from "./opening-client.mjs";

const minute=60000,dayMs=1440*minute,packetMs=10*minute;
const limits=Object.freeze({shop:2500,qa:180,lab:180});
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
const schema=[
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
  if(preview?!qa:req.headers.get("X-M13-Opening")!=="v1")return view;
  if(!qa&&(params.has("qa")||params.has("introQA")||params.has("debug")))return view;
  if(preview&&blocked(req))return view;
  const lane=preview?"lab":qa?"qa":"shop";
  const path=preview?prefix+"/try/opening-counts":"/api/opening-counts"+(qa?"-qa":"");
  return instrumentOpening(view,lane,path,bits);
}
function blocked(req){
  const h=req.headers,ua=h.get("User-Agent")||"";
  return !ua||req.cf?.botManagement?.verifiedBot||h.has("X-M13-QA")||
    h.get("Sec-GPC")==="1"||/^(1|yes)$/i.test(h.get("DNT")||"")||
    /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed/i.test(ua)||
    ["purpose","sec-purpose","x-purpose"].some(k=>/prefetch|prerender|preview/i.test(h.get(k)||""));
}
async function prepare(db){
  if(ready.has(db))return;
  await db.batch(schema.map(q=>db.prepare(q)));
  ready.add(db);
}
function prune(db,now){
  return [
    db.prepare("DELETE FROM opening_seen WHERE slot<?").bind(Math.floor(now/packetMs)-1),
    db.prepare("DELETE FROM opening_daily WHERE cohort<?").bind(Math.floor(now/dayMs)-29)
  ];
}
export function readDelta(input,now){
  if(!input||Object.keys(input).sort().join(",")!=="cohort,mask,nonce,slot,v"||input.v!==1||
     typeof input.nonce!=="string"||!nonce.test(input.nonce)||!Number.isSafeInteger(input.slot)||
     !Number.isSafeInteger(input.cohort)||!Number.isSafeInteger(input.mask)||input.mask<1||input.mask>=2**fields.length)return null;
  const slot=Math.floor(now/packetMs);
  if(input.slot>slot||input.slot<slot-1||input.cohort>Math.floor(now/dayMs)||
     input.cohort<Math.floor((now-30*minute)/dayMs))return null;
  const has=name=>!!(input.mask&bits[name]);
  if(duration.filter(has).length!==Number(has("assembled")))return null;
  return fields.map(f=>Number(has(f)));
}
export async function receiveOpening(req,env,lane,now=Date.now()){
  if(!enabled(env)||!Object.hasOwn(limits,lane))return response(404);
  const url=new URL(req.url),h=req.headers;
  if(req.method!=="POST"||url.search||h.has("Cookie")||h.has("Authorization")||h.has("Referer")||
    h.get("Content-Type")!=="application/json"||h.get("X-M13-Opening")!=="opt-in-v1"||
    h.has("Content-Encoding"))return response(403);
  // The other lanes can only arrive through the origin-checked public service binding.
  if(lane==="lab"&&(h.get("Origin")!==url.origin||h.get("Sec-Fetch-Site")!=="same-origin"||blocked(req)))return response(403);
  if(lane!=="lab"&&(url.origin!=="https://m13-storefront.internal"||h.get("X-M13-Shop-Edition")!=="orbit-1"))return response(403);
  if(!/^[1-9]\d{0,2}$/.test(h.get("Content-Length")||"")||Number(h.get("Content-Length"))>192)return response(413);
  let packet;
  try{
    const text=await req.text();
    if(text.length>192)return response(413);
    packet=JSON.parse(text);
    if(text!==JSON.stringify(packet))return response(400);
  }catch{return response(400)}
  const delta=readDelta(packet,now);
  if(!delta)return response(400);
  const db=env.OPENING_DB,stamp=crypto.randomUUID(),{slot,cohort,nonce:token}=packet;
  try{
    await prepare(db);
    // One atomic D1 batch. Only the transaction that claimed this one packet
    // can add its fixed deltas. No rows store a full funnel or event sequence.
    const updates=fields.map(f=>f+"="+f+"+excluded."+f).join(",");
    const result=await db.batch([
      ...prune(db,now),
      db.prepare(`INSERT OR IGNORE INTO opening_seen(slot,lane,nonce,stamp)
        SELECT ?,?,?,? WHERE COALESCE((SELECT batches FROM opening_daily WHERE lane=? AND cohort=?),0)<?`)
        .bind(slot,lane,token,stamp,lane,cohort,limits[lane]),
      db.prepare(`INSERT INTO opening_daily(lane,cohort,batches,${sqlColumns})
        SELECT ?,?,1,${markers} WHERE EXISTS(
          SELECT 1 FROM opening_seen WHERE slot=? AND lane=? AND nonce=? AND stamp=?)
        ON CONFLICT(lane,cohort) DO UPDATE SET batches=batches+1,${updates}`)
        .bind(lane,cohort,...delta,slot,lane,token,stamp)
    ]);
    return response(204,lane==="shop"?{}:{"X-M13-Counted":String(Number(result.at(-1)?.meta?.changes>0))});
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
  return Object.keys(limits).flatMap(lane=>[1,7,30].map(days=>{
    const selected=results.filter(row=>row.lane===lane&&row.cohort>today-days);
    const totals=Object.fromEntries(fields.map(f=>[f,selected.reduce((n,r)=>n+r[f],0)]));
    return {lane,days,capped:selected.some(r=>r.batches>=limits[lane]),counts:lane==="shop"&&totals.sessions<10?null:totals};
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
export function renderReport(summaries){
  const name={lab:"预览测试",qa:"正式站测试",shop:"正式站 · 自愿参与"};
  const body=summaries.map(({lane,days,counts,capped})=>{
    const title=name[lane]+" · "+(days===1?"今天":"近 "+days+" 天");
    const table=counts?`<table><thead><tr><th>步骤</th><th>会话 / 分母</th><th>比率</th></tr></thead><tbody>${rows.map(([label,key,den])=>{
      const n=counts[key],total=counts[den],valid=total>0&&n<=total;
      return `<tr><th scope="row">${label}</th><td>${n}${den?" / "+total:""}</td><td>${valid?(n/total*100).toFixed(1)+"%":total&&n>total?"数据不齐":"—"}</td></tr>`;
    }).join("")}</tbody></table>`:"<p>当前时段少于 10 次自愿参与，暂不显示。</p>";
    return `<details${days===1?" open":""}><summary>${title}</summary>${capped?"<p>达到计数上限，数据不完整。</p>":""}${table}</details>`;
  }).join("");
  return new Response(`<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>MISIÓN13 · 开场表现</title><style>
    body{max-width:695px;margin:2rem auto;padding:0 15px;color:#f9f9fb;background:#101012;font:15px/1.6 system-ui,sans-serif}
    b{color:#ff7580;letter-spacing:.1em}h1{margin:.4rem 0;font-size:28px}p{color:#bbbcc3}details{margin:12px 0;padding:10px;background:#1d1e22;border-radius:13px}
    summary{cursor:pointer;font-weight:750;line-height:2.7}table{width:100%;border-collapse:collapse;font-size:clamp(12px,3.5vw,15px);font-variant-numeric:tabular-nums}
    td,th{padding:8px 2px;border-top:1px solid #35363b;text-align:right}td,thead th{white-space:nowrap}tr>:first-child{text-align:left;font-weight:500}td:last-child{color:#a4ebca}
    </style><b>MISIÓN13</b><h1>开场动画与加购</h1>
    <p>按参与开始日统计，UTC 含今天。只包含主动加入的 30 分钟标签页会话，同一步最多计一次。参与者会重看开场，不能代表全站访客。测试完全分列。</p>
    <p>滚动比例按开场高度计算。完成需看到运动中间帧和拼装终点，快速划过或静态图不算。时长从首次看到开场起算，扣除后台时间。加购只计购物袋实际增加，不表示成交。丢包会导致数据不齐。</p>${body}</html>`,{
    headers:{"Cache-Control":"no-store, private","Content-Type":"text/html; charset=utf-8","Referrer-Policy":"no-referrer",
      "X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","X-Frame-Options":"DENY",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
  });
}
