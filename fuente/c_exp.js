/* ---------- exportar ---------- */
const VER=+'%VER%',NB=window.EstudioApp||null;
/* en el APK los archivos se pasan por partes a la app, que los deja en la galería o en Descargas */
const nbSave=async({filename,data})=>{const id=NB.abre(filename,data.type||'application/octet-stream');if(!id)throw Error('abre');const P_=393216;for(let i=0;i<data.size;i+=P_){const s=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=no;r.readAsDataURL(data.slice(i,i+P_))});if(!NB.parte(id,s))throw Error('parte')}if(!NB.cierra(id))throw Error('cierra')};
const dl=(async()=>{if(NB)return{save:nbSave};try{return window.claude&&claude.use?await claude.use('downloads'):null}catch(_){return null}})();
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,null))]);
async function give(name,blob){const d=await soon(dl,4000);if(d){try{await d.save({filename:name,data:blob});msg('Listo');return true}catch(e){if(e&&e.code==='declined')return true}}return false}
const fname=()=>(doc.name.normalize('NFD').replace(/[^\w -]/g,'').trim()||'dibujo');
async function exportPng(tr,L,jpg){
  if(T)endT(true);show(null);msg('Preparando imagen…');render();const d=surf(W,H);if(L)cp(d,seen(L),full());else compose(d,full(),AN.on?anList(anCur()):layers,tr?null:paper,viewOf);
  let b;try{if(jpg&&!paper)pass('col',d,full(),{c:[1,1,1,1]}),compose(d,full(),AN.on?anList(anCur()):layers,'#ffffff',viewOf);b=await imgOf(jpg?'jpg':'png',d,.94)}catch(_){return msg('No se pudo crear la imagen')}finally{kill(d)}
  if(await give(fname()+(L?'-'+(L.name.normalize('NFD').replace(/[^\w -]/g,'').trim()||'capa'):'')+(jpg?'.jpg':'.png'),b))return;
  const o=$('play');o.innerHTML='<img alt="Tu dibujo"><p>Mantén presionada la imagen para guardarla.</p><div><button id="px">Cerrar</button></div>';const rd=new FileReader();rd.onload=()=>o.querySelector('img').src=rd.result;rd.readAsDataURL(b);o.hidden=false;$('px').onclick=()=>{o.hidden=true;o.innerHTML=''}
}
async function player(){
  show(null);await loadFrames();if(frames.length<2)return msg('Dibuja un poco más para tener video');
  const o=$('play'),fs=frames.map(f=>f.b);let run=0,vid=null,busy=false;o.innerHTML='<canvas></canvas><p>Video del proceso</p><div><button id="pa">Repetir</button><button id="pv">Guardar video</button><button id="px">Cerrar</button></div>';o.hidden=false;
  const c=o.querySelector('canvas'),g=c.getContext('2d'),wait=t=>new Promise(r=>setTimeout(r,t)),gap=cl(9000/fs.length,40,220);
  const go=async(hold)=>{const me=++run;for(const f of fs){const im=await bmp(f);if(me!==run)return false;if(c.width!==im.width)c.width=im.width;if(c.height!==im.height)c.height=im.height;g.drawImage(im,0,0);await wait(gap)}if(hold)for(let i=0;i<8;i++){g.drawImage(c,0,0);await wait(120)}return me===run};
  $('px').onclick=()=>{run++;o.hidden=true;o.innerHTML=''};$('pa').onclick=()=>{if(!busy)go()};
  const mime=window.MediaRecorder&&c.captureStream&&['video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime)$('pv').remove();else $('pv').onclick=async()=>{
    if(busy)return;const say=t=>{const p=o.querySelector('p');if(p)p.textContent=t};
    if(!vid){busy=true;run++;say('Grabando el video…');try{const f=await bmp(fs[0]);c.width=f.width;c.height=f.height;const rec=new MediaRecorder(c.captureStream(30),{mimeType:mime,videoBitsPerSecond:5e6}),ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);const done=new Promise(r=>rec.onstop=r);rec.start();const ok=await go(true);rec.stop();await done;if(ok)vid=new Blob(ch,{type:mime})}catch(_){say('No se pudo grabar en este navegador')}busy=false;if(!vid)return}
    say(await give(fname()+'-proceso.'+(mime.includes('mp4')?'mp4':'webm'),vid)?'Video del proceso':'Aquí no se puede guardar el video')};
  go();
}
