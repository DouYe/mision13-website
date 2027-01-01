// The private report page: its frame, styles and the data it carries. Charts
// are in report-client.mjs and the meaning of each number in report-metrics.mjs.
import {reportClient} from "./report-client.mjs";
import {columns,sourceNames,laneNames,reasonNames,productGroups,describeProducts} from "./report-metrics.mjs";

const style=`
:root{color-scheme:dark;--plane:#0b0b0b;--card:#191919;--ink:#efefef;--soft:#9c9c9c;--grid:#303030;--c1:#338ced;--c2:#e76624;--c3:#00a888;--c4:#d28e05}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:120px}
body{margin:0;background:var(--plane);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
.top{max-width:1120px;margin:0 auto;padding:22px 18px 4px}.brand{color:#ff7580;font-weight:750;letter-spacing:.1em;font-size:13px}
h1{margin:2px 0;font-size:28px;line-height:1.2}h2{margin:0;font-size:20px;line-height:1.3}h3{margin:26px 0 10px;font-size:15px}
p{margin:6px 0}.lead,.note,#updated{color:var(--soft)}.note,#updated{font-size:13px}.warn{background:#2b2413;border-radius:10px;padding:10px 14px}
.bar-top{position:sticky;top:0;z-index:5;background:var(--plane);border-bottom:1px solid var(--grid)}
.bar-top>div,.bar-top>nav{max-width:1120px;margin:0 auto;padding:8px 18px}
#controls,.controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.controls{margin:12px 0}#controls .lang{margin-left:auto}
#menu{display:flex;gap:18px;overflow-x:auto;padding-top:0;scrollbar-width:none}#menu a{color:var(--soft);text-decoration:none;white-space:nowrap;padding:4px 0;font-size:14px}#menu a:hover{color:var(--ink)}
.seg{display:inline-flex;background:var(--card);border-radius:9px;padding:3px}button,select,input{font:inherit;color:inherit}
.seg button{border:0;background:none;padding:6px 13px;border-radius:7px;cursor:pointer;color:var(--soft);font-size:14px}.seg button[aria-pressed=true]{background:#3a3a3a;color:var(--ink)}
.pick{display:inline-flex;gap:8px;align-items:center;font-size:14px;color:var(--soft)}select,input[type=search]{background:#242424;border:1px solid #3d3d3d;border-radius:8px;padding:7px 10px;color:var(--ink);max-width:100%}
.ghost{background:#242424;border:1px solid #3d3d3d;border-radius:8px;padding:7px 12px;cursor:pointer;font-size:14px}.ghost:hover{background:#2e2e2e}
:focus-visible{outline:2px solid #9dc8f7;outline-offset:2px}a{color:#9dc8f7}
main{max-width:1120px;margin:0 auto;padding:16px 18px 60px;display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
.tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.tile,.panel,.findings{background:var(--card);border-radius:14px;padding:16px}
.tile{display:flex;flex-direction:column;gap:2px}.tile strong{font-size:30px;line-height:1.15;font-weight:650}.tile-name{font-size:14px}.tile-sub,.delta small{color:var(--soft);font-size:12.5px}
.delta{font-size:13px}.spark{width:100%;height:30px;margin-top:auto;padding-top:4px}
.findings ul{list-style:none;padding:0;margin:10px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px}.findings a{display:block;height:100%;color:var(--ink);text-decoration:none;background:#242424;border-radius:10px;padding:11px 13px;overflow-wrap:anywhere}.findings a:hover{background:#2e2e2e}.findings small{display:block;color:var(--soft);font-size:12.5px}
.panel{padding:20px}.scroll-x{overflow-x:auto}.plot{display:block;max-width:100%;height:auto}.grid,.base{stroke:var(--grid)}.base{stroke:#555}.rule{stroke:var(--soft)}
.tick{fill:var(--soft);font-size:12px;font-variant-numeric:tabular-nums}.value{fill:var(--ink);font-size:14px;font-weight:650}.strong{fill:var(--ink)}.end{text-anchor:end}.mid{text-anchor:middle}
.line{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.dot{stroke:var(--card);stroke-width:2}.hit:focus-visible{outline:none;stroke:#9dc8f7}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:var(--soft);margin:10px 0}.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.bars{display:grid;gap:4px}.bar{display:grid;grid-template-columns:minmax(0,38%) minmax(0,1fr);gap:12px;align-items:center;border-radius:6px;padding:3px 4px}.wide .bar{grid-template-columns:minmax(0,24%) minmax(0,1fr)}.bar:hover{background:#242424}
.bar-name{font-size:14px;overflow-wrap:anywhere;line-height:1.3}.bar-name bdi{white-space:pre-wrap}.bar-name small{display:block;color:var(--soft);font-size:12px}.track{display:flex;align-items:center;gap:8px;padding-right:52px}.track i{height:16px;border-radius:0 4px 4px 0;flex:none}.track b{font-size:13px;font-weight:600;margin-right:-52px}
.wide .track i{height:22px}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}
.split{display:flex;gap:2px;height:28px}.split>div{border-radius:4px;min-width:3px;display:flex;align-items:center;padding-left:8px;flex-basis:0}.split>div:has(b){min-width:0}.split b{font-size:13px;color:#fff}
.trio{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.trio>div{background:#242424;border-radius:10px;padding:12px;display:flex;flex-direction:column}.trio strong{font-size:22px}.trio span{font-size:13.5px}.trio small{color:var(--soft)}
.heat{display:grid;gap:2px;min-width:480px;align-items:center}.heat-name{font-size:13px;padding-right:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cell{height:22px;border-radius:3px;background:#242424}.cell:hover{outline:2px solid var(--ink)}.heat-day{font-size:11px;color:var(--soft);white-space:nowrap;width:0;direction:ltr}
.ramp{display:flex;gap:2px;align-items:center;font-size:12px;color:var(--soft);margin-top:10px}.ramp i{width:20px;height:10px;border-radius:2px}.ramp span{margin:0 6px}.axis-name{font-size:12px;color:var(--soft)}
.table input{width:min(320px,100%);margin-bottom:8px}table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}th,td{padding:8px 10px;border-top:1px solid var(--grid);text-align:left;font-weight:400;vertical-align:top}thead th{border-top:0;color:var(--soft);white-space:nowrap}
thead button{background:none;border:0;padding:0;cursor:pointer;color:inherit;font-size:13px}.n{text-align:right;white-space:nowrap}.w{min-width:110px;max-width:420px;overflow-wrap:anywhere;white-space:pre-wrap}.table .ghost{margin-top:10px}
.as-table{margin-top:16px}.as-table summary{cursor:pointer;color:var(--soft);font-size:14px;padding:4px 0}.empty{color:var(--soft);padding:14px 0}.plain{margin:6px 0;padding-left:20px;color:var(--soft)}.plain li{margin:3px 0}
#tip{position:fixed;z-index:9;pointer-events:none;background:#2e2e2e;border:1px solid #4a4a4a;border-radius:9px;padding:8px 11px;font-size:13px;max-width:280px;box-shadow:0 6px 20px #0009;overflow-wrap:anywhere}.tip-title{color:var(--soft);margin-bottom:2px}.tip-row{display:flex;gap:7px;align-items:center}.tip-row i{width:12px;height:3px;border-radius:2px;flex:none}.tip-row span{color:var(--soft)}[hidden]{display:none!important}
@media(max-width:860px){.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.tile:first-child{grid-column:1/-1}.pair{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.top,main,.bar-top>div,.bar-top>nav{padding-left:12px;padding-right:12px}.panel{padding:16px 14px}.trio{grid-template-columns:minmax(0,1fr)}.seg button{padding:6px 10px}.bar,.wide .bar{grid-template-columns:minmax(0,42%) minmax(0,1fr)}#controls .lang{margin-left:0}html{scroll-padding-top:165px}.pick span{display:none}.controls .pick span{display:inline}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media(forced-colors:active){.track i,.split>div,.cell,.legend i{forced-color-adjust:none}}`;

// Visitors write the search text. Without "<" it can never close this block.
const embed=value=>JSON.stringify(value).replaceAll("<","\\u003c").replaceAll("\u2028","\\u2028").replaceAll("\u2029","\\u2029");

export function reportPage({today,lanes=[],summaries=[],before=[],sources=[],combined=[],products=[],searches=null,answers=null,now=Date.now()}){
  const nonce=crypto.randomUUID().replaceAll("-","");
  const data={now,today,lanes,summaries,before,sources,combined,searches,answers,
    products:describeProducts(products),groups:productGroups,columns,sourceNames,laneNames,reasons:reasonNames};
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MISIÓN13 · Shop report</title><style>${style}</style>
<header class="top"><div class="brand">MISIÓN13</div><h1 id="title">Shop report</h1><p id="updated"></p></header>
<div class="bar-top"><div id="controls"></div><nav id="menu" aria-label="Sections"></nav></div>
<main id="report"><noscript><p class="warn">Turn on JavaScript to see the report.</p></noscript></main>
<div id="tip" role="status" hidden></div>
<script type="application/json" id="report-data">${embed(data)}</script>
<script nonce="${nonce}">(${reportClient})()</script></html>`,{
    headers:{"Cache-Control":"no-store, private","Content-Type":"text/html; charset=utf-8","Referrer-Policy":"no-referrer",
      "X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","X-Frame-Options":"DENY",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
  });
}
