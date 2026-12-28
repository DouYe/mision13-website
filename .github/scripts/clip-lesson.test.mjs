import {test} from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {clipLesson} from "../../_preview_src/shop-clips-ui.mjs";

function lesson(lang="en",reduce=false,memory={},drawIntake=null){
  let ticks=null,focused=false,seen=false;
  const live=new Map(),events=new Map(),reduced={matches:reduce,addEventListener(k,f){events.set(k,f)},removeEventListener(k){events.delete(k)}};
  const element=()=>({value:"1",isConnected:true,setAttribute(k,v){this[k]=v},focus(){focused=true},scrollIntoView(){seen=true}});
  const match=key=>{if(!live.has(key))live.set(key,element());return live.get(key)};
  const choices=[element(),element(),element()];
  const box=match(".pose-book");
  box.querySelector=match;box.querySelectorAll=()=>choices;
  const doc={hidden:false,addEventListener(k,f){events.set(k,f)},removeEventListener(k){events.delete(k)}};
  const start=runInNewContext("("+clipLesson.toString()+")",{
    document:doc,matchMedia:()=>reduced,setInterval:f=>{ticks=f;return 1},clearInterval:()=>{ticks=null}
  });
  const current=start({tr:(a,b)=>lang==="en"?a:b,content:{querySelector:match},memory,
    link:(k,title)=>"<a>"+title+"</a>",lead:title=>"<h1>"+title+"</h1>",inbox:"help@example.invalid",drawIntake});
  const html=current.html(),close=current.mount();
  return {html,match,choices,events,doc,close,playing:()=>!!ticks,step:()=>ticks?.(),seen:()=>seen&&focused};
}

test("Both languages offer three private exercises and a reachable adult route without a file picker or external call",()=>{
  for(const lang of ["es","en"]){
    const t=lesson(lang);
    assert.ok(t.html.includes(lang==="es"?"Enviar un clip":"Submit a clip"));
    assert.ok(t.html.includes(lang==="es"?"La carga privada no está disponible":"Private uploads are unavailable"));
    assert.match(t.html,/mailto:help@example.invalid\?subject=/);
    assert.doesNotMatch(t.html,/type="file"|<form|body=|preview only|submissions are closed|envíos están cerrados|program hasn’t started|undefined/i);
    assert.equal((t.html.match(/data-scene=/g)||[]).length,3);
    t.choices[1].onclick();assert.equal(t.choices[1]["aria-pressed"],"true");
    assert.ok(t.match("[data-brief]").textContent.includes(lang==="es"?"libros":"books"));
    t.match("[data-play-pose]").onclick();assert.ok(t.playing());
    t.match("[data-submit-clip]").onclick();assert.ok(t.seen()&&!t.playing());
    t.close();assert.equal(t.events.size,0);
  }
});
test("Each scene draws 15 valid poses, can be paused, remembers only scene and frame, and honors reduced motion",()=>{
  const memory={},t=lesson("en",false,memory);
  for(const i of [0,1,2]){
    t.choices[i].onclick();const frames=new Set();
    const field=t.match("input");
    for(let n=1;n<=15;n++){
      field.value=String(n);field.oninput();
      const art=t.match(".pose-art").innerHTML;
      assert.doesNotMatch(art,/NaN|undefined|Infinity/);frames.add(art);
      assert.equal(art.includes("#ffcd38"),i===2);
    }
    assert.equal(frames.size,15);
    t.match("[data-play-pose]").onclick();
    for(let n=0;n<14;n++)t.step();
    assert.equal(field.value,"15");assert.equal(t.playing(),false);
  }
  t.match("[data-play-pose]").onclick();t.step();t.doc.hidden=true;t.events.get("visibilitychange")();
  assert.equal(t.playing(),false);assert.deepEqual(memory,{frame:1,scene:2});t.close();
  const slow=lesson("es",true,memory,()=>'<section class="clip-intake"></section>');
  assert.doesNotMatch(slow.html,/mailto:|clip-request/);assert.match(slow.html,/Atrapa la estrella/);
  assert.equal(slow.match("input").value,"2");slow.match("[data-play-pose]").onclick();
  assert.equal(slow.match("input").value,"3");assert.ok(!slow.playing());slow.close();
});
