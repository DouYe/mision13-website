// Public Legends shelf and Shopify cart. The surrounding shop retains its
// account, promotion, fulfillment, shipping, and standard checkout paths.
// All insertions are static renderer source, independent of request data.
const style=`#shelf-anime .ls-design .picture img,#panel .ls-art>img{display:block;object-fit:contain!important;object-position:center;transform:none!important;width:100%;height:100%;max-width:100%}
#shelf-anime .ls-design .picture{aspect-ratio:1!important;height:auto!important;border-radius:4px}
#panel .ls-cover .ls-art{height:auto;max-height:none;width:min(100%,50dvh,540px);margin:auto;display:block;aspect-ratio:1}
#panel .ls-cover{display:block;overflow:visible;max-height:none}
#panel .ls-credits{font:550 12px/1.45 Inter,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:5px 12px;flex-wrap:wrap;padding:10px 14px;color:var(--muted);background:var(--surface)}
#panel .ls-opts{display:flex;gap:6px;flex-wrap:wrap;padding:10px 13px 0}
#panel .ls-opts button{font:620 12px/1.3 Inter,sans-serif;color:var(--text);background:var(--surface);padding:8px 11px;border:1px solid var(--border-hi);border-radius:11px;min-height:44px}
#panel .ls-opts [aria-pressed=true]{border-color:#ef4e60;background:rgba(228,40,66,.12)}
#panel .ls-outtake{padding:10px 12px;color:var(--text);font:560 13px/1.45 Inter,sans-serif}
.ls-outtake summary{cursor:pointer;min-height:44px;display:flex;align-items:center;text-decoration:underline}
.ls-outtake img{width:100%;height:auto;display:block}
#panel .ls-missing{padding:18px 15px;font:620 16px/1.4 Inter,sans-serif;color:var(--text)}
#panel .ls-cover .ls-opts+ .ls-credits{padding-top:8px}

   .photo-pay{margin-top:10px}.photo-pay .photo-status{color:var(--text);margin:10px 0;font:550 13px/1.45 Inter,sans-serif;overflow-wrap:anywhere}
   .photo-status:empty{display:none}.photo-pay .shop-checkout{opacity:1;min-height:50px;background:#ce1630;color:white}
   .photo-pay .shop-checkout:disabled{background:#383c48;color:#d9dce3;cursor:not-allowed}
   .photo-pay .shop-checkout:focus-visible{outline:3px solid #ffb849;outline-offset:3px}
  
@media(min-width:760px){#panel .ls-cover .ls-art{width:min(100%,56dvh)}}

body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid:not([hidden]){
  --lp-card:clamp(192px,min(62vw,28svh),256px);
  --lp-shot:clamp(128px,min(52vw,22svh),216px);
  display:grid!important;grid-template-columns:none!important;grid-template-rows:repeat(2,max-content)!important;
  grid-auto-columns:var(--lp-card)!important;grid-auto-flow:column!important;align-items:start!important;
  overflow-x:auto!important;overflow-y:hidden!important;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;
  gap:11px 12px!important;padding:0 0 5px!important;margin:0!important;scroll-padding-inline:0;
  touch-action:auto;scrollbar-width:thin;container-type:normal
}
body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid:has(>:only-child){grid-template-rows:max-content!important}
#grid.shelves #shelf-anime.shelf-grid>article{
  display:flex!important;flex-direction:column;align-items:stretch;justify-content:flex-start;
  width:100%!important;min-width:0!important;min-height:0!important;height:auto!important;margin:0!important;
  padding:0!important;scroll-snap-align:none start!important;border-radius:15px;overflow:hidden;
  background:var(--surface);border:1px solid var(--border);box-shadow:none;
}
#grid.shelves #shelf-anime.shelf-grid>article .card{
  padding:0!important;margin:0!important;display:block!important;gap:0!important;background:transparent;
  min-height:0!important;flex:none!important;height:auto!important;width:100%;border:0;box-shadow:none;
}
#grid.shelves #shelf-anime.shelf-grid>article .card .picture{
  display:block;width:100%!important;max-width:none!important;min-height:0!important;
  height:var(--lp-shot)!important;max-height:none!important;aspect-ratio:auto!important;
  margin:0!important;padding:0!important;border-radius:0!important;overflow:hidden!important;background:#08090c
}
#grid.shelves #shelf-anime .picture img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center!important;transform:none!important;max-height:none!important}
#grid.shelves #shelf-anime .picture .ls-art{display:block;width:100%;height:100%;aspect-ratio:auto}
#grid.shelves #shelf-anime.shelf-grid .card .desc{
  display:grid!important;align-items:center!important;grid-template-columns:minmax(0,1fr) auto;
  padding:3px 9px!important;gap:5px!important;height:43px!important;min-height:0!important;text-align:left
}
#grid.shelves #shelf-anime.shelf-grid .card .desc strong{
  font:710 clamp(13px,3.7vw,15px)/1.06 Inter,system-ui,sans-serif!important;letter-spacing:-.028em;
  white-space:normal!important;text-wrap:balance;overflow-wrap:anywhere;margin:0!important;color:var(--text)!important
}
#grid.shelves #shelf-anime.shelf-grid .card .desc .lp-unit{
  font:740 clamp(12px,3.3vw,14px)/1 Inter,system-ui,sans-serif!important;
  letter-spacing:-.03em;white-space:nowrap!important;color:var(--green)!important;font-variant-numeric:tabular-nums;
  display:grid!important;justify-items:end;gap:3px;text-align:right;line-height:1.03!important
}
#grid.shelves #shelf-anime.shelf-grid .card .desc .lp-unit s{
  font:540 clamp(11px,2.9vw,12px)/1.04 Inter,system-ui,sans-serif;color:var(--muted);
  text-decoration:line-through;text-decoration-thickness:1.2px;letter-spacing:-.015em
}
#grid.shelves #shelf-anime.shelf-grid .tile{display:block!important;padding:0 8px 8px!important;min-height:0!important;height:auto!important;margin:0!important}
#grid.shelves #shelf-anime.shelf-grid .card .desc:has(.member-hint){height:auto!important;min-height:58px!important;row-gap:2px!important}
#grid.shelves #shelf-anime.shelf-grid .card .desc .member-hint{display:block!important;grid-column:1/-1;font:600 11.5px/1.2 Inter,sans-serif!important;color:var(--muted)!important;text-align:right}
#grid.shelves #shelf-anime.shelf-grid .tile button.cta,#panel .actions button.ls-review{
  width:100%!important;border:0!important;border-radius:10px!important;background:var(--red,#d51b32)!important;color:white!important;cursor:pointer;
}
#grid.shelves #shelf-anime.shelf-grid .tile button.cta{
  font:725 13px/1.15 Inter,system-ui,sans-serif!important;display:flex;align-items:center;justify-content:center!important;gap:6px;
  min-height:42px!important;height:42px!important;margin:0!important;padding:5px 8px!important;letter-spacing:-.01em;
}
#grid.shelves #shelf-anime.shelf-grid button.cta:hover,#panel .actions button.ls-review:hover{filter:brightness(1.12)}
#grid.shelves #shelf-anime.shelf-grid .tile button.cta[disabled]{background:var(--surface-2)!important;opacity:.72;cursor:default}
#grid.shelves #shelf-anime.shelf-grid .wish{width:34px!important;min-width:34px!important;min-height:34px!important;height:34px!important;top:6px;right:6px;padding:6px;background:#121520dd}
#grid.shelves #shelf-anime.shelf-grid .wish svg{width:17px;height:17px}
#grid.shelves #shelf-anime button:focus-visible{outline:2px solid #ffd72e!important;outline-offset:-3px}
#grid.shelves [data-shelf=anime] .shelf-heading{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;justify-content:flex-start!important;margin-bottom:6px}
#grid.shelves [data-shelf=anime] .shelf-heading .ls-deal{display:flex!important;color:var(--text);background:rgba(231,37,57,.12);border-radius:9px;flex-shrink:0;align-items:center}
#grid.shelves [data-shelf=anime] .ls-find{margin-left:0;flex:1 1 auto;min-width:0}
#grid.shelves [data-shelf=anime] .shelf-controls{margin-left:auto}
#grid.shelves [data-shelf=anime] .ls-summary:not(:empty){position:static!important;font-size:11px;white-space:nowrap;flex-shrink:0;text-align:right}
#grid.shelves [data-shelf=anime] .ls-has-query h2{display:block!important}
#grid.shelves [data-shelf=anime] .ls-find input{font-size:16px}
header .tools #help-button{width:44px;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0!important}
#panel .ls-cover{margin-bottom:0}
#panel .ls-product .ls-note{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#panel .ls-product .ls-note .ls-price strong{font-size:25px}
#panel .ls-product .ls-note .ls-price s{font-size:13px;color:var(--muted)}
#panel .ls-product .ls-note .ls-price b{font:700 12px/1.2 Inter,sans-serif;color:var(--green);background:var(--green-bg);border-radius:6px;padding:4px 6px}
#panel .ls-math .lp-benefit{color:var(--green);font-weight:700;min-height:27px}
#panel .ls-math .lp-list{border-top:1px solid var(--border);padding-top:7px;color:var(--muted);min-height:30px}
#panel .ls-math .lp-part{min-height:24px;color:var(--muted);font-size:12.5px}
#panel .ls-math .lp-figure s{font-size:12px;color:var(--muted);font-weight:500;display:block;text-align:right}
#panel .ls-math .lp-figure em,.lp-bag-item .lp-tag{color:var(--green);font-size:11px;font-style:normal;white-space:nowrap}
#panel .ls-compare p:empty,#panel .ls-switch[hidden],#panel .ls-compare[hidden],#panel .ls-restore[hidden],#panel .ls-related [hidden]{display:none!important}
#panel .actions button.ls-review:not([hidden]){display:flex!important;min-height:52px}
#panel .actions button.ls-review small{color:#fcebef!important}
#panel .actions button.ls-review:disabled{opacity:.54}
#panel .lp-none .ls-rail,#panel .lp-none .ls-offer,#panel .lp-none>.ls-heading{display:none!important}
#panel .lp-none .ls-compare{margin-top:0}
.lp-bag{padding:14px 0;border-bottom:1px solid var(--border-hi);font-variant-numeric:tabular-nums}
.lp-bag-item{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:10px;align-items:center;padding:5px 0}
.lp-bag-item img{display:block;width:48px;height:54px;border-radius:8px;background:#08090c;object-fit:contain}
.lp-bag-item b,.lp-bag-foot b{font:710 14px/1.25 Inter,system-ui,sans-serif;color:var(--text)}
.lp-bag-item>strong{text-align:right;font:700 14px/1.3 Inter,system-ui,sans-serif;white-space:nowrap}
.lp-bag-item small,.lp-bag-item s,.lp-bag-item button{display:block;font:580 12px/1.25 Inter,system-ui,sans-serif;color:var(--muted);text-transform:none;letter-spacing:0}
.lp-bag-item button{padding:6px 0 5px;background:none;border:none;text-decoration:underline;text-underline-offset:3px;min-height:32px}
.lp-bag-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:42px}
.lp-bag-foot span{font:630 12px/1.2 Inter,sans-serif;color:var(--green)}
.lp-summary{border-top:1px solid var(--border-hi);margin-top:9px;padding-top:7px}
.lp-summary>div:is(.lp-part,.lp-list,.lp-benefit,.ls-total){
  display:flex;align-items:baseline;justify-content:space-between;gap:8px;
  font-size:13px;line-height:1.4;min-height:25px;padding-block:3px;
  font-variant-numeric:tabular-nums;color:var(--muted);
}
.lp-summary>div>strong{white-space:nowrap;font-weight:690}
.lp-summary>div.lp-list{color:var(--text)}
.lp-summary>div.lp-benefit{color:var(--green);font-weight:740;border-bottom:1px solid var(--border-hi);padding-bottom:10px;margin-bottom:7px}
.lp-summary>div.ls-total{font-weight:700;color:var(--text);font-size:15px}
.lp-bag-item .lp-tag{display:block;margin-top:2px}
.lp-bag-item button{min-height:36px}
.lp-bag-item button:hover{text-decoration-thickness:2px}
.lp-bag-item>strong s{font-size:11px}
.lp-bag-item>div{min-width:0}
.lp-bag-item .lp-opt{display:block;padding:3px 0 0}
.lp-bag:last-of-type{border-bottom:none;padding-bottom:4px}
#sticky-cart .lp-bag-item{grid-template-columns:35px minmax(0,1fr) auto;gap:6px}
#sticky-cart .lp-bag-item img{width:35px;height:46px}
#sticky-cart .lp-summary>div:is(.lp-part,.lp-list,.lp-benefit,.ls-total){font-size:12px;min-height:19px;padding:2px 0}
#sticky-cart .lp-bag-item b,#sticky-cart .lp-bag-item>strong{font-size:12px}
#sticky-cart .lp-safety{padding:7px;margin:4px auto;font-size:11px}
#panel .lp-figure .lp-variant{display:block;color:var(--muted);font-size:11px;line-height:1.25}
#panel .lp-figure{line-height:1.3}
#panel .lp-figure>span{min-width:0;overflow-wrap:anywhere}
#panel .lp-figure span>.lp-tag{white-space:nowrap}
#panel .ls-art img,.ls-thumb img{border:0}
#panel .ls-product .ls-intro{max-width:50ch}
@media(max-width:359px){.lp-bag-item{grid-template-columns:40px minmax(0,1fr) auto;gap:6px}.lp-bag-item img{width:40px;height:48px}.lp-bag-item>strong,.lp-bag-item b,.lp-summary>div:is(.lp-part,.lp-list,.lp-benefit,.ls-total){font-size:12px}}
.lp-summary .lp-save{color:var(--green);font-size:14px;font-weight:700}
.lp-safety{display:flex;align-items:center;justify-content:center;text-align:center;background:var(--surface-2);border-radius:12px;color:var(--muted);font:580 13px/1.45 Inter,sans-serif;margin:9px 0;padding:12px}
.lp-safety svg{margin-right:9px}
@media(max-width:760px){
  #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal{flex-direction:column!important;gap:1px;font-size:10px;line-height:1.15;padding:3px 7px}
  #grid.shelves [data-shelf=anime] .shelf-heading .ls-deal b{font-size:14px}
  #grid.shelves [data-shelf=anime] .shelf-heading h2{font-size:20px!important}
  #grid.shelves [data-shelf=anime] .ls-find .ls-input{min-height:40px;gap:4px;padding-left:8px}
  #grid.shelves [data-shelf=anime] .ls-summary:not(:empty){display:none!important}
  #grid.shelves [data-shelf=anime] .ls-find .ls-input input{padding-inline:0}
}
@media(max-width:360px){
  #grid.shelves [data-shelf=anime] .shelf-heading{gap:5px!important}
  #grid.shelves [data-shelf=anime] .shelf-heading h2{font-size:17px!important}
  #grid.shelves [data-shelf=anime] .ls-find .ls-input svg{width:15px}
}
@media(min-width:741px){
  body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid:not([hidden]){--lp-card:min(245px,calc((100% - (var(--lp-cols,1) - 1) * 12px) / var(--lp-cols,1)));--lp-shot:clamp(142px,20svh,210px)}
  @container legends (min-width:414px){#shelf-anime{--lp-cols:2}}
  @container legends (min-width:627px){#shelf-anime{--lp-cols:3}}
  @container legends (min-width:840px){#shelf-anime{--lp-cols:4}}
  @container legends (min-width:1053px){#shelf-anime{--lp-cols:5}}
  @container legends (min-width:1266px){#shelf-anime{--lp-cols:6}}
  @container legends (min-width:1479px){#shelf-anime{--lp-cols:7}}
  @container legends (min-width:1692px){#shelf-anime{--lp-cols:8}}
}
@media(min-width:470px) and (max-width:740px){
  body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid:not([hidden]){--lp-card:clamp(189px,42vw,248px)}
}
@media(max-height:700px) and (max-width:740px){
  body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid:not([hidden]){--lp-shot:clamp(112px,20.6svh,144px)}
}
@media(max-width:740px){
  #grid.shelves #shelf-anime.shelf-grid .tile button.cta{height:44px!important;min-height:44px!important}
}



.lp-media-sm{position:relative;display:block;align-self:center;overflow:hidden}
.ls-related .ls-toggle[data-ls-action="add"]{background:#62e6aa;color:#06251b;border-color:#62e6aa;font-weight:750;min-height:44px}
@media(hover:hover){.ls-related .ls-toggle[data-ls-action="add"]:hover{background:#89f5c4;border-color:#89f5c4}}
.ls-related .ls-toggle[data-ls-action="add"]:active{background:#40c68e;border-color:#40c68e}
.ls-related .ls-toggle[data-ls-pick]:focus-visible{outline:2px solid var(--text);outline-offset:2px}


#grid.shelves [data-shelf=anime] .ls-find form.ls-input {
  padding:0 0 0 12px; gap:2px; display:flex; align-items:center;
  min-width:0; height:46px; margin:0; box-sizing:border-box
}
#grid.shelves [data-shelf=anime] form.ls-input input[type=search]{flex:1 1 0%;width:0;min-width:0;padding-inline:0}
#grid.shelves [data-shelf=anime] form.ls-input button {
  display:grid;place-items:center;flex:0 0 44px;width:44px;height:44px;min-height:44px;
  padding:0;cursor:pointer;border-radius:50%;border:0;margin:0;touch-action:manipulation
}
#grid.shelves [data-shelf=anime] form.ls-input button[hidden]{display:none!important}
#grid.shelves [data-shelf=anime] form.ls-input button[type=submit]{background:#bd1833;color:#fff}
#grid.shelves [data-shelf=anime] form.ls-input button[type=submit] svg{color:inherit;width:20px;height:20px}
#grid.shelves [data-shelf=anime] form.ls-input button[type=submit]:hover{background:#a5112c}
#grid.shelves [data-shelf=anime] form.ls-input button:focus-visible{outline:2px solid var(--gold,#ffbd64);outline-offset:2px}
@media(max-width:460px){
 #grid.shelves [data-shelf=anime] .ls-find form.ls-input{padding-left:8px;gap:0}
 #grid.shelves [data-shelf=anime] .ls-has-query .ls-find,
 #grid.shelves [data-shelf=anime] .ls-find:focus-within{flex-grow:1;min-width:0}
}
@media(max-width:400px){
 #grid.shelves [data-shelf=anime] .shelf-heading:has(.ls-input:focus-within) .ls-deal,
 #grid.shelves [data-shelf=anime] .shelf-heading.ls-has-query .ls-deal{display:none!important}
}
.pv-rail{display:flex;align-items:center;gap:8px;max-width:100%;width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scroll-padding-inline:4px;padding:0 1px 9px;min-width:0}
.pv-rail button{display:inline-flex;align-items:center;gap:7px;flex:none;white-space:nowrap;font:640 12px/1.25 Inter,system-ui,sans-serif;border-radius:25px;min-height:39px;border:1px solid var(--border-hi);padding:7px 14px;background:var(--surface);color:var(--text);cursor:pointer}
.pv-rail button[aria-pressed=true]{color:var(--bg,#0c1017);background:var(--text);border-color:var(--text)}
.pv-rail button span{font-weight:550;opacity:.75;font-variant-numeric:tabular-nums}
.pv-rail button:focus-visible{outline:3px solid #47deb5;outline-offset:-3px}
@media(pointer:coarse){.pv-rail button{min-height:44px}}
`;
// Render this same shop price table and role resolver in the browser. The
// preview gift review also uses them on the server with no remote lookups.
function individualMerchant(roster,resolve){
 const markets={MXN:['MX',100,75867],USD:['US',100,4099],EUR:['ES',100,3599],CLP:['CL',1,36489],PEN:['PE',100,14289]};
 const pocket={MXN:37200,USD:1999,EUR:1799,CLP:16989,PEN:6489};
 const compactKey='M13-LG-POCKET-01';
 const net=(gross,rates)=>gross-rates.reduce((s,p)=>s+Math.floor(gross*p/100),0);
 const current=rates=>Array.isArray(rates)&&rates.every(Number.isInteger)&&['15,10','15','10',''].includes(rates.join(','));
 const retail=new Map(),valid=new Map([[compactKey,{label:['Pocket Striker · Compact Edition','Striker Compacto · Edición Mini']}]]);
 for(const [k,r] of Object.entries(roster)){
  for(const st of r.styles){
   if(typeof st.id==='string')retail.set(st.code,{k,s:st.id});
   valid.set(st.code,st);
  }
 }
 function price(currency,count,rates,mini=false){
  if(!Object.hasOwn(markets,currency)||![1,2,3].includes(count)||!current(rates))return;
  const [cc,factor,base]=markets[currency],regular=mini?pocket[currency]:base;
  // Shopify applies the product offer first, rounding down the 50% discount
  // per extra. The two order discounts are each rounded once on the result.
  const single=net(regular,rates),unit=regular+(count-1)*Math.ceil(regular/2);
  return {regular,single,unit,total:net(unit,rates),cc,factor};
 }
 function build(styles,currency,rates,offset=0){
  if(!Array.isArray(styles)||!styles.length||!styles.every(k=>valid.has(k))||!Number.isSafeInteger(offset)||offset<0)return;
  const mini=styles[0]===compactKey;
  if(styles.some(s=>(s===compactKey)!==mini))return;
  const amount=price(currency,styles.length,rates,mini);
  if(!amount)return;
  const roles=['','A','AB','CDD'][styles.length];
  const lines=styles.map((code,i)=>{
   const edition=resolve(code,roles[i]);
   if(!edition?.handle||!edition.sku)return null;
   return {...edition,unit:amount.regular,after:i?Math.ceil(amount.regular/2):amount.regular,quantity:1,
    caption:valid.get(code).label[1],attributes:[{key:'_m13_selection',value:code},{key:'_m13_unit',value:String(offset+i+1)}]};
  });
  if(lines.some(x=>!x)||lines.reduce((s,m)=>s+m.after,0)!==amount.unit)return;
  return {lines,amount,styles,rates};
 }
 function pick(group,currency,lang,offset=0){
  if(!Array.isArray(group)||!group.length||group.length>3)return {issue:'selection'};
  const rates=group[0]?.rates,amount=price(currency,group.length,rates),styles=[];
  if(!amount)return {issue:'price'};
  for(const x of group){
   if(!x||typeof x.key!=='string'||!Object.hasOwn(roster,x.key))return {issue:'pending'};
   const style=roster[x.key].styles.find(s=>s.id===x.style);
   if(!style||x.candidate!==(typeof style.id==='number'))return {issue:'selection'};
   if(!current(x.rates)||x.rates.join(',')!==rates.join(',')||x.regular!==amount.regular||
      x.beforeMember!==amount.single||x.groupBasis!==amount.total)return {issue:'price'};
   styles.push(style.code);
  }
  return build(styles,currency,rates,offset)||{issue:'selection'};
 }
 function adjust(g,base,rows,fee,threshold){
  if(!rows.length||rows.some(x=>!x))return;
  const ratesFor=r=>r.rates.map(x=>x.pct).sort((a,b)=>b-a);
  const rates=ratesFor(rows[0]),cur=base.payload.currency,quote=rows.map(x=>price(cur,x.parts.length,rates));
  if(quote.some((q,i)=>!q||q.total!==rows[i].preMember||ratesFor(rows[i]).join(',')!==rates.join(',')))return;
  const raw=base.gross??base.payload.regularSub;
  if(!Number.isSafeInteger(raw)||raw<0||net(raw,rates)!==base.shippingBasis)return;
  // Subtract adjacent cumulative totals in the same order used for all
  // non-Legends merchandise. Otherwise each new set can show a cent or two
  // more than its share of Shopify's single order-wide discount.
  let gross=raw,basis=base.shippingBasis;
  const memberActive=rows.some(x=>x.member>0)||base.payload.subtotal<base.shippingBasis;
  let memberAllocated=base.shippingBasis-base.payload.subtotal;
  const display=[];
  for(const [i,q] of quote.entries()){
    const before=basis;
    gross+=q.unit;
    basis=net(gross,rates);
    const difference=basis-before-q.total;
    if(difference>0||difference< -rates.length)return;
    const nextMember=memberActive?Math.floor(gross*5/100):0;
    display.push(basis-before-(nextMember-memberAllocated));
    memberAllocated=nextMember;
  }
  const delta=basis-g.basis;
  if(!Number.isSafeInteger(delta)||Math.abs(delta)>rates.length*rows.length)return;
  // Discount rows describe Shopify's entire adjusted subtotal. Do not apply
  // percentage discounts a second time to the extras or to unrelated packs.
  g.rates=g.rates.map(r=>({...r,off:Math.floor(gross*r.pct/100)}));
  g.other=base.payload.regularSub-raw;
  g.rounding=0;g.basis=basis;g.member=memberAllocated;g.subtotal=basis-memberAllocated;g.save=g.regular-g.subtotal;
  g.shipping=basis>=threshold?0:fee;g.total=g.subtotal+g.shipping;
  if(g.other<0||g.rates.reduce((s,r)=>s+r.off,0)+g.member+g.half+g.other!==g.save)return;
  if(display.reduce((sum,n)=>sum+n,base.payload.subtotal)!==g.subtotal)return;
  return {gross,basis,raw,baseBasis:base.shippingBasis,display};
 }
 // One full-price anchor for each three selections maximizes the number of
 // half-price extras. A fourth figure starts the next group. Preserve order.
 function best(items,currency,rates,raw=0){
  if(items.length>120||!price(currency,1,rates)||!Number.isSafeInteger(raw)||raw<0)return;
  const list=[];
  for(let i=0;i<items.length;i+=3)list.push(items.slice(i,i+3));
  return list;
 }
 function contents(entries,lines){
  const picks=entries.flatMap((g,row)=>g.map(({k,s},index)=>({k,s,row,index}))),joined=new Map();
  for(const [code,n] of lines){
   if(!retail.has(code)||!Number.isInteger(n)||n<1||n>9)continue;
   joined.set(code,n);
   for(let i=0;i<n;i++)picks.push({...retail.get(code),ordinary:code});
  }
  // Keep the ordinary quantity stepper for individual original styles.
  if(!entries.length&&picks.length<2)return {picks:[],joined:new Map()};
  return {picks,joined};
 }
 const unpack=line=>line?.kind==='offer'&&retail.has(line.id)&&[2,3].includes(line.colors?.length)&&
  line.colors.every(x=>x==='')&&Number.isSafeInteger(line.n)&&line.n>0&&line.n<=9?line.colors.length*line.n:0;
 return {pick,price,build,compactKey,adjust,net,markets,best,contents,retail,unpack};
}
const merchantStyles=`{
"infinity":{"family":"veil","styles":[{"id":"new-ref-02~grey","code":"new-ref-02~grey","label":["Infinity Sorcerer · Grey pants","Hechicero Infinito · Pantalón gris"]},{"id":"new-ref-02~black","code":"new-ref-02~black","label":["Infinity Sorcerer · Black uniform","Hechicero Infinito · Uniforme negro"]},{"id":"new-ref-02~black1","code":"new-ref-02~black1","label":["Infinity Sorcerer · Black alt","Hechicero Infinito · Negro alternativo"]},{"id":"new-ref-02~split","code":"new-ref-02~split","label":["Infinity Sorcerer · Split edition","Hechicero Infinito · Edición dividida"]},{"id":"new-ref-01~","code":"new-ref-01","label":["Infinity Sorcerer · 14 cm","Hechicero Infinito · 14 cm"]}]},
"solar":{"family":"sun","styles":[{"id":"new-ref-03~","code":"new-ref-03","label":["Solar Striker · Martial edition","Guerrero Solar · Edición de combate"]}]},
"captain":{"family":"tide","styles":[{"id":0,"code":"M13-LG-CAPTAIN-01","label":["Straw Captain","Capitán de Paja"]}]},
"spiral":{"family":"storm","styles":[{"id":0,"code":"M13-LG-SPIRAL-01","label":["Spiral Runner · Spiral effect","Corredor Espiral · Efecto espiral"]},{"id":1,"code":"M13-LG-SPIRAL-02","label":["Spiral Runner · Standard","Corredor Espiral · Estándar"]}]},
"apex":{"family":"sky","styles":[{"id":"new-ref-04~","code":"new-ref-04","label":["Apex Vanguard · Cape edition","Vanguardia Apex · Edición con capa"]}]},
"three-blades":{"family":"tide","styles":[{"id":0,"code":"M13-LG-THREE-BLADES-01","label":["Three Blades · Standard","Tres Espadas · Estándar"]},{"id":1,"code":"M13-LG-THREE-BLADES-02","label":["Three Blades · Violet effect","Tres Espadas · Efecto violeta"]}]},
"king":{"family":"veil","styles":[{"id":0,"code":"M13-LG-KING-01","label":["Cursed King · Four arms","Rey Maldito · Cuatro brazos"]},{"id":1,"code":"M13-LG-KING-02","label":["Cursed King · Flame effect","Rey Maldito · Efecto de fuego"]}]},
"summoner":{"family":"veil","styles":[{"id":"new-ref-02~dark","code":"new-ref-02~dark","label":["Shadow Summoner · Dark uniform","Invocador Sombra · Uniforme oscuro"]}]},
"sun-blade":{"family":"ember","styles":[{"id":0,"code":"M13-LG-SUN-BLADE-01","label":["Sun Blade · Standard","Filo Solar · Estándar"]},{"id":1,"code":"M13-LG-SUN-BLADE-02","label":["Sun Blade · Flame ring","Filo Solar · Aro de fuego"]}]},
"hunter":{"family":"night","styles":[{"id":0,"code":"M13-LG-HUNTER-01","label":["Shadow Hunter","Cazador de Sombras"]}]},
"rival":{"family":"storm","styles":[{"id":0,"code":"M13-LG-RIVAL-01","label":["Storm Rival","Rival del Trueno"]}]},
"commander":{"family":"sky","styles":[{"id":0,"code":"M13-LG-COMMANDER-01","label":["Sky Commander","Comandante del Cielo"]}]},
"silent":{"family":"veil","styles":[{"id":0,"code":"M13-LG-SILENT-01","label":["Silent Hunter","Cazador Silencioso"]}]},
"navigator":{"family":"tide","styles":[{"id":0,"code":"M13-LG-NAVIGATOR-01","label":["Navigator","Navegante"]}]},
"guardian":{"family":"veil","styles":[{"id":0,"code":"M13-LG-GUARDIAN-01","label":["Wheel Guardian · 20 cm","Guardián del Aro · 20 cm"]},{"id":1,"code":"M13-LG-GUARDIAN-02","label":["Wheel Guardian · 13 cm","Guardián del Aro · 13 cm"]}]},
"flame":{"family":"tide","styles":[{"id":0,"code":"M13-LG-FLAME-01","label":["Flame Captain · Hat & flames","Capitán de Fuego · Sombrero y llamas"]},{"id":1,"code":"M13-LG-FLAME-02","label":["Flame Captain · Without hat","Capitán de Fuego · Sin sombrero"]}]},
"frost":{"family":"ember","styles":[{"id":0,"code":"M13-LG-FROST-01","label":["Frost Rival","Rival de Hielo"]}]},
"hammer":{"family":"veil","styles":[{"id":0,"code":"M13-LG-HAMMER-01","label":["Hammer Striker","Martillo Relámpago"]}]},
"psychic":{"family":"dusk","styles":[{"id":0,"code":"M13-LG-PSYCHIC-01","label":["Mind Weaver","Tejedora Mental"]}]},
"conqueror":{"family":"sky","styles":[{"id":0,"code":"M13-LG-CONQUEROR-01","label":["Iron Conqueror","Conquistador de Hierro"]}]},
"night":{"family":"dusk","styles":[{"id":0,"code":"M13-LG-NIGHT-01","label":["Night Chaser","Cazador Nocturno"]}]},
"monarch":{"family":"night","styles":[{"id":0,"code":"M13-LG-MONARCH-01","label":["Shadow Hunter · Eclipse","Cazador de Sombras · Eclipse"]}]},
"vessel":{"family":"veil","styles":[{"id":0,"code":"M13-LG-VESSEL-01","label":["Vessel","Receptáculo"]}]},
"solar-burst":{"family":"sun","styles":[{"id":0,"code":"M13-LG-SOLAR-BURST-01","label":["Solar Burst","Estallido Solar"]}]},
"storm-fire":{"family":"storm","styles":[{"code":"M13-LG-STORM-FIRE-01","id":0,"label":["Storm Rival · Inferno","Rival Tormenta · Inferno"]}]},
"after-class":{"family":"dusk","styles":[{"code":"M13-LG-AFTER-CLASS-01","id":0,"label":["Night Chaser · After Class","Cazador Nocturno · Colegial"]}]},
"white-king":{"family":"veil","styles":[{"code":"M13-LG-WHITE-KING-01","id":0,"label":["Ivory King","Rey de Marfil"]}]},
"ash-king":{"family":"veil","styles":[{"code":"M13-LG-ASH-KING-01","id":0,"label":["Ash King","Rey Ceniza"]}]},
"ink-king":{"family":"veil","styles":[{"code":"M13-LG-INK-KING-01","id":0,"label":["Ink King","Rey de Tinta"]}]},
"sky-regent":{"family":"sky","styles":[{"code":"M13-LG-SKY-REGENT-01","id":0,"label":["Sky Regent","Regente Celeste"]}]},
"solstice":{"family":"sky","styles":[{"code":"M13-LG-SOLSTICE-01","id":0,"label":["Solstice","Solsticio"]}]},
"blue-eclipse":{"family":"sky","styles":[{"code":"M13-LG-BLUE-ECLIPSE-01","id":0,"label":["Blue Eclipse","Eclipse Azul"]}]},
"wild-gauntlet":{"family":"sky","styles":[{"code":"M13-LG-WILD-GAUNTLET-01","id":0,"label":["Wild Gauntlet","Guantelete Salvaje"]}]},
"daybreak":{"family":"sky","styles":[{"code":"M13-LG-DAYBREAK-01","id":0,"label":["Daybreak","Alba"]}]},
"onyx-sun":{"family":"sky","styles":[{"code":"M13-LG-ONYX-SUN-01","id":0,"label":["Onyx Sun","Sol de Ónix"]}]},
"scarlet-watch":{"family":"sky","styles":[{"code":"M13-LG-SCARLET-WATCH-01","id":0,"label":["Scarlet Watch","Guardia Escarlata"]}]},
"sun-mask":{"family":"sky","styles":[{"code":"M13-LG-SUN-MASK-01","id":0,"label":["Sun Mask","Máscara Solar"]}]},
"red-sight":{"family":"sky","styles":[{"code":"M13-LG-RED-SIGHT-01","id":0,"label":["Crimson Sight","Mirada Carmesí"]}]},
"night-orbit":{"family":"sky","styles":[{"code":"M13-LG-NIGHT-ORBIT-01","id":0,"label":["Night Orbit","Órbita Nocturna"]}]},
"razor-crest":{"family":"sky","styles":[{"code":"M13-LG-RAZOR-CREST-01","id":0,"label":["Razor Crest","Cresta Azul"]}]},
"rush":{"family":"sky","styles":[{"code":"M13-LG-RUSH-01","id":0,"label":["Rush","Impulso"]}]},
"ivory-shade":{"family":"sky","styles":[{"code":"M13-LG-IVORY-SHADE-01","id":0,"label":["Ivory Shade","Sombra Marfil"]}]},
"hooded-blue":{"family":"sky","styles":[{"code":"M13-LG-HOODED-BLUE-01","id":0,"label":["Blue Hood","Capucha Azul"]}]},
"classic-flight":{"family":"sky","styles":[{"code":"M13-LG-CLASSIC-FLIGHT-01","id":0,"label":["First Flight","Primer Vuelo"]}]},
"polar-star":{"family":"sky","styles":[{"code":"M13-LG-POLAR-STAR-01","id":0,"label":["Polar Star","Estrella Polar"]}]},
"iron-sentinel":{"family":"sky","styles":[{"code":"M13-LG-IRON-SENTINEL-01","id":0,"label":["Iron Sentinel","Centinela de Hierro"]}]},
"silver-cadet":{"family":"sky","styles":[{"code":"M13-LG-SILVER-CADET-01","id":0,"label":["Silver Cadet","Cadete Plata"]}]},
"high-marshal":{"family":"sky","styles":[{"code":"M13-LG-HIGH-MARSHAL-01","id":0,"label":["High Marshal","Gran Mariscal"]}]},
"ghost-flight":{"family":"sky","styles":[{"code":"M13-LG-GHOST-FLIGHT-01","id":0,"label":["Ghost Flight","Vuelo Fantasma"]}]},
"resistance":{"family":"sky","styles":[{"code":"M13-LG-RESISTANCE-01","id":0,"label":["White Comet","Cometa Blanco"]}]},
"midnight-flight":{"family":"sky","styles":[{"code":"M13-LG-MIDNIGHT-FLIGHT-01","id":0,"label":["Midnight Flight","Vuelo de Medianoche"]}]},
"star-force":{"family":"sky","styles":[{"code":"M13-LG-STAR-FORCE-01","id":0,"label":["Star Guard","Guardia Estelar"]}]},
"solar-armor":{"family":"sky","styles":[{"code":"M13-LG-SOLAR-ARMOR-01","id":0,"label":["Solar Armor","Armadura Solar"]}]},
"neon-watch":{"family":"sky","styles":[{"code":"M13-LG-NEON-WATCH-01","id":0,"label":["Neon Watch","Guardia Neón"]}]},
"crimson-speed":{"family":"sky","styles":[{"code":"M13-LG-CRIMSON-SPEED-01","id":0,"label":["Crimson Dash","Rayo Carmesí"]}]},
"jade-spear":{"family":"veil","styles":[{"code":"M13-LG-JADE-SPEAR-01","id":0,"label":["Jade Blade","Filo Jade"]}]},
"ratio":{"family":"veil","styles":[{"code":"M13-LG-RATIO-01","id":0,"label":["Ratio Fighter","Guerrero de Proporción"]}]},
"volcanic":{"family":"veil","styles":[{"code":"M13-LG-VOLCANIC-01","id":0,"label":["Volcanic","Volcánico"]}]},
"cursed-bond":{"family":"veil","styles":[{"code":"M13-LG-CURSED-BOND-01","id":0,"label":["Cursed Bond","Vínculo Maldito"]}]},
"blue-phantom":{"family":"sky","styles":[{"code":"M13-LG-BLUE-PHANTOM-01","id":0,"label":["Blue Phantom","Fantasma Azul"]}]},
"twin-cannon":{"family":"sky","styles":[{"code":"M13-LG-TWIN-CANNON-01","id":0,"label":["Cobalt Gunner","Artillero Cobalto"]}]},
"pink-light":{"family":"sky","styles":[{"code":"M13-LG-PINK-LIGHT-01","id":0,"label":["Rose Pulse","Pulso Rosa"]}]},
"wild-crown":{"family":"sky","styles":[{"code":"M13-LG-WILD-CROWN-01","id":0,"label":["Feral Crown","Corona Salvaje"]}]},
"azure-titan":{"family":"sky","styles":[{"code":"M13-LG-AZURE-TITAN-01","id":0,"label":["Azure Titan","Titán Azur"]}]},
"polar-guard":{"family":"sky","styles":[{"code":"M13-LG-POLAR-GUARD-01","id":0,"label":["Polar Guard","Guardia Polar"]}]},
"ember-core":{"family":"sky","styles":[{"code":"M13-LG-EMBER-CORE-01","id":0,"label":["Ember Core","Núcleo Ámbar"]}]},
"single-eye":{"family":"sky","styles":[{"code":"M13-LG-SINGLE-EYE-01","id":0,"label":["Cyclops Axe","Hacha Cíclope"]}]},
"copper-sentry":{"family":"sky","styles":[{"code":"M13-LG-COPPER-SENTRY-01","id":0,"label":["Copper Sentry","Centinela de Cobre"]}]},
"ivory-veteran":{"family":"sky","styles":[{"code":"M13-LG-IVORY-VETERAN-01","id":0,"label":["Ivory Veteran","Veterano Marfil"]}]},
"frost-steel":{"family":"sky","styles":[{"code":"M13-LG-FROST-STEEL-01","id":0,"label":["Frost Steel","Acero Glacial"]}]},
"golden-sight":{"family":"sky","styles":[{"code":"M13-LG-GOLDEN-SIGHT-01","id":0,"label":["Golden Sight","Mirada Dorada"]}]},
"azure-sight":{"family":"sky","styles":[{"code":"M13-LG-AZURE-SIGHT-01","id":0,"label":["Azure Sight","Mirada Azul"]}]},
"polar-strike":{"family":"sky","styles":[{"code":"M13-LG-POLAR-STRIKE-01","id":0,"label":["Polar Strike","Golpe Polar"]}]},
"green-reactor":{"family":"sky","styles":[{"code":"M13-LG-GREEN-REACTOR-01","id":0,"label":["Green Reactor","Reactor Verde"]}]},
"golden-flight":{"family":"sky","styles":[{"code":"M13-LG-GOLDEN-FLIGHT-01","id":0,"label":["Golden Flight","Vuelo Dorado"]}]},
"tidal-runner":{"family":"sky","styles":[{"code":"M13-LG-TIDAL-RUNNER-01","id":0,"label":["Tidal Runner","Corredor Turquesa"]}]},
"bronze-regent":{"family":"sky","styles":[{"code":"M13-LG-BRONZE-REGENT-01","id":0,"label":["Bronze Regent","Regente de Bronce"]}]},
"snow-fang":{"family":"veil","styles":[{"code":"M13-LG-SNOW-FANG-01","id":0,"label":["Snow Fang","Colmillo de Nieve"]}]},
"shadow-fang":{"family":"veil","styles":[{"code":"M13-LG-SHADOW-FANG-01","id":0,"label":["Shadow Fang","Colmillo de Sombra"]}]},
"midnight-mic":{"family":"arcade","styles":[{"code":"M13-LG-MIDNIGHT-MIC-01","id":0,"label":["Midnight Mic","Oso de Medianoche"]}]},
"cupcake":{"family":"arcade","styles":[{"code":"M13-LG-CUPCAKE-01","id":0,"label":["Cupcake Chime","Campana Dulce"]}]},
"night-watch":{"family":"arcade","styles":[{"code":"M13-LG-NIGHT-WATCH-01","id":0,"label":["Night Watch","Vigía Nocturno"]}]}
}`;
function position(key,mode){const v=(function parsePosition(code,mode){
 const original={'new-ref-02~grey':'infinity-1','new-ref-02~black':'infinity-2','new-ref-02~black1':'infinity-3',
  'new-ref-02~split':'infinity-4','new-ref-01':'infinity-5','new-ref-02~dark':'summoner-1','new-ref-03':'solar-1','new-ref-04':'apex-1'};
 if(typeof code!=='string'||!['A','B','C','D'].includes(mode))return;
 const part=code.match(/^M13-LG-([A-Z-]+)-0([1-9])$/);
 const key=Object.hasOwn(original,code)?original[code]:part?part[1].toLowerCase().replace(/^solar-burst$/,'burst')+'-'+part[2]:'';
 if(!key)return;
 const stem=key==='pocket-1'?'M13P1M':'M13P1';
 return {handle:'m13-p1-'+key,sku:stem+mode+'-'+key.toUpperCase()};
})(key,mode); if(!v)return;return ["M13-LG-STORM-FIRE-01","M13-LG-AFTER-CLASS-01","M13-LG-WHITE-KING-01","M13-LG-ASH-KING-01","M13-LG-INK-KING-01","M13-LG-SKY-REGENT-01","M13-LG-SOLSTICE-01","M13-LG-BLUE-ECLIPSE-01","M13-LG-WILD-GAUNTLET-01","M13-LG-DAYBREAK-01","M13-LG-ONYX-SUN-01","M13-LG-SCARLET-WATCH-01","M13-LG-SUN-MASK-01","M13-LG-RED-SIGHT-01","M13-LG-NIGHT-ORBIT-01","M13-LG-RAZOR-CREST-01","M13-LG-RUSH-01","M13-LG-IVORY-SHADE-01","M13-LG-HOODED-BLUE-01","M13-LG-CLASSIC-FLIGHT-01","M13-LG-POLAR-STAR-01","M13-LG-IRON-SENTINEL-01","M13-LG-SILVER-CADET-01","M13-LG-HIGH-MARSHAL-01","M13-LG-GHOST-FLIGHT-01","M13-LG-RESISTANCE-01","M13-LG-MIDNIGHT-FLIGHT-01","M13-LG-STAR-FORCE-01","M13-LG-SOLAR-ARMOR-01","M13-LG-NEON-WATCH-01","M13-LG-CRIMSON-SPEED-01","M13-LG-JADE-SPEAR-01","M13-LG-RATIO-01","M13-LG-VOLCANIC-01","M13-LG-CURSED-BOND-01","M13-LG-BLUE-PHANTOM-01","M13-LG-TWIN-CANNON-01","M13-LG-PINK-LIGHT-01","M13-LG-WILD-CROWN-01","M13-LG-AZURE-TITAN-01","M13-LG-POLAR-GUARD-01","M13-LG-EMBER-CORE-01","M13-LG-SINGLE-EYE-01","M13-LG-COPPER-SENTRY-01","M13-LG-IVORY-VETERAN-01","M13-LG-FROST-STEEL-01","M13-LG-GOLDEN-SIGHT-01","M13-LG-AZURE-SIGHT-01","M13-LG-POLAR-STRIKE-01","M13-LG-GREEN-REACTOR-01","M13-LG-GOLDEN-FLIGHT-01","M13-LG-TIDAL-RUNNER-01","M13-LG-BRONZE-REGENT-01","M13-LG-SNOW-FANG-01","M13-LG-SHADOW-FANG-01","M13-LG-MIDNIGHT-MIC-01","M13-LG-CUPCAKE-01","M13-LG-NIGHT-WATCH-01"].includes(key)?{handle:v.handle.replace("m13-p1-","m13-p2-"),sku:v.sku.replace("M13P1","M13P2")}:v;}
const merchant=`const photoMerchant=(${individualMerchant.toString()})(${merchantStyles},(${position.toString()}));`;
export const reviewMerchant=()=>individualMerchant(JSON.parse(merchantStyles),position);
// Shipped in the shelf as well as tested directly. Keep short spelled-out
// names together: G-O-D must not match every row containing g, o and d.
export function foldSearchWords(s){
  const words=String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  return /^(?:[a-z0-9] ){2,}[a-z0-9]$/.test(words)?words.replaceAll(" ",""):words;
}
export function legendSearchRank(row,input,fold){
  const words=fold(input);
  if(!words)return String(input||"").trim()?0:1;
  const names=row.names.map(fold);
  if(names.includes(words)||row.phrases?.includes(words))return 4;
  const direct=[...names,fold(row.aliases)].join(" ");
  if((" "+direct+" ").includes(" "+words+" "))return 3;
  if((" "+direct).includes(" "+words)||row.phrases?.some(phrase=>phrase.startsWith(words)))return 2;
  const text=direct+" "+fold(row.series.join(" "));
  const compact=text.replaceAll(" ","");
  return words.split(" ").every(w=>text.includes(w)||compact.includes(w))?1:0;
}
const shelf=`const legendShelf=(function bindHosted(api,create,rows,choose,actionFor,fold,match,calc){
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
  const ui=create({labApi:api,lookup(r,s){
    if(typeof s!=='string'||!fallback[r.key])return;
    const [id,code]=s.split("~");
    if(!fallback[r.key].some(v=>v[0]===id&&v[1]===code))return;
    return resolve(id,code);
  },catalog:rows,choose,actionFor,fold,match,calc,format:api.money,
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
    lab:ui.lab,remember:ui.remember,
    restore(id){
      if(!id?.startsWith("new-legend-"))return false;
      const key=id==="new-legend-burst"?"solar-burst":id.slice(11);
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
})(api,(function legendStudio({labApi,lookup,catalog,choose,actionFor,fold,match,calc:planner,locale,quote,format,decimals,available,showReal,showDesign}){
function individualBreakdown(units,regular,singles,memberActive){
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const charges=regular.map((n,i)=>i?Math.ceil(n/2):n);
 const gross=sum(charges),regularTotal=sum(regular);
 const rates=units[0].rows.map(({ev,pct})=>({ev,pct,off:Math.floor(gross*pct/100)}));
 const preMember=gross-sum(rates.map(r=>r.off)),member=memberActive?Math.floor(gross*5/100):0;
 const total=preMember-member,half=regularTotal-gross,save=regularTotal-total;
 const amounts=singles.map((n,i)=>i?Math.ceil(n/2):n);
 // Place any currency remainder on the extras, keeping the lead untouched.
 for(let i=0,diff=total-sum(amounts);diff;i++,diff-=Math.sign(diff)){
   if(i>12)return null;
   amounts[amounts.length-1-i%Math.max(1,amounts.length-1)]+=Math.sign(diff);
 }
 if(![...regular,...singles,...amounts,total,member,half,save,preMember,...rates.map(r=>r.off)].every(n=>Number.isSafeInteger(n)&&n>=0)||
    !total||rates.some(x=>!Number.isInteger(x.pct)||x.pct<0||x.pct>100)||amounts.some((n,i)=>n>singles[i])||
    sum(amounts)!==total||sum(rates.map(r=>r.off))+member+half!==save)return null;
 return {regular,regularTotal,singles,amounts,rates,member,preMember,total,save,half,sale:sum(singles)};
}
function netOffer(list,quote,dec,planner,forBag=false){
  if(![0,2].includes(dec)||!Array.isArray(list)||!list.length||list.length>3||!list[0]?.group||
     (!forBag&&(new Set(list.map(r=>r.key)).size!==list.length||list.some(r=>!r.key||r.group!==list[0].group))))return null;
  if(planner&&!planner(list,quote,dec))return null;
  const scale=10**dec,minor=x=>Math.round(x*scale);
  const units=list.map(quote);
  if(units.some(v=>!v||!Array.isArray(v.rows)||!(v.finalPrice>0&&v.regular>=v.finalPrice)))return null;
  const profile=q=>JSON.stringify([q.currency,!!q.emailApplied,q.rows.map(x=>[x.ev?.id,x.pct])]);
  if(units.some(u=>profile(u)!==profile(units[0])))return null;
  const regular=units.map(q=>minor(q.regular)),singles=units.map(q=>minor(q.finalPrice));
  return individualBreakdown(units,regular,singles,!!units[0].emailApplied);
}
function validateBags(raw,rows,possible){
  if(!Array.isArray(raw))return [];
  const out=[];
  for(const saved of raw.slice(0,40)){
    // Preserve the original Solar Burst entry in bags saved before the expanded collection.
    const a=Array.isArray(saved)?saved.map(p=>p?.k==="burst"?{...p,k:"solar-burst"}:p):null;
    if(!Array.isArray(a)||!a.length||a.length>3||!a[0]?.k||!rows.has(a[0].k))continue;
    const family=rows.get(a[0].k).group;
    if(new Set(a.map(x=>x?.k)).size!==a.length||a.some(x=>!x||!rows.has(x.k)||family!==rows.get(x.k).group||!possible(rows.get(x.k),x.s)))continue;
    out.push(a.map(({k,s})=>({k,s})));
  }
  return out;
}
function bagAggregate(main,groups,fee,threshold){
  const sum=field=>groups.reduce((s,g)=>s+g[field],0);
  const regular=main.regularSub+sum('regularTotal'),subtotal=main.subtotal+sum('total');
  const basis=main.shippingBasis+sum('preMember'),shipping=!subtotal||basis>=threshold?0:fee;
  const offers=new Map();
  for(const g of groups)for(const {ev,pct,off} of g.rates){
    const key=ev.id+':'+pct;
    offers.set(key,{ev,pct,off:(offers.get(key)?.off||0)+off});
  }
  const member=sum('member'),half=sum('half'),other=main.regularSub-main.subtotal;
  const rates=[...offers.values()],save=regular-subtotal;
  if(![subtotal,regular,shipping,basis,member,half,save,other].every(x=>Number.isSafeInteger(x)&&x>=0)||
    rates.reduce((s,row)=>s+row.off,0)+member+half+other!==save)throw Error('Unbalanced selection');
  return {regular,subtotal,basis,shipping,total:subtotal+shipping,member,half,other,save,rates};
}
function pctText(saved,base,locale=0){
  if(!(base>0&&saved>0&&saved<=base))return '';
  return new Intl.NumberFormat(['en-US','es-MX','pt-BR'][locale],{style:'percent',maximumFractionDigits:1}).format(saved/base);
}
function studyBag(){
 const cache='m13.legend-selections.v1';
 const lang=()=>['en','es','pt'][locale()];
 const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const sku=r=>r.concept?style[r.key]??0:(available(r)?.p.id||'')+'~'+(available(r)?.code||'');
 const can=(r,s)=>r.key!=='instinct'&&(r.concept?!!localPics[r.key]?.[s]&&Number.isInteger(s):!!lookup(r,s));
 const rows=v=>v.map(x=>index.get(x.k));
 const save=()=>{try{sessionStorage.setItem(cache,JSON.stringify(entries))}catch{}};
 let entries=[];
 try{entries=validateBags(JSON.parse(sessionStorage.getItem(cache)||'[]'),index,can)}catch{}
 function read(group){
   if(!group||!group.length)return;
   const parts=rows(group),values=parts.map((r,i)=>{
     const s=group[i].s;
     if(!can(r,s))return;
     if(r.concept){
       return {q:quote(r),photo:'https://nmx7ht-xp.myshopify.com/cdn/shop/files/'+localPics[r.key][s][0],version:localPics[r.key].length>1?localName(r,s):''};
     }
     const exact=lookup(r,s);if(!exact)return;
     const c=exact.p.choices.find(c=>c.code===exact.code);
     return {q:labApi.quoteItem(exact.p,exact.code||undefined),photo:exact.photo,version:c?.label?.[lang()]||c?.name?.[lang()]||''};
   });
   if(values.some(v=>!v?.q))return;
   const result=netOffer(parts,(_,i)=>values[i].q,decimals(),null,true);
   return result&&{...result,parts,values,sources:group};
 }
 // The public code of one figure for the anonymous shop counts. A counting
 // problem must never reach the bag, the sheet or the checkout.
 const countKey=pick=>index.get(pick.k)?.concept?'new-legend-'+pick.k:pick.ordinary||String(pick.s||'').replace(/~$/,'');
 function tally(type,keys){
   try{for(const key of keys)labApi.shopSignal?.(type,key)}catch{}
 }
 function add(selection){
   const snapshot=selection.map(r=>({k:r.key,s:sku(r)}));
   if(entries.length>=40||!read(snapshot))return false;
    if(selection.length===1&&!selection[0].concept){
      const id=snapshot[0].s.replace(/~$/,'');
      const added=labApi.addExactLegend(id);
      if(added){tally('add',[id]);try{labApi.openingStats?.('added')}catch{}}
      return added;
    }
   entries.push(snapshot);save();labApi.reviewBag();
   tally('add',snapshot.map(countKey));try{labApi.openingStats?.('added')}catch{}
   return true;
 }
 function count(){return entries.reduce((n,g)=>n+(read(g)?g.length:0),0)}
 function eventName(r){
   return safe(r.ev?.name?.[lang()]||t("Sale","Oferta","Promoção"))+' (−'+r.pct+'%)';
 }
 function saving(g){return t('You save','Ahorras','Você economiza')+' '+pctText(g.save,g.regularTotal??g.regular,locale())}
 function receipt(g,compact=false){
   const regular=g.regularTotal??g.regular;
   const line=(label,value,cls='lp-part')=>'<div class="'+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>';
   const off=(s,n)=>n?line(s,'−'+amount(n)):'';
   return line(t("Regular subtotal","Subtotal regular","Subtotal normal"),'<s>'+amount(regular)+'</s>','lp-list')+
     off(t('Other shop discounts','Otros descuentos de la tienda','Outros descontos da loja'),g.other)+
     (g.rounding?line(t('Rounding','Redondeo','Arredondamento'),(g.rounding<0?'−':'+')+amount(Math.abs(g.rounding))):'')+
     g.rates.map(x=>off(eventName(x),x.off)).join('')+
     off(t("Member","Miembro","Membro")+' (−5%)',g.member)+
     off(t("2nd & 3rd · 50% off","2.ª y 3.ª · −50%","2ª e 3ª · −50%"),g.half)+
     (g.save?line(saving(g),amount(g.save),'lp-benefit'):'')+
     line(compact?t('Selection total','Total selección','Total da seleção'):'Subtotal',amount(g.subtotal??g.total),'ls-total');
 }
 let rowsForDisplay=[];
 function selectionState(){return photoMerchant.contents(entries,labApi.existingLines())}
 function combine(bill,input=selectionState()){
   const first=input.picks.length?read(input.picks.slice(0,1)):null;
   const rates=first?.rates.map(r=>r.pct).sort((a,b)=>b-a)||[];
   rowsForDisplay=photoMerchant.best(input.picks,labApi.currency(),rates,bill.gross??bill.payload.regularSub)||
      input.picks.map(x=>[x]);
   const data=rowsForDisplay.map(read);
   if(data.some(v=>!v))return {...bill,legendsInvalid:true};
   
   if(!data.some(Boolean)){
     const {regularSub:reg,subtotal:sub}=bill.payload;
     if(!reg||reg<=sub)return bill;
     return {...bill,totals:bill.totals+'<div class="row bill positive lp-save"><span>'+saving({regular:reg,save:reg-sub})+'</span><strong>'+amount(reg-sub)+'</strong></div>'};
   }
   const [fee,threshold,dec]=labApi.setup.rates[labApi.currency()],k=10**dec;
   const old=bill.payload;
   const g=bagAggregate({...old,shippingBasis:bill.shippingBasis},data.filter(Boolean),Math.round(fee*k),Math.round(threshold*k));
    const legends=photoMerchant.adjust(g,bill,data,Math.round(fee*k),Math.round(threshold*k));
   const tags=data.flatMap((item,i)=>item?[['^'+i,item.parts.length]]:[]);
   const payload={...old,lines:[...old.lines,...tags],subtotal:g.subtotal,regularSub:g.regular,shipping:g.shipping,total:g.total};
   const totals='<div class="totals lp-summary">'+receipt(g)+
     '<div class="row bill shipping-bill"><span>'+t("Estimated shipping","Envío estimado","Frete estimado")+'</span><strong>'+(g.shipping?amount(g.shipping):t("Free","Gratis","Grátis"))+'</strong></div>'+
     '<div class="row bill grand"><span>'+(legends&&!g.member&&labApi.setup.memberRule==="repeat-v1"?t("Guest total","Total sin membresía","Total sem desconto de membro"):"Total")+' · '+labApi.currency()+'</span><strong>'+amount(g.total)+'</strong></div></div>';
   
    const lineTotals=Object.assign([],bill.lineTotals);
    if(legends)legends.display.forEach((due,i)=>lineTotals['^'+i]=due);
    const member=legends?labApi.memberOption(payload,legends.gross,g.member>0):'';
    return {...bill,payload,combo:true,legends,lineTotals,privateOffer:true,shippingBasis:g.basis,totals:totals+member};
 }
 function row(n,due){
   const g=read(rowsForDisplay[n]);if(!g)return '';
   if(Number.isSafeInteger(due)&&due!==g.total){
     const delta=due-g.total;
     g.amounts[g.amounts.length-1]+=delta;
     g.total=due;g.save-=delta;
   }
   return '<section class="lp-bag" aria-label="'+label()+'">'+g.parts.map((r,i)=>{
     const v=g.values[i],alt=names(r),sub=safe(v.version);
     const remove=t("Remove","Quitar","Remover");
     return '<div class="lp-bag-item"><span class="lp-media-sm"><img src="'+safe(v.photo)+'" alt="">'+'</span><div><b>'+alt+'</b>'+
      (sub?'<small>'+sub+'</small>':'')+(i?'<span class="lp-tag">−50%</span>':'')+
      '<button type="button" data-lp-drop="'+n+'-'+i+'" aria-label="'+remove+' · '+alt+'">'+remove+'</button></div>'+
      '<strong>'+(i?'<s>'+amount(g.singles[i])+'</s>':g.regular[i]>g.amounts[i]?'<s>'+amount(g.regular[i])+'</s>':'')+amount(g.amounts[i])+'</strong></div>';
   }).join('')+(g.parts.length>1?'<div class="lp-bag-foot"><span>'+saving(g)+' · '+amount(g.save)+'</span><b>'+amount(g.total)+'</b></div>':'')+'</section>';
 }
 document.addEventListener("click",e=>{
   const b=e.target.closest?.('button[data-lp-drop],button[data-quick-leg]');if(!b)return;
   e.stopImmediatePropagation();e.preventDefault();
   if(b.hasAttribute('data-quick-leg')){
     const r=index.get(b.dataset.quickLeg);if(!r?.concept)return;
     if(!add([r]))view(r.key);
     return;
   }
   const [n,j]=b.dataset.lpDrop.split('-').map(Number);
   const src=rowsForDisplay[n]?.[j];if(!src)return;
   if(src.ordinary){labApi.removeLegendUnit(src.ordinary);tally('delete',[countKey(src)])}
   else {
     const original=entries[src.row]?.[src.index];
     if(!original||original.k!==src.k||original.s!==src.s)return;
     entries[src.row].splice(src.index,1);if(!entries[src.row].length)entries.splice(src.row,1);
     tally('delete',[countKey(src)]);
   }
   save();
   if(labApi.dialog.open){
     const y=labApi.dialog.scrollTop;
     labApi.reviewBag();
     labApi.dialog.scrollTop=y;
     const buttons=labApi.panel.querySelectorAll('[data-lp-drop]');
     (labApi.panel.querySelector('[data-lp-drop="'+n+'-'+j+'"]')||buttons[buttons.length-1]||labApi.panel.querySelector('[data-back]'))?.focus({preventScroll:true});
   }else labApi.refreshBag();
 },true);
 function checkoutRows(){
     return rowsForDisplay.map(group=>{
       const item=read(group);if(!item)return [];
       return group.map((v,i)=>({name:names(index.get(v.k)),candidate:!!index.get(v.k).concept,key:v.k,style:v.s,ordinary:v.ordinary,
          regular:item.regular[i],beforeMember:item.singles[i]+(item.values[i].q.emailApplied?Math.round(item.values[i].q.emailOff*10**decimals()):0),
          rates:item.rates.map(x=>x.pct).sort((a,b)=>b-a),groupBasis:item.preMember}));
     })
   }
   return {row,add,count,combine,receipt,checkoutRows,selectionState,countKey,tally};
}
const style=Object.create(null),calc=(arr,q,d)=>netOffer(arr,q,d,planner);

  const index=new Map(catalog.map(r=>[r.key,r])),names=r=>r.names[locale()],line=r=>r.series[locale()];
  const t=(en,es,pt)=>[en,es,pt][locale()];
  const label=()=>t("Legends","Leyendas","Lendas");
  const design=()=>"";
  const limited=()=>"";
  const pending=()=>t("Photo pending","Foto pendiente","Foto pendente");
  const unitLabel=()=>t("Per figure","Por figura","Por figura");
  const ready=r=>r&&!!(r.concept||available(r));
  const list=()=>catalog.filter(ready);
  const amount=n=>format(n/(10**decimals()));
  const asPrice=r=>{const v=quote(r);return v&&v.finalPrice>0?format(v.finalPrice):""};
  const localPics={
"captain":[["m13p1-07-captain-1.jpg?v=1798784320&width=800"]],
"spiral":[["m13p1-08-spiral-1.jpg?v=1798784320&width=800"],["m13p1-09-spiral-2.jpg?v=1798784320&width=800"]],
"three-blades":[["m13p1-11-three-blades-1.jpg?v=1798784320&width=800"],["m13p1-12-three-blades-2.jpg?v=1798784321&width=800"]],
"king":[["m13p1-13-king-1.jpg?v=1798784320&width=800"],["m13p1-14-king-2.jpg?v=1798784320&width=800"]],
"sun-blade":[["m13p1-16-sun-blade-1.jpg?v=1798784320&width=800"],["m13p1-17-sun-blade-2.jpg?v=1798784321&width=800"]],
"hunter":[["m13p1-18-hunter-1.jpg?v=1798784320&width=800"]],
"rival":[["m13p1-19-rival-1.jpg?v=1798784320&width=800"]],
"commander":[["m13p1-20-commander-1.jpg?v=1798784320&width=800"]],
"silent":[["m13p1-21-silent-1.jpg?v=1798784320&width=800"]],
"solar-burst":[["m13p1-22-burst-1.jpg?v=1798784320&width=800"]],
"navigator":[["m13p1-23-navigator-1.jpg?v=1798784320&width=800"]],
"guardian":[["m13p1-24-guardian-1.jpg?v=1798784321&width=800"],["m13p1-25-guardian-2.jpg?v=1798784321&width=800"]],
"flame":[["m13p1-26-flame-1.jpg?v=1798784320&width=800"],["m13p1-27-flame-2.jpg?v=1798784320&width=800"]],
"frost":[["m13p1-28-frost-1.jpg?v=1798784320&width=800"]],
"hammer":[["m13p1-29-hammer-1.jpg?v=1798784320&width=800"]],
"psychic":[["m13p1-30-psychic-1.jpg?v=1798784320&width=800"]],
"conqueror":[["m13p1-31-conqueror-1.jpg?v=1798784321&width=800"]],
"night":[["m13p1-32-night-1.jpg?v=1798784320&width=800"]],
"monarch":[["m13p1-33-monarch-1.jpg?v=1798784320&width=800"]],
"vessel":[["m13p1-34-vessel-1.jpg?v=1798784320&width=800"]],
"storm-fire":[["m13p2-01-storm-fire-1.jpg?v=1798788428&width=800"]],
"after-class":[["m13p2-02-after-class-1.jpg?v=1798788428&width=800"]],
"white-king":[["m13p2-03-white-king-1.jpg?v=1798788428&width=800"]],
"sky-regent":[["m13p2-06-sky-regent-1.jpg?v=1798788428&width=800"]],
"midnight-mic":[["m13p2-56-midnight-mic-1.jpg?v=1798788428&width=800"]],
"ash-king":[["m13p2-04-ash-king-1.jpg?v=1798788428&width=800"]],
"solstice":[["m13p2-07-solstice-1.jpg?v=1798788428&width=800"]],
"cupcake":[["m13p2-57-cupcake-1.jpg?v=1798788428&width=800"]],
"ink-king":[["m13p2-05-ink-king-1.jpg?v=1798788428&width=800"]],
"blue-eclipse":[["m13p2-08-blue-eclipse-1.jpg?v=1798788428&width=800"]],
"night-watch":[["m13p2-58-night-watch-1.jpg?v=1798788428&width=800"]],
"jade-spear":[["m13p2-32-jade-spear-1.jpg?v=1798788428&width=800"]],
"wild-gauntlet":[["m13p2-09-wild-gauntlet-1.jpg?v=1798788427&width=800"]],
"ratio":[["m13p2-33-ratio-1.jpg?v=1798788428&width=800"]],
"daybreak":[["m13p2-10-daybreak-1.jpg?v=1798788427&width=800"]],
"volcanic":[["m13p2-34-volcanic-1.jpg?v=1798788428&width=800"]],
"onyx-sun":[["m13p2-11-onyx-sun-1.jpg?v=1798788428&width=800"]],
"cursed-bond":[["m13p2-35-cursed-bond-1.jpg?v=1798788428&width=800"]],
"scarlet-watch":[["m13p2-12-scarlet-watch-1.jpg?v=1798788427&width=800"]],
"snow-fang":[["m13p2-54-snow-fang-1.jpg?v=1798788428&width=800"]],
"sun-mask":[["m13p2-13-sun-mask-1.jpg?v=1798788428&width=800"]],
"shadow-fang":[["m13p2-55-shadow-fang-1.jpg?v=1798788428&width=800"]],
"red-sight":[["m13p2-14-red-sight-1.jpg?v=1798788428&width=800"]],
"night-orbit":[["m13p2-15-night-orbit-1.jpg?v=1798788428&width=800"]],
"razor-crest":[["m13p2-16-razor-crest-1.jpg?v=1798788428&width=800"]],
"rush":[["m13p2-17-rush-1.jpg?v=1798788428&width=800"]],
"ivory-shade":[["m13p2-18-ivory-shade-1.jpg?v=1798788427&width=800"]],
"hooded-blue":[["m13p2-19-hooded-blue-1.jpg?v=1798788428&width=800"]],
"classic-flight":[["m13p2-20-classic-flight-1.jpg?v=1798788427&width=800"]],
"polar-star":[["m13p2-21-polar-star-1.jpg?v=1798788427&width=800"]],
"iron-sentinel":[["m13p2-22-iron-sentinel-1.jpg?v=1798788427&width=800"]],
"silver-cadet":[["m13p2-23-silver-cadet-1.jpg?v=1798788427&width=800"]],
"high-marshal":[["m13p2-24-high-marshal-1.jpg?v=1798788427&width=800"]],
"ghost-flight":[["m13p2-25-ghost-flight-1.jpg?v=1798788427&width=800"]],
"resistance":[["m13p2-26-resistance-1.jpg?v=1798788427&width=800"]],
"midnight-flight":[["m13p2-27-midnight-flight-1.jpg?v=1798788428&width=800"]],
"star-force":[["m13p2-28-star-force-1.jpg?v=1798788428&width=800"]],
"solar-armor":[["m13p2-29-solar-armor-1.jpg?v=1798788428&width=800"]],
"neon-watch":[["m13p2-30-neon-watch-1.jpg?v=1798788428&width=800"]],
"crimson-speed":[["m13p2-31-crimson-speed-1.jpg?v=1798788428&width=800"]],
"blue-phantom":[["m13p2-36-blue-phantom-1.jpg?v=1798788428&width=800"]],
"twin-cannon":[["m13p2-37-twin-cannon-1.jpg?v=1798788428&width=800"]],
"pink-light":[["m13p2-38-pink-light-1.jpg?v=1798788428&width=800"]],
"wild-crown":[["m13p2-39-wild-crown-1.jpg?v=1798788428&width=800"]],
"azure-titan":[["m13p2-40-azure-titan-1.jpg?v=1798788428&width=800"]],
"polar-guard":[["m13p2-41-polar-guard-1.jpg?v=1798788428&width=800"]],
"ember-core":[["m13p2-42-ember-core-1.jpg?v=1798788428&width=800"]],
"single-eye":[["m13p2-43-single-eye-1.jpg?v=1798788429&width=800"]],
"copper-sentry":[["m13p2-44-copper-sentry-1.jpg?v=1798788428&width=800"]],
"ivory-veteran":[["m13p2-45-ivory-veteran-1.jpg?v=1798788428&width=800"]],
"frost-steel":[["m13p2-46-frost-steel-1.jpg?v=1798788428&width=800"]],
"golden-sight":[["m13p2-47-golden-sight-1.jpg?v=1798788428&width=800"]],
"azure-sight":[["m13p2-48-azure-sight-1.jpg?v=1798788428&width=800"]],
"polar-strike":[["m13p2-49-polar-strike-1.jpg?v=1798788428&width=800"]],
"green-reactor":[["m13p2-50-green-reactor-1.jpg?v=1798788428&width=800"]],
"golden-flight":[["m13p2-51-golden-flight-1.jpg?v=1798788428&width=800"]],
"tidal-runner":[["m13p2-52-tidal-runner-1.jpg?v=1798788428&width=800"]],
"bronze-regent":[["m13p2-53-bronze-regent-1.jpg?v=1798788428&width=800"]]
};function localName(r,i){
 const sets={spiral:[['Spiral effect','Efecto espiral'],['Standard','Estándar']],king:[['Four arms','Cuatro brazos'],['Flame effect','Efecto de fuego']],guardian:[['20 cm','20 cm'],['13 cm','13 cm']],'three-blades':[['Standard','Estándar'],['Violet effect','Efecto violeta']],flame:[['Hat & flames','Sombrero y llamas'],['Without hat','Sin sombrero']],'sun-blade':[['Standard','Estándar'],['Flame ring','Aro de fuego']],'solar-burst':[['Black and gold · Blue blast','Negro y dorado · Descarga azul']]};
 const vals=sets[r.key]?.[i];return vals?labApi.tr(vals[0],vals[1]):t('Standard','Estándar','Padrão');
} function optionsHTML(r){
 const options=localPics[r.key];
 if(!options)return "";
 style[r.key]=0;const label=localName(r,0);
 const credit='<div class="ls-credits"><span>'+label+'</span></div>';
 const buttons=options.length>1?'<div class="ls-opts" role="group" aria-label="'+t('Edition','Edición','Edição')+'">'+options.map((_,i)=>'<button type="button" aria-pressed="'+(!i)+'" data-local-view="'+i+'">'+localName(r,i)+'</button>').join('')+'</div>':'';
 return sign(r)+buttons+credit;
} function installLocal(root,r){
 const gallery=root.parentElement.querySelector('.ls-cover');if(!gallery)return;
 const lead=gallery.querySelector('.ls-art img');if(lead){lead.loading='eager';lead.alt=names(r)}
 gallery.addEventListener('click',event=>{
  const b=event.target.closest('[data-local-view]');if(!b)return;
  const i=Number(b.dataset.localView), v=localPics[r.key][i];
  if(!v)return;
  style[r.key]=i;root.dispatchEvent(new Event("local-style"));
  const img=gallery.querySelector('.ls-art img');img.src='https://nmx7ht-xp.myshopify.com/cdn/shop/files/'+v[0];img.alt=names(r)+' · '+localName(r,i);
  for(const btn of gallery.querySelectorAll('[data-local-view]'))btn.setAttribute('aria-pressed',String(btn===b));
  gallery.querySelector('.ls-credits span').textContent=localName(r,i);
 });
}
 const lab=studyBag();
  const media=r=>{
    const photo=r.concept?'https://nmx7ht-xp.myshopify.com/cdn/shop/files/'+localPics[r.key][0][0]:available(r)?.photo;
    if(photo){
      const src=String(photo).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
      return '<img src="'+src+'" alt="" decoding="async" loading="lazy">';
    }
    return '<span class="ls-pending"><span>'+line(r)+'</span><b>'+names(r)+'</b><span>'+pending()+'</span></span>';
  };
  const sign=r=>'<span class="ls-art">'+media(r)+'</span>';
  const icon='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><circle cx="10.4" cy="10.4" r="6.8"/><path d="m16 16 5 5"/></svg>';
  const memberLabel=q=>Number.isFinite(q?.memberPrice)?t("Member","Miembro","Membro")+" "+format(q.memberPrice):"";
  const memberTag=q=>memberLabel(q)?'<span class="member-hint">'+memberLabel(q)+'</span>':"";
  const priceTag=function simplePrice(r){
  const v=quote(r);if(!v)return '';
  const price=asPrice(r),k=10**decimals();
  const off=Math.round((v.regular-v.finalPrice)*k);
  const ref=off?'<s>'+format(v.regular)+'</s><b>−'+pctText(off,Math.round(v.regular*k),locale())+'</b>':'';
  return '<div class="ls-price"><strong>'+price+'</strong>'+ref+'<span>'+unitLabel()+'</span></div>'+memberTag(v);
};
  let query="",family="";
  function compact(el,r){
 const desc=el.querySelector('button.card .desc'),tile=el.querySelector('.tile');
 if(!desc||!tile)return;
 const name=names(r),q=quote(r),k=10**decimals();
 const price=Number.isFinite(q?.finalPrice)&&q.finalPrice>0?format(q.finalPrice):"";
 const before=price&&Number.isFinite(q.regular)&&Math.round(q.regular*k)>Math.round(q.finalPrice*k)?format(q.regular):"";
 desc.innerHTML='<strong>'+name+'</strong><span class="lp-unit">'+(before?'<s>'+before+'</s>':'')+price+'</span>'+memberTag(q);
 const open=el.querySelector('button.card'),photo=open.querySelector('.picture img');
 const spoken=before?t("Was","Antes","De")+" "+before+" · "+t("Now","Ahora","Por")+" "+price:price;
 open.setAttribute('aria-label',[name,spoken,memberLabel(q)].filter(Boolean).join(" · "));
 if(photo){photo.loading=r.number<=4?'eager':'lazy';photo.alt='';photo.setAttribute('decoding','async')}
 const oldButton=tile.querySelector('button.cta');
 const options=r.key==='infinity'||localPics[r.key]?.length>1;
 const label=options?t("Choose style","Elegir estilo","Escolher estilo"):t("Add to bag","Agregar a la bolsa","Adicionar à sacola");
 if(r.concept){
    const quick=typeof lab!=='undefined'&&!options&&r.key!=='instinct'&&!!price;
    const wording=quick?label:options?label:t('View details','Ver detalles','Ver detalhes');
    tile.innerHTML='<button type="button" class="cta wide" '+(quick?'data-quick-leg="':'data-ls-view="')+r.key+'" aria-label="'+wording+' · '+name+'">'+(quick?'+ ':'')+wording+'</button>';
 }else if(oldButton){
    tile.replaceChildren(oldButton);
    const label0=oldButton.hasAttribute('data-add')?'+ '+label:options?label:oldButton.textContent.trim();
    oldButton.textContent=label0;
    oldButton.setAttribute('aria-label',label0+' · '+name);
 }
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
    const originals=new Map(),other=[];
    for(const el of cards){
      const r=catalog.find(r=>!r.concept&&available(r)?.element===el);
      if(r)originals.set(r.key,el);else other.push(el);
    }
    const all=catalog.flatMap(r=>{
      const el=r.concept?candidate(r):originals.get(r.key);
      if(!el)return [];
      el.dataset.lsKey=r.key;compact(el,r);
      return [{r,el}];
    });
    const field=document.createElement("div");
    field.className="ls-find";
    const prompt=t("Search Legends by name","Buscar leyendas por nombre","Buscar lendas por nome");
    const clear=t("Clear search","Borrar búsqueda","Limpar busca");
    field.innerHTML='<form role="search" data-legends-submit class="ls-input" autocomplete="off" aria-label="'+label()+'">'+
      '<input type="search" enterkeyhint="search" autocorrect="off" maxlength="62" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="'+prompt+'" placeholder="'+t("Search","Buscar","Buscar")+'">'+
      '<button type="button" aria-label="'+clear+'" hidden>×</button><button type="submit" aria-label="'+t("Search","Buscar","Buscar")+'" title="'+t("Search","Buscar","Buscar")+'">'+icon+'</button></form><span role="status" aria-live="polite" aria-atomic="true" class="ls-summary"></span>';
    const input=field.querySelector("input"),cancel=field.querySelector("button[type=button]"),summary=field.querySelector(".ls-summary");
    const empty=document.createElement("div");empty.className="ls-none";
    empty.innerHTML='<strong>'+t("No Legends found","No hay coincidencias","Nenhuma lenda encontrada")+'</strong>'+
      '<span>'+t("Try a shorter name or search for a series.","Prueba con un nombre más corto o busca una serie.","Tente um nome mais curto ou procure uma série.")+'</span>'+
      '<button type="button">'+t("Show all","Mostrar todo","Mostrar tudo")+'</button>';
    const heading=section.querySelector(".shelf-heading");
    const deal=document.createElement("span");
    deal.className="ls-deal";
    deal.innerHTML="<b>"+t("50% off","−50%","−50%")+"</b> "+t("2nd & 3rd","2.ª y 3.ª","2ª e 3ª");
    deal.setAttribute("aria-label",t("50% off the second and third figures in eligible sets","50% de descuento en la segunda y tercera figura de los sets participantes","50% de desconto na segunda e terceira figuras em conjuntos elegíveis"));
    heading.querySelector("h2").after(deal,field);
    field.after(summary);
    row.after(empty);
 input.value=query;
    const pickSeries=(function studioFind(){
 const readyRows=catalog.filter(ready);
 const button=(group,label,n)=>'<button type="button" data-p2-group="'+group+'" aria-pressed="false">'+label+'<span>'+n+'</span></button>';
 const chips=document.createElement('div');
 chips.className='pv-rail';
 chips.setAttribute('role','group');
 chips.setAttribute('aria-label',t('Filter by series','Filtrar por serie','Filtrar por série'));
 const groups=Array.from(new Set(readyRows.map(x=>x.group)));
 chips.innerHTML=button('',t('All','Todas','Todas'),readyRows.length+other.length)+groups.map(g=>{
   const items=readyRows.filter(x=>x.group===g);return button(g,items[0].series[locale()],items.length);
 }).join('');
 row.before(chips);
 const pick=g=>{
  for(const b of chips.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.p2Group===g&&!input.value));
 };
 pick(family);
 chips.addEventListener('click',event=>{
  const b=event.target.closest('button[data-p2-group]');if(!b)return;
  family=b.dataset.p2Group;
  input.value='';update();pick(family);
  if(b.scrollIntoView)b.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 return pick;
})();
    function update(first=false){
      query=input.value;
      const pool=family?all.filter(({r})=>r.group===family):all;
      const filtered=query.trim()?pool.map(({r,el})=>({el,rank:match(r,query,fold)}))
        .filter(x=>x.rank).sort((a,b)=>b.rank-a.rank).map(x=>x.el):pool.map(x=>x.el);
      if(!query.trim()&&!family)filtered.push(...other);
      const kit=query.trim()&&!family&&labApi.kitResult?.(query);
      if(kit){
        if(kit.dataset.kitHit==="series")filtered.push(kit);
        else filtered.unshift(kit);
      }
      cancel.hidden=!query;
      heading.classList.toggle("ls-has-query",!!query);
      empty.hidden=filtered.length>0;
      summary.textContent=query.trim()?filtered.length+" / "+(all.length+other.length+Number(!!kit&&!kit.hasAttribute("data-preview-legend"))):"";
      row.hidden=!empty.hidden;
      if(first)cards.splice(0,cards.length,...filtered);
      else{row.replaceChildren(...filtered);row.scrollLeft=0;measure()}
      return filtered.length;
    }
    function reset(){input.value="";family="";pickSeries(family);update();input.focus({preventScroll:true})}
    cancel.onclick=empty.querySelector("button").onclick=reset;
    (function bindSubmittedSearch({input, cancel, row, empty, apply, reset, previous, after}) {
 const form=input.form;
 const submit=form.querySelector('button[type=submit]');
 let composing=false, suppressNative=false, fromKey=null, applying=false;
 const enter=e=>e.key==='Enter'||e.key==='Search'||e.code==='NumpadEnter'||e.keyCode===13;
 function request(event){
   // One deliberate press can generate keydown, an implicit click and submit.
   // Prevent the implicit action. Explicit repeat presses need no timer or new input.
   if(event.repeat||applying){suppressNative=true;return}
   suppressNative=true;fromKey=event;
   try{
     if(typeof form.requestSubmit==='function')form.requestSubmit(submit);
     else submit.click();
   }finally{fromKey=null}
 }
 input.addEventListener('compositionstart',()=>{composing=true;suppressNative=false});
 input.addEventListener('compositionend',()=>{composing=false});
 input.addEventListener('input',()=>{
   // A draft only affects whether the clear control is available.
   cancel.hidden=!input.value&&!previous();
 });
 form.addEventListener('keydown',event=>{
   if(event.target!==input&&event.target!==submit)return;
   if(composing||event.isComposing||event.keyCode===229){
     if(enter(event))suppressNative=true;
     return;
   }
   if(enter(event)){
     event.preventDefault();
     event.stopPropagation();
     request(event);
     return;
   }
   if(event.target!==input)return;
   if(event.key==='Escape'&&(input.value||previous())){
     event.preventDefault();event.stopPropagation();reset();
   }else if(event.key==='ArrowDown'&&input.value.trim()===previous().trim()){
     event.preventDefault();
     (row.querySelector('button.card')||empty.querySelector('button'))?.focus();
   }
 });
 form.addEventListener('keyup',e=>{if(enter(e)||e.keyCode===229)suppressNative=false});
 submit.addEventListener('pointerdown',()=>{suppressNative=false});
 submit.addEventListener('click',e=>{if(!fromKey&&!composing&&e.detail>0)suppressNative=false});
 input.addEventListener('focus',()=>{suppressNative=false});
 form.addEventListener('submit',event=>{
   event.preventDefault();event.stopPropagation();
   if(composing||event.isComposing||applying||(suppressNative&&!fromKey))return;
   // Keep the spelling as entered. Only the local filter uses the trimmed text.
   const raw=input.value,clean=raw.trim();
   if(!clean)return;
   const intentional=fromKey?fromKey.isTrusted===true:event.isTrusted===true;
   applying=true;
   try{
     input.value=clean;
     const results=apply();
     // Runs once per accepted submit, after the shelf is updated. Drafts, clearing,
     // opening a result and series changes never reach this hook.
     if(after&&intentional)try{after(raw,results)}catch{}
   }finally{applying=false}
 });
})({input,cancel,row,empty,reset,previous:()=>query,apply(){family="";pickSeries(family);return update()},
      after:(raw,results)=>labApi.searchDemand?.(raw,results)});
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
    const html='<div class="gallery ls-cover"><p class="ls-intro">'+r.story[locale()]+'</p>'+optionsHTML(r)+'</div>'+
      '<div class="inner product ls-product"><small>'+line(r)+'</small><h2 id="panel-title">'+names(r)+'</h2>'+
      '<div class="ls-note">'+priceTag(r)+'</div>'+
      '<section class="spec"><h3>'+t("Details","Detalles","Detalhes")+'</h3><dl><div><dt>'+t("Series","Serie","Série")+
      '</dt><dd>'+line(r)+'</dd></div><div><dt>'+t("Photo","Foto","Foto")+'</dt><dd>'+(r.key==='instinct'?pending():t('Selected edition','Edición elegida','Edição selecionada'))+'</dd></div></dl></section>'+
      '<div class="actions"></div></div>';
    const root=showDesign(r,html);
    if(root){
      installLocal(root,r);related(r,root);
      lab.tally('open',['new-legend-'+r.key]);try{labApi.openingStats?.('detail')}catch{}
    }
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
    if(!others.length&&!r.concept)return;
    const block=document.createElement("section");
    block.className="ls-related"+(!others.length?" lp-none":"");
    const title=t("More from","Más de","Mais de")+" "+line(r);
    block.setAttribute("aria-label",title);
    const team=t("Your selection","Tu selección","Sua seleção");
    const action=t("Add","Agregar","Adicionar");
    const next=t("Next","Siguiente","Próximo"),prev=t("Previous","Anterior","Anterior");
    const range=t("First figure at its sale price. Half off figures 2 and 3.","La primera al precio de oferta. La segunda y tercera a mitad de precio.","A primeira pelo preço promocional. A segunda e a terceira pela metade.");
    const selectOne=t("Choose 1 figure above to compare characters.","Elige 1 figura arriba para comparar personajes.","Escolha 1 figura acima para comparar personagens.");
    const canMix=!!calc([r],quote,decimals());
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
      if(!railBox.firstElementChild)return;const max=railBox.scrollWidth-railBox.clientWidth;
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
      const comparing=!!result&&["concept","review","details","separate"].includes(mode);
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
        b.hidden=tag.hidden=packActive||!result||!price||!ready(x)||x.key==="instinct";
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
      (function selection(){
  if(!result)return;
  const labelAdd=t("Add to bag","Agregar a la bolsa","Adicionar à sacola");
  const remove=t("Remove","Quitar","Remover");
  const blocked=chosen.some(v=>v.key==="instinct");
  const sum=amount(result.total),caption=plural(chosen.length);
  go.disabled=blocked;
  const text=blocked?t("Edition pending","Edición por confirmar","Edição a confirmar"):labelAdd;
  const memberTotal=!blocked&&!result.member&&Number.isFinite(quote(chosen[0])?.memberPrice)
    ?t("Member","Miembro","Membro")+" "+amount(result.total-Math.floor((result.regularTotal-result.half)*5/100)):"";
  go.innerHTML='<span><b>'+text+'</b><small>'+caption+'</small></span><strong>'+sum+(memberTotal?'<small class="member-hint">'+memberTotal+'</small>':'')+'</strong>';
  go.setAttribute("aria-label",[text,caption,chosen.map(names).join(" + "),sum,memberTotal].filter(Boolean).join(" · "));
  note.textContent=blocked?t("The silver-haired edition is not confirmed.","La edición de pelo plateado está por confirmar.","A edição de cabelo prateado não foi confirmada."):
     t("Your bag applies the best eligible offer automatically.","Tu bolsa aplica la mejor oferta disponible automáticamente.","A melhor oferta válida é aplicada automaticamente na sacola.");
  const edition=row=>{
    const v=available(row),choice=v?.p.choices?.find(c=>c.code===v.code);
    const hint=row.concept?(localPics[row.key]?.length>1?localName(row,style[row.key]??0):''):choice?.label?.[['en','es','pt'][locale()]];
    return hint?'<span class="lp-variant">'+hint+'</span>':'';
  };
  summary.innerHTML=chosen.map((row,i)=>'<div class="lp-figure"><span>'+(i+1)+' · '+names(row)+(i?' <em>−50%</em>':'')+edition(row)+'</span>'+
      '<strong>'+(i?'<s>'+amount(result.singles[i])+'</s>':'')+amount(result.amounts[i])+'</strong>'+
      (chosen.length>1?'<button type="button" data-ls-remove="'+row.key+'" aria-label="'+remove+' · '+names(row)+'">×</button>':'')+'</div>').join("")+
    lab.receipt(result,true)+
    (full?'<div class="ls-swap">'+[1,2].map(i=>'<button type="button" aria-pressed="'+(slot===i)+'" data-ls-swap="'+i+'">'+change(i)+'</button>').join("")+'</div>':"");
  block.querySelector('[data-ls-clear]').hidden=chosen.length===1&&chosen[0]===r;
})();
    }
    go.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(go.hidden||go.disabled||!go.isConnected)return;
      go.disabled=true;
      if(!lab.add(chosen)){
        go.disabled=false;
        note.textContent=t("Check your selections or remove an item from your bag.","Revisa tu selección o quita un artículo de tu bolsa.","Confira sua seleção ou remova um item da sacola.");
      }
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
    root.addEventListener("local-style",draw);if(orderPack)new MutationObserver(draw).observe(orderPack,{attributes:true,attributeFilter:["hidden"]});
    draw();
  }
  return {lab,shelf,view,remember:()=>rememberStyle?.(),related:(key,root)=>related(index.get(key),root),get:key=>index.get(key),clear:()=>{query="";family=""}};
}),(function legendRoster(){return [
{"key":"infinity","group":"veil","concept":false,"number":1,"names":["Infinity Sorcerer","Hechicero Infinito","Feiticeiro Infinito"],"story":[],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":["gojo sensei","gojo saturo","gojo saturo black","gojo ojos vendados"],"aliases":"satoru gojo infinite honored blindfold vendas gafas oculos gray grey black espiral red jjk jujutsu kaisen"},
{"key":"solar","group":"sun","concept":false,"number":2,"names":["Solar Striker","Guerrero Solar","Guerreiro Solar"],"story":[],"series":["Solar Strikers","Guerreros solares","Guerreiros solares"],"phrases":["goku super sayayin","goku super saiyajin","goku ssj1","kakaroto"],"aliases":"goku son kakarot ssj super saiyan golden fighter martial dragon ball dbz super"},
{"key":"captain","group":"tide","concept":true,"number":3,"names":["Straw Captain","Capitán de Paja","Capitão de Palha"],"story":["One foot on the rail, eyes on the next island.","Un pie en la borda y la vista en la siguiente isla.","Um pé na amurada e os olhos na próxima ilha."],"series":["Grand Tide","Gran Marea","Grande Maré"],"phrases":["luffy sombero de paja","luffy sombrero de paja","luffy chapeu de palha"],"aliases":"monkey d luffy straw hat pirata pirate one piece strawberry captain"},
{"key":"spiral","group":"storm","concept":true,"number":4,"names":["Spiral Runner","Corredor Espiral","Corredor Espiral"],"story":["A sprint across the rooftops ends in a spiral of wind.","Una carrera por los tejados termina en un remolino de viento.","Uma corrida pelos telhados termina num redemoinho de vento."],"series":["Spiral Force","Fuerza espiral","Força espiral"],"phrases":[],"aliases":"naruto uzumaki rasengan ninja naruto shippuden"},
{"key":"apex","group":"sky","concept":false,"number":5,"names":["Apex Vanguard","Vanguardia Apex","Vanguarda Apex"],"story":[],"series":["Skybound","Alto vuelo","Nas alturas"],"phrases":["invincible series"],"aliases":"mark grayson indestructible caped hero capa invincible invencible invencivel"},
{"key":"three-blades","group":"tide","concept":true,"number":6,"names":["Three Blades","Tres Espadas","Três Espadas"],"story":["Three blades, one clean arc above the deck.","Tres espadas dibujan un solo arco sobre la cubierta.","Três espadas traçam um único arco sobre o convés."],"series":["Grand Tide","Gran Marea","Grande Maré"],"phrases":[],"aliases":"roronoa zoro zorro swordsman espadachin espadachim one piece"},
{"key":"king","group":"veil","concept":true,"number":7,"names":["Cursed King","Rey Maldito","Rei Amaldiçoado"],"story":["Four sharp points crown the rival who rules the ruins.","Cuatro puntas coronan al rival que domina las ruinas.","Quatro pontas coroam o rival que domina as ruínas."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":[],"aliases":"ryomen sukuna king of curses jjk jujutsu kaisen"},
{"key":"summoner","group":"veil","concept":false,"number":8,"names":["Shadow Summoner","Invocador Sombra","Invocador das Sombras"],"story":[],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":[],"aliases":"megumi fushiguro megumifushig dark uniform jjk jujutsu kaisen"},
{"key":"sun-blade","group":"ember","concept":true,"number":9,"names":["Sun Blade","Filo Solar","Lâmina Solar"],"story":["A bright trail follows every sweep of the blade.","Cada tajo deja una estela de luz.","Cada golpe deixa um rastro de luz."],"series":["Ember Blades","Filos de brasa","Lâminas em brasa"],"phrases":[],"aliases":"tanjiro kamado demon slayer kimetsu no yaiba"},
{"key":"hunter","group":"night","concept":true,"number":10,"names":["Shadow Hunter","Cazador de Sombras","Caçador de Sombras"],"story":["A pair of blades glints just before the lights go out.","Dos hojas brillan justo antes del apagón.","Duas lâminas brilham antes de as luzes se apagarem."],"series":["Nightfall","Caída de la noche","Anoitecer"],"phrases":[],"aliases":"sung jin woo jinwoo son gin wu solo leveling"},
{"key":"rival","group":"storm","concept":true,"number":11,"names":["Storm Rival","Rival del Trueno","Rival do Trovão"],"story":["A flash of lightning answers the runner’s whirlwind.","Un relámpago responde al torbellino del corredor.","Um raio responde ao redemoinho do corredor."],"series":["Spiral Force","Fuerza espiral","Força espiral"],"phrases":[],"aliases":"sasuke uchiha chidori ninja naruto shippuden"},
{"key":"commander","group":"sky","concept":true,"number":12,"names":["Sky Commander","Comandante del Cielo","Comandante do Céu"],"story":["The commander dives from the clouds, cape streaming behind.","El comandante baja en picada, con la capa al viento.","O comandante mergulha das nuvens com a capa ao vento."],"series":["Skybound","Alto vuelo","Nas alturas"],"phrases":["invincible series"],"aliases":"omni man omniman nolan grayson invincible invencible invencivel"},
{"key":"silent","group":"veil","concept":true,"number":13,"names":["Silent Hunter","Cazador Silencioso","Caçador Silencioso"],"story":["The quietest hunter gets the first move.","El cazador más sigiloso da el primer paso.","O caçador mais silencioso faz o primeiro movimento."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":[],"aliases":"toji fushiguro sorcerer killer jjk jujutsu kaisen"},
{"key":"solar-burst","group":"sun","concept":true,"names":["Solar Burst","Estallido Solar","Explosão Solar"],"story":["Black hair and an orange suit frame the blue energy blast.","Cabello negro, traje naranja y una descarga de energía azul.","Cabelo preto, traje laranja e uma rajada de energia azul."],"series":["Solar Strikers","Guerreros solares","Guerreiros solares"],"aliases":"goku kamehameha black hair blast dragon ball dbz","phrases":[],"number":14},
{"key":"navigator","group":"tide","concept":true,"number":15,"names":["Navigator","Navegante","Navegante"],"story":["She reads a storm before the first wave hits.","Lee la tormenta antes de que llegue la primera ola.","Ela lê a tempestade antes da primeira onda."],"series":["Grand Tide","Gran Marea","Grande Maré"],"phrases":[],"aliases":"nami navigator weather one piece"},
{"key":"guardian","group":"veil","concept":true,"number":16,"names":["Wheel Guardian","Guardián del Aro","Guardião do Aro"],"story":["With each turn of the wheel the guardian learns a new defense.","Con cada giro del aro aprende una nueva defensa.","A cada volta do aro o guardião aprende uma nova defesa."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":[],"aliases":"mahoraga divine general shikigami jjk jujutsu kaisen"},
{"key":"flame","group":"tide","concept":true,"number":17,"names":["Flame Captain","Capitán de Fuego","Capitão de Fogo"],"story":["A burst of fire cuts through the sea mist.","Una ráfaga de fuego atraviesa la bruma marina.","Uma rajada de fogo atravessa a névoa do mar."],"series":["Grand Tide","Gran Marea","Grande Maré"],"phrases":[],"aliases":"portgas d ace fire fist flame one piece"},
{"key":"frost","group":"ember","concept":true,"number":18,"names":["Frost Rival","Rival de Hielo","Rival de Gelo"],"story":["The challenger holds steady as sparks scatter across the ice.","El rival se planta firme mientras las chispas cruzan el hielo.","O rival se firma enquanto faíscas cruzam o gelo."],"series":["Ember Blades","Filos de brasa","Lâminas em brasa"],"phrases":[],"aliases":"akaza demon slayer kimetsu no yaiba"},
{"key":"hammer","group":"veil","concept":true,"number":19,"names":["Hammer Striker","Martillo Relámpago","Martelo Relâmpago"],"story":["One precise swing sends a tremor down the street.","Un golpe preciso hace temblar toda la calle.","Uma batida certeira faz a rua inteira tremer."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":[],"aliases":"nobara kugisaki nobarakugi jjk jujutsu kaisen"},
{"key":"psychic","group":"dusk","concept":true,"number":20,"names":["Mind Weaver","Tejedora Mental","Tecelã Mental"],"story":["An invisible thread pulls the whole scene into orbit.","Un hilo invisible pone la escena entera en órbita.","Um fio invisível coloca a cena inteira em órbita."],"series":["After Midnight","Tras la medianoche","Após a meia-noite"],"phrases":[],"aliases":"momo ayase ayasemomo psychic dandadan dan da dan"},
{"key":"conqueror","group":"sky","concept":true,"number":21,"names":["Iron Conqueror","Conquistador de Hierro","Conquistador de Ferro"],"story":["The veteran meets his rival high above the city.","El veterano se enfrenta a su rival por encima de la ciudad.","O veterano encara o rival bem acima da cidade."],"series":["Skybound","Alto vuelo","Nas alturas"],"phrases":["invincible series"],"aliases":"conquest conqueror invincible invencible invencivel"},
{"key":"night","group":"dusk","concept":true,"number":22,"names":["Night Chaser","Cazador Nocturno","Caçador Noturno"],"story":["Even the last train can’t outrun this midnight sprinter.","Ni el último tren alcanza a este velocista de medianoche.","Nem o último trem acompanha este corredor da meia-noite."],"series":["After Midnight","Tras la medianoche","Após a meia-noite"],"phrases":[],"aliases":"okarun ken takakura dantalian dandadan dan da dan"},
{"key":"monarch","group":"night","concept":true,"number":23,"names":["Shadow Hunter · Eclipse","Cazador de Sombras · Eclipse","Caçador de Sombras · Eclipse"],"story":["An alternate design for the hunter, under a violet eclipse.","Otro diseño del cazador bajo un eclipse violeta.","Outro visual do caçador sob um eclipse violeta."],"series":["Nightfall","Caída de la noche","Anoitecer"],"phrases":[],"aliases":"sung jinwoo jin woo deluxe monarch solo leveling"},
{"key":"vessel","group":"veil","concept":true,"number":24,"names":["Vessel","Receptáculo","Receptáculo"],"story":["Two wills fight for control of a single strike.","Dos voluntades se disputan el control de un solo golpe.","Duas vontades disputam o controle de um só golpe."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"phrases":[],"aliases":"yuji itadori sukuna mode vessel sorcerer jjk jujutsu kaisen"},
{"key":"pocket","group":"pocket","concept":false,"number":25,"names":["Pocket Striker","Striker Compacto","Lutador de Bolso"],"story":[],"series":["Pocket Series","Serie de bolsillo","Série de bolso"],"phrases":["pocket figures"],"aliases":"compact mini mini"},
{"key":"storm-fire","group":"storm","concept":true,"names":["Storm Rival · Inferno","Rival Tormenta · Inferno","Rival da Tormenta · Inferno"],"story":["A violet guard rises around the swordsman as his fireball takes shape.","Una defensa violeta rodea al espadachín mientras forma una bola de fuego.","Uma defesa violeta surge ao redor do espadachim junto à bola de fogo."],"series":["Spiral Force","Fuerza espiral","Força espiral"],"aliases":"sasuke susanoo fireball bola de fuego naruto","phrases":[],"number":26},
{"key":"after-class","group":"dusk","concept":true,"names":["Night Chaser · After Class","Cazador Nocturno · Colegial","Caçador Noturno · Colegial"],"story":["Round glasses and a buttoned school jacket mark his everyday form.","Lentes redondos y uniforme escolar en su forma cotidiana.","Óculos redondos e uniforme escolar na versão do dia a dia."],"series":["After Midnight","Tras la medianoche","Após a meia-noite"],"aliases":"okarun supernatural dandadan ken takakura glasses lentes student estudante","phrases":[],"number":27},
{"key":"white-king","group":"veil","concept":true,"names":["Ivory King","Rey de Marfil","Rei de Marfim"],"story":["White wraps and a dark sash set off the black facial markings.","Túnica blanca y faja oscura que resaltan las marcas del rostro.","Túnica branca e faixa escura destacam as marcas no rosto."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"white sukuna jujutsu kaisen jjk rey blanco","phrases":[],"number":28},
{"key":"sky-regent","group":"sky","concept":true,"names":["Sky Regent","Regente Celeste","Regente Celeste"],"story":["A scarlet chest crest and boots stand out against deep blue armor.","Emblema y botas escarlata sobre una armadura azul intenso.","Emblema e botas vermelhos sobre uma armadura azul intensa."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"superomni omni man omniman invincible invencible invincible invencible invencivel","phrases":[],"number":29},
{"key":"midnight-mic","group":"arcade","concept":true,"names":["Midnight Mic","Oso de Medianoche","Urso da Meia-Noite"],"story":["The brown bear takes the mic in a black bow tie and top hat. One bear.","El oso café toma el micrófono con moño negro y sombrero de copa. Un oso.","O urso marrom pega o microfone com gravata borboleta preta e cartola. Um urso."],"series":["After Hours","Turno de noche","Turno da noite"],"aliases":"freddy fazbear oso bear mic microfono fnaf five nights","phrases":[],"number":30},
{"key":"ash-king","group":"veil","concept":true,"names":["Ash King","Rey Ceniza","Rei das Cinzas"],"story":["An ash-grey robe crosses the chest above a wide black belt.","Túnica gris ceniza cruzada sobre un cinturón negro ancho.","Túnica cinza cruzada sobre um cinto preto largo."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"grey gray gary sukuna ash jujutsu kaisen jjk","phrases":[],"number":31},
{"key":"solstice","group":"sky","concept":true,"names":["Solstice","Solsticio","Solstício"],"story":["A long gold cape trails behind blue armor and a yellow visor.","Una capa dorada cae detrás de la armadura azul y el visor amarillo.","Uma capa dourada cai sobre a armadura azul e o visor amarelo."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark yellow cape guardian prime 1 invincible invencible invencivel","phrases":[],"number":32},
{"key":"cupcake","group":"arcade","concept":true,"names":["Cupcake Chime","Campana Dulce","Sino Doce"],"story":["The yellow bird poses with a pink cupcake. One bird.","El ave amarilla posa con un pastelito rosa. Un ave.","A ave amarela posa com um bolinho rosa. Uma ave."],"series":["After Hours","Turno de noche","Turno da noite"],"aliases":"chica chicken cupcake ave pollo pastelito fnaf five nights","phrases":[],"number":33},
{"key":"ink-king","group":"veil","concept":true,"names":["Ink King","Rey de Tinta","Rei de Tinta"],"story":["Black markings run from the face across the exposed chest and arms.","Las marcas negras se extienden del rostro al pecho y los brazos.","As marcas pretas vão do rosto ao peito e aos braços."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"baoyi baiyi sukuna tattoo jujutsu kaisen jjk","phrases":[],"number":34},
{"key":"blue-eclipse","group":"sky","concept":true,"names":["Blue Eclipse","Eclipse Azul","Eclipse Azul"],"story":["Cobalt cape and gauntlets, black torso and dark glasses.","Capa y guantes azul cobalto, torso negro y lentes oscuros.","Capa e luvas azul-cobalto, torso preto e óculos escuros."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark blue black suit guardian prime 2 invincible invencible invencivel","phrases":[],"number":35},
{"key":"night-watch","group":"arcade","concept":true,"names":["Night Watch","Vigía Nocturno","Vigia Noturno"],"story":["A violet cap, black tie and matching uniform for the last shift of the night.","Gorra violeta, corbata negra y uniforme a juego para el turno de madrugada.","Boné violeta, gravata preta e uniforme combinando para o turno da madrugada."],"series":["After Hours","Turno de noche","Turno da noite"],"aliases":"purple night guard security guard vigilante guardia morado afton fnaf five nights","phrases":[],"number":36},
{"key":"jade-spear","group":"veil","concept":true,"names":["Jade Blade","Filo Jade","Lâmina de Jade"],"story":["A green-haired fighter in black rests a long blade at an angle.","Cabello verde, traje negro y una espada larga en diagonal.","Cabelo verde, roupa preta e uma espada longa na diagonal."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"maki zenin makizenin jujutsu kaisen jjk","phrases":[],"number":37},
{"key":"wild-gauntlet","group":"sky","concept":true,"names":["Wild Gauntlet","Guantelete Salvaje","Manopla Selvagem"],"story":["A red visor and olive forearms break up the yellow and black suit.","Visor rojo y antebrazos verde oliva sobre el traje amarillo y negro.","Visor vermelho e antebraços verde-oliva sobre o traje amarelo e preto."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"undying warrior mark invincible invencible invencivel","phrases":[],"number":38},
{"key":"ratio","group":"veil","concept":true,"names":["Ratio Fighter","Guerrero de Proporción","Guerreiro da Proporção"],"story":["A blond fighter in blue with a patterned tie and grey trousers.","Guerrero rubio con camisa azul, corbata estampada y pantalón gris.","Guerreiro loiro de camisa azul, gravata estampada e calça cinza."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"nanami kento nanamikento jujutsu kaisen jjk","phrases":[],"number":39},
{"key":"daybreak","group":"sky","concept":true,"names":["Daybreak","Alba","Aurora"],"story":["Blue shoulder plates, an open face and a bright yellow cape.","Hombreras azules, rostro descubierto y capa amarilla.","Ombreiras azuis, rosto descoberto e capa amarela."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark unmasked guardian invincible invencible invencivel","phrases":[],"number":40},
{"key":"volcanic","group":"veil","concept":true,"names":["Volcanic","Volcánico","Vulcânico"],"story":["A spotted yellow mantle sits above a dark suit and red boots.","Capa amarilla con manchas, traje oscuro y botas rojas.","Manto amarelo com manchas, traje escuro e botas vermelhas."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"jogo fire jogofire jujutsu kaisen jjk","phrases":[],"number":41},
{"key":"onyx-sun","group":"sky","concept":true,"names":["Onyx Sun","Sol de Ónix","Sol de Ônix"],"story":["A black suit with a gold chest panel, cape and boots.","Traje negro con peto, capa y botas doradas.","Traje preto com peitoral, capa e botas douradas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark black yellow by shadow guardian invincible invencible invencivel","phrases":[],"number":42},
{"key":"cursed-bond","group":"veil","concept":true,"names":["Cursed Bond","Vínculo Maldito","Laço Maldito"],"story":["A white jacket, a drawn katana and a spirit framed by violet energy.","Chaqueta blanca, katana desenvainada y un espíritu rodeado de energía violeta.","Jaqueta branca, katana em punho e um espírito cercado de energia violeta."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"yuuta cursed rika yuta okkotsu rika orimoto jujutsu kaisen jjk","phrases":[],"number":43},
{"key":"scarlet-watch","group":"sky","concept":true,"names":["Scarlet Watch","Guardia Escarlata","Guarda Escarlata"],"story":["White shoulder plates and boots contrast with the scarlet visor and cape.","Hombreras y botas blancas con visor y capa escarlata.","Ombreiras e botas brancas com visor e capa vermelhos."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark red white classic guardian invincible invencible invencivel","phrases":[],"number":44},
{"key":"snow-fang","group":"veil","concept":true,"names":["Snow Fang","Colmillo de Nieve","Presa de Neve"],"story":["The white wolf with red markings and yellow eyes. One wolf in this selection.","El lobo blanco con marcas rojas y ojos amarillos. Esta opción es de un solo lobo.","O lobo branco com marcas vermelhas e olhos amarelos. Esta opção é de um único lobo."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"shiroi dog divine dogs megumi jjk jujutsu kaisen perro lobo blanco","phrases":[],"number":45},
{"key":"sun-mask","group":"sky","concept":true,"names":["Sun Mask","Máscara Solar","Máscara Solar"],"story":["A full blue mask tops a yellow suit with blue boots and gloves.","Máscara azul completa, traje amarillo, botas y guantes azules.","Máscara azul fechada, traje amarelo, botas e luvas azuis."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark masked defender invincible invencible invencivel","phrases":[],"number":46},
{"key":"shadow-fang","group":"veil","concept":true,"names":["Shadow Fang","Colmillo de Sombra","Presa das Sombras"],"story":["The black wolf with a red brow marking and yellow eyes. One wolf in this selection.","El lobo negro con marca roja en la frente y ojos amarillos. Esta opción es de un solo lobo.","O lobo preto com uma marca vermelha na testa e olhos amarelos. Esta opção é de um único lobo."],"series":["Veil Breakers","Ruptura del velo","Ruptura do Véu"],"aliases":"kuroi dog divine dogs megumi jjk jujutsu kaisen perro lobo negro","phrases":[],"number":47},
{"key":"red-sight","group":"sky","concept":true,"names":["Crimson Sight","Mirada Carmesí","Olhar Carmesim"],"story":["Red accents trace the eyes and chest of the masked blue and gold suit.","Detalles rojos en los ojos y el pecho del traje azul y dorado.","Detalhes vermelhos nos olhos e no peito do traje azul e dourado."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark crimson mask guardian invincible invencible invencivel","phrases":[],"number":48},
{"key":"night-orbit","group":"sky","concept":true,"names":["Night Orbit","Órbita Nocturna","Órbita Noturna"],"story":["A dark faceplate blends into a black and electric blue suit.","Máscara oscura y traje negro con detalles en azul eléctrico.","Máscara escura e traje preto com detalhes em azul elétrico."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark dark realm champion invincible invencible invencivel","phrases":[],"number":49},
{"key":"razor-crest","group":"sky","concept":true,"names":["Razor Crest","Cresta Azul","Crista Azul"],"story":["A sharp mohawk rises over a two-tone blue and black uniform.","Una cresta afilada corona el uniforme azul y negro.","Um moicano pontudo completa o uniforme azul e preto."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark mohawk warrior invincible invencible invencivel","phrases":[],"number":50},
{"key":"rush","group":"sky","concept":true,"names":["Rush","Impulso","Impulso"],"story":["Short sleeves and a yellow chest panel define this training look.","Mangas cortas y un panel amarillo en el pecho en esta versión de entrenamiento.","Mangas curtas e um painel amarelo no peito nesta versão de treino."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark athletic guardian invincible invencible invencivel","phrases":[],"number":51},
{"key":"ivory-shade","group":"sky","concept":true,"names":["Ivory Shade","Sombra Marfil","Sombra Marfim"],"story":["A dark visor, sleeveless tunic and white boots give this fighter a clean outline.","Visor oscuro, túnica sin mangas y botas blancas.","Visor escuro, túnica sem mangas e botas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark captive warrior invincible invencible invencivel","phrases":[],"number":52},
{"key":"hooded-blue","group":"sky","concept":true,"names":["Blue Hood","Capucha Azul","Capuz Azul"],"story":["A blue hood and black eye band frame the bright blue chest plate.","Capucha y peto azules con una banda negra sobre los ojos.","Capuz e peitoral azuis com uma faixa preta sobre os olhos."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark hooded guardian invincible invencible invencivel","phrases":[],"number":53},
{"key":"classic-flight","group":"sky","concept":true,"names":["First Flight","Primer Vuelo","Primeiro Voo"],"story":["The classic blue and yellow suit with fitted goggles and no cape.","Traje clásico azul y amarillo con lentes ajustados y sin capa.","Traje clássico azul e amarelo com óculos justos e sem capa."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark vintage defender invincible invencible invencivel","phrases":[],"number":54},
{"key":"polar-star","group":"sky","concept":true,"names":["Polar Star","Estrella Polar","Estrela Polar"],"story":["Long white sleeves and a flared tunic form a crisp all-white silhouette.","Mangas largas y faldón en una silueta completamente blanca.","Mangas compridas e túnica aberta em uma silhueta toda branca."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark cosmic star guardian invincible invencible invencivel","phrases":[],"number":55},
{"key":"iron-sentinel","group":"sky","concept":true,"names":["Iron Sentinel","Centinela de Hierro","Sentinela de Ferro"],"story":["Dark facial hair and a grey chest shield contrast with white sleeves.","Barba oscura y peto gris sobre mangas blancas.","Barba escura e peitoral cinza com mangas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"bearded guardian invincible invencible invencivel","phrases":[],"number":56},
{"key":"silver-cadet","group":"sky","concept":true,"names":["Silver Cadet","Cadete Plata","Cadete de Prata"],"story":["Dark hair, silver chest plates and a grey belted tunic.","Cabello oscuro, placas plateadas y túnica gris con cinturón.","Cabelo escuro, placas prateadas e túnica cinza com cinto."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"young cosmic warrior invincible invencible invencivel","phrases":[],"number":57},
{"key":"high-marshal","group":"sky","concept":true,"names":["High Marshal","Gran Mariscal","Grão-Marechal"],"story":["A moustached commander in a pale tunic with grey trim and white boots.","Comandante con bigote, túnica clara de ribetes grises y botas blancas.","Comandante de bigode com túnica clara de acabamento cinza e botas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"bearded cosmic warrior invincible invencible invencivel","phrases":[],"number":58},
{"key":"ghost-flight","group":"sky","concept":true,"names":["Ghost Flight","Vuelo Fantasma","Voo Fantasma"],"story":["Dark gloves and boots echo the grey cape over a white chest plate.","Guantes y botas oscuros, capa gris y peto blanco.","Luvas e botas escuras, capa cinza e peitoral branco."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"clone guardian invincible invencible invencivel","phrases":[],"number":59},
{"key":"resistance","group":"sky","concept":true,"names":["White Comet","Cometa Blanco","Cometa Branco"],"story":["A white cape sweeps out from blue shoulders and a dark visor.","Una capa blanca cae de los hombros azules bajo un visor oscuro.","Uma capa branca cai dos ombros azuis sob um visor escuro."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"resistance guardian invincible invencible invencivel","phrases":[],"number":60},
{"key":"midnight-flight","group":"sky","concept":true,"names":["Midnight Flight","Vuelo de Medianoche","Voo da Meia-Noite"],"story":["One pale shoulder, dark armor and a blue cape distinguish this version.","Una hombrera clara, armadura oscura y capa azul distinguen esta versión.","Uma ombreira clara, armadura escura e capa azul distinguem esta versão."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"fallen empire guardian invincible invencible invencivel","phrases":[],"number":61},
{"key":"star-force","group":"sky","concept":true,"names":["Star Guard","Guardia Estelar","Guarda Estelar"],"story":["A white and blue uniform with dark goggles and white boots.","Uniforme blanco y azul con lentes oscuros y botas blancas.","Uniforme branco e azul com óculos escuros e botas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"starforce guardian invincible invencible invencivel","phrases":[],"number":62},
{"key":"solar-armor","group":"sky","concept":true,"names":["Solar Armor","Armadura Solar","Armadura Solar"],"story":["Amber armor and red gloves give the figure a warm, metallic look.","Armadura ámbar y guantes rojos en tonos cálidos.","Armadura âmbar e luvas vermelhas em tons quentes."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"armored defender invincible invencible invencivel","phrases":[],"number":63},
{"key":"neon-watch","group":"sky","concept":true,"names":["Neon Watch","Guardia Neón","Guarda Neon"],"story":["A violet visor and bright pink chest crest stand out on dark armor.","Visor violeta y emblema rosa intenso sobre una armadura oscura.","Visor violeta e emblema rosa vivo sobre uma armadura escura."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"young vanguard invincible invencible invencivel","phrases":[],"number":64},
{"key":"crimson-speed","group":"sky","concept":true,"names":["Crimson Dash","Rayo Carmesí","Raio Carmesim"],"story":["A red and magenta speed suit with a matching visor.","Traje de velocidad rojo y magenta con visor a juego.","Traje de velocidade vermelho e magenta com visor combinando."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"crimson speedster invincible invencible invencivel","phrases":[],"number":65},
{"key":"blue-phantom","group":"sky","concept":true,"names":["Blue Phantom","Fantasma Azul","Fantasma Azul"],"story":["Blue lenses, a black mask and dark boots frame this blue suit.","Visor azul, máscara negra y botas oscuras con traje azul.","Lentes azuis, máscara preta e botas escuras em um traje azul."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark mask black boots blue phantom mascara botas azules invincible invencible invencivel","phrases":[],"number":66},
{"key":"twin-cannon","group":"sky","concept":true,"names":["Cobalt Gunner","Artillero Cobalto","Artilheiro Cobalto"],"story":["A blue giant in a black suit braces a green cannon.","Un gigante azul de traje negro sostiene un cañón verde.","Um gigante azul de traje preto segura um canhão verde."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mauler twins moller gemelos gigante cañon invincible invencible invencivel","phrases":[],"number":67},
{"key":"pink-light","group":"sky","concept":true,"names":["Rose Pulse","Pulso Rosa","Pulso Rosa"],"story":["Long auburn hair and a pink suit with white trim in a midair pose.","Melena rojiza y traje rosa con ribetes blancos en pleno salto.","Cabelo ruivo e traje rosa com detalhes brancos em pleno salto."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"atom eve atomica eve rosa invincible invencible invencivel","phrases":[],"number":68},
{"key":"wild-crown","group":"sky","concept":true,"names":["Feral Crown","Corona Salvaje","Coroa Selvagem"],"story":["White mane, red gauntlets and a gold mace.","Melena blanca, guanteletes rojos y una maza dorada.","Juba branca, manoplas vermelhas e uma maça dourada."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"battle beast bestia batalla leon lion mace invincible invencible invencivel","phrases":[],"number":69},
{"key":"azure-titan","group":"sky","concept":true,"names":["Azure Titan","Titán Azur","Titã Azul"],"story":["Broad blue shoulder plates meet gold stripes and white gloves.","Hombreras azules, franjas doradas y guantes blancos.","Ombreiras azuis, listras douradas e luvas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"immortal inmortal beard barba invincible invencible invencivel","phrases":[],"number":70},
{"key":"polar-guard","group":"sky","concept":true,"names":["Polar Guard","Guardia Polar","Guarda Polar"],"story":["A white tunic with a dark emblem, black gloves and white boots.","Túnica blanca con insignia oscura, guantes negros y botas blancas.","Túnica branca com emblema escuro, luvas pretas e botas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"omni warrior black omni man traje negro invincible invencible invencivel","phrases":[],"number":71},
{"key":"ember-core","group":"sky","concept":true,"names":["Ember Core","Núcleo Ámbar","Núcleo Âmbar"],"story":["Amber armor with deep red plates on the arms and helmet.","Armadura ámbar con placas rojas en los brazos y el casco.","Armadura âmbar com placas vermelhas nos braços e no capacete."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"robot lex rex red armor amber ambar invincible invencible invencivel","phrases":[],"number":72},
{"key":"single-eye","group":"sky","concept":true,"names":["Cyclops Axe","Hacha Cíclope","Machado Ciclope"],"story":["A red, one-eyed fighter poses with an oversized double axe.","Un luchador rojo de un solo ojo con una enorme hacha doble.","Um lutador vermelho de um olho só com um enorme machado duplo."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"allen alien ojo rojo one eye hacha invincible invencible invencivel","phrases":[],"number":73},
{"key":"copper-sentry","group":"sky","concept":true,"names":["Copper Sentry","Centinela de Cobre","Sentinela de Cobre"],"story":["Bright green eyes and a narrow crest stand out on the bronze helmet.","Ojos verdes y una cresta delgada destacan en el casco de bronce.","Olhos verdes e uma crista fina se destacam no capacete de bronze."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"robot brown bronze bronce cobre green eyes invincible invencible invencivel","phrases":[],"number":74},
{"key":"ivory-veteran","group":"sky","concept":true,"names":["Ivory Veteran","Veterano Marfil","Veterano Marfim"],"story":["A silver chest emblem and pale gloves match the white uniform.","La insignia plateada y los guantes claros combinan con el uniforme blanco.","O emblema prateado e as luvas claras combinam com o uniforme branco."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"omni warrior smoke white uniforme blanco invincible invencible invencivel","phrases":[],"number":75},
{"key":"frost-steel","group":"sky","concept":true,"names":["Frost Steel","Acero Glacial","Aço Glacial"],"story":["Blue and silver armor with a bright cyan visor and a bulky arm shield.","Armadura azul y plateada con visor cian y un gran escudo en el brazo.","Armadura azul e prata com visor ciano e um grande escudo no braço."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"tech jacket traje tecnologico shield escudo invincible invencible invencivel","phrases":[],"number":76},
{"key":"golden-sight","group":"sky","concept":true,"names":["Golden Sight","Mirada Dorada","Olhar Dourado"],"story":["Long dark hair, gold lenses and a blue suit with a yellow chest panel.","Cabello largo, visor dorado y traje azul con pechera amarilla.","Cabelos longos, lentes douradas e traje azul com peitoral amarelo."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark long hair pelo largo yellow pants blue invincible invencible invencivel","phrases":[],"number":77},
{"key":"azure-sight","group":"sky","concept":true,"names":["Azure Sight","Mirada Azul","Olhar Azul"],"story":["Long dark hair and blue lenses above a yellow chest panel and black leggings.","Cabello largo y visor azul con pechera amarilla y pantalón negro.","Cabelos longos e lentes azuis com peitoral amarelo e calça preta."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark long hair pelo largo pants black invincible invencible invencivel","phrases":[],"number":78},
{"key":"polar-strike","group":"sky","concept":true,"names":["Polar Strike","Golpe Polar","Golpe Polar"],"story":["The red shoulders and chest emblem break up a white and gray uniform.","Hombros rojos y emblema al pecho sobre uniforme blanco y gris.","Ombros vermelhos e emblema no peito sobre uniforme branco e cinza."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"omni mark viltrumite red white invincible invencible invencivel","phrases":[],"number":79},
{"key":"green-reactor","group":"sky","concept":true,"names":["Green Reactor","Reactor Verde","Reator Verde"],"story":["A mechanical fighter with green circular accents and a layered shield.","Guerrero mecánico con detalles circulares verdes y escudo de placas.","Guerreiro mecânico com detalhes circulares verdes e escudo de placas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"robot green tech reactor verde shield invincible invencible invencivel","phrases":[],"number":80},
{"key":"golden-flight","group":"sky","concept":true,"names":["Golden Flight","Vuelo Dorado","Voo Dourado"],"story":["Blue lines trace a yellow suit down to blue boots.","Líneas azules recorren el traje amarillo hasta las botas azules.","Linhas azuis percorrem o traje amarelo até as botas azuis."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark yellow blue amarillo azul invincible invencible invencivel","phrases":[],"number":81},
{"key":"tidal-runner","group":"sky","concept":true,"names":["Tidal Runner","Corredor Turquesa","Corredor Turquesa"],"story":["Yellow gloves and boots stand out against a turquoise suit.","Los guantes y las botas amarillas contrastan con el traje turquesa.","Luvas e botas amarelas contrastam com o traje turquesa."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"mark yellow teal turquesa cyan invincible invencible invencivel","phrases":[],"number":82},
{"key":"bronze-regent","group":"sky","concept":true,"names":["Bronze Regent","Regente de Bronce","Regente de Bronze"],"story":["A red cape falls behind a bronze breastplate with white sleeves.","Capa roja, coraza de bronce y mangas blancas.","Capa vermelha, peitoral de bronze e mangas brancas."],"series":["Skybound","Alto vuelo","Nas alturas"],"aliases":"omni man bronze armor capa roja invincible invencible invencivel","phrases":[],"number":83}
];
})(),(function chooseLegend(list,row,mode="pick",slot=2){
  if(!Array.isArray(list)||!row?.key||!list.length||list.length>3||
    list.some(v=>!v?.key||v.group!==row.group)||new Set(list.map(v=>v.key)).size!==list.length)return null;
  const pos=list.findIndex(v=>v.key===row.key);
  if(mode==="remove")return pos>=0?list.filter((_,i)=>i!==pos):null;
  if(mode!=="pick"||pos>=0)return null;
  if(list.length<3)return [...list,row];
  if(slot!==1&&slot!==2)return null;
  return list.map((v,i)=>i===slot?row:v);
}),(function lineupAction(origin,selected,nativePack){
  if(nativePack)return "pack";
  if(!selected?.length||!origin)return "blocked";
  if(selected.length===1&&selected[0]===origin)return origin.concept?"concept":"native";
  if(selected.some(r=>r.concept))return "review";
  return selected.length===1?"details":"separate";
}),(${foldSearchWords}),(${legendSearchRank}),(arr,q,d)=>(function previewLineup(list,quote,setAmount,dec){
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
})(arr,q,(function setAmount(list,extras,dec,kind=""){
  if(!list.length||![0,2].includes(dec))return null;
  const k=10**dec,units=x=>Math.round(x*k);
  const first=list[0],regular=list.reduce((s,x)=>s+units(x.regular),0);
  const rates=(first.rows||[]).map(r=>r.pct);
  const saved=(x,p)=>Math.floor(x*p/100);
  const net=x=>x-rates.reduce((s,p)=>s+saved(x,p),0);
  if(!Number.isSafeInteger(regular)||regular<1||rates.some(p=>!Number.isInteger(p)||p<0||p>50))return null;
  // The existing CORE merchandise already has the 1 + ½ (+ ½) weights.
  // Apply every active percentage to that entire amount, exactly once.
  // This also keeps the pre-member free-shipping basis aligned with checkout.
  if(extras&&(![2,3].includes(list.length)||list.some(q=>units(q.regular)<1)))return null;
  const unit=extras?units(first.regular)+list.slice(1).reduce((s,x)=>s+Math.ceil(units(x.regular)/2),0):regular;
  // Shopify applies product discounts per unit, then order discounts on
  // the combined revised subtotal. Never round a bundle rate per cart.
  const bps=kind==="six"?1112:kind==="bosses"?1974:kind==="squad"?2642:0;
  if(bps&&extras)return null;
  const code=bps?"BUNDLE-DISCOUNT-"+kind.toUpperCase():"";
  const gross=unit-Math.floor(unit*bps/10000);
  const basis=net(gross),member=first.emailApplied===true;
  const total=basis-(member?saved(gross,5):0);
  if(!Number.isSafeInteger(total)||total<1||total>regular)return null;
  return {regular,unit,code,gross,basis,total,rates,member};
}),d));`;
const changes=[
  ["  const ext=extend?.({$,tr,panel,dialog,reviewBag:()=>review(),refreshBag:()=>bag(),existingLines:()=>[...cart],currentBill:()=>displayBill(),currency:()=>m,lang:()=>l,markets,setPreferences:(nextLang,nextCurrency)=>{if([\"en\",\"es\",\"pt\"].includes(nextLang))l=nextLang;if(markets.includes(nextCurrency))m=nextCurrency;try{localStorage.setItem(\"m13-preview-preferences\",JSON.stringify({lang:l,currency:m}));}catch{}resetLink(location.hash.slice(1));render();},setup,byId,items,show,render,detailById:id=>{const p=byId.get(id);if(p)detail(p);},openLegendStudy:(slug,html)=>{selected=null;resetLink(slug,true);show(html)},", `  const ext=extend?.({$,tr,panel,dialog,reviewBag:()=>review(),refreshBag:()=>bag(),
    memberOption:(payload,gross,applied)=>ext?.planner?.memberOption(payload,gross,applied)||'',
    unpackOffer:line=>{
      const n=photoMerchant.unpack(line);if(!n)return false;
      const key=line.id, qty=(cart.get(key)||0)+n;
      if(qty>9||qty>lineLimit(byId.get(key),""))return false;
      cart.set(key,qty);return true;
    },removeLegendUnit:(key)=>{
      if(!photoMerchant.retail.has(key)||!cart.has(key))return;
      if(cart.get(key)>1)cart.set(key,cart.get(key)-1);else cart.delete(key);
    },addExactLegend:(key)=>{
      const step=planBag().check(key),next=(cart.get(key)||0)+1;
      if(step.full||next>step.max||!step.max)return false;
      cart.set(key,next);review();return true;
    },existingLines:()=>[...cart],currentBill:()=>displayBill(),currency:()=>m,lang:()=>l,markets,setPreferences:(nextLang,nextCurrency)=>{if(["en","es","pt"].includes(nextLang))l=nextLang;if(markets.includes(nextCurrency))m=nextCurrency;try{localStorage.setItem("m13-preview-preferences",JSON.stringify({lang:l,currency:m}));}catch{}resetLink(location.hash.slice(1));render();refreshPhotoBag();},setup,byId,items,show,render,detailById:id=>{const p=byId.get(id);if(p)detail(p);},openLegendStudy:(slug,html)=>{selected=null;resetLink(slug,true);show(html)},`],
  ["    count+=ext?.planner?.count()||0;$(\"#bag\").innerHTML=icon(\"M4 8H20L21 21H3ZM8 9V7a4 4 0 0 1 8 0v2\")+' '+count;", `    count+=ext?.planner?.count()||0;count+=ext?.legendShelf?.lab?.count()||0;$("#bag").innerHTML=icon("M4 8H20L21 21H3ZM8 9V7a4 4 0 0 1 8 0v2")+' '+count;`],
  ["  function summary(){", `  function summary(skip){`],
  ["      if(plan.held.has(id)){held.push([id,q]);continue}", `      if(plan.held.has(id)){held.push([id,q]);continue}if(skip?.has(id))continue;`],
  ["      return {plan,held,totals:totals+note,targetSub,shippingBasis,payload:{lines,currency:m,subtotal,regularSub,targetSub,shipping,total}};", `      return {plan,held,totals:totals+note,targetSub,shippingBasis,photoRates:activeEv.map(ev=>ev.pct).sort((a,b)=>b-a),payload:{lines,currency:m,subtotal,regularSub,targetSub,shipping,total}};`],
  ["  function bagRow([id,q],held=false,plan=planBag(),allocations){if(id.startsWith(\"@\")){const index=Number(id.slice(1));return ext.planner.row(index,allocations?.[index]);}", `  function bagRow([id,q],held=false,plan=planBag(),allocations){if(id.startsWith("^"))return ext.legendShelf.lab.row(Number(id.slice(1)),allocations?.[id]);if(id.startsWith("@")){const index=Number(id.slice(1));return ext.planner.row(index,allocations?.[index]);}`],
  ["      chosenText(p,size)+'</div>'+edit+cap+'</div><b>'+(held&&plan.limited.has(id)?tr(\"On hold ×\",\"En espera ×\")+q:held?unavailableLabel(p):money(q*quoteItem(p,size).finalPrice))+'</b></div>';", `      chosenText(p,size)+'</div>'+edit+cap+'</div><b>'+(held&&plan.limited.has(id)?tr("On hold ×","En espera ×")+q:held?unavailableLabel(p):money(allocations?.[id]!=null?allocations[id]/10**setup.rates[m][2]:q*quoteItem(p,size).finalPrice))+'</b></div>';`],
  ["  function checkoutGuide(){", `  function kitRecipe(kind){
  const bosses=['filo','aracno','unidad','clone'],trio=['base','base','base'];
  return kind==='glow'?trio:kind==='six'?[...trio,...trio]:kind==='bosses'?bosses:
    kind==='squad'?[...trio,...bosses]:null;
}
function matchKits(groups,planner){
  const bosses=kitRecipe('bosses'),families=['base',...bosses];
  const items=Object.fromEntries(families.map(id=>[id,groups.get('kit|'+id)?.parts||[]]));
  const count=Object.values(items).reduce((s,a)=>s+a.length,0);
  if(count<2||count>120)return [];
  const cache=new Map();
  function pack(kind,id,src){
    const row={kind,...(id?{id}:{}),colors:src.map(x=>x.color),n:1};
    const k=JSON.stringify(row);
    if(!cache.has(k))cache.set(k,planner.read(row));
    const offer=cache.get(k);
    if(!offer?.gross||offer.parts?.length!==src.length)return;
    return {row,src,offer};
  }
  // Compute the minimum for each remainder, then compare every possible number
  // of complete four-boss sets and seven-figure squads. No double-counted kit.
  const prefix={};
  for(const id of families){
    const list=items[id],table=prefix[id]=[{gross:0,blocks:[]}];
    const sizes=id==='base'?[[1],[2],[3],[3,'glow'],[6,'six']]:[[1],[2],[3]];
    for(let n=1;n<=list.length;n++){
      const single=pack('kit',id,[list[n-1]]);
      if(!single)return [];
      list[n-1].weight=single.offer.regular;
      if(list[n-1].weight!==list[0].weight)return [];
      for(const [size,set] of sizes){
        if(n<size)continue;
        const prev=table[n-size],block=pack(set||'kit',set?null:id,list.slice(n-size,n));
        if(!prev||!block)continue;
        const gross=prev.gross+block.offer.gross;
        if(!table[n]||gross<table[n].gross||gross===table[n].gross&&prev.blocks.length+1<table[n].blocks.length)
          table[n]={gross,blocks:[...prev.blocks,block]};
      }
      if(!table[n])return [];
    }
  }
  let best;
  const limit=Math.min(...bosses.map(k=>items[k].length));
  for(let sets=0;sets<=limit;sets++)for(let squads=0;squads<=Math.min(sets,Math.floor(items.base.length/3));squads++){
    const from=items.base.length-3*squads;
    const pieces=[prefix.base[from],...bosses.map(id=>prefix[id][items[id].length-sets])];
    const blocks=pieces.flatMap(x=>x.blocks);
    let gross=pieces.reduce((s,x)=>s+x.gross,0);
    for(let i=0;i<sets;i++){
      const src=bosses.map(id=>items[id][items[id].length-sets+i]);
      if(i<squads)src.unshift(...items.base.slice(from+i*3,from+(i+1)*3));
      const set=pack(i<squads?'squad':'bosses',null,src);
      if(!set){gross=Infinity;break}
      gross+=set.offer.gross;blocks.push(set);
    }
    if(!best||gross<best.gross||gross===best.gross&&blocks.length<best.blocks.length)best={gross,blocks};
  }
  if(!best||!Number.isFinite(best.gross)||best.blocks.reduce((n,b)=>n+b.src.length,0)!==count)return [];
  return best.blocks;
}
function projectCart(raw,planner,summary,skip,scale){
  if(!planner||raw.held?.length||!raw.payload.lines.length)return null;
  const offers=new Set(['new-squad-base','new-figure-kit','new-clone-8','new-robot-dog','new-cloak','new-silver-knight','new-ref-05']);
  const kits=new Set(['base','clone','filo','aracno','unidad']);
  const eligible=(kind,id)=>kind==='offer'?offers.has(id):kind==='kit'&&kits.has(id);
  const groups=new Map(),selected=planner.save();
  const register=(kind,id,colors,n,key)=>{
    if(!eligible(kind,id)||!Number.isInteger(n)||n<=0||n>9||
       !colors.every(c=>typeof c==='string'&&/^[a-z0-9-]{0,28}$/.test(c)&&!['duo','rig','stand'].includes(c)))return;
    const k=kind+'|'+id;
    if(!groups.has(k))groups.set(k,{id,kind,parts:[],sources:new Set()});
    const g=groups.get(k);g.sources.add(key);
    for(let i=0;i<n;i++)for(const color of colors)g.parts.push({key,color});
  };
  for(const [key,n] of raw.payload.lines){
    if(key.startsWith('@')){
      const row=selected[Number(key.slice(1))];
      if(!row||row.colors.length*row.n!==n)return null;
      const recipe=kitRecipe(row.kind);
      if(recipe&&recipe.length===row.colors.length){
        for(let repeat=0;repeat<row.n;repeat++)recipe.forEach((id,i)=>register('kit',id,[row.colors[i]],1,key));
      }else register(row.kind,row.id,row.colors,row.n,key);
    }else{
      const [id,code='']=key.split('~');
      register('offer',id,[code],n,key);
    }
  }
  const folded=new Set(),packs=[],sourceMap=[];
  const matches=matchKits(groups,planner);
  for(const block of matches){
    block.src.forEach(x=>folded.add(x.key));packs.push(block.row);sourceMap.push(block);
  }
  for(const {kind,id,parts,sources} of groups.values()){
    if(kind==='kit')continue;
    const count=parts.length;
    if(count<2||count>90||sources.size===1&&[...sources][0].startsWith('@')&&selected[Number([...sources][0].slice(1))]?.n===1)continue;
    // A pair and a triple both charge one full price. Four figures can be
    // priced as two pairs. Group identical assembly types and families only.
    let n=0;const chunks=[];
    while(n<count){
      const left=count-n,size=left===4?2:Math.min(3,left),src=parts.slice(n,n+size);
      const row={kind,id,colors:src.map(x=>x.color),n:1};
      const offer=planner.read(row);
      if(!offer||offer.parts.length!==size||!offer.gross||!offer.quotes||offer.quotes.length!==size||
         offer.quotes.some(x=>x.regular!==offer.quotes[0].regular))break;
      chunks.push({row,src,offer});n+=size;
    }
    if(n!==count)continue;
    for(const key of sources)folded.add(key);
    for(const x of chunks){packs.push(x.row);sourceMap.push(x)}
  }
  if(!packs.length)return null;
  const except=new Set([...(skip?.keys()||[]),...folded]);
  for(const [idx,item] of selected.entries()){
    if(folded.has('@'+idx))continue;
    sourceMap.push({idx});packs.push(item);
  }
  const bill=planner.combine(summary(except),packs,raw.payload.regularSub);
  if(!Number.isSafeInteger(bill.gross)||!bill.lineTotals||bill.lineTotals.length!==packs.length||
     bill.payload.regularSub!==raw.payload.regularSub||bill.payload.lines.length>40||
     bill.payload.total>=raw.payload.total||bill.held?.length)return null;
  const lines=bill.payload.lines.filter(([key])=>!key.startsWith('@'));
  const allocations=[];
  for(const [i,source] of sourceMap.entries()){
    let due=bill.lineTotals[i];
    if(!Number.isSafeInteger(due)||due<1)return null;
    if(!source.src){allocations[source.idx]=due;continue}
    const {src,offer}=source;
    const proportional=!!kitRecipe(source.row.kind),cost=due;
    const weight=proportional?src.reduce((s,x)=>s+x.weight,0):0;
    for(let j=0;j<src.length;j++){
      const key=src[j].key,idx=key.startsWith('@')?Number(key.slice(1)):key;
      const share=j===src.length-1?due:proportional?Math.floor(cost*src[j].weight/weight):Math.round(offer.quotes[j].finalPrice*scale);
      if(!Number.isSafeInteger(share)||share<0||share>due)return null;
      allocations[idx]=(allocations[idx]||0)+share;due-=share;
    }
    if(due!==0)return null;
  }
  // Preserve original line identity so quantity +/- operates on the buyer's
  // selections. Only the quote and the Shopify plan use the projected rows.
  return {...bill,lineTotals:allocations,projection:{lines,selected:packs},
    payload:{...bill.payload,lines:raw.payload.lines}};
}
function sameContents(lines,selected,nextLines,nextSelected){
  const signature=(ordinary,configured)=>{
    const result=new Map();
    const add=(key,n)=>result.set(key,n+(result.get(key)||0));
    for(const [key,n] of ordinary)add('retail/'+key,n);
    for(const {kind,id,colors,n} of configured){
      const recipe=kitRecipe(kind);
      if(recipe&&recipe.length===colors.length){
        recipe.forEach((family,i)=>add('kit/'+family+'~'+colors[i],n));
      }else if(kind==='offer'||kind==='kit'){
        for(const color of colors)add((kind==='offer'?'retail/':'kit/')+id+(color?'~'+color:''),n);
      }else add('fixed/'+JSON.stringify([kind,id,colors]),n);
    }
    return JSON.stringify([...result].sort(([a],[b])=>a.localeCompare(b)));
  };
  return signature(lines,selected)===signature(nextLines,nextSelected);
}
function fullBag(bill,cart,configured,groups,lang,currency){
  const blocked=(issue,names=[])=>({issue,names});
  if(!bill?.payload?.lines?.length||bill.held?.length||bill.legendsInvalid||!groups||!configured)return blocked('selection');
  const normal=new Map(),seen=new Set();
  const pcs=n=>Number.isSafeInteger(n)&&n>0&&n<10;
  function line(key,n){
    if(!/^new-[a-z0-9-]+(?:~[a-z0-9.-]+)?$/.test(key)||!pcs(n))return false;
    const qty=(normal.get(key)||0)+n;
    if(!pcs(qty))return false;
    normal.set(key,qty);return true;
  }
  const selected=configured.map(({kind,id,colors,n})=>({kind,id,colors,n}));
  for(const [key,n] of bill.payload.lines){
    if(typeof key!=='string'||seen.has(key))return blocked('selection');
    seen.add(key);
    if(key.startsWith('@')){
      const i=Number(key.slice(1)),item=selected[i];
      if(!item||'@'+i!==key||!pcs(item.n)||!Array.isArray(item.colors)||!item.colors.length||item.colors.length*item.n!==n)return blocked('selection');
    }else if(key.startsWith('^')){
      const i=Number(key.slice(1));
      if(!groups[i]||'^'+i!==key||groups[i].length!==n)return blocked('selection');
    }else if(!line(key,n))return blocked('quantity');
  }
  const entered=new Map();
  for(const part of groups.flat())if(part?.ordinary){
    if(photoMerchant.retail.get(part.ordinary)?.s!==part.style)return blocked('selection');
    entered.set(part.ordinary,1+(entered.get(part.ordinary)||0));
  }
  if(normal.size+entered.size!==cart.size||[...cart].some(([k,n])=>(normal.get(k)??entered.get(k))!==n)||
     seen.size!==normal.size+selected.length+groups.length)return blocked('selection');
  if(bill.projection){
    const {lines,selected:target}=bill.projection;
    if(!sameContents([...normal],selected,lines,target))return blocked('selection');
    normal.clear();
    for(const [key,n] of lines)if(!line(key,n))return blocked('selection');
    selected.splice(0,selected.length,...target.map(({kind,id,colors,n})=>({kind,id,colors,n})));
  }
  const gross=bill.legends?.gross??bill.gross??bill.payload.regularSub;
  const packs=[];
  let routedGross=bill.legends?.raw??gross;
  const rates=groups[0]?.[0]?.rates??bill.photoRates;
  // The ordinary quantity stepper and any restored offers must use the same
  // pictured edition as a mixed selection, including the separate compact tier.
  const appendExisting=(styles,n)=>{
    for(let i=0;i<n;i++){
      const value=photoMerchant.build(styles,currency,rates,packs.length);
      if(!value)return false;
      routedGross-=value.amount.unit;packs.push(...value.lines);
    }
    return true;
  };
  for(const [id,quantity] of normal){
    if(!photoMerchant.retail.has(id)&&id!=='new-ref-05')continue;
    if(!appendExisting([id==='new-ref-05'?photoMerchant.compactKey:id],quantity))return blocked('price');
    normal.delete(id);
  }
  for(let i=selected.length-1;i>=0;i--){
    const row=selected[i];
    if(row.id!=='new-ref-05'&&!photoMerchant.retail.has(row.id))continue;
    if(row.kind!=='offer'||![2,3].includes(row.colors.length)||row.colors.some(s=>s!=='')||!pcs(row.n))return blocked('selection');
    const code=row.id==='new-ref-05'?photoMerchant.compactKey:row.id;
    if(!appendExisting(Array(row.colors.length).fill(code),row.n))return blocked('price');
    selected.splice(i,1);
  }
  if(groups.length&&!bill.legends)return blocked('price');
  for(const group of groups){
    const {lines,issue}=photoMerchant.pick(group,currency,lang,packs.length);
    if(issue)return blocked(issue,group.map(x=>x?.name||''));
    packs.push(...lines);
  }
  if(normal.size+selected.length>40||packs.length>160)return blocked('quantity');
  const basis=bill.shippingBasis;
  if(!Number.isSafeInteger(gross)||gross<1||!Number.isSafeInteger(basis)||basis<1)return blocked('price');
  const projected=groups.length||packs.length;
  const request={lines:[...normal],selected,gross:routedGross,basis:projected?photoMerchant.net(routedGross,rates):basis,lang:lang==='pt'?'pt':lang==='es'?'es':'en',currency};
  if(projected&&(!Number.isSafeInteger(routedGross)||routedGross<0||gross!==request.gross+packs.reduce((sum,x)=>sum+x.after*x.quantity,0)||
      basis!==photoMerchant.net(gross,rates)||basis-(pricingIdentity()==="qualifying"?Math.floor(gross*5/100):0)!==bill.payload.subtotal||
      (!!(normal.size||selected.length)!==!!request.gross)))return blocked('price');
  const state=JSON.stringify([request,packs,gross,basis,bill.payload.subtotal,bill.payload.total]);
  return {request,packs,gross,basis,state,stamp:[currency,gross,basis,bill.payload.subtotal,bill.payload.total].join('-')};
}
async function openPayment({read,element,announce,send,go,adapter,endpoint,shop}){
  const initial=read();
  if(!initial.request||initial.stamp!==element.dataset.photoPay){announce(initial.issue||'changed');return}
  const fresh=()=>element.isConnected&&read().state===initial.state;
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),25000);
  const post=async(path,data)=>{
    if(!fresh())throw Error('changed');
    const response=await send(path,{method:'POST',body:JSON.stringify(data),mode:'cors',cache:'no-store',
      referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',signal:abort.signal,
      headers:{'Content-Type':'application/json',Accept:'application/json'}});
    const reply=await response.json();
    if(!fresh())throw Error('changed');
    if(!response.ok)throw Error(['selection','quantity','component-limit','stock-check','price'].includes(reply.issue)?reply.issue:'network');
    return reply;
  };
  try{
    announce('check');
    const {request,packs}=initial;
    const [cc,factor]=photoMerchant.markets[request.currency]||[];
    if(!cc||!factor)throw Error('selection');
    const {plan}=request.lines.length||request.selected.length?await post(endpoint,request):{
      plan:{plain:[],manual:[],cc,factor,gross:0,basis:0,language:(request.lang==="pt"?"PT_BR":request.lang.toUpperCase()),currency:request.currency}
    };
    if(!plan||plan.gross!==initial.request.gross||plan.basis!==initial.request.basis||plan.currency!==initial.request.currency||
      plan.language!==(initial.request.lang==="pt"?"PT_BR":initial.request.lang.toUpperCase())||!Array.isArray(plan.plain)||!Array.isArray(plan.manual)||
      plan.manual.length!==initial.request.selected.length||plan.plain.length<initial.request.lines.length||
      (!initial.request.lines.length&&plan.plain.length)||!plan.plain.length&&!plan.manual.length&&!packs.length||
      plan.cc!==cc||plan.factor!==factor)throw Error('selection');
    if(packs.length){
      plan.manual.push(...packs);
      plan.gross=initial.gross;plan.basis=initial.basis;
    }
    const graphql=async(query,variables)=>{
      const response=await post(shop+'/api/2026-10/graphql.json',{query,variables});
      if(response.errors?.length||!response.data)throw Error('network');
      return response.data;
    };
    const result=await adapter.createSelection(plan,graphql,shop);
    if(!fresh())throw Error('changed');
    if(!result?.url||!adapter.cleanShopLink(result.url,shop)){announce(packs.length&&result?.issue==='selection'?'notlisted':result?.issue||'network');return}
    announce('ready');
    go(result.url);
  }catch(e){announce(e?.message||'network')}
  finally{clearTimeout(timer)}
}
function paymentUI(){
  const text=(key)=>{
    const messages={
      check:tr('Checking every item…','Verificando todos los artículos…'),
      ready:tr('Opening Shopify…','Abriendo Shopify…'),
      selection:tr('Check the styles and quantities in your bag. All items are still here.','Revisa los estilos y cantidades. Tu bolsa sigue completa.'),
      quantity:tr('Reduce the quantity of this item.','Reduce la cantidad de este artículo.'),
      'component-limit':tr('Choose a different color or reduce the quantity.','Elige otro color o reduce la cantidad.'),
      'stock-check':tr('We couldn’t check stock. Please try again.','No pudimos comprobar las existencias. Inténtalo de nuevo.'),
      availability:tr('Shopify couldn’t confirm every item. Check your bag and try again.','Shopify no pudo confirmar todos los artículos. Revisa tu bolsa e inténtalo de nuevo.'),
      pending:tr('Unavailable at checkout. Remove from your bag to continue.','Sin disponibilidad para el pago. Quita estos artículos para continuar.'),
      notlisted:tr('Shopify couldn’t confirm availability for this selection. Your entire bag is saved.','Shopify no pudo confirmar la disponibilidad de tu selección. Guardamos toda tu bolsa.'),
      price:tr('The price changed. Reload and review the total before checkout.','El precio cambió. Actualiza y revisa el total antes de pagar.'),
      changed:tr('Your bag changed. Please review your total.','Tu bolsa cambió. Revisa el total.'),
      network:tr('Shopify couldn’t open. Your bag is saved. Please try again.','No pudimos abrir Shopify. Guardamos tu bolsa. Inténtalo de nuevo.')
    };
    return Object.hasOwn(messages,key)?messages[key]:messages.network;
  };
  const read=bill=>fullBag(bill||displayBill(),cart,ext?.planner?.save()||[],ext?.legendShelf?.lab?.checkoutRows()||[],l,m);
  const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function button(bill){
    const state=read(bill);
    const detail=state.issue?'<strong>'+state.names.map(safe).filter(Boolean).join(' · ')+'</strong> '+text(state.issue):'';
    return '<div class="photo-pay"><p role="status" class="photo-status" aria-live="polite">'+detail+'</p>'+
      '<button type="button" class="cta wide shop-checkout" data-photo-pay="'+(state.stamp||'')+'" '+(state.issue?'disabled':'')+'>'+
      tr('Checkout with Shopify','Pagar con Shopify')+' <span aria-hidden="true">→</span></button></div>';
  }
  let busy=false;
  document.addEventListener('click',async e=>{
    const element=e.target.closest?.('button[data-photo-pay]');
    if(!element)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(busy||element.disabled||!element.dataset.photoPay)return;
    busy=true;element.disabled=true;
    const counted=(type,key)=>{if(e.isTrusted)try{ext?.shopSignal?.(type,key)}catch{}};
    const announce=key=>{
      if(element.previousElementSibling)element.previousElementSibling.textContent=text(key);
      if(key!=='check'&&key!=='ready')counted('handoff',key==='price'||key==='changed'?key:
        ['selection','quantity','component-limit','stock-check','availability','pending','notlisted'].includes(key)?'stock':'network');
    };
    if(e.isTrusted)try{
      const lab=ext?.legendShelf?.lab;
      counted('configured',[...[...cart.keys()].filter(id=>!photoMerchant.retail.has(id)),
        ...(lab?.selectionState?.()?.picks||[]).map(lab.countKey)]);
    }catch{}
    try{
      await openPayment({read,element,announce,go:url=>{counted('handoff','ready');location.assign(url)},send:(...args)=>fetch(...args),adapter:photoAdapter,endpoint:photoURL,shop:photoShop});
    }finally{busy=false;element.disabled=false}
  },true);
  return button;
}
const photoURL="/api/selected-bag",photoShop="https://nmx7ht-xp.myshopify.com",photoAdapter=(function withIndividualChecks(base){
 async function createSelection(plan,call,origin){
  const items=plan.manual.filter(m=>/^m13-p[12]-/.test(m.handle));
  if(!items.length)return base.createSelection(plan,call,origin);
  const positions=new Map();
  for(const item of items){
   const index=item.attributes?.find(a=>a.key==='_m13_unit')?.value;
   if(!index||positions.has(index)||item.quantity!==1||!Number.isSafeInteger(item.after)||
      ![item.unit,Math.ceil(item.unit/2)].includes(item.after))return {issue:'selection'};
   positions.set(index,item);
  }
  const units=x=>x?.currencyCode===plan.currency?Math.round(Number(x.amount)*plan.factor):NaN;
  const imageMatches=(href,handle)=>{
   try{
    const u=new URL(href),base=u.pathname.split('/').pop().split('.')[0];
    return u.origin==='https://cdn.shopify.com'&&base.startsWith('m13p'+handle[5]+'-')&&/^m13p[12]-\\d{2,}-/.test(base)&&base.replace(/^m13p[12]-\\d{2,}-/,'')===handle.slice(7);
   }catch{return false}
  };
  const enriched=async(query,vars)=>{
   if(query.startsWith('query MatchSelections')){
    // Keep a small storefront query even if the catalogue grows beyond 100.
    const names=Object.keys(vars).filter(s=>/^h\\d+$/.test(s)),data={};
    for(let start=0;start<names.length;start+=8){
     const batch=names.slice(start,start+8),v={cc:vars.cc,language:"ES"};
     // Match immutable catalog entries using the original product captions.
     // cartCreate below retains the buyer's actual checkout language.
     const decl=batch.map(s=>'$'+s+':String!').join(',');
     const blocks=batch.map(s=>{
      v[s]=vars[s];
      const own=/^m13-p[12]-/.test(vars[s]);
      return 'p'+s.slice(1)+':product(handle:$'+s+'){'+(own?'title handle ':'')+'variants(first:'+(own?4:12)+'){nodes{id sku availableForSale price{amount currencyCode}'+(own?' requiresShipping image{url}':'')+'}}}';
     });
     const q='query MatchSelections($cc:CountryCode!,$language:LanguageCode!,'+decl+') @inContext(country:$cc,language:$language){'+blocks.join('\\n')+'}';
     Object.assign(data,await call(q,v));
    }
    for(const item of items){
      const key=names.find(s=>vars[s]===item.handle),p=key&&data['p'+key.slice(1)];
      const v=p?.variants?.nodes?.find(x=>x.sku===item.sku);
      if(!p||p.title!==item.caption||p.handle!==item.handle||!v?.requiresShipping||!imageMatches(v.image?.url,item.handle))
       throw Error('selection');
    }
    return data;
   }
   if(!query.startsWith('mutation SelectedBag')||!vars.cart?.lines?.length)throw Error('selection');
   const size=vars.cart.lines.length;
   const prepared=query.replace('lines(first:50)','lines(first:'+size+')')
     .replace('nodes {quantity attributes{key value} merchandise','nodes {quantity attributes{key value} cost{totalAmount{amount currencyCode}} merchandise');
   if(!prepared.includes('cost{totalAmount{amount currencyCode}} merchandise'))throw Error('selection');
   const reply=await call(prepared,vars);
   const missing=new Map(positions);
   for(const part of reply?.cartCreate?.cart?.lines?.nodes||[]){
    const index=part.attributes?.find(a=>a.key==='_m13_unit')?.value;
    if(index==null)continue;
    const wanted=missing.get(index);
    if(!wanted||part.quantity!==1)throw Error('selection');
    if(units(part.cost?.totalAmount)!==wanted.after)throw Error('price');
    missing.delete(index);
   }
   if(missing.size)throw Error('availability');
   return reply;
  };
  return base.createSelection(plan,enriched,origin);
 }
 return {...base,createSelection};
})((function storefrontAdapter(){
  const sorted=v=>[...v].sort((a,b)=>a.key.localeCompare(b.key));
  const signature=v=>JSON.stringify([v.merchandiseId,sorted(v.attributes).map(x=>[x.key,x.value])]);
  const lineValue=(lines,key,n)=>lines.set(key,n+(lines.get(key)||0));
  const createQuery=\`mutation SelectedBag($cart: CartInput!, $cc: CountryCode!, $language: LanguageCode!)
    @inContext(country:$cc,language:$language) {
      cartCreate(input:$cart) {
        cart {
          checkoutUrl totalQuantity discountCodes { code applicable }
          cost { subtotalAmount {amount currencyCode} totalAmount {amount currencyCode} }
          lines(first:50){pageInfo{hasNextPage} nodes {quantity attributes{key value} merchandise { ... on ProductVariant { id } } }}
        }
        userErrors {code}
        warnings {code}
      }
    }\`;
  function cleanShopLink(href,origin){
    try{
      const u=new URL(href);
      if(u.origin===origin&&!u.username&&!u.password&&/^\\/(?:[a-z]{2}(?:-[a-z]{2})?\\/)?(?:cart\\/c|checkouts)\\/[a-zA-Z0-9/_-]+$/i.test(u.pathname))return u.href;
    }catch{}
  }
  async function createSelection(plan,call,origin){
    const {plain,manual,cc,language,currency,factor,gross,basis}=plan;
    const handles=[...new Set(manual.map(m=>m.handle))];
    const declarations=handles.map((_,i)=>"$h"+i+":String!").join(",");
    const fields=handles.map((_,i)=>"p"+i+":product(handle:$h"+i+"){variants(first:12){nodes{id sku availableForSale price{amount currencyCode}}}}").join("\\n");
    const query="query MatchSelections($cc:CountryCode!,$language:LanguageCode!,"+declarations+") @inContext(country:$cc,language:$language){"+fields+"}";
    const data=handles.length?await call(query,{cc,language,...Object.fromEntries(handles.map((h,i)=>["h"+i,h]))}):{};
    const lines=[...plain];
    const units=price=>price&&price.currencyCode===currency?Math.round(Number(price.amount)*factor):NaN;
    for(const m of manual){
      const variants=data?.["p"+handles.indexOf(m.handle)]?.variants?.nodes?.filter(x=>x.sku===m.sku);
      if(variants?.length!==1||!variants[0].availableForSale)return {issue:"selection"};
      const v=variants[0];
      if(units(v.price)!==m.unit)return {issue:"price"};
      lines.push({merchandiseId:v.id,attributes:m.attributes,quantity:m.quantity});
    }
    const expected=new Map();
    for(const line of lines)lineValue(expected,signature(line),line.quantity);
    if(lines.length>(manual.some(m=>/^m13-p[12]-/.test(m.handle))?200:50))return {issue:"quantity"};
    const codes=[...new Set(manual.map(m=>m.code).filter(Boolean))];
    const options={cc,language,cart:{buyerIdentity:{countryCode:cc},lines,...(codes.length?{discountCodes:codes}:{})}};
    const result=(await call(createQuery,options))?.cartCreate;
    const cart=result?.cart;
    if(!cart||result.warnings?.length||result.userErrors?.length||cart.lines.pageInfo.hasNextPage||
      cart.totalQuantity!==lines.reduce((sum,l)=>sum+l.quantity,0))return {issue:"availability"};
    for(const line of cart.lines.nodes){
      const k=signature({...line,merchandiseId:line.merchandise?.id});
      if(expected.get(k)!==line.quantity)return {issue:"availability"};
      expected.delete(k);
    }
    if(expected.size)return {issue:"availability"};
    if(codes.some(code=>!cart.discountCodes?.some(v=>v.code===code&&v.applicable===true)))return {issue:"price"};
    if(units(cart.cost.subtotalAmount)!==gross||units(cart.cost.totalAmount)!==basis)return {issue:"price"};
    const url=cleanShopLink(cart.checkoutUrl,origin);
    return url?{url}:{issue:"retry"};
  }
  return {createSelection,cleanShopLink};
})());
const photoPay=paymentUI();
function hasLegends(bill){
    return !!(bill.legends||bill.legendsInvalid||bill.payload.lines.some(([id])=>id.startsWith("^"))||
      [...cart.keys()].some(id=>photoMerchant.retail.has(id)||id==="new-ref-05"));
  }
  function checkoutGuide(){`],
  ["      function displayBill(){const bill=summary();return ext?.planner?.combine(bill)||bill}function renderSideCart(){", `      function displayBill(){
    // Existing kits already have allocated amounts. Ordinary lines in a mixed
    // bag precede the kits and Legends in the order-wide discount calculation.
    // Update just their presentation, retaining the original checkout inputs.
    function finish(value){
      if(!setup.shopifyPromoSynced||value.payload.subtotal!==value.shippingBasis||
          !(value.legends||[...cart.keys()].some(k=>photoMerchant.retail.has(k)||k==="new-ref-05")))return value;
      const allocated=Object.assign([],value.lineTotals),factor=10**setup.rates[m][2];
      let gross=0,prior=0;
      for(const [id,q] of value.payload.lines){
        if(id.startsWith("@")||id.startsWith("^")||allocated[id]!=null)continue;
        const [slug,code]=id.split("~"),product=byId.get(slug);
        if(!product)return value;
        gross+=q*Math.round(quoteItem(product,code).regular*factor);
        const due=photoMerchant.net(gross,value.photoRates);
        if(!Number.isSafeInteger(due)||due<prior)return value;
        allocated[id]=due-prior;
        prior=due;
      }
      return {...value,lineTotals:allocated};
    }
    const lab=ext?.legendShelf?.lab;
    const picks=lab?.selectionState?.();
    if(!picks?.picks?.length&&![...cart.keys()].some(k=>photoMerchant.retail.has(k)||k==="new-ref-05")){
      const normal=summary();return ext?.planner?.combine(normal)||normal;
    }
    const bill=summary(picks?.joined),base=ext?.planner?.combine(bill)||bill;
    const direct=lab?.combine(base,picks)||base;
    const projected=projectCart(base,ext?.planner,summary,picks?.joined,10**setup.rates[m][2]);
    if(!projected)return finish(direct);
    const priced=lab?.combine(projected,picks)||projected;
    if(priced.payload.total<direct.payload.total)return finish(priced);
    return finish(lab?.combine(base,picks)||base);
  }function renderSideCart(){`],
  ["      (count?'<div class=\"side-bottom checkout\">'+bill.totals+'<p class=\"cart-fine\">'+checkoutGuide()+'</p>'+parity+ext.shopLink(bill)+'</div>':\"\");", `      (count?'<div class="side-bottom checkout">'+bill.totals+(hasLegends(bill)?photoPay(bill):'<p class="cart-fine">'+checkoutGuide()+'</p>'+parity+ext.shopLink(bill))+'</div>':"");`],
  ["    const pay=bill&&lines.length?bill.totals+parityNotice+ext.shopLink(bill)+\n      '<p class=\"fine address-note\">'+(canonical?checkoutGuide():tr(\"Shipping to \"+region(m)+\"? Pay in \"+m+\". If Shop Pay uses a different address, update it at checkout to see the right currency.\",\"¿Envío a \"+region(m)+\"? Paga en \"+m+\". Si Shop Pay usa otra dirección, cámbiala al pagar para ver la moneda correcta.\"))+'</p>':", `    const pay=bill&&lines.length?bill.totals+parityNotice+(hasLegends(bill)?photoPay(bill):ext.shopLink(bill))+
      '<p class="fine address-note">'+(canonical?checkoutGuide():tr("Shipping to "+region(m)+"? Pay in "+m+". If Shop Pay uses a different address, update it at checkout to see the right currency.","¿Envío a "+region(m)+"? Paga en "+m+". Si Shop Pay usa otra dirección, cámbiala al pagar para ver la moneda correcta."))+'</p>':`],
  ["  $(\"#language\").onclick=()=>{l=tr(\"es\",\"en\");resetLink(location.hash);render()};\n  $(\"#market\").onchange=e=>{m=e.target.value;try{sessionStorage.setItem(\"m13-cur\",m)}catch{}resetLink(location.hash);render()};", `  $("#language").onclick=()=>{l=tr("es","en");resetLink(location.hash);render();refreshPhotoBag()};
  function refreshPhotoBag(){if(dialog.open&&panel.querySelector("button[data-photo-pay]"))review()}
  $("#market").onchange=e=>{if(!markets.includes(e.target.value))return;m=e.target.value;try{sessionStorage.setItem("m13-cur",m)}catch{}resetLink(location.hash);render();refreshPhotoBag()};
  addEventListener('pageshow',event=>{if(event.persisted){bag();refreshPhotoBag()}});`],
  ["  entry.onclick=foot.onclick=open;", `  foot.onclick=open;entry.onclick=()=>document.dispatchEvent(new Event("m13:legend-search"));`],
  ["    entry.title=foot.textContent=title();\n    entry.setAttribute(\"aria-label\",title());\n    entry.innerHTML=icon(\"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 2.8c-.8.35-1 1-1 2M12 17h.01\")+`<span>${tr(\"Help\",\"Ayuda\")}</span>`;", `    foot.textContent=title();
    entry.removeAttribute('aria-haspopup');entry.removeAttribute('aria-controls');
    entry.title=tr("Search characters","Buscar personajes");
    entry.setAttribute("aria-label",entry.title);
    entry.innerHTML=icon("M20.9 21 16 16M17.8 10.4a7.4 7.4 0 1 1-14.8 0 7.4 7.4 0 1 1 14.8 0");`],
  ["      if(!fits(entry))continue;", `      if(!fits(entry)||api.unpackOffer?.(entry))continue;`],
  ["    if(!fits(line))return false;", `    if(dialog?.querySelector?.('.arrival-detail .arrival-image[data-waiting]'))return false;
    if(!fits(line))return false;
    if(api.unpackOffer?.(line)){
      if(dialog?.open&&dialog!==api.dialog)dialog.close();
      api.reviewBag();return true;
    }`],
  ["  function combine(bill){\n    if(!bag.length){", `  function combine(bill,priced=bag,reference=0){
    if(!priced.length){`],
  ["    for(const [i,entry] of bag.entries()){", `    for(const [i,entry] of priced.entries()){`],
  ["    const saving=(label,amount)=>amount>0?line(label,\"−\"+price(amount),\"positive\"):\"\";", `    if(reference>payload.regularSub){
      setsOff+=reference-payload.regularSub;payload.regularSub=reference;
    }
    const saving=(label,amount)=>amount>0?line(label,"−"+price(amount),"positive"):"";`],
  ["  return {cards,mount,arrival,addArrival,collection,kitAction,read,preset,restore,combine,row,checkout,save:()=>bag.slice(),", `  return {cards,mount,arrival,addArrival,collection,kitAction,read,preset,restore,combine,row,checkout,memberOption,save:()=>bag.slice(),`],
  ["  function navigate(page,{replacePanel=false,toCatalog=false}={}) {", `  (function globalSearch(){
 const alignLegends=()=>{
   if(new URL(location.href).searchParams.get('collection')!=='legends'||(location.hash&&location.hash!=='#new')||document.querySelector('dialog[open]'))return;
   const target=document.querySelector('[data-shelf="anime"] .shelf-heading');
   if(!target?.offsetWidth)return;
   const top=Math.max(58,document.querySelector('header')?.offsetHeight||0);
   window.scrollBy({top:target.getBoundingClientRect().top-top-12,behavior:'instant'});
 };
 window.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(alignLegends)),{once:true});
 document.addEventListener('m13:legend-search',()=>{
   if(current!=='shop')navigate('shop',{toCatalog:true});
   else toggleMenu(false);
   const filter=document.querySelector('#filters [data-filter="anime"]');
   if(filter&&filter.getAttribute('aria-pressed')!=='true')filter.click();
   const focus=()=>{
     const input=document.querySelector('[data-shelf="anime"] .ls-find input');
     if(!input)return;
     input.focus({preventScroll:true});
     const heading=input.closest('.shelf-heading');
     const offset=Math.max(60,document.querySelector('header')?.getBoundingClientRect().bottom||0);
     window.scrollBy({top:heading.getBoundingClientRect().top-offset-12,behavior:'instant'});
   };
   focus();requestAnimationFrame(focus);
 });
})();
  function navigate(page,{replacePanel=false,toCatalog=false}={}) {`],
  ["        if(!helpDialog.open)$(\"#help-button\")?.click();", `        if(!helpDialog.open)$("#help-footer")?.click();`],
  ["      const add=el.querySelector(\"[data-arrival-buy]\");\n      if(add){", `      const add=el.querySelector("[data-arrival-buy]");
      if(state==="pending")for(const control of el.querySelectorAll("[data-mix-add],[data-mix-units]"))control.disabled=true;
      if(add){`]
];
// The same list the live shelf searches, for the private search report only.
export const liveLegends=()=>[...shelf.matchAll(/^(\{"key":".*\}),?$/gm)].map(m=>JSON.parse(m[1]));
export function finishLegends(html,nonce,review=false){
  const start=html.indexOf('const legendShelf=(function bindHosted');
  const end=html.indexOf('const base=(',start);
  if(start<0||end<=start)throw Error('Legends shelf renderer');
  let page=html.slice(0,start)+shelf+'\n      '+html.slice(end);
  // Fail the build on incompatible renderer changes. A request never supplies
  // a substitution or a checkout destination.
  for(const [before,after] of changes){
    const index=page.indexOf(before);
    if(index<0)throw Error('Legends mount: '+before.slice(0,46));
    page=page.slice(0,index)+after+page.slice(index+before.length);
  }
  if(review){
    // A review bag is validated by the review host with the review variant
    // map. Never call the production-only selected-bag or search endpoints.
    const edits=[
      ['const photoURL="/api/selected-bag"', 'const photoURL=location.pathname.replace(/[/]$/,"")+"/try/legend-bag"'],
      ["after:(raw,results)=>labApi.searchDemand?.(raw,results)", "after:null"],
    ];
    for(const [a,b] of edits){
      if(page.split(a).length!==2)throw Error("Preview shelf integration: "+a.slice(0,40));
      page=page.replace(a,()=>b);
    }
  }
  return page.replace('</head>',()=>'<style>'+style+'</style><script nonce="'+nonce+'">'+merchant+'</script></head>');
}
