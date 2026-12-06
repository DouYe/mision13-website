/**
 * MISIÓN13 — Cloudflare Worker (Static Assets + Privacy-Safe First-Party Event Logger)
 * - Normal HTML/CSS/JS/image requests are served directly by Cloudflare Static Assets (0 Worker CPU).
 * - Only /api/* routes invoke this Worker (via run_worker_first: ["/api/*"]).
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
  "click_email"
]);

const ALLOWED_ORIGINS = new Set([
  "https://mision13.com",
  "https://www.mision13.com",
  "https://mision13-website.mision13.workers.dev"
]);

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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/event") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204 });
      }
      if (request.method !== "POST") {
        return new Response(null, { status: 405 });
      }

      const origin = request.headers.get("Origin");
      if (origin && !ALLOWED_ORIGINS.has(origin)) {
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
        headers: { "Cache-Control": "no-store" }
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return new Response("Not Found", { status: 404 });
    }

    return env.ASSETS.fetch(request);
  }
};
