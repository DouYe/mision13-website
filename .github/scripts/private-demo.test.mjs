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

test("embedded preview campaign calendar preserves exact UTC schedule, compounded Product->Order math and zero shipping cliffs", () => {
  const html = renderDemoHtml("testnonce123");
  const match = html.match(/id="demo-data">([\s\S]+?)<\/script>/);
  assert.ok(match, "Missing demo-data JSON");
  const data = JSON.parse(match[1]);

  assert.equal(data.launchTargetUtc, "2026-12-27T18:41:00Z");
  assert.deepEqual(data.events.map(e => [e.id, e.kind, e.startUtc, e.endUtc]), [
    ["launch_drop", "product", "2026-12-27T18:41:00Z", "2026-12-30T07:59:59Z"],
    ["new_year_eve", "order", "2026-12-29T08:00:00Z", "2027-01-02T07:59:59Z"],
    ["fresh_start_2027", "product", "2027-01-02T08:00:00Z", "2027-01-06T07:59:59Z"],
  ]);

  const roundM = (v, d) => {
    const f = 10 ** d;
    return Math.round((v + Number.EPSILON) * f) / f;
  };
  const evalAt = (prodId, cur, iso) => {
    const prod = data.products.find(p => p.id === prodId);
    const ms = Date.parse(iso);
    const dec = data.markets[cur].dec;
    let run = prod.regular[cur];
    const active = data.events.filter(e => ms >= Date.parse(e.startUtc) && ms <= Date.parse(e.endUtc));
    for (const ev of [...active.filter(e => e.kind === "product"), ...active.filter(e => e.kind === "order")]) {
      const pct = prod.rates[cur][ev.id] || 0;
      if (pct > 0) run = roundM(run * (1 - pct / 100), dec);
    }
    return run;
  };

  // Default initial state MUST be clearly labeled simulated Dec 29 overlapping window (no extra tap)
  assert.equal(data.defaultPresetId, "overlap");
  assert.equal(data.presets[0].id, "overlap");
  assert.equal(data.presets[0].utc, "2026-12-29T18:00:00Z");
  assert.equal(data.presets[1].id, "live");
  assert.equal(data.presets[1].utc, null);
  assert.equal(data.products[0].id, "squad-base");
  assert.equal(data.products[1].id, "pack-trio-rgb");

  // Pre-launch (live clock before Dec 27 18:41Z) = exact regular price
  assert.equal(evalAt("squad-base", "USD", "2026-12-27T18:40:59Z"), 23.99);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-27T18:40:59Z"), 49.99);
  // Launch only = Product 15% off Base 13 -> $20.39; 12% off RGB Trio -> $43.99
  assert.equal(evalAt("squad-base", "USD", "2026-12-28T18:00:00Z"), 20.39);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-28T18:00:00Z"), 43.99);
  // 2-promo overlap (Dec 29): Base 13 $23.99 -> $20.39 (-15%) -> $17.99 (-11.77%), RGB Trio $49.99 -> $43.99 (-12%) -> $39.99 (-9.1%)
  assert.equal(evalAt("squad-base", "USD", "2026-12-29T18:00:00Z"), 17.99);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2026-12-29T18:00:00Z"), 39.99);
  // Exact expiry boundaries (+/- 1s)
  assert.equal(evalAt("squad-base", "USD", "2026-12-30T07:59:59Z"), 17.99);
  assert.equal(evalAt("squad-base", "USD", "2026-12-30T08:00:00Z"), 21.17); // New Year Order 11.77% only
  assert.equal(evalAt("squad-base", "USD", "2027-01-02T07:59:59Z"), 21.17);
  assert.equal(evalAt("squad-base", "USD", "2027-01-02T08:00:00Z"), 22.55); // Fresh Start Product 6% only
  assert.equal(evalAt("squad-base", "USD", "2027-01-06T07:59:59Z"), 22.55);
  // Zero shipping cliff on $33 threshold items during peak overlap
  assert.equal(evalAt("pack-duo-base-13", "USD", "2026-12-29T18:00:00Z"), 33.99);
  assert.ok(evalAt("filo-oscuro", "USD", "2026-12-29T18:00:00Z") >= 33);
  assert.ok(evalAt("clone-8", "USD", "2026-12-29T18:00:00Z") >= 33);
  // Automatic reversion to regular price after Fresh Start ends (2027-01-06T08:00:00Z)
  assert.equal(evalAt("squad-base", "USD", "2027-01-06T08:00:00Z"), 23.99);
  assert.equal(evalAt("pack-trio-rgb", "USD", "2027-01-06T08:00:00Z"), 49.99);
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
  assert.doesNotMatch(html, /<\s*input\b/i, "No real form inputs or PII/card fields allowed in unlisted demo");
});
