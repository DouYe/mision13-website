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

test("Squad 6 permanent $79.99 hierarchy, non-toggleable synthetic email auth, 12 visible New Arrivals, and expiry math", () => {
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

  // Squad 6 permanent $79.99 cheaper than Boss Vault $129.99 and eligible in USD/EUR/PEN/CLP (held in MXN)
  const squad6 = data.products.find(p => p.id === "pack-squad-6");
  const vault = data.products.find(p => p.id === "pack-boss-vault");
  assert.equal(squad6.regular.USD, 79.99);
  assert.ok(squad6.regular.USD < vault.regular.USD);
  assert.deepEqual(squad6.promoMarkets, ["USD", "EUR", "PEN", "CLP"]);

  // Non-toggleable confirmed pill (NO clickable Active toggle button anywhere!)
  assert.doesNotMatch(html, /data-toggle-signup/);
  assert.doesNotMatch(html, /signup-active-btn/);
  assert.match(html, /signup-confirmed-pill/);
  assert.match(html, /id="demo-email-input"/);
  assert.deepEqual(data.testIdentities.map(t => t.addr), ["new@mision13.com", "pending@mision13.com", "used@mision13.com"]);

  // 12 visible rights-safe New Arrivals in default collection & New arrivals nav tab
  assert.equal(data.newArrivals.length, 12);
  assert.equal(data.rightsPendingCount, 5);
  assert.ok(data.newArrivals.some(n => n.id === "new-random-6pack" && n.priceLabel.en.includes("$79.99")));
  assert.ok(data.newArrivals.some(n => n.id === "new-robot-keychain" && n.priceLabel.en.includes("$7.99") && n.priceLabel.en.includes("$9.99")));
  assert.ok(data.newArrivals.some(n => n.id === "new-transform-kit"));
  assert.ok(data.newArrivals.some(n => n.id === "new-arcane-sorcerer"));
  assert.ok(data.newArrivals.some(n => n.id === "new-crimson-pyromancer"));
  assert.ok(data.newArrivals.some(n => n.id === "new-fantasy-5pack"));

  const roundM = (v, d) => {
    const f = 10 ** d;
    return Math.round((v + Number.EPSILON) * f) / f;
  };
  const evalAt = (prodId, cur, iso, emailQual = false) => {
    const prod = data.products.find(p => p.id === prodId);
    const ms = Date.parse(iso);
    const dec = data.markets[cur].dec;
    const reg = prod.regular[cur];
    if (!prod.promoMarkets.includes(cur)) return reg;
    const active = data.events.filter(e => ms >= Date.parse(e.startUtc) && ms < Date.parse(e.endUtc));
    if (!active.length) return reg;
    let off = 0;
    for (const ev of active) off = roundM(off + roundM(reg * (ev.pct / 100), dec), dec);
    if (emailQual) off = roundM(off + roundM(reg * (data.emailSignupPct / 100), dec), dec);
    return roundM(reg - off, dec);
  };

  // Pre-launch = regular even with qualifying email
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T18:40:59Z", true), 23.99);
  assert.equal(evalAt("pack-squad-6", "USD", "2026-12-27T18:40:59Z", true), 79.99);
  // Active 7d window (-25% normal / -30% qualifying verified email)
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T19:01:00Z", false), 17.99);
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T19:01:00Z", true), 16.79);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-27T19:01:00Z", false), 37.49);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-27T19:01:00Z", true), 34.99);
  assert.equal(evalAt("pack-squad-6", "USD", "2026-12-27T19:01:00Z", false), 59.99);
  assert.equal(evalAt("pack-squad-6", "USD", "2026-12-27T19:01:00Z", true), 55.99);
  // Squad 6 stays strictly cheaper than Boss Vault in all active states
  assert.ok(evalAt("pack-squad-6", "USD", "2026-12-27T19:01:00Z", false) < evalAt("pack-boss-vault", "USD", "2026-12-27T19:01:00Z", false));
  assert.ok(evalAt("pack-squad-6", "USD", "2026-12-27T19:01:00Z", true) < evalAt("pack-boss-vault", "USD", "2026-12-27T19:01:00Z", true));
  // MXN still held at regular
  assert.equal(evalAt("pack-squad-6", "MXN", "2026-12-27T19:01:00Z", true), 1599);
  assert.equal(evalAt("squad-base", "MXN", "2026-12-27T19:01:00Z", true), 479);
  // Exact expiry boundaries
  assert.equal(evalAt("pack-squad-6", "USD", "2027-01-03T18:40:59Z", false), 59.99);
  assert.equal(evalAt("pack-squad-6", "USD", "2027-01-03T18:41:00Z", false), 71.99);
  assert.equal(evalAt("pack-squad-6", "USD", "2027-01-03T19:00:00Z", true), 79.99);
});

test("functional sandbox checkout supports all 5 markets without forms, live auth calls or real charges", () => {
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
});
