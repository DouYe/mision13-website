// Exact submitted shop searches, added up by day. One row is one spelling with
// one result count. No visitor, address, country, time, account or order is
// received or stored, and the text is never written to a log.
import {liveLegends} from "./legend-live.mjs";
import {foldLegend} from "./legend-shelf.mjs";
const dayMs=86400000,keepDays=30,maxText=62,maxBody=512,maxResults=9999;
// Storage guard against scripted junk, not sampling. Known spellings keep
// counting after it is reached, and the report says when it was.
const dailyRows=5000;
const shown=500;
const lanes={shop:"正式站",qa:"正式站测试"};
const schema=`CREATE TABLE IF NOT EXISTS opening_searches(
  cohort INTEGER NOT NULL,lane TEXT NOT NULL,query TEXT NOT NULL,results INTEGER NOT NULL,
  normalized TEXT NOT NULL,searches INTEGER NOT NULL,
  PRIMARY KEY(cohort,lane,query,results)
) WITHOUT ROWID`;
const ready=new WeakSet();
async function prepare(db){
  if(ready.has(db))return;
  await db.batch([db.prepare(schema)]);
  ready.add(db);
}
const prune=(db,today)=>db.prepare("DELETE FROM opening_searches WHERE cohort<?").bind(today-keepDays+1);
const reply=status=>new Response(null,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});

// Only used to keep related spellings next to each other. Never shown in
// place of the original text and never used to merge it.
export const normalizeSearch=raw=>raw.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").normalize("NFC")
  .toLowerCase().replace(/\s+/g," ").trim();

// Contact details are not figure names. Drop an email address or a phone-length
// run of digits instead of storing it, including full-width forms.
export const looksPersonal=raw=>{
  const text=raw.normalize("NFKC");
  return /[^\s@]+\s*@\s*[^\s@]+\.[^\s@]+/.test(text)||/\d(?:[\s().+\-\/]*\d){6,}/.test(text);
};

export async function receiveSearch(req,db,lane,now=Date.now()){
  if(!db||!Object.hasOwn(lanes,lane))return reply(404);
  const url=new URL(req.url),h=req.headers;
  // Only the origin-checked public Worker can reach this service address.
  if(req.method!=="POST"||url.search||url.origin!=="https://m13-storefront.internal"||
    h.get("X-M13-Shop-Edition")!=="shelves-2"||h.get("X-M13-Search")!=="submit-v1"||h.get("Content-Type")!=="application/json"||
    ["Cookie","Authorization","Referer","Content-Encoding"].some(k=>h.has(k)))return reply(403);
  if(!/^[1-9]\d{0,2}$/.test(h.get("Content-Length")||"")||Number(h.get("Content-Length"))>maxBody)return reply(413);
  let raw,results;
  try{
    const bytes=await req.arrayBuffer();
    if(bytes.byteLength>maxBody)return reply(413);
    const packet=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(!Array.isArray(packet)||packet.length!==2)return reply(400);
    [raw,results]=packet;
  }catch{return reply(400)}
  if(typeof raw!=="string"||raw.length>maxText||!raw.trim()||!Number.isInteger(results)||results<0||results>maxResults)return reply(400);
  // A cut emoji is not valid text and cannot be stored as is.
  raw=raw.toWellFormed();
  if(looksPersonal(raw))return reply(204);
  const today=Math.floor(now/dayMs),key=[today,lane,raw,results];
  try{
    await prepare(db);
    await db.batch([prune(db,today),
      db.prepare(`INSERT INTO opening_searches(cohort,lane,query,results,normalized,searches)
        SELECT ?,?,?,?,?,1 WHERE EXISTS(SELECT 1 FROM opening_searches WHERE cohort=? AND lane=? AND query=? AND results=?)
          OR (SELECT COUNT(*) FROM opening_searches WHERE cohort=? AND lane=?)<?
        ON CONFLICT(cohort,lane,query,results) DO UPDATE SET searches=searches+1`)
        .bind(...key,normalizeSearch(raw),...key,today,lane,dailyRows)]);
    return reply(204);
  }catch{return reply(503)}
}

export async function searchSummary(db,now=Date.now()){
  await prepare(db);
  const today=Math.floor(now/dayMs);
  await db.batch([prune(db,today)]);
  return Promise.all(Object.keys(lanes).flatMap(lane=>[1,7,30].map(async days=>{
    const range=[lane,today-days+1,today],where="FROM opening_searches WHERE lane=? AND cohort BETWEEN ? AND ?";
    const [totals,rows,full]=await Promise.all([
      db.prepare(`SELECT COUNT(DISTINCT query) AS spellings,COALESCE(SUM(searches),0) AS submissions,
        COALESCE(SUM(CASE WHEN results=0 THEN searches ELSE 0 END),0) AS misses ${where}`).bind(...range).all(),
      db.prepare(`SELECT query,results,SUM(searches) AS searches ${where} GROUP BY query,results
        ORDER BY results>0,SUM(searches) DESC,MIN(normalized),query,results LIMIT ?`).bind(...range,shown+1).all(),
      db.prepare(`SELECT cohort ${where} GROUP BY cohort HAVING COUNT(*)>=? LIMIT 1`).bind(...range,dailyRows).all()
    ]);
    const {spellings,submissions,misses}=totals.results[0];
    return {lane,days,spellings,submissions,misses,missRate:submissions?100*misses/submissions:0,
      rows:rows.results.slice(0,shown),more:rows.results.length>shown,capped:full.results.length>0};
  })));
}

// Tell a likely spelling miss from a name the shop does not carry. This is a
// hint made while reading the report. It is never stored or sent to the shop.
let names=null;
function vocabulary(){
  if(names)return names;
  const words=new Map(),rows=liveLegends().map(row=>{
    const text=foldLegend([...row.names,...row.series,row.aliases].join(" "));
    return {...row,text,joined:text.replaceAll(" ","")};
  });
  for(const row of rows)for(const word of new Set(foldLegend([...row.names,row.aliases,...(row.phrases||[])].join(" ")).split(" "))){
    if(word.length<4)continue;
    const list=words.get(word[0])||words.set(word[0],new Map()).get(word[0]);
    list.set(word,[...(list.get(word)||[]),row]);
  }
  return names={rows,words};
}
// One edit for short words, two for long ones. Swapped letters count as one.
// Four-letter names differ by one letter too often (Zero, Zoro) to replace any.
function near(a,b){
  const max=a.length<7?1:2;
  if(a.length===4&&b.length===4&&[...a].sort().join()!==[...b].sort().join())return false;
  if(Math.abs(a.length-b.length)>max)return false;
  let old=[],prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const row=[i];
    for(let j=1;j<=b.length;j++){
      row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],old[j-2]+1);
    }
    old=prev;prev=row;
  }
  return prev[b.length]<=max;
}
export function searchHint(raw){
  const {rows,words}=vocabulary(),folded=foldLegend(raw);
  // Other scripts cannot be compared with the Latin names in the shop.
  if(!folded||/[^\p{Script=Latin}\p{N}\p{M}\p{P}\p{S}\s]/u.test(raw))return {kind:"manual"};
  const pick=(kind,list)=>({kind,names:[...new Set(list.map(r=>r.names[0]))].slice(0,3)});
  // Same rule as the live shelf, with the names prepared once.
  const parts=folded.split(" "),has=(r,word)=>r.text.includes(word)||r.joined.includes(word);
  const now=rows.filter(r=>r.phrases?.some(p=>p.startsWith(folded))||parts.every(word=>has(r,word)));
  if(now.length)return pick("listed",now);
  const like=word=>{
    const found=new Set();
    for(const [known,list] of words.get(word[0])||[])if(word.length>3&&near(word,known))for(const row of list)found.add(row);
    return found;
  };
  // Every word must fit the same figure. Also try names split by a space.
  const sets=parts.map(word=>new Set([...like(word),...rows.filter(r=>has(r,word))]));
  const close=rows.filter(r=>sets.every(s=>s.has(r)));
  const joined=close.length||parts.length<2?[]:[...like(parts.join(""))];
  return close.length||joined.length?pick("similar",close.length?close:joined):{kind:"none"};
}
function hintText(raw){
  const {kind,names:found=[]}=searchHint(raw),list=found.join("、");
  return kind==="listed"?"商店现已能搜到："+list:kind==="similar"?"可能是拼写差异，已有："+list:
    kind==="manual"?"非拉丁文字，需人工核对":"没有相近名称，可能未上架";
}

const escape=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export function renderSearches(views){
  return `<style>.searches .q{text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}.searches .miss{color:#ff9ba4}</style>
    <section class="searches"><h2>顾客搜索</h2>
    <p>逐次统计主动提交的搜索，重复提交另计。保留顾客输入的原文，包括空格和拼写。无结果的搜索排在最前。拒绝跟踪和测试流量排除。疑似邮箱或电话的内容不保存，也不计入总数。原文仍可能含有其他个人信息，请勿外传。</p>
    <p>无结果只表示搜索没有匹配，不等于缺货。「初步判断」由程序把原文和现有角色名称、别名比对得出，仅供参考，采购前请人工确认。</p>
    ${views.map(v=>`<details${v.days===1&&v.lane==="shop"?" open":""}><summary>${lanes[v.lane]} · 搜索 · ${v.days===1?"今天":"近 "+v.days+" 天"}</summary>
      <p>提交 ${v.submissions} 次 · 不同写法 ${v.spellings} 种 · 无结果 ${v.misses} 次 · 无结果率 ${v.submissions?v.missRate.toFixed(1)+"%":"—"}</p>
      ${v.capped?`<p>有日期达到每日 ${dailyRows} 种写法的存储上限，当天新写法可能未计入。</p>`:""}
      ${v.rows.length?`<table><thead><tr><th>搜索原文</th><th>初步判断</th><th>结果数</th><th>次数</th></tr></thead><tbody>${v.rows.map(r=>
        `<tr><th scope="row" class="q"><bdi>${escape(r.query)}</bdi></th><td class="q">${r.results?"":escape(hintText(r.query))}</td><td${r.results?"":' class="miss"'}>${escape(r.results)}</td><td>${escape(r.searches)}</td></tr>`).join("")}</tbody></table>`:"<p>暂无搜索。</p>"}
      ${v.more?`<p>仅列出前 ${shown} 行，合计包含全部搜索。</p>`:""}</details>`).join("")}</section>`;
}
// A search problem must not hide the other reports.
export async function searchReport(db,now){
  try{return renderSearches(await searchSummary(db,now))}
  catch{return '<section class="searches"><h2>顾客搜索</h2><p>搜索统计暂时无法读取。</p></section>'}
}
