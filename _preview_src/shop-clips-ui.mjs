// The stop-motion exercise is fully local. No file picker or upload code is
// included in the storefront response unless all server capabilities are ready.
export function clipLesson({tr,link,lead,content,drawIntake,inbox,memory={}}){
  const challenges=[
    [tr("Landing","Caída"),tr("Stick the landing","Cae en el blanco"),tr("Make both feet hit the red target. Hold the last pose for two extra photos.","Haz que los dos pies caigan en el blanco rojo. Repite la última pose en dos fotos más."),tr("Tape a paper target to your desk. Bend both knees as the figure lands.","Pega un blanco de papel en la mesa. Dobla las rodillas de la figura al caer.")],
    [tr("The gap","Salto"),tr("Clear the gap","Cruza el abismo"),tr("Build two rooftops from books. Can your figure jump the space between them?","Usa dos libros como azoteas. ¿Tu figura puede saltar de una a otra?"),tr("Take one wide photo to check that both books fit in the frame.","Toma una foto abierta para comprobar que se vean los dos libros.")],
    [tr("Star","Estrella"),tr("Catch the star","Atrapa la estrella"),tr("Pick up a paper star in midair. Keep it in the figure’s hand all the way down.","Atrapa una estrella de papel en el aire. Mantenla en la mano de la figura hasta que toque el suelo."),tr("Place the star where the hand will reach it. Move both together after the catch.","Coloca la estrella al alcance de la mano. Cuando la atrape, mueve las dos juntas.")]
  ];
  let scene=[0,1,2].includes(memory.scene)?memory.scene:0;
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
  function stage(){
    if(scene===1)return `<path d="M0 140H123V160H0M196 160V140H320V160" fill="#3a3130"/><path d="M0 140H123V159M196 159V140H320" fill="none" stroke="#ffb954" stroke-width="2"/><path d="M6 146h114m80 0h120" stroke="#ffb954" stroke-dasharray="6 6" stroke-width="3"/>`;
    return `<path stroke="#a8adb7" stroke-dasharray="3 4" d="M3 141H317"/>`+(scene===0?`<ellipse cx="221" cy="141" rx="40" ry="7" fill="#c60622" stroke="#ff7285" stroke-width="1.5"/><ellipse cx="221" cy="141" rx="25" ry="4" fill="#fff"/><ellipse cx="221" cy="141" rx="14" ry="2" fill="#cd0934"/>`:"");
  }
  function frame(i){
    const [x0,y,lean,k,k2,a,a2,u,v]=poses[i];
    const x=scene===1?Math.round(x0+(x0-154)*.54):x0;
    const point=([x,y],deg,len)=>[Math.round(x+Math.sin(deg*Math.PI/180)*len),Math.round(y+Math.cos(deg*Math.PI/180)*len)];
    const line=(p,q,width,color)=>`<path d="M${p.join(' ')}L${q.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    const hip=[x,y],neck=point(hip,180-lean,26),head=point(neck,180-lean,12);
    function limb(base,joint,tip,color,foot=false){
      return line(base,joint,11,"#12151c")+line(base,joint,8,color)+line(joint,tip,10,"#12151c")+
        line(joint,tip,7,color)+(foot?line(tip,[tip[0]+8,tip[1]],7,"#d3d4db"):"")+
        `<circle cx="${joint[0]}" cy="${joint[1]}" r="3.6" fill="#191b21" stroke="#a5a7b0"/>`;
    }
    const leg=(k,a,c)=>{const knee=point(hip,k,22),foot=point(knee,a,23);if(i<4||i>10)foot[1]=136;return limb(hip,knee,foot,c,true)};
    const arm=(u,v,c)=>{const elbow=point(neck,u,18);return limb(neck,elbow,point(elbow,v,17),c)};
    const hand=point(point(neck,u,18),v,17),star=i<7?[173,-11]:hand;
    return (scene===1&&x>123&&x<196?"":`<ellipse cx="${x}" cy="141" rx="${Math.min(28,y/3)}" ry="3" fill="#090a10" opacity="${y/220}"/>`)+
      leg(k2,a2,"#9e273d")+arm(-u*.72,36-v*.75,"#ad233f")+line(hip,neck,17,"#ef3149")+
      line(hip,neck,7,"#a41432")+leg(k,a,"#ff455d")+arm(u,v,"#ff455d")+
      `<g transform="translate(${head.join(' ')}) rotate(${lean})"><rect x="-8" y="-9" width="17" height="17" rx="5" fill="#ff455d"/><rect x="-1" y="-4" width="11" height="5" rx="2" fill="#f3f5ff"/></g>`+
      (scene===2?`<g transform="translate(${star.join(" ")})"><circle fill="#ffb519" opacity=".15" r="${i===7?20:14}"/><path fill="#ffcd38" stroke="#fff1ac" d="M0 -10L3 -3L10 -3L5 2L6 9L0 5L-6 9L-5 2L-10 -3L-3 -3Z"/></g>`:"")+
      (i===12?`<path stroke="#ffd593" stroke-width="2.5" d="M${x-16} 134l-10 -6m1 10l-12 -2m66 -2l9 -7m-3 11l10 -1"/>`:"");
  }
  const step=i=>i<3?tr("Bend the knees","Flexiona las rodillas"):i<6?tr("Push up","Impúlsate"):
    i<9?(scene===2?tr("Grab the star","Atrapa la estrella"):tr("Pause at the top","Haz una pausa en el aire")):i<12?tr("Reach for the ground","Baja los pies"):tr("Soften the landing","Amortigua la caída");
  function html(){
    const access=tr("Ask about clip access","Consultar cómo participar");
    const subject=encodeURIComponent(tr("MISIÓN13 fan clip · Adult access request","Clip de fan de MISIÓN13 · Solicitud de acceso para adultos"));
    return lead(tr("Fan clips","Clips de fans"),tr("Pick a challenge and film your own ending, one photo at a time.","Elige un reto y graba tu propio final, una foto a la vez."),tr("Stop-motion studio","Taller de stop motion"))+
      `<div class="clip-call"><button type="button" class="cta" data-submit-clip aria-controls="clip-entry" aria-describedby="clip-gate"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg>${tr("Submit a clip","Enviar un clip")}</button>
      <small id="clip-gate">${drawIntake?tr("Private review for approved adults","Revisión privada para adultos autorizados"):tr("Adults can request access first","Los adultos pueden solicitar acceso")}</small></div>
      <div class="lesson-grid"><section class="pose-book" aria-labelledby="pose-name">
        <div class="pose-choices" role="group" aria-label="${tr("Choose a challenge","Elige un reto")}">
          ${challenges.map(([name],i)=>`<button type="button" aria-pressed="${i===scene}" data-scene="${i}"><span aria-hidden="true">0${i+1}</span>${name}</button>`).join("")}
        </div>
        <div class="pose-top"><h2 id="pose-name">${challenges[scene][1]}</h2><span>01 / 15</span></div>
        <svg viewBox="0 -33 320 194" aria-hidden="true">
          <path d="M0 -21v-9h13m294 0h13v9M0 126v9h13m294 0h13v-9" stroke="#ffffff50" stroke-width="2" fill="none"/>
          <g class="pose-set">${stage()}</g><g class="pose-art">${frame(0)}</g>
        </svg>
        <div class="pose-foot"><b aria-hidden="true">${step(0)}</b><button type="button" class="pages-quiet" data-play-pose>${tr("Play","Reproducir")}</button></div>
        <input type="range" min="1" max="15" value="1" aria-label="${tr("Frame","Fotograma")}" aria-valuetext="1 / 15 · ${step(0)}">
      </section>
      <aside class="pose-notes"><h2>${tr("Your challenge","Tu reto")}</h2>
        <p data-brief aria-live="polite">${challenges[scene][2]}</p>
        <ol>
          <li>${tr("Keep your phone still. Take a photo of the starting pose.","Fija el teléfono. Toma una foto de la postura inicial.")}</li>
          <li data-tip>${challenges[scene][3]}</li>
          <li>${tr("Support the figure for the jump. Move it less near the top to make it hang in the air.","Usa un soporte para el salto. Mueve la figura menos en lo alto para que parezca flotar.")}</li>
        </ol>${link("videos",tr("Watch episodes","Ver episodios")+' →',"pages-more")}</aside></div>`+
      `<div id="clip-entry" tabindex="-1" role="region" aria-label="${tr("How to submit a clip","Cómo enviar un clip")}">`+
      (drawIntake?drawIntake(link):`<section class="clip-intake clip-request"><h2>${tr("Request private access","Solicita acceso privado")}</h2>
        <p>${tr("Private uploads are unavailable here. An adult creator, parent or legal guardian can ask the team about access. Keep your video on your device. Don’t email footage, links or children’s details.","La carga privada no está disponible aquí. Un creador adulto, la madre, el padre o el tutor legal puede consultar al equipo. Guarda el video en tu dispositivo. No envíes archivos, enlaces ni datos de menores por correo.")}</p>
        <a class="pages-quiet" href="mailto:${inbox}?subject=${subject}">${access} ↗</a> ${link("feedback",tr("Contact options","Opciones de contacto")+" →","pages-more")}</section>`)+
      `<div class="clip-guide"><h2>${tr("Before sharing","Antes de compartir")}</h2>
        <p>${tr("Film only your own figures. Keep people, voices, music, names and location details out. Prepare a silent MP4 up to 30 seconds and 8 MiB.","Graba solo tus figuras. Evita mostrar personas, voces, música, nombres o ubicaciones. Prepara un MP4 sin audio de hasta 30 segundos y 8 MiB.")}</p>
        <p>${tr("You keep your rights. We need permission from everyone involved before we can edit or share your work.","Conservas tus derechos. Necesitamos el permiso de todos los participantes para editar o compartir tu trabajo.")}</p>
        <p>${tr("If we offer a free figure for featuring your clip, we’ll agree on the figure and shipping with you in writing before we use it. No purchase or follow required.","Si te ofrecemos una figura gratis por publicar tu clip, acordaremos contigo la figura y el envío por escrito antes de usarlo. No hace falta comprar ni seguir una cuenta.")}</p>
        ${link("free-figures",tr("How gifts work","Cómo funcionan los regalos")+" →","pages-more")}</div></div>`;
  }
  function mount(){
    const box=content.querySelector(".pose-book");
    if(!box)return;
    const field=box.querySelector("input"),btn=box.querySelector("[data-play-pose]");
    const choices=Array.from(box.querySelectorAll("[data-scene]"));
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function show(i){
      memory.frame=i;
      field.value=String(i+1);box.querySelector(".pose-art").innerHTML=frame(i);
      box.querySelector(".pose-top span").textContent=String(i+1).padStart(2,"0")+" / 15";
      box.querySelector(".pose-foot b").textContent=step(i);
      field.setAttribute("aria-valuetext",(i+1)+" / 15 · "+step(i));
    }
    function stop(){
      clearInterval(timer);timer=null;
      btn.textContent=reduced.matches?tr("Next frame","Siguiente"):tr("Play","Reproducir");
    }
    choices.forEach((choice,n)=>choice.onclick=()=>{
      if(scene===n)return;
      stop();memory.scene=scene=n;
      choices.forEach((c,i)=>c.setAttribute("aria-pressed",String(i===scene)));
      box.querySelector("#pose-name").textContent=challenges[scene][1];
      box.querySelector(".pose-set").innerHTML=stage();
      content.querySelector("[data-brief]").textContent=challenges[scene][2];
      content.querySelector("[data-tip]").textContent=challenges[scene][3];
      show(0);
    });
    const submit=content.querySelector("[data-submit-clip]");
    submit.onclick=()=>{
      stop();
      const dest=content.querySelector("#clip-entry");
      dest.focus({preventScroll:true});dest.scrollIntoView({block:"start",behavior:"instant"});
    };
    const visibility=()=>{if(document.hidden)stop()};
    document.addEventListener("visibilitychange",visibility);
    reduced.addEventListener("change",stop);
    stop();
    if(Number.isInteger(memory.frame)&&memory.frame>0&&memory.frame<poses.length)show(memory.frame);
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
