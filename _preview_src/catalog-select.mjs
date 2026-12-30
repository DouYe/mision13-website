// Preview only. The approved storefront renderer and its commercial data are
// shared with the live edition. Adapt trusted functions, never product text
// from a URL. A missing anchor must leave the existing controller usable.
function replaceOnce(start,parts){
  let text=start;
  for(const [before,after] of parts){
    if(text.split(before).length!==2)return start;
    text=text.replace(before,()=>after);
  }
  return text;
}

// Apply the same restrictions as the original grid. Expand only already
// listed character choices. In particular, colors and pack sizes stay grouped.
export function characterRows(p,limit){
  if(p?.id!=="new-ref-02"||p.type!=="anime"||!p.formatChoice)return null;
  return p.choices.filter(c=>c.photo&&limit(p,c.code)>0).map(c=>({
    p,code:c.code,id:p.id+"~"+c.code,choose:false,character:c
  }));
}

// Merchandising only. Each photograph keeps its original product + choice,
// including the separate 14 cm listing. Never combine stock or cart lines.
export function sorcererEditions(pool,limit,tr){
  const title=tr("Infinity Sorcerer","Hechicero Infinito");
  const styles={
    grey:tr("Gray pants · Blindfold","Pantalón gris · Venda"),
    black:tr("Black · Glasses & red arc","Negro · Gafas y arco rojo"),
    black1:tr("Black · Blindfold","Negro · Venda"),
    split:tr("Gray pants · Blue arc","Pantalón gris · Arco azul"),
    original:tr("Black · Red spiral","Negro · Espiral roja")
  };
  const rows=[];
  for(const id of ["new-ref-02","new-ref-01"]){
    const p=pool.find(x=>x.id===id&&x.type==="anime"&&!x.separateTab&&!x.conceptOnly&&x.group!=="drafts");
    if(!p)continue;
    const base=id==="new-ref-01";
    if(base?p.choices.length:!p.formatChoice)continue;
    for(const c of base?[{code:"",photo:p.photo}]:p.choices){
      const style=base?"original":c.code;
      if(!Object.hasOwn(styles,style)||!c.photo||!(limit(p,c.code)>0))continue;
      rows.push({p,code:c.code,id:p.id+(base?"":"~"+c.code),photo:c.photo,label:styles[style],title});
    }
  }
  return rows;
}

// One clock beside the price for offers with the same deadline. A different
// deadline retains its own row clock. The store's existing timer drives both.
export function detailClock(panel,tr,now){
  const box=panel.querySelector(".inner.product .price-wrap");
  const price=box?.querySelector(".final-frame");
  const times=Array.from(box?.querySelectorAll(".ct-row:not(.ct-email) time[data-end]")||[]);
  if(!price||!times.length)return;
  const ends=times.map(el=>Date.parse(el.dataset.end));
  if(ends.some(t=>!Number.isFinite(t)||t<=now))return;
  const deadline=Math.min(...ends),clock=times[ends.indexOf(deadline)];
  const distinct=new Set(ends).size;
  const bar=document.createElement("div");
  bar.className="offer-expiry";
  bar.textContent=distinct===1?tr("Sale ends in","La oferta termina en"):tr("Next offer ends in","La próxima oferta termina en");
  for(const [i,el] of times.entries())if(ends[i]===deadline){
    el.parentElement.classList.add("shared-end");
    el.remove();
  }
  clock.className="sale-clock";
  clock.dateTime=clock.dataset.end;
  clock.setAttribute("role","timer");
  bar.append(clock);
  box.prepend(price,bar);
  box.classList.add("timed-price");
}

// The catalog and all product dialogs use the same controller tick. Do not
// start another interval or convert a multi-day campaign to a repeating day.
export function saleTime(iso,now){
  const ms=Date.parse(iso)-now;
  if(!Number.isFinite(ms))return "";
  const seconds=Math.max(0,Math.ceil(ms/1000));
  const pad=x=>String(Math.floor(x)).padStart(2,"0");
  return pad(seconds/3600)+":"+pad(seconds%3600/60)+":"+pad(seconds%60);
}
export function saleStrip(offers,tr,timer,now){
  const ends=offers.filter(e=>e.pct>0&&e.pct<=100&&Number.isFinite(e.pct)&&
    Date.parse(e.startUtc)<=now&&Date.parse(e.endUtc)>now).map(e=>Date.parse(e.endUtc));
  if(!ends.length)return "";
  const iso=new Date(Math.min(...ends)).toISOString();
  const label=new Set(ends).size===1?tr("Sale ends in","La oferta termina en"):tr("Next offer ends in","La próxima oferta termina en");
  return '<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.9"><circle cx="12" cy="13.5" r="8.3"/><path d="M10 2h4m-2 0v3m0 4.5v4l3 1.5m3-7 2-2"/></svg>'+
    '<span>'+label+'</span><time role="timer" aria-live="off" datetime="'+iso+'" data-end="'+iso+'">'+timer(iso)+'</time>';
}

// Price comparisons stay in the preview. Calculate in market minor units,
// rounding the discount down like the storefront. Never stack reductions on
// the extra pieces or increase a lower existing unit price.
export function compareFigures(q,n,precision){
  if(![1,2,3].includes(n)||![0,2].includes(precision)||![q?.regular,q?.finalPrice].every(x=>Number.isFinite(x)&&x>0))return null;
  const k=10**precision,first=Math.round(q.finalPrice*k),regular=Math.round(q.regular*k);
  if(first>regular||first<=Math.ceil(regular/2))return null;
  const next=regular-Math.floor(regular/2);
  return {first:first/k,next:next/k,total:(first+next*(n-1))/k,saving:((first-next)*(n-1))/k};
}

// A palette can be revisited and resized without changing a fixed set, an
// active product option or a bag line. Images and labels come from the same
// collection as the loose kits. No customer or purchase identifiers.
export function colorPlan(families,previous){
  const models=families.filter(f=>f.category==="figures"&&f.colors.length);
  const first=models[0];
  const sizes=[2,3,6,9];
  const count=sizes.includes(previous?.count)?previous.count:3;
  const slots=Array.from({length:9},(_,i)=>{
    const old=previous?.slots?.[i],model=models.find(m=>m.slug===old?.slug)||first;
    const color=model.colors.find(c=>c.key===old?.key)||model.colors[i%model.colors.length];
    return {slug:model.slug,key:color.key};
  });
  const current={count,slots};
  const read=i=>{
    const model=models.find(m=>m.slug===slots[i].slug);
    return {model,color:model.colors.find(c=>c.key===slots[i].key)};
  };
  function choose(i,slug,key){
    const model=models.find(m=>m.slug===slug);
    if(!model||!Number.isInteger(i)||i<0||i>=current.count)return;
    const color=key===undefined?model.colors.find(c=>c.key===slots[i].key)||model.colors[0]:model.colors.find(c=>c.key===key);
    if(color)slots[i]={slug,key:color.key};
  }
  return {current,read,choose,models,sizes,resize(n){if(sizes.includes(n))current.count=n}};
}

export function figurePlanner(api,escape,collection,colorPlan,compareFigures){
  const {tr}=api;
  const short=m=>m.name.split(" · ")[0].replace("Aracno Spider-Mech","Aracno");
  let saved=null,dialog;
  const counter=i=>String(i+1).padStart(2,"0");
  function banner(size){
    const button=document.createElement("button");
    button.type="button";button.className="mix-launch";
    button.setAttribute("aria-haspopup","dialog");
    if(size)button.dataset.mixSize=size;
    paintBanner(button);
    button.onclick=event=>{event.stopPropagation();open(saved?0:size)};
    return button;
  }
  function paintBanner(button){
    const plan=colorPlan(collection(tr),saved),fixed=Number(button.dataset.mixSize);
    const n=saved?plan.current.count:fixed||plan.current.count;
    const pics=Array.from({length:Math.min(n,3)},(_,i)=>plan.read(i).color.image);
    const title=saved?tr("Edit my lineup","Editar mi equipo"):tr("Build your own set","Arma tu pack");
    const tip=fixed?n+tr(" figures · Separate from this set"," figuras · Aparte de este pack"):
      saved?n+tr(" figures · Change colors"," figuras · Cambia colores"):tr("Choose every color · 2, 3, 6 or 9","Elige cada color · 2, 3, 6 o 9");
    button.innerHTML=`<span class="mix-fan" aria-hidden="true">${pics.map(src=>`<img src="${src}" alt="" width="44" height="54" loading="lazy">`).join("")}</span><span><b>${title}</b><span>${tip}</span></span><i aria-hidden="true">→</i>`;
  }
  function open(size){
    const plan=colorPlan(collection(tr),saved);
    if(size)plan.resize(size);
    let active=0;
    if(!dialog){
      dialog=document.createElement("dialog");
      dialog.className="mix-picker";dialog.setAttribute("aria-labelledby","mix-title");
      document.body.append(dialog);
      const close=()=>{if(dialog.open)dialog.close()};
      document.addEventListener("m13:page",close);
      window.addEventListener("popstate",close);
    }
    const btn=(attr,value,pressed,html,label="")=>`<button type="button" data-mix-${attr}="${value}" aria-pressed="${pressed}" ${label?`aria-label="${escape(label)}"`:""}>${html}</button>`;
    const number=tr("Number of figures","Número de figuras");
    const group=(label,css,html)=>`<div role="group" aria-label="${label}" class="${css}">${html}</div>`;
    function draw(focus){
      const n=plan.current.count,{model,color}=plan.read(active);
      const title=tr("Build your own set","Arma tu pack");
      const slots=Array.from({length:n},(_,i)=>{
        const s=plan.read(i),name=short(s.model)+" · "+s.color.label;
        return btn("slot",i,i===active,`<img src="${s.color.image}" alt="" decoding="async"><span>${counter(i)}</span><i data-finish="${s.color.key}"></i>`,tr("Figure ","Figura ")+(i+1)+" · "+name);
      });
      const y=dialog.scrollTop;
      dialog.innerHTML=`<div class="mix-head"><h2 id="mix-title">${title}</h2><button type="button" data-mix-close aria-label="${tr("Close","Cerrar")}" autofocus>×</button></div>
        <div class="mix-body"><div class="mix-count"><b>${tr("Figures","Figuras")}</b>${group(number,"mix-sizes",plan.sizes.map(v=>btn("count",v,n===v,v,v+tr(" figures"," figuras"))).join(""))}</div>
        ${group(tr("Pick a figure to edit","Elige una figura para editar"),"mix-slots mix-n"+n,slots.join(""))}
        <div class="mix-now" aria-live="polite"><b>${tr("Figure ","Figura ")+counter(active)}</b><span>${short(model)} · ${color.label}</span></div>
        ${group(tr("Model","Modelo"),"mix-models",plan.models.map(m=>btn("model",m.slug,m===model,short(m))).join(""))}
        ${group("Color","mix-colors",model.colors.map(c=>btn("color",c.key,c===color,`<i data-finish="${c.key}"></i>`,c.label)).join(""))}
        <div class="mix-hint">${tr("Tap a figure, then pick its model and color. Custom sets can’t be ordered yet.","Toca una figura y elige su modelo y color. Aún no se pueden pedir packs personalizados.")}</div></div>
        <div class="mix-footer"><button type="button" data-mix-keep>${tr("Keep on this page","Conservar en esta página")} <span aria-hidden="true">✓</span></button></div>`;
      if(focus){
        const target=dialog.querySelector(focus);
        target?.focus({preventScroll:true});dialog.scrollTop=y;
        const bounds=dialog.getBoundingClientRect(),r=target?.getBoundingClientRect();
        if(r&&(r.top<bounds.top+64||r.bottom>bounds.bottom-72))target.scrollIntoView({block:"nearest",inline:"nearest"});
      }
    }
    dialog.onclick=e=>{
      e.stopPropagation();
      const b=e.target.closest("button");
      if(!b){if(e.target===dialog)dialog.close();return}
      const a=b.dataset;
      if("mixClose" in a){dialog.close();return}
      if("mixKeep" in a){
        saved=plan.current;
        document.querySelectorAll(".mix-launch").forEach(paintBanner);
        dialog.close();return;
      }
      if(a.mixCount){plan.resize(Number(a.mixCount));active=Math.min(active,plan.current.count-1);draw('[data-mix-count="'+a.mixCount+'"]')}
      else if(a.mixSlot){active=Number(a.mixSlot);draw('[data-mix-slot="'+active+'"]')}
      else if(a.mixModel){plan.choose(active,a.mixModel);draw('[data-mix-model="'+a.mixModel+'"]')}
      else if(a.mixColor){plan.choose(active,plan.read(active).model.slug,a.mixColor);draw('[data-mix-color="'+a.mixColor+'"]')}
    };
    draw();dialog.showModal();dialog.scrollTop=0;
  }
  function compare(anchor,product,code,count=2,opened=false){
    if(!anchor||!product||!["figures","anime"].includes(product.type))return;
    const precision=api.setup.rates[api.currency()]?.[2];
    const quote=()=>api.quoteItem(product,code);
    if(!compareFigures(quote(),2,precision))return;
    const box=document.createElement("details");
    box.className="mix-compare";
    box.innerHTML=`<summary><span>−50%</span><b>${tr("2nd & 3rd figures","2.ª y 3.ª figura")}<small>${tr("Estimate only · Not applied at checkout","Solo estimación · No se aplica al pagar")}</small></b><i aria-hidden="true">+</i></summary>
      <div class="mix-math"><div class="mix-units" role="group" aria-label="${tr("Compare quantities","Comparar cantidades")}">${[1,2,3].map(n=>`<button type="button" data-mix-units="${n}">${n} ${n===1?tr("figure","figura"):tr("figures","figuras")}</button>`).join("")}</div>
      <div class="mix-result" aria-live="polite"></div><small>${tr("Same figure. The first keeps its current price. Each extra is half the regular price, with no other discounts. Shipping excluded.","Misma figura. La primera conserva su precio actual. Cada extra cuesta la mitad del precio regular, sin otros descuentos. Envío aparte.")}</small></div>`;
    function update(n){
      const result=compareFigures(quote(),n,precision);
      if(!result){box.remove();return}
      box.querySelectorAll("[data-mix-units]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.mixUnits)===n)));
      const formula=[api.money(result.first),...Array(n-1).fill(api.money(result.next))].join(" + ");
      box.querySelector(".mix-result").innerHTML=`<span>${formula}</span><b>${tr("Estimated total","Total estimado")} <strong>${api.money(result.total)}</strong></b>${result.saving?`<span>${tr("Extra savings","Ahorro adicional")} · ${api.money(result.saving)}</span>`:""}`;
    }
    box.onclick=e=>{
      e.stopPropagation();
      const n=e.target.closest("[data-mix-units]")?.dataset.mixUnits;
      if(n)update(Number(n));
    };
    update(count);box.open=opened;anchor.after(box);
  }
  function mount(p,code,panel){
    if(!panel||!p)return;
    if(p.type==="packs"||p.id==="new-multicolor"||code?.startsWith("pick.")){
      const n=p.packCount||p.choices.find(c=>c.code===code)?.count||(code?.startsWith("pick.")?code.split(".").length-1:3);
      const available=panel.querySelector("[data-configure]");
      if(available)available.textContent=tr("Shop kits by color","Comprar kits por color")+" ↗";
      const place=available||panel.querySelector(".price-wrap")||panel.querySelector("h2");
      place?.after(banner(n));return;
    }
    if(code!=="rig")compare(panel.querySelector(".price-wrap"),p,code);
  }
  function arrival(el,slug,key){
    const id={base:"new-squad-base",clone:"new-clone-8",filo:"new-filo-oscuro",aracno:"new-spider-mech",unidad:"new-dummy-9"}[slug];
    if(!id)return;
    const info=el.querySelector(".arrival-info"),old=info?.querySelector(".mix-compare");
    const units=old?.querySelector('[aria-pressed="true"]')?.dataset.mixUnits,opened=old?.open;
    old?.remove();
    compare(info?.querySelector(".arrival-color"),api.setup.catalog.find(p=>p.id===id),key,Number(units)||2,!!opened);
  }
  return {banner,mount,arrival,collection};
}

export function adaptSelection(start){
  const anchor='if(filter==="saved")return renderSaved(p,i);';
  const cardName="<small>'+p.tag[l]+'</small><strong>'+p.title[l]+'</strong><span>'+label+'";
  const spec="const data=[contents,spec[l===\"es\"?3:2],p===packs&&opt?.description?";
  const pressed='if(a.openChoice){';
  const focus='if(opener)document.querySelector(\'button.card[data-detail="\'+opener+\'"]\')?.focus({preventScroll:true});';
  return replaceOnce(start,[
    [`const timer=iso=>{
    const seconds=Math.max(0,Math.floor((Date.parse(iso)-now())/1000));
    const pad=x=>String(Math.floor(x)).padStart(2,"0");
    return Math.floor(seconds/86400)+"d "+pad(seconds%86400/3600)+":"+pad(seconds%3600/60)+":"+pad(seconds%60);
  };`,`const timer=iso=>(${saleTime})(iso,now());`],
    ['const html=dbgBanner||early||promoBanner||simulation;',`const html=dbgBanner||early||promoBanner||simulation;
      const offer=setup.shopifyPromoSynced&&promoBanner&&!dbgBanner?(${saleStrip})(live,tr,timer,now()):"";
      let strip=$("#catalog-sale");
      if(offer){
        if(!strip){
          strip=document.createElement("div");
          strip.id="catalog-sale";
          $("#filters").before(strip);
        }
        strip.innerHTML=offer;
      }else strip?.remove();`],
    // Use the existing option-specific photograph, quote, wish and add logic.
    [anchor,anchor+`
      if(!ext?.isDebug?.()&&p.type==="anime"){
        const familyRows=editions(subset);
        const rows=(${characterRows})(p,lineLimit);
        const distinct=rows?.filter(r=>!familyRows.some(v=>v.id===r.id));
        if(familyRows.some(v=>v.p===p)){
          const here=familyRows[0].p===p;
          const head=familyRows.find(v=>v.id===lastEdition)||familyRows[0];
          const grouped=here?renderSaved({...head,choose:false,groupSize:familyRows.length,
            character:{label:{[l]:head.title+" · "+head.label}}},i):"";
          return grouped+(distinct||[]).map((row,j)=>renderSaved(row,i+j+1)).join("");
        }
        if(rows)return rows.map((row,j)=>renderSaved(row,i+j)).join("");
      }`],
    ["const {p,code,id,choose}=row;",`const {p,code,id,choose,character,groupSize}=row;
      const parts=character?.label[l].split(" · ");
      const edition=groupSize?(groupSize===1?row.label:groupSize+tr(" styles"," estilos"))+" · 14 cm":character?parts.slice(1).join(" · "):"";
      const readable=character?parts[0]:p&&(styleOf(p,code)?.title||p.title[l]);`],
    ["const open='data-detail=\"'+p.id+'\" data-open-choice=\"'+id+'\"';",
     `const open='data-detail="'+p.id+'" '+(character?'data-edition':'data-open-choice')+'="'+id+'"';`],
    ["return '<article data-saved-item=",`return '<article '+(character?'id="'+p.id+'--'+code+'" data-character="'+code+'" ':'')+'data-saved-item=`],
    ['const call=buyable?',`const call=groupSize?'<button type="button" class="cta wide" '+open+' aria-label="'+tr("Choose style","Elige estilo")+' · '+readable+'">'+tr("Choose style","Elige estilo")+'</button>':buyable?`],
    [cardName,`<small>'+(character||styleOf(p,code)?tr("Collector series","Serie coleccionista"):p.tag[l])+'</small><strong>'+readable+'</strong><span>'+(edition||label)+'`],
    ['if(a.slide!==undefined&&selected){','if(a.slide!==undefined&&selected&&dialog.open&&dialog.contains(el)){'],
    ['photoTag(pictures[activeImage],p.title[l],true)',`photoTag(pictures[activeImage],styleOf(p)?styleOf(p).title+" · "+styleOf(p).label:singleEdition(p)?option.label[l]:p.title[l],true)`],
    [pressed,`if(a.styleKey){
        const next=editions(items).find(v=>v.id===a.styleKey);
        if(!next||!dialog.open||!el.closest(".sorcerer-styles")||!selected||!styleOf(selected))return;
        const pos=dialog.scrollTop;
        if(next.code)sizes.set(next.p.id,next.code);
        lastEdition=next.id;activeImage=0;
        detail(next.p,false);list();dialog.scrollTop=pos;
        panel.querySelector('.sorcerer-styles [aria-pressed="true"]')?.focus({preventScroll:true});
        return;
      }
      if(a.edition){
        const row=readSaved(a.edition);
        if(!row?.p||row.p.id!==a.detail||row.choose||row.code&&!choice(row.p,row.code))return;
        const {p,code}=row;
        if(!lineLimit(p,code)){recoverOption(p,code);return}
        opener=row.id;
        if(code)sizes.set(p.id,code);
        detail(p);return;
      }
      if(a.rosterFinish&&a.detail===built?.id&&choice(built,a.rosterFinish)){
        opener=built.id;
        if(!lineLimit(built,a.rosterFinish)){recoverOption(built,a.rosterFinish);return}
        sizes.set(built.id,a.rosterFinish);
      }
      ${pressed}`],
    [focus,`if(opener&&editions(items).some(v=>v.id===opener))document.querySelector('#grid .card[data-edition="'+(lastEdition||opener)+'"], #grid .card[data-open-choice="'+opener+'"]')?.focus({preventScroll:true});
    else if(opener?.includes("~"))document.querySelector('button.card[data-edition="'+opener+'"]')?.focus({preventScroll:true});
    else ${focus}`],
    ["function chooser(p){",`let lastEdition="";
    const editions=pool=>ext?.isDebug?.()?[]:(${sorcererEditions})(pool,lineLimit,tr);
    const styleOf=(p,code=chosen(p))=>p&&(p.id==="new-ref-01"||p.id==="new-ref-02")?
      editions(items).find(row=>row.p===p&&row.code===code):null;
    function stylePicker(active){
      const label=tr("Style","Estilo");
      lastEdition=active.id;
      return '<div class="style-name" aria-live="polite">'+label+' · <strong>'+active.label+'</strong></div>'+
        '<div class="sorcerer-styles" role="group" aria-label="'+label+'">'+editions(items).map(v=>
          '<button type="button" data-style-key="'+v.id+'" aria-label="'+v.label+'" title="'+v.label+'" aria-pressed="'+(v.id===active.id)+'">'+
          '<img alt="" src="'+v.photo+'" decoding="async"></button>').join("")+'</div>';
    }
    function singleEdition(p){
      return p.id==="new-ref-02"&&p.type==="anime"&&p.formatChoice&&!ext?.isDebug?.();
    }
    function chooser(p){
      const currentStyle=styleOf(p);
      if(currentStyle)return stylePicker(currentStyle);
      if(singleEdition(p))return '<p class="set-name">'+choice(p).label[l]+'</p>';`],
    ['const edit=held?',`const lineName=styleOf(p,size)?.title||p.title[l];
    const edit=held?`],
    [`tr("Remove one ","Quitar una unidad de ")+p.title[l]`,`tr("Remove one ","Quitar una unidad de ")+lineName`],
    [`tr("Add one ","Agregar una unidad de ")+p.title[l]`,`tr("Add one ","Agregar una unidad de ")+lineName`],
    [`image(p,true,size)+'</div><div><strong>'+p.title[l]`,`image(p,true,size)+'</div><div><strong>'+lineName`],
    ['+target.title[l]+(description?', '+(styleOf(target,row?.code)?.title||target.title[l])+(description?'],
    ['const prefix=p===packs?',`const style=styleOf(p,code);
      if(style)return style.label;
      const prefix=p===packs?`],
    ['if(canonical&&!setup.publicStore){ext?.mountPackLadder',`if(setup.shopifyPromoSynced&&!ext?.isDebug?.())(${detailClock})(panel,tr,now());
    if(!ext?.isDebug?.())ext?.mountPlanner?.(p,selection,panel.querySelector(".inner.product"));
    if(canonical&&!setup.publicStore){ext?.mountPackLadder`],
    [spec,`const data=[contents,spec[l==="es"?3:2],singleEdition(p)?tr("One figure in the edition shown.","Una figura en la edición que se muestra."):p===packs&&opt?.description?`],
    ["<h2 id=\"panel-title\">'+p.title[l]+'</h2>'+",`<h2 id="panel-title">'+(styleOf(p)?.title||(singleEdition(p)?option.label[l].split(" · ")[0]:p.title[l]))+'</h2>'+`],
    ["+p.tag[l]+'</small><h2 id=\"panel-title\">'",`+(singleEdition(p)?tr("Collector series","Serie coleccionista"):p.tag[l])+'</small><h2 id="panel-title">'`],
    ["formatSwitch(p)+(custom||built&&",`formatSwitch(p)+(styleOf(p)||singleEdition(p)||custom||built&&`],
    // Changing a displayed color must not remove a whole product from the
    // browseable list. Offer inaccessible finishes for inspection only.
    ["const shown=canonical&&!ext?.isDebug?.()?options.filter(v=>v.limit!==0):options;",
     'const shown=canonical&&!ext?.isDebug?.()&&!swatches?options.filter(v=>v.limit!==0):options;'],
    ["displayedKey:id=>",`rosterOption:(p,code)=>{
        if(!built||p!==built||!choice(p,code)||ext?.isDebug?.())return null;
        const enabled=lineLimit(p,code)>0;
        if(enabled)sizes.set(p.id,code);
        const id=key(p,code);
        const name=enabled?tr("+ Add to bag","+ Agregar a la bolsa"):unavailableLabel(p);
        const full=enabled&&planBag().check(id).full;
        const current=full?limitLink():name;
        const attrs=enabled?'data-add="'+id+'"'+(full?' data-bag-limit':''):'disabled';
        return {enabled,label:chosenText(p,code),heart:wish(p,id),
          tile:(enabled?offerBox(p):'<div class="held-price">'+tr("Choose another color","Elige otro color")+'</div>')+
            '<button type="button" class="cta wide" '+attrs+' aria-label="'+current+' · '+p.title[l]+' · '+chosenText(p,code)+'"><span>'+current+'</span></button>'};
      },displayedKey:id=>`]
  ]);
}

// No gesture tracking or document-wide handlers. The browser owns all
// vertical and multi-touch movement. A direction is locked once per gesture.
export function horizontalStep(dx,dy){
  if(Math.abs(dx)<32||Math.abs(dx)<Math.abs(dy)*1.6)return 0;
  return dx<0?1:-1;
}
export function bindSwipes(target,step,horizontalStep){
  let start=null,suppressUntil=0;
  const ordinary={passive:true};
  target.addEventListener("pointerdown",e=>{
    suppressUntil=0;
    start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
  },ordinary);
  target.addEventListener("pointermove",e=>{
    if(!start||start.id!==e.pointerId)return;
    const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y);
    if(dy>10&&dy>dx)start=null;
  },ordinary);
  target.addEventListener("pointercancel",()=>{start=null},ordinary);
  target.addEventListener("pointerup",e=>{
    const saved=start;start=null;
    if(!saved||e.pointerId!==saved.id)return;
    const n=horizontalStep(e.clientX-saved.x,e.clientY-saved.y);
    if(!n)return;
    suppressUntil=performance.now()+500;
    step(n);
  },ordinary);
  target.addEventListener("click",e=>{
    if(e.detail&&performance.now()<suppressUntil){
      suppressUntil=0;e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
}

// The existing red final still is the pose reference. In linear algebra terms
// only its red-minus-green channel is remapped, so neutral joints, the blade
// and all gray highlights are invariant. No pixel readback or frame downloads.
export function roster(api,parts,bind,axis,staticCards){
  const {tr}=api;
  const {anchor,mount,photo,open,options,sheet,detail,heading,tile,contents,details,glyph,buy,save}=parts;
  const product=api.byId.get(anchor);
  const pigments={
    red:["#eb3347",1,0,0],blue:["#367afd",.03,.36,1.08],
    white:["#f5f5f8",1.06,1.06,1.08],black:["#121318",.105,.117,.16],
    green:["#2dc47b",.06,.84,.27],yellow:["#ffd12f",1.08,.84,.04]
  };
  const finishes=product?.choices.filter(c=>c.photo&&Object.hasOwn(pigments,c.code))||[];
  const index=finishes.findIndex(c=>buy.dataset.add===anchor+"~"+c.code);
  if(!detail||index<0||finishes.length<2||!api.rosterOption)return;
  const set=document.createElement("div");
  set.className="m13-roster";
  set.setAttribute("role","group");
  set.setAttribute("aria-label",tr("Base 13 colors","Colores de Base 13"));
  const defs=document.createElementNS("http://www.w3.org/2000/svg","svg");
  defs.setAttribute("width","0");defs.setAttribute("height","0");defs.setAttribute("aria-hidden","true");
  defs.innerHTML="<defs>"+finishes.map(({code})=>{
    const [,r,g,b]=pigments[code];
    return '<filter id="armor-'+code+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">'+
      '<feColorMatrix type="matrix" values="'+[r,1-r,0,0,0,g,1-g,0,0,0,b,-b,1,0,0,0,0,0,1,0].join(" ")+'"/></filter>';
  }).join("")+"</defs>";
  mount.append(defs);
  let heart=save,chosen=index,transition;
  function walk(n){choose((chosen+n+finishes.length)%finishes.length,n)}
  const buttons=finishes.map((c,i)=>{
    const button=document.createElement("button");
    button.type="button";button.dataset.armor=c.code;
    button.style.setProperty("--pigment",pigments[c.code][0]);
    button.textContent="";
    const off=!api.lineLimit(product,c.code);
    button.toggleAttribute("data-held",off);
    const label=c.label[api.lang()]+(off?" · "+tr("Sold out","Agotado"):"");
    button.setAttribute("aria-label",label);button.title=label;
    button.addEventListener("click",()=>choose(i,Math.sign(i-chosen)));
    set.append(button);return button;
  });
  const number=document.createElement("span");
  number.className="finish-index";number.setAttribute("aria-hidden","true");
  if(!staticCards)mount.append(number);
  if(!staticCards)for(const n of [-1,1]){
    const button=document.createElement("button");
    button.type="button";button.className="roster-step";
    button.dataset.move=String(n);
    button.setAttribute("aria-label",n===1?tr("Next color","Siguiente color"):tr("Previous color","Color anterior"));
    button.innerHTML=glyph(n===1?"next":"prev");
    button.addEventListener("click",()=>walk(n));
    mount.append(button);
  }
  sheet.insertBefore(set,tile);
  detail.setAttribute("aria-live","polite");detail.setAttribute("aria-atomic","true");
  function choose(i,direction){
    if(i===chosen&&direction)return;
    const {code}=finishes[i];
    const item=api.rosterOption(product,code);
    if(!item)return;
    const wasFocused=heart.matches(":focus");
    const height=tile.offsetHeight;
    const text=item.label+(contents?" · "+contents:"");
    chosen=i;
    number.textContent=String(i+1).padStart(2,"0")+" / "+String(buttons.length).padStart(2,"0");
    detail.textContent=text+(item.enabled?"":" · "+tr("Sold out","Agotado"));
    open.setAttribute("aria-label",[details,heading.textContent,text].join(" · "));
    open.dataset.rosterFinish=options.dataset.rosterFinish=code;
    for(const [idx,button] of buttons.entries()){
      button.setAttribute("aria-pressed",String(i===idx));
      button.tabIndex=i===idx?0:-1;
    }
    if(!item.enabled&&height)tile.style.minHeight=Math.ceil(height)+"px";
    else tile.style.removeProperty("min-height");
    if(direction||!item.enabled)tile.innerHTML=item.tile;
    if(!item.enabled){
      const area=tile.querySelector(".held-price");
      const link=document.createElement("button");
      link.type="button";link.className="other-finishes";
      link.textContent=tr("View available colors","Ver colores disponibles");
      link.dataset.detail=anchor;link.dataset.rosterFinish=code;
      area.replaceChildren(link);
    }
    if(!direction&&item.enabled){paint();return;}
    heart.outerHTML=item.heart;
    heart=mount.querySelector("button[data-wish]");
    if(wasFocused)heart.focus({preventScroll:true});
    photo.alt=heading.textContent+" · "+item.label;
    paint();
    transition?.cancel();
    if(!staticCards&&direction&&photo.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      transition=photo.animate([{transform:"translate3d("+direction*7+"%,0,0) scale(.97)",opacity:.77},
        {transform:"translate3d(0,0,0) scale(1)",opacity:1}],{duration:190,easing:"cubic-bezier(.18,.76,.23,1)"});
    }
  }
  function paint(){
    const {code,photo:src}=finishes[chosen];
    if(photo.hasAttribute("data-final")&&globalThis.CSS?.supports?.("filter","url(#armor-blue)")){
      photo.style.filter=code==="red"?"none":"url(#armor-"+code+")";
    }else{
      photo.removeAttribute("data-final");
      mount.querySelector(".art-note")?.remove();
      photo.style.filter="none";
      if(photo.getAttribute("src")!==src)photo.src=src;
    }
  }
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
    e.preventDefault();
    if(e.key==="Home")choose(0,-1);
    else if(e.key==="End")choose(buttons.length-1,1);
    else walk(e.key==="ArrowRight"?1:-1);
    if(set.contains(e.target))buttons[chosen].focus({preventScroll:true});
  }
  photo.addEventListener("error",paint,{once:true});
  photo.draggable=false;
  set.addEventListener("keydown",key);
  open.addEventListener("keydown",key);
  if(!staticCards)bind(open,walk,axis);
  choose(index,0);
}

// Keep category filters navigable as independent real pages. Each row uses
// native horizontal snap and the same keyboard / direction controls as Home.
export function selectionShelves(start,classic=false,cards=true){
  const oldScene='const scene=built&&buy.dataset.add===anchor+"~red"&&photo.getAttribute("src")==="/assets/squad-red.jpg";';
  const portrait='if(scene)run.dataset.portrait="base";';
  const marker="extra.merchandise(currentFilter,browsing,grid,fillShelf);";
  const grouping='const item=api.byId.get(card.id);';
  return replaceOnce(start,[
    ['lastChoice=option?.dataset.openChoice||"";', 'lastChoice=option?.dataset.openChoice||option?.dataset.edition||"";'],
    ['cards.find(b=>b.dataset.openChoice===choice)', 'cards.find(b=>b.dataset.openChoice===choice||b.dataset.edition===choice)'],
    ['const grid=$("#grid");',`const grid=$("#grid");
    // Remote merchant photography can time out. Keep a truthful, labeled
    // image area and let opening details request the original again.
    function unavailableImage(e){
      const img=e.target;
      if(img.tagName!=="IMG"||!img.closest(".card .picture, .gallery #enlarge")||img.closest(".rig-hinge, [data-arrival]"))return;
      const frame=img.closest(".picture");
      if(!frame||frame.querySelector(".missing-portrait")||frame.querySelectorAll("img").length!==1)return;
      const missing=document.createElement("span");
      missing.className="missing-portrait";
      missing.textContent=tr("Image unavailable","Imagen no disponible");
      img.hidden=true;
      frame.append(missing);
      img.addEventListener("load",()=>{missing.remove();img.hidden=false},{once:true});
    }
    grid.addEventListener("error",unavailableImage,true);
    api.panel.addEventListener("error",unavailableImage,true);`],
    ['if(card.id==="new-clone-8"&&',classic?'if(false&&card.id==="new-clone-8"&&':'if(card.id==="new-clone-8"&&'],
    [oldScene,classic?'const scene=false;':'const scene=built&&photo.tagName==="IMG"&&!!api.rosterOption;'],
    [portrait,classic?"":portrait+`
      if(scene)(${roster})(api,{anchor,mount,photo,open,options,sheet,detail,heading,tile,contents,details,glyph,buy,save},${bindSwipes},${horizontalStep},${cards});`],
    ['if(item.type==="packs"||item.id==="new-multicolor")card.dataset.bundle="";',`
      if(item.type==="packs"||item.id==="new-multicolor")card.dataset.bundle="";
      if(currentFilter!=="saved"&&!core.isDebug()&&!(browsing&&card.id===setup.baseId)){
        const campaign=card.querySelector(".tile .ct-table");
        const total=campaign?.querySelector(".ct-total");
        if(total&&!campaign.querySelector(".ct-reg")){
          campaign.replaceChildren(total);
          campaign.classList.add("shelf-discount");
        }
        if(item.type==="anime"&&card.dataset.character){
          const wish=card.querySelector("[data-wish]");
          if(wish)wish.setAttribute("aria-label",(wish.getAttribute("aria-pressed")==="true"?tr("Unsave ","Quitar "):tr("Save ","Guardar "))+label+" · "+card.querySelector(".desc>span").textContent);
        }
      }`],
    ['if(id==="packs"&&cards.some(c=>c.dataset.packOption)){',
     'if(id==="packs"&&enabledFilter("all")?.getAttribute("aria-pressed")==="true"&&cards.some(c=>c.dataset.packOption)){'],
    ['function fillShelf(id,cards){',`function fillShelf(id,cards){
    const existing=id==="gear"&&grid.querySelector("#shelf-gear");
    if(existing){
      existing.prepend(...cards);
      grid.append(existing.closest(".catalog-group"));
      measureShelf(existing);
      return;
    }`],
    ['row.addEventListener("scroll",()=>measureShelf(row),{passive:true});',`
      ${classic||cards?'row.classList.add("shelf-grid");':""}
      row.addEventListener("scroll",()=>measureShelf(row),{passive:true});`],
    ['row.tabIndex=max>1?0:-1;',`row.tabIndex=max>1?0:-1;
    if(max>1)row.setAttribute("aria-roledescription",tr("Carousel","Carrusel"));
    else row.removeAttribute("aria-roledescription");`],
    [grouping,'const item=api.byId.get(card.dataset.savedItem||card.id);'],
    [marker,`const rail=["figures","anime","gear","packs"].includes(currentFilter);
      if(rail){
        grid.classList.add("shelves");
        const total=$("#heading h2 sup");
        if(total)total.textContent=String(cards.length);
        if(cards.length&&currentFilter!=="packs")fillShelf(currentFilter,cards);
      }
      extra.merchandise(currentFilter,browsing||rail,grid,fillShelf);`],
    ['for(const [id,row] of Object.entries(grouped))if(row.length)fillShelf(id,row);',`for(const [id,row] of Object.entries(grouped))if(row.length)fillShelf(id,row);
    const accessories=grid.querySelector('[data-shelf="gear"]');
    if(accessories)grid.append(accessories);
    const visibleTotal=$("#heading h2 sup");
    if(visibleTotal)visibleTotal.textContent=String(grid.querySelectorAll(".shelf-items > *").length);`],
    ['catalogUpdates.takeRecords();\n        }\n      }\n      return;',`catalogUpdates.takeRecords();
        }
      }
      if(currentFilter==="packs"&&!core.isDebug()){
        const sets=Array.from(grid.querySelectorAll(":scope>article,:scope>.bundle-option"));
        if(sets.length)fillShelf("packs",sets);
        catalogUpdates.takeRecords();
      }
      return;`],
    ['row.append(...cards);',`row.append(...cards);
    if(cards.length>1){
      const count=document.createElement("span");
      count.className="shelf-index";
      count.setAttribute("aria-hidden","true");
      section.querySelector(".shelf-controls").prepend(count);
    }
    row.setAttribute("aria-roledescription",tr("Carousel","Carrusel"));`],
    ["if(row.clientWidth)rackPositions.set(row.id,pos);",`if(row.clientWidth)rackPositions.set(row.id,pos);
    const readout=area.querySelector(".shelf-index");
    if(readout&&row.children.length>1&&max>1){
      const pitch=row.children[1].offsetLeft-row.children[0].offsetLeft;
      const at=max-pos<2?row.children.length:Math.round(pos/Math.max(1,pitch))+1;
      const next=String(Math.min(at,row.children.length)).padStart(2,"0")+" / "+String(row.children.length).padStart(2,"0");
      if(readout.textContent!==next)readout.textContent=next;
    }`]
  ]);
}

export const selectionStyle=`
/* Custom lineup and comparison controls are scoped to the preview. */
body[data-page] .mix-launch{width:100%;max-width:590px;min-height:78px;margin:3px 0 14px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;padding:10px 14px;border:1px solid #ffffff24;border-radius:16px;color:#fff;background:radial-gradient(ellipse 200px 110px at 3% 120%,#9517318c,transparent),linear-gradient(108deg,#181b24,#262533);text-align:left}
.mix-launch>span:nth-child(2){display:grid;gap:4px;font:500 12px/1.35 Inter,sans-serif;color:#d2d3df}
.mix-launch>span b{color:white;letter-spacing:-.025em;font:700 clamp(16px,4.2vw,19px)/1.12 Chakra,Inter,sans-serif}
.mix-launch>i{width:32px;height:32px;display:grid;place-items:center;background:#cb1830;color:white;border-radius:50%;font:600 19px/1 Inter,sans-serif}
.mix-fan{display:flex;align-items:center;padding-inline:4px}
.mix-fan img{object-fit:cover;background:#242631;width:39px;height:50px;border-radius:8px;border:1px solid #ffffff50;box-shadow:2px 3px 6px #07081a55;transform:rotate(-10deg)}
.mix-fan img+img{margin-left:-17px;transform:rotate(1deg) translateY(-2px)}
.mix-fan img:nth-child(3){transform:rotate(11deg)}
html:has(.mix-picker[open]){overflow:hidden}
body[data-page] dialog.mix-picker{width:min(94vw,485px);max-height:92dvh;margin:auto;padding:0;border:1px solid var(--border-hi);border-radius:23px;color:var(--text);background:var(--surface);overscroll-behavior:contain;scroll-padding-block:68px 78px}
.mix-picker::backdrop{background:#060814b8}
.mix-picker button,.mix-compare button{font:650 14px/1.15 Inter,sans-serif;color:inherit;min-width:0;border:0;background:transparent;padding:0}
.mix-picker button:focus-visible,.mix-launch:focus-visible,.mix-compare :focus-visible{outline:3px solid #5496ff;outline-offset:2px}
.mix-head,.mix-count,.mix-now,.mix-result b{display:flex;align-items:center;justify-content:space-between;gap:6px}
.mix-head{position:sticky;top:0;z-index:2;background:var(--surface);padding:11px 10px 10px 20px;border-bottom:1px solid var(--border)}
.mix-head h2{font:700 23px/1.1 Chakra,Inter,sans-serif;letter-spacing:-.04em;margin:0}
.mix-head button{border-radius:50%;width:42px;height:42px;background:var(--bg);font-size:24px}
.mix-body{padding:12px 18px 0}
.mix-count,.mix-now{font:600 14px/1.3 Inter,sans-serif}
.mix-sizes,.mix-units{display:flex;flex:1;gap:3px;background:var(--bg);padding:3px;border-radius:12px;max-width:235px}
.mix-sizes button,.mix-units button{flex:1;min-height:40px;border-radius:9px}
.mix-models{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px}
.mix-models button{border-radius:10px;border:1px solid var(--border-hi);min-height:40px;font-size:13px;padding:6px 7px;flex:1 0 28%}
.mix-picker :is(.mix-models,.mix-sizes) button[aria-pressed=true],.mix-compare .mix-units button[aria-pressed=true]{background:var(--text);color:var(--bg);border-color:transparent}
.mix-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:14px auto 15px}
.mix-slots.mix-n2{grid-template-columns:1fr 1fr;max-width:310px}
.mix-slots button{position:relative;overflow:hidden;aspect-ratio:1;border:2px solid transparent;background:var(--bg);border-radius:14px}
.mix-slots button[aria-pressed=true]{border-color:#f02c46;box-shadow:0 0 0 1px #f02c46}
.mix-slots img{display:block;width:100%;height:100%;object-fit:contain}
.mix-slots span,.mix-slots i{position:absolute;display:grid;place-items:center}
.mix-slots span{top:4px;left:4px;color:white;background:#12121fe6;font:750 11px/1.3 Inter,sans-serif;border-radius:6px;width:24px;height:21px}
.mix-slots button[aria-pressed=true] span{background:#c8112a}
.mix-slots i{bottom:6px;right:6px;background:var(--chip);border-radius:50%;width:16px;height:16px;border:2px solid white;box-shadow:0 0 0 1px #0004}
.mix-n6,.mix-n9{max-width:min(100%,36dvh)}
.mix-now{border-top:1px solid var(--border);padding-top:13px;flex-wrap:wrap}
.mix-now b{color:var(--hot)}
.mix-colors{display:flex;margin-inline:-3px}
.mix-colors button{display:grid;place-items:center;min-height:46px;flex:1;max-width:52px}
.mix-colors i{width:27px;height:27px;border-radius:50%;border:1px solid #86889a88;background:var(--chip)}
.mix-colors [aria-pressed=true] i{outline:2px solid var(--text);outline-offset:3px}
.mix-hint,.mix-compare small{display:block;color:var(--muted);font:500 12px/1.4 Inter,sans-serif;letter-spacing:0;text-transform:none}
.mix-hint{margin:6px 0 3px}
.mix-footer{position:sticky;bottom:0;z-index:1;padding:11px 18px max(15px,env(safe-area-inset-bottom));background:var(--surface)}
.mix-footer button{width:100%;border-radius:12px;min-height:46px;background:#c8152b;color:#fff;font-size:15px}
.mix-footer span{padding-left:6px}
body[data-page] details.mix-compare{background:color-mix(in srgb,var(--hot) 5%,var(--surface));border:1px solid color-mix(in srgb,var(--hot) 24%,var(--border));border-radius:13px;color:var(--text);margin:11px 0;padding:0}
body[data-page] .mix-compare summary{display:flex;align-items:center;justify-content:start;list-style:none;gap:10px;cursor:pointer;padding:11px 12px;letter-spacing:0;font:700 14px/1.3 Inter,sans-serif;text-transform:none}
.mix-compare summary::-webkit-details-marker,.mix-compare summary:after{display:none}
.mix-compare summary>span{color:#fff;background:#be112b;padding:6px 7px;border-radius:8px;white-space:nowrap}
.mix-compare summary>i{font:500 21px/1 Inter,sans-serif;margin-left:auto}
.mix-compare[open] summary>i{transform:rotate(45deg)}
body[data-page] .mix-compare small{font:500 12px/1.35 Inter,sans-serif;text-transform:none;letter-spacing:0;color:var(--muted);margin:2px 0 0}
.mix-math{padding:0 12px 12px}
.mix-compare .mix-units{max-width:none}
.mix-compare .mix-units button{font-size:13px}
.mix-result{display:grid;gap:4px;margin:10px 0;font:600 13px/1.35 Inter,sans-serif;font-variant-numeric:tabular-nums}
.mix-result>span{color:var(--muted);font-size:12px;overflow-wrap:anywhere}
body[data-page] .mix-result strong{color:var(--text);font:750 19px/1.28 Inter,sans-serif}
.mix-result b{flex-wrap:wrap}
@media(max-width:510px){
 body[data-page] dialog.mix-picker{width:100%;max-height:95dvh;margin:auto auto 0;border-radius:21px 21px 0 0}
 body[data-page] .mix-launch{gap:10px;padding:9px 10px}
 .mix-fan img{width:32px;height:44px}
 .mix-models button{padding-inline:7px}
}
@media(max-width:365px){
 .mix-body{padding-inline:12px}
 .mix-compare .mix-units button{font-size:11px}
 body[data-page] .mix-compare summary{gap:6px;padding:10px 8px}
 .mix-launch>i{width:26px;height:26px}
}
body[data-page=shop] #catalog-sale{display:flex;align-items:center;gap:9px;min-height:48px;padding:9px 14px;margin:12px 0 5px;border:1px solid color-mix(in srgb,#ef4355 29%,transparent);border-radius:12px;background:linear-gradient(108deg,color-mix(in srgb,#e93248 13%,transparent),color-mix(in srgb,#e93248 4%,transparent));font:640 15px/1.15 Inter,system-ui,sans-serif;color:var(--text);letter-spacing:-.015em}
#catalog-sale svg{flex:none;color:var(--red-hi,#ff6978)}
#catalog-sale time{margin-left:auto;color:#ff7885;font:750 clamp(19px,5.3vw,23px)/1.2 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.018em;white-space:nowrap}
html[data-theme=light] :is(#catalog-sale time,#catalog-sale svg),html[data-theme=light] body[data-page] .product .sale-clock{color:#a31b2a}
@media(max-width:380px){body[data-page=shop] #catalog-sale{padding:9px 10px;gap:6px;font-size:13px}#catalog-sale time{font-size:18px}}
@media(max-width:337px){#catalog-sale svg{display:none}}
#shop-lead .lead-offer .tile .ct-table{display:none}
.style-name{font-size:14px;color:var(--muted);margin:14px 0 8px;line-height:1.35}
.style-name strong{color:var(--text)}
.sorcerer-styles{display:flex;gap:7px;margin:0 0 15px;flex-wrap:wrap}
.sorcerer-styles button{padding:2px;border-radius:12px;border:2px solid var(--border-hi,#8886);background:var(--surface-2);width:clamp(44px,calc(20% - 6px),66px);aspect-ratio:1;overflow:hidden}
.sorcerer-styles button[aria-pressed=true]{border-color:var(--red,#ec273b)}
.sorcerer-styles button:focus-visible{outline:2px solid var(--text);outline-offset:2px}
.sorcerer-styles img{display:block;width:100%;height:100%;object-fit:cover;border-radius:7px}
body[data-page] .product .timed-price{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin:12px 0}
body[data-page] .product .timed-price .final-frame{padding:0;background:transparent}
body[data-page] .product .timed-price .price-pair{flex-wrap:wrap;align-items:baseline;gap:5px 12px}
body[data-page] .product .timed-price .final-num{font-size:clamp(26px,7vw,34px);line-height:1.1;letter-spacing:-.035em}
body[data-page] .product .timed-price .price-reference{font-size:15px}
body[data-page] .product .offer-expiry{background:color-mix(in srgb,#f05545 10%,transparent);color:var(--text);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;padding:9px 12px;gap:4px 10px;font-size:14px;font-weight:600;border-radius:10px}
body[data-page] .product .sale-clock{font-variant-numeric:tabular-nums;letter-spacing:.02em;font-size:16px;font-weight:800;white-space:nowrap;color:var(--red-hi,#ff6679)}
body[data-page] .product .ct-row.shared-end{grid-template-columns:minmax(0,1fr) auto}
body[data-page] .product .ct-row.shared-end .ct-pct{grid-column:-2/-1;min-width:58px}

#shop-lead .rig-hinge>svg{position:absolute;pointer-events:none}
#shop-lead .rig-hinge .card[data-roster-finish]{touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
#shop-lead .roster-step{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:54px;border-radius:0 24px 24px 0;border:1px solid #fff2;border-left:none;background:#0e0e1499;padding:0;display:grid;place-items:center;color:#fff;z-index:2}
#shop-lead [data-move="-1"]{left:0}
#shop-lead [data-move="1"]{right:0;border-radius:24px 0 0 24px;border-left:1px solid #fff2;border-right:none}
#shop-lead .roster-step:is(:hover,:focus-visible){background:#24242e;color:#ff6978}
#shop-lead .roster-step svg{width:21px;height:21px}
#shop-lead .finish-index{position:absolute;z-index:2;bottom:12px;left:12px;pointer-events:none;color:#eeeef4;font:600 12px/1.25 Inter,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.04em}
#shop-lead .rig-hinge:has(.take-hidden) :is(.roster-step,.finish-index){visibility:hidden}
#shop-lead .m13-roster{grid-column:1/-1;display:flex;align-items:center;gap:clamp(0px,1vw,8px);margin:10px 0 0;max-width:355px;width:100%;justify-content:space-between}
#shop-lead .m13-roster button{display:grid;position:relative;place-items:center;height:46px;min-width:0;max-width:52px;flex:1;background:transparent;border:0;padding:0;border-radius:16px;color:var(--text)}
#shop-lead .m13-roster button:before{content:"";width:29px;aspect-ratio:1;border-radius:50%;border:1px solid #9797a275;box-shadow:inset 0 1px 3px #ffffff40;background:var(--pigment)}
#shop-lead .m13-roster [aria-pressed=true]:before{outline:2px solid currentColor;outline-offset:3px}
#shop-lead .m13-roster [data-held]:after{content:"";width:29px;height:2px;background:#16161c;box-shadow:0 0 0 1.5px #fff;position:absolute;transform:rotate(-45deg)}
#shop-lead .held-price{padding:18px 0;color:var(--muted);font-size:15px;flex:1;display:grid;place-items:center}
#shop-lead .tile:has(>.held-price){display:flex;flex-direction:column}
#shop-lead .tile>.cta:disabled{opacity:.64;cursor:default}
#shop-lead .m13-roster button:focus-visible,#shop-lead .roster-step:focus-visible{outline:2px solid var(--red-hi);outline-offset:-2px}
#shop-lead .other-finishes{min-height:44px;color:var(--text);background:var(--surface-2);border:1px solid var(--border-hi);border-radius:28px;padding:8px 18px;font-size:14px}
#grid .price-wrap:has(>.shelf-discount){display:flex;flex-flow:row wrap;align-items:center;gap:4px 8px}
#grid .price-wrap .shelf-discount{display:block;order:1;flex:0 0 52px;min-width:52px;text-align:left;border:0;background:transparent;border-radius:6px}
#grid .shelf-discount .ct-total{display:flex;min-height:0;border:0}
#grid .shelf-discount .ct-name{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;padding:0}
#grid .shelf-discount .ct-pct{min-width:52px;width:100%;flex:none;white-space:nowrap;justify-content:center;padding:5px 7px;line-height:1.1;font-size:12px;border-radius:6px}
#grid .tile .price-pair{flex-wrap:wrap}
#grid .price-wrap .final-num{font-size:clamp(19px,5.4vw,25px)}
#grid.shelves .card .desc{padding:12px 13px}
#grid.shelves .card .desc>span{line-height:1.25;font-size:13px}
#grid.shelves .card .desc>strong{font-size:18px;line-height:1.15}
#grid.shelves .shelf-index{font:600 12px/1 Inter,sans-serif;letter-spacing:.025em;font-variant-numeric:tabular-nums;color:var(--muted);align-self:center;white-space:nowrap;margin-right:6px}
#grid.shelves .shelf-heading h2{min-width:0}
#grid .picture>.missing-portrait,#panel .picture>.missing-portrait{display:grid;place-items:center;min-height:100%;width:100%;background:#12141b;color:#bfc3cf;padding:12px;font:600 14px Inter,sans-serif;text-align:center}
#grid .picture:has(.missing-portrait)>img[hidden],#panel .picture:has(.missing-portrait)>img[hidden]{display:none}
body[data-page=shop] #new:has(#grid.shelves):has(#filters [aria-pressed=true]:not([data-filter=all])) #heading{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;margin:0}
#grid.shelves .shelf-heading h2:before{flex-shrink:0}
#grid.shelves [data-shelf=packs]:has(.all-packs) .shelf-index{display:none}
#grid.shelves .shelf-controls{align-items:center}
#grid.shelves .shelf-items{touch-action:pan-x pan-y pinch-zoom}
#grid.shelves .shelf-items img{user-select:none;-webkit-user-drag:none}
#grid.shelves [data-character] .desc strong{font-weight:760}
#grid.shelves [data-character] .desc small{font-size:10px;letter-spacing:.055em}
@media(max-width:740px){
 #shop-lead .rig-run[data-portrait=base]:has(.roster-step){--stage:min(calc((100vw - 34px)*1.25),clamp(248px,calc(100svh - 483px - env(safe-area-inset-bottom)),53svh))}
 #shop-lead .m13-roster{margin:0;gap:0}
 #shop-lead .m13-roster button{height:44px}
 #shop-lead .roster-step{width:44px;height:48px}
 #grid.shelves .shelf-items:not(:has(>:only-child)){grid-auto-columns:min(77vw,316px)}
 #grid.shelves .shelf-heading{gap:6px}
 #grid.shelves .tile .wide{margin-top:6px;min-height:46px}
 #grid.shelves .tile{padding:0 12px 12px}
 #grid.shelves .price-wrap:has(>.shelf-discount){gap:3px 7px}
 #grid.shelves .shelf-discount .ct-pct{padding:4px 6px}
 #grid.shelves .price-reference{font-size:12px}
 #grid.shelves .shelf-heading h2{font-size:clamp(19px,5.2vw,24px)}
 #grid.shelves .shelf-controls{gap:4px}
 #grid.shelves .shelf-index{font-size:11px}
 #grid.shelves .shelf-heading h2:before{margin-right:-3px}
}
@media(max-width:365px){#grid.shelves [data-shelf=shadow] .shelf-index,#grid.shelves [data-shelf=arrivals] .shelf-index{display:none}}
@media(prefers-reduced-motion:reduce){#grid.shelves .shelf-items{scroll-behavior:auto}}
`;
