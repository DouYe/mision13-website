import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import worker from "../../worker.js";
import preview from "../../_preview_src/worker.js";

const base = "https://mision13.com";
const missing = {ASSETS:{fetch:async()=>new Response("missing",{status:404})}};
const call = (path, method="GET", origin=base, handler=worker) =>
  handler.fetch(new Request(origin+path,{method}),missing,{});
const cases = [
  ["/collections/iconos?page=1&phcursor=old", "/#collection"],
  ["/products/mision13-escuadron-clasico?variant=1", "/#collection"],
  ["/collections/all/products/squad?utm_source=youtube", "/#collection"],
  ["/products", "/#collection"], ["/collections/", "/#collection"],
  ["/en/collections/all", "/?lang=en#collection"],
  ["/es-mx/products/figura", "/?lang=es#collection"],
  ["/es-419/collections/iconos", "/?lang=es#collection"],
  ["/fr-ca/collections/iconos", "/#collection"],
  ["/ES/Products/Agente/?lang=en", "/?lang=en#collection"],
  ["/search?q=figura&locale=es-MX", "/?lang=es#collection"],
  ["/pages/coleccion", "/#collection"], ["/tienda", "/#collection"],
  ["/pages/contacto", "/#faq"], ["/account/login?return_url=old", "/#faq"],
  ["/account/orders/sample", "/#faq"], ["/12345/orders/sample", "/#faq"],
  ["/apps/track123", "/#faq"], ["/policies/refund-policy", "/#faq"],
  ["/policies/privacy-policy", "/privacy/#top"],
  ["/en/policies/terms-of-service", "/terms/?lang=en#top"],
  ["/es/pages/politica-de-privacidad", "/privacy/?lang=es#top"],
  ["/blogs/news/story", "/#proyectos"], ["/password", "/#proyectos"],
  ["/checkout", "/#proyectos"], ["/checkouts/c/sample", "/#proyectos"],
  ["/cart/1234:2?discount=sample", "/#proyectos"],
  ["/discount/old?redirect=https://example.com", "/#proyectos"],
  ["/12345/checkouts/sample", "/#proyectos"], ["/en/", "/?lang=en#proyectos"],
  ["/products/test?qa=1&lang=es&anything=else", "/?lang=es&qa=1#collection"],
  ["/collections/iconos?lang=unexpected&qa=0#account", "/#collection"]
];

test("public Shopify links return one temporary, fixed redirect on both hosts", async()=>{
  for (const [path,target] of cases) for(const host of [base,"https://www.mision13.com"]) {
    for(const method of ["GET","HEAD"]) {
      const r = await call(path,method,host);
      assert.equal(r.status,302,path);
      assert.equal(r.headers.get("Location"),base+target,path);
      assert.equal(r.headers.get("Referrer-Policy"),"no-referrer");
      assert.equal(r.headers.get("Cache-Control"),"no-store");
      assert.equal(r.body,null);
      const dest=new URL(r.headers.get("Location"));
      assert.equal((await call(dest.pathname+dest.search)).headers.get("Location"),null,"loop");
    }
  }
});

test("only production navigations redirect and unrelated routes still reach assets", async()=>{
  for(const p of ["/","/privacy/","/terms/","/privacy/data-deletion/","/assets/logo.png",
                  "/not-a-page","/products-other","/xx","/cart.js","/api/not-an-endpoint",
                  "/admin","/catalog/assets/item.jpg","/sitemap.xml","/robots.txt","/apps/unrelated"]) {
    assert.equal((await call(p)).status,404,p);
  }
  for(const m of ["POST","PUT","DELETE","OPTIONS"]) assert.equal((await call("/cart/add",m)).status,404);
  for(const host of ["https://preview.mision13.com","https://example.com"]) {
    assert.equal((await call("/products/test","GET",host)).status,404);
  }
  assert.equal((await call("/products/test","GET","https://preview.mision13.com",preview)).status,404);
});

test("main destinations exist and do not include live checkout",()=>{
  const home=readFileSync(new URL("../../index.html",import.meta.url),"utf8");
  for(const id of ["collection","faq","proyectos","join-form"]) assert.ok(home.includes('id="'+id+'"'));
  for(const page of ["index.html","catalog/index.html","privacy/index.html","terms/index.html"]) {
    const html=readFileSync(new URL("../../"+page,import.meta.url),"utf8");
    assert.doesNotMatch(html,/(href|action)=["'][^"']*(?:\/checkout|\/cart\/add|myshopify\.com)/i);
  }
});
