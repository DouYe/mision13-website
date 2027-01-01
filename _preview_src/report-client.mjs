// Runs in the owner's browser on the private report. It only draws the numbers
// already in the page: no request, no library, and every label or search text
// is set as plain text, never as markup.
//
// To add a panel, add one entry to PANELS near the end. It gets the chosen
// period, language and traffic, its place in the menu and its own table.
export function reportClient(){
  const data=JSON.parse(document.getElementById("report-data").textContent);
  const $=id=>document.getElementById(id),SVG="http://www.w3.org/2000/svg";
  const state={days:7,lane:"",lang:"en",trend:"loads",measure:"impression",group:"all"};
  const keep="m13-report-view-2";
  try{Object.assign(state,JSON.parse(localStorage.getItem(keep)||"{}"))}catch{}
  if(![1,7,30].includes(state.days))state.days=7;
  if(!["en","zh"].includes(state.lang))state.lang="en";
  const t=(en,zh)=>state.lang==="zh"?zh:en,tr=pair=>t(pair[0],pair[1]);
  const name=key=>tr(data.columns[key]||[key,key]);

  // ---- elements
  function put(node,attrs,kids){
    for(const [k,v] of Object.entries(attrs||{})){
      if(v==null||v===false)continue;
      if(k==="text")node.textContent=v;
      else if(k.startsWith("on"))node.addEventListener(k.slice(2),v);
      else node.setAttribute(k,v===true?"":v);
    }
    for(const kid of kids.flat(Infinity))if(kid!=null&&kid!==false)node.append(kid);
    return node;
  }
  const h=(tag,attrs,...kids)=>put(document.createElement(tag),attrs,kids);
  const s=(tag,attrs,...kids)=>put(document.createElementNS(SVG,tag),attrs,kids);
  const box=(tag,css,...kids)=>{const n=h(tag,null,...kids);Object.assign(n.style,css);return n};
  const num=n=>n==null?"—":Math.round(n).toLocaleString("en-US");
  const pct=r=>r==null?"—":(r*100>=10||r===0?(r*100).toFixed(0):(r*100).toFixed(1))+"%";
  // A later step can arrive without its first one. Such a pair has no honest rate.
  const ratio=(a,b)=>b>0&&a<=b?a/b:null;
  const dayText=(d,long)=>new Date(d*86400000).toLocaleDateString(t("en-US","zh-CN"),{timeZone:"UTC",month:"short",day:"numeric",...(long?{weekday:"short"}:{})});
  const iso=d=>new Date(d*86400000).toISOString().slice(0,10);

  // ---- tooltip, shared by every chart, for pointer and keyboard
  const tip=$("tip");
  function showTip(at,title,rows){
    tip.replaceChildren(h("div",{class:"tip-title",text:title}),...rows.map(([value,label,color])=>h("div",{class:"tip-row"},
      color?box("i",{background:color}):null,h("b",{text:value}),h("span",{text:label}))));
    tip.hidden=false;
    const w=tip.offsetWidth,g=12,x=Math.min(Math.max(8,at.x-w/2),innerWidth-w-8),up=at.y-tip.offsetHeight-g;
    tip.style.left=x+"px";tip.style.top=(up<8?at.y+g+12:up)+"px";
  }
  const hideTip=()=>{tip.hidden=true};
  function hint(node,title,rows){
    const open=e=>{const r=node.getBoundingClientRect();showTip(e.type==="focus"?{x:r.left+r.width/2,y:r.top}:{x:e.clientX,y:Math.min(e.clientY,r.top+r.height/2)},title,rows())};
    node.setAttribute("tabindex","0");node.setAttribute("role","img");
    node.setAttribute("aria-label",title+". "+rows().map(r=>r[1]+": "+r[0]).join(", "));
    for(const k of ["pointerenter","pointermove","pointerdown","focus"])node.addEventListener(k,open);
    for(const k of ["pointerleave","blur"])node.addEventListener(k,hideTip);
    return node;
  }
  addEventListener("scroll",hideTip,{passive:true});
  addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()});

  // ---- charts
  const blue="var(--c1)",orange="var(--c2)";
  function niceMax(v){
    if(v<=5)return Math.max(1,Math.ceil(v));
    const p=10**Math.floor(Math.log10(v));
    return [1,2,4,6,8,10].map(k=>k*p).find(k=>k>=v);
  }
  // Drawn at the real width, so the text keeps its size on a phone.
  const room=()=>Math.max(290,Math.min(1046,$("report").clientWidth-(innerWidth<=560?52:76)));
  const empty=text=>h("p",{class:"empty",text});
  const legend=parts=>h("div",{class:"legend"},parts.map(([label,color])=>h("span",null,box("i",{background:color}),label)));
  // Lines or stacked columns over days. A day without a number stays a gap.
  function overTime(points,{series,format=num,kind="line",max}){
    const W=room(),H=230,L=44,R=14,T=14,B=28,n=points.length;
    const sum=p=>p.values.every(v=>v==null)?null:p.values.reduce((a,v)=>a+(v||0),0);
    const top=max||niceMax(Math.max(0,...points.map(p=>kind==="stack"?sum(p)||0:Math.max(...p.values.map(v=>v||0)))));
    const step=(W-L-R)/Math.max(1,kind==="line"?n-1:n);
    const x=i=>kind==="line"?(n===1?(L+W-R)/2:L+i*step):L+(i+.5)*step,y=v=>T+(H-T-B)*(1-v/top);
    const svg=s("svg",{viewBox:`0 0 ${W} ${H}`,class:"plot",role:"group"});
    const marks=top<=5&&Number.isInteger(top)&&format===num?[...Array(top+1).keys()]:[0,top/4,top/2,top*3/4,top];
    for(const v of marks){
      if(format===num&&!Number.isInteger(v))continue;
      svg.append(s("line",{x1:L,x2:W-R,y1:y(v),y2:y(v),class:v?"grid":"base"}),s("text",{x:L-8,y:y(v)+4,class:"tick end",text:format(v)}));
    }
    const every=Math.ceil(n/Math.min(7,Math.floor(W/72)));
    points.forEach((p,i)=>{if((n-1-i)%every===0)svg.append(s("text",{x:x(i),y:H-8,class:"tick "+(kind==="line"&&i===n-1&&n>1?"end":"mid"),text:dayText(p.day)}))});
    const rule=s("line",{y1:T,y2:H-B,class:"rule",visibility:"hidden"});svg.append(rule);
    if(kind==="line")series.forEach((one,k)=>{
      let run=[];const draw=()=>{
        if(run.length>1){
          if(series.length===1)svg.append(s("path",{d:`M${run[0][0]},${y(0)}L${run.map(q=>q.join()).join("L")}L${run.at(-1)[0]},${y(0)}Z`,fill:one.color,opacity:.1}));
          svg.append(s("path",{d:"M"+run.map(q=>q.join()).join("L"),class:"line",stroke:one.color}));
        }
        run=[];
      };
      points.forEach((p,i)=>{const v=p.values[k];if(v==null)draw();else run.push([x(i),y(v)])});draw();
      points.forEach((p,i)=>{
        const v=p.values[k],alone=v!=null&&points[i-1]?.values[k]==null&&points[i+1]?.values[k]==null;
        if(v!=null&&(alone||i===n-1))svg.append(s("circle",{cx:x(i),cy:y(v),r:4.5,fill:one.color,class:"dot"}));
      });
      const last=points.at(-1).values[k];
      if(last!=null&&n>1&&series.length===1)svg.append(s("text",{x:x(n-1),y:Math.max(12,y(last)-11),class:"value end",text:format(last)}));
    });
    else points.forEach((p,i)=>{
      const w=Math.min(24,step*.62);let at=y(0);const parts=p.values.map((v,k)=>[v||0,k]).filter(q=>q[0]>0);
      parts.forEach(([v,k],j)=>{
        const size=y(0)-y(v),topmost=j===parts.length-1,gap=topmost?0:2,r=topmost?Math.min(4,size,w/2):0,l=x(i)-w/2,u=at-size+gap;
        svg.append(s("path",{fill:series[k].color,d:`M${l},${at}V${u+r}Q${l},${u} ${l+r},${u}H${l+w-r}Q${l+w},${u} ${l+w},${u+r}V${at}Z`}));
        at-=size;
      });
    });
    const rows=p=>p.values.every(v=>v==null)?[["—",p.hidden?t("Under 10 page loads, hidden","少于 10 次，不显示"):t("No data","没有数据")]]:
      p.values.map((v,k)=>[format(v),series[k].label,series[k].color]);
    points.forEach((p,i)=>{
      const wide=kind==="line"?Math.max(step,16):step;
      const hit=s("rect",{x:x(i)-wide/2,y:T,width:wide,height:H-T-B,fill:"transparent",class:"hit"});
      hint(hit,dayText(p.day,true),()=>rows(p));
      const on=()=>{rule.setAttribute("x1",x(i));rule.setAttribute("x2",x(i));rule.setAttribute("visibility","visible")},off=()=>rule.setAttribute("visibility","hidden");
      for(const k of ["pointerenter","focus"])hit.addEventListener(k,on);for(const k of ["pointerleave","blur"])hit.addEventListener(k,off);
      svg.append(hit);
    });
    return h("div",{class:"scroll-x"},svg);
  }
  function bars(rows,{format=num,max,color=blue,wide}={}){
    const top=max||Math.max(...rows.map(r=>r.value||0),0)||1;
    return h("div",{class:"bars"+(wide?" wide":"")},rows.map(r=>{
      const fill=box("i",{width:Math.max(r.value?0.8:0,100*(r.value||0)/top)+"%",background:r.color||color});
      const row=h("div",{class:"bar"},h("span",{class:"bar-name"},h("bdi",{text:r.label}),r.note?h("small",{text:r.note}):null),h("span",{class:"track"},fill,h("b",{text:format(r.value)})));
      return hint(row,r.label,()=>r.tip||[[format(r.value),r.what||""]]);
    }));
  }
  // One whole split into parts, with the share printed where it fits.
  function split(parts){
    const total=parts.reduce((n,p)=>n+p.value,0);
    if(!total)return empty(t("Nothing recorded for this period.","当前时段没有记录。"));
    return h("div",null,h("div",{class:"split"},parts.filter(p=>p.value).map(p=>{
      const share=p.value/total,part=box("div",{flexGrow:share,background:p.color},share>=.09?h("b",{text:pct(share)}):null);
      return hint(part,p.label,()=>[[num(p.value),pct(share)+" "+t("of","/ 共")+" "+num(total),p.color]]);
    })),legend(parts.map(p=>[p.label+(p.value/total<.09?" · "+pct(p.value/total):""),p.color])));
  }
  const scale=["#0e3d7e","#1757ac","#2370cd","#338ced","#6aabf1","#9dc8f7","#cce3fd"];
  function heat(rows,days,what){
    const top=Math.max(1,...rows.flatMap(r=>r.values.map(v=>v||0)));
    const grid=h("div",{class:"heat"});grid.style.gridTemplateColumns=`minmax(110px,190px) repeat(${days.length},minmax(15px,1fr))`;
    for(const r of rows){
      grid.append(h("span",{class:"heat-name",text:r.label}));
      r.values.forEach((v,i)=>{
        const cell=box("span",v?{background:scale[Math.min(6,Math.floor((v/top)*6.99))]}:{});
        cell.className="cell";grid.append(hint(cell,r.label+" · "+dayText(days[i],true),()=>[[v==null?"—":num(v),v==null?t("Under 10, hidden, or no data","少于 10 次或没有数据"):what]]));
      });
    }
    grid.append(h("span"));
    const every=Math.ceil(days.length/6);
    days.forEach((d,i)=>grid.append(h("span",{class:"heat-day",text:(days.length-1-i)%every?"":dayText(d)})));
    return h("div",null,h("div",{class:"scroll-x"},grid),h("div",{class:"ramp"},h("span",{text:t("Fewer","少")}),scale.map(c=>box("i",{background:c})),h("span",{text:t("More","多")})));
  }
  function scatter(points,{x:xName,y:yName}){
    const W=room(),H=300,L=50,R=20,T=16,B=44,mx=niceMax(Math.max(...points.map(p=>p.x))),my=Math.min(1,niceMax(Math.max(.04,...points.map(p=>p.y))*100)/100);
    const x=v=>L+(W-L-R)*v/mx,y=v=>T+(H-T-B)*(1-v/my),svg=s("svg",{viewBox:`0 0 ${W} ${H}`,class:"plot",role:"group"});
    for(const k of [0,.25,.5,.75,1]){
      svg.append(s("line",{x1:L,x2:W-R,y1:y(my*k),y2:y(my*k),class:k?"grid":"base"}),s("text",{x:L-8,y:y(my*k)+4,class:"tick end",text:pct(my*k)}));
      if(Number.isInteger(mx*k))svg.append(s("text",{x:x(mx*k),y:H-B+18,class:"tick mid",text:num(mx*k)}));
    }
    svg.append(s("text",{x:(L+W-R)/2,y:H-6,class:"tick mid",text:xName+" →"}));
    const named=new Set([...[...points].sort((a,b)=>b.x-a.x).slice(0,2),...[...points].sort((a,b)=>b.y-a.y).slice(0,2)]),used=[];
    for(const p of points){
      const g=s("g",{class:"point"},s("circle",{cx:x(p.x),cy:y(p.y),r:13,fill:"transparent"}),s("circle",{cx:x(p.x),cy:y(p.y),r:5.5,fill:blue,class:"dot"}));
      svg.append(hint(g,p.label,()=>[[num(p.x),xName],[pct(p.y),yName],[num(p.adds),name("addSku")]]));
    }
    for(const p of named){
      const px=x(p.x),py=y(p.y),right=px>W*.7;
      if(used.some(([a,b])=>Math.abs(a-px)<190&&Math.abs(b-py)<16)||W<480&&used.length>1)continue;
      used.push([px,py]);svg.append(s("text",{x:px+(right?-11:11),y:py+4,class:"tick strong"+(right?" end":""),text:p.label}));
    }
    return h("div",null,h("p",{class:"axis-name",text:"↑ "+yName}),h("div",{class:"scroll-x"},svg));
  }
  const spark=values=>{
    const list=values.slice(-14),top=Math.max(...list.map(v=>v||0),1e-9),W=120,H=30,step=W/Math.max(1,list.length-1);
    if(list.filter(v=>v!=null).length<3)return null;
    let d="",on=false;list.forEach((v,i)=>{if(v==null){on=false;return}d+=(on?"L":"M")+(i*step).toFixed(1)+","+(H-3-(H-6)*v/top).toFixed(1);on=true});
    return s("svg",{viewBox:`0 0 ${W} ${H}`,class:"spark","aria-hidden":"true"},s("path",{d,stroke:blue,fill:"none","stroke-width":2,"stroke-linejoin":"round"}));
  };
  // Sortable and searchable. cols: {key,label,num?,format?}
  function table(cols,rows,{find,limit=12,sort}={}){
    let by=sort||null,down=true,word="",all=false;
    const body=h("tbody"),head=h("tr"),more=h("button",{type:"button",class:"ghost",onclick(){all=!all;draw()}});
    const input=find?h("input",{type:"search",placeholder:find,"aria-label":find,oninput(e){word=e.target.value.toLowerCase();draw()}}):null;
    const heads=cols.map(c=>{
      const b=h("button",{type:"button",onclick(){down=by===c.key?!down:!!c.num;by=c.key;draw()}},c.label,h("i",{"aria-hidden":"true"}));
      const th=h("th",{scope:"col",class:c.num?"n":null},b);head.append(th);return th;
    });
    function draw(){
      heads.forEach((th,i)=>{const on=cols[i].key===by;th.setAttribute("aria-sort",on?(down?"descending":"ascending"):"none");th.querySelector("i").textContent=on?(down?" ↓":" ↑"):""});
      let list=word?rows.filter(r=>cols.some(c=>String((c.show||(r=>r[c.key]))(r)??"").toLowerCase().includes(word))):[...rows];
      if(by)list.sort((a,b)=>{const p=a[by],q=b[by],v=p==null?(q==null?0:-1):q==null?1:typeof p==="number"?p-q:String(p).localeCompare(String(q));return down?-v:v});
      const cut=all?list.slice(0,1000):list.slice(0,limit);
      body.replaceChildren(...cut.map(r=>h("tr",null,cols.map((c,i)=>h(i?"td":"th",{class:c.num?"n":"w",scope:i?null:"row"},h("bdi",{text:c.show?c.show(r):c.num?(c.format||num)(r[c.key]):r[c.key]??"—"}))))));
      if(!list.length)body.append(h("tr",null,h("td",{colspan:cols.length,class:"empty",text:t("No matching rows.","没有匹配的行。")})));
      more.hidden=list.length<=limit;more.textContent=all?t("Show fewer","收起"):t("Show all ","显示全部 ")+num(list.length);
      if(all&&list.length>1000)more.textContent+=t(" (first 1,000 listed)","（列出前 1,000 行）");
    }
    draw();
    return h("div",{class:"table"},input,h("div",{class:"scroll-x",tabindex:"0",role:"region","aria-label":t("Table","表格")},h("table",null,h("thead",null,head),body)),more);
  }
  const asTable=(cols,rows)=>h("details",{class:"as-table"},h("summary",{text:t("View as table","查看表格")}),table(cols,rows,{limit:31}));
  const choose=(label,key,options)=>{
    const pick=h("select",{"aria-label":label,onchange(e){state[key]=e.target.value;save();draw()}},options.map(([v,text])=>h("option",{value:v,selected:state[key]===v,text})));
    return h("label",{class:"pick"},h("span",{text:label}),pick);
  };

  // ---- data
  const source=id=>data.sources.find(x=>x.id===id);
  const cache=new Map();
  function daily(id,lane){
    const key=id+lane;if(cache.has(key))return cache.get(key);
    const from=source(id),map=new Map();
    if(lane==="live"){
      if(id==="opening_funnel")for(const r of data.combined)map.set(r[0],Object.fromEntries(from.columns.map((c,i)=>[c,r[1+i]])));
      cache.set(key,map);return map;
    }
    for(const r of from?.rows||[])if(r[1]===lane)map.set(r[0],Object.fromEntries(from.columns.map((c,i)=>[c,r[2+i]])));
    cache.set(key,map);return map;
  }
  const span=days=>Array.from({length:days},(_,i)=>data.today-days+1+i);
  const lanes=data.lanes.filter(l=>l.id==="live"||data.sources.some(x=>x.rows.some(r=>r[1]===l.id)));
  if(!lanes.some(l=>l.id===state.lane))state.lane=lanes[0]?.id||"live";
  const searchLane=lane=>["live","pages","basic","shop"].includes(lane)?"shop":["pageQA","basicQA","qa"].includes(lane)?"qa":"";
  const save=()=>{try{localStorage.setItem(keep,JSON.stringify(state))}catch{}};
  function view(){
    const at=(list,days=state.days)=>list.find(x=>x.lane===state.lane&&x.days===days);
    const now=at(data.summaries),was=at(data.before),lane=lanes.find(l=>l.id===state.lane);
    const sl=searchLane(state.lane),find=sl&&data.searches?data.searches.views.find(v=>v.lane===sl&&v.days===state.days):null;
    return {now,was,lane,counts:now?.counts,steps:now?.steps,items:(now?.items||[]).map(r=>({...data.products[r.code-1],...r})),find,sl,
      // One day has no shape. Show the week around it and say so.
      days:span(state.days===1?7:state.days)};
  }
  const few=()=>empty(t("Fewer than 10 page loads in this period, so the numbers stay hidden.","当前时段少于 10 次页面加载，暂不显示。")+(state.days<30?t(" Try 30 days."," 可改看 30 天。"):""));
  const detailed=()=>state.lane==="live"?h("p",{class:"note",text:t("From the US, Mexico, Chile and Peru only. Other countries have basic counts.","仅含美国、墨西哥、智利和秘鲁，其他国家只有基础统计。")}):null;
  // A seven-day total that holds three days must say so.
  const began=v=>v.lane?.first&&v.lane.first>data.today-state.days+1?t("Only since "+dayText(v.lane.first)+", when counting began.","自 "+dayText(v.lane.first)+" 开始统计，不足整段时间。"):"";
  const places={en:null,zh:null};
  const countryName=code=>{
    if(code==="XX")return t("Unknown","未知");
    try{return (places[state.lang]||=new Intl.DisplayNames([t("en","zh-Hans")],{type:"region"})).of(code)||code}catch{return code}
  };
  const period=()=>state.days===1?t("today so far","今天至今"):t("the last "+state.days+" days","近 "+state.days+" 天");

  // ---- summary
  const trends={
    loads:[["Page loads","页面加载"],v=>v.opted??null,num],
    opens:[["Opened a product","打开商品"],v=>ratio(v.inspected,v.opted),pct],
    adds:[["Added to bag","加入购物袋"],v=>ratio(v.addedItem,v.opted),pct],
    checkout:[["Clicked checkout","点击结账"],v=>ratio(v.checkoutStart,v.opted),pct]
  };
  function tiles(v){
    const funnel=daily("opening_funnel",state.lane),past=v.was?.steps,c=v.steps;
    const tile=(label,value,sub,change,line)=>h("div",{class:"tile"},h("span",{class:"tile-name",text:label}),h("strong",{text:value}),change,h("span",{class:"tile-sub",text:sub}),line);
    const delta=(a,b,points)=>{
      if(a==null||b==null||!b)return null;
      const d=points?(a-b)*100:(a-b)/b*100,flat=Math.abs(d)<(points?.1:1),text=flat?t("No change","持平"):(d>0?"▲ ":"▼ ")+Math.abs(d).toFixed(points?1:0)+(points?t(" pts"," 个百分点"):"%");
      return h("span",{class:"delta "+(flat?"":d>0?"up":"down")},text,h("small",{text:" "+(state.days===1?t("vs yesterday","对比昨天"):t("vs the 7 days before","对比前 7 天"))}));
    };
    const line=key=>spark(span(30).map(d=>{const r=funnel.get(d);return r?trends[key][1](r):null}));
    const rate=(key,step)=>tile(tr(trends[key][0]),c?pct(ratio(c[step],c.opted)):"—",c?num(c[step])+t(" page loads"," 次页面加载"):t("Under 10, hidden","少于 10 次，不显示"),
      c&&past?delta(ratio(c[step],c.opted),ratio(past[step],past.opted),true):null,line(key));
    return h("div",{class:"tiles"},
      tile(name("sessions"),c?num(c.opted):"—",c?began(v)||t("Reloads count again. Not unique people.","刷新会另计，不代表独立访客。"):t("Under 10, hidden","少于 10 次，不显示"),c&&past&&state.days===7?delta(c.opted,past.opted):null,line("loads")),
      rate("opens","inspected"),rate("adds","addedItem"),rate("checkout","checkoutStart"),
      tile(t("Searches","搜索"),v.find?num(v.find.submissions):"—",v.find?(v.find.submissions?pct(v.find.misses/v.find.submissions)+t(" found nothing"," 无结果"):t("None yet","暂无")):v.sl?t("Couldn’t be read","暂时无法读取"):t("Not recorded here","此来源不记录"),null,
        v.sl&&data.searches?spark(span(30).map(d=>data.searches.daily.find(r=>r[0]===d&&r[1]===v.sl)?.[2]??null)):null));
  }
  // Plain sentences, each with its numbers and only when there is enough behind it.
  function findings(v){
    const out=[],c=v.steps,enough=30,add=(tag,text,to)=>out.push(h("li",null,h("a",{href:"#"+to},h("small",{text:tag}),h("span",{text}))));
    if(c){
      const steps=[["cardSeen","afterCardDetail",["saw a product card opened a product","看到商品卡后打开了商品"]],["inspected","afterDetailAdd",["opened a product added one to the bag","打开商品后加入购物袋"]],
        ["addedItem","afterAddCheckout",["added to the bag clicked checkout","加购后点击了结账"]]].map(([a,b,text])=>({n:c[a],k:c[b],r:ratio(c[b],c[a]),text})).filter(x=>x.n>=enough&&x.r!=null);
      const low=steps.sort((a,b)=>a.r-b.r)[0];
      if(low)add(t("Biggest drop","流失最多"),t(`${pct(low.r)} of page loads that ${low.text[0]} (${num(low.k)} of ${num(low.n)}).`,`${pct(low.r)} 的页面${low.text[1]}（${num(low.k)} / ${num(low.n)}）。`),"funnel");
      if(c.configuredStart>=10&&c.configuredStop)add(t("Checkout","结账"),t(`${num(c.configuredStop)} of ${num(c.configuredStart)} checkout link requests were blocked at least once.`,`${num(c.configuredStart)} 次结账链接请求中，${num(c.configuredStop)} 次至少受阻一次。`),"bag");
    }
    const miss=v.find?.rows.find(r=>!r.results);
    if(miss)add(t("Top missed search","最多的无结果搜索"),t(`“${miss.query}” found nothing, ${num(miss.searches)} ${miss.searches===1?"time":"times"}. ${hintText(miss.hint)}.`,`「${miss.query}」无结果 ${num(miss.searches)} 次。${hintText(miss.hint)}。`),"searches");
    const best=[...v.items].sort((a,b)=>b.addSku-a.addSku)[0];
    if(best?.addSku>=3)add(t("Most added","加购最多"),t(`${best.name} was added on ${num(best.addSku)} page loads.`,`${best.name}，${num(best.addSku)} 次页面加购。`),"products");
    const idle=v.items.filter(r=>r.impression>=50&&!r.addSku).sort((a,b)=>b.impression-a.impression)[0];
    if(idle)add(t("Seen, not added","有曝光无加购"),t(`${idle.name} had ${num(idle.impression)} views and no adds.`,`${idle.name} 曝光 ${num(idle.impression)} 次，没有加购。`),"products");
    if(v.counts?.viewed>=enough){const r=ratio(v.counts.assembled,v.counts.viewed);if(r!=null)add(t("Opening","开场"),t(`${pct(r)} of page loads that saw the opening watched the figure complete.`,`看到开场的页面中，${pct(r)} 看到了拼装完成。`),"opening")}
    return h("div",{class:"findings"},h("h2",{text:t("What stands out","值得注意")}),out.length?h("ul",null,out.slice(0,5)):empty(t("Not enough data in this period to point anything out yet.","当前时段数据还不够，暂无结论。")));
  }
  const hintText=x=>{
    const list=(x?.names||[]).join(t(", ","、"));
    return x?.kind==="listed"?t("The shop finds it now: ","商店现已能搜到：")+list:x?.kind==="similar"?t("Possible misspelling of ","可能是拼写差异，已有：")+list:
      x?.kind==="manual"?t("Not Latin letters, check by hand","非拉丁文字，需人工核对"):t("No similar name in the shop","没有相近名称，可能未上架");
  };
  const hintKinds=[["none",["Not in the shop","可能未上架"],"var(--c1)"],["similar",["Likely misspelling","可能是拼写差异"],"var(--c2)"],["listed",["Findable now","现已能搜到"],"var(--c3)"],["manual",["Check by hand","需人工核对"],"var(--c4)"]];

  // ---- panels: {id, menu, title, lead, draw(view)}
  const PANELS=[
    {id:"trend",menu:["Trend","趋势"],title:["Is it going up or down?","走势如何？"],lead:["Pick a number to follow day by day.","选择一项，按天查看。"],draw(v){
      const [label,get,format]=trends[state.trend]||trends.loads,rows=daily("opening_funnel",state.lane);
      const points=v.days.map(day=>{const r=rows.get(day);return {day,values:[r&&r.opted!=null?get(r):null],hidden:!!r&&r.opted==null}});
      return [choose(t("Show","显示"),"trend",Object.entries(trends).map(([k,x])=>[k,tr(x[0])+(x[2]===pct?t(" (% of page loads)","（占页面加载）"):"")])),
        state.days===1?h("p",{class:"note",text:t("Showing the last 7 days so today has something to compare with.","为便于比较，显示近 7 天。")}):null,
        points.some(p=>p.values[0]!=null)?overTime(points,{series:[{label:tr(label),color:blue}],format}):few(),
        ["live","basic"].includes(state.lane)&&v.days[0]<=20819?h("p",{class:"note",text:t("All countries count from Jan 1, 2027. Earlier days only include the US, Mexico, Chile, Peru and Spain, so a rise then isn’t all growth.","自 2027 年 1 月 1 日起统计所有国家，此前仅含美国、墨西哥、智利、秘鲁和西班牙，因此当时的上升不全是增长。")}):null,
        asTable([{key:"day",label:name("day")},{key:"v",label:tr(label),num:true,format}],points.map(p=>({day:iso(p.day),v:p.values[0]})))];
    }},
    {id:"funnel",menu:["Path to checkout","购买路径"],title:["Where do shoppers stop?","顾客停在哪一步？"],lead:["Each bar is the share of page loads that reached the step at least once.","每条表示至少到达该步骤一次的页面占比。"],draw(v){
      const c=v.steps;if(!c)return few();
      const rows=["opted","cardSeen","inspected","addedItem","checkoutStart"].map(k=>({label:name(k),value:ratio(c[k],c.opted)??0,tip:[[num(c[k]),t("page loads","次页面加载")],[pct(ratio(c[k],c.opted)),t("of all page loads","占全部页面加载")]],n:c[k]}));
      const next=[["cardSeen","afterCardDetail",["After seeing a card, opened a product","看到商品卡后，打开商品"]],["inspected","afterDetailAdd",["After opening a product, added to bag","打开商品后，加入购物袋"]],["addedItem","afterAddCheckout",["After adding, clicked checkout","加购后，点击结账"]]];
      return [bars(rows,{format:pct,max:1,wide:true}),h("h3",{text:t("Of those who reached a step, how many did the next?","到达每一步后，有多少继续？")}),
        h("div",{class:"trio"},next.map(([a,b,label])=>h("div",null,h("strong",{text:pct(ratio(c[b],c[a]))}),h("span",{text:tr(label)}),h("small",{text:num(c[b])+" / "+num(c[a])})))),
        h("p",{class:"note",text:t("A checkout click isn’t a sale. Shopify has the paid orders.","点击结账不等于成交。收款以 Shopify 为准。")}),
        asTable([{key:"label",label:t("Step","步骤")},{key:"n",label:t("Page loads","页面"),num:true},{key:"value",label:t("Share","占比"),num:true,format:pct}],rows)];
    }},
    {id:"countries",menu:["Countries","国家"],title:["Where are shoppers?","顾客来自哪里？"],lead:["Shop page loads by country.","按国家统计的商店页面加载。"],draw(v){
      const list=(v.now?.countries||[]).map(r=>({...r,label:countryName(r.country),open:ratio(r.openers,r.visits),add:ratio(r.adders,r.visits),pay:ratio(r.payers,r.visits)}));
      const since=h("p",{class:"note",text:t("Counted by country since Jan 1, 2027. Before that, only the US, Mexico, Chile, Peru and Spain were counted, without a country split.","自 2027 年 1 月 1 日起按国家统计。此前仅统计美国、墨西哥、智利、秘鲁和西班牙，且未区分国家。")});
      if(!list.length)return [empty(t("No page loads by country in this period yet.","当前时段暂无分国家数据。")),since];
      const total=list.reduce((n,r)=>n+r.visits,0),share=r=>r.visits/total;
      return [bars(list.slice(0,15).map(r=>({label:r.label,value:r.visits,tip:[[num(r.visits),t("page loads","次页面加载")],[pct(share(r)),t("of all countries","占全部国家")],...(r.openers==null?[]:[[pct(r.open),name("openers")],[pct(r.add),name("adders")],[pct(r.pay),name("payers")]])]})),{wide:true}),
        h("h3",{text:t("All countries","全部国家")}),
        table([{key:"label",label:name("country")},{key:"visits",label:name("visits"),num:true},{key:"share",label:t("Share","占比"),num:true,format:pct},{key:"open",label:name("openers"),num:true,format:pct},{key:"add",label:name("adders"),num:true,format:pct},{key:"pay",label:name("payers"),num:true,format:pct}],
          list.map(r=>({...r,share:share(r)})),{find:t("Filter countries","筛选国家"),sort:"visits",limit:10}),
        h("p",{class:"note",text:t("The last three columns are shares of that country’s page loads, shown from ten page loads up.","后三列为占该国页面加载的比例，满 10 次才显示。")}),since];
    }},
    {id:"searches",menu:["Searches","搜索"],title:["What do people want that they can’t find?","顾客在找什么？"],lead:["Every search someone submitted, exactly as typed. Searches from every country are included.","顾客提交的每次搜索，保留原文。包含所有国家。"],draw(v){
      if(!v.sl)return empty(t("Searches aren’t recorded for this traffic.","此来源不记录搜索。"));
      if(!data.searches)return empty(t("Searches couldn’t be read just now. Reload to try again.","搜索统计暂时无法读取，请刷新重试。"));
      const f=v.find;if(!f.submissions)return empty(t("No searches in "+period()+".",period()+"暂无搜索。"));
      const byDay=new Map(data.searches.daily.filter(r=>r[1]===v.sl).map(r=>[r[0],r]));
      const points=v.days.map(day=>{const r=byDay.get(day);return {day,values:r?[r[2]-r[3],r[3]]:[0,0]}});
      const series=[{label:t("Found something","有结果"),color:blue},{label:t("Found nothing","无结果"),color:orange}];
      const top=zero=>f.rows.filter(r=>!r.results===zero).slice(0,8).map(r=>({label:r.query,value:r.searches,color:zero?orange:blue,tip:[[num(r.searches),t("searches","次搜索")],zero?[hintText(r.hint),""]:[num(r.results),name("results")]]}));
      const kinds=hintKinds.map(([kind,label,color])=>({label:tr(label),color,value:f.rows.filter(r=>!r.results&&r.hint?.kind===kind).reduce((n,r)=>n+r.searches,0)}));
      const missed=top(true),found=top(false),list=f.rows.map(r=>({query:r.query,results:r.results,searches:r.searches,hint:r.results?"":hintText(r.hint)}));
      return [legend(series.map(x=>[x.label,x.color])),overTime(points,{series,kind:"stack"}),
        h("div",{class:"pair"},h("div",null,h("h3",{text:t("Found nothing","无结果")}),missed.length?bars(missed):empty(t("Every search found something.","所有搜索都有结果。"))),
          h("div",null,h("h3",{text:t("Found something","有结果")}),found.length?bars(found):empty(t("None yet.","暂无。")))),
        f.misses?[h("h3",{text:t("Why searches found nothing","无结果的可能原因")}),split(kinds),h("p",{class:"note",text:t("An automatic guess from the names in the shop. Check before you source anything.","由程序对照商店名称得出，仅供参考，采购前请人工确认。")})]:null,
        h("h3",{text:t("All searches","全部搜索")}),
        table([{key:"query",label:name("query")},{key:"hint",label:t("Likely reason","初步判断")},{key:"results",label:name("results"),num:true},{key:"searches",label:name("searches"),num:true}],list,{find:t("Filter searches","筛选搜索")}),
        f.more?h("p",{class:"note",text:t("Lists the top "+data.searches.shown+" rows. Totals include every search.","仅列出前 "+data.searches.shown+" 行，合计包含全部搜索。")}):null,
        f.capped?h("p",{class:"warn",text:t("⚠ A day reached the limit of "+num(data.searches.limit)+" different searches, so some new ones are missing.","⚠ 有日期达到每日 "+data.searches.limit+" 种写法的上限，部分新写法未计入。")}):null,
        h("p",{class:"note",text:t("Text that looks like an email or phone number is never saved. Other personal details could still appear, so don’t share this list.","疑似邮箱或电话的内容不保存。原文仍可能含有其他个人信息，请勿外传。")})];
    }},
    {id:"products",menu:["Products","商品"],title:["Which products earn attention, and which get added?","哪些商品受关注，哪些被加购？"],lead:["Each product counts at most once per page load for each action.","每款每项每个页面最多计一次。"],draw(v){
      if(v.lane?.basic)return empty(t("Product details are only recorded in the US, Mexico, Chile and Peru.","单款数据仅在美国、墨西哥、智利和秘鲁记录。"));
      if(!v.steps)return few();
      const measures=["impression","opened","addSku","atCheckout","saved","removeLine"];if(!measures.includes(state.measure))state.measure="impression";
      const all=v.items.filter(r=>state.group==="all"||r.group===state.group),key=state.measure,ranked=[...all].sort((a,b)=>b[key]-a[key]).filter(r=>r[key]>0);
      const controls=h("div",{class:"controls"},choose(t("Rank by","排序"),"measure",measures.map(k=>[k,name(k)])),choose(t("Type","类型"),"group",[["all",t("All","全部")],...Object.entries(data.groups).map(([k,x])=>[k,tr(x)])]));
      const launch=h("p",{class:"note",text:t("Most Legends were first counted one by one on Jan 1, 2027. Earlier days only include five of them.","多数 Legends 自 2027 年 1 月 1 日起才逐款统计，此前仅含其中五款。")});
      if(!all.length)return [controls,empty(t("No product reached 10 page loads in this period. Smaller counts stay hidden.","当前时段没有商品达到 10 次触达，较小的数字不显示。")),launch];
      const from=source("opening_products"),col=2+from.keys.length+from.columns.indexOf(key),cells=new Map();
      for(const r of from.rows)if(r[1]===(state.lane==="live"?"pages":state.lane))cells.set(r[2]+":"+r[0],r[col]);
      const points=all.filter(r=>r.impression>=20&&r.lookThenAdd<=r.impression).map(r=>({label:r.name,x:r.impression,y:r.lookThenAdd/r.impression,adds:r.addSku}));
      const cols=[{key:"name",label:name("product")},{key:"type",label:t("Type","类型")},...["impression","opened","chosen","saved","addSku","removeLine","atCheckout"].map(k=>({key:k,label:name(k),num:true})),
        {key:"rate",label:t("Added after view","曝光后加购率"),num:true,format:pct},{key:"held",label:name("held"),num:true}];
      return [detailed(),controls,ranked.length?bars(ranked.slice(0,12).map(r=>({label:r.name,note:r.series,value:r[key],what:name(key),tip:["impression","opened","addSku","atCheckout"].map(k=>[num(r[k]),name(k)])}))):empty(t("None recorded for this action.","此操作暂无记录。")),
        ranked.length?[h("h3",{text:t("Day by day: ","逐日：")+name(key)}),heat(ranked.slice(0,10).map(r=>({label:r.name,values:v.days.map(d=>cells.get(r.code+":"+d)??null)})),v.days,name(key))]:null,
        h("h3",{text:t("Seen a lot but rarely added?","曝光多但加购少？")}),
        points.length>=3?[h("p",{class:"note",text:t("Bottom right: many views, few adds. Check the photo, price or name. Top left: converts well but few people see it.","右下：曝光多、加购少，可检查图片、价格或名称。左上：转化好但曝光少。")}),scatter(points,{x:name("impression"),y:t("Added after viewing","曝光后加购率")})]:
          empty(t("Needs at least three products with 20 views.","至少需要三款商品各有 20 次曝光。")),
        h("h3",{text:t("All products","全部商品")}),table(cols,all.map(r=>({...r,type:tr(data.groups[r.group]),rate:ratio(r.lookThenAdd,r.impression)})),{find:t("Filter products","筛选商品"),sort:"impression"}),
        h("p",{class:"note",text:t("A view needs at least half the card on screen for 0.8 seconds. Busy visits can lose some views, because each page sends a limited number of updates. Adds and checkouts go first.","曝光需商品卡至少一半可见并持续 0.8 秒。每页发送次数有限，浏览很多商品时部分曝光可能漏计，加购和结账优先。")}),launch];
    }},
    {id:"opening",menu:["Opening","开场动画"],title:["Does the opening animation hold people?","开场动画能留住人吗？"],lead:["How far people scrolled, among page loads that saw the opening.","在看到开场的页面中，顾客滚动到了哪里。"],draw(v){
      const c=v.counts;if(!c)return few();if(!c.viewed)return empty(t("Nobody saw the opening in this period.","当前时段没有人看到开场。"));
      const depth=[["viewed","0%"],["engaged","5%"],["quarter","25%"],["half","50%"],["thirdQuarter","75%"],["endTrack","100%"]].map(([k,label])=>({label:t("Reached ","到达 ")+label,value:ratio(c[k],c.viewed),n:c[k],tip:[[num(c[k]),t("page loads","次页面加载")],[pct(ratio(c[k],c.viewed)),t("of those who saw it","占看到开场的页面")]]}));
      const times=[["finish2",["Under 2 s","不足 2 秒"]],["finish5",["2–5 s","2–5 秒"]],["finish10",["5–10 s","5–10 秒"]],["finish30",["10–30 s","10–30 秒"]],["finishLater",["30 s +","30 秒以上"]]].map(([k,l])=>({label:tr(l),value:c[k],what:t("page loads","次页面加载")}));
      const acts=["assembled","shopJump","productVisible","detail","added","backscroll","replay"].map(k=>({label:name(k),value:ratio(c[k],c.viewed),n:c[k],tip:[[num(c[k]),t("page loads","次页面加载")]]}));
      return [bars(depth,{format:pct,max:1,wide:true}),h("div",{class:"pair"},h("div",null,h("h3",{text:t("Time to see the figure completed","看到拼装完成所用时间")}),c.assembled?bars(times):empty(t("Nobody finished it yet.","暂无完成记录。"))),
        h("div",null,h("h3",{text:t("What they did","后续行为")}),bars(acts,{format:pct,max:1}))),
        asTable([{key:"label",label:t("Measure","项目")},{key:"n",label:t("Page loads","页面"),num:true},{key:"value",label:t("Share","占比"),num:true,format:pct}],[...depth,...acts])];
    }},
    {id:"audience",menu:["Audience","受众"],title:["Who is the shop for right now?","现在是谁在逛？"],lead:["Screen size, language and currency at page load.","页面加载时的屏幕、语言和币种。"],draw(v){
      if(v.lane?.basic)return empty(t("These details are only recorded in the US, Mexico, Chile and Peru.","这些信息仅在美国、墨西哥、智利和秘鲁记录。"));
      const c=v.steps;if(!c)return few();
      const part=(title,keys)=>h("div",null,h("h3",{text:title}),split(keys.map((k,i)=>({label:name(k),value:c[k],color:`var(--c${i+1})`}))));
      const stay=["atLeast10","atLeast30","atLeast120"].map(k=>({label:name(k),value:ratio(c[k],c.opted),tip:[[num(c[k]),t("page loads","次页面加载")]]}));
      return [detailed(),part(t("Screen","屏幕"),["phone","tablet","desktop"]),part(t("Language","语言"),["english","spanish"]),part(t("Currency","币种"),["usd","mxn","otherMarket"]),
        h("h3",{text:t("How long they stayed in the shop","停留时长")}),bars(stay,{format:pct,max:1}),
        h("p",{class:"note",text:t("These are separate totals, so they can’t show, for example, whether phones buy more than computers.","各项独立汇总，无法交叉比较，例如手机与电脑的购买率。")})];
    }},
    {id:"bag",menu:["Bag and checkout","购物袋与结账"],title:["What happens in the bag?","购物袋里发生了什么？"],lead:["Bag changes, and whether the shop could hand over to Shopify.","购物袋的变化，以及能否顺利转到 Shopify。"],draw(v){
      const c=v.steps;if(!c)return few();
      const acts=["openedBag","addedItem","packAdd","moreUnits","fewerUnits","deletedLine","savedItem","unsavedItem","heldView"].map(k=>({label:name(k),value:c[k],what:t("page loads","次页面加载")}));
      const why=["stockStop","priceStop","networkStop","changedBag"].map(k=>({label:name(k),value:c[k],what:t("page loads","次页面加载"),color:orange}));
      const link=v.lane?.basic?null:c.configuredStart?[h("div",{class:"trio"},[["configuredStart",null],["configuredReady","configuredStart"],["configuredStop","configuredStart"]].map(([k,of])=>h("div",null,h("strong",{text:num(c[k])}),h("span",{text:name(k)}),of?h("small",{text:pct(ratio(c[k],c[of]))}):null))),
        c.configuredStop?[h("h3",{text:t("Why it was blocked","受阻原因")}),bars(why),h("p",{class:"note",text:num(c.recovered)+t(" worked after a retry."," 次重试后成功。")})]:null]:empty(t("No checkout link requests yet.","暂无结账链接请求。"));
      const r=data.answers,reasons=!r?empty(t("Couldn’t be read just now.","暂时无法读取。")):r.few?empty(t("Fewer than 10 answers, so they stay hidden.","少于 10 份回答，暂不展示。")):
        bars(Object.entries(r.answers).map(([k,n])=>({label:tr(data.reasons[k]),value:n/r.n,tip:[[num(n),t("answers","份回答")]]})).sort((a,b)=>b.value-a.value),{format:pct});
      return [bars(acts),link?[h("h3",{text:t("Checkout links for bags with Legends or custom sets","含 Legends 或自选组合的结账链接")}),link]:null,
        h("h3",{text:t("Why people didn’t buy: preview site survey, last 30 days","暂未购买的原因：预览站问卷，近 30 天")}),reasons];
    }},
    {id:"touch",menu:["Touch size","触点大小"],title:["How big are taps on the shop’s buttons?","顾客点按按钮时的触点有多大？"],lead:["Use this to judge whether buttons are big enough.","用于判断按钮是否足够大。"],draw(v){
      const limits=h("p",{class:"note",text:t("Phones measure this differently and many report nothing, so it can’t tell anyone’s finger size or age.","不同手机的测量方式不同，很多不提供读数，因此无法推断手指大小或年龄。")});
      const sides=(v.now?.buttons||[]).map((b,i)=>b&&h("div",null,h("h3",{text:(i?t("Height","高度"):t("Width","宽度"))+" · "+num(b.batches*4)+t(" taps"," 次触碰")}),
        split(["small","medium","large","unknown"].map((k,j)=>({label:name(k),value:b[k],color:`var(--c${j+1})`}))))).filter(Boolean);
      return sides.length?[sides,limits]:[empty(t("Nothing recorded. Collection is off, because the public privacy notice says touch size isn’t measured.","暂无记录。公开的隐私说明写明不测量触点大小，因此目前未采集。")),limits];
    }},
    {id:"data",menu:["Source data","源数据"],title:["Everything that’s stored","全部存储数据"],lead:["Every daily row behind this page, for 30 days. Filter it here or download it for a spreadsheet.","本页背后的每日数据，保留 30 天。可在此筛选或下载。"],draw(){
      const list=allSources();if(!list.some(x=>x.id===state.source))state.source=list[0].id;
      const one=list.find(x=>x.id===state.source),cols=[...one.lead.map(k=>({key:k,label:name(k),num:k==="results"||k==="searches"})),...one.columns.map(k=>({key:k,label:name(k),num:true}))];
      const have=list.map(x=>{const d=x.rows.map(r=>r.day).sort();return {name:tr(x.name[0]),what:tr(x.name[1]),rows:x.rows.length,first:d[0]||"—",last:d.at(-1)||"—"}});
      return [h("div",{class:"controls"},choose(t("Table","数据表"),"source",list.map(x=>[x.id,tr(x.name[0])])),h("button",{type:"button",class:"ghost",text:t("Download this table (CSV)","下载此表（CSV）"),onclick:()=>download(one.id+".csv",csv(cols,one.rows),"text/csv")}),
          h("button",{type:"button",class:"ghost",text:t("Download everything (JSON)","下载全部（JSON）"),onclick:()=>download("mision13-report-"+iso(data.today)+".json",JSON.stringify({generated:new Date(data.now).toISOString(),columns:data.columns,sources:list.map(({id,lead,columns,rows})=>({id,columns:[...lead,...columns],rows})),answers:data.answers},null,1),"application/json")})),
        h("p",{class:"note",text:tr(one.name[1])+" "+t("A dash means fewer than 10 page loads that day, so the numbers stay hidden.","短横线表示当天少于 10 次，数字不显示。")}),
        table(cols,one.rows,{find:t("Filter rows","筛选"),sort:"day",limit:15}),
        h("h3",{text:t("What’s in storage","存储概况")}),table([{key:"name",label:t("Table","数据表")},{key:"what",label:t("What it holds","内容")},{key:"rows",label:t("Rows","行数"),num:true},{key:"first",label:t("First day","最早")},{key:"last",label:t("Last day","最新")}],have),
        h("h3",{text:t("Not stored today","目前不存储")}),h("ul",{class:"plain"},[["Time of day, and which site or app people came from","时段、来自哪个网站或应用"],["Revenue, paid orders and refunds. Those are in Shopify","收入、订单与退款，以 Shopify 为准"],["Anything that identifies a visitor, or links one visit to another","任何可识别访客或串联多次访问的信息"],["Anything older than 30 days","超过 30 天的数据"]].map(x=>h("li",{text:tr(x)}))),
        h("details",{class:"as-table"},h("summary",{text:t("How the counting works","统计口径")}),h("ul",{class:"plain"},[
          ["Days follow UTC. Today is still counting.","按 UTC 日期统计，今天仍在累计。"],["A page load counts each action once, for up to 30 minutes. A reload counts again.","每个页面每项最多一次，最长 30 分钟，刷新另计。"],
          ["Every country has page loads and shopping steps. Products, language, currency and screen size are only counted in the US, Mexico, Chile and Peru.","所有国家均统计页面加载和购物步骤。商品、语言、币种和屏幕仅在美国、墨西哥、智利和秘鲁统计。"],["Visitors who send a do-not-track signal or turn counting off are left out, and so are test links and bots.","拒绝跟踪、关闭统计、测试链接和爬虫均不计入。"],
          ["A lost connection can only make a number too low.","网络中断只会导致少计。"]].map(x=>h("li",{text:tr(x)}))),h("p",null,h("a",{href:"opening-check",text:t("Run the counter self-check","运行计数自检")})))];
    }}
  ];
  let sourceList=null,sourceLang="";
  function allSources(){
    if(sourceList&&sourceLang===state.lang)return sourceList;
    sourceLang=state.lang;
    const lane=id=>data.laneNames[id]?tr(data.laneNames[id]):id;
    sourceList=data.sources.map(x=>({id:x.id,name:data.sourceNames[x.id],lead:["day","lane",...x.keys],columns:x.columns,rows:x.rows.map(r=>{
      const o={day:iso(r[0]),lane:lane(r[1])};
      x.keys.forEach((k,i)=>o[k]=k==="product"?data.products[r[2+i]-1]?.name||"#"+r[2+i]:k==="country"?countryName(r[2+i]):k==="axis"?(r[2+i]?t("Height","高"):t("Width","宽")):r[2+i]);
      x.columns.forEach((k,i)=>o[k]=r[2+x.keys.length+i]);return o})}));
    if(data.searches)sourceList.push({id:"opening_searches",name:data.sourceNames.opening_searches,lead:["day","lane","query","results","searches"],columns:[],
      rows:data.searches.rows.map(r=>({day:iso(r[0]),lane:r[1]==="shop"?t("Live shop","正式站"):t("Live shop tests","正式站测试"),query:r[2],results:r[3],searches:r[4]}))});
    return sourceList;
  }
  // Search text comes from visitors. A leading sign would run as a formula.
  const csv=(cols,rows)=>"\ufeff"+[cols.map(c=>c.label),...rows.map(r=>cols.map(c=>r[c.key]??""))].map(line=>line.map(v=>{
    const text=typeof v==="string"&&/^[\s]*[=+\-@]/.test(v)?"'"+v:String(v);return '"'+text.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  function download(file,text,type){
    const url=URL.createObjectURL(new Blob([text],{type})),a=h("a",{href:url,download:file});
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  // ---- page
  function controls(){
    const button=(on,label,act)=>h("button",{type:"button","aria-pressed":String(on),text:label,onclick:act});
    $("controls").replaceChildren(
      h("div",{class:"seg",role:"group","aria-label":t("Period","时段")},[[1,t("Today","今天")],[7,t("7 days","7 天")],[30,t("30 days","30 天")]].map(([d,label])=>button(state.days===d,label,()=>{state.days=d;save();draw()}))),
      choose(t("Traffic","来源"),"lane",lanes.map(l=>[l.id,tr(data.laneNames[l.id]||[l.id,l.id])])),
      h("div",{class:"seg lang",role:"group","aria-label":"Language / 语言"},button(state.lang==="en","English",()=>{state.lang="en";save();draw()}),button(state.lang==="zh","中文",()=>{state.lang="zh";save();draw()})));
    $("menu").replaceChildren(...PANELS.map(p=>h("a",{href:"#"+p.id,text:tr(p.menu)})));
  }
  function draw(){
    hideTip();
    const focus=document.activeElement,label=focus?.getAttribute?.("aria-label")||focus?.textContent,y=scrollY,v=view();
    document.documentElement.lang=state.lang==="zh"?"zh-Hans":"en";
    $("title").textContent=t("Shop report","商店数据报告");
    $("updated").textContent=t("Updated ","更新于 ")+new Date(data.now).toLocaleString(t("en-US","zh-CN"),{dateStyle:"medium",timeStyle:"short"})+t(" your time. Reload for new data. Days are in UTC.","（本地时间）。刷新可更新，日期按 UTC。");
    controls();
    const note=v.lane&&!v.lane.public?h("p",{class:"warn",text:t("⚠ Test or older traffic, not today’s shoppers.","⚠ 测试或旧版数据，不代表当前顾客。")}):null;
    const cap=v.now?.capped?h("p",{class:"warn",text:t("⚠ A day reached its counting limit, so these numbers are too low.","⚠ 有日期达到计数上限，数据不完整。")}):null;
    const panel=p=>{
      let body;try{body=p.draw(v)}catch(e){console.error(p.id,e);body=empty(t("This section couldn’t be drawn.","此部分无法显示。"))}
      return h("section",{class:"panel",id:p.id},h("h2",{text:tr(p.title)}),h("p",{class:"lead",text:tr(p.lead)}),body);
    };
    $("report").replaceChildren(...[note,cap,tiles(v),findings(v),...PANELS.map(panel)].filter(Boolean));
    // The newest days matter most when a wide chart has to scroll.
    for(const x of document.querySelectorAll(".heat"))x.parentElement.scrollLeft=x.parentElement.scrollWidth;
    scrollTo(0,y);
    if(focus&&focus!==document.body&&!focus.isConnected)[...document.querySelectorAll("button,select,input")].find(n=>(n.getAttribute("aria-label")||n.textContent)===label)?.focus({preventScroll:true});
  }
  draw();
  let width=innerWidth,wait;
  addEventListener("resize",()=>{if(innerWidth===width)return;width=innerWidth;clearTimeout(wait);wait=setTimeout(draw,150)});
  if(location.hash)try{document.querySelector(location.hash)?.scrollIntoView()}catch{}
}
