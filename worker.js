import {join} from "./launch.mjs";
import {account} from "./account.mjs";
// The main site keeps hearts in the browser. Only the preview host accepts wishlist votes.
const PREVIEW = false;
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
    .find(v => v && /^(es|en)(-[a-z]{2}|-\d{3})?$/i.test(v));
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
  const language = ["en","es"].includes(lang) ? lang : /^en\b/i.test(first) ? "en" : "es";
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
  if (!data || !["es","en"].includes(data.lang)) return reply(400);
  if (wish) return wishlist(env.DB,req,data);
  if (!EVENTS.has(data.event)) return reply(400);
  const path=["/privacy/","/terms/","/"].includes(data.path) ? data.path : "/";
  await log(env.DB,req,data.event,TARGETS.has(data.target)?data.target:"",data.lang,path);
  return reply(204);
}
export default {
  async fetch(req,env,ctx) {
    const url=new URL(req.url);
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
