/**
 * MISIÓN13 — Cloudflare Worker (Static Assets + D1 Analytics + Wishlist Telemetry + /qr Collector Pass)
 * - Normal HTML/CSS/JS/image requests are served directly by Cloudflare Static Assets (0 Worker CPU).
 * - /api/* and /qr* invoke this Worker (via run_worker_first: ["/api/*", "/qr", "/qr/*"]).
 * - Zero cookies, zero IP addresses, zero raw User-Agent strings, zero PII (100% COPPA-safe).
 */

const ALLOWED_EVENTS = new Set([
  "page_view",
  "click_youtube",
  "click_tiktok",
  "click_instagram",
  "click_episode",
  "select_squad",
  "switch_language",
  "open_faq",
  "click_email",
  "scan_qr",
  "wishlist_vote",
  "click_whatsapp_share"
]);

const ALLOWED_ORIGINS = new Set([
  "https://mision13.com",
  "https://www.mision13.com",
  "https://preview.mision13.com",
  "https://mision13-website.mision13.workers.dev",
  "https://mision13-preview.mision13.workers.dev"
]);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return true;
  return false;
}

function corsHeaders(origin) {
  const h = {
    "Cache-Control": "no-store",
    "Vary": "Origin"
  };
  if (origin && isAllowedOrigin(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return h;
}

function detectDevice(ua) {
  const s = (ua || "").toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(s)) return "tablet";
  if (/mobi|android|iphone|ipod/.test(s)) return "mobile";
  return "desktop";
}

function cleanStr(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

let wishlistTableReady = false;
async function ensureWishlistTable(db) {
  if (wishlistTableReady || !db) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS wishlist_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sku TEXT NOT NULL,
        action TEXT NOT NULL DEFAULT 'add',
        country TEXT,
        device TEXT,
        lang TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`
    )
    .run();
  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_wishlist_sku ON wishlist_votes (sku)`)
    .run();
  wishlistTableReady = true;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    // 1. Dynamic Collector Card QR Router: /qr and /qr/1 .. /qr/6
    if (url.pathname === "/qr" || /^\/qr\/[1-6]\/?$/.test(url.pathname)) {
      const m = url.pathname.match(/^\/qr\/([1-6])\/?$/);
      const cardId = m ? `qr_${m[1]}` : "qr_root";
      const country = cleanStr((request.cf && request.cf.country) || "", 8).toUpperCase();
      const device = detectDevice(request.headers.get("User-Agent"));
      if (env.DB) {
        ctx.waitUntil(
          env.DB.prepare(
            "INSERT INTO events (event, target, lang, path, country, device, referrer_host) VALUES (?, ?, ?, ?, ?, ?, ?)"
          )
            .bind("scan_qr", cardId, "es", url.pathname, country, device, "qr_card")
            .run()
            .catch(() => {})
        );
      }
      const qrAssetUrl = new URL("/qr/", url.origin);
      const assetRes = await env.ASSETS.fetch(
        new Request(qrAssetUrl.toString(), { method: request.method, headers: request.headers })
      );
      const outHeaders = new Headers(assetRes.headers);
      outHeaders.delete("Location");
      outHeaders.set("Cache-Control", "no-store");
      return new Response(assetRes.body, {
        status: assetRes.status >= 300 && assetRes.status < 400 ? 200 : assetRes.status,
        headers: outHeaders
      });
    }

    // 2. Live In-Development Catalog Wishlist Vote API (D1-backed, zero PII)
    if (url.pathname === "/api/wishlist") {
      if (origin && !isAllowedOrigin(origin)) {
        return new Response(JSON.stringify({ error: "Forbidden origin" }), {
          status: 403,
          headers: { "Content-Type": "application/json" }
        });
      }
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders(origin) });
      }
      if (!env.DB) {
        return new Response(JSON.stringify({ totals: {}, clicks: {}, total_votes: 0, note: "no_db" }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
        });
      }

      try {
        await ensureWishlistTable(env.DB);
      } catch (e) {
        return new Response(JSON.stringify({ error: "db_init_failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
        });
      }

      if (request.method === "GET") {
        const rowsRes = await env.DB.prepare(
          `SELECT sku,
                  MAX(0, SUM(CASE WHEN action = 'add' THEN 1 WHEN action = 'remove' THEN -1 ELSE 0 END)) AS votes,
                  SUM(CASE WHEN action = 'add' THEN 1 ELSE 0 END) AS total_clicks
           FROM wishlist_votes
           GROUP BY sku
           ORDER BY votes DESC, total_clicks DESC`
        ).all();

        const countryRes = await env.DB.prepare(
          `SELECT country,
                  SUM(CASE WHEN action = 'add' THEN 1 WHEN action = 'remove' THEN -1 ELSE 0 END) AS net_votes
           FROM wishlist_votes
           WHERE country != ''
           GROUP BY country
           HAVING net_votes > 0
           ORDER BY net_votes DESC
           LIMIT 15`
        ).all();

        const totals = {};
        const clicks = {};
        let totalVotes = 0;
        for (const r of rowsRes.results || []) {
          const v = Number(r.votes) || 0;
          totals[r.sku] = v;
          clicks[r.sku] = Number(r.total_clicks) || 0;
          totalVotes += v;
        }
        const byCountry = {};
        for (const r of countryRes.results || []) {
          byCountry[r.country] = Number(r.net_votes) || 0;
        }
        return new Response(
          JSON.stringify({
            totals,
            clicks,
            total_votes: totalVotes,
            by_country: byCountry,
            updated_at: new Date().toISOString()
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
          }
        );
      }

      if (request.method === "POST") {
        const contentLength = Number(request.headers.get("Content-Length") || "0");
        if (contentLength > 2048) {
          return new Response(null, { status: 413, headers: corsHeaders(origin) });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "bad_json" }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
          });
        }
        const sku = cleanStr(body && body.sku, 48);
        if (!/^[a-zA-Z0-9_-]{2,48}$/.test(sku)) {
          return new Response(JSON.stringify({ error: "invalid_sku" }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
          });
        }
        const action = body && body.action === "remove" ? "remove" : "add";
        const lang = cleanStr(body && body.lang, 10).toLowerCase();
        const country = cleanStr((request.cf && request.cf.country) || "", 8).toUpperCase();
        const device = detectDevice(request.headers.get("User-Agent"));

        await env.DB.prepare(
          "INSERT INTO wishlist_votes (sku, action, country, device, lang) VALUES (?, ?, ?, ?, ?)"
        )
          .bind(sku, action, country, device, lang)
          .run();

        const cntRow = await env.DB.prepare(
          `SELECT MAX(0, SUM(CASE WHEN action = 'add' THEN 1 WHEN action = 'remove' THEN -1 ELSE 0 END)) AS votes
           FROM wishlist_votes WHERE sku = ?`
        )
          .bind(sku)
          .first();

        return new Response(
          JSON.stringify({ ok: true, sku, action, count: Number(cntRow && cntRow.votes) || 0 }),
          {
            status: 200,
            headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
          }
        );
      }

      return new Response(null, { status: 405, headers: corsHeaders(origin) });
    }

    // 3. First-Party Event Logger (/api/event)
    if (url.pathname === "/api/event") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders(origin) });
      }
      if (request.method !== "POST") {
        return new Response(null, { status: 405, headers: corsHeaders(origin) });
      }
      if (origin && !isAllowedOrigin(origin)) {
        return new Response(null, { status: 403 });
      }

      const contentLength = Number(request.headers.get("Content-Length") || "0");
      if (contentLength > 2048) {
        return new Response(null, { status: 413 });
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return new Response(null, { status: 400 });
      }

      const eventName = cleanStr(body && body.event, 64);
      if (!ALLOWED_EVENTS.has(eventName)) {
        return new Response(null, { status: 400 });
      }

      const target = cleanStr(body && body.target, 100);
      const lang = cleanStr(body && body.lang, 10).toLowerCase();
      const path = cleanStr(body && body.path, 120) || "/";
      const referrerHost = cleanStr(body && body.referrer_host, 100).toLowerCase();
      const country = cleanStr((request.cf && request.cf.country) || "", 8).toUpperCase();
      const device = detectDevice(request.headers.get("User-Agent"));

      if (env.DB) {
        ctx.waitUntil(
          env.DB.prepare(
            "INSERT INTO events (event, target, lang, path, country, device, referrer_host) VALUES (?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(eventName, target, lang, path, country, device, referrerHost)
            .run()
            .catch(() => {})
        );
      }

      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return new Response("Not Found", { status: 404 });
    }

    return env.ASSETS.fetch(request);
  }
};
