import {test} from "node:test";
import assert from "node:assert/strict";
import brand from "../../worker.js";

const origin="https://mision13.com";
const binding="https://m13-storefront.internal";
const spoof={"X-M13-Shop-Edition":"preview","X-M13-Account-Origin":"https://preview.mision13.com",
  "X-M13-Country":"XX",Cookie:"fixture=unset","Accept-Language":"es-MX"};

test("The public proxy selects the released storefront for all three customer entry paths",async()=>{
  for(const host of [origin,"https://www.mision13.com"]){
    for(const path of ["/","/index.html","/catalog/"]){
      const q="?lang=es&currency=MXN&page=game&qa=1";
      const env={STOREFRONT:{async fetch(r){
        assert.equal(r.url,binding+(path==="/catalog/"?"/":path)+q);
        assert.equal(r.headers.get("X-M13-Shop-Edition"),"orbit-1");
        assert.equal(r.headers.get("Accept-Language"),"es-MX");
        assert.ok(!r.headers.has("Cookie")&&!r.headers.has("X-M13-Account-Origin"));
        return new Response('<img src="/assets/assembly-phone-start.webp?v=gaze8"><script nonce="abc">const src="/assets/assembly-phone.webp?v=gaze8";</script>',
          {headers:{"Content-Type":"text/html","Cache-Control":"no-store","Content-Security-Policy":"script-src 'nonce-abc'"}});
      }}};
      const r=await brand.fetch(new Request(host+path+q,{headers:spoof}),env,{});
      assert.equal(r.status,200);
      assert.equal(r.headers.get("Content-Security-Policy"),"script-src 'nonce-abc'");
      assert.equal(r.headers.get("Cache-Control"),"no-store");
      assert.equal((await r.text()).match(/\/shop-assets\/assembly-phone(?:-start)?\.webp\?v=gaze8/g)?.length,2);
    }
  }
});

test("Published assets, account verification and Shopify redirects retain their different boundaries",async()=>{
  for(const [path,target,member] of [
    ["/shop-assets/assembly-red-final.webp?v=gaze8","/assets/assembly-red-final.webp?v=gaze8",false],
    ["/api/member/session","/api/member/session",true],
    ["/try/shopify?lang=en&currency=USD&items=new-squad-base~red:1","/try/shopify?lang=en&currency=USD&items=new-squad-base~red:1",false]
  ]){
    const shopify=path.startsWith("/try/");
    const env={STOREFRONT:{async fetch(r){
      assert.equal(r.url,binding+target);
      assert.equal(r.headers.get("X-M13-Shop-Edition"),member?null:"orbit-1");
      assert.equal(r.headers.get("X-M13-Account-Origin"),member?origin:null);
      assert.equal(r.headers.has("Cookie"),member);
      if(shopify){
        assert.equal(r.redirect,"manual");
        return Response.redirect("https://example.invalid/checkout",303);
      }
      return new Response("ok");
    }}};
    const r=await brand.fetch(new Request(origin+path,{headers:spoof}),env,{});
    assert.equal(r.status,shopify?303:200);
    if(shopify)assert.equal(r.headers.get("Location"),"https://example.invalid/checkout");
  }
});
