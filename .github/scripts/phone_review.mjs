// Shared preview gateway. No account, checkout, analytics or proxy routes.
const baseHeaders={'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Cloudflare-CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive','X-Frame-Options':'DENY','Permissions-Policy':'camera=(),microphone=(),geolocation=(),payment=()'};
const boot=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MISIÓN13</title><style>body{background:#060608;color:#ededf0;min-height:92svh;display:grid;place-content:center;text-align:center;font:500 16px system-ui}b{font-size:24px;letter-spacing:.03em}i{color:#ef233c;font-style:normal}p{margin:12px;color:#c7c7cc}</style></head><body><main><b>MISIÓN<i>13</i></b><p id="note">•••</p></main><script>(async()=>{const k=location.hash.slice(1),note=document.getElementById("note");if(!/^[a-zA-Z0-9_-]{43}$/.test(k)){note.textContent="Acceso privado · Private link required";return}try{history.replaceState(null,"","/");const x=await fetch("/__open",{method:"POST",body:k,credentials:"same-origin",cache:"no-store",redirect:"error"});if(!x.ok)throw Error();location.replace("/ASDASD?lang=es&currency=MXN&qa=1")}catch{note.textContent="Vuelve a abrir el enlace privado. · Reopen the private link."}})()</script></body></html>`;
async function hash(k){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
async function gate(req,expected,lookup,csp){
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
 if(p==='/')return new Response(req.method==='HEAD'?null:boot,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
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
export default {
 async fetch(req,env){
  try{
   if(new URL(req.url).hostname!==env.PREVIEW_HOST)throw Error();
   return await gate(req,env.ACCESS_DIGEST,(p,q,k)=>openAsset(env,p,q,k),csp);
  }catch{
   return new Response(null,{status:404,headers:{...baseHeaders,'Content-Security-Policy':csp}});
  }
 }
};
