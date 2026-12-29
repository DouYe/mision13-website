// Private redemption ledger. No endpoint can create eligible accounts,
// paid units, service credits, publication approvals or fulfillment stock.
import {now,opaque,random,onlyKeys,input,failure,result,limit,sourceIp} from "./shop-core.mjs";
import {orderReady,buyerView} from "./shop-orders.mjs";
export const rewardVersion="figures-20261228-1";
export function rewardModes(env){
  if(!orderReady(env)||env.SHOP_REWARD_TERMS!==rewardVersion)return {};
  const designs=env.SHOP_CARD_POLICY==="six-designs-delivery-included";
  const cards=designs||env.SHOP_CARD_POLICY==="six-units-delivery-included";
  const credit=env.SHOP_CREDIT_POLICY==="individual-confirmed-terms";
  return {...(cards?{cards:true}:{}),...(designs?{designs:true}:{}),...(credit?{credit:true}:{})};
}
// Provision privately only, after resolving the printed rules and connecting
// authoritative order, delivery, withdrawal, refund and stock updates.
export async function installRewards(db){
  await db.batch([
    "CREATE TABLE IF NOT EXISTS shop_reward_adults (buyer TEXT PRIMARY KEY, authorized INTEGER NOT NULL, expires INTEGER NOT NULL)",
    `CREATE TABLE IF NOT EXISTS shop_reward_sources (
      token TEXT PRIMARY KEY, unit TEXT NOT NULL UNIQUE, buyer TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('card','care','clip')), design INTEGER NOT NULL,
      basis TEXT NOT NULL, policy TEXT NOT NULL, eligible INTEGER NOT NULL, expires INTEGER NOT NULL,
      CHECK((kind='card' AND design BETWEEN 1 AND 6 AND basis='delivered') OR
        (kind='care' AND design=0 AND basis='service-approved') OR
        (kind='clip' AND design=0 AND basis='publication-approved')))`,
    "CREATE TABLE IF NOT EXISTS shop_reward_slots (id TEXT PRIMARY KEY, pool TEXT NOT NULL CHECK(pool IN ('cards','credit')), active INTEGER NOT NULL, expires INTEGER NOT NULL)",
    `CREATE TABLE IF NOT EXISTS shop_reward_claims (
      receipt TEXT PRIMARY KEY, buyer TEXT NOT NULL, request TEXT NOT NULL UNIQUE,
      pool TEXT NOT NULL, slot TEXT NOT NULL UNIQUE REFERENCES shop_reward_slots(id),
      created INTEGER NOT NULL, policy TEXT NOT NULL, lang TEXT NOT NULL,
      state TEXT NOT NULL CHECK(state IN ('reserved','review','fulfilled')))`,
    `CREATE TABLE IF NOT EXISTS shop_reward_uses (token TEXT PRIMARY KEY REFERENCES shop_reward_sources(token),
      receipt TEXT NOT NULL REFERENCES shop_reward_claims(receipt))`,
    "CREATE INDEX IF NOT EXISTS shop_reward_lines ON shop_reward_uses(receipt)",
    "CREATE INDEX IF NOT EXISTS shop_reward_history ON shop_reward_claims(buyer,created)",
    "CREATE INDEX IF NOT EXISTS shop_reward_pool ON shop_reward_slots(pool,active,expires)",
    // Don't return reversed items to circulation automatically. An authorized
    // operator must check dispatch state before any stock decision.
    `CREATE TRIGGER IF NOT EXISTS shop_reward_reversed AFTER UPDATE OF eligible ON shop_reward_sources
      WHEN NEW.eligible<>1 BEGIN
        UPDATE shop_reward_claims SET state='review'
        WHERE receipt IN (SELECT receipt FROM shop_reward_uses WHERE token=OLD.token);
      END`,
    `CREATE TRIGGER IF NOT EXISTS shop_reward_held AFTER UPDATE OF active ON shop_reward_slots
      WHEN NEW.active<>1 BEGIN UPDATE shop_reward_claims SET state='review' WHERE slot=OLD.id; END`,
    `CREATE TRIGGER IF NOT EXISTS shop_reward_account_hold AFTER UPDATE OF authorized ON shop_reward_adults
      WHEN NEW.authorized<>1 BEGIN UPDATE shop_reward_claims SET state='review'
      WHERE buyer=OLD.buyer AND state='reserved'; END`
  ].map(sql=>db.prepare(sql)));
}

export const rewardBuyer=(env,subject)=>opaque(env,"reward-buyer-v1",subject);
export function normalized(value,pool){
  if(typeof value!=="string"||value.length>64)return "";
  const text=value.trim();
  // The public QR encodes only a design. A scratch secret is eight ASCII
  // alphanumerics. Support and publication credits use independent random keys.
  if(pool==="cards")return /^[a-zA-Z0-9]{4}-?[a-zA-Z0-9]{4}$/.test(text)?text.replace("-","").toUpperCase():"";
  return pool==="credit"&&/^[a-zA-Z0-9_-]{43}$/.test(text)?text:"";
}
export async function rewardToken(env,pool,value){
  const code=normalized(value,pool);
  if(!code)throw Error("Malformed reference");
  return opaque(env,"reward-unit-v1:"+pool,code);
}
const denied=()=>failure(409,"unavailable");
export async function rewards(req,env,ctx,action){
  const modes=rewardModes(env);
  if(!modes.cards&&!modes.credit)return failure(404);
  const view=await buyerView(req,env,ctx);
  if(!view)return failure(401,"verify");
  const t=now(),db=env.DB,buyer=await rewardBuyer(env,view.subject);
  const data=await input(req,1200);
  const access=await db.prepare("SELECT expires FROM shop_reward_adults WHERE buyer=? AND authorized=1 AND expires>?").bind(buyer,t).first();
  if(!access)return failure(401,"verify");
  if(action==="rewards/status"){
    if(!onlyKeys(data,[]))return failure(400,"request");
    // A reservation remains valid after its source code expires. Reversals
    // and inventory holds move it into review. Never send a code, receipt,
    // slot, buyer ID or any Shopify line to either view.
    const active="buyer=? AND ((pool='cards' AND policy=?) OR (pool='credit' AND policy=?))";
    const terms=[buyer,modes.cards?rewardVersion+"|"+env.SHOP_CARD_POLICY:null,
      modes.credit?rewardVersion+"|"+env.SHOP_CREDIT_POLICY:null];
    const [proof,set,totals]=await db.batch([
      db.prepare(`SELECT MIN(a.expires,s.expires) AS until_at FROM shop_reward_adults a
        JOIN preview_member_sessions s ON s.secret=? WHERE a.buyer=? AND a.authorized=1`).bind(view.session,buyer),
      db.prepare(`SELECT pool,state FROM shop_reward_claims WHERE ${active} ORDER BY created DESC,receipt LIMIT 6`).bind(...terms),
      db.prepare(`SELECT pool,COUNT(*) AS n FROM shop_reward_claims WHERE ${active} AND state='reserved' GROUP BY pool`).bind(...terms)
    ]);
    const seconds=Math.min(proof.results[0]?.until_at||0,access.expires,view.expires)-now();
    if(!(seconds>0))return failure(401,"verify");
    const reserved={cards:0,credit:0};
    for(const {pool,n} of totals.results)if(pool==="cards"||pool==="credit")reserved[pool]=n;
    return result(200,{version:rewardVersion,seconds,reserved,history:set.results.map(({pool,state})=>({pool,state}))});
  }
  if(action!=="rewards/reserve")return failure(404);
  if(!await limit(env,"reward-tries",[["buyer",buyer,6],["ip",sourceIp(req),24],["all","reserve",200]]))return failure(429,"retry");
  if(!onlyKeys(data,["pool","codes","lang","version","accept"])||data.accept!==true||
    !["en","es"].includes(data.lang)||data.version!==rewardVersion||!["cards","credit"].includes(data.pool)||
    !modes[data.pool]||!Array.isArray(data.codes))return failure(400,"request");
  const {pool,lang}=data,cards=pool==="cards",needed=cards?6:1;
  if(data.codes.length!==needed)return denied();
  const codes=data.codes.map(s=>normalized(s,pool));
  if(codes.some(c=>!c)||new Set(codes).size!==needed)return denied();
  const tokens=(await Promise.all(codes.map(v=>rewardToken(env,pool,v)))).sort();
  const key=await opaque(env,"reward-request",JSON.stringify([buyer,pool,tokens]));
  const policy=cards?env.SHOP_CARD_POLICY:env.SHOP_CREDIT_POLICY;
  const terms=rewardVersion+"|"+policy;
  // All SQL fragments below are constants selected by a validated enum. All
  // input is bound. D1 batches are atomic, and all three unique constraints
  // protect against concurrent tabs or a lost HTTP response.
  const marks=Array(needed).fill("?").join(",");
  const kind=cards?"kind='card'":"kind IN ('care','clip')";
  const set=cards&&modes.designs?" AND COUNT(DISTINCT design)=6":"";
  const receipt=random(),at=now();
  if(at>=view.expires)return failure(401,"verify");
  const reserve=db.prepare(`INSERT INTO shop_reward_claims(receipt,buyer,request,pool,slot,created,policy,lang,state)
    SELECT ?,?,?,?,s.id,?,?,?,'reserved' FROM shop_reward_slots s
    WHERE s.pool=? AND s.active=1 AND s.expires>?
      AND NOT EXISTS (SELECT 1 FROM shop_reward_claims WHERE slot=s.id)
      AND NOT EXISTS (SELECT 1 FROM shop_reward_claims WHERE request=?)
      AND EXISTS (SELECT 1 FROM shop_reward_adults WHERE buyer=? AND authorized=1 AND expires>?)
      AND EXISTS (SELECT 1 FROM preview_member_sessions WHERE secret=? AND expires>?)
      AND (SELECT COUNT(*)=?${set} FROM shop_reward_sources
        WHERE token IN (${marks}) AND buyer=? AND eligible=1 AND policy=? AND expires>? AND ${kind}
        AND NOT EXISTS (SELECT 1 FROM shop_reward_uses u WHERE u.token=shop_reward_sources.token))
    ORDER BY s.expires,s.id LIMIT 1`)
    .bind(receipt,buyer,key,pool,at,terms,lang,pool,at,key,buyer,at,view.session,at,needed,...tokens,buyer,terms,at);
  const use=db.prepare(`INSERT INTO shop_reward_uses(token,receipt) SELECT token,? FROM shop_reward_sources
    WHERE token IN (${marks}) AND buyer=? AND EXISTS
    (SELECT 1 FROM shop_reward_claims WHERE receipt=? AND request=? AND buyer=?)`)
    .bind(receipt,...tokens,buyer,receipt,key,buyer);
  const check=db.prepare(`SELECT c.state FROM shop_reward_claims c WHERE c.request=? AND c.buyer=? AND
    (SELECT COUNT(*) FROM shop_reward_uses u WHERE u.receipt=c.receipt)=?
    AND EXISTS (SELECT 1 FROM shop_reward_adults WHERE buyer=? AND authorized=1 AND expires>?)`)
    .bind(key,buyer,needed,buyer,at);
  const [,,read]=await db.batch([reserve,use,check]);
  const row=read.results[0];
  // Never reveal which card was valid, used, revoked or owned by another buyer.
  return row?result(200,{state:row.state}):denied();
}
