// A display collection for the review host only. Keys are editorial slugs, never merchandise IDs.
// Only existing shop cards have a commerce identity. New entries wait for a cleared, exact photo.
// Aliases are only used by local search. Do not put search text in markup, history, storage or requests.
export function legendRoster(){
  const series={
    veil:["Veil Breakers","Ruptura del velo","Ruptura do Véu","jjk jujutsu kaisen"],
    tide:["Grand Tide","Gran Marea","Grande Maré","one piece"],
    sun:["Solar Strikers","Guerreros solares","Guerreiros solares","dragon ball dbz super"],
    sky:["Skybound","Alto vuelo","Nas alturas","invincible invencible invencivel"],
    storm:["Spiral Force","Fuerza espiral","Força espiral","naruto shippuden"],
    ember:["Ember Blades","Filos de brasa","Lâminas em brasa","demon slayer kimetsu no yaiba"],
    dusk:["After Midnight","Tras la medianoche","Após a meia-noite","dandadan dan da dan"],
    night:["Nightfall","Caída de la noche","Anoitecer","solo leveling"],
    pocket:["Pocket Series","Serie de bolsillo","Série de bolso","mini"]
  };
  // Editorial order, not a sales ranking. Series membership is explicit and never guessed from a price or title.
  const rows=[
    ["infinity","veil",false,"Infinity Sorcerer","Hechicero Infinito","Feiticeiro Infinito","satoru gojo infinite honored blindfold vendas gafas oculos gray grey black espiral red"],
    ["solar","sun",false,"Solar Striker","Guerrero Solar","Guerreiro Solar","goku son kakarot ssj super saiyan golden fighter martial"],
    ["captain","tide",true,"Straw Captain","Capitán de Paja","Capitão de Palha","monkey d luffy straw hat pirata pirate",
      "One foot on the rail, eyes on the next island.","Un pie en la borda y la vista en la siguiente isla.","Um pé na amurada e os olhos na próxima ilha."],
    ["spiral","storm",true,"Spiral Runner","Corredor Espiral","Corredor Espiral","naruto uzumaki rasengan ninja",
      "A sprint across the rooftops ends in a spiral of wind.","Una carrera por los tejados termina en un remolino de viento.","Uma corrida pelos telhados termina num redemoinho de vento."],
    ["apex","sky",false,"Apex Vanguard","Vanguardia Apex","Vanguarda Apex","mark grayson indestructible caped hero capa"],
    ["three-blades","tide",true,"Three Blades","Tres Espadas","Três Espadas","roronoa zoro zorro swordsman espadachin espadachim",
      "Three blades, one clean arc above the deck.","Tres espadas dibujan un solo arco sobre la cubierta.","Três espadas traçam um único arco sobre o convés."],
    ["king","veil",true,"Cursed King","Rey Maldito","Rei Amaldiçoado","ryomen sukuna king of curses",
      "Four sharp points crown the rival who rules the ruins.","Cuatro puntas coronan al rival que domina las ruinas.","Quatro pontas coroam o rival que domina as ruínas."],
    ["summoner","veil",false,"Shadow Summoner","Invocador Sombra","Invocador das Sombras","megumi fushiguro megumifushig dark uniform"],
    ["sun-blade","ember",true,"Sun Blade","Filo Solar","Lâmina Solar","tanjiro kamado",
      "A bright trail follows every sweep of the blade.","Cada tajo deja una estela de luz.","Cada golpe deixa um rastro de luz."],
    ["hunter","night",true,"Shadow Hunter","Cazador de Sombras","Caçador de Sombras","sung jin woo jinwoo son gin wu",
      "A pair of blades glints just before the lights go out.","Dos hojas brillan justo antes del apagón.","Duas lâminas brilham antes de as luzes se apagarem."],
    ["rival","storm",true,"Storm Rival","Rival del Trueno","Rival do Trovão","sasuke uchiha chidori ninja",
      "A flash of lightning answers the runner’s whirlwind.","Un relámpago responde al torbellino del corredor.","Um raio responde ao redemoinho do corredor."],
    ["commander","sky",true,"Sky Commander","Comandante del Cielo","Comandante do Céu","omni man omniman nolan grayson",
      "The commander dives from the clouds, cape streaming behind.","El comandante baja en picada, con la capa al viento.","O comandante mergulha das nuvens com a capa ao vento."],
    ["silent","veil",true,"Silent Hunter","Cazador Silencioso","Caçador Silencioso","toji fushiguro sorcerer killer",
      "The quietest hunter gets the first move.","El cazador más sigiloso da el primer paso.","O caçador mais silencioso faz o primeiro movimento."],
    ["instinct","sun",true,"Silver Instinct","Instinto de Plata","Instinto de Prata","goku ultra instinct instinto superior silver ui",
      "A silver flash marks the moment a strike misses.","Un destello plateado marca el instante en que falla el golpe.","Um brilho prateado marca o instante em que o golpe erra."],
    ["navigator","tide",true,"Navigator","Navegante","Navegante","nami navigator weather",
      "She reads a storm before the first wave hits.","Lee la tormenta antes de que llegue la primera ola.","Ela lê a tempestade antes da primeira onda."],
    ["guardian","veil",true,"Wheel Guardian","Guardián del Aro","Guardião do Aro","mahoraga divine general shikigami",
      "With each turn of the wheel the guardian learns a new defense.","Con cada giro del aro aprende una nueva defensa.","A cada volta do aro o guardião aprende uma nova defesa."],
    ["flame","tide",true,"Flame Captain","Capitán de Fuego","Capitão de Fogo","portgas d ace fire fist flame",
      "A burst of fire cuts through the sea mist.","Una ráfaga de fuego atraviesa la bruma marina.","Uma rajada de fogo atravessa a névoa do mar."],
    ["frost","ember",true,"Frost Rival","Rival de Hielo","Rival de Gelo","akaza",
      "The challenger holds steady as sparks scatter across the ice.","El rival se planta firme mientras las chispas cruzan el hielo.","O rival se firma enquanto faíscas cruzam o gelo."],
    ["hammer","veil",true,"Hammer Striker","Martillo Relámpago","Martelo Relâmpago","nobara kugisaki nobarakugi",
      "One precise swing sends a tremor down the street.","Un golpe preciso hace temblar toda la calle.","Uma batida certeira faz a rua inteira tremer."],
    ["psychic","dusk",true,"Mind Weaver","Tejedora Mental","Tecelã Mental","momo ayase ayasemomo psychic",
      "An invisible thread pulls the whole scene into orbit.","Un hilo invisible pone la escena entera en órbita.","Um fio invisível coloca a cena inteira em órbita."],
    ["conqueror","sky",true,"Iron Conqueror","Conquistador de Hierro","Conquistador de Ferro","conquest conqueror",
      "The veteran meets his rival high above the city.","El veterano se enfrenta a su rival por encima de la ciudad.","O veterano encara o rival bem acima da cidade."],
    ["night","dusk",true,"Night Chaser","Cazador Nocturno","Caçador Noturno","okarun ken takakura dantalian",
      "Even the last train can’t outrun this midnight sprinter.","Ni el último tren alcanza a este velocista de medianoche.","Nem o último trem acompanha este corredor da meia-noite."],
    ["monarch","night",true,"Shadow Hunter · Eclipse","Cazador de Sombras · Eclipse","Caçador de Sombras · Eclipse","sung jinwoo jin woo deluxe monarch",
      "An alternate design for the hunter, under a violet eclipse.","Otro diseño del cazador bajo un eclipse violeta.","Outro visual do caçador sob um eclipse violeta."],
    ["vessel","veil",true,"Vessel","Receptáculo","Receptáculo","yuji itadori sukuna mode vessel sorcerer",
      "Two wills fight for control of a single strike.","Dos voluntades se disputan el control de un solo golpe.","Duas vontades disputam o controle de um só golpe."],
    ["pocket","pocket",false,"Pocket Striker","Striker Compacto","Lutador de Bolso","compact mini"]
  ];
  return rows.map(([key,group,concept,en,es,pt,aliases,...story],i)=>({
    key,group,concept,number:i+1,names:[en,es,pt],story,series:series[group].slice(0,3),
    aliases:aliases+" "+series[group][3]
  }));
}
export function foldLegend(s){
  return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
export function matchLegend(row,input,fold){
  const words=fold(input);
  if(!words)return !String(input||"").trim();
  const text=fold([...row.names,...row.series,row.aliases].join(" "));
  return words.split(" ").every(w=>text.includes(w)||text.replaceAll(" ","").includes(w));
}
export function previewLineup(list,quote,setAmount,dec){
  if(![0,2].includes(dec)||!Array.isArray(list)||list.length<1||list.length>3||!list[0]?.group||
    list.some(row=>!row?.key||row.group!==list[0].group)||new Set(list.map(r=>r.key)).size!==list.length)return null;
  const quotes=list.map(r=>quote(r));
  if(quotes.some(q=>!q||!Number.isFinite(q.regular)||q.regular<=0||!Number.isFinite(q.finalPrice)||
    q.finalPrice<=0||!Array.isArray(q.rows)||q.rows.some(x=>!x||!Number.isInteger(x.pct))))return null;
  // Only compare complete quotes from one market, event set and membership state.
  const fingerprint=q=>JSON.stringify(q.rows.map(x=>[x.ev?.id,x.pct]));
  const cents=quotes.map(q=>Math.round(q.finalPrice*10**dec));
  if(quotes.some((q,i)=>!!q.emailApplied!==!!quotes[0].emailApplied||q.currency!==quotes[0].currency||
    fingerprint(q)!==fingerprint(quotes[0])||setAmount([q],false,dec)?.total!==cents[i]))return null;
  const bill=setAmount(quotes,quotes.length>1,dec);
  if(!Number.isSafeInteger(bill?.total)||bill.total<=0)return null;
  // The displayed first selection pays its current sale price. Distribute only
  // the planner's rounding residual, never a price mismatch, across the extras.
  // Break ties by stable key so swapping two extras keeps each amount intact.
  const amounts=cents.map((n,i)=>i?Math.ceil(n/2):n);
  let diff=bill.total-amounts.reduce((a,b)=>a+b,0);
  if(Math.abs(diff)>2+quotes[0].rows.length+(quotes[0].emailApplied?1:0))return null;
  while(diff){
    const dir=Math.sign(diff);
    let best=0,gap=-Infinity;
    for(let i=1;i<amounts.length;i++){
      if(amounts[i]+dir<=0||amounts[i]+dir>cents[i])continue;
      const need=dir*(cents[i]-2*amounts[i]);
      if(need>gap||(need===gap&&list[i].key>list[best].key)){best=i;gap=need}
    }
    if(!best)return null;
    amounts[best]+=dir;diff-=dir;
  }
  return {total:bill.total,amounts};
}

// Comparisons contain editor keys, never actual Shopify lines. A full lineup
// has a visible swap target. The first pick is never silently displaced.
export function chooseLegend(list,row,mode="pick",slot=2){
  if(!Array.isArray(list)||!row?.key||!list.length||list.length>3||
    list.some(v=>!v?.key||v.group!==row.group)||new Set(list.map(v=>v.key)).size!==list.length)return null;
  const pos=list.findIndex(v=>v.key===row.key);
  if(mode==="remove")return pos>=0?list.filter((_,i)=>i!==pos):null;
  if(mode!=="pick"||pos>=0)return null;
  if(list.length<3)return [...list,row];
  if(slot!==1&&slot!==2)return null;
  return list.map((v,i)=>i===slot?row:v);
}

// No mixed-character Shopify offer currently exists. Keep review actions
// separate from native add controls even when both singles are orderable.
export function lineupAction(origin,selected,nativePack){
  if(nativePack)return "pack";
  if(!selected?.length||!origin)return "blocked";
  if(selected.length===1&&selected[0]===origin)return origin.concept?"concept":"native";
  if(selected.some(r=>r.concept))return "review";
  return selected.length===1?"details":"separate";
}

// Compare values in minor units and use the same quote as the detail and cart.
export function legendCardPrices(q,format,decimals){
  if(!Number.isFinite(q?.finalPrice)||q.finalPrice<=0)return {price:"",before:""};
  const scale=10**decimals,price=format(q.finalPrice);
  const lower=Number.isFinite(q.regular)&&Math.round(q.regular*scale)>Math.round(q.finalPrice*scale);
  return {price,before:lower?format(q.regular):""};
}

// The preview slate is deliberately separate from the orderable cart. There is no SKU, payment
// URL, shipping calculation or cart persistence for a hypothetical mixed-character set.
export function legendStudio({catalog,choose,actionFor,fold,match,calc,locale,quote,format,decimals,available,showReal,showDesign,cardPrices,kitResult}){
  const index=new Map(catalog.map(r=>[r.key,r])),names=r=>r.names[locale()],line=r=>r.series[locale()];
  const t=(en,es,pt)=>[en,es,pt][locale()];
  const label=()=>t("Legends","Leyendas","Lendas");
  const design=()=>t("Design concept","Diseño conceptual","Conceito");
  const limited=()=>t("Not for sale","No está a la venta","Fora de venda");
  const pending=()=>t("Photo pending","Foto pendiente","Foto pendente");
  const unitLabel=()=>t("Preview price","Precio de referencia","Preço de referência");
  const ready=r=>r&&!!(r.concept||available(r));
  const list=()=>catalog.filter(ready);
  const amount=n=>format(n/(10**decimals()));
  const asPrice=r=>{const v=quote(r);return v&&v.finalPrice>0?format(v.finalPrice):""};
  const media=r=>{
    const photo=!r.concept&&available(r)?.photo;
    if(photo){
      const src=String(photo).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
      return '<img src="'+src+'" alt="" decoding="async" loading="lazy">';
    }
    return '<span class="ls-pending"><span>'+line(r)+'</span><b>'+names(r)+'</b><span>'+pending()+'</span></span>';
  };
  const sign=r=>'<span class="ls-art">'+media(r)+'</span>';
  const icon='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><circle cx="10.4" cy="10.4" r="6.8"/><path d="m16 16 5 5"/></svg>';
  const priceTag=r=>{
    const {price,before}=cardPrices(quote(r),format,decimals());
    return price?'<div class="ls-price">'+(before?'<s>'+before+'</s>':'')+'<strong>'+price+'</strong><span>'+unitLabel()+'</span></div>':"";
  };
  let query="";
  function compactCard(el,r){
    const open=el.querySelector("button.card"),desc=open?.querySelector(".desc");
    const tile=el.querySelector(".tile"),action=tile?.querySelector("button.cta");
    if(!desc||!action)return;
    const {price,before}=cardPrices(quote(r),format,decimals()),name=names(r);
    const title=document.createElement("strong"),unit=document.createElement("span");
    title.textContent=name;unit.className="lp-unit";
    if(before){
      const old=document.createElement("s");old.textContent=before;unit.append(old);
    }
    unit.append(price);
    desc.replaceChildren(title,unit);
    const spoken=before?t("Was","Antes","De")+" "+before+" · "+t("Now","Ahora","Por")+" "+price:price;
    open.setAttribute("aria-label",[name,r.concept?design():"",r.concept&&price?unitLabel():"",spoken].filter(Boolean).join(" · "));
    // Retain the existing action and identity. An unlinked design can only open its details.
    tile.replaceChildren(action);
    const label=r.concept?t("View details","Ver detalles","Ver detalhes")
      :action.hasAttribute("data-add")?t("Add to bag","Agregar a la bolsa","Adicionar à sacola")
      :r.key==="infinity"?t("Choose style","Elegir estilo","Escolher estilo"):action.textContent.trim();
    action.textContent=label;
    action.setAttribute("aria-label",label+" · "+name);
  }
  function candidate(r){
    const el=document.createElement("article");
    el.className="ls-design";
    const name=names(r),more=t("View details","Ver detalles","Ver detalhes");
    el.innerHTML='<button class="card" type="button" data-ls-view="'+r.key+'" aria-label="'+name+' · '+design()+'">'+
      '<span class="picture">'+sign(r)+'</span><span class="desc"><small>'+line(r)+'</small><strong>'+name+'</strong><span>'+design()+' · '+limited()+'</span></span></button>'+
      '<div class="tile">'+priceTag(r)+'<button type="button" class="cta wide ls-open" data-ls-view="'+r.key+'" aria-label="'+more+' · '+name+'">'+more+'<span aria-hidden="true">↗</span></button></div>';
    return el;
  }
  function shelf(cards,section,row,measure){
    row.dataset.legendRows="2";
    const originals=new Map(),other=[];
    for(const el of cards){
      const r=catalog.find(r=>!r.concept&&available(r)?.element===el);
      if(r)originals.set(r.key,el);else other.push(el);
    }
    const all=catalog.flatMap(r=>{
      const el=r.concept?candidate(r):originals.get(r.key);
      if(!el)return [];
      el.dataset.lsKey=r.key;
      compactCard(el,r);
      return [{r,el}];
    });
    const field=document.createElement("div");
    field.className="ls-find";
    const prompt=t("Search Legends by name","Buscar leyendas por nombre","Buscar lendas por nome");
    const clear=t("Clear search","Borrar búsqueda","Limpar busca");
    field.innerHTML='<div role="search" class="ls-input" aria-label="'+label()+'">'+icon+
      '<input type="search" enterkeyhint="search" autocorrect="off" maxlength="62" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="'+prompt+'" placeholder="'+t("Search","Buscar","Buscar")+'">'+
      '<button type="button" aria-label="'+clear+'" hidden>×</button></div><span role="status" aria-live="polite" class="ls-summary"></span>';
    const input=field.querySelector("input"),cancel=field.querySelector("button"),summary=field.querySelector(".ls-summary");
    const empty=document.createElement("div");empty.className="ls-none";
    empty.innerHTML='<strong>'+t("No Legends found","No hay coincidencias","Nenhuma lenda encontrada")+'</strong>'+
      '<span>'+t("Try a shorter name or search for a series.","Prueba con un nombre más corto o busca una serie.","Tente um nome mais curto ou procure uma série.")+'</span>'+
      '<button type="button">'+t("Show all","Mostrar todo","Mostrar tudo")+'</button>';
    const heading=section.querySelector(".shelf-heading");
    // A direct phone link lands on the shelf title once the opening has settled.
    // Never pull a shopper back if they started scrolling or opened a detail.
    if(document.readyState!=="complete"&&document.querySelector('#filters [data-filter="anime"][aria-pressed="true"]')){
      const stop=new AbortController();
      for(const event of ["pointerdown","touchstart","wheel","keydown"]){
        window.addEventListener(event,()=>stop.abort(),{once:true,passive:true,signal:stop.signal});
      }
      window.addEventListener("load",()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!stop.signal.aborted&&heading.isConnected&&heading.offsetWidth&&!document.querySelector("dialog[open]")){
          const gap=heading.getBoundingClientRect().top-Math.max(58,document.querySelector("header")?.offsetHeight||0)-8;
          if(gap>0&&gap<window.innerHeight)window.scrollBy({top:gap,behavior:"instant"});
        }
        stop.abort();
      })),{once:true,signal:stop.signal});
    }
    const deal=document.createElement("span");
    deal.className="ls-deal";
    deal.innerHTML="<b>"+t("50% off","−50%","−50%")+"</b> "+t("2nd & 3rd","2.ª y 3.ª","2ª e 3ª");
    deal.setAttribute("aria-label",t("50% off the second and third figures in eligible sets","50% de descuento en la segunda y tercera figura de los sets participantes","50% de desconto na segunda e terceira figuras em conjuntos elegíveis"));
    heading.querySelector("h2").after(deal,field);
    field.after(summary);
    row.after(empty);
    input.value=query;
    function update(first=false){
      query=input.value;
      const filtered=all.filter(({r})=>match(r,query,fold)).map(x=>x.el);
      if(!query.trim()){
        filtered.unshift(...other.filter(el=>el.hasAttribute("data-preview-legend")));
        filtered.push(...other.filter(el=>!el.hasAttribute("data-preview-legend")));
      }
      const kit=query.trim()&&kitResult?.(query);
      if(kit)filtered.unshift(kit);
      cancel.hidden=!query;
      heading.classList.toggle("ls-has-query",!!query);
      empty.hidden=filtered.length>0;
      summary.textContent=query.trim()?filtered.length+" / "+(all.length+other.length+Number(!!kit&&!kit.hasAttribute("data-preview-legend"))):"";
      row.hidden=!empty.hidden;
      if(first)cards.splice(0,cards.length,...filtered);
      else{row.replaceChildren(...filtered);row.scrollLeft=0;measure()}
    }
    function reset(){input.value="";update();input.focus({preventScroll:true})}
    cancel.onclick=empty.querySelector("button").onclick=reset;
    input.oninput=()=>update();
    input.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==="Escape"&&input.value){e.preventDefault();e.stopPropagation();reset()}
      if(e.key==="Enter"||e.key==="ArrowDown"){
        e.preventDefault();
        const btn=row.querySelector("button.card")||empty.querySelector("button");
        btn?.focus();
      }
    };
    update(true);
    if(row.id==="shelf-anime"){
      const count=document.querySelector('#filters [data-filter="anime"][aria-pressed="true"]')&&document.querySelector("#heading h2 sup");
      if(count)count.textContent=String(all.length+other.length);
    }
    section.addEventListener("click",e=>{
      const b=e.target.closest("[data-ls-view]");
      if(b){e.preventDefault();e.stopPropagation();view(b.dataset.lsView)}
    });
  }
  function view(key){
    const r=index.get(key);
    if(!ready(r))return false;
    if(!r.concept){showReal(r);return true}
    const about=t("This design uses the collector series price for comparison. It stays out of your shopping bag.",
      "Este diseño usa el precio de la serie coleccionista como referencia. No se añade a tu bolsa.",
      "Este conceito usa o preço da série de colecionador como referência. Não entra na sua sacola.");
    const html='<div class="gallery ls-cover"><p class="ls-intro">'+r.story[locale()]+'</p>'+sign(r)+'</div>'+
      '<div class="inner product ls-product"><small>'+line(r)+'</small><h2 id="panel-title">'+names(r)+'</h2>'+
      '<div class="ls-note"><span>'+design()+' · '+limited()+'</span>'+priceTag(r)+'</div>'+
      '<section class="spec"><h3>'+t("Details","Detalles","Detalhes")+'</h3><dl><div><dt>'+t("Series","Serie","Série")+
      '</dt><dd>'+line(r)+'</dd></div><div><dt>'+t("Photo","Foto","Foto")+'</dt><dd>'+pending()+'</dd></div></dl></section>'+
      '<p class="fine">'+about+'</p><div class="actions"></div></div>';
    const root=showDesign(r,html);
    if(root)related(r,root);
    return true;
  }
  // Only restore a comparison across an explicit edition change on this
  // character. Opening a different sheet always starts with its own lead.
  let revise,rememberStyle;
  function related(r,root){
    const remembered=revise?.origin===r?revise:null;
    revise=rememberStyle=null;
    if(!root||!r)return;
    root.querySelector(".ls-related")?.remove();
    const gallery=root.parentElement.querySelector(".gallery");
    if(gallery&&!r.concept){
      const bio=root.querySelector(".intro-copy")||document.createElement("p");
      bio.className="ls-intro";
      if(!bio.textContent){
        const descriptions={
          infinity:t("A white-haired, articulated sorcerer. Choose a look below.","Hechicero articulado de pelo blanco. Elige su estilo.","Feiticeiro articulado de cabelo branco. Escolha o visual."),
          summoner:t("An articulated figure in the dark uniform edition.","Figura articulada con uniforme oscuro.","Figura articulada com uniforme escuro.")
        };
        bio.textContent=descriptions[r.key]||line(r);
      }
      gallery.prepend(bio);
      gallery.classList.add("ls-gallery");
    }
    const others=list().filter(x=>x.group===r.group&&x!==r);
    if(!others.length)return;
    const block=document.createElement("section");
    block.className="ls-related";
    const title=t("More from","Más de","Mais de")+" "+line(r);
    block.setAttribute("aria-label",title);
    const team=t("Your selection","Tu selección","Sua seleção");
    const action=t("Add","Agregar","Adicionar");
    const next=t("Next","Siguiente","Próximo"),prev=t("Previous","Anterior","Anterior");
    const range=t("First figure at its sale price. Half off figures 2 and 3.","La primera al precio de oferta. La segunda y tercera a mitad de precio.","A primeira pelo preço promocional. A segunda e a terceira pela metade.");
    const hint=t("One or more figures aren’t for sale. Prices are for comparison.","Hay figuras que aún no se venden. Los precios son de referencia.","Há figuras que ainda não estão à venda. Preços para comparação.");
    const selectOne=t("Choose 1 figure above to compare characters.","Elige 1 figura arriba para comparar personajes.","Escolha 1 figura acima para comparar personagens.");
    const canMix=others.some(x=>calc([r,x],quote,decimals()));
    const heading='<div class="ls-heading"><h3>'+title+'</h3><div class="ls-arrows"><button type="button" data-ls-shift="-1" aria-label="'+prev+'">‹</button><button type="button" data-ls-shift="1" aria-label="'+next+'">›</button></div></div>';
    const rail=others.map(x=>'<div class="ls-mini"><button type="button" data-ls-view="'+x.key+'" aria-label="'+names(x)+' · '+(x.concept?design():t("Details","Detalles","Detalhes"))+'">'+
      '<span class="ls-thumb">'+media(x)+'</span><strong>'+names(x)+'</strong><span>'+(x.concept?unitLabel():t("View details","Ver detalles","Ver detalhes"))+' ↗</span></button>'+
      (canMix&&calc([r,x],quote,decimals())?'<div class="ls-mini-price"></div><button class="ls-toggle" type="button" data-ls-pick="'+x.key+'"></button>':"")+'</div>').join("");
    const resetLabel=t("Clear selection","Borrar selección","Limpar seleção");
    block.innerHTML=heading+(canMix?'<div class="ls-offer"><b>−50%</b><span>'+range+'</span></div><p class="ls-switch" hidden>'+selectOne+'</p>':"")+
      '<div class="ls-rail" tabindex="0" role="group" aria-label="'+title+'">'+rail+'</div>'+
      (canMix?'<div class="ls-compare" hidden tabindex="-1" aria-label="'+team+'" role="group"><div class="ls-heading"><h4>'+team+'</h4><button class="ls-clear" type="button" data-ls-clear>'+resetLabel+'</button></div>'+
        '<div class="ls-math" aria-live="polite" aria-atomic="true"></div><button class="ls-toggle ls-restore" type="button" data-ls-restore hidden></button><p class="ls-why"></p></div>':"");
    const actions=root.querySelector(".actions");
    const nativeButton=actions?.querySelector("button[data-add]");
    const before=root.querySelector(".spec")||actions;
    if(before)before.before(block);else root.append(block);
    const railBox=block.querySelector(".ls-rail");
    const shift=dir=>railBox.scrollBy({left:dir*(railBox.firstElementChild.getBoundingClientRect().width+10),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    const measure=()=>{
      const max=railBox.scrollWidth-railBox.clientWidth;
      block.querySelector(".ls-arrows").hidden=max<2;
      block.querySelector('[data-ls-shift="-1"]').disabled=railBox.scrollLeft<2;
      block.querySelector('[data-ls-shift="1"]').disabled=railBox.scrollLeft>max-2;
    };
    railBox.addEventListener("scroll",measure,{passive:true});
    railBox.onkeydown=e=>{
      if(e.target===railBox&&["ArrowLeft","ArrowRight"].includes(e.key)){
        e.preventDefault();shift(e.key==="ArrowLeft"?-1:1);
      }
    };
    requestAnimationFrame(measure);
    if(!canMix){if(r.concept)actions.hidden=true;return}
    let chosen=remembered?.rows.every(ready)?remembered.rows:[r],slot=remembered?.slot||2;
    const reset=()=>{chosen=[r];slot=2};
    const orderPack=actions?.querySelector(".mix-pay");
    const compare=block.querySelector(".ls-compare");
    const summary=compare.querySelector(".ls-math");
    const restore=block.querySelector("[data-ls-restore]");
    const note=compare.querySelector(".ls-why");
    const go=document.createElement("button");
    go.type="button";go.className="ls-review";go.hidden=true;
    actions?.prepend(go);
    // Capture synchronously inside the native edition handler, just before
    // the old panel is replaced. Click capture can finish a microtask earlier.
    rememberStyle=()=>{if(root.isConnected)revise={origin:r,rows:chosen.slice(),slot}};
    const plural=n=>n===1?t("1 figure","1 figura","1 figura"):n+t(" figures"," figuras"," figuras");
    const change=i=>t("Swap #","Cambiar n.º ","Trocar nº ")+(i+1);
    function draw(){
      const packActive=!!orderPack&&!orderPack.hidden;
      if(packActive||!chosen.length||!chosen.every(ready))reset();
      let result=calc(chosen,quote,decimals());
      if(!result){reset();result=calc(chosen,quote,decimals())}
      const mode=actionFor(r,chosen,packActive);
      const comparing=!!result&&["review","details","separate"].includes(mode);
      const full=chosen.length===3;
      if(!full)slot=2;
      block.querySelector(".ls-switch").hidden=!packActive;
      block.querySelector(".ls-offer").hidden=packActive||!result;
      compare.hidden=!comparing;
      restore.hidden=!comparing||chosen.includes(r);
      restore.textContent=(full?change(slot)+" · ":"+ ")+t("Include ","Incluir ","Incluir ")+names(r);
      for(const b of block.querySelectorAll("[data-ls-pick]")){
        const x=index.get(b.dataset.lsPick),at=chosen.indexOf(x),active=at>=0;
        const proposed=active?chosen:choose(chosen,x,"pick",slot);
        const price=active?result:proposed&&calc(proposed,quote,decimals());
        const tag=b.previousElementSibling;
        b.hidden=tag.hidden=packActive||!result||!price||!ready(x);
        if(b.hidden){tag.replaceChildren();continue}
        const rank=active?at:proposed.indexOf(x);
        const orig=asPrice(x),cost=amount(price.amounts[rank]);
        const verb=active?t("Deselect","Deseleccionar","Desmarcar"):full?change(slot):action;
        b.dataset.lsAction=active?"remove":full?"swap":"add";
        b.setAttribute("aria-pressed",String(active));
        b.setAttribute("aria-label",verb+" · "+names(x));
        b.textContent=active?"✓ "+t("Selected","Elegida","Selecionada"):(full?"↔ ":"+ ")+verb;
        tag.innerHTML='<b>'+cost+'</b>'+(rank?'<s>'+orig+'</s><span>−50%</span>':'<span>'+t("First","Primera","Primeira")+'</span>');
        tag.id="ls-price-"+x.key;
        b.setAttribute("aria-describedby",tag.id);
      }
      // Never relabel a native submit action with a hypothetical price.
      // Hide and disable it while comparing, without changing its line key.
      if(nativeButton){
        nativeButton.classList.toggle("ls-paused",comparing);
        nativeButton.inert=comparing;
      }
      if(actions&&r.concept)actions.hidden=!comparing;
      go.hidden=!comparing;
      if(!comparing){summary.replaceChildren();go.replaceChildren();return}
      const remove=t("Remove","Quitar","Remover");
      const sum=amount(result.total);
      const edit=t("Review","Revisar","Revisar");
      const status=mode==="details"?t("View details","Ver detalles","Ver detalhes"):
        mode==="separate"?t("Sold separately","Se venden por separado","Venda separada"):limited();
      const verb=mode==="details"?names(chosen[0]):edit+" · "+plural(chosen.length);
      go.innerHTML="<span><b>"+verb+"</b><small>"+status+"</small></span><strong>"+sum+"</strong>";
      go.setAttribute("aria-label",(mode==="details"?[verb,status,sum]:[verb,status,chosen.map(names).join(" + "),sum]).join(" · "));
      note.textContent=mode==="separate"?t("These figures are sold separately. This mixed discount isn’t available at checkout.","Estas figuras se venden por separado. El descuento combinado no se aplica al pagar.","Estas figuras são vendidas separadamente. O desconto misto não se aplica ao pagar."):
        mode==="details"?t("Open this figure to confirm its style before adding.","Abre la figura para confirmar el estilo antes de agregarla.","Abra a figura para confirmar o estilo antes de adicionar."):hint;
      summary.innerHTML=chosen.map((row,i)=>'<div><span>'+(i+1)+' · '+names(row)+'</span><strong>'+amount(result.amounts[i])+'</strong>'+
        '<button type="button" data-ls-remove="'+row.key+'" aria-label="'+remove+' · '+names(row)+'">×</button></div>').join("")+
        '<div class="ls-total"><span>'+unitLabel()+' · '+chosen.length+'</span><strong>'+sum+'</strong></div>'+
        (full?'<div class="ls-swap">'+[1,2].map(i=>'<button type="button" aria-pressed="'+(slot===i)+'" data-ls-swap="'+i+'">'+change(i)+'</button>').join("")+'</div>':"");
    }
    go.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(go.hidden)return;
      if(chosen.length===1&&!chosen[0].concept){view(chosen[0].key);return}
      compare.focus({preventScroll:true});
      compare.scrollIntoView({block:"center",inline:"nearest"});
    };
    block.onclick=e=>{
      const b=e.target.closest("button");if(!b||b.disabled||b.hidden)return;
      e.stopPropagation();e.preventDefault();
      const d=b.dataset;
      if(d.lsShift){shift(Number(d.lsShift));return}
      if(d.lsView){view(d.lsView);return}
      if(orderPack&&!orderPack.hidden)return;
      if(d.lsClear!==undefined){reset();draw();block.querySelector("[data-ls-pick]")?.focus();return}
      if(d.lsSwap){slot=Number(d.lsSwap);draw();block.querySelector('[data-ls-swap="'+slot+'"]').focus({preventScroll:true});return}
      const back=d.lsRestore!==undefined;
      const x=back?r:index.get(d.lsPick||d.lsRemove);
      if(!x||(x!==r&&!others.includes(x)))return;
      const next=choose(chosen,x,chosen.includes(x)?"remove":"pick",slot);
      if(next&&(!next.length||calc(next,quote,decimals())))chosen=next;
      draw();
      if(d.lsRemove||back){
        const target=block.querySelector('[data-ls-remove]')||block.querySelector('[data-ls-pick="'+x.key+'"]')||block.querySelector('[data-ls-pick]');
        target?.focus({preventScroll:true});
      }
    };
    if(orderPack)new MutationObserver(draw).observe(orderPack,{attributes:true,attributeFilter:["hidden"]});
    draw();
  }
  return {shelf,view,remember:()=>rememberStyle?.(),related:(key,root)=>related(index.get(key),root),get:key=>index.get(key),clear:()=>{query=""}};
}

function bindHosted(api,create,rows,choose,actionFor,fold,match,calc,cardPrices){
  const {byId,dialog,panel}=api;
  const kind=(id,code)=>({
    "new-ref-01":"infinity","new-ref-02":code==="dark"?"summoner":"infinity","new-ref-03":"solar","new-ref-04":"apex","new-ref-05":"pocket"
  })[id];
  const fallback={
    infinity:[["new-ref-02","grey"],["new-ref-02","black"],["new-ref-02","black1"],["new-ref-02","split"],["new-ref-01",""]],
    summoner:[["new-ref-02","dark"]],solar:[["new-ref-03",""]],apex:[["new-ref-04",""]],pocket:[["new-ref-05",""]]
  };
  const options=new Map();
  function resolve(id,code){
    const p=byId.get(id);
    if(!p||p.type!=="anime"||p.separateTab||p.conceptOnly||p.group==="drafts")return;
    const choice=p.choices.find(c=>c.code===code);
    if((p.choices.length&&!choice)||!(api.lineLimit(p,code)>0))return;
    return {p,code,photo:choice?.photo||p.photo};
  }
  function available(r){
    const stored=options.get(r.key);
    if(stored&&resolve(stored.p.id,stored.code))return stored;
    for(const [id,c] of fallback[r.key]||[]){
      const v=resolve(id,c);
      if(v)return v;
    }
  }
  const decimals=()=>api.setup.rates[api.currency()][2];
  const ui=create({catalog:rows,choose,actionFor,fold,match,calc,cardPrices,format:api.money,kitResult:api.kitResult,
    locale:()=>api.lang()==="pt"?2:api.lang()==="es"?1:0,decimals,available,
    quote(r){
      const v=r.concept?resolve("new-ref-03","")||resolve("new-ref-04",""):available(r);
      return v?api.quoteItem(v.p,v.code||undefined):null;
    },
    showReal(r){
      const v=available(r);
      if(v)api.openLegendProduct(v.p,v.code);
    },
    showDesign(r,body){
      api.openLegendStudy("new-legend-"+r.key,body);
      return panel.querySelector(".ls-product");
    }
  });
  let lastFocus="";
  const focusTitle=()=>{const h=panel.querySelector("#panel-title");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
  function track(el){
    if(!dialog.open)lastFocus=el.closest("[data-ls-key]")?.dataset.lsKey||"";
    else if(el.closest(".ls-related,.ls-review"))queueMicrotask(focusTitle);
  }
  dialog.addEventListener("close",()=>{
    if(dialog.open||!lastFocus)return;
    const link=document.querySelector('#shelf-anime [data-ls-key="'+lastFocus+'"] button.card');
    if(link?.isConnected)link.focus({preventScroll:true});
    lastFocus="";
  });
  panel.addEventListener("click",e=>{if(e.target.closest("[data-ls-view],.ls-review"))track(e.target)},true);
  return {
    shelf(cards,section,row,measure){
      options.clear();
      for(const el of cards){
        const btn=el.querySelector("button.card");
        const id=btn?.dataset.detail||el.dataset.savedItem||el.id;
        const code=(btn?.dataset.edition||btn?.dataset.openChoice||"").split("~")[1]||el.dataset.character||"";
        const k=kind(id,code);
        if(!k)continue;
        const data=resolve(id,code);
        if(data)options.set(k,{...data,element:el});
      }
      ui.shelf(cards,section,row,measure);
      section.addEventListener("click",e=>{if(e.target.closest("button.card,[data-ls-view]"))track(e.target)},true);
    },
    remember:ui.remember,
    restore(id){
      if(!id?.startsWith("new-legend-"))return false;
      const key=id.slice(11);
      return !!ui.get(key)?.concept&&ui.view(key);
    },
    related(p,code,root){
      const key=kind(p.id,code);
      if(!key||!root||!resolve(p.id,code))return;
      const latest=resolve(p.id,code);
      options.set(key,{...latest,element:options.get(key)?.element});
      ui.related(key,root);
    }
  };
}

// Serialize the module only into the ordinary, non-debug preview. No change to
// the shared production renderer or the comparison and alternate gallery URLs.
export function withLegendPreview(view,setAmount){
  const original=view.adaptCatalog;
  const mount="row.append(...cards);";
  if(view.client.split(mount).length!==2)return view;
  // A single horizontal step advances two figures. The first two siblings share an X.
  const client=view.client.replace(mount,()=>`if(id==="anime"&&!core.isDebug())api.legendShelf?.shelf(cards,section,row,()=>measureShelf(row));
    ${mount}`)
    .replace("const pitch=row.children[1].offsetLeft-row.children[0].offsetLeft;",`const stride=row.dataset.legendRows==="2"&&row.children.length>2?2:1;
      const pitch=row.children[stride].offsetLeft-row.children[0].offsetLeft;`)
    .replace("Math.round(pos/Math.max(1,pitch))+1","Math.round(pos/Math.max(1,pitch))*stride+1")
    .replace('catalog.scrollIntoView({block:"start",behavior:"instant"});',`const heading=target?.dataset.filter==="anime"&&grid.querySelector('[data-shelf="anime"] .shelf-heading');
      if(heading)window.scrollBy({top:heading.getBoundingClientRect().top-Math.max(58,document.querySelector("header")?.offsetHeight||0)-12,behavior:"instant"});
      else catalog.scrollIntoView({block:"start",behavior:"instant"});`);
  return {...view, styles:view.styles+legendStyle,
    client:`api=>{
      const legendShelf=(${bindHosted})(api,(${legendStudio}),(${legendRoster})(),(${chooseLegend}),(${lineupAction}),(${foldLegend}),(${matchLegend}),
        (arr,q,d)=>(${previewLineup})(arr,q,(${setAmount}),d),(${legendCardPrices}));
      const base=(${client})({...api,legendShelf});
      return {...base,legendShelf};
    }`,
    adaptCatalog(start){
      let src=original(String(start).replace(/\r\n/g,"\n"));
      const adapt=[
        ["lastEdition=next.id;activeImage=0;",'ext?.legendShelf?.remember();lastEdition=next.id;activeImage=0;'],
        ['refreshDetail:()=>dialog.open&&panel.querySelector(".checkout")?review():selected&&detail(selected,false),',`openLegendStudy:(slug,html)=>{selected=null;resetLink(slug,true);show(html)},
          openLegendProduct:(p,code)=>{if(code)sizes.set(p.id,code);detail(p)},
          refreshDetail:()=>dialog.open&&panel.querySelector(".checkout")?review():selected&&detail(selected,false),`],
        ["if(ext?.renderAccountPage?.())return;",'if(ext?.renderAccountPage?.())return;if(!ext?.isDebug?.()&&ext?.legendShelf?.restore(id))return;'],
        ['if(!ext?.isDebug?.())ext?.mountPlanner?.(p,selection,panel.querySelector(".inner.product"));',
          'if(!ext?.isDebug?.()){ext?.mountPlanner?.(p,selection,panel.querySelector(".inner.product"));ext?.legendShelf?.related(p,selection,panel.querySelector(".inner.product"))}']
      ];
      for(const [a,b] of adapt){
        if(src.split(a).length!==2)throw Error("Legends renderer needs review " + a + " #"+src.split(a).length);
        src=src.replace(a,()=>b);
      }
      return src;
    }
  };
}

export const legendStyle=`
#grid.shelves [data-shelf=anime] .shelf-heading{gap:clamp(7px,1.7vw,18px);align-items:center}
#grid.shelves [data-shelf=anime] .shelf-heading h2{white-space:nowrap;flex:none}
#grid.shelves [data-shelf=anime] .shelf-controls[hidden]{display:none!important}
.ls-deal{font:640 13px/1.15 Inter,sans-serif;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;flex:none;color:var(--text);padding:7px 11px;border-radius:10px;background:color-mix(in srgb,var(--red-hi) 14%,transparent)}
.ls-deal b{color:var(--hot);font:770 16px/1.1 Chakra,Inter,sans-serif}
[data-shelf=anime] .ls-find{display:flex;align-items:center;flex:1 1 auto;max-width:340px;min-width:0;margin-left:auto}
.ls-find .ls-input{display:flex;align-items:center;gap:8px;padding-left:12px;border:1px solid var(--border-hi);border-radius:24px;color:var(--muted);background:var(--surface);width:100%;min-height:44px}
.ls-input svg{flex:none;color:var(--text)}
.ls-input:focus-within{color:var(--text);box-shadow:0 0 0 2px var(--red-hi)}
.ls-input input[type=search]{min-width:0;flex:1;color:var(--text);font:500 16px/1.35 Inter,sans-serif;width:0;padding:9px 0;border:0;border-radius:0;background:transparent;outline:none;box-shadow:none}
.ls-input input::-webkit-search-cancel-button{display:none}
.ls-input input::placeholder{color:var(--muted);font-size:14px;opacity:1}
.ls-input button,.ls-math button,.ls-arrows button{min-width:44px;min-height:44px;color:var(--text);font:500 24px/1 Inter,sans-serif;padding:0;border:none;border-radius:12px;background:transparent}
.ls-input button:hover,.ls-math button:hover,.ls-arrows button:enabled:hover{background:var(--surface-2);color:var(--hot)}
.ls-summary{font:620 13px/1.2 Inter,sans-serif;color:var(--muted);font-variant-numeric:tabular-nums}
.ls-summary:empty{display:none}
.ls-none{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:25px 18px;display:grid;justify-items:start;gap:8px}
.ls-none span,.ls-note p,.ls-compare p{font-size:13px;line-height:1.48;color:var(--muted);margin:0}
.ls-none button,.ls-toggle{background:var(--surface-2);color:var(--text);border:1px solid var(--border-hi);padding:9px 14px;border-radius:12px;min-height:44px;font:650 14px/1.1 Inter,sans-serif}
.ls-none[hidden],.ls-arrows[hidden],.ls-input button[hidden],#grid.shelves #shelf-anime[hidden]{display:none!important}
#grid.shelves [data-shelf=anime] .ls-design .picture{position:relative;padding:0;overflow:hidden;display:block;background:#08080c}
.ls-art{display:block;position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;aspect-ratio:1;background:#0d1017;color:#fff}
.ls-art>img{height:100%;width:100%;object-fit:contain}
.ls-pending{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:7px;height:100%;width:100%;padding:clamp(14px,6%,25px);color:#f8fafc;background:linear-gradient(145deg,#1c222e,#0b0f16 77%);text-align:left}
.ls-pending span{font:620 12px/1.2 Inter,sans-serif;color:#c4cedd}
.ls-pending span:first-child{letter-spacing:.04em;text-transform:uppercase;color:#ff8e98}
.ls-pending b{font:730 clamp(24px,7vw,33px)/1.04 Chakra,Inter,sans-serif;letter-spacing:-.04em;overflow-wrap:anywhere;max-width:100%;text-wrap:balance}
.ls-thumb .ls-pending{padding:10px 9px;align-items:center;text-align:center}
.ls-design .ls-pending b,.ls-design .ls-pending span:first-child{display:none}
.ls-design .ls-pending{align-items:center;text-align:center}
.ls-design .ls-pending span:last-child{font-size:15px;color:#cccfda}
.ls-thumb .ls-pending span:first-child{font-size:11px;letter-spacing:0}
.ls-thumb .ls-pending b{display:none}
.ls-mini:has([aria-pressed=true]){border-color:var(--red-hi)}
.ls-design .tile{display:grid;gap:10px}
.ls-price{display:flex;align-items:center;flex-wrap:wrap;gap:4px 9px;text-align:left}
.ls-price strong{font:720 20px/1.25 Chakra,Inter,sans-serif;color:var(--text);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ls-price s{color:var(--muted);font:540 14px/1.2 Inter,sans-serif}
.ls-price span{font:520 12px/1.25 Inter,sans-serif;color:var(--muted)}
#grid.shelves .ls-design .tile .ls-open{display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);border:1px solid var(--border-hi);color:var(--text)}
#grid.shelves .ls-design .ls-open:hover{border-color:var(--red-hi)}
#grid.shelves .ls-design .ls-open span{font-size:18px}
#panel .ls-cover{padding:0;align-self:start}
#panel .ls-cover .ls-art{height:auto;max-height:min(29dvh,245px);border-radius:0}
#panel .ls-intro{font:520 15px/1.45 Inter,sans-serif;color:var(--text);padding:12px 17px 14px;margin:0;background:var(--surface)}
#panel .ls-gallery .picture{max-height: min(49dvh,475px)}
#panel .ls-gallery .picture img{object-fit:contain}
#panel .ls-product .ls-note{padding:0;background:none}
.ls-note,.ls-compare{padding:12px 14px;background:var(--surface-2);border-radius:13px}
.ls-note>span{font:630 13px/1.4 Inter,sans-serif}
.ls-note .ls-price{margin-block:6px}
.ls-note .ls-price strong{font-size:24px}
.ls-related{margin:19px 0 14px;border-top:1px solid var(--border-hi);padding-top:14px;max-width:100%;min-width:0;text-align:left}
.ls-heading,.ls-offer,.ls-arrows,.ls-math>div{display:flex;align-items:center;gap:8px}
.ls-heading{justify-content:space-between}
#panel .ls-related h3,#panel .ls-related h4{margin:0;color:var(--text);text-transform:none;letter-spacing:-.02em;font:710 20px/1.2 Chakra,Inter,sans-serif;text-wrap:balance}
.ls-arrows{gap:5px}
.ls-arrows button{border:1px solid var(--border-hi);border-radius:50%}
.ls-arrows button:disabled{opacity:.35}
.ls-offer{margin:9px 0;color:var(--text);font:550 13px/1.35 Inter,sans-serif}
.ls-related [hidden]{display:none!important}
.ls-related .ls-switch{font:500 13px/1.45 Inter,sans-serif;color:var(--muted);margin:7px 0 12px}
.ls-offer b{background:#c81830;color:white;padding:7px 9px;border-radius:9px;font:760 17px/1 Chakra,Inter,sans-serif}
.ls-rail{display:grid;grid-auto-columns:clamp(140px,43%,174px);grid-auto-flow:column;gap:10px;overflow-x:auto;overscroll-behavior-inline:contain;touch-action:pan-x pan-y pinch-zoom;scroll-snap-type:x mandatory;scrollbar-width:thin;scrollbar-color:var(--border-hi) transparent;padding:4px 0 10px}
.ls-rail:focus-visible,.ls-rail button:focus-visible{outline:2px solid var(--red-hi);outline-offset:-3px}
.ls-mini{scroll-snap-align:start;background:var(--surface);display:flex;flex-direction:column;border:1px solid var(--border-hi);border-radius:13px;overflow:hidden}
.ls-mini [data-ls-view]{color:var(--text);display:flex;flex-direction:column;align-items:stretch;background:none;padding:0 0 10px;border:0;flex:1;text-align:left}
.ls-mini [data-ls-view]>strong{font:700 16px/1.15 Chakra,Inter,sans-serif;padding:10px 9px 4px;overflow-wrap:anywhere}
.ls-mini [data-ls-view]>span:last-child{color:var(--muted);padding:0 9px;margin-top:auto;font:550 12px/1.3 Inter,sans-serif}
.ls-thumb{display:block;aspect-ratio:1.2;background:#090a0e;overflow:hidden;position:relative}
.ls-thumb img{display:block;object-fit:contain;width:100%;height:100%}
.ls-toggle{margin:0 6px 7px;border-radius:9px;padding:6px 2px;font-size:13px}
.ls-related .ls-toggle[data-ls-action="add"]{background:#62e6aa;color:#06251b;border-color:#62e6aa;font-weight:750;min-height:44px}
@media(hover:hover){.ls-related .ls-toggle[data-ls-action="add"]:hover{background:#89f5c4;border-color:#89f5c4}}
.ls-related .ls-toggle[data-ls-action="add"]:active{background:#40c68e;border-color:#40c68e}
.ls-related .ls-toggle[data-ls-pick]:focus-visible{outline:2px solid var(--text);outline-offset:2px}
.ls-toggle[aria-pressed=true]{background:#bb162e;border-color:transparent;color:white}
.ls-toggle:disabled{opacity:.52}
.ls-compare{margin-top:7px;padding:13px}
#panel .ls-related h4{font-size:17px}
.ls-math>div{gap:6px;min-height:38px;font-size:13px;margin-top:3px}
.ls-math strong{margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
.ls-math button{display:block;min-width:44px;margin-right:-7px}
.ls-compare .ls-restore{margin:8px 0 0;width:100%;white-space:normal;overflow-wrap:anywhere}
.ls-math .ls-total{border-top:1px solid var(--border-hi);font:730 17px/1.3 Chakra,Inter,sans-serif;min-height:44px;justify-content:space-between;flex-wrap:wrap}
.ls-compare p{font-size:12px}
#panel .inner.product:has(.ls-related){min-width:0}
#panel .actions .ls-review[hidden],#panel .actions .ls-paused,#panel .ls-product .actions[hidden]{display:none!important}
#panel .actions .ls-review{display:flex;justify-content:space-between;align-items:center;flex:1;min-width:0;gap:6px;min-height:54px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);padding:8px 12px;border-radius:13px;text-align:left;line-height:1.2}
#panel .ls-review b{font:710 14px/1.15 Inter,sans-serif;overflow-wrap:anywhere}
#panel .ls-review small{display:block;color:var(--muted);font:550 12px/1.2 Inter,sans-serif;letter-spacing:0;text-transform:none;margin:3px 0 0}
#panel .ls-review strong{white-space:nowrap;font:720 17px/1.15 Chakra,Inter,sans-serif}
#panel .ls-review:hover{border-color:var(--red-hi)}
#panel .ls-compare:focus-visible{outline:2px solid var(--red-hi);outline-offset:-1px}
#panel .ls-compare .ls-clear{border:0;background:transparent;color:var(--text);text-decoration:underline;font:550 13px/1.3 Inter,sans-serif;min-height:44px;padding:0}
#panel .ls-compare .ls-why{margin:7px 0 0;line-height:1.45}
.ls-mini-price{font:620 12px/1.2 Inter,sans-serif;color:var(--muted);display:flex;align-items:baseline;gap:4px;flex-wrap:wrap;padding:0 9px 9px;min-height:47px}
.ls-mini-price b{font:730 18px/1.1 Chakra,Inter,sans-serif;color:var(--text);letter-spacing:-.035em;min-width:100%}
.ls-mini-price span{color:var(--hot);font-weight:740}
#panel .ls-math .ls-swap button{flex:1;min-height:44px;min-width:0;font:620 13px/1.2 Inter,sans-serif;margin:0;border:1px solid var(--border-hi)}
#panel .ls-math .ls-swap [aria-pressed=true]{border-color:var(--red-hi);background:var(--surface)}
#panel .ls-related h4{overflow-wrap:anywhere}
#panel .ls-related .ls-math span{overflow-wrap:anywhere}
#panel .ls-related .ls-math strong{flex:none}
#panel .ls-math .ls-total{font-size:15px}
.ls-find .ls-input input[type=search]:focus-visible{outline:none}
.ls-find .ls-input:has(input:focus-visible){box-shadow:0 0 0 2px var(--gold,#ffbd64)}
@media(min-width:741px){
 [data-shelf=anime]{container:legends / inline-size}
 #shelf-anime{--ls-w:min(304px,100%)}
 @container legends (min-width:464px){#shelf-anime{--ls-w:calc((100% - 16px)/2)}}
 @container legends (min-width:704px){#shelf-anime{--ls-w:calc((100% - 32px)/3)}}
 @container legends (min-width:944px){#shelf-anime{--ls-w:calc((100% - 48px)/4)}}
 @container legends (min-width:1184px){#shelf-anime{--ls-w:calc((100% - 64px)/5)}}
 @container legends (min-width:1424px){#shelf-anime{--ls-w:calc((100% - 80px)/6)}}
 body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid{display:grid;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:min(304px,var(--ls-w,244px));overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;gap:16px;padding-bottom:12px}
 #panel .ls-cover .ls-art{max-height:none}
}
@media(max-width:1050px){
 #grid.shelves [data-shelf=anime] .ls-deal{flex-direction:column;gap:1px;font-size:11px;padding:4px 8px}
 #grid.shelves [data-shelf=anime] .ls-deal b{font-size:15px}
}
@media(max-width:740px){
 #grid.shelves [data-shelf=anime]{position:relative}
 #grid.shelves [data-shelf=anime]:has(.shelf-controls:not([hidden])){padding-bottom:44px}
 #grid.shelves [data-shelf=anime] .shelf-controls{position:absolute;bottom:0;right:0}
 #grid.shelves [data-shelf=anime] .shelf-heading{margin-bottom:9px}
 #grid.shelves [data-shelf=anime] .shelf-heading h2{font-size:clamp(18px,5.4vw,24px)}
 #grid.shelves [data-shelf=anime] .ls-find{max-width:280px}
 .ls-input svg{width:17px;height:17px}
 .ls-find .ls-input{gap:5px;padding-left:9px}
 .ls-find .ls-input input::placeholder{font-size:13px}
 #grid.shelves [data-shelf=anime] .ls-has-query .ls-deal{display:none}
 .ls-summary{font-size:12px;white-space:nowrap}
}
@media(max-width:365px){
 #grid.shelves [data-shelf=anime] .shelf-heading{gap:5px}
 #grid.shelves [data-shelf=anime] .shelf-heading h2{font-size:17px}
 #grid.shelves [data-shelf=anime] .ls-deal{padding-inline:6px}
 #panel .ls-review strong{font-size:15px}
}
/* Two rows on phones and desktop. Apply to the preview Legends shelf only. */
body[data-page=shop] #grid.shelves #shelf-anime[data-legend-rows="2"]:not([hidden]){
  --lp-card:clamp(192px,min(60vw,27svh),256px);
  --lp-shot:clamp(128px,min(50vw,21svh),216px);
  display:grid!important;grid-template-columns:none!important;grid-template-rows:repeat(2,max-content)!important;
  grid-auto-columns:var(--lp-card)!important;grid-auto-flow:column!important;align-items:start!important;
  overflow-x:auto!important;overflow-y:hidden!important;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;
  gap:11px 12px!important;padding:0 0 5px!important;margin:0!important;scroll-padding-inline:0;
  touch-action:auto;scrollbar-width:thin;container-type:normal
}
body[data-page=shop] #grid.shelves #shelf-anime[data-legend-rows="2"]:has(>:only-child){grid-template-rows:max-content!important}
#grid.shelves #shelf-anime[data-legend-rows="2"]>article{
  display:flex!important;flex-direction:column;align-items:stretch;justify-content:flex-start;
  width:100%!important;min-width:0!important;min-height:0!important;height:auto!important;margin:0!important;
  padding:0!important;scroll-snap-align:none start!important;border-radius:15px;overflow:hidden;
  background:var(--surface);border:1px solid var(--border);box-shadow:none;
}
#grid.shelves #shelf-anime[data-legend-rows="2"]>article .card{
  padding:0!important;margin:0!important;display:block!important;gap:0!important;background:transparent;
  min-height:0!important;flex:none!important;height:auto!important;width:100%;border:0;box-shadow:none;
}
#grid.shelves #shelf-anime[data-legend-rows="2"]>article .card .picture{
  display:block;width:100%!important;max-width:none!important;min-height:0!important;
  height:var(--lp-shot)!important;max-height:none!important;aspect-ratio:auto!important;
  margin:0!important;padding:0!important;border-radius:0!important;overflow:hidden!important;background:#08090c
}
#grid.shelves #shelf-anime .picture img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center!important;transform:none!important;max-height:none!important}
#grid.shelves #shelf-anime .picture .ls-art{display:block;width:100%;height:100%;aspect-ratio:auto}
#grid.shelves #shelf-anime[data-legend-rows="2"] .card .desc{
  display:grid!important;align-items:center!important;grid-template-columns:minmax(0,1fr) auto;
  padding:3px 9px!important;gap:5px!important;height:43px!important;min-height:0!important;text-align:left
}
#grid.shelves #shelf-anime[data-legend-rows="2"] .card .desc strong{
  font:710 clamp(13px,3.7vw,15px)/1.06 Inter,system-ui,sans-serif!important;letter-spacing:-.028em;
  white-space:normal!important;text-wrap:balance;overflow-wrap:anywhere;margin:0!important;color:var(--text)!important
}
#grid.shelves #shelf-anime[data-legend-rows="2"] .card .desc .lp-unit{
  font:740 clamp(12px,3.3vw,14px)/1 Inter,system-ui,sans-serif!important;
  letter-spacing:-.03em;white-space:nowrap!important;color:var(--green)!important;font-variant-numeric:tabular-nums;
  display:grid!important;justify-items:end;gap:3px;text-align:right;line-height:1.03!important
}
#grid.shelves #shelf-anime[data-legend-rows="2"] .card .desc .lp-unit s{
  font:540 clamp(11px,2.9vw,12px)/1.04 Inter,system-ui,sans-serif;color:var(--muted);
  text-decoration:line-through;text-decoration-thickness:1.2px;letter-spacing:-.015em
}
#grid.shelves #shelf-anime[data-legend-rows="2"] .tile{display:block!important;padding:0 8px 8px!important;min-height:0!important;height:auto!important;margin:0!important}
#grid.shelves #shelf-anime[data-legend-rows="2"] .tile button.cta{
  width:100%!important;border:0!important;border-radius:10px!important;background:var(--red,#d51b32)!important;color:white!important;cursor:pointer;
}
#grid.shelves #shelf-anime[data-legend-rows="2"] .tile button.cta{
  font:725 13px/1.15 Inter,system-ui,sans-serif!important;display:flex;align-items:center;justify-content:center!important;gap:6px;
  min-height:42px!important;height:42px!important;margin:0!important;padding:5px 8px!important;letter-spacing:-.01em;
}
#grid.shelves #shelf-anime[data-legend-rows="2"] button.cta:hover{filter:brightness(1.12)}
#grid.shelves #shelf-anime[data-legend-rows="2"] .tile button.cta[disabled]{background:var(--surface-2)!important;opacity:.72;cursor:default}
#grid.shelves #shelf-anime[data-legend-rows="2"] .wish{width:34px!important;min-width:34px!important;min-height:34px!important;height:34px!important;top:6px;right:6px;padding:6px;background:#121520dd}
#grid.shelves #shelf-anime[data-legend-rows="2"] .wish svg{width:17px;height:17px}
#grid.shelves #shelf-anime button:focus-visible{outline:2px solid #ffd72e!important;outline-offset:-3px}
#grid.shelves [data-shelf=anime] .shelf-heading{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;justify-content:flex-start!important;margin-bottom:6px}
#grid.shelves [data-shelf=anime] .shelf-heading .ls-deal{display:flex!important;color:var(--text);background:rgba(231,37,57,.12);border-radius:9px;flex-shrink:0;align-items:center}
#grid.shelves [data-shelf=anime] .ls-find{margin-left:0;flex:1 1 auto;min-width:0}
#grid.shelves [data-shelf=anime] .shelf-controls{margin-left:auto}
#grid.shelves [data-shelf=anime] .ls-summary:not(:empty){position:static!important;font-size:11px;white-space:nowrap;flex-shrink:0;text-align:right}
#grid.shelves [data-shelf=anime] .ls-has-query h2{display:block!important}
#grid.shelves [data-shelf=anime] .ls-find input{font-size:16px}
@media(max-width:760px){
  #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal{flex-direction:column!important;gap:1px;font-size:10px;line-height:1.15;padding:3px 7px}
  #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal b{font-size:14px}
  #grid.shelves [data-shelf=anime] .shelf-heading h2{font-size:20px!important}
  #grid.shelves [data-shelf=anime] .ls-find .ls-input{min-height:40px;gap:4px;padding-left:8px}
  #grid.shelves [data-shelf=anime] .ls-summary:not(:empty){position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  #grid.shelves [data-shelf=anime] .ls-find .ls-input input{padding-inline:0}
}
@media(max-width:360px){
  #grid.shelves [data-shelf=anime] .shelf-heading{gap:5px!important}
  #grid.shelves [data-shelf=anime] .shelf-heading h2{font-size:17px!important}
  #grid.shelves [data-shelf=anime] .ls-find .ls-input svg{width:15px}
}
@media(min-width:741px){
  body[data-page=shop] #grid.shelves #shelf-anime[data-legend-rows="2"]:not([hidden]){--lp-card:min(245px,calc((100% - (var(--lp-cols,1) - 1) * 12px) / var(--lp-cols,1)));--lp-shot:clamp(142px,20svh,210px)}
  @container legends (min-width:414px){#shelf-anime{--lp-cols:2}}
  @container legends (min-width:627px){#shelf-anime{--lp-cols:3}}
  @container legends (min-width:840px){#shelf-anime{--lp-cols:4}}
  @container legends (min-width:1053px){#shelf-anime{--lp-cols:5}}
  @container legends (min-width:1266px){#shelf-anime{--lp-cols:6}}
  @container legends (min-width:1479px){#shelf-anime{--lp-cols:7}}
  @container legends (min-width:1692px){#shelf-anime{--lp-cols:8}}
}
@media(min-width:470px) and (max-width:740px){
  body[data-page=shop] #grid.shelves #shelf-anime[data-legend-rows="2"]:not([hidden]){--lp-card:clamp(189px,42vw,248px)}
}
@media(max-height:700px) and (max-width:740px){
  body[data-page=shop] #grid.shelves #shelf-anime[data-legend-rows="2"]:not([hidden]){--lp-shot:clamp(112px,20.6svh,144px)}
}
@media(max-width:740px){
  #grid.shelves #shelf-anime[data-legend-rows="2"] .tile button.cta{height:44px!important;min-height:44px!important}
}
#grid.shelves [data-shelf=anime]:has([data-legend-rows="2"]){container:legends / inline-size}
#grid.shelves #shelf-anime[data-legend-rows="2"]>.ls-design .tile button.ls-open{background:var(--surface-2)!important;color:var(--text)!important;border:1px solid var(--border-hi)!important}
#grid.shelves #shelf-anime[data-legend-rows="2"] .ls-design .ls-pending span:first-child{display:block;font-size:11px}
#grid.shelves #shelf-anime[data-legend-rows="2"] .ls-design .ls-pending span:last-child{font-size:13px;font-weight:550;color:#c4cedd}
#grid.shelves #shelf-anime[data-legend-rows="2"] .ls-design .ls-pending b{display:block;font-size:clamp(18px,4vw,22px);letter-spacing:-.04em;line-height:1.05}
`;
