// All new services are opt-in. Public-site traffic reaches a separate handler
// in the same Worker. No account or binding grant is implied by shipping code.
import {allowedWrite,input,servicesEnabled,failure} from "./shop-core.mjs";
import {orderReady,orders,finishOrderFlow} from "./shop-orders.mjs";
import {supportReady,support} from "./shop-support.mjs";
import {clipsReady,clips} from "./shop-clips.mjs";
import {rewardModes,rewards} from "./shop-rewards.mjs";
import {previewGiftEnabled,previewGift} from "./shop-gift.mjs";
import {picksReady,memberPicks} from "./shop-picks.mjs";
export const servicePrefix="/api/preview-member/shop/";
export function shopFeatures(env){
  const single=previewGiftEnabled(env)?{singleGift:true}:{};
  if(!servicesEnabled(env))return single;
  return {...single,...(orderReady(env)?{orders:true}:{}),...(supportReady(env)?{contact:true}:{}),...(clipsReady(env)?{clips:true}:{}),...(picksReady(env)?{picks:true}:{}),...rewardModes(env)};
}
export async function shopServices(req,env,ctx){
  try{
    const url=new URL(req.url),scope={origin:ctx.origin,path:ctx.path,prefix:servicePrefix};
    if(url.origin!==ctx.origin||!ctx.path||!url.pathname.startsWith(servicePrefix)||req.headers.has("X-M13-QA"))return failure(404);
    const action=url.pathname.slice(servicePrefix.length),features=shopFeatures(env);
    if(features.orders&&action==="orders/callback")return await finishOrderFlow(req,env,scope);
    const file=action==="clips/upload";
    if(url.search||!allowedWrite(req,ctx.origin,file?"video/mp4":"application/json"))return failure(403,"origin");
    if(features.singleGift&&action.startsWith("single-gift/"))return await previewGift(req,env,{...scope,giftContext:ctx.giftContext},action.slice(12));
    if(features.picks&&["picks/counts","picks/mine","picks/add","picks/forget"].includes(action))
      return await memberPicks(req,env,{...scope,pickList:ctx.pickList},action);
    if(features.clips&&(file||action==="clips/access"||action==="clips/consent"))return await clips(req,env,scope,action);
    if((features.cards||features.credit)&&["rewards/reserve","rewards/status"].includes(action))return await rewards(req,env,scope,action);
    if(features.orders&&["orders/start","orders/recent","orders/hide"].includes(action)){
      return await orders(req,env,scope,action,await input(req));
    }
    if(features.contact&&["support/form","support/send"].includes(action))return await support(req,env,scope,action);
    return failure(404);
  }catch{return failure(503)}
}
