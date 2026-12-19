(() => {
  'use strict';
  const rows=window.M13_FIRST_LOOK;
  const $=id=>document.getElementById(id);
  const all=(s,scope=document)=>Array.from(scope.querySelectorAll(s));
  const map=new Map((Array.isArray(rows)?rows:[]).map(r=>[r.sku,r]));
  const labels={
    jump:['Skip to figures','Ir a las figuras'],
    teaser:['MISIÓN13 SHOP · FIRST LOOK','TIENDA MISIÓN13 · AVANCE'],
    scene:['RED VS. THE COLLECTOR','ROJO VS. EL COLECCIONISTA'],
    sceneAlt:['Red crossing swords with the Collector','Rojo cruza espadas con el Coleccionista'],
    headline1:['FROM THE SCREEN','DE LA PANTALLA'],headline2:['TO YOUR SHELF.','A TU REPISA.'],
    lead:['Meet the first MISIÓN13 figures. Save the ones you want on your shelf while we get the shop ready.','Conoce las primeras figuras de MISIÓN13. Guarda tus favoritas mientras preparamos la tienda.'],
    explore:['Explore figures','Ver figuras'],notify:['Get a launch alert','Avisarme al abrir'],
    first:['Collection','Colección'],episodes:['Episodes','Episodios'],faq:['FAQ','Preguntas'],saved:['Wishlist','Mi lista'],
    ideas:['Concepts','Conceptos'],choose:['Pick your squad','Elige tu escuadrón'],line:['COLLECTION 01','COLECCIÓN 01'],
    ideasTitle:['What should we make next?','¿Qué hacemos después?'],ideaLine:['IN THE WORKSHOP','EN EL TALLER'],
    ideaNote:['These 16 ideas are still on the drawing board. Save the ones you’d like to see made.','Estas 16 ideas siguen en desarrollo. Guarda las que te gustaría ver hechas realidad.'],
    wishlistTitle:['Your wishlist','Tu lista de deseos'],wishlistLine:['SAVED ON THIS DEVICE','EN ESTE DISPOSITIVO'],
    listNote:['These picks are saved in this browser. Tap a heart again to remove a pick.','Esta lista se guarda en este navegador. Toca el corazón otra vez para quitar una figura.'],
    collectionNote:['Tap a figure for a closer look. Use the heart to save it. Orders are still closed.','Toca una figura para verla de cerca. Usa el corazón para guardarla. Aún no hay ventas.'],
    localOnly:['Hearts are saved only in this browser right now.','Por ahora, los corazones solo se guardan en este navegador.'],
    privacy:['Privacy','Privacidad'],samples:['See sample catalog','Ver catálogo de muestra'],
    missingPhoto:['Photo unavailable','Foto no disponible'],
    empty:['Your wishlist is empty. Tap a heart to save your first pick.','Tu lista está vacía. Toca un corazón para guardar tu primera figura.'],
    filters:['Choose a collection','Elegir colección'],more:['Show all','Ver todo'],less:['Show fewer','Ver menos'],close:['Close','Cerrar'],
    crew:['SQUAD','ESCUADRÓN'],rivals:['RIVAL','RIVAL'],gear:['SETS & GEAR','SETS Y ACCESORIOS'],concept:['CONCEPT','CONCEPTO'],
    conceptNote:['This design is an idea. A release hasn’t been confirmed.','Este diseño es una idea. Aún no se ha confirmado su lanzamiento.'],
    previewNote:['Preview only. Final designs and accessories may change.','Solo es un avance. Los diseños y accesorios pueden cambiar.'],
    add:['Save to wishlist','Guardar en mi lista'],remove:['Remove from wishlist','Quitar de mi lista'],
    added:['Saved','Guardado'],removed:['Removed','Eliminado'],saving:['Saving…','Guardando…'],
    changed:['Wishlist updated in a different tab.','La lista cambió en otra pestaña.'],
    wishError:['Couldn’t update your wishlist. Check the connection and try again.','No se pudo actualizar tu lista. Revisa la conexión e inténtalo de nuevo.'],
    storageError:['Allow site storage to save your wishlist in this browser.','Permite el almacenamiento del sitio para guardar tu lista en este navegador.'],
    official:['Site navigation','Navegación del sitio']
  };
  let lang=document.documentElement.lang==='en'?'en':'es';
  const t=key=>labels[key][lang==='en'?0:1];
  function textLabels(){
    lang=document.documentElement.lang==='en'?'en':'es';
    all('[data-drop]').forEach(el=>el.textContent=t(el.dataset.drop));
    $('duel-pic').alt=t('sceneAlt');
    document.querySelector('.first-nav').setAttribute('aria-label',t('official'));
  }
  // A lost product file still leaves a readable, bilingual static collection.
  if(map.size!==29)return;
  const heart=$('view-saved').querySelector('svg');
  const prefix='m13_first_1_';
  const storage=sku=>{
    let value;
    try{value=JSON.parse(localStorage.getItem(prefix+sku));}catch(e){if(!(e instanceof SyntaxError))throw e;}
    return {active:value?.active===true,id:null};
  };
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chosen=new Set(),pending=new Set();
  let view='first',expanded=false,current=null,toastTimer=null,rememberFocus=null;
  const modal=$('details-drop');
  function refresh(){
    chosen.clear();
    for(const sku of map.keys())try{if(storage(sku).active)chosen.add(sku)}catch{}
    counts();
  }
  function counts(){
    all('[data-count]').forEach(b=>b.textContent=chosen.size);
    $('view-saved').setAttribute('aria-label',t('wishlistTitle')+' ('+chosen.size+')');
    $('view-saved').classList.toggle('has-saved',chosen.size>0);
  }
  function toast(text){
    clearTimeout(toastTimer);
    const el=$('drop-feedback');
    el.textContent=text;
    toastTimer=setTimeout(()=>el.textContent='',3200);
  }
  function pics(host,r,large=false){
    host.classList.toggle('light',r.light);
    host.classList.toggle('twin',r.photos.length===2);
    const images=r.photos.map(src=>{
      const img=document.createElement('img');
      img.alt=large&&r.photos.length===1?r.title[lang]:'';
      img.addEventListener('error',()=>{
        const label=document.createElement('span');label.className='missing-photo';label.textContent=t('missingPhoto');
        img.replaceWith(label);
      },{once:true});
      img.loading=large?'eager':'lazy';img.decoding='async';img.src=src;
      return img;
    });
    host.replaceChildren(...images);
  }
  function heartButton(el,r){
    const has=chosen.has(r.sku),wait=pending.has(r.sku);
    el.dataset.save=r.sku;
    el.setAttribute('aria-label',t(wait?'saving':has?'remove':'add')+' · '+r.title[lang]);
    el.setAttribute('aria-pressed',String(has));
    el.setAttribute('aria-busy',String(wait));
    el.setAttribute('aria-disabled',String(wait));
    if(el.id==='detail-heart')el.querySelector('span').textContent=t(wait?'saving':has?'remove':'add');
  }
  function updateButtons(sku){
    for(const b of all('[data-save]'))if(b.dataset.save===sku)heartButton(b,map.get(sku));
    counts();
  }
  function card(r){
    const tile=document.createElement('article');
    tile.className='figure';
    const detail=document.createElement('button');
    detail.type='button';detail.className='figure-open';detail.dataset.detail=r.sku;
    detail.setAttribute('aria-haspopup','dialog');
    const frame=document.createElement('span'); frame.className='shot';pics(frame,r);
    const category=document.createElement('small');category.textContent=t(r.group==='ideas'?'concept':r.group);
    const title=document.createElement('strong');title.textContent=r.title[lang];
    detail.append(frame,category,title);
    const like=document.createElement('button');
    like.type='button';like.className='like';like.append(heart.cloneNode(true));heartButton(like,r);
    tile.append(detail,like);
    return tile;
  }
  function draw(){
    const previous=document.activeElement;
    const restore=$('lineup').contains(previous)?previous.dataset:null;
    const saved=view==='saved', ideas=view==='ideas';
    $('collection-title').textContent=t(saved?'wishlistTitle':ideas?'ideasTitle':'choose');
    document.querySelector('.gallery-intro .drop-kicker span').textContent=t(saved?'wishlistLine':ideas?'ideaLine':'line');
    $('collection-note').textContent=t(saved?'listNote':ideas?'ideaNote':'collectionNote');
    document.querySelector('.list-privacy span').textContent=t('localOnly');
    all('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===view)));
    const visible=rows.filter(r=>saved?chosen.has(r.sku):(r.group==='ideas')===ideas);
    $('empty-list').hidden=visible.length>0;
    $('more').hidden=saved || visible.length<=8;
    $('more').textContent=expanded?t('less'):t('more')+' ('+visible.length+')';
    $('lineup').replaceChildren(...(expanded||saved?visible:visible.slice(0,8)).map(card));
    if(restore){
      const target=all('#lineup button').find(b=>restore.save?b.dataset.save===restore.save:b.dataset.detail===restore.detail);
      (target||$('filters').querySelector('[aria-pressed=true]')).focus({preventScroll:true});
    }
  }
  function showDetails(r){
    current=r;
    pics($('detail-photo'),r,true);
    $('detail-title').textContent=r.title[lang];$('detail-description').textContent=r.blurb[lang];
    $('detail-type').textContent=t(r.group==='ideas'?'concept':r.group);
    $('detail-note').textContent=t(r.group==='ideas'?'conceptNote':'previewNote');
    heartButton($('detail-heart'),r);
    if(!modal.open){rememberFocus=document.activeElement;modal.showModal();modal.scrollTop=0;}
  }
  const hashes={first:'#collection',ideas:'#concepts',saved:'#wishlist'};
  function selectView(pane,jump,remember=true){
    view=pane;expanded=false;refresh();draw();
    if(remember&&location.hash!==hashes[pane]){
      // Changing a collection filter should not add a browser history entry.
      // replaceState does not emit hashchange, so inform the account panel explicitly.
      try{
        history.replaceState(history.state,'',location.pathname+location.search+hashes[pane]);
        window.dispatchEvent(new Event('m13:collectionchange'));
      }catch{ location.hash=hashes[pane]; }
    }
    if(jump){$('collection').focus({preventScroll:true});$('collection').scrollIntoView({behavior:reduced()?'instant':'smooth'});}
  }
  function routeView(){
    const pane=Object.keys(hashes).find(k=>hashes[k]===location.hash);
    if(pane){
      selectView(pane,false,false);
      $('collection').focus({preventScroll:true});
      $('collection').scrollIntoView({behavior:'instant'});
    }else if(location.hash==='#launch')$('launch').scrollIntoView({behavior:'instant'});

  }
  function toggle(sku){
    if(!map.has(sku)||pending.has(sku))return;
    pending.add(sku);updateButtons(sku);
    const was=chosen.has(sku),key=prefix+sku;
    const position=all('#lineup .like').findIndex(n=>n.dataset.save===sku);
    const reason='storageError';
    try{
      const record=storage(sku);
      if(record.active!==was){refresh();draw();toast(t('changed'));return;}
      localStorage.setItem(key,JSON.stringify({active:!was,id:null}));
      refresh();
      if(view==='saved'){
        draw();
        if(!modal.open){
          const remaining=all('#lineup .like');
          (remaining[Math.min(position,remaining.length-1)]||$('empty-list').querySelector('button')).focus({preventScroll:true});
        }
      }
      if(!modal.open)toast(t(was?'removed':'added')+' · '+map.get(sku).title[lang]);
      else $('detail-note').textContent=t(was?'removed':'added')+' · '+t(map.get(sku).group==='ideas'?'conceptNote':'previewNote');
    }catch(e){
      if(modal.open)$('detail-note').textContent=t(reason);else toast(t(reason));
    }finally{pending.delete(sku);updateButtons(sku)}
  }
  function language(){
    textLabels();
    $('filters').setAttribute('aria-label',t('filters'));
    all('.drop-close').forEach(b=>b.setAttribute('aria-label',t('close')));
    refresh();draw();
    if(modal.open&&current)showDetails(current);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-dismiss'))b.closest('dialog').close();
    else if(b.dataset.go)selectView(b.dataset.go,true);
    else if(b.dataset.pane)selectView(b.dataset.pane,false);
    else if(b.dataset.detail)showDetails(map.get(b.dataset.detail));
    else if(b.dataset.save){
      toggle(b.dataset.save);
    }
  });
  $('more').addEventListener('click',()=>{
    expanded=!expanded;draw();
    if(!expanded){$('collection').scrollIntoView({behavior:'instant'});$('filters').querySelector('[aria-pressed="true"]').focus({preventScroll:true});}
    else all('#lineup .figure-open')[8]?.focus();
  });
  for(const d of [modal])d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const b=d.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();
  });
  modal.addEventListener('close',()=>{
    if(rememberFocus&&!rememberFocus.isConnected)$('filters').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    rememberFocus=null;current=null;
  });
  window.addEventListener('m13language',language);
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix)){refresh();draw();if(modal.open&&current)heartButton($('detail-heart'),current)}});
  window.addEventListener('pageshow',e=>{if(e.persisted){refresh();draw();}});
  window.addEventListener('hashchange',routeView);
  language();
  $('collection').setAttribute('aria-labelledby','collection-title');
  $('first-static').remove();
  $('first-interactive').hidden=$('view-saved').hidden=false;
  all('[data-explore]').forEach(a=>{
    a.removeAttribute('data-collection');a.setAttribute('href','#collection');
    a.addEventListener('click',e=>{
      if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
      if(view!=='first')selectView('first',false,false);
      $('collection').focus({preventScroll:true});
    });
  });
  if(['#launch',...Object.values(hashes)].includes(location.hash))requestAnimationFrame(routeView);
})();
