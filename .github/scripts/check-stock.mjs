import {readStockCaps} from "../../_preview_src/configured-cart.mjs";
if(!readStockCaps(process.env.M13_MANUAL_CAPS)){
  console.error("Missing or invalid private checkout limits. The previous release stays active.");
  process.exitCode=1;
}
