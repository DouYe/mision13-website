// Optional, explicit member picks. Keep the existing local hearts private.
// Never import click totals or abandoned teaser votes into verified counts.
import {input,limit,now,onlyKeys,opaque,failure,result,sourceIp} from "./shop-core.mjs";
import {orderReady,buyerView} from "./shop-orders.mjs";

export const pickPolicy="picks-20261228-1";
export const picksReady=env=>orderReady(env)&&env.SHOP_PICK_POLICY===pickPolicy;
// A new private namespace is required before a production migration.
export const pickOwner=(env,subject)=>opaque(env,"preview-pick-owner-v1",subject);
const life=30*86400;
export async function installPicks(db){
  await db.batch([
    // This entitlement must be provisioned independently. No website route
    // enrolls users or makes QA, staff or unverified shoppers eligible.
    `CREATE TABLE IF NOT EXISTS preview_pick_access (
      buyer TEXT PRIMARY KEY, audience TEXT NOT NULL, expires INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS preview_member_picks (
      buyer TEXT NOT NULL, item TEXT NOT NULL, version TEXT NOT NULL,
      created INTEGER NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY (buyer,item))`,
    "CREATE INDEX IF NOT EXISTS preview_pick_expires ON preview_member_picks(expires)",
    "CREATE INDEX IF NOT EXISTS preview_audience_expires ON preview_pick_access(expires)",
    `CREATE TRIGGER IF NOT EXISTS preview_pick_revoke AFTER UPDATE OF audience ON preview_pick_access
      WHEN NEW.audience!='eligible-adult-shopper'
      BEGIN DELETE FROM preview_member_picks WHERE buyer=OLD.buyer; END`,
    `CREATE TRIGGER IF NOT EXISTS preview_pick_forget AFTER DELETE ON preview_pick_access
      BEGIN DELETE FROM preview_member_picks WHERE buyer=OLD.buyer; END`
  ].map(q=>db.prepare(q)));
}
export async function expirePicks(db,t=now()){
  await db.batch(["preview_member_picks","preview_pick_access"].map(table=>
    db.prepare("DELETE FROM "+table+" WHERE expires<=?").bind(t)));
}
const scope="eligible-adult-shopper";
function catalog(ctx){
  const ids=ctx.pickList?.();
  if(!Array.isArray(ids)||!ids.length||ids.length>100)return null;
  return new Set(ids.filter(id=>typeof id==="string"&&/^new-[a-z0-9-]{1,60}$/.test(id)));
}
export async function memberPicks(req,env,ctx,action){
  if(!picksReady(env))return failure(404);
  const db=env.DB,t=now(),data=await input(req,512);
  if(action==="picks/counts"){
    if(!onlyKeys(data,[]))return failure(400,"request");
    const ids=catalog(ctx);
    if(!ids?.size)return failure(404);
    // No member identity is read for counts. Never segment counts by region,
    // variant, age or account, and never return a small or exact audience.
    const [summary]=await db.batch([db.prepare(`SELECT p.item,COUNT(*) AS n
      FROM preview_member_picks p JOIN preview_pick_access a ON a.buyer=p.buyer
      WHERE p.expires>? AND a.expires>? AND a.audience=? AND p.version=?
      GROUP BY p.item HAVING COUNT(*)>=10`).bind(t,t,scope,pickPolicy)]);
    const totals=Object.fromEntries(summary.results.filter(r=>ids.has(r.item)).map(r=>[r.item,Math.floor(r.n/10)*10]));
    return result(200,{totals});
  }
  const view=await buyerView(req,env,ctx);
  if(!view)return failure(401,"verify");
  const buyer=await pickOwner(env,view.subject);
  const remove=action==="picks/forget",add=action==="picks/add";
  if(!remove&&!add&&action!=="picks/mine")return failure(404);
  if(!onlyKeys(data,add?["item","version","agree","lang"]:remove?["item"]:[]))return failure(400,"request");
  if((add||remove)&&(typeof data.item!=="string"||!/^new-[a-z0-9-]{1,60}$/.test(data.item)))return failure(400,"request");
  if(add){
    if(data.agree!==true||data.version!==pickPolicy||!["en","es"].includes(data.lang)||!catalog(ctx)?.has(data.item))
      return failure(400,"request");
    if(req.headers.get("DNT")==="1"||req.headers.get("Sec-GPC")==="1")return failure(403,"privacy");
    if(!await limit(env,"member-pick",[["buyer",buyer,40],["ip",sourceIp(req),200]]))return failure(429,"retry");
  }
  const at=now();
  if(at>=view.expires)return failure(401,"verify");
  const session="EXISTS (SELECT 1 FROM preview_member_sessions WHERE secret=? AND expires>?)";
  const statements=[];
  if(add)statements.push(db.prepare(`INSERT INTO preview_member_picks(buyer,item,version,created,expires)
    SELECT buyer,?,?,?,MIN(?,expires) FROM preview_pick_access WHERE buyer=? AND audience=? AND expires>? AND ${session}
    ON CONFLICT(buyer,item) DO UPDATE SET created=excluded.created, version=excluded.version, expires=excluded.expires
      WHERE preview_member_picks.expires<=? OR preview_member_picks.version<>excluded.version`)
    .bind(data.item,pickPolicy,at,at+life,buyer,scope,at,view.session,at,at));
  // Verified owners can also withdraw after the product leaves the catalog,
  // an audience flag changes or a privacy preference switches on.
  if(remove)statements.push(db.prepare(`DELETE FROM preview_member_picks WHERE buyer=? AND item=? AND ${session}`)
    .bind(buyer,data.item,view.session,at));
  statements.push(db.prepare(`SELECT 1 AS eligible FROM preview_pick_access WHERE buyer=? AND audience=? AND expires>? AND ${session}`)
    .bind(buyer,scope,at,view.session,at));
  statements.push(db.prepare(`SELECT item FROM preview_member_picks WHERE buyer=? AND expires>? AND version=? AND ${session} ORDER BY item LIMIT 100`)
    .bind(buyer,at,pickPolicy,view.session,at));
  const responses=await db.batch(statements);
  const eligible=!!responses.at(-2).results.length,items=responses.at(-1).results.map(r=>r.item);
  if(!remove&&!eligible)return failure(401,"verify");
  if(add&&!items.includes(data.item))return failure(409,"retry");
  return result(200,{items,seconds:Math.max(0,view.expires-now()),version:pickPolicy});
}
