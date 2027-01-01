// Pinned to the shop's published OAuth issuer and stable account endpoint.
// Browser input can never select another tenant, customer or order.
import {createRemoteJWKSet,jwtVerify} from "../.github/auth/google-jose.mjs";
import {now,random,digest,isRandom,baseHeaders,cookie,setCookie,result,failure,onlyKeys,
  opaque,seal,unseal,currentMember,sourceIp,limit} from "./shop-core.mjs";

const issuer="https://shopify.com/authentication/79961948326";
const customerAPI="https://shopify.com/79961948326/account/customer/api/2026-10/graphql";
const keys=createRemoteJWKSet(new URL(issuer+"/.well-known/jwks.json"));
const proofCookie="__Host-m13-order-proof",viewCookie="__Host-m13-order-view";
const proofTTL=600,viewTTL=300;
const userAgent="MISION13-Shop/1.0 (+https://mision13.com)";
const orderQuery="query MyRecentOrders { customer { id orders(first: 10, sortKey: PROCESSED_AT, reverse: true) { nodes { number processedAt cancelledAt financialStatus fulfillmentStatus } } } }";
const validStatus=s=>typeof s==="string"&&/^[A-Z_]{2,35}$/.test(s)?s:"";
export const orderReady=env=>typeof env.SHOPIFY_CUSTOMER_CLIENT_ID==="string"&&/^[a-zA-Z0-9._-]{12,160}$/.test(env.SHOPIFY_CUSTOMER_CLIENT_ID);
const callbackURL=ctx=>ctx.origin+ctx.prefix+"orders/callback";

async function start(req,env,ctx,data){
  if(!onlyKeys(data,["lang","currency"])||!["en","es","pt"].includes(data.lang)||!["USD","MXN","CLP","PEN","EUR"].includes(data.currency))return failure(400,"request");
  const db=env.DB, member=await currentMember(req,db);
  if(!member)return failure(401,"sign_in");
  if(!await limit(env,"oauth",[["ip",sourceIp(req),32],["member",member.secret,6]]))return failure(429,"retry");
  const state=random(),nonce=random(),verifier=random(),t=now();
  const id=await digest(state+"."+verifier);
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS shop_order_flows (id TEXT PRIMARY KEY, nonce TEXT NOT NULL, member TEXT NOT NULL, lang TEXT NOT NULL, currency TEXT NOT NULL, expires INTEGER NOT NULL)"),
    db.prepare("CREATE INDEX IF NOT EXISTS shop_order_flows_ttl ON shop_order_flows(expires)"),
    db.prepare("DELETE FROM shop_order_flows WHERE expires<=? OR member=?").bind(t,member.secret),
    db.prepare("INSERT INTO shop_order_flows(id,nonce,member,lang,currency,expires) VALUES(?,?,?,?,?,?)").bind(id,nonce,member.secret,data.lang,data.currency,t+proofTTL)
  ]);
  const url=new URL(issuer+"/oauth/authorize");
  url.search=new URLSearchParams({client_id:env.SHOPIFY_CUSTOMER_CLIENT_ID,response_type:"code",
    scope:"openid email customer-account-api:full",redirect_uri:callbackURL(ctx),state,nonce,
    code_challenge_method:"S256",code_challenge:await digest(verifier),locale:data.lang==="pt"?"pt-BR":data.lang}).toString();
  const headers=baseHeaders();
  // Only this cookie crosses the top-level Shopify return. The existing
  // membership cookie remains Strict and is checked on the next local POST.
  setCookie(headers,proofCookie,verifier,proofTTL,"Lax");
  setCookie(headers,viewCookie);
  return result(200,{authorize:url.href},headers);
}

async function requestJSON(url,body,headers){
  const response=await fetch(url,{method:"POST",redirect:"error",signal:AbortSignal.timeout(8500),
    headers:{"User-Agent":userAgent,Accept:"application/json",...headers},body});
  if(!response.ok||!response.headers.get("Content-Type")?.toLowerCase().includes("application/json"))throw Error("Shopify unavailable");
  return response.json();
}

async function exchange(env,ctx,code,verifier,nonce){
  const id=env.SHOPIFY_CUSTOMER_CLIENT_ID;
  const pair=await requestJSON(issuer+"/oauth/token",new URLSearchParams({
    grant_type:"authorization_code",client_id:id,code,code_verifier:verifier,redirect_uri:callbackURL(ctx)
  }).toString(),{"Content-Type":"application/x-www-form-urlencoded",Origin:ctx.origin});
  if(!pair?.id_token||typeof pair.access_token!=="string"||!pair.access_token)throw Error("Authorization unavailable");
  const {payload}=await jwtVerify(pair.id_token,keys,{issuer,audience:id,algorithms:["RS256"],
    maxTokenAge:600,clockTolerance:10,requiredClaims:["sub","nonce","iat","exp"]});
  if(!payload.sub||nonce!==payload.nonce||(payload.azp&&payload.azp!==id))throw Error("Sign-in mismatch");
  // No variables or caller-supplied order numbers. Only the authenticated
  // customer's own order connection is queried. No Admin API or email lookup.
  const response=await requestJSON(customerAPI,JSON.stringify({query:orderQuery}),
    {"Content-Type":"application/json",Authorization:pair.access_token,Origin:ctx.origin});
  if(response.errors?.length||!response.data?.customer)throw Error("Order permissions unavailable");
  return response.data.customer;
}

async function summary(env,customer){
  if(typeof customer?.id!=="string"||!/^gid:\/\/shopify\/Customer\/\d{1,24}$/.test(customer.id)||
     !Array.isArray(customer.orders?.nodes))throw Error("Missing customer");
  const orders=customer.orders.nodes.slice(0,10).map(order=>{
    if(!Number.isSafeInteger(order?.number)||order.number<1||typeof order.processedAt!=="string"||
       !Number.isFinite(Date.parse(order.processedAt)))throw Error("Invalid order");
    return {number:order.number,date:order.processedAt.slice(0,10),cancelled:!!order.cancelledAt,
      payment:validStatus(order.financialStatus),fulfillment:validStatus(order.fulfillmentStatus)};
  });
  return {subject:await opaque(env,"shopify-buyer",customer.id),orders,expires:now()+viewTTL};
}

export async function finishOrderFlow(req,env,ctx,authorize=exchange){
  const url=new URL(req.url),params=url.searchParams;
  const state=params.get("state"),proof=cookie(req,proofCookie);
  if(req.method!=="GET"||!isRandom(state)||!isRandom(proof)||params.getAll("state").length!==1||
    params.getAll("code").length>1||url.search.length>4096)return failure(400,"session");
  const flow=await env.DB.prepare("DELETE FROM shop_order_flows WHERE id=? AND expires>? RETURNING member, lang, currency, nonce")
    .bind(await digest(state+"."+proof),now()).first();
  if(!flow)return failure(400,"session");
  const headers=baseHeaders(),dest=new URL(ctx.path,ctx.origin);
  dest.search=new URLSearchParams({lang:flow.lang,currency:flow.currency,page:"account"}).toString();
  setCookie(headers,proofCookie,"",0,"Lax");
  try{
    const code=params.get("code");
    if(params.has("error")||!code||code.length>2048||/[\x00-\x20\x7f]/.test(code))throw Error("Aborted");
    const active=await env.DB.prepare("SELECT 1 AS ok FROM preview_member_sessions WHERE secret=? AND expires>?").bind(flow.member,now()).first();
    if(!active)throw Error("Expired");
    const customer=await authorize(env,ctx,code,proof,flow.nonce);
    const snapshot=await summary(env,customer);
    const value=await seal(env,"order-view",ctx.origin+"|"+flow.member,snapshot);
    if(value.length>3400)throw Error("Snapshot too large");
    setCookie(headers,viewCookie,value,viewTTL);
  }catch{
    // Errors are generic. Never surface a code, token, email or API body.
    setCookie(headers,viewCookie);
    dest.hash="orders-unavailable";
  }
  headers.set("Location",dest.href);
  return new Response(null,{status:303,headers});
}

export async function buyerView(req,env,ctx){
  const value=cookie(req,viewCookie);
  if(!value)return null;
  const member=await currentMember(req,env.DB);
  if(!member)return null;
  const view=await unseal(env,"order-view",ctx.origin+"|"+member.secret,value);
  return view&&view.expires>now()&&isRandom(view.subject)&&Array.isArray(view.orders)?{...view,session:member.secret}:null;
}

export async function orders(req,env,ctx,action,data){
  if(action==="orders/start")return start(req,env,ctx,data);
  if(!onlyKeys(data,[]))return failure(400,"request");
  if(action==="orders/hide"){
    const headers=baseHeaders();setCookie(headers,viewCookie);setCookie(headers,proofCookie,"",0,"Lax");
    return result(200,{hidden:true},headers);
  }
  if(action!=="orders/recent")return failure(404);
  const view=await buyerView(req,env,ctx);
  if(!view)return failure(401,"verify");
  return result(200,{orders:view.orders,seconds:Math.max(0,view.expires-now())});
}
