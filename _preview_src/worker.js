/**
 * MISIÓN13 Preview Worker — Serves website_preview Static Assets with X-Robots-Tag: noindex
 * + Live D1-Backed Wishlist Telemetry API (/api/wishlist) for upcoming catalog demand voting!
 */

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
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/wishlist") {
      const headers = {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow"
      };
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers });
      }
      if (!env.DB) {
        return new Response(JSON.stringify({ totals: {}, clicks: {}, total_votes: 0, note: "no_db" }), {
          status: 200,
          headers
        });
      }
      await ensureWishlistTable(env.DB);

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
          JSON.stringify({ totals, clicks, total_votes: totalVotes, by_country: byCountry, updated_at: new Date().toISOString() }),
          { status: 200, headers }
        );
      }

      if (request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "bad_json" }), { status: 400, headers });
        }
        const sku = cleanStr(body && body.sku, 48);
        if (!/^[a-zA-Z0-9_-]{2,48}$/.test(sku)) {
          return new Response(JSON.stringify({ error: "invalid_sku" }), { status: 400, headers });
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
          { status: 200, headers }
        );
      }
      return new Response(null, { status: 405, headers });
    }

    const resp = await env.ASSETS.fetch(request);
    const out = new Response(resp.body, resp);
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return out;
  }
};
