// No account or shop proxy. The two allowed hosts can use guest checkout.
// Only the first private shop has a separate owner-test counter.
const baseHeaders={'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Cloudflare-CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive','X-Frame-Options':'DENY','Permissions-Policy':'camera=(),microphone=(),geolocation=(),payment=()'};
const boot=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MISIÓN13</title><style>body{background:#060608;color:#ededf0;min-height:92svh;display:grid;place-content:center;text-align:center;font:500 16px system-ui}b{font-size:24px;letter-spacing:.03em}i{color:#ef233c;font-style:normal}p{margin:12px;color:#c7c7cc}</style></head><body><main><b>MISIÓN<i>13</i></b><p id="note">•••</p></main><script>(async()=>{const k=location.hash.slice(1),note=document.getElementById("note");if(!/^[a-zA-Z0-9_-]{43}$/.test(k)){note.textContent="Acceso privado · Private link required";return}try{history.replaceState(null,"","/");const x=await fetch("/__open",{method:"POST",body:k,credentials:"same-origin",cache:"no-store",redirect:"error"});if(!x.ok)throw Error();location.replace("/ASDASD?lang=es&currency=MXN&qa=1")}catch{note.textContent="Vuelve a abrir el enlace privado. · Reopen the private link."}})()</script></body></html>`;
async function hash(k){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
async function gate(req,expected,lookup,csp,entry=boot){
 const u=new URL(req.url),p=u.pathname;
 const headers={...baseHeaders,'Content-Security-Policy':csp};
 const reject=()=>new Response(null,{headers,status:404});
 if(u.protocol!=='https:'||u.href.length>1500||p.includes('%')||p.includes('//'))return reject();
 const valid=async k=>typeof k==='string'&&/^[A-Za-z0-9_-]{43}$/.test(k)&&await hash(k)===expected;
 if(req.method==='POST'&&p==='/__open'&&!u.search&&req.headers.get('origin')===u.origin&&(!req.headers.has("content-length")||req.headers.get("content-length")==="43")){
  const reader=req.body?.getReader(); if(!reader)return reject();
  let k="";for(;;){const {done,value}=await reader.read();if(done)break;if(k.length+value.length>43){await reader.cancel();return reject()} k+=new TextDecoder().decode(value)}
  if(!await valid(k))return reject();
  return new Response(null,{status:204,headers:{...headers,'Set-Cookie':'__Host-p2='+k+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400'}});
 }
 if(!['GET','HEAD'].includes(req.method))return reject();
 if(p==='/')return new Response(req.method==='HEAD'?null:entry,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 if(req.headers.get('sec-fetch-site')==='cross-site'&&req.headers.get('sec-fetch-dest')!=='document')return reject();
 const k=req.headers.get('cookie')?.split(/;\s*/).find(pair=>pair.startsWith('__Host-p2='))?.slice(10);
 if(!await valid(k))return reject();
 if(!['/ASDASD','/ASDASD/'].includes(p)&&!/^\/(?:assets|controls|public|references)\/[a-zA-Z0-9_./-]+\.(?:jpeg|jpg|png|webp|avif|gif|woff2|svg|mp4)$/.test(p))return reject();
 const f=await lookup(p,u.searchParams,k);
 if(!f)return reject();
 return new Response(req.method==='HEAD'?null:f.bytes,{status:200,headers:{...headers,'Content-Type':f.type}});
}
const csp="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self' data:; media-src 'self' data: blob:; connect-src 'self' data: blob:; form-action 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; worker-src 'self' blob:; frame-ancestors 'none'";
const utf8=new TextEncoder();
function nameFor(p,q){
 if(p!=='/ASDASD'&&p!=='/ASDASD/')return p;
 const lang=q.get('lang'),currency=q.get('currency');
 return '/home/'+(['es','en','pt','pt-BR'].includes(lang)?lang:'es')+'-'+(currency==='USD'?'USD':'MXN');
}
async function openAsset(env,p,q,k){
 const name=nameFor(p,q);
 const id=await hash('path\0'+k+'\0'+name);
 const asset=await env.ASSETS.fetch(new Request('https://bundle.invalid/'+id+'.bin'));
 if(asset.status!==200)return;
 const bytes=new Uint8Array(await asset.arrayBuffer());
 if(bytes.byteLength<30)return;
 const raw=await crypto.subtle.digest('SHA-256',utf8.encode('content\0'+k));
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 const clear=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:utf8.encode(name)},key,bytes.subarray(12)));
 const end=clear.indexOf(10);
 if(end<1||end>48)return;
 const type=new TextDecoder().decode(clear.subarray(0,end));
 const body=clear.subarray(end+1);
 if(type==='text/html; charset=utf-8'&&name.startsWith('/home/')){
  const decoded=new Response(body).body.pipeThrough(new DecompressionStream('gzip'));
  const market=q.get('currency');
  // The static shop stores the initial market in two places. Preserve
  // the URL selection on reload, using only values from the fixed list.
  if(['EUR','CLP','PEN'].includes(market)){
   const html=await new Response(decoded).text();
   if(!html.includes('data-market="MXN"')||!html.includes('"currency":"MXN","lang"'))return;
   return {type,bytes:html.replace('data-market="MXN"','data-market="'+market+'"')
         .replace('"currency":"MXN","lang"','"currency":"'+market+'","lang"')};
  }
  return {type,bytes:decoded};
 }
 if(!/^(image\/(png|jpeg|webp|avif|gif|svg\+xml)|font\/woff2|video\/mp4)$/.test(type))return;
 return {type,bytes:body};
}
const firstHost='m13-review-68315ed60e12.mision13.workers.dev';
const privateCsp=csp.replace("connect-src 'self' data: blob:", "connect-src 'self' data: blob: https://preview.mision13.com/ASDASD/try/photo-plan https://nmx7ht-xp.myshopify.com/api/2026-10/graphql.json");
// An opt-in test link carries a second, separate, short-lived tab credential.
// Strip both parts locally first. The original photo link alone never opts in.
const testerBoot=boot.replace('const k=location.hash.slice(1),note=','const [k,review]=location.hash.slice(1).split("."),note=')
 .replace('location.replace("/ASDASD?', 'try{sessionStorage.removeItem("m13.search.review");if(/^[a-zA-Z0-9_-]{43}$/.test(review||""))sessionStorage.setItem("m13.search.review",JSON.stringify([review,Date.now()+86400000]))}catch{}location.replace("/ASDASD?');
const answer=(status,body=null)=>new Response(body,{status,headers:{...baseHeaders,'Content-Type':'application/json','Content-Security-Policy':"default-src 'none'"}});
// Valid (outcome, topic, result count) combinations generated from the reviewed
// dictionary. No product text, queries, user IDs, raw events or account data.
const shapes=new Set("75.e9.ea.zl.zn.1kx.553.5c2.5xf.z5u.1f5t.1fcx.1fcy.1fr5.1fy9.1fya.1gch.1gci.1gjm.1gqp.1gxt.1h4x.1hc1.1hj5.1hq9.1hxd.1i4h.1ibl.1iip.1ipt.1iwx.1j41.1jb5.1k3o.1kaq.1koy.1kw2.1l36.1l37.25fl.2dxe.2ebl.2f41.2y2p.2zup.4em8.4etc.4f0g.4f7k.4feo.4fls.4fsw.4g00.4g74.4ge8.4glc.4gsg.4gzk.4h6o.4hds.4hkw.4hs0.4hz4.4i68.4idc.4ikg.4irk.4iyo.4j5s.4jcw.4jk0.4jr4.4jy8.4k5c.4kcg.4kjk.4kqo.4kxs.4l4w.4lc0.4lj4.4lq8.4lxc.4m4g.4mbk.4mio.4mps.4mww.4n40.4nb4.4ni8.4npc.4nwg.4o3k.4oao.4ohs.4oow.4ow0.4p34.4pa8.4phc.4pog.4pvk.4q2o.4q9s.4qgw.4qo0.4qv4.4r28.4r9c.4rgg.4rnk.4ruo.4s1s.4s8w.4sg0.4sn4.4su8.4t1c.4t8g.4tfk.4tmo.4tts.4u0w.4u80.4uf4.4um8.4utc.4v0g.4v7k.4veo.4vls.4vsw.4w00.4w74.4we8.4wlc.4wsg.4wzk.4x6o.4xds.4xkw.4xs0.4xz4.4y68.4ydc.4yrk.4yyo.4z5s.4zcw.4zk0.4zr4.4zy8.505c.50cg.50jk.50qo.50xs.514w.51c0.51j4.51q8.51xc.524g.52bk.52io.52ps.52ww.5340.53b4.53i8.53pc.53wg.543k.6iv4.6j28.6j9c.6jgg.6jnk.6juo.6k1s.6k8w.6kg0.6kn4.6ku8.6l1c.6l8g.at4w.atj4.atxc.au4g.aubk.aups.auww.av40.avb4.avi8.avpc.avwg.aw3k.awao.awhs.awow.aww0".split('.').map(x=>parseInt(x,36)));
export function validFrame(b){
 if(!(b instanceof Uint8Array)||b.length!==4||b[1]!==0||b[0]<80||b[0]>87||b[3]>25)return false;
 if(b[2]===0)return b[0]===85&&b[3]===0||b[0]===86&&b[3]>0;
 return shapes.has(((b[0]-80)<<16)|(b[2]<<8)|b[3]);
}
const dayMs=86400000;
export class ReviewCounts{
 constructor(state){
  this.storage=state.storage;
  this.sql=state.storage.sql;
  this.sql.exec("CREATE TABLE IF NOT EXISTS counts(day INTEGER NOT NULL,category INTEGER NOT NULL,topic INTEGER NOT NULL,matched INTEGER NOT NULL,hits INTEGER NOT NULL,PRIMARY KEY(day,category,topic,matched)) WITHOUT ROWID");
  this.block=-1;this.traffic=0;
 }
 purge(day){this.sql.exec("DELETE FROM counts WHERE day<?",day-29)}
 async alarm(){
  const today=Math.floor(Date.now()/dayMs);
  this.purge(today);
  const {oldest}=this.sql.exec("SELECT min(day) AS oldest FROM counts").one();
  if(oldest!==null)await this.storage.setAlarm((oldest+30)*dayMs);
 }
 async fetch(req){
  if(req.method!=='POST')return answer(404);
  const path=new URL(req.url).pathname,now=Date.now(),day=Math.floor(now/dayMs);
  const minute=Math.floor(now/60000);
  if(minute!==this.block){this.block=minute;this.traffic=0}
  if(++this.traffic>240)return answer(429);
  const b=new Uint8Array(await req.arrayBuffer());
  if(path==='/totals'&&b.length===1&&b[0]===80){
   this.purge(day);
   const rows=[...this.sql.exec("SELECT topic,category,sum(hits) AS n,sum(CASE WHEN matched=0 THEN hits ELSE 0 END) AS misses FROM counts WHERE day BETWEEN ? AND ? GROUP BY topic,category ORDER BY n DESC, topic,category LIMIT 500",day-29,day)].map(x=>[x.topic,x.category,x.n,x.misses]);
   return answer(200,JSON.stringify({rows}));
  }
  if(path!=='/submit'||!validFrame(b))return answer(400);
  this.purge(day);
  // Arrange cleanup before accepting a write, including after inactivity.
  if(await this.storage.getAlarm()===null)await this.storage.setAlarm((day+1)*dayMs);
  const {n}=this.sql.exec("SELECT coalesce(sum(hits),0) AS n FROM counts WHERE day=?",day).one();
  if(n>=1500)return answer(429);
  this.sql.exec("INSERT INTO counts(day,category,topic,matched,hits) VALUES(?,?,?,?,1) ON CONFLICT(day,category,topic,matched) DO UPDATE SET hits=hits+1",day,b[0]-80,b[2],b[3]);
  return answer(204);
 }
}
async function tester(req,env,url){
 const size=url.pathname==='/__review/submit'?4:url.pathname==='/__review/totals'?1:0;
 const h=req.headers;
 if(!env.REVIEW_COUNTS||!env.TESTER_DIGEST||!size||req.method!=='POST'||url.search||url.protocol!=='https:'||
    h.get('origin')!==url.origin||h.has('cookie')||h.has('referer')||
    h.get('content-type')!=='application/octet-stream'||(h.has('content-length')&&h.get('content-length')!==String(size))||
    (h.has('sec-fetch-site')&&h.get('sec-fetch-site')!=='same-origin')||
    (h.has('dnt')&&h.get('dnt')!=='0')||(h.has('sec-gpc')&&h.get('sec-gpc')!=='0'))return answer(404);
 const proof=/^Bearer ([a-zA-Z0-9_-]{43})$/.exec(h.get('authorization')||'');
 if(!proof||await hash(proof[1])!==env.TESTER_DIGEST)return answer(404);
 const reader=req.body?.getReader();if(!reader)return answer(400);
 const packet=new Uint8Array(size);let used=0;
 for(;;){
  const {done,value}=await reader.read();if(done)break;
  if(!value.length||used+value.length>size){await reader.cancel();return answer(400)}
  packet.set(value,used);used+=value.length;
 }
 if(used!==size||(size===1?packet[0]!==80:!validFrame(packet)))return answer(400);
 const store=env.REVIEW_COUNTS;
 // Only the four counters or one-byte report opcode reach the database.
 const dest=store.get(store.idFromName('review-one-v1'));
 return dest.fetch('https://counts.invalid/'+(size===4?'submit':'totals'),{method:'POST',body:packet});
}
export default {
 async fetch(req,env){
  try{
   const url=new URL(req.url);
   if(url.hostname!==env.PREVIEW_HOST||url.port)throw Error();
   const primary=env.PREVIEW_HOST===firstHost&&env.PHOTO_CHECKOUT==='on';
   const checkout=primary||(env.PREVIEW_HOST==='m13-review-c0f8306ba6ee.mision13.workers.dev'&&env.PHOTO_CHECKOUT==='on');
   if(primary&&url.pathname.startsWith('/__review/'))return await tester(req,env,url);
   return await gate(req,env.ACCESS_DIGEST,(p,q,k)=>openAsset(env,p,q,k),checkout?privateCsp:csp,primary&&env.TESTER_DIGEST?testerBoot:boot);
  }catch{
   return new Response(null,{status:404,headers:{...baseHeaders,'Content-Security-Policy':csp}});
  }
 }
};
