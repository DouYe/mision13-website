import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calendar,holidayOverride,holidayPreview,holidayStore,selectedHoliday} from "../../_preview_src/shop-holiday.mjs";

const dates=calendar();
const address=(q="")=>new URL("https://preview.mision13.com/?lang=es&"+q);
const base=(market="MXN")=>`<!doctype html><html lang="es" data-market="${market}"><head></head><body><main class="wrap" id="top"></main></body></html>`;
const decorate=(q,market="MXN",country="XX",now=dates.reyes)=>holidayPreview(base(market),"example",address(q),country,now);
const selected=(time,mx=true)=>selectedHoliday(time,dates,mx,"");

test("Reyes observes Jan 6 in Mexico City, independently of checkout and device time",()=>{
  assert.equal(dates.christmas,Date.parse("2026-12-01T06:00:00Z"));
  assert.equal(dates.reyes,Date.parse("2027-01-06T06:00:00Z"));
  assert.equal(dates.end,Date.parse("2027-01-07T06:00:00Z"));
  assert.equal(selected(dates.christmas-1),"");
  assert.equal(selected(dates.christmas,false),"christmas");
  assert.equal(selected(dates.reyes-1),"christmas");
  assert.equal(selected(dates.reyes),"reyes");
  assert.equal(selected(dates.end-1),"reyes");
  assert.equal(selected(dates.end),"");
  assert.equal(selected(dates.reyes,false),"");
  assert.match(decorate("","USD","MX"),/data-holiday="reyes"/);
  assert.match(decorate("","MXN","US"),/data-holiday="reyes"/);
  assert.doesNotMatch(decorate("","EUR","ES"),/<html data-holiday/);
  assert.equal(decorate("","MXN","MX",dates.end),base());
});

test("Only explicit preview editions can pin a theme, never arbitrary parameters or other hosts",()=>{
  for(const q of ["holiday=reyes&holiday=christmas","holiday=x%22%3E","holiday=%3Csvg%20onload","holiday=constructor","holiday="]){
    assert.equal(holidayOverride(address(q)),"");
    assert.equal(decorate(q,"USD","US",dates.end),base("USD"));
  }
  for(const key of ["christmas","reyes"]){
    const q="holiday="+key;
    const page=decorate(q,"USD","US",dates.end+1);
    assert.ok(page.includes(`<html data-holiday="${key}"`));
    assert.ok(!page.includes("holidayClock"));
    for(const host of ["mision13.com","m13-storefront.internal","preview.mision13.com.example.com"]){
      assert.equal(holidayPreview(base(),"example",new URL(`https://${host}/?${q}`),"MX",dates.reyes),base());
    }
  }
});

test("An open tab follows Mexico midnight, currency updates, sleep and back/forward cache without polling",()=>{
  let now=dates.reyes-1000,scheduled,observe,delay;
  const events={},root={dataset:{market:"USD",holiday:"christmas"}};
  const window={addEventListener:(key,fn)=>events[key]=fn};
  const page=decorate("","USD","US",now);
  const src=page.match(/<script nonce="example">([^]*?)<\/script>/)[1];
  assert.doesNotMatch(src,/fetch\(|sessionStorage|localStorage|cookie|sendBeacon|setInterval|addEventListener\("scroll"/);
  runInNewContext(src,{
    window,document:{...window,documentElement:root},Date:{now:()=>now,parse:Date.parse},
    setTimeout(fn,ms){delay=ms;scheduled=fn;return 1},
    clearTimeout(){scheduled=null},
    MutationObserver:class{
      constructor(fn){observe=fn}
      observe(element,opts){assert.equal(element,root);assert.equal(String(opts.attributeFilter),"data-market")}
    }
  });
  assert.equal(root.dataset.holiday,"christmas");
  assert.equal(delay,1010);
  now=dates.reyes;scheduled();
  assert.equal(root.dataset.holiday,undefined);
  root.dataset.market="MXN";observe();assert.equal(root.dataset.holiday,"reyes");
  root.dataset.market="USD";observe();assert.equal(root.dataset.holiday,undefined);
  root.dataset.market="MXN";events.pageshow();assert.equal(root.dataset.holiday,"reyes");
  now=dates.end+9999;events.visibilitychange();
  assert.equal(root.dataset.holiday,undefined);
  assert.equal(scheduled,null);
});

test("Decorations retain the three shop locales, motion fade, system contrast and click-through opening",()=>{
  const page=decorate("");
  for(const phrase of ["Merry Christmas!","¡Feliz Navidad!","Feliz Natal!","Happy Three Kings Day!","¡Feliz Día de Reyes!","Feliz Dia de Reis!"]){
    assert.ok(page.includes(phrase));
  }
  assert.match(page,/#opening-stage::after\{[^}]*pointer-events:none[^}]*opacity:var\(--fade,1\)/);
  assert.match(page,/@media\(prefers-reduced-motion:no-preference\)/);
  assert.match(page,/@media\(forced-colors:active\)/);
  assert.match(page,/<svg class="fest-scene" aria-hidden="true" focusable="false"/);
  assert.match(page,/href="\/assets\/logo-13-white.png"/);
  assert.doesNotMatch(page,/https?:\/\/(?!www\.w3\.org)|addEventListener\("click"|<button|<a |localStorage|sendBeacon|fetch\(/);
  // Styles can target the existing member/checkout controls, but the
  // holiday adapter may never add shopping copy or change their behavior.
  assert.doesNotMatch(page.replace(/<style id="fest-styles">[^]*?<\/style>/,""),/discount|checkout|member/);
  const ids=[...page.matchAll(/\bid="(fest-[\w-]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of page.matchAll(/href="#(fest-[\w-]+)"/g))assert.ok(ids.includes(id),id);
});

test("A pinned review references three optimized same-site canvases, one per viewport",()=>{
  for(const key of ["christmas","reyes"]){
    const page=decorate("holiday="+key);
    const assets=[...page.matchAll(/--fest-art:url\("([^"]+)"\)/g)].map(m=>m[1]);
    assert.deepEqual(assets,["tall","square","wide"].map(shape=>`/assets/fest-${key}-${shape}.webp`));
    assert.match(page,/@media\(min-aspect-ratio:3\/4\)\{html\[data-holiday="\w+"\]\{--fest-art:url\("[^"]+-square\.webp/);
    assert.match(page,/@media\(min-aspect-ratio:4\/3\)\{html\[data-holiday="\w+"\]\{--fest-art:url\("[^"]+-wide\.webp/);
    for(const src of assets){
      const file=readFileSync(new URL("../../_preview_src"+src,import.meta.url));
      assert.equal(file.toString("ascii",0,4),"RIFF");
      assert.equal(file.toString("ascii",8,12),"WEBP");
      assert.equal(file.readUInt32LE(4)+8,file.length);
      assert.ok(file.length<240*1024,src+" exceeds the scene budget");
    }
    assert.ok(!page.includes(key==="christmas"?"fest-reyes-":"fest-christmas-"));
  }
});

test("Fixed scenery persists through the shelves and clears the animated product handoff",()=>{
  const page=decorate("");
  assert.match(page,/html\[data-holiday\] body\[data-page\]::before\{[^}]*pointer-events:none[^}]*position:fixed[^}]*var\(--fest-art\)/);
  assert.match(page,/#opening-stage::before\{[^}]*opacity:var\(--skip,1\)[^}]*pointer-events:none[^}]*mix-blend-mode:lighten[^}]*var\(--fest-art\)/);
  assert.match(page,/@supports not \(mix-blend-mode:lighten\)/);
  assert.match(page,/@media\(prefers-reduced-motion:no-preference\)\{\s*html\[data-holiday\] #opening-stage::after\{[^}]*animation:fest-drift 4\.8s ease-out both/);
  assert.match(page,/@media\(forced-colors:active\)\{[^}]*#opening-stage::before[^}]*display:none/);
  assert.match(page,/#shelf-anime>article[^{]*\{[^}]*background:var\(--fest-card\)/);
  assert.match(page,/#shelf-anime \.tile button\.cta:not\(:disabled\):not\(\[aria-disabled=true\]\)\{[^}]*background:var\(--fest-action\)/);
  assert.doesNotMatch(page,/background-attachment:fixed|animation:[^}]*infinite|addEventListener\("(?:touch|scroll|pointer)/);
});

test("The public theme follows the calendar, with no review overrides in public navigation",()=>{
  for(const [country,currency,first,second] of [["US","USD","christmas",""],["MX","USD","christmas","reyes"],["US","MXN","christmas","reyes"]]){
    for(const [at,desired] of [[dates.christmas-1,""],[dates.reyes-1,first],[dates.reyes,second],[dates.end-1,second],[dates.end,""]]){
      const html=holidayStore(base(currency),"abc",country,at);
      assert.equal(html.match(/<html data-holiday="(\w+)"/)?.[1]||"",desired);
      if(at<dates.christmas||at>=dates.end)assert.equal(html,base(currency));
      else assert.ok(html.includes("holidayClock"));
      assert.ok(!html.includes('q.set("holiday"')&&!html.includes("holiday="+"reyes"));
    }
  }
});
