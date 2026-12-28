// The stop-motion exercise is fully local. No file picker or upload code is
// included in the storefront response unless all server capabilities are ready.
export function clipLesson({tr,link,lead,content,drawIntake}){
  const poses=[
    [104,95,5,24,18,-26,-8,-24,35],[100,105,17,40,34,-56,-46,-55,2],
    [97,115,30,60,50,-85,-63,-90,-48],[109,95,21,41,29,-52,-29,38,89],
    [121,72,15,20,18,-13,-29,102,148],[132,54,9,42,41,-36,-70,124,148],
    [143,47,6,49,44,-20,-75,136,159],[155,45,4,56,44,-14,-74,141,163],
    [168,48,2,50,46,-18,-65,126,160],[181,59,0,46,41,-15,-52,102,135],
    [193,79,-6,30,27,-6,-29,74,114],[204,97,6,29,20,-28,-24,56,78],
    [211,113,24,54,49,-66,-44,83,92],[214,104,17,35,29,-47,-29,40,60],
    [216,95,8,24,18,-26,-8,-7,17]
  ];
  function frame(i){
    const [x,y,lean,k,k2,a,a2,u,v]=poses[i];
    const point=([x,y],deg,len)=>[Math.round(x+Math.sin(deg*Math.PI/180)*len),Math.round(y+Math.cos(deg*Math.PI/180)*len)];
    const line=(p,q,width,color)=>`<path d="M${p.join(' ')}L${q.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    const hip=[x,y],neck=point(hip,180-lean,26),head=point(neck,180-lean,12);
    function limb(base,joint,tip,color,foot=false){
      return line(base,joint,10,"#181b23")+line(base,joint,7,color)+line(joint,tip,10,"#181b23")+
        line(joint,tip,7,color)+(foot?line(tip,[tip[0]+8,tip[1]],7,"#d3d4db"):"")+
        `<circle cx="${joint[0]}" cy="${joint[1]}" r="3.6" fill="#1b1c20" stroke="#a5a7b0"/>`;
    }
    const leg=(k,a,c)=>{const knee=point(hip,k,22),foot=point(knee,a,23);if(i<4||i>10)foot[1]=136;return limb(hip,knee,foot,c,true)};
    const arm=(u,v,c)=>{const elbow=point(neck,u,18);return limb(neck,elbow,point(elbow,v,17),c)};
    return `<ellipse cx="${x}" cy="142" rx="${Math.min(32,y/3)}" ry="3" fill="#ffffff" opacity="${y/550}"/>`+
      leg(k2,a2,"#9e273d")+arm(-u*.72,36-v*.75,"#ad233f")+line(hip,neck,17,"#ee334f")+
      line(hip,neck,7,"#a41432")+leg(k,a,"#ff455d")+arm(u,v,"#ff455d")+
      `<g transform="translate(${head.join(' ')}) rotate(${lean})"><rect x="-8" y="-9" width="17" height="17" rx="5" fill="#ff455d"/><rect x="-1" y="-4" width="11" height="5" rx="2" fill="#f3f5ff"/></g>`;
  }
  const step=i=>i<3?tr("Bend the knees","Flexiona las rodillas"):i<6?tr("Push up","Impúlsate"):
    i<9?tr("Pause at the top","Haz una pausa en el aire"):i<12?tr("Reach for the ground","Baja los pies"):tr("Soften the landing","Amortigua la caída");
  function html(){
    return lead(tr("Fan clips","Clips de fans"),drawIntake?
      tr("Private submissions are open to approved adults.","Aceptamos envíos privados de adultos autorizados."):
      tr("Submissions are closed. Try a jump in 15 photos while you plan your scene.","Los envíos están cerrados. Prueba a crear un salto con 15 fotos mientras preparas tu escena."))+
    `<div class="lesson-grid"><section class="pose-book" aria-labelledby="pose-name">
      <div class="pose-top"><h2 id="pose-name">${tr("One small jump","Un pequeño salto")}</h2><span>01 / 15</span></div>
      <svg viewBox="0 -15 320 177" aria-hidden="true"><path stroke="#525460" stroke-dasharray="3 4" d="M12 142H308"/>
        <g class="pose-art">${frame(0)}</g>
      </svg>
      <div class="pose-foot"><b aria-hidden="true">${step(0)}</b><button type="button" class="pages-quiet" data-play-pose>${tr("Play","Reproducir")}</button></div>
      <input type="range" min="1" max="15" value="1" aria-label="${tr("Frame","Fotograma")}" aria-valuetext="1 / 15 · ${step(0)}">
      </section>
      <aside class="pose-notes"><h2>${tr("Make it move","Dale movimiento")}</h2><ol>
        <li>${tr("Keep your phone still. Take a photo of the starting pose.","Fija el teléfono. Toma una foto de la postura inicial.")}</li>
        <li>${tr("Bend the knees a little more for each photo. Use a stand for the jump.","Dobla un poco más las rodillas en cada foto. Usa un soporte para el salto.")}</li>
        <li>${tr("Move less near the top so the figure hangs in the air.","Mueve menos la figura en lo más alto para que parezca flotar.")}</li>
      </ol>${link("videos",tr("Watch episodes","Ver episodios")+' →',"pages-more")}</aside></div>`+
      (drawIntake?drawIntake(link):`<p class="clip-privacy">${tr("Film only your figures. Keep people, voices, names and personal details out of the scene.","Graba solo tus figuras. Evita mostrar personas, voces, nombres y datos personales.")}</p>`);
  }
  function mount(){
    const box=content.querySelector(".pose-book");
    if(!box)return;
    const field=box.querySelector("input"),btn=box.querySelector("button");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function show(i){
      field.value=String(i+1);box.querySelector(".pose-art").innerHTML=frame(i);
      box.querySelector(".pose-top span").textContent=String(i+1).padStart(2,"0")+" / 15";
      box.querySelector(".pose-foot b").textContent=step(i);
      field.setAttribute("aria-valuetext",(i+1)+" / 15 · "+step(i));
    }
    function stop(){
      clearInterval(timer);timer=null;
      btn.textContent=reduced.matches?tr("Next frame","Siguiente"):tr("Play","Reproducir");
    }
    const visibility=()=>{if(document.hidden)stop()};
    document.addEventListener("visibilitychange",visibility);
    reduced.addEventListener("change",stop);
    stop();
    field.oninput=()=>{stop();show(+field.value-1)};
    btn.onclick=()=>{
      if(timer)return stop();
      if(reduced.matches)return show(+field.value%poses.length);
      if(+field.value===poses.length)show(0);
      btn.textContent=tr("Pause","Pausar");
      timer=setInterval(()=>{
        if(document.hidden||!box.isConnected)return stop();
        show(+field.value);
        if(+field.value===poses.length)stop();
      },140);
    };
    return ()=>{stop();reduced.removeEventListener("change",stop);document.removeEventListener("visibilitychange",visibility)};
  }
  return {html,mount};
}

// Serialized only for a configured intake. Browser checks improve feedback.
// The server revalidates permission, session, consent and the actual bytes.
export function clipIntake({tr,lang,content,core,post,currentSignal}){
  const version="clips-20261228-1";
  function render(link){
    const account=link("account",tr("Verify in Account","Verificar en Cuenta"),"pages-more");
    return `<section class="clip-intake" aria-labelledby="clip-title"><h2 id="clip-title">${tr("Send a clip for review","Enviar un clip para revisión")}</h2>
      <p>${tr("Only adults with previous approval can submit, including authorized parents or guardians. Verify with Shopify before choosing a file.","Solo pueden enviar clips los adultos con autorización previa, incluidos padres o tutores autorizados. Verifica tu cuenta con Shopify antes de elegir un archivo.")} ${account}</p>
      <p role="status" data-access></p>
      <form id="clip-form" method="post" class="service-form" autocomplete="off" hidden>
        <h2>${tr("Private upload","Envío privado")}</h2>
        <p id="clip-format">${tr("Silent MP4 (H.264), up to 30 seconds, 1080p and 8 MiB. Show only your figures. No people, voices, music, third-party footage, names or location data.","MP4 sin audio (H.264) de hasta 30 segundos, 1080p y 8 MiB. Muestra solo tus figuras. Evita personas, voces, música, videos de terceros, nombres y datos de ubicación.")}</p>
        <label>${tr("Choose a clip","Elige un clip")}<input type="file" accept=".mp4,video/mp4" aria-describedby="clip-format" required></label>
        <p>${tr("MISIÓN13 uses your verified account to review your clip and contact you. We check the file privately for safety. Access to the submission and permission record ends within 28 days. Contact us before publication to withdraw permission.","MISIÓN13 usa tu cuenta verificada para revisar tu clip y contactarte. Hacemos un análisis de seguridad privado. El acceso al envío y al registro de permisos termina en un plazo de 28 días. Escríbenos antes de la publicación para retirar tu permiso.")} ${link("feedback")} · <a href="https://mision13.com/privacy/" target="_blank" rel="noopener noreferrer">${tr("Privacy","Privacidad")}</a></p>
        <label class="check-row"><input type="checkbox" name="adult" required><span>${tr("I am 18 or older and legally an adult where I live. If I submit for a minor, I am their parent or legal guardian and can grant these permissions.","Tengo al menos 18 años y soy mayor de edad donde vivo. Si envío en nombre de un menor, soy su madre, padre o tutor legal y puedo otorgar estos permisos.")}</span></label>
        <label class="check-row"><input type="checkbox" name="rights" required><span>${tr("I own or have permission to use everything in this clip. Everyone involved has agreed. No person is identifiable.","Todo el contenido del clip es mío o tengo permiso para usarlo. Todos los participantes han dado su consentimiento. No se puede identificar a ninguna persona.")}</span></label>
        <label class="check-row"><input type="checkbox" name="license" required><span>${tr("I keep my rights and grant MISIÓN13 non-exclusive permission to edit, caption and publicly share my clip worldwide on its website, YouTube, Instagram and TikTok for one year from submission. I can withdraw before publication.","Conservo mis derechos y otorgo a MISIÓN13 permiso no exclusivo para editar, subtitular y compartir el clip públicamente en todo el mundo en su sitio web, YouTube, Instagram y TikTok durante un año desde el envío. Puedo retirar el permiso antes de la publicación.")}</span></label>
        <p>${tr("We’ll confirm selection, gift and delivery terms with you before using a clip. Sending one does not guarantee publication or a figure. No purchase or follow required.","Antes de usar un clip, confirmaremos contigo la selección, el regalo y las condiciones de envío. Enviarlo no garantiza que se publique ni que recibas una figura. No hace falta comprar ni seguir una cuenta.")}</p>
        <small>${tr("Permission version","Versión del permiso")} · ${version}</small>
        <button class="cta" type="submit">${tr("Send for review","Enviar para revisión")}</button>
        <p data-clip-status role="status" tabindex="-1"></p>
      </form></section>`;
  }
  function clear(){
    const form=content.querySelector("#clip-form");
    if(form){
      form.reset();form.hidden=true;form.onsubmit=null;form.removeAttribute("aria-busy");
      for(const field of form.elements)field.disabled=false;
      form.querySelector("[data-clip-status]").textContent="";
      content.querySelector("[data-access]").textContent="";
    }
  }
  async function mount(){
    const form=content.querySelector("#clip-form");
    if(!form||!core.isMember())return;
    const signal=currentSignal(),note=content.querySelector("[data-access]");
    const ready=()=>!signal.aborted&&form.isConnected&&core.isMember();
    const blocked=()=>{clear();note.textContent=tr("A current Shopify verification and prior approval are required.","Se requieren verificación vigente de Shopify y autorización previa.")};
    note.textContent=tr("Checking access…","Verificando acceso…");
    try{
      const r=await post("clips/access");
      if(!ready())return;
      if(r.version!==version)return blocked();
      note.textContent="";form.hidden=false;
    }catch{if(ready())blocked();return}
    const picker=form.querySelector("input[type=file]"),status=form.querySelector("[data-clip-status]");
    const fields=[...form.elements];
    let busy=false;
    form.onsubmit=async e=>{
      e.preventDefault();
      if(busy||!ready()||!form.reportValidity())return;
      const file=picker.files[0];
      if(!file||!/\.mp4$/i.test(file.name)||file.type!=="video/mp4"||file.size<128||file.size>8*1024*1024){
        status.textContent=tr("Choose an MP4 up to 8 MiB.","Elige un MP4 de hasta 8 MiB.");picker.focus();return;
      }
      const flags={version,lang:lang(),size:file.size};
      for(const key of ["adult","rights","license"])flags[key]=form.elements.namedItem(key).checked;
      busy=true;fields.forEach(f=>f.disabled=true);form.setAttribute("aria-busy","true");
      status.textContent=tr("Checking permissions…","Verificando permisos…");
      try{
        const {ticket}=await post("clips/consent",flags,signal);
        if(!ready())return;
        if(typeof ticket!=="string"||!/^[\w-]{43}$/.test(ticket))throw Error();
        status.textContent=tr("Sending for private review…","Enviando para revisión privada…");
        const res=await fetch("/api/preview-member/shop/clips/upload",{method:"POST",body:file,signal,
          credentials:"same-origin",cache:"no-store",redirect:"error",referrerPolicy:"origin",
          headers:{"Content-Type":"video/mp4","X-M13-Service":"1","X-M13-Clip":ticket}});
        if(!res.ok)throw Error(({401:"verify",422:"format",429:"retry"})[res.status]||"upload");
        if((await res.json()).accepted!==true)throw Error();
        if(ready()){
          clear();note.textContent=tr("Received for private review. Nothing has been published.","Recibido para revisión privada. No se ha publicado nada.");
          note.setAttribute("tabindex","-1");note.focus();
        }
      }catch(err){
        if(!ready())return;
        if(err.message==="verify"){blocked();return}
        status.textContent=err.message==="format"?tr("Check the file format, length and audio restrictions.","Revisa el formato, la duración y las restricciones de audio."):
          err.message==="retry"?tr("The submission limit was reached. Please try later.","Llegaste al límite de envíos. Inténtalo más tarde."):
          tr("We couldn’t confirm receipt. Verify your account and try again.","No pudimos confirmar la recepción. Verifica tu cuenta y vuelve a intentar.");
        status.focus();
      }finally{
        busy=false;fields.forEach(f=>f.disabled=false);form.removeAttribute("aria-busy");
      }
    };
  }
  return {render,mount,clear};
}
