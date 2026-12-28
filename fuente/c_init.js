/* ---------- inicio ---------- */
boot();recall();hidB();setCol(hsv);viewB();deskCol();newDoc(1080,1440,'#ffffff');roV.observe(stage);
/* el sistema puede quitarle la memoria gráfica a la página: se rearma desde lo guardado; a la segunda, pasa al motor compatible */
let nLost=0;
let rbd=false;
async function rebuild(why){if(rbd)return;rbd=true;hist=[];hi=0;lib.clear();memReset(1);K=null;layers=[];S=T=F=null;if(why)enter2D(why);else try{initGL()}catch(e){enter2D(e.message)}const id=doc.id,had=idx.some(i=>i.id===id);let ok=false;for(let i=0;i<4&&!ok;i++){if(i)await new Promise(r=>setTimeout(r,350));try{ok=await openDoc(id,1)}catch(_){}if(!ok&&!had)break}if(!ok)newDoc(W,H,paper);lost=false;rbd=false;roV.unobserve(stage);roV.observe(stage);fit();all();msg(ok?'Dibujo recuperado':had?'No se pudo abrir ahora: tu dibujo sigue en la galería':'Listo')}
if(!SW){comp.addEventListener('webglcontextlost',onLost);comp.addEventListener('webglcontextrestored',()=>{if(lost)rebuild(++nLost>1?'La GPU se reinició varias veces':'')})}
/* arranque sano: se borra la marca de fallo */
setTimeout(()=>{if(!lost)try{localStorage.setItem('estudio-gl',SW&&/anteriores/.test(ENG.why)?2:0)}catch(_){}},4000);
(async()=>{let ok=false;try{
  idx=await get('idx')||[];books=await get('books')||[];const old=await get('doc');
  if(old){const id=newId();await put('doc:'+id,old);idx.unshift({id,name:'Dibujo 1',W:old.W,H:old.H,t:Date.now(),thumb:null});await put('idx',idx);await put('last',id);await del('doc')}
  const last=await get('last');if(idx.length&&!hi&&!S)ok=await openDoc(idx.some(i=>i.id===last)?last:idx[0].id);if(ok&&dirtyDoc)save();
}catch(_){}
if(!ok)msg('Dos dedos: mover y girar. Toque con dos: deshacer. Con tres: rehacer.');
/* solo se prepara el pincel que está en la mano */
setTimeout(()=>{if(!lost)warm(br())},600);rfBoot();ownLoad()})();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(P.size)halt();clearTimeout(svT);save()}});addEventListener('pagehide',()=>{if(!lost&&!SW)try{localStorage.setItem('estudio-gl',0)}catch(_){}save()});
/*HOOK*/
}
</script></body></html>
