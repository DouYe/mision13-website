// Both Workers, unchanged except for values the release normally supplies:
// an empty private catalog, a disposable report passcode and the search switch.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
export const searchFlag="const SEARCH_LIVE = true;";
export const passcode="M13-LOCAL-SEARCH-QA";
export const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
async function build(path,values){
  let text=read(path);
  for(const [from,to] of values){
    if(text.split(from).length!==2)throw Error("Review the fixture for "+path);
    text=text.replace(from,()=>to);
  }
  const base=new URL("../../"+path,import.meta.url);
  text=text.replace(/from "(\.\/[\w-]+\.m?js)"/g,(_,file)=>'from "'+new URL(file,base).href+'"');
  return (await import("data:text/javascript;base64,"+Buffer.from(text).toString("base64"))).default;
}
export const searchBrand=live=>build("worker.js",live?[]:[[searchFlag,"const SEARCH_LIVE = false;"]]);
export const touchBrand=live=>build("worker.js",live?[]:[["const TOUCH_LIVE = true;","const TOUCH_LIVE = false;"]]);
export const searchShop=()=>build("_preview_src/worker.js",[
  ["/* DROP01_DEBUG_OPS */ null",JSON.stringify({variants:{},nssComponents:{},debugOnlyCatalog:[]})],
  ['/* DROP01_DEBUG_HASH */ ""',JSON.stringify(createHash("sha256").update(passcode).digest("hex"))]]);
