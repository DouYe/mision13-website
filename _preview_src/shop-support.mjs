// Sends only to the configured, verified support inbox. Neither user input nor
// the browser can choose another recipient, sender, reply header or attachment.
import {input,onlyKeys,failure,result,limit,sourceIp,opaque,now,random,seal,unseal} from "./shop-core.mjs";
const destination="mision13store@outlook.com";
const subjects={order:"Order",delivery:"Delivery",returns:"Returns",product:"Product",site:"Website feedback",other:"Other"};
export const supportReady=env=>typeof env.SHOP_SUPPORT_MAIL?.send==="function"&&
  env.SHOP_SUPPORT_RECIPIENT===destination&&env.SHOP_SUPPORT_FROM==="info@mision13.com";
const emailOk=s=>typeof s==="string"&&s.length<=254&&/^[A-Za-z0-9.!#$%&'*+/=?^_{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(s)&&
  !s.startsWith(".")&&!s.includes("..")&&!s.includes(".@");
const topicOk=s=>typeof s==="string"&&Object.hasOwn(subjects,s);
const tidy=s=>typeof s==="string"?s.replace(/\r\n?/g,"\n").trim():"";
const ticketTTL=1800;
export async function support(req,env,ctx,action){
  if(req.headers.has("Cookie")||req.headers.has("Authorization"))return failure(403,"origin");
  const data=await input(req,12288);
  const db=env.DB,ip=sourceIp(req);
  if(action==="support/form"){
    if(!onlyKeys(data,[]))return failure(400,"request");
    if(!await limit(env,"support-open",[["ip",ip,25],["all","form",400]]))return failure(429,"retry");
    // No email or customer input is involved at this step.
    return result(200,{ticket:await seal(env,"support-form",ctx.origin,{id:random(),issued:now()})});
  }
  if(action!=="support/send")return failure(404);
  if(!onlyKeys(data,["ticket","lang","topic","reply","body","company"])||data.company!==""||
    !["en","es","pt"].includes(data.lang)||!topicOk(data.topic)||!emailOk(data.reply))return failure(400,"request");
  const text=tidy(data.body);
  if(!text||text.length>2000||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(text))return failure(400,"request");
  const ticket=await unseal(env,"support-form",ctx.origin,data.ticket),t=now();
  if(!ticket||ticket.issued>t-2||ticket.issued+ticketTTL<=t)return failure(409,"renew");
  if(!await limit(env,"support",[["ip",ip,5],["email",data.reply.toLowerCase(),3],["all","inbox",60]]))return failure(429,"retry");
  // Claim the one-shot ticket atomically before sending. Never resend on a
  // transport timeout. There is no public ticket lookup or retained message.
  const id=await opaque(env,"support-used",ticket.id);
  const inserted=await db.prepare("INSERT OR IGNORE INTO shop_rate_limits(bucket,attempts,expires) VALUES(?,1,?) RETURNING attempts")
    .bind(id,t+ticketTTL).first();
  if(!inserted)return failure(409,"renew");
  const subject="[MISIÓN13] "+subjects[data.topic]+" · "+data.lang.toUpperCase();
  try{
    const sent=await env.SHOP_SUPPORT_MAIL.send({from:env.SHOP_SUPPORT_FROM,to:destination,subject,
      text:"Customer-supplied contact (unverified)\nReply email: "+data.reply+"\n\n"+text});
    if(!sent?.messageId)return failure(503,"delivery");
    return result(202,{accepted:true});
  }catch{return failure(503,"delivery")}
}
