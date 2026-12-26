import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync, readFileSync} from "node:fs";
import worker from "../../worker.js";
import preview from "../../_preview_src/worker.js";
import {renderDemoHtml} from "../../private-demo.mjs";

const read = p => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const env = {ASSETS: {fetch: async () => new Response("missing", {status: 404})}};

test("unlisted private-testing route fails closed with 404 + noindex on missing, wrong, non-GET or preview requests", async () => {
  const badUrls = [
    ["GET", "https://mision13.com/private-testing"],
    ["GET", "https://mision13.com/private-testing/"],
    ["GET", "https://mision13.com/private-testing/short"],
    ["GET", "https://mision13.com/private-testing/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],
    ["GET", "https://mision13.com/private-testing/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/extra"],
    ["POST", "https://mision13.com/private-testing/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],
    ["GET", "http://mision13.com/private-testing/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],
    ["GET", "https://example.com/private-testing/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],
  ];
  for (const [method, u] of badUrls) {
    const res = await worker.fetch(new Request(u, {method}), env, {});
    assert.equal(res.status, 404, method + " " + u);
    assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/i);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
  }
  const prevRes = await preview.fetch(new Request("https://preview.mision13.com/private-testing/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"), env, {});
  assert.equal(prevRes.status, 404);
});

test("private-demo HTML and module strictly exclude internal supplier, order, account, IP-sample and live-checkout leakage", () => {
  const src = read("private-demo.mjs");
  const html = renderDemoHtml("testnonce123");
  assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">/);
  assert.match(src, /connect-src 'none'/);
  assert.match(src, /form-action 'none'/);
  assert.match(src, /img-src 'self'/);
  assert.match(src, /X-Robots-Tag": ROBOTS/);

  const forbidden = [
    /myshopify/i,
    /shopify\.com/i,
    /nmx7ht/i,
    /JM64ZHH4JSK7/i,
    /\bSUP-\d+/i,
    /\bDSers\b/i,
    /aliexpress/i,
    /alibaba/i,
    /\b1688\b/,
    /nextsmartship/i,
    /\bNSS\b/,
    /suteng/i,
    /winona/i,
    /M13-1001/i,
    /shinigami/i,
    /\bgoku\b/i,
    /\bgojo\b/i,
    /\bmegumi\b/i,
    /landedUsd/i,
    /marginPct/i,
    /\bCOGS\b/,
    /admin\.shopify/i,
    /127\.0\.0\.1/,
    /localhost/i,
    /honkwan/i,
    /23dream/i,
    /<\s*form\b/i,
    /<\s*input\b/i,
    /type\s*=\s*["']?email/i,
    /\/discount\//i,
    /[?&]discount=/i,
    /Christmas Day/i,
    /\bNavidad\b/i,
    /https?:\/\/(?!mision13\.com|www\.mision13\.com)/i,
  ];
  for (const rx of forbidden) {
    assert.doesNotMatch(src, rx, "Source leaked forbidden pattern: " + rx);
    assert.doesNotMatch(html, rx, "HTML leaked forbidden pattern: " + rx);
  }
});

test("public pages, sitemap and robots.txt never link or disclose private-testing", () => {
  for (const file of ["index.html", "catalog/index.html", "sitemap.xml", "robots.txt", "privacy/index.html", "terms/index.html"]) {
    const content = read(file);
    assert.doesNotMatch(content, /private-testing/i, file + " must not mention private-testing");
  }
});

test("every media reference in private-demo resolves to a cleared first-party catalog asset", () => {
  const html = renderDemoHtml("testnonce123");
  const refs = new Set([...html.matchAll(/\/catalog\/assets\/[A-Za-z0-9._/-]+/g)].map(m => m[0]));
  assert.ok(refs.size >= 20, "Expected cleared first-party assets");
  for (const ref of refs) {
    const rel = "_preview_src/" + ref.replace(/^\/catalog\//, "");
    const abs = new URL("../../" + rel, import.meta.url);
    assert.ok(existsSync(abs), "Missing cleared asset on disk: " + rel);
  }
});

test("combined #3+#5 uniform 7-day additive order discounts (-15% + -10% = -25%, optional -5% signup = -30%) and exact expiry/mixed-basket math", () => {
  const html = renderDemoHtml("testnonce123");
  const match = html.match(/id="demo-data">([\s\S]+?)<\/script>/);
  assert.ok(match, "Missing demo-data JSON");
  const data = JSON.parse(match[1]);

  // Fixed exact 7-day duration (604,800,000 ms) for both events
  const SEVEN_DAYS = 7 * 24 * 3600 * 1000;
  assert.equal(data.events.length, 2);
  for (const ev of data.events) {
    assert.equal(Date.parse(ev.endUtc) - Date.parse(ev.startUtc), SEVEN_DAYS, ev.id + " must be exact 7d");
  }
  assert.deepEqual(data.events.map(e => [e.id, e.pct]), [["launch_drop", 15], ["new_year_eve", 10]]);
  assert.equal(data.emailSignupPct, 5);
  assert.equal(data.defaultPresetId, "sim_7d");
  assert.equal(data.presets[0].id, "sim_7d");
  assert.equal(data.presets[1].id, "live");
  assert.equal(data.presets[1].utc, null);

  // Combined #3+#5 markup classes & zero old -10% email copy
  assert.match(html, /class="ct-table"/);
  assert.match(html, /class="final-frame"/);
  assert.match(html, /signup-cta-btn/);
  assert.match(html, /signup-active-btn/);
  assert.doesNotMatch(html, /−35%|-35%/);

  const roundM = (v, d) => {
    const f = 10 ** d;
    return Math.round((v + Number.EPSILON) * f) / f;
  };
  const evalAt = (prodId, cur, iso, emailOn = false) => {
    const prod = data.products.find(p => p.id === prodId);
    const ms = Date.parse(iso);
    const dec = data.markets[cur].dec;
    const reg = prod.regular[cur];
    if (!prod.promoMarkets.includes(cur)) return reg;
    const active = data.events.filter(e => ms >= Date.parse(e.startUtc) && ms < Date.parse(e.endUtc));
    if (!active.length) return reg;
    let off = 0;
    for (const ev of active) off = roundM(off + roundM(reg * (ev.pct / 100), dec), dec);
    if (emailOn) off = roundM(off + roundM(reg * (data.emailSignupPct / 100), dec), dec);
    return roundM(reg - off, dec);
  };

  // Pre-launch (live clock before Dec 27 18:41Z) = exact regular price even if email toggled
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T18:40:59Z", true), 23.99);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-27T18:40:59Z", true), 49.99);
  // Both 7-day additive windows active (default sim_7d 2026-12-27T19:01:00Z) = exact -25%
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T19:01:00Z", false), 17.99);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-27T19:01:00Z", false), 37.49);
  assert.equal(evalAt("pack-duo-base-13", "USD", "2026-12-27T19:01:00Z", false), 29.99);
  // Optional -5% email signup = exact -30% ONLY when active
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T19:01:00Z", true), 16.79);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-27T19:01:00Z", true), 34.99);
  assert.equal(evalAt("pack-duo-base-13", "USD", "2026-12-27T19:01:00Z", true), 27.99);
  // Zero Base 13 x2 shipping cliff at -30%: 2 * 16.79 = 33.58 >= 33 free shipping!
  assert.ok(roundM(16.79 * 2, 2) >= data.markets.USD.threshold);
  // Excluded SKU (Squad 6 US) & excluded market (MXN) remain exact regular even with signup ON
  assert.equal(evalAt("pack-squad-6", "USD", "2026-12-27T19:01:00Z", true), 94.99);
  assert.equal(evalAt("squad-base", "MXN", "2026-12-27T19:01:00Z", true), 479);
  // CLP now eligible across all 11 SKUs at -25% and -30% (>= 20% margin)
  assert.equal(evalAt("squad-base", "CLP", "2026-12-27T19:01:00Z", false), 17242);
  assert.equal(evalAt("squad-base", "CLP", "2026-12-27T19:01:00Z", true), 16092);
  // Exact expiry boundaries (+/- 1s): Launch ends 2027-01-03T18:41:00Z -> New Year -10% (-15% w/ signup)
  assert.equal(evalAt("squad-base", "USD", "2027-01-03T18:40:59Z", false), 17.99);
  assert.equal(evalAt("squad-base", "USD", "2027-01-03T18:41:00Z", false), 21.59);
  assert.equal(evalAt("squad-base", "USD", "2027-01-03T18:41:00Z", true), 20.39);
  // New Year ends 2027-01-03T19:00:00Z -> clean reversion to exact Regular price
  assert.equal(evalAt("squad-base", "USD", "2027-01-03T18:59:59Z", false), 21.59);
  assert.equal(evalAt("squad-base", "USD", "2027-01-03T19:00:00Z", true), 23.99);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2027-01-03T19:00:00Z", true), 49.99);
});

test("functional sandbox checkout supports all 5 markets without forms, PII fields, network calls or real charges", () => {
  const html = renderDemoHtml("testnonce123");
  const match = html.match(/id="demo-data">([\s\S]+?)<\/script>/);
  const data = JSON.parse(match[1]);
  for (const code of ["USD", "MXN", "EUR", "CLP", "PEN"]) {
    assert.ok(data.markets[code].sampleAddr.es && data.markets[code].sampleAddr.en);
    assert.ok(data.markets[code].eta.es && data.markets[code].eta.en);
  }
  assert.match(html, /SANDBOX-DEMO-/);
  assert.match(html, /sb-start-btn/);
  assert.match(html, /sb-place-btn/);
  assert.match(html, /cart-email-toggle/);
});
