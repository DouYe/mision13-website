// Two explicit visual previews, independent of the A / B comparison and its storage.
import {shapes} from "./catalog-shapes.mjs";
import {roster} from "./catalog-select.mjs";

export function galleryRequest(req){
  if(!req||req.method!=="GET")return null;
  const url=new URL(req.url),q=url.searchParams;
  const one=k=>q.getAll(k).length===1?q.get(k):null;
  if(url.origin!=="https://preview.mision13.com"||one("qa")!=="1"||
    ["trial","introQA","surveyQA","debug","measure","experiment"].some(k=>q.has(k)))return null;
  const value=one("design");
  return value==="A-cutout"||value==="wheel"?value:null;
}

// Return an offset in (-n/2,n/2], including for several complete turns.
export function turnDistance(i,phase,n){
  const d=((i-phase)%n+n)%n;
  return d>n/2?d-n:d;
}
export function landing(phase,velocity,n,reduced){
  const distance=reduced?0:Math.max(-Math.min(2.15,n*.42),Math.min(Math.min(2.15,n*.42),velocity*135));
  return Math.round(phase+distance);
}

// This layout uses the original card nodes. A turn changes only which native
// controls are presented. No price construction, stock estimates or new lines.
export function galleryView(view,variant){
  if(!view?.setup?.canonical||view.setup.publicStore||!["A-cutout","wheel"].includes(variant))return view;
  const wheel=variant==="wheel";
  const dict=Object.fromEntries(Object.entries(shapes).filter(([name])=>
    !/^real-squad-(?!dark)|^assembly-|^prod-real-clone8|^drop-photo-(?:bike|trio-pose)/.test(name)));
  const slots=[
    ['if(new URLSearchParams(location.search).get("qa")==="1")q.set("qa","1");',
      'q.set("qa","1");q.set("design",'+JSON.stringify(variant)+');'],
    ['main.insertBefore(leadCard,links);','main.insertBefore(leadCard,links);catalog.after(links);'],
    ['presentFirst(cards,browsing);',wheel?'presentFirst(cards,browsing);':'presentFirst(cards,false);'],
    ['const catalogUpdates=new MutationObserver(arrangeCatalog);',
      `const dressing=(${dressCatalog})(api,${JSON.stringify(dict)},${wheel},${makeTrack},${turnDistance},${landing});
  const catalogUpdates=new MutationObserver(()=>{
    arrangeCatalog();
    if(!core.isDebug()){
      dressing(grid,leadCard);
      catalogUpdates.takeRecords();
    }
  });`]
  ];
  if(wheel)slots.push(['leadCard.hidden=false;',`leadCard.hidden=false;
    if(built&&photo.tagName==="IMG"&&api.rosterOption){
      (${roster})(api,{anchor,mount,photo,open,options,sheet,detail,heading,tile,contents,details,glyph,buy,save},()=>{},()=>0);
    }`]);
  let client=view.client;
  for(const [anchor,replacement] of slots){
    if(client.split(anchor).length!==2)return view;
    client=client.replace(anchor,()=>replacement);
  }
  return {...view,client,styles:view.styles+studioCSS+(wheel?wheelCSS:"")};
}

export function makeTrack(api,stage,items,initial,change,open,relative,landing,label){
  const {tr}=api, n=items.length;
  if(n<2||initial<0||initial>=n)return null;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let selected=initial,phase=initial,pending=null,raf=0,paintFrame=0,ignoreClick=0,drag=null;
  const arena=document.createElement("div");
  arena.className="ga-arena";
  arena.setAttribute("role","group");
  arena.setAttribute("aria-label",label);
  arena.setAttribute("aria-roledescription",tr("Carousel","Carrusel"));
  const floor=document.createElement("div");
  floor.className="ga-orbit";floor.setAttribute("aria-hidden","true");
  arena.append(floor);
  const units=items.map(({name,body},i)=>{
    const el=document.createElement("button");
    el.type="button";el.className="ga-actor";el.tabIndex=-1;
    el.setAttribute("aria-label",name);
    el.append(body);
    el.onclick=e=>{
      if(e.detail&&performance.now()<ignoreClick)return;
      if(i===selected){
        if(!raf&&!drag){
          el.focus({preventScroll:true});
          open(i);
        }
        return;
      }
      go(phase+relative(i,phase,n));
    };
    arena.append(el);return el;
  });
  const controls=document.createElement("div");
  controls.className="ga-motion";
  const status=document.createElement("span");
  status.className="ga-status";status.ariaLive="polite";status.setAttribute("aria-atomic","true");
  const indicator=document.createElement("span");
  indicator.className="ga-steps";indicator.setAttribute("aria-hidden","true");
  for(let i=0;i<n;i++)indicator.append(document.createElement("i"));
  function step(dir){
    const btn=document.createElement("button");btn.type="button";
    btn.ariaLabel=(dir<0?tr("Previous","Anterior"):tr("Next","Siguiente"))+" · "+label;
    btn.dataset.step=String(dir);
    btn.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(dir<0?"M14 5l-7 7 7 7":"M10 5l7 7-7 7")+'"/></svg>';
    btn.onclick=()=>go((pending??Math.round(phase))+dir);
    return btn;
  }
  controls.append(step(-1),indicator,status,step(1));
  stage.append(arena,controls);
  stage.addEventListener("keydown",e=>{
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
    e.preventDefault();
    if(e.key==="Home"||e.key==="End")go(phase+relative(e.key==="Home"?0:n-1,phase,n));
    else go((pending??Math.round(phase))+(e.key==="ArrowRight"?1:-1));
  });
  const index=x=>((Math.round(x)%n)+n)%n;
  function pick(i,tell){
    const focused=units.includes(document.activeElement);
    selected=i;
    for(const [j,u] of units.entries()){
      u.tabIndex=j===selected?0:-1;
      u.setAttribute("aria-pressed",String(j===selected));
      u.ariaLabel=(j===selected?tr("Details","Detalles"):tr("Select","Seleccionar"))+" · "+items[j].name;
      indicator.children[j].classList.toggle("on",i===j);
    }
    status.textContent=items[i].name+" · "+(i+1)+" / "+n;
    if(focused)units[i].focus({preventScroll:true});
    if(tell)change(i);
  }
  function draw(){
    paintFrame=0;
    const focal=index(phase);
    const pitch=2*Math.PI/Math.min(Math.max(n,4),7);
    for(let i=0;i<n;i++){
      const d=relative(i,phase,n),abs=Math.abs(d);
      const angle=n<4?2*Math.PI*d/n:pitch*d;
      const depth=(1+Math.cos(angle))*.5;
      const scale=.32+.68*Math.pow(depth,3.5);
      const x=Math.sin(angle)*(.16+.33*depth);
      const y=(depth-1)*.279;
      const amount=Math.min(1,Math.max(0,(3.5-abs)*2))*(.12+.88*depth**1.42);
      const node=units[i];
      node.style.visibility=amount<.015?"hidden":"visible";
      if(!amount)continue;
      node.style.zIndex=String(1+Math.round(depth*100));
      node.style.transform="translate3d("+(-50+x*168)+"%,"+(-50+y*108)+"%,0) scale("+scale+")";
      node.style.opacity=String(amount);
      node.style.pointerEvents=(depth>.38||focal===i||abs<=1.01)?"auto":"none";
    }
  }
  function stop(){
    if(raf)cancelAnimationFrame(raf);
    if(paintFrame)cancelAnimationFrame(paintFrame);
    raf=paintFrame=0;pending=null;
  }
  function settle(target,notify){
    phase=index(target);pending=null;raf=0;draw();
    if(selected!==phase)pick(phase,notify);
    stage.removeAttribute("data-turning");
  }
  function go(target,notify=true){
    stop();drag=null;target=Math.round(target);
    const origin=phase,d=target-origin;
    if(reduced.matches||Math.abs(d)<.002){settle(target,notify);return}
    pending=target;stage.dataset.turning="";
    const duration=Math.min(445,170+Math.abs(d)*112);
    const start=performance.now();
    const advance=now=>{
      if(!stage.isConnected){stop();return}
      const p=Math.min(1,Math.max(0,(now-start)/duration));
      if(p===1||reduced.matches){settle(target,notify);return}
      phase=origin+d*(1-(1-p)**3);
      draw();raf=requestAnimationFrame(advance);
    };
    raf=requestAnimationFrame(advance);
  }
  arena.addEventListener("dragstart",e=>e.preventDefault());
  arena.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0)return;
    ignoreClick=0;
    const pitch=Math.max(88,arena.getBoundingClientRect().width*.365);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:phase,pitch,time:e.timeStamp,previous:e.clientX,v:0,locked:false};
  },{passive:true});
  arena.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.id||drag.vertical)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.locked){
      if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(Math.abs(dx)<1.22*Math.abs(dy)){drag.vertical=true;ignoreClick=performance.now()+450;return}
      stop();drag.locked=true;drag.from=phase;
      stage.dataset.turning="";
      try{arena.setPointerCapture(e.pointerId)}catch{}
    }
    const dt=e.timeStamp-drag.time;
    if(dt>0){
      const speed=(drag.previous-e.clientX)/(drag.pitch*Math.max(8,dt));
      drag.v=dt>100?0:.43*drag.v+.57*speed;
      drag.previous=e.clientX;drag.time=e.timeStamp;
    }
    phase=drag.from-dx/drag.pitch;
    if(!paintFrame)paintFrame=requestAnimationFrame(draw);
  },{passive:true});
  function release(e){
    const end=drag;
    if(!end||end.id!==e.pointerId)return;
    drag=null;
    if(end.vertical){ignoreClick=performance.now()+450;return}
    if(!end.locked)return;
    ignoreClick=performance.now()+450;
    const cancel=e.type!=="pointerup";
    if(!cancel)phase=end.from-(e.clientX-end.x)/end.pitch;
    const velocity=e.timeStamp-end.time<76&&Math.abs(phase-end.from)>.11?end.v:0;
    go(cancel?phase+relative(selected,phase,n):landing(phase,velocity,n,reduced.matches));
  }
  for(const type of ["pointerup","pointercancel","lostpointercapture"])arena.addEventListener(type,release,{passive:true});
  arena.addEventListener("pointerleave",e=>{if(drag?.id===e.pointerId&&!drag.locked){if(drag.vertical)ignoreClick=performance.now()+450;drag=null}},{passive:true});
  pick(initial,false);draw();
  return i=>{if(i!==selected||pending!==null)go(phase+relative(i,phase,n),false)};
}

export function dressCatalog(api,profiles,wheel,track,relative,landing){
  const {tr}=api,ns="http://www.w3.org/2000/svg",cache=new Map(),memory=new Map();
  if(wheel)document.addEventListener("click",event=>{
    // A quick tap as inertia settles should never add the preceding figure.
    const control=event.target.closest("button[data-add],button[data-wish],button[data-detail]");
    if(control?.closest(".ga-carousel,#shop-lead")?.querySelector(".ga-stage[data-turning]")){
      event.preventDefault();event.stopPropagation();
    }
  },true);
  const defs=document.createElementNS(ns,"svg");
  defs.setAttribute("aria-hidden","true");defs.setAttribute("width",0);defs.setAttribute("height",0);
  defs.style.position="absolute";defs.style.pointerEvents="none";
  const sheet=document.createElementNS(ns,"defs");defs.append(sheet);
  document.body.append(defs);
  document.body.dataset.gallery=wheel?"wheel":"cutout";
  const nameOf=src=>src?.split("?")[0].split("/").pop();
  const pathOf=img=>img?.getAttribute("src")||img?.querySelector("image")?.getAttribute("href");
  function frame(node,media,src){
    const key=nameOf(src);
    if(!node||!media||!Object.hasOwn(profiles,key)||media.hidden)return false;
    if(media.parentElement?.classList.contains("ga-shape"))return true;
    const [x,y,w,h,ratio,d]=profiles[key];
    if(!cache.has(key)){
      const id="ga-media-"+cache.size;
      const clip=document.createElementNS(ns,"clipPath"),path=document.createElementNS(ns,"path");
      clip.id=id;clip.setAttribute("clipPathUnits","objectBoundingBox");
      path.setAttribute("d",d);path.setAttribute("transform","scale(0.00333333333)");
      path.setAttribute("clip-rule","evenodd");clip.append(path);
      sheet.append(clip);cache.set(key,id);
    }
    const wrap=document.createElement("span");
    wrap.className="ga-shape";
    wrap.style.setProperty("--ratio",ratio);
    media.style.setProperty("--mw",30000/w+"%");
    media.style.setProperty("--mh",30000/h+"%");
    media.style.setProperty("--mx",-100*x/w+"%");
    media.style.setProperty("--my",-100*y/h+"%");
    media.style.setProperty("--clip","url(#"+cache.get(key)+")");
    media.draggable=false;
    node.classList.add("ga-portrait");
    if(media.isConnected||media.parentNode)media.replaceWith(wrap);else node.append(wrap);
    wrap.append(media);
    if(media.tagName==="IMG"){
      const failure=()=>{
        if(!wrap.parentNode||wrap.querySelector(".ga-unavailable"))return;
        wrap.classList.add("ga-failed");
        if(!node.querySelector(".missing-portrait")){
          const hint=document.createElement("span");
          hint.className="ga-unavailable";hint.textContent=tr("Image unavailable","Imagen no disponible");
          wrap.append(hint);
        }
      };
      media.addEventListener("error",failure,{once:true});
      media.addEventListener("load",()=>{wrap.classList.remove("ga-failed");wrap.querySelector(".ga-unavailable")?.remove()},{once:true});
      if(media.complete&&!media.naturalWidth)failure();
    }
    return true;
  }
  function cut(frameEl){
    const media=frameEl?.querySelector("img,svg.finish-photo");
    const src=pathOf(media);
    if(!src)return;
    return frame(frameEl,media,src);
  }
  function unit(name,src,lazy){
    const body=document.createElement("span");
    body.className="ga-shot";
    const image=new Image();
    image.alt="";image.decoding="async";image.loading=lazy?"lazy":"eager";
    if(!lazy)image.fetchPriority="high";
    image.src=src;
    if(!frame(body,image,src))return null;
    return {name,body};
  }
  function lineItem(card,i){
    const desc=card.querySelector(".desc");
    const title=desc?.querySelector("strong")?.textContent;
    const option=desc?.querySelector("span")?.textContent;
    const src=pathOf(card.querySelector(".picture img,.picture .finish-photo"));
    if(!src||!title)return null;
    return unit([title,option].filter(Boolean).join(" · "),src,true);
  }
  function leadStage(lead){
    const mount=lead.querySelector(".rig-hinge"),open=mount?.querySelector("button.card");
    const colors=Array.from(lead.querySelectorAll("button[data-armor]"));
    const product=api.byId.get(open?.dataset.detail);
    if(!product||!mount||colors.length<3||mount.querySelector(".ga-stage"))return;
    const list=colors.map(c=>product.choices.find(v=>v.code===c.dataset.armor));
    const start=colors.findIndex(c=>c.getAttribute("aria-pressed")==="true");
    if(start<0||list.some(v=>!v))return;
    const items=list.map((v,i)=>unit(colors[i].ariaLabel||v.label[api.lang()],v.photo,i!==start));
    if(items.some(x=>!x))return;
    const stage=document.createElement("div");stage.className="ga-stage ga-colors";
    const sync=track(api,stage,items,start,i=>colors[i].click(),()=>open.click(),relative,landing,tr("Base 13 colors","Colores de Base 13"));
    if(!sync)return;
    mount.prepend(stage);mount.classList.add("ga-has-stage");
    colors.forEach((c,i)=>c.addEventListener("click",()=>sync(i)));
    const colorRow=lead.querySelector(".m13-roster");
    colorRow.addEventListener("keydown",e=>{
      if(e.defaultPrevented){
        const cur=colors.findIndex(c=>c.getAttribute("aria-pressed")==="true");
        if(cur>=0)sync(cur);
      }
    });
    // Keep the full discount breakdown and its original account button reachable.
    const tile=lead.querySelector(".lead-offer .tile");
    const fold=()=>{
      const table=tile?.querySelector(".price-wrap > .ct-table");
      const total=table?.querySelector(".ct-total .ct-pct");
      if(!total||!table.querySelector(".ct-row:not(.ct-total)"))return;
      const disclosure=document.createElement("details"),title=document.createElement("summary");
      disclosure.className="ga-offers";
      title.textContent=tr("Discounts","Descuentos")+"  "+total.textContent;
      table.replaceWith(disclosure);disclosure.append(title,table);
    };
    fold();if(tile)new MutationObserver(fold).observe(tile,{childList:true});
  }
  function shelfStage(section){
    const row=section.querySelector(".shelf-items"),k=section.dataset.shelf;
    if(!row||row.children.length<3||!["featured","anime","figures","shadow"].includes(k))return;
    const cards=Array.from(row.children);
    if(!cards.every(el=>el.matches("article")&&el.querySelector(".card[data-detail]")))return;
    const items=cards.map(lineItem);
    if(items.some(x=>!x))return;
    const key=el=>el.dataset.character?el.dataset.savedItem+"~"+el.dataset.character:el.id;
    const initial=Math.max(0,cards.findIndex(el=>key(el)===memory.get(k)));
    const stage=document.createElement("div");stage.className="ga-stage";
    const display=i=>{
      cards.forEach((card,j)=>{card.hidden=i!==j});
      memory.set(k,key(cards[i]));
    };
    const sync=track(api,stage,items,initial,display,i=>cards[i].querySelector(".card").click(),relative,landing,section.querySelector("h2").textContent);
    if(!sync)return;
    section.classList.add("ga-carousel");
    row.before(stage);display(initial);
  }
  return (grid,lead)=>{
    if(wheel&&!lead.hidden)leadStage(lead);
    const activeSection=grid.querySelector(':scope > [data-shelf="featured"] .shelf-items');
    if(activeSection){
      const bike=activeSection.querySelector("#new-trail-bike");
      if(bike)activeSection.append(bike);
    }
    const latest=grid.querySelector(':scope > [data-shelf="arrivals"]');
    if(latest&&grid.lastElementChild!==latest)grid.append(latest);
    for(const table of grid.querySelectorAll('.shelf-grid .ct-table:not(.shelf-discount)')){
      const total=table.querySelector(".ct-total");
      if(total&&!table.querySelector(".ct-reg")){
        table.replaceChildren(total);table.classList.add("shelf-discount");
      }
    }
    for(const section of grid.querySelectorAll(".catalog-group:not([data-ga])")){
      section.dataset.ga="";
      if(wheel)shelfStage(section);
    }
    for(const wrap of grid.querySelectorAll(".picture:not(.ga-portrait),.bundle-visual:not(.ga-portrait),.arrival-image:not(.ga-portrait)")){
      if(wrap.closest(".ga-carousel")||wrap.querySelector(".trio-pics"))continue;
      cut(wrap);
    }
    for(const container of grid.querySelectorAll("[data-catalog-kit]:not([data-ga])")){
      container.dataset.ga="";
      // The warehouse viewer replaces a photograph only after successful load.
      new MutationObserver(()=>{
        const photo=container.querySelector(".arrival-image");
        if(photo?.querySelector(":scope > img"))cut(photo);
      }).observe(container,{childList:true,subtree:true});
    }
  };
}


// The studio floor belongs to the page. Artwork occupies its own normalized
// viewport, so the optical size and baseline don't depend on a source montage.
const studioCSS=`
body[data-gallery]{
  --ga-ink:var(--text);--ga-quiet:var(--muted);--ga-red:#ff5662;--ga-light:rgba(207,221,247,.22);
  --ga-shine:rgba(167,198,239,.16);--ga-floor:rgba(0,0,0,.72);--ga-line:#bac7e342;
  --ga-action:#ed3144;--ga-chip:#272e3d;--ga-base:#11151e;--ga-page:#11151e
}
html[data-theme=light] body[data-gallery]{
  --ga-ink:#131928;--ga-quiet:#525d70;--ga-red:#be1c30;--ga-light:#fff;
  --ga-shine:rgba(201,211,224,.62);--ga-floor:#2b374c65;--ga-line:#808b9c66;
  --ga-action:#c6192c;--ga-chip:#e0e6ed;--ga-base:#e9edf2;--ga-page:#f2f4f7
}
body[data-gallery][data-page=shop]{background:var(--ga-page);color:var(--ga-ink)}
body[data-gallery][data-page=shop] main#top{background:transparent}
body[data-gallery][data-page=shop] .channel-ribbon{margin-top:34px}
body[data-gallery][data-page=shop] #new{padding-block-start:10px}
body[data-gallery][data-page=shop] #heading h2{font:700 clamp(22px,5.7vw,32px)/1.15 Chakra,Inter,sans-serif;letter-spacing:-.045em;color:var(--ga-ink)}
body[data-gallery][data-page=shop] #heading h2 sup{color:var(--ga-quiet);font:600 13px/1 Inter,sans-serif;margin-left:.25em}
body[data-gallery][data-page=shop] #filters button{border:0;box-shadow:none;min-height:42px;font-size:14px;padding:9px 14px}
body[data-gallery][data-page=shop] #filters [aria-pressed=false]{background:transparent;color:var(--ga-quiet)}
body[data-gallery][data-page=shop] #grid.shelves{gap:clamp(32px,5vw,64px)}
body[data-gallery][data-page=shop] #grid .catalog-group{min-width:0;background:none;border:0;isolation:isolate}
body[data-gallery][data-page=shop] #grid .shelf-heading{color:var(--ga-ink);gap:10px;margin:0 0 6px;min-height:36px;align-items:center}
body[data-gallery][data-page=shop] #grid .shelf-heading h2{display:flex;align-items:center;gap:9px;letter-spacing:-.032em;font:700 clamp(20px,4.5vw,26px)/1.18 Chakra,Inter,sans-serif}
body[data-gallery][data-page=shop] #grid .shelf-heading h2:before{content:"";width:4px;height:.78em;transform:skewX(-13deg);background:var(--ga-red);display:block;margin-left:2px}
body[data-gallery][data-page=shop] #grid.shelves .shelf-grid{
  display:grid;grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:repeat(auto-fill,minmax(min(215px,100%),1fr));
  column-gap:clamp(12px,2.4vw,26px);row-gap:30px;overflow:visible;padding:0;scroll-snap-type:none;align-items:stretch;
}
body[data-gallery][data-page=shop] #grid .shelf-grid>*{min-width:0;width:100%;max-width:none;scroll-snap-align:none}
body[data-gallery][data-page=shop] #grid.shelves .shelf-grid :is(article,.arrival-tile,.page-arrivals,.card,.tile),body[data-gallery][data-page=shop] #grid.shelves .shelf-grid>.bundle-option{
  background:none!important;border:0!important;box-shadow:none!important;border-radius:0;transform:none;overflow:visible;padding:0;gap:0;
}
body[data-gallery][data-page=shop] #grid .shelf-grid article,body[data-gallery][data-page=shop] #grid .shelf-grid>.bundle-option{display:flex;flex-flow:column;min-width:0;align-items:stretch}
body[data-gallery][data-page=shop] #grid .shelf-grid .card{display:block;width:100%;text-align:center;color:var(--ga-ink)}
body[data-gallery][data-page=shop] #grid .shelf-grid :is(.picture,.bundle-visual,.arrival-image){
  display:grid;place-items:center;width:100%;aspect-ratio:4/5;height:auto;max-height:340px;min-height:0;
  background:transparent!important;border:0;border-radius:0;overflow:visible;isolation:isolate;position:relative;
}
body[data-gallery] .ga-portrait{container-type:size;position:relative}
body[data-gallery] #grid.shelves [data-catalog-kit] .arrival-image .ga-shape{padding:0;background:none;top:auto;border:0;border-radius:0;line-height:normal}
body[data-gallery] #grid.shelves .shelf-grid>[data-catalog-kit] .arrival-more,
body[data-gallery] #grid.shelves .shelf-grid>.bundle-option>b{color:var(--ga-ink)!important;background:var(--ga-chip)!important}
body[data-gallery] #grid.shelves [data-catalog-kit] .arrival-info .arrival-color{font-weight:550;font-size:13px}
body[data-gallery] #grid.shelves .shelf-grid article .card .picture .ga-shape{background:none}
body[data-gallery] #grid.shelves .shelf-grid .card .desc {margin-block:0}
body[data-gallery] .ga-portrait:before{
  position:absolute;content:"";inset:0 -5% 0;pointer-events:none;z-index:-1;
  background:radial-gradient(ellipse 51% 53% at 50% 53%,var(--ga-light),transparent)
}
body[data-gallery] .ga-portrait:after{
  content:"";position:absolute;pointer-events:none;bottom:0;left:10%;width:80%;height:12%;z-index:-1;
  background:radial-gradient(ellipse 46% 34%,var(--ga-floor),transparent);opacity:.74
}
body[data-gallery] .ga-portrait>.ga-shape{
  display:block;position:absolute;left:50%;bottom:6%;transform:translateX(-50%);overflow:clip;contain:paint;
  width:min(97cqw,calc(83cqh * var(--ratio)));height:min(83cqh,calc(97cqw / var(--ratio)));
  pointer-events:none;transition:transform .24s cubic-bezier(.2,.8,.2,1)
}
body[data-gallery] :is(#grid,#shop-lead) .ga-portrait .ga-shape>:is(img,svg.finish-photo){
  position:absolute!important;display:block;left:var(--mx)!important;top:var(--my)!important;
  width:var(--mw)!important;height:var(--mh)!important;min-height:0!important;max-height:none!important;max-width:none!important;
  aspect-ratio:auto;clip-path:var(--clip);-webkit-clip-path:var(--clip);pointer-events:none;user-select:none;-webkit-user-drag:none;
  padding:0;margin:0;object-fit:fill!important;transform:none!important;opacity:1;filter:none;mix-blend-mode:normal
}
html[data-theme=light] body[data-gallery] .ga-portrait>.ga-shape:has(img[src*="S68a7318"],img[src*="ref02-"],img[src*="squad-white"]){filter:drop-shadow(0 1px 1px #18233530) drop-shadow(0 -1px 6px #17283d1c)}
body[data-gallery] .ga-shape svg.finish-photo :is(rect,text),body[data-gallery] .ga-failed img,body[data-gallery] #grid .ga-shape img[hidden]{display:none!important}
body[data-gallery] .ga-unavailable{display:block;font:500 13px/1.3 Inter,sans-serif;color:var(--ga-quiet);padding-top:32%}
body[data-gallery][data-page=shop] #grid .shelf-grid .wish,body[data-gallery][data-page=shop] #shop-lead .wish{
  width:44px;height:44px;right:-5px;top:0;background:transparent;border:none;color:var(--ga-ink);z-index:4;box-shadow:none;
}
body[data-gallery][data-page=shop] #grid .shelf-grid .wish[aria-pressed=true],body[data-gallery][data-page=shop] #shop-lead .wish[aria-pressed=true]{color:var(--ga-red)}
body[data-gallery] #grid.shelves .shelf-grid .card .desc{display:flex;flex-direction:column;gap:4px;text-align:center;align-items:center;padding:8px 0 0;min-height:0}
body[data-gallery] #grid.shelves .shelf-grid .card .desc small{display:none}
body[data-gallery] #grid.shelves .shelf-grid .card .desc small:has(+strong:last-child){display:block}
body[data-gallery] #grid.shelves .shelf-grid #new-trail-bike .card .desc small{display:block;color:var(--ga-quiet);font:600 12px/1.25 Inter,sans-serif;text-transform:none}
body[data-gallery] #grid.shelves .shelf-grid :is(.card .desc strong,.arrival-info h2,.bundle-info strong){
  font:700 clamp(16px,4.4vw,20px)/1.1 Chakra,Inter,sans-serif;letter-spacing:-.024em;text-transform:none;color:var(--ga-ink);
  max-width:100%;text-wrap:balance;overflow-wrap:anywhere;height:auto;min-height:0;margin:0;
}
body[data-gallery] #grid.shelves .shelf-grid :is(.card .desc>span,.bundle-info>span,.bundle-bill>span:not(.bundle-price),.arrival-color){font:500 13px/1.35 Inter,sans-serif;color:var(--ga-quiet);text-wrap:balance}
body[data-gallery] #grid.shelves .shelf-grid .tile{margin-top:auto;padding:10px 0 0;display:flex;flex-direction:column}
body[data-gallery] #grid.shelves .shelf-grid .price-wrap:has(.shelf-discount){display:flex;flex-direction:column;align-items:center;gap:3px;position:static;padding:0}
body[data-gallery] #grid.shelves .shelf-grid .shelf-discount{display:none}
body[data-gallery] #grid.shelves .shelf-grid .price-pair,body[data-gallery] #grid.shelves .shelf-grid .bundle-price{
  display:flex;flex-flow:row wrap;align-items:baseline;justify-content:center;column-gap:7px;row-gap:2px;max-width:100%;
}
body[data-gallery] #grid.shelves .shelf-grid :is(.price-pair .final-num,.bundle-price){
  color:var(--ga-ink);font:750 clamp(16px,4.3vw,20px)/1.15 Inter,sans-serif;white-space:normal;overflow-wrap:anywhere;letter-spacing:-.036em
}
body[data-gallery] #grid.shelves .shelf-grid :is(.bundle-price s,.price-reference,.price-reference s){font:500 13px/1.15 Inter,sans-serif;color:var(--ga-quiet);letter-spacing:-.025em}
body[data-gallery][data-page=shop] #grid.shelves .shelf-grid :is(.tile .cta.wide,.bundle-option>b,.arrival-more){
  display:flex;align-items:center;justify-content:center;gap:6px;border:0;min-height:44px;padding:9px 5px;min-width:0;
  border-radius:24px;background:var(--ga-action);color:#fff;font:700 14px/1.25 Inter,sans-serif;
  letter-spacing:-.018em;box-shadow:none;width:100%;margin:11px 0 0;white-space:normal;text-align:center;
}
body[data-gallery][data-page=shop] #grid.shelves .shelf-grid :is(.bundle-option>b,.arrival-more){background:var(--ga-chip);color:var(--ga-ink)}
body[data-gallery][data-page=shop] #grid.shelves .shelf-grid :is(.bundle-option>b,.arrival-more) svg{display:none}
body[data-gallery] #grid.shelves .shelf-grid .bundle-visual>span{background:none;border:0;color:var(--ga-ink);font:700 17px Chakra,Inter,sans-serif;right:0;top:0}
body[data-gallery] #grid.shelves .shelf-grid :is(.bundle-info,.bundle-bill){padding:5px 0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:5px}
body[data-gallery] #grid.shelves .shelf-grid .bundle-bill{margin-top:auto}
body[data-gallery] #grid.shelves .shelf-grid .bundle-info small{color:var(--ga-quiet);letter-spacing:.02em;font-size:12px}
body[data-gallery] #grid.shelves .shelf-grid [data-arrival]>button[data-enlarge]{display:block;position:relative;isolation:isolate;background:transparent;overflow:visible;border:0;padding:0}
body[data-gallery] #grid.shelves .shelf-grid [data-arrival]>button[data-enlarge]>span{color:var(--ga-red);background:none;border:0;box-shadow:none;font:650 12px/1.25 Inter,sans-serif;position:static;display:block;padding:5px 0;margin:0}
body[data-gallery] #grid.shelves .shelf-grid .arrival-info{display:flex;flex-direction:column;align-items:center;text-align:center;padding:2px 0 0;gap:4px;flex:1}
body[data-gallery] #grid.shelves .shelf-grid .arrival-info>small{color:var(--ga-quiet);font-size:12px;letter-spacing:.01em}
body[data-gallery] #grid.shelves .shelf-grid .arrival-color{display:grid;place-items:center;gap:4px;margin-top:auto}
body[data-gallery] #grid.shelves .shelf-grid .arrival-color small{color:var(--ga-quiet);text-align:center;max-width:100%;overflow-wrap:anywhere}
body[data-gallery] #grid.shelves .shelf-grid .arrival-info>.arrival-finish{display:none}
body[data-gallery] #grid.shelves .shelf-grid .kit-related{border:0;min-height:44px;color:var(--ga-quiet);padding:5px 3px;font-size:13px;background:transparent}
body[data-gallery] :is(#shop-lead,#grid) :focus-visible{outline:3px solid #358cff;outline-offset:2px}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
 body[data-gallery] #grid :is(.card,.bundle-option,[data-enlarge]):hover .ga-shape{transform:translate(-50%,-2.3%) scale(1.045)}
 body[data-gallery] #grid .shelf-grid .tile .cta.wide:hover{filter:brightness(.90)}
}
@media(max-width:740px){
 body[data-gallery][data-page=shop] #grid.shelves .shelf-grid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(12px,4vw,26px)}
 body[data-gallery][data-page=shop] #grid.shelves .shelf-grid :is(.picture,.bundle-visual,.arrival-image){max-height:290px;aspect-ratio:4/5.2}
 body[data-gallery][data-page=shop] #grid.shelves .shelf-grid .price-pair{flex-flow:column;align-items:center;gap:3px}
 body[data-gallery][data-page=shop] #grid.shelves .shelf-grid .price-pair>.price-reference{min-height:16px;line-height:1.2}
}
@media(max-width:365px){body[data-gallery][data-page=shop] #grid.shelves .shelf-grid :is(.tile .cta.wide,.bundle-option>b,.arrival-more){font-size:13px;letter-spacing:-.03em}}
@media(prefers-reduced-motion:reduce){body[data-gallery] .ga-portrait>.ga-shape{transition:none}}
`;


const wheelCSS=`
body[data-gallery=wheel][data-page=shop] #shop-lead{--lead-bg:transparent;margin-bottom:24px}
body[data-gallery=wheel][data-page=shop] #shop-lead>article,body[data-gallery=wheel] #shop-lead :is(.rig-run,.rig-hinge,.lead-offer,.tile){background:none!important;border:none;box-shadow:none;overflow:visible;border-radius:0}
body[data-gallery=wheel] #shop-lead .ga-has-stage>:is(.card,.roster-step,.rig-caption,.finish-index){display:none!important}
body[data-gallery=wheel] #shop-lead .ga-has-stage{height:auto;position:relative}
body[data-gallery=wheel] #shop-lead .rig-run:has(.ga-has-stage){height:auto;min-height:0;position:relative;align-self:center}
body[data-gallery=wheel] :is(.ga-carousel,#shop-lead):has(.ga-stage[data-turning]) :is([data-add],button[data-detail]){cursor:progress}
body[data-gallery=wheel] .ga-stage{position:relative;width:100%;isolation:isolate;min-width:0}
body[data-gallery=wheel] .ga-arena{
  width:100%;max-width:650px;height:clamp(270px,min(94vw,45svh),505px);margin:auto;
  position:relative;isolation:isolate;user-select:none;-webkit-user-select:none;
  touch-action:pan-y pinch-zoom;cursor:grab;overflow:clip;-webkit-tap-highlight-color:transparent;
  background:radial-gradient(ellipse 33% 49% at 50% 55%,var(--ga-light) 22%,transparent),radial-gradient(ellipse 48% 51% at 50% 50%,var(--ga-shine),transparent)
}
body[data-gallery=wheel] .ga-orbit{position:absolute;inset:48% 4.5% 4%;border-radius:50%;border:1px solid var(--ga-line);background:radial-gradient(ellipse at 50% 40%,var(--ga-shine),transparent 72%);pointer-events:none}
body[data-gallery=wheel] .ga-orbit:before{content:"";position:absolute;inset:7%;border-radius:50%;border:1px dashed var(--ga-line);opacity:.65}
body[data-gallery=wheel] .ga-orbit:after{content:"";position:absolute;left:50%;bottom:-3px;width:5px;height:5px;border-radius:50%;background:var(--ga-red)}
body[data-gallery=wheel] .ga-arena .ga-actor{display:block;position:absolute;left:50%;top:50%;width:59.5%;height:98%;touch-action:pan-y pinch-zoom;user-select:none;
  padding:0;min-height:0;max-width:none;transition:none;border:0;box-shadow:none;background:none;transform-origin:50% 50%;color:var(--ga-ink);
  border-radius:36%;overflow:visible;cursor:pointer;contain:layout style;will-change:transform,opacity
}
body[data-gallery=wheel] .ga-arena:active,body[data-gallery=wheel] [data-turning] .ga-arena .ga-actor{cursor:grabbing}
body[data-gallery=wheel] .ga-shot{display:block;position:absolute;inset:0;pointer-events:none}
body[data-gallery=wheel] .ga-shot:before{display:none}
body[data-gallery=wheel] .ga-shot>.ga-shape{width:min(100cqw,calc(93cqh * var(--ratio)));height:min(93cqh,calc(100cqw / var(--ratio)));bottom:6%}
body[data-gallery=wheel] .ga-shot:after{height:10%;bottom:1%}
body[data-gallery=wheel] .ga-motion{display:flex;align-items:center;justify-content:center;gap:12px;position:relative;z-index:2}
body[data-gallery=wheel] .ga-motion button{display:grid;place-items:center;color:var(--ga-ink);background:none;border:none;padding:0;width:44px;height:44px;border-radius:50%}
body[data-gallery=wheel] .ga-motion button:hover{background:var(--ga-chip)}
body[data-gallery=wheel] .ga-status{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
body[data-gallery=wheel] .ga-steps{display:flex;align-items:center;gap:6px}
body[data-gallery=wheel] .ga-steps i{width:5px;height:5px;background:var(--ga-line);border-radius:4px}
body[data-gallery=wheel] .ga-steps i.on{width:17px;background:var(--ga-red)}
body[data-gallery=wheel] .ga-colors .ga-motion{position:absolute;left:0;right:0;bottom:8%;justify-content:space-between;pointer-events:none}
body[data-gallery=wheel] .ga-colors .ga-motion button{pointer-events:auto}
body[data-gallery=wheel] .ga-colors .ga-steps{display:none}
body[data-gallery=wheel] #shop-lead .m13-roster{max-width:312px;margin:3px auto 6px}
body[data-gallery=wheel] #shop-lead .m13-roster button:before{width:21px;height:21px}
body[data-gallery=wheel] #shop-lead .m13-roster button[aria-pressed=true]:before{outline-offset:4px}
body[data-gallery=wheel] #shop-lead .tile .price-wrap{display:flex;flex-flow:column-reverse;gap:1px;align-items:stretch}
body[data-gallery=wheel] #shop-lead .tile .final-num{color:var(--ga-ink)}
body[data-gallery=wheel] #shop-lead .ga-offers{width:100%;color:var(--ga-quiet)}
body[data-gallery=wheel] #shop-lead .ga-offers summary{padding:12px 0;cursor:pointer;font:650 14px/1.25 Inter,sans-serif;min-height:42px}
body[data-gallery=wheel] #shop-lead .lead-offer .tile .cta{border-radius:32px;justify-content:center;text-align:center;padding-inline:14px}
body[data-gallery=wheel][data-page=shop] #grid.shelves .ga-carousel .shelf-items{display:grid;grid-template-columns:minmax(0,1fr);max-width:400px;margin:auto}
body[data-gallery=wheel][data-page=shop] #grid.shelves .ga-carousel .shelf-items article[hidden],body[data-gallery=wheel][data-page=shop] #grid.shelves .ga-carousel .card .picture{display:none!important}
body[data-gallery=wheel][data-page=shop] #grid .ga-carousel .card .desc{padding:0 38px}
body[data-gallery=wheel][data-page=shop] #grid .ga-carousel .card .desc strong{font-size:23px}
body[data-gallery=wheel][data-page=shop] #grid .ga-carousel .price-pair{flex-flow:row;align-items:baseline;gap:10px}
body[data-gallery=wheel][data-page=shop] #grid .ga-carousel .shelf-grid article{max-width:100%;height:100%}
@media(max-width:740px){
 body[data-gallery=wheel] #shop-lead .lead-offer{padding:8px 2px}
 body[data-gallery=wheel] #shop-lead .lead-offer h1{font-size:clamp(22px,7.6vw,32px)}
 body[data-gallery=wheel] #shop-lead .tile .price-wrap{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px;align-items:center}
 body[data-gallery=wheel] #shop-lead .ga-offers[open]{grid-column:1/-1;grid-row:2}
 body[data-gallery=wheel] #shop-lead .ga-offers:not([open]){grid-column:2;grid-row:1}
 body[data-gallery=wheel] #shop-lead .tile .final-frame{grid-column:1;grid-row:1}
}
@media(max-width:370px){body[data-gallery=wheel] #shop-lead .tile .price-pair{flex-wrap:wrap}}
`;
