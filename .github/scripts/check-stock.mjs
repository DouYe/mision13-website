import {readStockCaps} from "../../_preview_src/configured-cart.mjs";
import {prizeKeys,previewFixedSlot,wheelPrize} from "../../_preview_src/shop-wheel.mjs";
const caps=readStockCaps(process.env.M13_MANUAL_CAPS);
if(!caps){
  console.error("Missing or invalid private checkout limits. The previous release stays active.");
  process.exitCode=1;
}else if(process.env.GITHUB_REF==="refs/heads/preview/gift-legends-20270101"){
  const draw=previewFixedSlot===null?prizeKeys:[wheelPrize(previewFixedSlot)];
  const ready=draw.every(k=>caps.limits.get(caps.keys.get(k))>0);
  console.log(ready?"Preview draw has its configured prize selection.":"Preview draw paused. Replays remain available.");
}
