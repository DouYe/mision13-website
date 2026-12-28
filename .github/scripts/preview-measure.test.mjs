import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {disposableDB} from './preview-sqlite.mjs';
import {report,prunePreview,summarizeDay,closePreviewDay,coverage} from './preview-report.mjs';
import {inventory,parseEvents,storeDay,receivePreviewMetrics,previewMetricsEnabled,previewHandoff,previewMeasurementChoice} from '../../_preview_src/preview-measure.mjs';
import {observeStore,attachPreviewMetrics} from '../../_preview_src/preview-measure-client.mjs';

const now=Date.parse('2026-12-27T22:30:00Z'),day=storeDay(now),minute=Math.floor(now/60000);
const host='https://preview.mision13.com',base=host+'/example',url=base+'/try/measure';
const red='new-squad-base~red',blue='new-squad-base~blue',gray='new-squad-base~gray';
const pack='new-figure-kit~pick.blue.blue.white';
const catalog={catalog:[
  {id:'new-squad-base',prices:[40],limit:9,blockedMarkets:['EUR'],choices:[{code:'red',limit:9},{code:'blue',limit:2},{code:'gray',limit:0}]},
  {id:'new-multicolor',prices:[40],choices:[{code:'mix',count:3,limit:5},{code:'9',count:9,limit:9}]},
  {id:'new-cloak',prices:[40],limit:1},
  {id:'new-test',prices:[40],testOnly:true},
  {id:'new-draft',prices:[40],draftOnly:true},
  {id:'new-disabled',prices:[10],unresolved:true,limit:1},
  {id:'new-rights',prices:[4],rightsPending:true},
],baseFormats:[
  {id:'new-figure-kit',prices:[20],choices:[{code:'blue',limit:4},{code:'white',limit:1},{code:'rig',limit:9,count:1}]}
]};
const index=inventory(catalog);
const sid=randomUUID(),doc=randomUUID();
const event=(kind,n,over={})=>({kind,n,doc,lang:'es',currency:'MXN',page:'shop',...over});
const view=event('view',1);
const body=(events=[view],over={})=>({v:1,day,sid,channel:'youtube',events,...over});
const seen=(key,n=2,surface='card')=>event('seen',n,{key,surface});
const cart=(key,n,before,delta,remaining=before+delta>0)=>event('cart',n,{key,before,delta,remaining,surface:before?'bag':'detail'});
const begin=(key,n)=>event('begin',n,{lines:[[key,1]],surface:'side',overflow:false});
const envFor=db=>({M13_ANALYTICS:'preview-v1',SHOP_METRICS_DB:db});
function send(data,env,headers={},where=url,t=now,cf={}){
  const raw=typeof data==='string'?data:JSON.stringify(data);
  const req=new Request(where,{method:'POST',body:raw,headers:{'Content-Length':String(Buffer.byteLength(raw)),
    'Content-Type':'application/json','Origin':host,'Sec-Fetch-Site':'same-origin','X-M13-Consent':'yes',
    'User-Agent':'Mozilla/5.0 Mobile',...headers}});
  Object.defineProperty(req,'cf',{value:cf});
  return receivePreviewMetrics(req,env,()=>catalog,t);
}
const dbAll=(db,sql)=>db.prepare(sql).all().results;
function dbTest(name,run){test(name,async()=>{const db=disposableDB();try{await run(db,envFor(db))}finally{db.close()}})}
const parts=(events,session=sid,t=minute,channel='youtube')=>{
  const accepted=[];
  for(let i=0;i<events.length;i+=8)accepted.push(...parseEvents(body(events.slice(i,i+8)),index,now));
  return accepted.map(r=>({...r,sid:session,day,minute:t,channel,country:'MX',device:'mobile'}));
};

test('Measurement requires explicit isolated storage and canonical preview',()=>{
  const db={};
  for(const env of [null,{},envFor(undefined),{...envFor(db),DB:db},{SHOP_METRICS_DB:db}])assert.equal(previewMetricsEnabled(env),false);
  const publicView={setup:{canonical:true,publicStore:true},client:'unused'};
  assert.equal(attachPreviewMetrics(publicView),publicView);
  assert.equal(previewMetricsEnabled(envFor(db)),true);
  assert.ok(!String(attachPreviewMetrics({setup:{canonical:false},client:'test'}).client).includes('sessionStorage'));
});
test('Standalone measurement choice is opt-in, no fetch and no query consent',async()=>{
  const address=base+'/try/measurement-choice',env=envFor({});
  for(const [path,bindings] of [[address,{}],[address+'?allow=1',env],[address.replace('preview.',''),env]])
    assert.equal(previewMeasurementChoice(new Request(path),bindings).status,404);
  const response=previewMeasurementChoice(new Request(address),env),html=await response.text();
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-security-policy'),/default-src 'none'/);
  assert.doesNotMatch(html,/fetch\(|https:|<form/);
  const map=new Map(),items={msg:{},allow:{},stop:{}};
  const listeners={};
  const sandbox={window:{addEventListener:(k,fn)=>listeners[k]=fn},document:{getElementById:k=>items[k]},navigator:{},sessionStorage:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
  runInNewContext(html.match(/<script nonce="[^"]+">([^]*?)<\/script>/)[1],sandbox);
  assert.equal(map.size,0);assert.match(items.msg.textContent,/^Off/);
  const allow=()=>items.allow.onclick({isTrusted:true});
  items.allow.onclick({isTrusted:false});assert.equal(map.size,0);
  allow();assert.equal(map.get('m13-stats-opt-in-v1'),'yes');
  map.set('m13-shop-session-v1','old');allow();
  assert.equal(map.get('m13-shop-session-v1'),'old');
  items.msg.textContent='';listeners.pageshow();assert.match(items.msg.textContent,/^Allowed/);
  items.stop.onclick();assert.equal(map.size,0);assert.match(items.msg.textContent,/^Off/);
  sandbox.navigator.globalPrivacyControl=true;allow();assert.equal(map.size,0);
  sandbox.navigator.globalPrivacyControl=false;map.set('m13-internal-qa','1');allow();assert.equal(map.size,1);
  map.clear();sandbox.sessionStorage.getItem=()=>{throw new Error('storage unavailable')};
  listeners.pageshow();allow();assert.match(items.msg.textContent,/^Off/);assert.equal(map.size,0);
});
test('Validate market inventory, cap, repeated kit components, and suppressed rows',()=>{
  assert.equal(index.lookup(red,'USD').stock,'available');
  assert.equal(index.lookup(blue,'USD').stock,'low');
  assert.equal(index.lookup(gray,'USD').stock,'out');
  assert.equal(index.lookup(red,'EUR').stock,'blocked');
  assert.equal(index.lookup('new-disabled','USD').stock,'out');
  assert.equal(index.lookup(pack,'MXN').stock,'low');
  assert.equal(index.lookup('new-figure-kit~pick.white.white','MXN').stock,'out');
  for(const k of ['new-figure-kit~pick.blue','new-figure-kit~pick.rig.blue','new-draft','new-test','new-rights',
      'new-squad-base','new-squad-base~__proto__','new-cloak~','new-cloak~blue','new-figure-kit~pick.blue.xx','new-figure-kit~pick.blue.blue.blue.blue'])
    assert.equal(index.lookup(k,'USD'),null);
  assert.equal(index.snapshot('MXN').length,10);
  assert.throws(()=>index.snapshot('unknown'));
});
test('Only listed fields, identifiers, actions and cart transitions are accepted',()=>{
  for(const change of [{sid:'name@example.invalid'},{channel:'name@example.invalid'},{v:2},{channel:'__proto__'},{path:'/'},
      {day:'2026-12-26'},{events:[]},{events:Array(9).fill(view)}])
    assert.equal(parseEvents(body([view],change),index,now),null);
  for(const e of [null,[],{...view,n:401},{...view,doc:'/shop'},{...view,token:'x'},{...view,kind:'__proto__'},
      {...view,page:'account'},{...view,page:'members'},{...view,currency:'JPY'},{...view,lang:'unknown'},
      event('nav',2,{action:'typed content'}),event('time',3,{seconds:86401}),event('time',3,{seconds:-1}),
      seen('new-not-listed'),seen(red,2,'location'),{...seen(red),page:'feedback'},cart(red,2,0,-1),
      cart(red,2,9,1),cart(red,2,1,0),cart(red,2,0,1,false),{...cart(red,2,0,1),surface:'raw'},
      {...begin(red,4),lines:[[red,1],[red,2]]},{...begin(red,4),lines:[]},{...begin(red,4),lines:[['other',1]]},
      {...begin(red,4),lines:[[red,1,'note']]},{...begin(red,4),surface:'card'}])
    assert.equal(parseEvents(body([view,e]),index,now),null);
  const overflow=parseEvents(body([{...begin(red,4),lines:[],overflow:true}]),index,now);
  assert.equal(overflow[0].detail,null);
});
dbTest('Reject cross-origin, automation, opt-out, PII, invalid length and alien payloads without writing',async(db,env)=>{
  const cases=[
    [{'Sec-Fetch-Site':'cross-site'},404],[{'Sec-GPC':'1'},404],[{DNT:'1'},404],[{'X-M13-QA':'1'},404],
    [{'User-Agent':'Googlebot'},404],[{'User-Agent':''},404],[{'X-M13-Consent':'no'},403],[{Origin:'null'},403],
    [{'Content-Type':'text/plain'},415],[{'Content-Encoding':'gzip'},415],[{'Content-Length':'0'},413],[{'Content-Length':'9999'},413],
    [{Cookie:'ignored'},403],[{Authorization:'ignored'},403],[{Referer:base},403]
  ];
  for(const [headers,status] of cases)assert.equal((await send(body(),env,headers)).status,status);
  for(const cf of [{botManagement:{verifiedBot:true}},{botManagement:{score:4}}])
    assert.equal((await send(body(),env,{},url,now,cf)).status,404);
  assert.equal((await send(body(),env,{},url.replace('preview.',''))).status,404);
  assert.equal((await send(body(),env,{},url+'?qa=1')).status,403);
  assert.equal((await send(body(),{},{})).status,404);
  for(const x of ['x','[]',body([view,{...seen(red),form:'no'}]),body([view],{source:'https://example.invalid/path'})])
    assert.equal((await send(x,env)).status,400);
  assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,0);
});
dbTest('Real SQL deduplicates retries, drops joins and keeps only the largest foreground snapshot',async(db,env)=>{
  const first=body([view,seen(red),event('open',3,{key:red}),cart(red,4,0,1),event('time',5,{seconds:4})]);
  for(const packet of [first,first,body([event('time',6,{seconds:9})]),body([event('time',7,{seconds:0})])]){
    const res=await send(packet,env,{},url,now,{country:'MX'});
    assert.equal(res.status,204);assert.equal(res.headers.get('cache-control'),'no-store');
  }
  const saved=dbAll(db,'SELECT * FROM shop_sample');
  assert.equal(saved.length,5);assert.equal(saved.find(r=>r.kind==='time').seconds,9);
  assert.ok(saved.every(r=>r.country==='MX'&&r.device==='mobile'));
  const sum=await report(db,day,now);
  assert.equal(sum.skus[0].added,1);assert.equal(sum.totals.sessions,1);
  assert.deepEqual(sum.segments.channel,{});
  for(const raw of [sid,doc,'Mozilla','example.invalid',host])assert.equal(JSON.stringify(sum).includes(raw),false);
  assert.doesNotMatch(JSON.stringify(saved),/Mozilla|referrer|https:|email|ip_address|storage|account/);
});
test('Storage failures are contained, with no failed request content reflected',async()=>{
  const env=envFor({prepare:()=>{throw new Error('private information')}});
  const res=await send(body(),env);
  assert.equal(res.status,503);assert.equal(await res.text(),'');
});
test('Pacific business day, short retry grace and daylight saving time',()=>{
  assert.equal(storeDay(Date.parse('2026-07-28T06:59:59Z')),'2026-07-27');
  assert.equal(storeDay(Date.parse('2026-12-28T07:59:59Z')),'2026-12-27');
  assert.ok(parseEvents(body(),index,Date.parse('2026-12-28T08:01:00Z')));
  assert.equal(parseEvents(body(),index,Date.parse('2026-12-28T08:02:00Z')),null);
});
test('Session funnel ignores orphans, keeps partial removals, cleared and abandoned carts distinct',()=>{
  const rows=[];
  function add(events,start=minute-32){
    const d=randomUUID();
    rows.push(...parts(events.map(e=>({...e,doc:d})),randomUUID(),start));
  }
  add([view,cart(red,2,0,1),cart(red,3,1,1),cart(red,4,2,-1)]);
  add([view,cart(red,2,0,1),cart(red,3,1,-1)]);
  add([view,cart(red,2,0,1),begin(red,3),begin(red,4)]);
  add([view,cart(red,2,0,1)],minute);
  add([view,begin(red,2)]);
  add([cart(red,3,0,1)]);
  const r=summarizeDay(day,rows.reverse(),[],now);
  assert.equal(r.totals.sessions,5);assert.equal(r.totals.missingSessionStarts,1);
  assert.equal(r.totals.finishedAdds,3);assert.equal(r.totals.outstandingAdds,1);
  assert.equal(r.totals.abandoned,1);assert.equal(r.totals.emptied,1);
  assert.equal(r.totals.checkoutAttempts,3);assert.equal(r.totals.checkoutSessions,2);
  assert.equal(r.totals.repeatCheckout,1);assert.equal(r.rates.repeatCheckout,.5);
  assert.equal(r.rates.addToCheckout,.25);assert.equal(r.rates.cartLeftWithoutStart,.3333);
  const s=r.skus[0];
  assert.equal(s.added,5);assert.equal(s.removed,2);assert.equal(s.net,3);
  assert.equal(s.partialRemovals,1);assert.equal(s.existingIncreases,1);assert.equal(s.lineClears,1);
  assert.equal(s.removeRate,.5);assert.equal(s.addRate,null);
  assert.deepEqual(r.journey,{cart:2,checkout:2});
});
test('SKU visibility is ordered, deduplicated by surface and partitioned by sellability',()=>{
  const a=parts([view,seen(red),seen(red,3),event('open',4,{key:red}),seen(red,5,'detail'),seen(blue,6,'swatch'),
    event('choose',7,{key:blue}),cart(blue,8,0,1),seen(gray,9,'swatch'),{...seen(red,10,'card'),currency:'EUR'}]);
  const b=parts([view,cart(blue,2,0,1),seen(blue,3)],randomUUID());
  const r=summarizeDay(day,[...a,...b].reverse(),[],now);
  const byKey=Object.fromEntries(r.skus.map(s=>[s.key,s]));
  assert.equal(byKey[blue].addRate,.5);assert.equal(byKey[blue].choiceToAddRate,1);assert.equal(byKey[blue].lowLimitReach,2);
  assert.equal(byKey[blue].addsWithoutPriorExposure,1);
  const switched=summarizeDay(day,parts([view,seen(blue),{...cart(blue,3,0,1),currency:'USD'}]),[],now);
  assert.equal(switched.skus[0].addRate,0);assert.equal(switched.byMarket.USD[0].addRate,null);
  assert.equal(switched.skus[0].addsWithoutPriorExposure,1);assert.equal(switched.skus[0].added,1);
  assert.equal(byKey[red].impressions,3);assert.equal(byKey[red].availableReach,1);
  assert.equal(byKey[red].unavailableReach,1);assert.equal(byKey[red].blockedImpressions,1);
  assert.equal(byKey[red].openRate,1);assert.equal(byKey[gray].outRate,1);assert.equal(byKey[gray].addRate,null);
  assert.equal(r.products[0].impressions,2);assert.equal(r.products[0].addRate,.5);
  assert.equal(r.compareColors['new-squad-base'].rate,1);
  assert.equal(r.byMarket.EUR[0].availableReach,0);
  assert.equal(r.totals.currencySwitches,1);
  const c=coverage(index.snapshot('MXN'),r,'MXN',[blue,red,'new-missing']);
  assert.deepEqual(c.missing,['new-missing']);assert.ok(c.lowLimit.includes(blue));
  assert.throws(()=>coverage(index.snapshot('MXN').concat(index.snapshot('MXN')),r,'MXN'));
  assert.ok(c.availableWithoutRecordedExposure.includes('new-cloak'));
  assert.ok(c.out.includes(gray));assert.equal(c.options,10);
});
test('Custom set sales count one line. Component counts and preset size mix are separate',()=>{
  const nine='new-multicolor~9',trio='new-multicolor~mix';
  const data=parts([view,cart(pack,2,0,1),cart(pack,3,1,1),cart(pack,4,2,-1),cart(nine,5,0,1),cart(trio,6,0,1),begin(pack,7)]);
  const r=summarizeDay(day,data,[],now);
  assert.deepEqual(r.customComponents,{blue:{added:4,removed:2},white:{added:2,removed:1}});
  assert.equal(r.packs.added,4);assert.equal(r.packs.removed,1);assert.equal(r.packs.customShare,.5);
  assert.equal(r.packs.sizes[3].net,2);assert.equal(r.packs.sizes[9].addShare,.25);
  const custom=r.skus.find(s=>s.key.endsWith('~custom-3'));
  assert.equal(custom.net,1);assert.equal(custom.checkoutSessions,1);
  assert.ok(!JSON.stringify(data).includes('blue.blue'));
});
test('View time includes valid zeros, omits missing time, and reports coverage',()=>{
  const data=[0,5,10,45,null].flatMap((seconds,i)=>{
    const id=randomUUID();
    return parts([event('view',1,{doc:id}),...(seconds==null?[]:[event('time',2,{doc:id,seconds})])],randomUUID());
  });
  const r=summarizeDay(day,data,[],now);
  assert.deepEqual(r.visible,{views:5,observed:4,coverage:.8,mean:15,median:7.5});
  assert.equal(r.visibleByPage.shop.observed,4);assert.deepEqual(r.segments.channel,{youtube:5});
  assert.equal(r.channelRates.youtube.cart,null);
  const empty=summarizeDay(day,[],[],now);
  assert.equal(empty.visible.median,null);assert.equal(empty.rates.cart,null);assert.equal(empty.redirects.fullRate,null);
});
test('Content returns, filters and first channel only count distinct sessions',()=>{
  const rows=[];
  for(let i=0;i<6;i++){
    const faq=randomUUID(),shop=randomUUID();
    const entries=[event('view',1,{doc:faq,page:'faq'}),event('view',2,{doc:shop}),event('nav',3,{doc:shop,action:'packs'}),
      event('nav',4,{doc:shop,action:'packs'}),{...cart(red,5,0,1),doc:shop}, {...begin(red,6),doc:shop}];
    rows.push(...parts(entries,randomUUID()));
  }
  const r=summarizeDay(day,rows,[],now);
  assert.equal(r.filters.packs,6);assert.equal(r.contentReturn.faq.rate,1);
  assert.equal(r.contentReturn.faq.sessions,6);assert.equal(r.totals.sessions,6);
  assert.deepEqual(r.channelRates.youtube,{shopping:6,cart:1,checkout:1});
});
dbTest('Daily close is idempotent, anonymized and refuses mid-day runs',async(db,env)=>{
  await send(body([view,seen(blue),cart(blue,3,0,1)]),env);
  await assert.rejects(closePreviewDay(db,day,now));
  const later=Date.parse('2026-12-28T09:35:00Z');
  for(const table of ['shop_sample','shop_hops']){
    const broken={...db,prepare:q=>q.startsWith('SELECT * FROM '+table)?
      {bind:()=>({all:()=>({success:false,results:[]})})}:db.prepare(q)};
    await assert.rejects(closePreviewDay(broken,day,later),/read failed/);
    assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,3);
    assert.equal(dbAll(db,'SELECT * FROM shop_daily').length,0);
  }
  const once=await closePreviewDay(db,day,later),twice=await closePreviewDay(db,day,later);
  assert.deepEqual(once,twice);assert.equal(once.totals.abandoned,1);
  assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,0);
  const saved=dbAll(db,'SELECT * FROM shop_daily');
  assert.equal(saved.length,1);assert.equal(saved[0].summary.includes(sid),false);
  assert.deepEqual(await report(db,day,later),once);
});
dbTest('Ingestion purges expired raw rows with no dependence on a new business day rollover',async(db,env)=>{
  await send(body(),env);
  const later=now+48*3600000;
  await send(body([view],{day:storeDay(later),sid:randomUUID()}),env,{},url,later);
  const rows=dbAll(db,'SELECT * FROM shop_sample');
  assert.equal(rows.length,1);assert.equal(rows[0].day,storeDay(later));
});
const crossHeaders={'User-Agent':'Mozilla/5.0','Sec-Fetch-User':'?1','Sec-Fetch-Dest':'document','Sec-Fetch-Site':'same-origin'};
dbTest('Server counters never receive join keys or checkout URLs and fail independently',async(db,env)=>{
  const address=base+'/try/shopify?currency=MXN&lang=es&items=test&m13_stats=1',queue=[];
  async function run(status,partial,extra={},bindings=env,suffix=''){
    const req=new Request(address+suffix,{headers:{...crossHeaders,...extra}}),target=new URL(req.url);
    const response=new Response(null,{status});
    const result=await previewHandoff(req,target,bindings,{waitUntil:p=>queue.push(p)},d=>{
      assert.equal(target.searchParams.has('m13_stats'),false);
      if(d)d.partial=partial;
      return response;
    });
    assert.equal(result,response);
  }
  await run(303,false);await run(303,true);await run(404);await run(500);
  for(const h of [{DNT:'1'},{'Sec-Fetch-User':'?0'},{Purpose:'prefetch'},{'Sec-Fetch-Site':'cross-site'},{'X-M13-QA':'1'}])
    await run(303,false,h);
  await run(303,false,{},env,'&qa=1');await run(303,false,{},{});
  await run(303,false,{},envFor({prepare:()=>{throw Error('offline')}}));
  await Promise.all(queue);
  const r=await report(db,storeDay());
  assert.equal(r.redirects.total,4);assert.equal(r.redirects.fullRate,.25);
  assert.equal(r.redirects.partialRate,.25);assert.equal(r.redirects.errorRate,.5);
  assert.deepEqual(Object.keys(dbAll(db,'SELECT * FROM shop_hops')[0]),['day','currency','outcome','requests']);
});

// Exercise the canonical adapter with a deterministic clock and a small in-memory DOM.
function harness(opts={}){
  const map=new Map(),windowEvents={},documentEvents={},raf=[],requests=[],timers=new Map();
  let counter=0,millis=now,observer,redraw,cover=false;
  if(!opts.decline)map.set('m13-stats-opt-in-v1','yes');
  const elem={isConnected:true,contains:(e)=>e===elem,getBoundingClientRect:()=>({width:100,height:100,top:0,left:0,right:100,bottom:100})};
  const tile={id:'new-squad-base',querySelector:s=>s==='button.card'?elem:{dataset:{add:red}}};
  const dialog={open:false},panel={querySelector:s=>null,querySelectorAll:()=>[]};
  const document={referrer:'https://example.invalid/private?value=unused',hidden:false,
    addEventListener:(name,fn)=>documentEvents[name]=fn,getElementById:()=>({}),
    querySelectorAll:s=>s==='#shop-lead article, #grid article'?[tile]:[],querySelector:()=>null,
    elementFromPoint:()=>cover?{}:elem};
  const storage={setItem:(k,v)=>{if(opts.fail)throw Error('denied');map.set(k,v)},getItem:k=>map.get(k)||null,removeItem:k=>map.delete(k)};
  const win={opener:opts.opener,addEventListener:(name,fn)=>windowEvents[name]=fn};
  const FakeDate=class extends Date{
    constructor(...args){super(...(args.length?args:[millis]))}
    static now(){return millis}
  };
  const ctx={api:{byId:new Map(catalog.catalog.map(p=>[p.id,p])),dialog,panel,currency:()=> 'USD',lang:()=> 'en',lineLimit:()=>9},
    core:{isDebug:()=>!!opts.debug},location:new URL(base+'?utm_source=youtube&arbitrary=do-not-forward'+(opts.qa?'&qa=1':'')),
    navigator:{userAgent:'Mozilla/5.0',...opts.nav},window:win,document,Date:FakeDate,URL,Intl,
    sessionStorage:storage,crypto:{randomUUID},performance:{now:()=>millis-now},innerWidth:320,innerHeight:680,
    IntersectionObserver:class{constructor(fn){observer=fn}disconnect(){}observe(){}},
    MutationObserver:class{constructor(fn){redraw=fn}observe(){}},
    queueMicrotask:fn=>raf.push(fn),
    setTimeout:(fn,delay)=>{timers.set(++counter,{fn,until:millis+delay});return counter},
    clearTimeout:id=>timers.delete(id),
    fetch:async(path,settings)=>{requests.push({path,...settings});return {status:opts.retry&&requests.length===1?503:204}}};
  function drain(){while(raf.length)raf.shift()()}
  function advance(time){
    const until=millis+time;
    while(timers.size){
      const [id,task]=[...timers.entries()].sort((a,b)=>a[1].until-b[1].until)[0];
      if(task.until>until)break;
      millis=task.until;timers.delete(id);task.fn();drain();
    }
    millis=until;
  }
  runInNewContext('('+observeStore+')(api,core)',ctx);drain();
  const setCart=lines=>storage.setItem('m13-drop-bag-v3',JSON.stringify({lines}));
  const click=(dataset,action,trusted=true)=>{
    let link='/example/try/shopify?lang=en&currency=USD&items='+encodeURIComponent(red+':1');
    const el={dataset,closest:s=>s==='#sticky-cart',getAttribute:()=>link,setAttribute:(name,v)=>{link=v}};
    const e={target:{closest:()=>el},isTrusted:trusted,defaultPrevented:false};
    documentEvents.click?.(e);action?.();windowEvents.click?.(e);drain();return link;
  };
  return {requests,map,ctx,advance,click,setCart,windowEvents,documentEvents,redraw:()=>redraw?.(),
    visible:ratio=>observer?.([{target:elem,isIntersecting:ratio>0,intersectionRatio:ratio}]),
    cover:v=>cover=v,
    hide:()=>{document.hidden=true;documentEvents.visibilitychange?.()},show:()=>{document.hidden=false;documentEvents.visibilitychange?.()},
    batches:()=>requests.map(x=>JSON.parse(x.body)),events:()=>requests.flatMap(x=>JSON.parse(x.body).events)};
}
test('Client never measures before permission, in QA/debug, with blocked storage, bots, GPC or DNT',()=>{
  for(const opts of [{qa:true},{debug:true},{decline:true},{fail:true},{nav:{webdriver:true}},{nav:{globalPrivacyControl:true}},
     {nav:{doNotTrack:'1'}},{nav:{userAgent:'HeadlessChrome'}}]){
    const h=harness(opts);h.visible(1);h.advance(5000);h.hide();
    assert.equal(h.requests.length,0);assert.equal(h.map.has('m13-shop-session-v1'),false);
    if(opts.qa||opts.debug)assert.equal(h.map.get('m13-internal-qa'),'1');
  }
});
test('Only visible uncovered cards at least half shown for 800 ms, never via background time',()=>{
  const h=harness();
  h.visible(.49);h.advance(1000);h.visible(.5);h.advance(799);h.visible(0);h.hide();
  h.advance(30000);h.show();h.cover(true);h.visible(1);h.advance(900);h.cover(false);
  assert.equal(h.events().some(e=>e.kind==='seen'),false);
  h.visible(.5);h.advance(800);h.visible(1);h.advance(900);h.hide();
  assert.equal(h.events().filter(e=>e.kind==='seen').length,1);
  assert.equal(h.events().filter(e=>e.kind==='view').length,1);
  assert.equal(h.events().filter(e=>e.kind==='time').at(-1).seconds,4);
  assert.ok(h.requests.every(r=>r.path==='/example/try/measure'&&r.referrerPolicy==='no-referrer'&&r.credentials==='omit'&&r.redirect==='error'));
  assert.equal(JSON.stringify(h.requests).includes('do-not-forward'),false);
  assert.equal(JSON.stringify(h.requests).includes('example.invalid'),false);
  assert.ok(h.batches().every(r=>r.channel==='youtube'&&parseEvents(r,index,now)));
});
test('Commit deltas only, no cart restoration counts, no tagged handoff after consent withdrawal',()=>{
  const h=harness();
  h.setCart([[red,1]]);h.redraw();
  h.click({add:red},()=>h.setCart([[red,2]]));
  h.click({add:red},()=>{});h.click({add:red},()=>{},false);
  h.click({less:red},()=>h.setCart([[red,1]]));
  const a=h.click({checkout:''});assert.match(a,/&m13_stats=1$/);
  assert.deepEqual(h.events().map(e=>e.kind),['view','cart','cart','begin']);
  assert.deepEqual(h.events().filter(e=>e.kind==='cart').map(e=>e.delta),[1,-1]);
  assert.deepEqual(h.events().at(-1).lines,[[red,1]]);
  h.map.delete('m13-stats-opt-in-v1');h.documentEvents['m13:consent']();h.advance(900);
  assert.doesNotMatch(h.click({checkout:''}),/m13_stats/);
  h.hide();assert.equal(h.requests.length,1);assert.equal(h.map.has('m13-shop-session-v1'),false);
});
test('Restored pages advance the session sequence. Expiry starts a fresh tab session',()=>{
  const h=harness();h.advance(1000);h.hide();
  const key='m13-shop-session-v1',state=JSON.parse(h.map.get(key));
  h.map.set(key,JSON.stringify({...state,n:91}));
  h.ctx.document.hidden=false;h.windowEvents.pageshow({persisted:true});
  h.click({add:red},()=>h.setCart([[red,1]]));h.advance(900);
  assert.equal(h.events().at(-1).n,92);
  h.hide();h.advance(1800001);h.show();h.advance(900);
  assert.equal(h.events().filter(e=>e.kind==='view').length,2);
  assert.notEqual(h.batches().at(-1).sid,state.sid);
});
test('Retry freezes identifier and event sequences. Changing to QA cancels pending measurement',async()=>{
  const h=harness({retry:true});h.advance(900);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.requests.length,2);assert.equal(h.requests[0].body,h.requests[1].body);
  h.click({add:red},()=>h.setCart([[red,1]]));h.ctx.location.search='?qa=1';h.advance(900);
  assert.equal(h.map.get('m13-internal-qa'),'1');assert.equal(h.requests.length,2);
});

const wishEvent=(n,active=true,product='new-squad-base')=>event('wish',n,{product,active,surface:'card'});
const qualityEvent=(n,over={})=>event('quality',n,{start:0,paint:1,shift:2,delay:null,fault:0,...over});

test('Closed vocabulary for saves, offers and coarse page health excludes identity, URLs, raw timing and private routes',()=>{
  for(const e of [
    wishEvent(1,true,'new-draft'),wishEvent(1,true,red),wishEvent(1,1),
    {...wishEvent(1),account:'ignored'},{...wishEvent(1),surface:'side'},
    {...seen(red),offer:'coupon'},{...begin(red,2),offer:'fake'},
    qualityEvent(2,{paint:2026}),qualityEvent(2,{delay:'1'}),qualityEvent(2,{fault:8}),
    qualityEvent(2,{stack:'ignored'}),qualityEvent(2,{page:'account'}),
    event('time',2,{seconds:5,active:6}),event('time',3,{seconds:10,active:-1}),
    event('view',1,{page:'account'}),event('view',1,{page:'free-figures',email:'never'})
  ])assert.equal(parseEvents(body([e]),index,now),null);
  const good=parseEvents(body([event('view',1,{page:'free-figures'}),wishEvent(2),qualityEvent(3)]),index,now);
  assert.ok(good);assert.equal(good[1].stock,null);assert.equal(good[1].item,'new-squad-base');
});

test('A save is family-wide, unrepeated per session and earns credit only while still saved',()=>{
  const rows=[...parts([view,wishEvent(2),wishEvent(3,false),cart(red,4,0,1)]),
    ...parts([view,wishEvent(2),cart(blue,3,0,1),cart(blue,4,1,1)],randomUUID()),
    ...parts([view,wishEvent(2),cart('new-multicolor~mix',3,0,1)],randomUUID()),
    ...parts([view,wishEvent(2),cart(pack,3,0,1),wishEvent(4,false)],randomUUID())];
  const r=summarizeDay(day,rows.reverse(),[],now);
  assert.deepEqual(r.wishlist,[{product:'new-squad-base',saves:4,unsaves:2,saveSessions:4,unsaveSessions:2,
    saveThenAdd:3,saveToAddRate:.75}]);
  assert.equal(r.totals.saveThenAdd,3);assert.equal(r.rates.saveToCart,.75);
  assert.deepEqual(summarizeDay(day,parts([view,wishEvent(2)]),[],now).skus,[]);
});

test('Offer credit follows exposure in the same market and suppresses small cells',()=>{
  const series=(currency='MXN')=>parts([view,{...seen(red),offer:'season'},{...cart(red,3,0,1),offer:'season',currency},
    {...begin(red,4),offer:'season',currency}],randomUUID());
  const rows=Array.from({length:4},()=>series()).flat();
  assert.deepEqual(summarizeDay(day,rows,[],now).offers,{});
  rows.push(...series('USD'));
  assert.deepEqual(summarizeDay(day,rows,[],now).offers.season,{availableSessions:5,cartRate:null,checkoutAfterCartRate:null});
  rows.push(...series());
  assert.deepEqual(summarizeDay(day,rows,[],now).offers.season,{availableSessions:6,cartRate:.8333,checkoutAfterCartRate:1});
});

dbTest('New time, save and performance fields survive D1 retry and rollup, with no per-tab identifier in export',async(db,env)=>{
  const packet=body([view,event('time',2,{seconds:35,active:17}),wishEvent(3),qualityEvent(4,{fault:5}),
    {...cart(blue,5,0,1),offer:'season'},begin(blue,6),begin(blue,7)]);
  for(const data of [packet,packet,body([event('time',8,{seconds:45,active:21})])])
    assert.equal((await send(data,env)).status,204);
  const s=await report(db,day,now);
  assert.equal(s.totals.saveSessions,1);assert.equal(s.totals.saves,1);
  assert.equal(s.visible.mean,45);assert.equal(s.active.median,21);assert.equal(s.activeByPage.shop.observed,1);
  assert.equal(s.totals.checkoutSessions,1);assert.equal(s.totals.checkoutAttempts,2);assert.equal(s.totals.repeatCheckout,1);
  assert.equal(s.skus[0].addedThenCheckout,1);
  assert.equal(s.quality.observed,1);assert.equal(s.quality.largestPaint.moderate,1);
  assert.equal(s.quality.layoutShift.poor,1);assert.equal(s.quality.timeToFirstByte.goodShare,1);
  assert.equal(s.quality.slowestInteraction.goodShare,null);assert.equal(s.quality.errorShare,1);
  assert.deepEqual(s.quality.errors,{affected:1,script:1,resource:0,rejection:1});
  assert.ok(!JSON.stringify(s).includes(sid)&&!JSON.stringify(s).includes(doc));
});

dbTest('Bound accepted batches and counters atomically, expire obsolete data and leave shopping alone',async(db,env)=>{
  const epoch=Math.floor(now/86400000);
  db.prepare("INSERT INTO shop_daily VALUES('2025-01-01','{}')").run();
  db.prepare("INSERT INTO shop_hops VALUES('2025-01-01','USD','complete',1)").run();
  db.prepare("INSERT INTO shop_budget VALUES(?, 'events',599,'expired')").bind(epoch-3).run();
  db.prepare("INSERT INTO shop_budget VALUES(?, 'events',599,'before')").bind(epoch).run();
  assert.equal((await send(body([view,seen(blue)]),env)).status,204);
  assert.equal((await send(body([cart(blue,3,0,1)]),env)).status,429);
  assert.deepEqual(dbAll(db,'SELECT kind FROM shop_sample').map(x=>x.kind).sort(),['seen','view']);
  assert.equal(dbAll(db,'SELECT * FROM shop_daily').length,0);
  assert.equal(dbAll(db,'SELECT * FROM shop_hops').length,0);
  assert.equal(dbAll(db,'SELECT * FROM shop_budget').length,1);
  assert.equal(dbAll(db,'SELECT admitted FROM shop_budget')[0].admitted,600);
  db.prepare("INSERT INTO shop_budget VALUES(?, 'hops',300,'cap')").bind(Math.floor(Date.now()/86400000)).run();
  const req=new Request(base+'/try/shopify?currency=MXN&lang=es&items=test&m13_stats=1',{headers:crossHeaders});
  const target=new URL(req.url),checkout=new Response(null,{status:303}),pending=[];
  const redirect=await previewHandoff(req,target,env,{waitUntil:x=>pending.push(x)},()=>checkout);
  await Promise.all(pending);
  assert.equal(redirect,checkout);assert.equal(target.searchParams.has('m13_stats'),false);
  assert.equal(dbAll(db,'SELECT * FROM shop_hops').length,0);
  const tomorrow=now+86400000;
  assert.equal((await send(body([view],{day:storeDay(tomorrow),sid:randomUUID()}),env,{},url,tomorrow)).status,204);
});
dbTest('One consent session cannot submit more than 400 raw observations across documents',async(db,env)=>{
  for(let i=0;i<50;i++){
    const events=Array.from({length:8},(_,j)=>event('view',8*i+j+1,{doc:randomUUID()}));
    assert.equal((await send(body(events),env)).status,204);
  }
  assert.equal((await send(body([view]),env)).status,429);
  assert.equal((await send(body([view],{sid:randomUUID()}),env)).status,204);
  assert.equal(dbAll(db,'SELECT COUNT(*) n FROM shop_sample')[0].n,401);
});
test('Only trusted input starts engagement time, with a 30 second idle ceiling and no account telemetry',()=>{
  const h=harness();h.advance(4000);
  h.documentEvents.keydown({isTrusted:false});h.advance(4000);
  h.documentEvents.wheel({isTrusted:true});h.advance(40000);h.ctx.location.search='?page=account';
  h.documentEvents['m13:page']();h.advance(2000);
  h.documentEvents.keydown({isTrusted:true});h.advance(2000);h.hide();
  const e=h.events();
  assert.deepEqual(e.map(x=>x.kind),['view','time']);
  assert.equal(e.at(-1).seconds,48);assert.equal(e.at(-1).active,30);
  assert.ok(!JSON.stringify(h.requests).includes('account'));
});
test('Health and duration do not leak strings, and an opener cannot inherit consent for another window',()=>{
  const h=harness();
  h.windowEvents.unhandledrejection({reason:'private field'});h.hide();
  assert.equal(h.events().find(e=>e.kind==='quality').fault,4);
  assert.ok(!JSON.stringify(h.requests).includes('private field'));
  const cloned=harness({opener:true});cloned.visible(1);cloned.advance(5000);cloned.hide();
  assert.equal(cloned.requests.length,0);
});

const closeAt=Date.parse('2026-12-28T09:35:00Z');
dbTest('Only yesterday closes at Pacific 01:00–11:59, including both clock changes',async db=>{
  for(const [label,opens,last,noon] of [
    ['2026-03-07','2026-03-08T09:00Z','2026-03-08T18:59Z','2026-03-08T19:00Z'],
    ['2026-11-01','2026-11-02T09:00Z','2026-11-02T19:59Z','2026-11-02T20:00Z'],
    ['2026-10-31','2026-11-01T08:00Z','2026-11-01T19:59Z','2026-11-01T20:00Z']
  ]){
    await assert.rejects(closePreviewDay(db,label,Date.parse(opens)-1),/Pacific/);
    assert.equal((await closePreviewDay(db,label,Date.parse(opens))).day,label);
    assert.equal((await closePreviewDay(db,label,Date.parse(last))).day,label);
    await assert.rejects(closePreviewDay(db,label,Date.parse(noon)),/Pacific/);
    await assert.rejects(closePreviewDay(db,storeDay(Date.parse(opens)),Date.parse(opens)),/Pacific/);
  }
  for(const v of [null,'2026-02-29','2026-13-01','2026-11-31',[],[day],day+' '])
    await assert.rejects(report(db,v),/calendar/);
});
dbTest('Manual prune works with no new traffic, keeps boundary rows and respects the Pacific date',async(db,env)=>{
  const t=Date.parse('2026-06-03T07:01Z'); // Pacific June 3, 00:01. 90 calendar days ago was March 5.
  for(const date of ['2026-03-04','2026-03-05']){
    db.prepare('INSERT INTO shop_daily VALUES(?,?)').bind(date,'{}').run();
    db.prepare("INSERT INTO shop_hops VALUES(?,'USD','complete',1)").bind(date).run();
  }
  for(const n of [1,2])db.prepare("INSERT INTO shop_budget VALUES(?,'hops',20,'fixture')").bind(Math.floor(t/86400000)-n).run();
  const expired=t-48*3600000;
  for(const when of [expired,expired+60000]){
    const payload=body([view],{day:storeDay(when),sid:randomUUID()});
    assert.equal((await send(payload,env,{},url,when)).status,204);
  }
  assert.deepEqual(await prunePreview(db,t),{samples:1,hops:1,summaries:1,budgets:2});
  assert.equal(dbAll(db,'SELECT * FROM shop_sample')[0].minute,Math.floor(expired/60000)+1);
  for(const table of ['shop_hops','shop_daily'])
    assert.deepEqual(dbAll(db,'SELECT day FROM '+table).map(r=>r.day),['2026-03-05']);
  assert.deepEqual(await prunePreview(db,t),{samples:0,hops:0,summaries:0,budgets:0});
});
dbTest('Abort on malformed summary, changed scope, unknown data or failed private validation',async(db,env)=>{
  await send(body(),env);
  const summary=await report(db,day,closeAt);
  for(const invalid of [{...summary,scope:'public'},{...summary,day:'2026-12-26'},{...summary,skus:[{key:sid}]},
      {...summary,segments:{sid:1}},{...summary,totals:{sessions:-1}},{}]){
    db.prepare('INSERT OR REPLACE INTO shop_daily VALUES(?,?)').bind(day,JSON.stringify(invalid)).run();
    await assert.rejects(closePreviewDay(db,day,closeAt),/summary/);
  }
  db.prepare('DELETE FROM shop_daily').run();
  await assert.rejects(closePreviewDay(db,day,closeAt,async()=>{throw Error('Validation stopped')}),/Validation stopped/);
  assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,1);
  assert.equal(dbAll(db,'SELECT * FROM shop_daily').length,0);
});
dbTest('Reject incomplete results, preserve a competing close and leave its raw evidence untouched',async(db,env)=>{
  await send(body(),env);
  for(const result of [undefined,[],[{success:true}],Array(7).fill({success:false})]){
    const bad={...db,batch:()=>result};
    assert.equal((await send(body(),envFor(bad))).status,503);
    await assert.rejects(closePreviewDay(bad,day,closeAt),/receipt/);
    await assert.rejects(prunePreview(bad,closeAt),/receipt/);
  }
  const other=summarizeDay(day,[],[],closeAt);
  await assert.rejects(closePreviewDay({...db,batch:ops=>{
    db.prepare('INSERT INTO shop_daily VALUES(?,?)').bind(day,JSON.stringify(other)).run();
    return db.batch(ops);
  }},day,closeAt),/Recheck/);
  assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,1);
  assert.deepEqual(await report(db,day,closeAt),other);
});
dbTest('A failing close transaction rolls all removals back and a retry succeeds',async(db,env)=>{
  await send(body(),env);
  const broken={...db,batch:ops=>db.batch([...ops,db.prepare('INSERT INTO shop_hops VALUES(NULL,NULL,NULL,NULL)')])};
  await assert.rejects(closePreviewDay(broken,day,closeAt));
  assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,1);
  assert.equal(dbAll(db,'SELECT * FROM shop_daily').length,0);
  await closePreviewDay(db,day,closeAt);
  assert.equal(dbAll(db,'SELECT * FROM shop_sample').length,0);
});
