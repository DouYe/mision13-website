import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";

const read = file => readFileSync(new URL("../../" + file, import.meta.url), "utf8");
const run = (file, ctx) => new Script(read(file), {filename: file}).runInNewContext(ctx);
const data = {window: {}};
run("drop-data.js", data);
const rows = data.window.M13_FIRST_LOOK;

const TARGET_ISO = "2026-12-27T18:41:00Z";
const TARGET_MS = Date.UTC(2026, 11, 27, 18, 41, 0);

function mountTeaser({url = "https://mision13.com/", lang = "es", nowMs, earlyAccess} = {}) {
  let currentNow = nowMs;
  const ids = new Map();
  const events = new Map();
  const intervals = new Map();
  let nextIntervalId = 1;
  let storageReads = 0;
  let storageWrites = 0;
  const no = () => {};

  function makeEl(id) {
    return {
      id,
      dataset: id === "launch-countdown" ? {launchTarget: TARGET_ISO} : {},
      attrs: {},
      children: [],
      textContent: "",
      hidden: id === "launch-countdown",
      classList: {toggle: no, add: no, remove: no},
      setAttribute(k, v) { this.attrs[k] = v; },
      getAttribute(k) { return this.attrs[k]; },
      addEventListener(name, fn) { this["on" + name] = fn; },
      matches: () => false,
      cloneNode: () => makeEl("clone"),
      focus: no,
      scrollIntoView: no,
      remove() { this.removed = true; },
      contains: () => false,
      querySelector: makeEl,
      querySelectorAll: () => [],
      append(...nodes) { this.children.push(...nodes); this.last = nodes.at(-1); },
      prepend(node) { this.children.unshift(node); this.first = node; },
      replaceChildren(...nodes) { this.children = nodes; this.textContent = nodes.map(n => n.textContent || "").join(""); },
      showModal() { this.open = true; },
      close() { this.open = false; }
    };
  }
  const el = id => {
    if (!ids.has(id)) ids.set(id, makeEl(id));
    return ids.get(id);
  };

  const window = {
    M13_FIRST_LOOK: rows,
    addEventListener(key, fn) {
      if (!events.has(key)) events.set(key, new Set());
      events.get(key).add(fn);
    },
    removeEventListener(key, fn) { events.get(key)?.delete(fn); },
    dispatchEvent(e) { for (const fn of events.get(e.type) || []) fn(e); }
  };
  if (earlyAccess !== undefined) window.M13_EARLY_ACCESS = earlyAccess;

  const document = {
    documentElement: {lang},
    hidden: false,
    body: el("body"),
    activeElement: el("body"),
    createElement: tag => makeEl(tag),
    getElementById: el,
    querySelector: el,
    querySelectorAll: () => [],
    addEventListener(key, fn) {
      if (!events.has("doc:" + key)) events.set("doc:" + key, new Set());
      events.get("doc:" + key).add(fn);
    }
  };

  const MockDate = class extends Date {
    static now() { return currentNow; }
    static parse(s) { return Date.parse(s); }
  };

  const ctx = {
    window,
    document,
    Date: MockDate,
    location: new URL(url),
    URLSearchParams,
    URL,
    Event,
    localStorage: {
      getItem: () => { storageReads++; return null; },
      setItem: () => { storageWrites++; }
    },
    sessionStorage: {getItem: () => null},
    history: {replaceState: no},
    requestAnimationFrame: fn => fn(),
    matchMedia: () => ({matches: false}),
    setTimeout: () => 1,
    clearTimeout: no,
    setInterval: (fn, ms) => {
      const id = nextIntervalId++;
      intervals.set(id, {fn, ms});
      return id;
    },
    clearInterval: id => { intervals.delete(id); }
  };

  run("teaser.js", ctx);

  return {
    el,
    intervals,
    setNow(ms) { currentNow = ms; },
    tick(msDelta = 1000) {
      currentNow += msDelta;
      for (const item of [...intervals.values()]) item.fn();
    },
    setLang(nextLang) {
      document.documentElement.lang = nextLang;
      window.dispatchEvent(new Event("m13language"));
    },
    pagehide() { window.dispatchEvent(new Event("pagehide")); },
    pageshow(persisted = true) { window.dispatchEvent({type: "pageshow", persisted}); },
    getStorageWrites: () => storageWrites
  };
}

test("index.html embeds the exact fixed UTC target 2026-12-27T18:41:00Z and starts hidden without JS", () => {
  const html = read("index.html");
  assert.ok(html.includes('id="launch-countdown"'));
  assert.ok(html.includes('data-launch-target="2026-12-27T18:41:00Z"'));
  assert.match(html, /id="launch-countdown"[^>]*hidden/);
  assert.equal(TARGET_MS, Date.parse("2026-12-27T10:41:00-08:00"));
});

test("Countdown ticks continually in HH:MM:SS over 48h, shares fixed UTC target across timezones, and never resets on reload", () => {
  // Exactly 48 hours before target (Dec 25, 2026 10:41:00 PST = 18:41:00 UTC)
  const startMs = TARGET_MS - 48 * 3600 * 1000;
  const page = mountTeaser({lang: "en", nowMs: startMs});

  assert.equal(page.el("launch-countdown").hidden, false);
  assert.equal(page.el("launch-countdown").dataset.state, "counting");
  assert.equal(page.el("launch-countdown-label").textContent, "Launch in");
  assert.equal(page.el("launch-countdown-clock").textContent, "48:00:00");
  assert.equal(page.el("launch-countdown-clock").hidden, false);
  assert.equal(page.intervals.size, 1);
  assert.equal([...page.intervals.values()][0].ms, 1000);
  assert.equal(page.getStorageWrites(), 0);

  // Tick 1 second -> 47:59:59
  page.tick(1000);
  assert.equal(page.el("launch-countdown-clock").textContent, "47:59:59");

  // Tick 1 hour, 2 minutes, 3 seconds -> 46:57:56
  page.tick((3600 + 120 + 3) * 1000);
  assert.equal(page.el("launch-countdown-clock").textContent, "46:57:56");

  // Simulate full reload 10 minutes later in a completely different session: NEVER resets to 48:00:00!
  const reloaded = mountTeaser({lang: "es", nowMs: startMs + (3600 + 720 + 4) * 1000});
  assert.equal(reloaded.el("launch-countdown-label").textContent, "Lanzamiento en");
  assert.equal(reloaded.el("launch-countdown-clock").textContent, "46:47:56");
  assert.equal(reloaded.getStorageWrites(), 0);

  // Cleanly clears interval on pagehide and resumes on pageshow
  reloaded.pagehide();
  assert.equal(reloaded.intervals.size, 0);
  reloaded.pageshow(true);
  assert.equal(reloaded.intervals.size, 1);
});

test("EN/ES language switching updates countdown labels and early-access note live", () => {
  const page = mountTeaser({lang: "es", nowMs: TARGET_MS - 125 * 1000});
  assert.equal(page.el("launch-countdown-label").textContent, "Lanzamiento en");
  assert.equal(page.el("launch-countdown-clock").textContent, "00:02:05");
  assert.equal(page.el("launch-countdown-note").textContent, "Acceso anticipado próximamente");

  page.setLang("en");
  assert.equal(page.el("launch-countdown-label").textContent, "Launch in");
  assert.equal(page.el("launch-countdown-note").textContent, "Early access coming soon");
});

test("At zero/expiry countdown stops cleanly, shows truthful launch status, and NEVER enables orders", () => {
  const page = mountTeaser({lang: "en", nowMs: TARGET_MS - 1000});
  assert.equal(page.el("launch-countdown-clock").textContent, "00:00:01");
  assert.equal(page.intervals.size, 1);

  // Cross exact target zero
  page.tick(1000);
  assert.equal(page.el("launch-countdown").dataset.state, "reached");
  assert.equal(page.el("launch-countdown-clock").hidden, true);
  assert.equal(page.intervals.size, 0);
  assert.equal(page.el("launch-countdown-label").textContent, "Launch status");
  assert.match(page.el("launch-countdown-note").textContent, /Public launch time reached/i);
  assert.doesNotMatch(page.el("launch-countdown-note").textContent, /shop now|buy now|order now|live now/i);
  assert.equal(page.el("launch-countdown-note").children.length, 0);

  // Switch to ES at expired state
  page.setLang("es");
  assert.equal(page.el("launch-countdown-label").textContent, "Estado del lanzamiento");
  assert.match(page.el("launch-countdown-note").textContent, /Hora de lanzamiento alcanzada/i);
  assert.doesNotMatch(page.el("launch-countdown-note").textContent, /compra ahora|ya disponible/i);

  // Visiting well after expiry never starts an interval or shows negative time
  const past = mountTeaser({lang: "en", nowMs: TARGET_MS + 3600 * 1000});
  assert.equal(past.el("launch-countdown").dataset.state, "reached");
  assert.equal(past.el("launch-countdown-clock").hidden, true);
  assert.equal(past.intervals.size, 0);
});

test("Early-access gating is strictly fail-closed: spoofed URL params and partial flags never claim unlocked access", () => {
  const before = TARGET_MS - 5 * 3600 * 1000;

  // 1. Default visitor (no M13_EARLY_ACCESS)
  const def = mountTeaser({lang: "en", nowMs: before});
  assert.equal(def.el("launch-countdown-note").textContent, "Early access coming soon");
  assert.equal(def.el("launch-countdown-note").children.length, 0);

  // 2. Spoofed query parameters MUST NOT unlock early access
  const spoof = mountTeaser({url: "https://mision13.com/?early=1&early_access=true&vip=1", lang: "en", nowMs: before});
  assert.equal(spoof.el("launch-countdown-note").textContent, "Early access coming soon");
  assert.equal(spoof.el("launch-countdown-note").children.length, 0);

  // 3. Partial / unverified flags MUST fail closed
  const blockedConfigs = [
    {enabled: false, visitorEligible: true, productsBuyable: true, shopUrl: "/catalog/"},
    {enabled: true, visitorEligible: true, productsBuyable: false, shopUrl: "/catalog/"},
    {enabled: true, visitorEligible: false, productsBuyable: true, shopUrl: "/catalog/"},
    {enabled: true, visitorEligible: true, productsBuyable: true, shopUrl: ""},
    {enabled: true, visitorEligible: true, productsBuyable: true, shopUrl: "javascript:alert(1)"},
    {enabled: true, visitorEligible: true, productsBuyable: true, shopUrl: "https://evil.example/shop"}
  ];
  for (const cfg of blockedConfigs) {
    const p = mountTeaser({lang: "en", nowMs: before, earlyAccess: cfg});
    assert.equal(p.el("launch-countdown-note").textContent, "Early access coming soon", JSON.stringify(cfg));
    assert.equal(p.el("launch-countdown-note").children.length, 0);
  }

  // 4. ONLY genuinely verified eligible + buyable + safe URL shows unlocked early access copy (EN & ES)
  const valid = mountTeaser({
    lang: "en",
    nowMs: before,
    earlyAccess: {enabled: true, visitorEligible: true, productsBuyable: true, shopUrl: "/catalog/"}
  });
  assert.equal(valid.el("launch-countdown-note").textContent, "You’ve unlocked early access. Shop before the public launch.");
  assert.equal(valid.el("launch-countdown-note").children.length, 1);
  assert.equal(valid.el("launch-countdown-note").children[0].href, "https://mision13.com/catalog/");

  valid.setLang("es");
  assert.equal(valid.el("launch-countdown-note").textContent, "Has desbloqueado el acceso anticipado. Compra antes del lanzamiento oficial.");
});
