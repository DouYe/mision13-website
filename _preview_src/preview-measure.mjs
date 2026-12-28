// Preview-only first-party measurement. Never use env.DB as a fallback.
import {attachPreviewMetrics} from './preview-measure-client.mjs';
export {attachPreviewMetrics};
const host='https://preview.mision13.com';
const markets=new Set(['USD','MXN','CLP','PEN','EUR']);
const pages=new Set(['shop','videos','game','fan-clips','feedback','free-figures','faq']);
const channels=new Set(['unknown','other','youtube','instagram','tiktok','facebook','qr','email','google']);
const bot=/bot|crawler|spider|headless|lighthouse|preview|slurp|facebookexternalhit|whatsapp|curl\/|wget\//i;
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x);
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
const dayFmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
export const storeDay=(time=Date.now())=>dayFmt.format(time);
// Apply day offsets to the Pacific calendar label, including 23- and 25-hour days.
export function priorStoreDay(now,days){
  return new Date(Date.parse(storeDay(now)+'T00:00:00Z')-days*86400000).toISOString().slice(0,10);
}

export function previewMetricsEnabled(env){
  return env?.M13_ANALYTICS==='preview-v1'&&!!env.SHOP_METRICS_DB&&env.SHOP_METRICS_DB!==env.DB;
}
// Independent opt-in, isolated quota and no link to a shop_sample session.
// These are unordered marginal counts. The browser never emits a trace.
export function tallyEnabled(env){
  return previewMetricsEnabled(env)&&env.M13_INTERACTIONS==="shop-totals-v1";
}
export function validTally(data,now){
  if(!exact(data,["v","batch","utcday","counts"])||data.v!==1||!uuid(data.batch)||
    data.utcday!==Math.floor(now/86400000)||!Array.isArray(data.counts)||data.counts.length!==28)return false;
  const a=data.counts;
  for(let i=0;i<28;i++)if(!int(a[i],0,i>=9&&i<13?1:40))return false;
  const sum=(from,to)=>a.slice(from,to).reduce((x,y)=>x+y,0);
  const actions=sum(0,9),contacts=sum(13,16);
  return actions<=40&&contacts<=32&&(contacts===0||contacts>=5)&&
    [16,20,24].every(i=>sum(i,i+4)===contacts)&&(actions+contacts+sum(9,13)>0);
}
export function pruneTally(db,now){
  return [
    db.prepare("DELETE FROM shop_tally_receipt WHERE utcday<?").bind(Math.floor(now/86400000)-1),
    db.prepare("DELETE FROM shop_tally WHERE day<?").bind(priorStoreDay(now,90))
  ];
}
async function accumulateTally(db,data,now){
  if(!validTally(data,now))return reply(400);
  const {batch,utcday,counts}=data,ticket=crypto.randomUUID();
  // The same transaction first admits a new, bounded packet and then
  // sums the vector. Neither a parallel duplicate nor an old ticket can add.
  const accept=db.prepare(`INSERT OR IGNORE INTO shop_tally_receipt(utcday,batch,ticket)
    SELECT ?,?,? WHERE (SELECT COUNT(*) FROM shop_tally_receipt WHERE utcday=?)<144`)
    .bind(utcday,batch,ticket,utcday);
  const totals=db.prepare(`INSERT INTO shop_tally(day,bucket,n)
    SELECT ?,CAST(key AS INTEGER),value FROM json_each(?) WHERE value>0
    AND EXISTS(SELECT 1 FROM shop_tally_receipt WHERE utcday=? AND batch=? AND ticket=?)
    ON CONFLICT(day,bucket) DO UPDATE SET n=n+excluded.n`)
    .bind(storeDay(now),JSON.stringify(counts),utcday,batch,ticket);
  const result=await db.batch([accept,totals,...pruneTally(db,now)]);
  if(!Array.isArray(result)||result.length!==4||!result.every(x=>x?.success===true))return reply(503);
  return reply(result[0].meta?.changes===1?204:429);
}
// The stand-alone privacy shortcut cannot change consent via query strings.
// No script from the store, links off site, network calls or events on this page.
export function previewMeasurementChoice(req,env){
  const url=new URL(req.url);
  if(!previewMetricsEnabled(env)||url.origin!==host||req.method!=='GET'||url.search||
     !url.pathname.endsWith('/try/measurement-choice'))return reply(404);
  const nonce=crypto.randomUUID();
  const html='<!doctype html><html lang="en"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Analytics · MISIÓN13</title>'+
    '<style nonce="'+nonce+'">body{font:1rem/1.55 system-ui;color:#17202c;margin:8vh auto;max-width:39rem;padding:1rem}button{font:inherit;color:white;background:#253353;border:0;border-radius:.5rem;padding:.75rem 1rem;margin:.2rem;cursor:pointer}button:focus-visible{outline:3px solid #c32736;outline-offset:3px}a{color:#203b76}</style>'+
    '<main><p>MISIÓN13</p><h1>Optional analytics · Análisis opcional</h1>'+
    '<p>Adults can help improve the shop by sharing page activity, time, performance, product options, saves, bag changes and checkout starts in this tab. We use broad device, country and referral groups and temporary random IDs. We clear events after 48 hours on the next collection or cleanup. Daily summaries last about 90 days. No ad tracking. Shop with this off or return here to stop collection.</p>'+
    '<p lang="es">Los adultos pueden compartir la actividad de esta pestaña para mejorar la tienda. Medimos páginas, tiempo, rendimiento, opciones, guardados, cambios en la bolsa e inicios de pago. Usamos categorías generales de dispositivo, país y origen e identificadores aleatorios temporales. Tras 48 horas, los eventos se borran en la siguiente recogida o limpieza. Los resúmenes diarios se conservan unos 90 días. Sin publicidad personalizada. Puedes comprar sin activarlo o volver para desactivarlo.</p>'+
    '<button id="stop">Decline or stop · Desactivar</button><button id="allow">Allow · Permitir</button>'+
    '<p role="status" id="msg"></p><a href="../">Return to shop · Volver a la tienda</a></main>'+
    '<script nonce="'+nonce+'">(()=>{const out=document.getElementById("msg"),opt="m13-stats-opt-in-v1";'+
    'function eligible(){return !window.opener&&sessionStorage.getItem("m13-internal-qa")!=="1"&&!navigator.globalPrivacyControl&&!navigator.webdriver&&'+
    '!["1","yes"].includes(navigator.doNotTrack)}'+
    'function show(){let on=false;try{on=eligible()&&sessionStorage.getItem(opt)==="yes"}catch{}'+
    'out.textContent=on?"Allowed · Permitido":"Off · Desactivado"}'+
    'function change(on){try{sessionStorage.removeItem("m13-touch-v1");if(!on||!eligible()){sessionStorage.removeItem(opt);sessionStorage.removeItem("m13-shop-session-v1")}'+
    'else if(sessionStorage.getItem(opt)!=="yes"){sessionStorage.removeItem("m13-shop-session-v1");sessionStorage.setItem(opt,"yes")}}catch{}show()}'+
    'show();window.addEventListener("pageshow",show);'+
    'document.getElementById("allow").onclick=e=>{if(e?.isTrusted)change(true)};document.getElementById("stop").onclick=()=>change(false)})()</script></html>';
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer',
    'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow',
    'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'" }});
}
function allowed(req){
  const h=req.headers;
  return new URL(req.url).origin===host&&!h.has('X-M13-QA')&&h.get('Sec-GPC')!=='1'&&!['1','yes'].includes(h.get('DNT'))&&
    h.get('Sec-Fetch-Site')==='same-origin'&&!!h.get('User-Agent')&&!bot.test(h.get('User-Agent'))&&
    !req.cf?.botManagement?.verifiedBot&&!(req.cf?.botManagement?.score>0&&req.cf.botManagement.score<30);
}
export function inventory(setup){
  const products=new Map();
  for(const p of [...setup.catalog,...(setup.baseFormats||[])]){
    if(!p.id.startsWith('new-')||!p.prices||p.testOnly||p.rightsPending||p.conceptOnly||p.draftOnly||p.factoryOwned||p.group==='drafts')continue;
    products.set(p.id,p);
  }
  function lookup(key,currency){
    if(typeof key!=='string'||key.length>96||!markets.has(currency))return null;
    const [id,code,...extra]=key.split('~'),p=products.get(id);
    if(!p||extra.length)return null;
    const list=p.choices||[];
    let cap=p.limit, normalized=key, parts=null;
    if(id==='new-figure-kit'&&code?.startsWith('pick.')){
      const colors=code.split('.').slice(1);
      if(![2,3,6].includes(colors.length))return null;
      parts=Object.create(null);
      for(const c of colors){
        if(!list.some(x=>!x.count&&x.code===c))return null;
        parts[c]=(parts[c]||0)+1;
      }
      cap=Math.min(...Object.entries(parts).map(([c,n])=>{
        const lim=list.find(x=>x.code===c).limit;
        return lim==null||lim>=9?9:Math.floor(lim/n);
      }));
      normalized=id+'~custom-'+colors.length;
    }else if(list.length){
      const opt=list.find(c=>c.code===code);
      if(!opt)return null;
      cap=opt.limit??p.limit;
    }else if(code!==undefined)return null;
    const stock=p.blockedMarkets?.includes(currency)?'blocked':p.unresolved||!(cap>0)?'out':cap<=2?'low':'available';
    return {key:normalized,stock,parts};
  }
  function snapshot(currency){
    if(!markets.has(currency))throw new Error('Unknown market');
    return [...products].flatMap(([id,p])=>(p.choices?.length?p.choices.map(c=>id+'~'+c.code):[id]).map(key=>{
      const {stock}=lookup(key,currency);return {key,stock};
    }));
  }
  return {lookup,snapshot,product:key=>typeof key==='string'&&products.has(key)};
}
const fields={
  view:[],time:['seconds'],bag:[],seen:['key','surface'],open:['key'],choose:['key'],
  cart:['key','surface','before','delta','remaining'],begin:['lines','surface','overflow'],nav:['action'],
  wish:['product','surface','active'],quality:['start','paint','shift','delay','fault']
};
export function parseEvents(body,index,now=Date.now()){
  if(!exact(body,['v','day','sid','channel','events'])||body.v!==1||!uuid(body.sid)||!channels.has(body.channel)||
     ![storeDay(now),storeDay(now-120000)].includes(body.day)||!Array.isArray(body.events)||!int(body.events.length,1,8))return null;
  const result=[];
  for(const e of body.events){
    if(!e||typeof e.kind!=='string'||!Object.hasOwn(fields,e.kind))return null;
    const extra=fields[e.kind].slice();
    if(e.kind==='time'&&Object.hasOwn(e,'active'))extra.push('active');
    if(['seen','cart','begin'].includes(e.kind)&&Object.hasOwn(e,'offer'))extra.push('offer');
    if(!exact(e,['kind','doc','n','page','lang','currency',...extra])||!uuid(e.doc)||!int(e.n,1,400)||
       !pages.has(e.page)||!['en','es'].includes(e.lang)||!markets.has(e.currency))return null;
    if(e.page!=='shop'&&!['view','time','nav','quality'].includes(e.kind))return null;
    const sku=extra.includes('key')?index.lookup(e.key,e.currency):null;
    if(extra.includes('key')&&!sku)return null;
    let detail=null;
    if(extra.includes('offer')&&!['regular','season','member','combined'].includes(e.offer))return null;
    if(e.kind==='seen'&&!['card','detail','swatch'].includes(e.surface))return null;
    if(e.kind==='time'){
      if(!int(e.seconds,0,86400))return null;
      if(extra.includes('active')){
        if(!int(e.active,0,e.seconds))return null;
        detail=String(e.active);
      }
    }
    if(e.kind==='wish'){
      if(!index.product(e.product)||typeof e.active!=='boolean'||!['card','detail'].includes(e.surface))return null;
      detail=e.active?'save':'unsave';
    }
    if(e.kind==='quality'){
      if(![e.start,e.paint,e.shift,e.delay].every(v=>v===null||int(v,0,2))||!int(e.fault,0,7))return null;
      detail=JSON.stringify([e.start,e.paint,e.shift,e.delay,e.fault]);
    }
    if(e.kind==='cart'){
      if(!int(e.before,0,9)||!int(e.delta,-9,9)||!e.delta||!int(e.before+e.delta,0,9)||
         typeof e.remaining!=='boolean'||(e.before+e.delta>0&&!e.remaining)||
         !['card','detail','bag','side'].includes(e.surface))return null;
      if(sku.parts)detail=JSON.stringify(sku.parts);
    }
    if(e.kind==='nav'){
      if(!['all','figures','gear','packs','anime','saved','locale'].includes(e.action)||(e.page!=='shop'&&e.action!=='locale'))return null;
      detail=e.action;
    }
    if(e.kind==='begin'){
      if(!['side','bag'].includes(e.surface)||!Array.isArray(e.lines)||e.lines.length>20||e.overflow!==(e.lines.length===0))return null;
      const unique=new Set(),counts=new Map();
      for(const line of e.lines){
        if(!Array.isArray(line)||line.length!==2||!int(line[1],1,9)||unique.has(line[0]))return null;
        const item=index.lookup(line[0],e.currency);
        if(!item)return null;
        unique.add(line[0]);counts.set(item.key,(counts.get(item.key)||0)+line[1]);
      }
      detail=e.overflow?null:JSON.stringify([...counts]);
    }
    result.push({doc:e.doc,seq:e.kind==='time'?0:e.n,kind:e.kind,page:e.page,lang:e.lang,currency:e.currency,
      item:sku?.key??e.product??null,offer:e.offer??null,stock:sku?.stock??null,surface:e.surface??null,prior:e.before??null,delta:e.delta??null,
      remaining:e.remaining==null?null:Number(e.remaining),detail,seconds:e.seconds??null});
  }
  return result;
}
// D1 executes each batch in a single transaction. A fresh ticket authorizes
// only this batch and is not a visitor ID. Retries also consume budget.
// Saturated quotas drop telemetry only. Never read a count from the client.
const admitted='EXISTS(SELECT 1 FROM shop_budget WHERE utcday=? AND lane=? AND ticket=?)';
function reserve(db,now,lane,packet=null){
  const utcday=Math.floor(now/86400000),ticket=crypto.randomUUID();
  const fence=packet?' AND (SELECT COUNT(*) FROM shop_sample WHERE day=? AND sid=?)<=?':'';
  const values=packet?[packet.day,packet.sid,400-packet.events.length]:[];
  const first=db.prepare('INSERT INTO shop_budget(utcday,lane,admitted,ticket) SELECT ?,?,1,? '+
    'WHERE NOT EXISTS(SELECT 1 FROM shop_budget WHERE utcday=? AND lane=? AND admitted>=?)'+fence+
    ' ON CONFLICT(utcday,lane) DO UPDATE SET admitted=admitted+1,ticket=excluded.ticket')
    .bind(utcday,lane,ticket,utcday,lane,lane==='events'?600:300,...values);
  return {first,check:[utcday,lane,ticket]};
}
const insert='INSERT INTO shop_sample(day,sid,doc,seq,minute,kind,page,lang,currency,country,device,channel,item,stock,surface,prior,delta,remaining,detail,seconds,offer) '+
  'SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE '+admitted+
  ' ON CONFLICT(day,sid,doc,seq) DO UPDATE SET seconds=excluded.seconds,detail=excluded.detail '+
  "WHERE shop_sample.kind='time' AND excluded.kind='time' AND shop_sample.seconds<excluded.seconds";
export function cleanup(db,now=Date.now()){
  return db.prepare('DELETE FROM shop_sample WHERE minute<=?').bind(Math.floor(now/60000)-48*60);
}
export function retention(db,now){
  const firstDay=priorStoreDay(now,90);
  return [
    cleanup(db,now),
    db.prepare('DELETE FROM shop_hops WHERE day<?').bind(firstDay),
    db.prepare('DELETE FROM shop_daily WHERE day<?').bind(firstDay),
    db.prepare('DELETE FROM shop_budget WHERE utcday<?').bind(Math.floor(now/86400000)-1)
  ];
}

export async function receivePreviewMetrics(req,env,setup,now=Date.now()){
  if(!previewMetricsEnabled(env)||!allowed(req))return reply(404);
  const h=req.headers;
  if(req.method!=='POST'||new URL(req.url).search||h.get('Origin')!==host||h.get('X-M13-Consent')!=='yes'||
     h.has('Cookie')||h.has('Referer')||h.has('Authorization'))return reply(403);
  const tally=h.has("X-M13-Counts");
  if(tally&&(!tallyEnabled(env)||h.get("X-M13-Counts")!=="shop-totals-v1"))return reply(404);
  if(h.get('Content-Type')?.toLowerCase()!=='application/json'||h.has('Content-Encoding'))return reply(415);
  const cap=tally?256:7680;
  if(!/^\d{1,4}$/.test(h.get('Content-Length')||'')||Number(h.get('Content-Length'))>cap)return reply(413);
  let body;
  try{
    const bytes=await req.arrayBuffer();
    if(bytes.byteLength!==Number(h.get('Content-Length'))||bytes.byteLength>cap)return reply(413);
    body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  }catch{return reply(400)}
  try{
    if(tally)return await accumulateTally(env.SHOP_METRICS_DB,body,now);
    const rows=parseEvents(body,inventory(setup()),now);
    if(!rows)return reply(400);
    const db=env.SHOP_METRICS_DB;
    const cc=req.cf?.country;
    const country=['US','MX','ES','CL','PE'].includes(cc)?cc:cc&&cc!=='XX'?'other':'unknown';
    const device=/mobile|android|iphone|ipad/i.test(h.get('User-Agent'))?'mobile':'other';
    const minute=Math.floor(now/60000);
    const {first,check}=reserve(db,now,'events',body);
    const statements=rows.map(r=>db.prepare(insert).bind(body.day,body.sid,r.doc,r.seq,minute,r.kind,r.page,r.lang,
      r.currency,country,device,body.channel,r.item,r.stock,r.surface,r.prior,r.delta,r.remaining,r.detail,r.seconds,r.offer,...check));
    const batch=[first,...statements,...retention(db,now)];
    const result=await db.batch(batch);
    if(!Array.isArray(result)||result.length!==batch.length||!result.every(x=>x?.success===true))return reply(503);
    return reply(result[0]?.meta?.changes===0?429:204);
  }catch{return reply(503)}
}

// No correlation identifiers or destination URLs in either the counter or
// the opt-in bit. Outcome is a redirect issued here, never proof of payment.
// Synchronous/rejected analytics work cannot affect the checkout response.
export async function previewHandoff(req,url,env,ctx,route){
  const tagged=url.searchParams.getAll('m13_stats');
  if(tagged.length!==1||tagged[0]!=='1')return route();
  url.searchParams.delete('m13_stats');
  const currency=url.searchParams.get('currency');
  if(!previewMetricsEnabled(env)||!allowed(req)||req.method!=='GET'||req.headers.get('Sec-Fetch-Dest')!=='document'||
     req.headers.get('Sec-Fetch-User')!=='?1'||!markets.has(currency)||url.searchParams.has('qa')||
     req.headers.has('Purpose')||req.headers.has('Sec-Purpose'))return route();
  const diagnostic={partial:false};
  let outcome='error';
  try{
    const r=await route(diagnostic);
    outcome=r.status===303?(diagnostic.partial?'partial':'complete'):r.status>=500?'error':'rejected';
    return r;
  }finally{
    try{
      const db=env.SHOP_METRICS_DB;
      const now=Date.now(),{first,check}=reserve(db,now,'hops');
      const stmt=db.prepare('INSERT INTO shop_hops(day,currency,outcome,requests) SELECT ?,?,?,1 WHERE '+admitted+
        ' ON CONFLICT(day,currency,outcome) DO UPDATE SET requests=requests+1').bind(storeDay(now),currency,outcome,...check);
      ctx.waitUntil(Promise.resolve(db.batch([first,stmt,...retention(db,now)])).catch(()=>{}));
    }catch{}
  }
}
