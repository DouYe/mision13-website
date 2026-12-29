// Originals stay in dedicated private storage. No read, publish, issue-gift or
// grant-access route is exposed to the browser. A private operator must first
// provision the schema, approve terms, check eligibility and configure expiry.
import {now,random,digest,isRandom,input,readBytes,onlyKeys,failure,result,limit,sourceIp,opaque} from "./shop-core.mjs";
import {buyerView,orderReady} from "./shop-orders.mjs";

export const termsVersion="clips-20261228-1", maxClip=8*1024*1024;
const day=86400,keep=28*day;
export const clipsReady=env=>orderReady(env)&&env.SHOP_CLIP_TERMS===termsVersion&&
  env.SHOP_CLIP_STORAGE_POLICY==="private-28d"&&typeof env.SHOP_CLIP_BUCKET?.put==="function"&&
  typeof env.SHOP_CLIP_BUCKET?.delete==="function"&&typeof env.SHOP_CLIP_SAFETY?.inspect==="function";

export async function installClips(db){
  // Use only a scoped opaque account reference from the verified customer flow.
  // Store an eligibility decision and expiry, never an ID document or birth date.
  await db.batch([
    "CREATE TABLE IF NOT EXISTS shop_creator_access (creator TEXT PRIMARY KEY, adult INTEGER NOT NULL, rights_version TEXT NOT NULL, expires INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS shop_clip_passes (token TEXT PRIMARY KEY, binding TEXT NOT NULL UNIQUE, consented INTEGER NOT NULL, lang TEXT NOT NULL, version TEXT NOT NULL, size INTEGER NOT NULL, expires INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS shop_clips (id TEXT PRIMARY KEY, creator TEXT NOT NULL, fingerprint TEXT NOT NULL, size INTEGER NOT NULL, state TEXT NOT NULL CHECK(state IN ('receiving','review','deleting')), lang TEXT NOT NULL, version TEXT NOT NULL, adult INTEGER NOT NULL, rights INTEGER NOT NULL, license INTEGER NOT NULL, consented INTEGER NOT NULL, received INTEGER NOT NULL, expires INTEGER NOT NULL, UNIQUE(creator,fingerprint))",
    "CREATE INDEX IF NOT EXISTS shop_clips_age ON shop_clips(expires)",
    "CREATE INDEX IF NOT EXISTS shop_clip_pass_age ON shop_clip_passes(expires)",
    "CREATE INDEX IF NOT EXISTS shop_creator_expiry ON shop_creator_access(expires)"
  ].map(sql=>db.prepare(sql)));
}
export const creatorKey=(env,subject)=>opaque(env,"creator-v1",subject);
const path=id=>"review/"+id+".mp4";
async function discard(env,id){
  if(!isRandom(id))throw Error("Invalid reference");
  const item=await env.DB.prepare("UPDATE shop_clips SET state='deleting',expires=? WHERE id=? RETURNING id").bind(now(),id).first();
  if(!item)return;
  await env.SHOP_CLIP_BUCKET.delete(path(id));
  await env.DB.prepare("DELETE FROM shop_clips WHERE id=? AND state='deleting'").bind(id).run();
}
// Can also be invoked by restricted maintenance when intake is off. The private
// bucket must enforce a lifecycle even on a crash, lost update or idle site.
export async function purgeClips(env){
  const t=now(),db=env.DB;
  const [, ,rows]=await db.batch([
    db.prepare("DELETE FROM shop_clip_passes WHERE expires<=?").bind(t),
    db.prepare("DELETE FROM shop_creator_access WHERE expires<=?").bind(t),
    db.prepare("SELECT id FROM shop_clips WHERE expires<=? ORDER BY expires LIMIT 10").bind(t)
  ]);
  for(const {id} of rows.results)await discard(env,id);
  return rows.results.length;
}
async function creator(req,env,ctx){
  const view=await buyerView(req,env,ctx);
  if(!view)return null;
  const key=await creatorKey(env,view.subject);
  const grant=await env.DB.prepare("SELECT expires FROM shop_creator_access WHERE creator=? AND rights_version=? AND adult=1 AND expires>?")
    .bind(key,termsVersion,now()).first();
  if(!grant)return null;
  return {key,until:Math.min(grant.expires,view.expires),
    binding:await opaque(env,"clip-pass",ctx.origin+"|"+key+"|"+view.session)};
}
// A cheap bound on the container, never a substitute for full isolated decode.
export function isContainer(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.length<128||bytes.length>maxClip)return false;
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  const tag=p=>String.fromCharCode(bytes[p],bytes[p+1],bytes[p+2],bytes[p+3]);
  let at=0,boxes=0,index=false,media=false;
  while(at<bytes.length){
    if(++boxes>64||bytes.length-at<8)return false;
    const size=view.getUint32(at),kind=tag(at+4);
    if(size<8||size>bytes.length-at)return false;
    if(at===0){
      if(kind!=="ftyp"||size<16||size>512||size%4||!["isom","iso2","avc1","mp41","mp42"].includes(tag(at+8)))return false;
    }else if(kind==="moov"){
      if(index||size<32)return false;
      index=true;
    }else if(kind==="mdat"){
      if(media||size<32)return false;
      media=true;
    }else if(kind!=="free"&&kind!=="skip")return false;
    at+=size;
  }
  return index&&media;
}
async function screening(env,bytes){
  const sha256=Buffer.from(await crypto.subtle.digest("SHA-256",bytes)).toString("hex");
  // The private scanner receives just the file. It must check for malware,
  // hidden streams, personal metadata and unsafe media, and fully decode H.264.
  const r=await env.SHOP_CLIP_SAFETY.inspect(bytes);
  const dim=n=>Number.isInteger(n)&&n>0&&n<=1920;
  if(!r||r.sha256!==sha256||r.verdict!=="clean"||r.fullyDecoded!==true||
    r.personalMetadata!==false||r.container!=="mp4"||r.codec!=="h264"||r.streams!==1||
    r.audio!==false||!dim(r.width)||!dim(r.height)||Math.min(r.width,r.height)>1080||
    !Number.isFinite(r.seconds)||r.seconds<=0||r.seconds>30)return null;
  return opaque(env,"clip-content-v1",sha256);
}

async function consent(req,env,user){
  const data=await input(req,512);
  if(!onlyKeys(data,["lang","version","size","adult","rights","license"])||
    !["en","es"].includes(data.lang)||data.version!==termsVersion||
    data.adult!==true||data.rights!==true||data.license!==true||
    !Number.isSafeInteger(data.size)||data.size<128||data.size>maxClip)return failure(400,"consent");
  if(!await limit(env,"clip-consent",[["creator",user.key,5],["ip",sourceIp(req),12],["all","clips",80]]))return failure(429,"retry");
  await purgeClips(env);
  const token=random(),t=now(),expires=Math.min(t+300,user.until);
  if(expires<=t+2)return failure(401,"verify");
  await env.DB.prepare("INSERT INTO shop_clip_passes(token,binding,consented,lang,version,size,expires) VALUES(?,?,?,?,?,?,?) ON CONFLICT(binding) DO UPDATE SET token=excluded.token,consented=excluded.consented,lang=excluded.lang,version=excluded.version,size=excluded.size,expires=excluded.expires")
    .bind(await digest(token),user.binding,t,data.lang,termsVersion,data.size,expires).run();
  return result(200,{ticket:token});
}
async function upload(req,env,ctx,user){
  const token=req.headers.get("X-M13-Clip");
  if(!isRandom(token)||req.headers.has("Content-Encoding")||req.headers.has("Content-Disposition"))return failure(400,"request");
  const db=env.DB,t=now();
  const pass=await db.prepare("DELETE FROM shop_clip_passes WHERE token=? AND binding=? AND version=? AND expires>? RETURNING consented,lang,size,expires")
    .bind(await digest(token),user.binding,termsVersion,t).first();
  if(!pass)return failure(409,"renew");
  if(!await limit(env,"clip-intake",[["creator",user.key,3],["ip",sourceIp(req),9]],day)||
     !await limit(env,"clip-budget",[["all","review",40]],31*day))return failure(429,"retry");
  const bytes=await readBytes(req,pass.size);
  if(bytes?.length!==pass.size||!isContainer(bytes))return failure(422,"format");
  const fingerprint=await screening(env,bytes);
  if(!fingerprint)return failure(422,"format");
  const fresh=await creator(req,env,ctx);
  if(!fresh||fresh.binding!==user.binding||now()>=pass.expires)return failure(401,"verify");
  const id=random();
  const row=await db.prepare("INSERT INTO shop_clips(id,creator,fingerprint,size,state,lang,version,adult,rights,license,consented,received,expires) VALUES(?,?,?,?,'receiving',?,?,1,1,1,?,?,?) ON CONFLICT(creator,fingerprint) DO NOTHING RETURNING id")
    .bind(id,user.key,fingerprint,pass.size,pass.lang,termsVersion,pass.consented,t,t+900).first();
  if(!row){
    const already=await db.prepare("SELECT id FROM shop_clips WHERE creator=? AND fingerprint=? AND state='review' AND expires>?").bind(user.key,fingerprint,now()).first();
    return already?result(200,{accepted:true}):failure(409,"renew");
  }
  try{
    const saved=await env.SHOP_CLIP_BUCKET.put(path(id),bytes,{onlyIf:{etagDoesNotMatch:"*"},
      httpMetadata:{contentType:"application/octet-stream",contentDisposition:"attachment",cacheControl:"private, no-store"}});
    if(!saved){
      await db.prepare("DELETE FROM shop_clips WHERE id=? AND state='receiving'").bind(id).run();
      return failure(503);
    }
    const ready=await db.prepare("UPDATE shop_clips SET state='review',expires=? WHERE id=? AND state='receiving' AND expires>? AND EXISTS (SELECT 1 FROM shop_creator_access WHERE creator=? AND adult=1 AND rights_version=? AND expires>?) RETURNING id")
      .bind(t+keep,id,now(),user.key,termsVersion,now()).first();
    if(!ready)throw Error("Review unavailable");
    return result(201,{accepted:true});
  }catch{
    await discard(env,id);
    return failure(503);
  }
}
export async function clips(req,env,ctx,action){
  if(!clipsReady(env))return failure(404);
  const user=await creator(req,env,ctx);
  if(!user)return failure(401,"verify");
  if(action==="clips/access")return onlyKeys(await input(req,32),[])?result(200,{version:termsVersion}):failure(400,"request");
  if(action==="clips/consent")return consent(req,env,user);
  if(action==="clips/upload")return upload(req,env,ctx,user);
  return failure(404);
}
