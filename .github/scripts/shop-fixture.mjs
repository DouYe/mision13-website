import {fixture} from "./session-fixture.mjs";
import {digest,now,random,seal} from "../../_preview_src/shop-core.mjs";
import {servicePrefix,shopServices} from "../../_preview_src/shop-services.mjs";

export const ctx={origin:"https://preview.mision13.com",path:"/internal-fixture",prefix:servicePrefix};
export function testShop(options={}){
  const DB=fixture(),env={DB,SHOP_SERVICE_KEY:random(),SHOPIFY_CUSTOMER_CLIENT_ID:"local-account-fixture"};
  const sql=DB.raw;
  sql.exec("CREATE TABLE preview_member_sessions(secret TEXT PRIMARY KEY,provider TEXT NOT NULL,expires INTEGER NOT NULL)");
  async function buyer(subject=random(),end=now()+300){
    const token=random(),session=await digest(token);
    sql.prepare("INSERT INTO preview_member_sessions VALUES(?,?,?)").run(session,"password",now()+600);
    const view=await seal(env,"order-view",ctx.origin+"|"+session,{subject,expires:end,orders:[]});
    const member="__Host-m13-preview-member="+token;
    return {subject,session,member,cookie:member+"; __Host-m13-order-view="+view};
  }
  function call(action,user,data={},extra={},query="",method="POST"){
    const file=data instanceof Uint8Array;
    const headers={Origin:ctx.origin,"Content-Type":file?"video/mp4":"application/json",
      "X-M13-Service":"1","Sec-Fetch-Site":"same-origin",Cookie:user?.cookie||"",...extra};
    const body=method==="POST"?(file?data:JSON.stringify(data)):undefined;
    return shopServices(new Request(ctx.origin+servicePrefix+action+query,{method,headers,body}),env,{...ctx,...options});
  }
  return {env,sql,call,buyer};
}
