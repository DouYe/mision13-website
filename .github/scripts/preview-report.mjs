// Private operator-side rollup. Never mount the query or exports as a route.
// One site per database, one business day at a time. Never stitch visitors.
import {priorStoreDay,retention,pruneTally} from '../../_preview_src/preview-measure.mjs';
const rate=(a,b)=>b?Math.round(a/b*10000)/10000:null;
const average=values=>values.length?Math.round(100*values.reduce((a,b)=>a+b,0)/values.length)/100:null;
function midpoint(values){
  if(!values.length)return null;
  const sorted=[...values].sort((a,b)=>a-b),half=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[half]:(sorted[half-1]+sorted[half])/2;
}
const tally=(o,k,n=1)=>{o[k]=(o[k]||0)+n};
const increment=(m,k,init)=>{if(!m.has(k))m.set(k,init());return m.get(k)};
const sets=names=>Object.fromEntries(names.split(' ').map(k=>[k,new Set()]));
const available=r=>r.stock==='low'||r.stock==='available';
const newStats=()=>({...sets('docs reached inStock eligibleMarkets low closed opened choosing afterChoice adding removed afterOpen afterSeen afterAdd afterRemove started afterBegin addedMarkets'),
  impressions:0,opens:0,choices:0,added:0,subtracted:0,plus:0,less:0,cleared:0,blocked:0,out:0,blockedOpens:0,
  surfaces:{card:0,detail:0,swatch:0}});
function packSize(key){
  const [id,code]=key.split('~');
  if(id==='new-multicolor')return ({2:2,3:3,6:6,9:9,mix:3,mono:3,surprise:3})[code]||0;
  if(id==='new-figure-kit'&&/^custom-(2|3|6)$/.test(code))return Number(code.at(-1));
  return ({'new-pack-duo-base-13':2,'new-pack-trio-rgb':3,'new-pack-squad-6':6,
    'new-pack-boss-duel':2,'new-pack-boss-vault':6})[id]||0;
}
function packStats(skus){
  const sizes={},data={added:0,removed:0,customAdded:0,customShare:null,sizes};
  for(const sku of skus){
    const n=packSize(sku.key);
    if(!n||!(sku.added||sku.removed))continue;
    const row=sizes[n]??={added:0,removed:0,net:0,addShare:null};
    row.added+=sku.added;row.removed+=sku.removed;row.net+=sku.net;
    data.added+=sku.added;data.removed+=sku.removed;
    if(sku.key.startsWith('new-figure-kit~custom-'))data.customAdded+=sku.added;
  }
  for(const row of Object.values(sizes))row.addShare=rate(row.added,data.added);
  data.customShare=rate(data.customAdded,data.added);
  return data;
}
function itemEvent(g,r,sid,isProduct){
  if(r.kind==='seen'){
    if(isProduct&&r.surface!=='card')return;
    if(!isProduct||!g.docs.has(sid+'|'+r.doc)){
      g.impressions++;g.surfaces[r.surface]++;
      if(r.stock==='blocked')g.blocked++;
      if(r.stock==='out')g.out++;
    }
    g.docs.add(sid+'|'+r.doc);g.reached.add(sid);
    if(available(r)){g.inStock.add(sid);g.eligibleMarkets.add(sid+'|'+r.currency)}
    else g.closed.add(sid);
    if(r.stock==='low')g.low.add(sid);
  }
  if(r.kind==='open'){
    g.opens++;g.opened.add(sid);
    if(r.stock==='blocked')g.blockedOpens++;
    if(g.reached.has(sid))g.afterSeen.add(sid);
  }
  if(r.kind==='choose'){g.choices++;g.choosing.add(sid)}
  if(r.kind==='cart'&&r.delta>0){
    g.added+=r.delta;g.adding.add(sid);
    if(r.prior>0)g.plus++;
    g.addedMarkets.add(sid+'|'+r.currency);
    if(g.opened.has(sid))g.afterOpen.add(sid);
    if(g.choosing.has(sid))g.afterChoice.add(sid);
    // Do not attribute an add after a currency change to exposure in another market.
    if(available(r)&&g.eligibleMarkets.has(sid+'|'+r.currency))g.afterAdd.add(sid);
  }
  if(r.kind==='cart'&&r.delta<0){
    g.subtracted-=r.delta;g.removed.add(sid);
    if(r.prior+r.delta===0)g.cleared++;else g.less++;
    if(g.adding.has(sid))g.afterRemove.add(sid);
  }
  if(r.kind==='begin'){
    g.started.add(sid);
    if(g.addedMarkets.has(sid+'|'+r.currency))g.afterBegin.add(sid);
  }
}
function summarize(stats){
  return [...stats].sort(([a],[b])=>a.localeCompare(b)).map(([key,g])=>({
    key,impressions:g.impressions,reach:g.reached.size,availableReach:g.inStock.size,lowLimitReach:g.low.size,unavailableReach:g.closed.size,
    surfaces:g.surfaces,blockedImpressions:g.blocked,blockedOpens:g.blockedOpens,outImpressions:g.out,
    outRate:rate(g.out,g.impressions-g.blocked),opens:g.opens,openedSessions:g.opened.size,exposedThenOpen:g.afterSeen.size,
    openRate:rate(g.afterSeen.size,g.reached.size),choices:g.choices,
    choiceSessions:g.choosing.size,selectedThenAdded:g.afterChoice.size,choiceToAddRate:rate(g.afterChoice.size,g.choosing.size),
    addSessions:g.adding.size,added:g.added,removeSessions:g.removed.size,removed:g.subtracted,net:g.added-g.subtracted,
    exposedThenAdded:g.afterAdd.size,addsWithoutPriorExposure:g.adding.size-g.afterAdd.size,
    addRate:rate(g.afterAdd.size,g.inStock.size),
    openToAddRate:rate(g.afterOpen.size,g.opened.size),addedThenRemoved:g.afterRemove.size,removeRate:rate(g.afterRemove.size,g.adding.size),
    addedThenCheckout:g.afterBegin.size,addToCheckoutRate:rate(g.afterBegin.size,g.adding.size),
    existingIncreases:g.plus,partialRemovals:g.less,lineClears:g.cleared,checkoutSessions:g.started.size,
    evidence:g.inStock.size===0?'no-denominator':g.inStock.size<30?'small-sample':'descriptive'
  }));
}
function summarizePerformance(samples){
  const quality={observed:samples.size,errors:{script:0,resource:0,rejection:0,affected:0}};
  const names=['timeToFirstByte','largestPaint','layoutShift','slowestInteraction'];
  for(const name of names)quality[name]={good:0,moderate:0,poor:0,total:0,goodShare:null};
  for(const bands of samples.values()){
    for(const [i,k] of names.entries()){
      if(bands[i]===null)continue;
      const slot=quality[k];
      slot[['good','moderate','poor'][bands[i]]]++;
      slot.total++;
    }
    if(bands[4])quality.errors.affected++;
    if(bands[4]&1)quality.errors.script++;
    if(bands[4]&2)quality.errors.resource++;
    if(bands[4]&4)quality.errors.rejection++;
  }
  for(const name of names)quality[name].goodShare=rate(quality[name].good,quality[name].total);
  quality.errorShare=rate(quality.errors.affected,quality.observed);
  return quality;
}
function summarizeOffers(groups){
  const out={};
  for(const [name,g] of groups){
    if(g.available.size<5)continue;
    const share=(a,b)=>a.size>=5?rate(a.size,b.size):null;
    out[name]={availableSessions:g.available.size,cartRate:share(g.added,g.available),
      checkoutAfterCartRate:share(g.began,g.added)};
  }
  return out;
}
export function summarizeDay(day,entries,hops=[],now=Date.now()){
  const people=new Map(),durations=new Map(),docs=new Map(),exposures=new Set();
  const activeTimes=new Map(),qualitySamples=new Map(),offers=new Map(),savedByProduct=new Map();
  for(const r of entries){
    if(r.day!==day)continue;
    const doc=r.sid+'|'+r.doc;
    if(r.kind==='time'){
      if(!durations.has(doc)||r.seconds>=durations.get(doc)){
        durations.set(doc,r.seconds);
        if(r.detail!=null)activeTimes.set(doc,Number(r.detail));
      }
      continue;
    }
    increment(people,r.sid,()=>[]).push(r);
    if(r.kind==='view')docs.set(doc,r);
  }
  const totals={sessions:0,shopping:0,shopViews:0,withShelf:0,adding:0,bag:0,checkoutAttempts:0,checkoutSessions:0,
    addedThenBegan:0,finishedAdds:0,abandoned:0,emptied:0,outstandingAdds:0,unclassifiedCheckout:0,
    missingSessionStarts:0,repeatCheckout:0,positiveActions:0,quickActions:0,currencySwitches:0,interacting:0,
    contentSessions:0,contentThenShop:0,closedShopping:0,saveSessions:0,unsaveSessions:0,saves:0,unsaves:0,saveThenAdd:0};
  const products=new Map(),skus=new Map(),byCurrency=new Map(),parts={},filters={},journey={},pages={},segments={};
  const channels=new Map(),content=new Map(),comparisons=new Map();
  const ageCut=Math.floor(now/60000)-31;
  for(const [sid,events] of people){
    events.sort((a,b)=>a.seq-b.seq||a.minute-b.minute);
    const start=events.find(e=>e.kind==='view'),shop=events.find(e=>e.kind==='view'&&e.page==='shop');
    if(!start){totals.missingSessionStarts++;continue}
    totals.sessions++;
    for(const field of ['channel','country','device','lang']){
      if(!segments[field])segments[field]={};
      tally(segments[field],start[field]);
    }
    if(shop){totals.shopping++;tally(segments.currency??={},shop.currency)}
    let shelf=false,adding=false,bag=false,remaining=false,began=0,ordered=false,opened=false;
    const savedItems=new Set();
    let stored=false,unmarked=false,convertedSave=false;
    const offerExposure=new Set(),offerCarts=new Set();
    let interacting=false,returned=false;
    let end=0;
    const selected=new Set(),currencies=new Set(),contentSeen=new Set(),colors=new Map();
    const record=(key,r)=>{
      itemEvent(increment(skus,key,newStats),r,sid,false);
      itemEvent(increment(products,key.split('~')[0],newStats),r,sid,true);
      itemEvent(increment(increment(byCurrency,r.currency,()=>new Map()),key,newStats),r,sid,false);
    };
    for(const r of events){
      const doc=sid+'|'+r.doc;
      if(docs.get(doc)?.page!==r.page)continue;
      if(r.kind==='quality'){
        if(!qualitySamples.has(doc))qualitySamples.set(doc,JSON.parse(r.detail));
        continue;
      }
      end=Math.max(end,r.minute);currencies.add(r.currency);
      if(r.kind==='view'){
        tally(pages,r.page);
        if(r.page==='shop'){
          totals.shopViews++;
          if(contentSeen.size)recordShopReturn();
        }else{
          contentSeen.add(r.page);
          increment(content,r.page,()=>sets('viewers back')).viewers.add(sid);
        }
      }
      if(r.kind==='nav'&&r.detail!=='locale')selected.add(r.detail);
      if(!shop||r.page!=='shop')continue;
      if(['open','choose','cart','begin','wish'].includes(r.kind))interacting=true;
      if(r.kind==='wish'){
        const g=increment(savedByProduct,r.item,()=>({...sets('saved unsaved thenCart'),saves:0,unsaves:0}));
        if(r.detail==='save'){
          stored=true;totals.saves++;g.saves++;g.saved.add(sid);savedItems.add(r.item);
        }else{
          unmarked=true;totals.unsaves++;g.unsaves++;g.unsaved.add(sid);savedItems.delete(r.item);
        }
        continue;
      }
      if(r.kind==='open'||r.kind==='choose'){
        const [id,code]=r.item.split('~');
        if(['new-squad-base','new-clone-8','new-figure-kit','new-hoodie','new-spider-mech','new-dummy-9','new-filo-oscuro'].includes(id)&&
            code&&code!=='rig'&&!code.startsWith('custom-'))increment(colors,id,()=>new Set()).add(code);
      }
      if(r.kind==='seen'){
        const k=[sid,r.doc,r.currency,r.item,r.surface].join('|');
        if(exposures.has(k))continue;exposures.add(k);
        if(r.surface==='card')shelf=true;
      }
      if(r.offer){
        const g=increment(offers,r.offer,()=>sets('available added began')),pair=r.currency+'|'+r.offer;
        if(r.kind==='seen'&&available(r)){g.available.add(sid);offerExposure.add(pair)}
        if(r.kind==='cart'&&r.delta>0&&available(r)&&offerExposure.has(pair)){
          g.added.add(sid);offerCarts.add(pair);
        }
        if(r.kind==='begin'&&offerCarts.has(pair))g.began.add(sid);
      }
      if(r.kind==='open')opened=true;
      if(r.kind==='bag')bag=true;
      if(r.kind==='cart'){
        remaining=!!r.remaining;
        if(r.delta>0){
          adding=true;totals.positiveActions++;
          if(r.surface==='card')totals.quickActions++;
          const product=r.item.split('~')[0];
          const family=['new-figure-kit','new-multicolor'].includes(product)?'new-squad-base':product;
          if(savedItems.has(family)){convertedSave=true;savedByProduct.get(family).thenCart.add(sid)}
        }
        if(r.detail)for(const [code,n] of Object.entries(JSON.parse(r.detail))){
          const part=parts[code]??={added:0,removed:0};
          if(r.delta>0)part.added+=n*r.delta;else part.removed-=n*r.delta;
        }
      }
      if(r.item)record(r.item,r);
      if(r.kind==='begin'){
        began++;if(adding)ordered=true;
        if(!r.detail)totals.unclassifiedCheckout++;
        else for(const [key] of JSON.parse(r.detail))record(key,r);
      }
    }
    function recordShopReturn(){
      returned=true;
      for(const section of contentSeen)content.get(section).back.add(sid);
    }
    if(currencies.size>1)totals.currencySwitches++;
    if(contentSeen.size)totals.contentSessions++;
    if(returned)totals.contentThenShop++;
    for(const name of selected)tally(filters,name);
    if(!shop)continue;
    if(stored)totals.saveSessions++;
    if(unmarked)totals.unsaveSessions++;
    if(convertedSave)totals.saveThenAdd++;
    for(const [id,options] of colors){
      const comparison=increment(comparisons,id,()=>({viewed:0,multiple:0}));
      comparison.viewed++;
      if(options.size>1)comparison.multiple++;
    }
    const source=increment(channels,start.channel,()=>({shopping:0,adding:0,checkout:0}));
    source.shopping++;if(adding)source.adding++;if(began)source.checkout++;
    if(interacting)totals.interacting++;
    if(shelf)totals.withShelf++;
    if(adding)totals.adding++;
    if(bag)totals.bag++;
    if(ordered)totals.addedThenBegan++;
    totals.checkoutAttempts+=began;
    if(began)totals.checkoutSessions++;
    if(began>1)totals.repeatCheckout++;
    if(end<=ageCut){
      totals.closedShopping++;
      tally(journey,began?'checkout':adding||bag?'cart':opened?'product':'browse');
      if(adding){
        totals.finishedAdds++;
        if(!ordered){if(remaining)totals.abandoned++;else totals.emptied++}
      }
    }else if(adding)totals.outstandingAdds++;
  }
  const times=[],byPage={},active=[],activePage={};
  for(const [id,r] of docs){
    if(!durations.has(id))continue;
    const sec=durations.get(id);times.push(sec);(byPage[r.page]??=[]).push(sec);
    if(activeTimes.has(id)){
      const value=activeTimes.get(id);active.push(value);(activePage[r.page]??=[]).push(value);
    }
  }
  const duration=(secs,all)=>({observed:secs.length,views:all,coverage:rate(secs.length,all),mean:average(secs),median:midpoint(secs)});
  const redirects={total:0,complete:0,partial:0,rejected:0,error:0,markets:{}};
  for(const row of hops){
    if(row.day!==day)continue;
    redirects.total+=row.requests;
    redirects[row.outcome]+=row.requests;tally(redirects.markets[row.currency]??={},row.outcome,row.requests);
  }
  redirects.fullRate=rate(redirects.complete,redirects.total);
  redirects.partialRate=rate(redirects.partial,redirects.total);
  redirects.errorRate=rate(redirects.rejected+redirects.error,redirects.total);
  // Retain only broad, single-axis audience cells. Never join to product/order dimensions.
  const unknown=(segments.channel?.unknown||0)+(segments.channel?.other||0);
  const segmentShares={};
  for(const [axis,values] of Object.entries(segments)){
    segments[axis]=Object.fromEntries(Object.entries(values).filter(([,n])=>n>=5));
    segmentShares[axis]=Object.fromEntries(Object.entries(segments[axis]).map(([key,n])=>
      [key,rate(n,axis==='currency'?totals.shopping:totals.sessions)]));
  }
  const summary=summarize(skus),byMarket=Object.fromEntries([...byCurrency].map(([market,m])=>[market,summarize(m)]));
  return {scope:'preview',day,totals,segments,segmentShares,journey,pages,filters,
    active:duration(active,docs.size),activeByPage:Object.fromEntries(Object.entries(pages).map(([k,n])=>[k,duration(activePage[k]||[],n)])),
    quality:summarizePerformance(qualitySamples),offers:summarizeOffers(offers),
    wishlist:[...savedByProduct].sort(([a],[b])=>a.localeCompare(b)).map(([product,g])=>({
      product,saves:g.saves,unsaves:g.unsaves,saveSessions:g.saved.size,unsaveSessions:g.unsaved.size,
      saveThenAdd:g.thenCart.size,saveToAddRate:rate(g.thenCart.size,g.saved.size)
    })),
    stageShares:Object.fromEntries(Object.entries(journey).map(([name,n])=>[name,rate(n,totals.closedShopping)])),
    channelRates:Object.fromEntries([...channels].filter(([,r])=>r.shopping>=5).map(([k,r])=>[k,{
      shopping:r.shopping,cart:r.adding>=5?rate(r.adding,r.shopping):null,checkout:r.checkout>=5?rate(r.checkout,r.shopping):null
    }])),
    contentReturn:Object.fromEntries([...content].map(([k,r])=>[k,{sessions:r.viewers.size,thenShop:r.back.size,
      rate:rate(r.back.size,r.viewers.size)}])),
    compareColors:Object.fromEntries([...comparisons].map(([k,r])=>[k,{...r,rate:rate(r.multiple,r.viewed)}])),
    packs:packStats(summary),packsByMarket:Object.fromEntries(Object.entries(byMarket).map(([k,v])=>[k,packStats(v)])),
    rates:{reachedShelf:rate(totals.withShelf,totals.shopping),cart:rate(totals.adding,totals.shopping),
      repeatCheckout:rate(totals.repeatCheckout,totals.checkoutSessions),interacting:rate(totals.interacting,totals.shopping),
      save:rate(totals.saveSessions,totals.shopping),saveToCart:rate(totals.saveThenAdd,totals.saveSessions),
      unknownChannel:unknown>=5?rate(unknown,totals.sessions):null,currencySwitch:rate(totals.currencySwitches,totals.sessions),
      contentThenShop:rate(totals.contentThenShop,totals.contentSessions),
      addToCheckout:rate(totals.addedThenBegan,totals.adding),cartLeftWithoutStart:rate(totals.abandoned,totals.finishedAdds),
      quickAddShare:rate(totals.quickActions,totals.positiveActions)},
    visible:duration(times,docs.size),visibleByPage:Object.fromEntries(Object.entries(pages).map(([k,n])=>[k,duration(byPage[k]||[],n)])),
    products:summarize(products),skus:summary,byMarket,
    customComponents:parts,redirects};
}
export function coverage(catalog,report,currency,expectedKeys=[]){
  const rows=new Map((report.byMarket[currency]||[]).map(r=>[r.key,r]));
  const keys=new Set(catalog.map(r=>r.key));
  if(keys.size!==catalog.length)throw new Error('Duplicate option in catalog snapshot');
  const missing=[...new Set(expectedKeys)].filter(key=>!keys.has(key));
  const eligible=catalog.filter(r=>available(r));
  return {currency,options:catalog.length,available:eligible.length,availability:rate(eligible.length,catalog.length),missing,
    lowLimit:catalog.filter(r=>r.stock==='low').map(r=>r.key),
    blocked:catalog.filter(r=>r.stock==='blocked').map(r=>r.key),out:catalog.filter(r=>r.stock==='out').map(r=>r.key),
    availableWithoutRecordedExposure:eligible.filter(r=>!rows.get(r.key)?.availableReach).map(r=>r.key)};
}

function calendar(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
  const date=Date.parse(day+'T00:00:00Z');
  return Number.isFinite(date)&&new Date(date).toISOString().slice(0,10)===day;
}
const expected=Object.keys(summarizeDay('2001-01-01',[],[],0)).sort().join(',');
function checked(day,result){
  // A truncated, wrong-day or wrong-site summary must never authorize deletion.
  if(result?.scope!=='preview'||result.day!==day||Object.keys(result).sort().join(',')!==expected||
     !Number.isSafeInteger(result.totals?.sessions)||result.totals.sessions<0||
     !Number.isSafeInteger(result.redirects?.total)||result.redirects.total<0||
     !Array.isArray(result.skus)||!Array.isArray(result.products))throw new Error('Invalid preview summary');
  function allowed(v,k,depth){
    if(depth>8)return false;
    if(v===null||Number.isFinite(v))return true;
    if(typeof v==='string'){
      if(k==='scope')return v==='preview';
      if(k==='day')return v===day;
      if(k==='evidence')return /^(?:no-denominator|small-sample|descriptive)$/.test(v);
      return (k==='key'||k==='product')&&/^new-[a-z0-9-]{1,56}(?:~[a-z0-9-]{1,40})?$/.test(v);
    }
    return typeof v==='object'&&Object.entries(v).every(([name,entry])=>
      /^[a-zA-Z0-9-]{1,60}$/.test(name)&&
      !/^(doc|sid|seq|ticket|minute|url|ip|token|cookie|account|order|address|phone)$/i.test(name)&&
      allowed(entry,name,depth+1));
  }
  const text=JSON.stringify(result);
  if(!allowed(result,'',0)||/[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}/i.test(text))
    throw new Error('Unexpected field in preview summary');
  if(new TextEncoder().encode(text).length>1900000)throw new Error('Split the preview rollup before saving');
  return result;
}
export async function savedReport(db,day){
  if(!calendar(day))throw new Error('Specify a calendar date');
  const frozen=await db.prepare('SELECT summary FROM shop_daily WHERE day=?').bind(day).first();
  if(frozen==null)return null;
  return checked(day,JSON.parse(frozen.summary));
}
export async function report(db,day,now=Date.now()){
  return (await savedReport(db,day))??openReport(db,day,now);
}
async function openReport(db,day,now){
  const rows=await db.prepare('SELECT * FROM shop_sample WHERE day=? ORDER BY sid,doc,seq LIMIT 20001').bind(day).all();
  if(rows?.success!==true||!Array.isArray(rows.results))throw new Error('Measurement read failed');
  if(rows.results.length>=20001)throw new Error('Partition by whole sessions before reporting this day');
  const hops=await db.prepare('SELECT * FROM shop_hops WHERE day=?').bind(day).all();
  if(hops?.success!==true||!Array.isArray(hops.results))throw new Error('Handoff read failed');
  return checked(day,summarizeDay(day,rows.results,hops.results,now));
}
const pacificHour=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'2-digit',hourCycle:'h23'});
async function commit(db,ops){
  const outcome=await db.batch(ops);
  if(!Array.isArray(outcome)||outcome.length!==ops.length||!outcome.every(r=>r?.success===true))
    throw new Error('Incomplete D1 maintenance receipt');
  return outcome;
}
// Manual operator path. No HTTP handler, telemetry or scheduler.
export async function prunePreview(db,now=Date.now()){
  const outcome=await commit(db,[...retention(db,now),...pruneTally(db,now)]);
  return Object.fromEntries(['samples','hops','summaries','budgets'].map((k,i)=>[k,outcome[i].meta?.changes??null]));
}
export async function closePreviewDay(db,day,now=Date.now(),verify=()=>{}){
  // Stop admitting previous-day packets at 00:02. Allow the idle session window to expire.
  const hour=Number(pacificHour.format(now));
  if(!calendar(day)||day!==priorStoreDay(now,1)||!(hour>=1&&hour<12))
    throw new Error('Close the previous Pacific day between 01:00 and noon');
  const previous=await savedReport(db,day);
  if(previous){
    await verify(previous);
    await prunePreview(db,now);
    return previous;
  }
  const result=await openReport(db,day,now);
  const encoded=JSON.stringify(result);
  await verify(result);
  // D1 batches are atomic. Never delete source rows if a competing close stored a different result.
  const match=' AND EXISTS (SELECT 1 FROM shop_daily WHERE day=? AND summary=?)';
  await commit(db,[
    db.prepare('INSERT INTO shop_daily(day,summary) VALUES(?,?) ON CONFLICT(day) DO NOTHING').bind(day,encoded),
    db.prepare('DELETE FROM shop_sample WHERE day=?'+match).bind(day,day,encoded),
    db.prepare('DELETE FROM shop_hops WHERE day=?'+match).bind(day,day,encoded),
    ...retention(db,now),...pruneTally(db,now)
  ]);
  const saved=await savedReport(db,day);
  if(!saved||JSON.stringify(saved)!==encoded)throw new Error('Recheck the stored preview day before exporting');
  return saved;
}
