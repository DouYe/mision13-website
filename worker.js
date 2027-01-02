import {join} from "./launch.mjs";
import {account} from "./account.mjs";
import {privateDemo} from "./private-demo.mjs";
// The main site keeps hearts in the browser. Only the preview host accepts wishlist votes.
const PREVIEW = false;
const RELEASED_SHOP = "shelves-2";
// Saves the exact text of every submitted shop search. Enabled by the
// owner on January 1, 2027. Set to false to stop collection. The QA address
// (?qa=1&introQA=1) records to its own separate totals either way.
const SEARCH_LIVE = true;
// Touch size on shop buttons, in four broad groups. Enabled by the owner on
// January 1, 2027, together with the matching text in the privacy notice. Set
// to false to stop collection, and change the notice at the same time.
const TOUCH_LIVE = true;
const HOSTS = new Set(PREVIEW ? ["preview.mision13.com"] : ["mision13.com", "www.mision13.com"]);
const SKUS = new Set("688-H1 688-J2 3009-8 688-AK2 688-M1 688-M3 688-G1 688-B1 688-L11 688-L13 688-K1 688-Z101 688-A101 688-96 688-26 3009-2".split(" "));
const EVENTS = new Set("page_view click_youtube click_tiktok click_instagram click_episode select_squad switch_language open_faq click_email".split(" "));
const TARGETS = new Set("header bio_strip giveaway_hub footer faq es en faq_1 faq_2 faq_3 mbhdH_FcwjY RBx3NTSNVbM w7hNFUkl_4k red white pink yellow blue green".split(" "));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const noStore = {"Cache-Control":"no-store", "X-Robots-Tag":"noindex, nofollow"};
const reply = (status, value) => value === undefined ? new Response(null,{status,headers:noStore}) :
  Response.json(value,{status,headers:noStore});
const country = req => /^[A-Z]{2}$/.test(req.cf?.country || "") ? req.cf.country : "XX";

// Retired Shopify links in bios, posts and bookmarks. Keep unrelated missing
// pages, files, API calls and QR codes intact. No cart or checkout is resumed.
const collectionRoutes = new Set(["collections", "products", "search", "shop", "store", "tienda", "catalogo"]);
const supportRoutes = new Set(["orders", "order", "account", "contact", "support", "help", "returns", "tracking", "gift_cards", "gift-cards"]);
const closedRoutes = new Set(["cart", "carts", "checkout", "checkouts", "discount", "discounts", "password", "blogs", "news", "localization", "challenge", "wallets"]);

function oldShopLink(req, url) {
  if (PREVIEW || !HOSTS.has(url.host) || !["GET","HEAD"].includes(req.method)) return;
  const parts = url.pathname.toLowerCase().split("/").filter(Boolean);
  const locale = /^(?!qr$)[a-z]{2}(?:-[a-z]{4})?(?:-[a-z]{2}|-\d{3})?$/.test(parts[0]) ? parts.shift() : "";
  // Some order status and checkout URLs include a numeric shop ID.
  if (/^\d+$/.test(parts[0]) && /^(orders|checkouts|checkout|account|gift_cards)$/.test(parts[1])) parts.shift();
  const [route, handle = ""] = parts;
  let target;
  if (collectionRoutes.has(route)) target = "/#collection";
  else if (supportRoutes.has(route)) target = "/#faq";
  else if (closedRoutes.has(route) || (!route && /^(en|es|fr|it|pt|de|zh|ja|ko|nl)(-|$)/.test(locale))) target = "/#proyectos";
  else if (route === "policies" || route === "pages") {
    if (/^(privacy|politica-de-privacidad|privacidad)(-|$)/.test(handle)) target = "/privacy/#top";
    else if (/^(terms|terminos|legal)(-|$)/.test(handle)) target = "/terms/#top";
    else if (/^(catalog|collection|coleccion|figuras|products|productos|shop|tienda)/.test(handle)) target = "/#collection";
    else target = "/#faq";
  } else if (route === "apps" && /^(track|return|parcel|order|aftership|17track)/.test(handle)) target = "/#faq";
  else return;

  // Never inherit old order tokens, redirect targets, cart state or fragments.
  // Let www validate its own existing sign-in before moving a returning visitor.
  // Anonymous visitors continue directly to the primary address in one hop.
  const returning = url.origin === "https://www.mision13.com" &&
    /(?:^|;\s*)__Host-m13-site=[^;]+/.test(req.headers.get("Cookie") || "");
  const dest = new URL(target, returning ? url.origin : "https://mision13.com");
  const language = [url.searchParams.get("lang"), url.searchParams.get("locale"), locale]
    .find(v => v && /^(es|en|pt)(-[a-z]{2}|-\d{3})?$/i.test(v));
  if (language) dest.searchParams.set("lang", language.slice(0,2).toLowerCase());
  if (url.searchParams.get("qa") === "1") dest.searchParams.set("qa", "1");
  return new Response(null, {status:302, headers:{
    ...noStore, "Location":dest.href, "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff"
  }});
}

// This page is only a browser-side reader. It receives no personalized HTML,
// loads no analytics and cannot send requests to an account, vote or signup API.
function previousList(req, url) {
  if (url.origin !== "https://www.mision13.com" || !["GET","HEAD"].includes(req.method)) return reply(404);
  const body = '<!doctype html><meta charset="utf-8"><title>MISIÓN13</title>' +
    '<script src="/drop-data.js?v=e14dc4e811f9"></script><script src="/previous-list.js?v=205d05ae2b30"></script>';
  return new Response(req.method === "HEAD" ? null : body, {headers:{
    ...noStore, "Cache-Control":"private, no-store, no-transform", "Content-Type":"text/html; charset=utf-8",
    "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer",
    "Cross-Origin-Resource-Policy":"same-site", "Permissions-Policy":"camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy":"default-src 'none'; script-src 'self'; frame-ancestors https://mision13.com; form-action 'none'; base-uri 'none'"
  }});
}

// Never echo a country, visitor header or arbitrary query value into HTML.
const MARKETS = new Map([["MX","MXN"],["US","USD"],["ES","EUR"],["CL","CLP"],["PE","PEN"]]);
async function previewHome(req,env,url,assetPath="/") {
  // A cached conditional response could retain the previous visitor's market.
  const asset = await env.ASSETS.fetch(new Request(new URL(assetPath,url.origin)));
  if (asset.status !== 200 || !asset.headers.get("Content-Type")?.includes("text/html")) {
    return reply(503);
  }
  const cc = country(req);
  const hint = MARKETS.get(cc) || (cc === "XX" ? "auto" : "other");
  const html = (await asset.text()).replace('data-market="auto"', 'data-market="'+hint+'"');
  return new Response(req.method === "HEAD" ? null : html, {headers:{
    ...noStore, "Content-Type":"text/html; charset=utf-8", "Referrer-Policy":"no-referrer",
    "X-Content-Type-Options":"nosniff", "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
    "X-Frame-Options":"DENY",
    "Cross-Origin-Opener-Policy":"same-origin-allow-popups",
    "Content-Security-Policy":"default-src 'none'; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"
  }});
}
function device(req) {
  const ua = req.headers.get("User-Agent") || "";
  return /ipad|tablet|playbook|silk/i.test(ua) ? "tablet" : /mobi|android|iphone|ipod/i.test(ua) ? "mobile" : "desktop";
}
async function checked(stmt) {
  if ((await stmt.run()).success === false) throw Error("storage");
}
async function log(db, req, event, target, lang, path) {
  await checked(db.prepare("INSERT INTO events (event,target,lang,path,country,device,referrer_host) VALUES (?,?,?,?,?,?,?)")
    .bind(event,target,lang,path,country(req),device(req),""));
}
async function collector(req, env, ctx, url, id) {
  if (!["GET","HEAD"].includes(req.method)) return reply(405);
  // Use a fresh request. Conditional headers, ranges and the visitor query must never reach the asset lookup.
  const asset = await env.ASSETS.fetch(new Request(new URL("/qr/",url.origin)));
  if (asset.status !== 200 || !asset.headers.get("Content-Type")?.includes("text/html")) return reply(503);
  const html = await asset.text();
  if (!html.includes('id="collection"')) return reply(503);
  const script = html.match(/<script>([\s\S]+?)<\/script>/)?.[1];
  if (!script) return reply(503);
  const sha = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(script.replace(/\r\n?/g,"\n")));
  const scriptHash = btoa(String.fromCharCode(...new Uint8Array(sha)));
  const lang = url.searchParams.get("lang");
  const first = req.headers.get("Accept-Language") || "";
  const language = /^pt(?:[-_]br)?$/i.test(lang || "") ? "pt" : ["en","es"].includes(lang) ? lang :
    /^pt\b/i.test(first) ? "pt" : /^en\b/i.test(first) ? "en" : "es";
  const automated = /bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse/i.test(req.headers.get("User-Agent") || "") ||
    ["purpose","sec-purpose","x-purpose"].some(k=>/prefetch|prerender|preview/i.test(req.headers.get(k)||""));
  if (id && req.method === "GET" && !automated && HOSTS.has(url.host) && !url.searchParams.has("qa")) {
    ctx.waitUntil(log(env.DB, req, "scan_qr", "qr_"+id, language, "/qr/"+id)
      .catch(()=>console.warn("QR counter unavailable")));
  }
  return new Response(req.method==="HEAD" ? null : html.replace('data-initial="es"', 'data-initial="'+language+'"'),{
    headers:{...noStore,"Content-Type":"text/html; charset=utf-8","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",
      "Cache-Control":"no-store, no-transform", "X-Frame-Options":"DENY",
      "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-"+scriptHash+"'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}
  });
}
let ready = false;
async function init(db) {
  if (ready) return;
  await checked(db.prepare("CREATE TABLE IF NOT EXISTS wishlist_votes (id INTEGER PRIMARY KEY AUTOINCREMENT,sku TEXT NOT NULL,action TEXT NOT NULL DEFAULT 'add',country TEXT,device TEXT,lang TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)"));
  await checked(db.prepare("CREATE TABLE IF NOT EXISTS wishlist_choices (vote_id TEXT PRIMARY KEY,sku TEXT NOT NULL,country TEXT NOT NULL,active INTEGER NOT NULL,added INTEGER NOT NULL)"));
  await checked(db.prepare("CREATE INDEX IF NOT EXISTS choices_counts ON wishlist_choices(sku,country,active,added)"));
  ready = true;
}
async function summary(db) {
  // Historical rows remain unchanged. One grouped result supplies all three totals.
  const rows = await db.prepare(`
    SELECT sku,country,MAX(0,SUM(CASE action WHEN 'add' THEN 1 WHEN 'remove' THEN -1 ELSE 0 END)) AS votes,
      SUM(CASE WHEN action='add' THEN 1 ELSE 0 END) AS clicks FROM wishlist_votes GROUP BY sku,country
    UNION ALL SELECT sku,country,SUM(active),SUM(added) FROM wishlist_choices GROUP BY sku,country`).all();
  if (!rows.results || rows.success === false) throw Error("storage");
  const totals = {}, clicks = {}, by_country = {};
  let total_votes = 0;
  for (const row of rows.results) {
    if (!SKUS.has(row.sku)) continue;
    const cc = /^[A-Z]{2}$/.test(row.country || "") ? row.country : "XX";
    const n = Number(row.votes);
    totals[row.sku] = (totals[row.sku]||0)+n;
    clicks[row.sku] = (clicks[row.sku]||0)+Number(row.clicks);
    total_votes += n;
    if (n) by_country[cc] = (by_country[cc]||0)+n;
  }
  // Retain the existing totals contract without exposing rare locations in the public API.
  const published = {};
  for (const [code,n] of Object.entries(by_country)) {
    const group = MARKETS.has(code) && n >= 10 ? code : "OTHER";
    published[group] = (published[group] || 0) + n;
  }
  return {totals,clicks,by_country:published,total_votes,updated_at:new Date().toISOString()};
}
async function wishlist(db, req, data) {
  const {sku,action,vote_id} = data;
  if (!SKUS.has(sku) || !["add","remove"].includes(action) || typeof vote_id!=="string" || !UUID.test(vote_id)) return reply(400);
  await init(db);
  // One token per selection. A remove also cancels a delayed initial request.
  const insert = "INSERT INTO wishlist_choices(vote_id,sku,country,active,added) VALUES (?,?,?,?,?) ";
  const add = action==="add" ? 1 : 0;
  const conflict = add ? "ON CONFLICT(vote_id) DO NOTHING" :
    "ON CONFLICT(vote_id) DO UPDATE SET active=0 WHERE sku=excluded.sku";
  await checked(db.prepare(insert+conflict).bind(vote_id,sku,country(req),add,add));
  const saved = await db.prepare("SELECT sku,active FROM wishlist_choices WHERE vote_id=?").bind(vote_id).first();
  if (saved?.sku!==sku || saved.active!==add) return reply(409,{error:"retired_selection"});
  const count = (await summary(db)).totals[sku]||0;
  return reply(200,{ok:true,sku,action,count});
}
async function api(req,env,url) {
  const wish = url.pathname==="/api/wishlist";
  if (!wish && (PREVIEW || url.pathname!=="/api/event")) return reply(404);
  if (wish && req.method==="GET") {
    await init(env.DB);
    return reply(200,await summary(env.DB));
  }
  if (req.method!=="POST" || (wish && !PREVIEW)) return reply(405);
  if (url.protocol!=="https:" || !HOSTS.has(url.host) || req.headers.get("Origin")!==url.origin) return reply(403);
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get("Content-Type")||"")) return reply(415);
  if (Number(req.headers.get("Content-Length"))>2048) return reply(413);
  let data;
  try {
    const reader=req.body.getReader();
    const chunks=[];
    let size=0;
    while (true) {
      const {value,done}=await reader.read();
      if (done) break;
      if ((size+=value.byteLength)>2048) { await reader.cancel(); return reply(413); }
      chunks.push(value);
    }
    data=JSON.parse(await new Blob(chunks).text());
  } catch { return reply(400); }
  if (!data || !["es","en","pt"].includes(data.lang)) return reply(400);
  if (wish) return wishlist(env.DB,req,data);
  if (!EVENTS.has(data.event)) return reply(400);
  const path=["/privacy/","/terms/","/"].includes(data.path) ? data.path : "/";
  await log(env.DB,req,data.event,TARGETS.has(data.target)?data.target:"",data.lang,path);
  return reply(204);
}

/* Private, temporary commerce rehearsal; the public catalog remains a demo.
 * The capability is randomly generated offline; only its hash is committed.
 * Require a separate verified website session as well. No order is submitted by this Worker.
 */
const TEST_DIGEST = "b7550dd8942b4650cb3d62998c339bb0e12f7a810901c110837c0ab5cba8dd5d";
const TEST_ITEMS = [
  ["Single T13","Red · no stand","59811075293350",484],
  ["T13 three-pack","Red, green and black · no stand","59811090596006",3253],
  ["Clone 8","Yellow","59811073196198",1050],
  ["Articulated character sample","Goku SSJ · personal sample","59811647848614",1305],
  ["Budget articulated sample","Option 1 · personal sample","59811695165606",662],
  ["9L3D character sample","Megumi · personal sample","59811693330598",1301],
  ["Alternative character sample","Gojo · personal sample","59811692544166",1347],
  ["9L3D character sample","Red/blue Mark · personal sample","59811694346406",1433],
];
const testMoney = cents => "$"+(cents/100).toFixed(2)+" USD";
async function fulfillmentTest(req,env,url) {
  if (PREVIEW || !HOSTS.has(url.host) || url.protocol!=="https:" ||
      !["GET","HEAD"].includes(req.method) || url.search) return reply(404);
  const access = /^\/fulfillment-test\/([A-Za-z0-9_-]{32})(?:\/continue)?\/?$/.exec(url.pathname)?.[1];
  if (!access) return reply(404);
  const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(access)))]
    .map(b=>b.toString(16).padStart(2,"0")).join("");
  if (digest !== TEST_DIGEST) return reply(404);
  const headers = new Headers(req.headers);
  headers.set("Origin",url.origin);
  headers.set("Sec-Fetch-Site","same-origin");
  headers.set("Content-Type","application/json");
  headers.set("X-M13-Account","1");
  const session = await account(new Request(url.origin+"/api/account/session",{method:"POST",headers,body:"{}"}),env.DB,env.FACEBOOK_APP_SECRET);
  const identity = session.status===200 ? await session.json().catch(()=>null) : null;
  const authorized = identity?.signedIn===true && typeof identity.email==="string" && identity.email.length>0;
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const pageHeaders = {...noStore,"Cache-Control":"private, no-store, no-transform","Content-Type":"text/html; charset=utf-8",
    "Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY",
    "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"};
  const items = authorized ? TEST_ITEMS.map(([name,variant,id,cents]) => '<article class="test-card"><div><span class="test-tag">PERSONAL TEST</span><h2>'+name+'</h2><p>'+variant+'</p><strong>'+testMoney(cents)+'</strong></div><div class="test-qty"><button type="button" data-minus="'+id+'" aria-label="Remove one '+name+'">−</button><output id="q'+id+'">0</output><button type="button" data-plus="'+id+'" aria-label="Add one '+name+'">+</button></div></article>').join("") : "";
  const javascript = authorized ? '<script nonce="'+nonce+'">('+function() {
    const cart=new Map(), by=id=>document.getElementById(id);
    const prices=new Map(JSON.parse(by("test-data").textContent).map(x=>[x[2],x[3]]));
    const update=()=>{
      let count=0,cost=0;
      for(const [id,qty] of cart){count+=qty;cost+=qty*prices.get(id);}
      by("test-count").textContent=count+" item"+(count===1?"":"s");
      by("test-subtotal").textContent="$"+(cost/100).toFixed(2)+" USD";
      by("test-checkout").disabled=count===0;
    };
    document.querySelectorAll("[data-minus],[data-plus]").forEach(button=>button.addEventListener("click",()=>{
      const id=button.dataset.plus||button.dataset.minus;
      const qty=Math.max(0,Math.min(6,(cart.get(id)||0)+(button.dataset.plus?1:-1)));
      if(qty)cart.set(id,qty);else cart.delete(id);
      by("q"+id).textContent=String(qty);update();
    }));
    by("test-checkout").addEventListener("click",()=>{
      if(!cart.size)return;
      const lines=Array.from(cart,([id,qty])=>id+":"+qty).join(",");
      location.assign("https://nmx7ht-xp.myshopify.com/cart/"+lines);
    });
    update();
  }.toString()+')();</script>' : "";
  const continuePath="/fulfillment-test/"+access+"/continue";
  const guestScript = '<script nonce="'+nonce+'">('+function(path) {
    fetch("/api/account/session",{method:"POST",headers:{"Content-Type":"application/json","X-M13-Account":"1"},body:"{}",credentials:"same-origin",cache:"no-store"})
      .then(r=>r.ok?r.json():null)
      .then(data=>{if(data?.signedIn&&data.email&&!location.pathname.endsWith("/continue"))location.replace(path);})
      .catch(()=>{});
  }.toString()+')('+JSON.stringify(continuePath)+');</script>';
  const body = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>MISIÓN13 · Private fulfillment test</title><link rel="stylesheet" href="/catalog/styles.css"><style>body{min-height:100vh}.test-main{max-width:960px;margin:auto;padding:26px 18px 72px}.test-lead{margin:16px 0 26px;color:var(--muted);max-width:68ch}.test-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,315px),1fr));gap:14px}.test-card{display:flex;flex-direction:column;justify-content:space-between;gap:18px;border:1px solid var(--border);border-radius:16px;background:var(--surface);padding:20px}.test-card h2{font-size:20px;margin:6px 0}.test-card p{color:var(--muted);margin:8px 0 14px}.test-tag{color:var(--crimson-hi);font-size:11px;letter-spacing:.12em}.test-qty{display:flex;align-items:center;gap:12px}.test-qty button{width:44px;height:44px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font-size:22px;cursor:pointer}.test-qty output{min-width:24px;text-align:center}.test-basket{margin-top:22px;padding:22px;border:1px solid var(--border-hi);border-radius:16px;background:var(--surface)}.test-basket button:disabled{opacity:.5;cursor:not-allowed}.test-home{color:var(--muted)}.test-basket p{margin:10px 0 20px}</style></head><body><div class="announce-bar">PRIVATE CHECKOUT REHEARSAL · NOT A PUBLIC STORE</div><main class="test-main"><a href="/" class="test-home">← MISIÓN13</a><h1>Fulfillment test</h1>'+
    (authorized?'<p class="test-lead">Choose one or more samples. Your basket will open the real Shopify checkout, where the shipping address, final tax and shipping charges are calculated. Only place an order if you intend to pay for it.</p><section class="test-grid" aria-label="Test products">'+items+'</section><section class="test-basket"><h2>Basket · <span id="test-count">0 items</span></h2><p>Product subtotal: <strong id="test-subtotal">$0.00 USD</strong><br>Live shipping, taxes and final prices are confirmed at Shopify checkout.</p><button class="btn btn-primary" id="test-checkout" type="button" disabled>Continue to secure checkout →</button></section><script type="application/json" nonce="'+nonce+'" id="test-data">'+JSON.stringify(TEST_ITEMS)+'</script>'+javascript
      :'<p class="test-lead">Already signed in? Continue here to load your existing session. If you are not signed in, sign in with Google first on this same website.</p><p><a class="btn btn-primary" href="'+continuePath+'">Continue after sign-in →</a></p><p><a class="btn btn-ghost" href="/?lang=en#account">Sign in to MISIÓN13 →</a></p>'+guestScript+'')+'</main></body></html>';
  return new Response(req.method==="HEAD"?null:body,{status:authorized?200:403,headers:pageHeaders});
}

// A narrow counts endpoint. Filter before using the service binding. Neither
// browser headers nor account context are forwarded with anonymous count deltas.
function eligibleOpening(req){
  const h=req.headers,ua=h.get("User-Agent")||"";
  return !!ua&&!req.cf?.botManagement?.verifiedBot&&!h.has("X-M13-QA")&&
    !/(?:^|;\s*)__Host-m13-debug=/.test(h.get("Cookie")||"")&&
    h.get("Sec-GPC")!=="1"&&!/^(1|yes)$/i.test(h.get("DNT")||"")&&
    !/bot|spider|crawl|preview|headless|facebookexternalhit|whatsapp|curl|wget|lighthouse|synthetic|monitor|pagespeed|MISI[OÓ]N13-QA|^node$|playwright|selenium|python-requests/i.test(ua)&&
    !["purpose","sec-purpose","x-purpose"].some(k=>/prefetch|prerender|preview/i.test(h.get(k)||""));
}
// Choose only from Cloudflare's edge metadata. Language, URL, currency and
// client headers must never be able to select the broader measurement mode.
function pageScope(req){
  const cc=country(req);
  // Everywhere else gets page and shopping steps only, without products,
  // language, currency or device.
  return ["US","MX","CL","PE"].includes(cc)?"page-buttons":"page-basic";
}
async function openingCounts(req,url,env){
  if(!env.STOREFRONT||!HOSTS.has(url.host)||url.protocol!=="https:"||url.search||req.method!=="POST")return reply(404);
  const h=req.headers,kind=h.get("X-M13-Opening"),mode=pageScope(req);
  // "page-buttons" is a compatible route name for catalog actions only.
  // Stop old contact summaries before reading the body or using the binding.
  const touch=TOUCH_LIVE&&kind==="button-bins-v2"&&mode==="page-buttons";
  if(kind!=="page-counts-v1"&&!touch)return reply(403);
  if(h.get("Origin")!==url.origin||h.get("Sec-Fetch-Site")!=="same-origin"||
    !eligibleOpening(req)||h.has("Cookie")||h.has("Authorization")||h.has("Content-Encoding")||
    h.has("Referer")||h.get("Content-Type")!=="application/json")return reply(403);
  if(!/^[1-9]\d{0,2}$/.test(h.get("Content-Length")||"")||Number(h.get("Content-Length"))>192)return reply(413);
  try{
    if(!req.body)return reply(400);
    const body=new Uint8Array(Number(h.get("Content-Length"))),reader=req.body.getReader();
    let n=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(n+value.length>body.length){void reader.cancel();return reply(413)}
      body.set(value,n);n+=value.length;
    }
    if(n!==body.length)return reply(400);
    const headers={"X-M13-Shop-Edition":RELEASED_SHOP,"X-M13-Opening":h.get("X-M13-Opening"),
      "Content-Type":"application/json","Content-Length":String(body.byteLength)};
    headers["X-M13-Count-Scope"]=mode;
    // Only ever added to a daily total per country. Touch totals never get it.
    if(touch)headers["X-M13-Touch"]="on";
    else headers["X-M13-Count-Country"]=country(req);
    const target=new URL(url.pathname,"https://m13-storefront.internal");
    const result=await env.STOREFRONT.fetch(new Request(target,{method:"POST",headers,body,redirect:"manual"}));
    if(url.pathname==="/api/opening-counts-qa"&&result.status===204){
      const counted=result.headers.get("X-M13-Counted");
      if(counted==="1"||counted==="0")return new Response(null,{status:204,headers:{...noStore,"X-M13-Counted":counted}});
    }
    return reply([204,400,403,404,413].includes(result.status)?result.status:503);
  }catch{return reply(503)}
}

// Exact submitted searches from every country. The text stays in a small body:
// it is never put in a URL, header, log line or reply. No cookie, address,
// country or browser detail is forwarded with it.
async function searchDemand(req,url,env){
  const qa=url.pathname==="/api/search-demand-qa",h=req.headers,limit=512;
  if(!env.STOREFRONT||!HOSTS.has(url.host)||url.protocol!=="https:"||url.search||req.method!=="POST"||!(SEARCH_LIVE||qa))return reply(404);
  if(h.get("Origin")!==url.origin||(h.has("Sec-Fetch-Site")&&h.get("Sec-Fetch-Site")!=="same-origin")||
    !eligibleOpening(req)||h.has("Cookie")||h.has("Authorization")||h.has("Content-Encoding")||h.has("Referer")||
    h.get("Content-Type")!=="application/json"||h.get("X-M13-Search")!=="submit-v1")return reply(403);
  if(Number(h.get("Content-Length"))>limit)return reply(413);
  try{
    if(!req.body)return reply(400);
    const buffer=new Uint8Array(limit),reader=req.body.getReader();
    let n=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(n+value.length>limit){void reader.cancel();return reply(413)}
      buffer.set(value,n);n+=value.length;
    }
    if(!n)return reply(400);
    const result=await env.STOREFRONT.fetch(new Request(new URL(url.pathname,"https://m13-storefront.internal"),{method:"POST",
      headers:{"X-M13-Shop-Edition":RELEASED_SHOP,"X-M13-Search":"submit-v1","Content-Type":"application/json","Content-Length":String(n)},
      body:buffer.slice(0,n),redirect:"manual"}));
    return reply([204,400,403,404,413].includes(result.status)?result.status:503);
  }catch{return reply(503)}
}

export default {
  async fetch(req,env,ctx) {
    const url=new URL(req.url);
    if(url.pathname==="/api/opening-counts"||url.pathname==="/api/opening-counts-qa")return openingCounts(req,url,env);
    if(url.pathname==="/api/search-demand"||url.pathname==="/api/search-demand-qa")return searchDemand(req,url,env);
    if(env.STOREFRONT&&HOSTS.has(url.host)&&!url.search&&(/^\/api\/member\/(session|register|login|logout|challenge|google|button\/(en|es|pt))$/.test(url.pathname)||url.pathname==="/account-member-google.js")){
      const target=new URL(url.pathname,"https://m13-storefront.internal");
      const headers=new Headers({"X-M13-Account-Origin":url.origin,"CF-Connecting-IP":req.headers.get("CF-Connecting-IP")||"unknown"});
      for(const key of ["Origin","Cookie","Sec-Fetch-Site","Sec-Fetch-Dest","X-M13-Account","Content-Type","Content-Length"])if(req.headers.has(key))headers.set(key,req.headers.get(key));
      return env.STOREFRONT.fetch(new Request(target,{method:req.method,headers,body:["GET","HEAD"].includes(req.method)?null:req.body,redirect:"manual"}));
    }
    // Send only a same-origin bag to the service. No account tokens, cookies,
    // client-supplied routing headers or buyer details enter this path.
    if(env.STOREFRONT&&HOSTS.has(url.host)&&url.pathname==="/api/selected-bag"){
      const fail=status=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
      if(req.method!=="POST")return fail(405);
      if(url.search||url.protocol!=="https:"||req.headers.get("Origin")!==url.origin||
          (req.headers.has("Sec-Fetch-Site")&&req.headers.get("Sec-Fetch-Site")!=="same-origin"))return fail(403);
      if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get("Content-Type")||""))return fail(415);
      if(!req.body||Number(req.headers.get("Content-Length"))>12288)return fail(413);
      const headers=new Headers({"X-M13-Shop-Edition":RELEASED_SHOP,"X-M13-Component-Guard":"v1","Origin":url.origin,
        "Content-Type":"application/json","Sec-Fetch-Site":"same-origin"});
      return env.STOREFRONT.fetch(new Request("https://m13-storefront.internal/api/selected-bag",
        {method:"POST",headers,body:req.body,duplex:"half",redirect:"manual"}));
    }
    if(env.STOREFRONT&&HOSTS.has(url.host)&&(["/","/index.html","/catalog/","/try/shopify"].includes(url.pathname)||url.pathname.startsWith("/shop-assets/"))){
      const p=url.pathname.startsWith("/shop-assets/")?url.pathname.replace("/shop-assets/","/assets/"):url.pathname==="/catalog/"?"/":url.pathname;
      const target=new URL(p+url.search,"https://m13-storefront.internal");
      // Select the released shop on the service binding only. The browser
      // cannot request another edition, preview identity or unpublished pages.
      const headers=new Headers({"Accept-Language":req.headers.get("Accept-Language")||"","X-M13-Country":country(req),"X-M13-Shop-Edition":RELEASED_SHOP});
      // Select the public collection on the service binding, never from a browser header or query.
      if(p!=="/try/shopify")headers.set("X-M13-Gifts","collection-v1");
      if(["/","/index.html"].includes(p)&&req.method==="GET"&&url.protocol==="https:"&&eligibleOpening(req)){
        headers.set("X-M13-Opening",pageScope(req));
        if(TOUCH_LIVE&&pageScope(req)==="page-buttons")headers.set("X-M13-Touch","on");
      }
      const searchQA=url.searchParams.get("qa")==="1"&&url.searchParams.get("introQA")==="1";
      if(["/","/index.html"].includes(p)&&req.method==="GET"&&url.protocol==="https:"&&(SEARCH_LIVE||searchQA)&&eligibleOpening(req))
        headers.set("X-M13-Search","submit-v1");
      const r=await env.STOREFRONT.fetch(new Request(target,{method:req.method,headers,redirect:"manual"}));
      if(["/","/index.html","/catalog/"].includes(url.pathname)&&req.method==="GET"&&r.headers.get("Content-Type")?.includes("text/html")){
        return new Response((await r.text()).replaceAll("/assets/","/shop-assets/"),{status:r.status,headers:r.headers});
      }
      return r;
    }
    if (url.pathname.startsWith("/fulfillment-test")) return fulfillmentTest(req,env,url);
    if (url.pathname.startsWith("/private-testing")) return privateDemo(req,url);
    if (url.pathname==="/previous-wishlist") return previousList(req,url);
    if (url.pathname.startsWith("/api/launch/")) return join(req,env);
    if (url.pathname.startsWith("/api/account/")) return account(req,env.DB,env.FACEBOOK_APP_SECRET);
    if (url.pathname==="/catalog/" && ["GET","HEAD"].includes(req.method)) {
      return previewHome(req,env,url,"/catalog/");
    }
    if (url.pathname.startsWith("/api/")) {
      try { return await api(req,env,url); }
      catch { console.warn("API storage unavailable"); return reply(503,{error:"storage_unavailable"}); }
    }
    if (!PREVIEW && /^\/qr(?:\/|$)/.test(url.pathname)) {
      const route=url.pathname.match(/^\/qr(?:\/([1-6]))?\/?$/);
      if (!route) {
        if (!["GET","HEAD"].includes(req.method)) return reply(404);
        // A damaged or old print should still lead back to the brand, without logging a scan.
        const page = await env.ASSETS.fetch(new Request(new URL("/404",url.origin)));
        if (page.status !== 200 || !page.headers.get("Content-Type")?.includes("text/html")) return reply(404);
        return new Response(req.method === "HEAD" ? null : page.body, {status:404,headers:{
          ...noStore, "Cache-Control":"no-store, no-transform", "Content-Type":"text/html; charset=utf-8",
          "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff", "X-Frame-Options":"DENY",
          "Permissions-Policy":"geolocation=(), camera=(), microphone=()",
          "Content-Security-Policy":"default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
        }});
      }
      return collector(req,env,ctx,url,route[1]);
    }
    const redirect = oldShopLink(req,url);
    if (redirect) return redirect;
    if (PREVIEW && ["/","/index.html"].includes(url.pathname) && ["GET","HEAD"].includes(req.method)) {
      return previewHome(req,env,url);
    }
    const asset=await env.ASSETS.fetch(req);
    if (!PREVIEW) return asset;
    const response=new Response(asset.body,asset);
    response.headers.set("X-Robots-Tag","noindex, nofollow");
    return response;
  }
};
