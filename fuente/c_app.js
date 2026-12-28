/* ---------- dentro del APK ----------
 La app de Android presta tres cosas: guardar archivos en el teléfono, el botón Atrás y avisar que hay versión nueva */
if(NB){
  window.atras=()=>{if(!$('v3d').hidden&&$('modal').hidden&&$('play').hidden){d3Close();return true}if(!$('modal').hidden){const b=$('mn')||$('modal').querySelector('.bt button');b&&b.click();return true}if(!$('play').hidden){const b=$('px');b&&b.click();return true}if(open_){show(null);return true}if(!$('home').hidden){if(bkO)$('hbk').click();else $('home').hidden=true;return true}if(document.body.classList.contains('zen')){zen(false);return true}if(T){endT(true);return true}return false};
  /* el texto llega de la app: se muestra como texto y al tocar se guarda y se recarga */
  document.body.append($('nvo'));$('upb').hidden=false;$('upb').onclick=()=>buscaUpd();
  window.hayNueva=v=>{const e=$('nvo');if(!(v>VER))return;e.textContent=`Versión ${v} lista · Actualizar`;e.hidden=false;e.onclick=async()=>{e.textContent='Guardando…';try{if(T)endT(true);txEnd(true);veEnd();edEnd(true);await save();await save()}catch(_){}location.reload()}};
  setTimeout(()=>{if(!lost)try{NB.listo(VER)}catch(_){}},3500);
  /* ¿el teléfono ya bajó una más nueva? Se pregunta varias veces: así el aviso no se pierde si llegó antes de que cargara la pantalla */
  const enTel=async()=>{try{if(NB.actual)return NB.actual();const t=await(await fetch('/estudio/index.html',{cache:'no-store'})).text(),m=t.match(/VER=\+'(\d+)'/);return m?+m[1]:0}catch(_){return 0}};
  let ult=0;const mira=async()=>{if(document.hidden||S||performance.now()-ult<4000)return;ult=performance.now();const v=await enTel();if(v>VER)hayNueva(v)};
  for(const t of[5,12,30,75,180])setTimeout(mira,t*1000);document.addEventListener('visibilitychange',()=>setTimeout(mira,5000));
  window.updR=r=>msg({igual:`Ya tienes la más nueva: versión ${VER}`,luego:'La versión nueva apenas se está subiendo. Intenta en 5 minutos',sin:'No se pudo revisar. Checa tu internet'}[r]||'');
  window.buscaUpd=async()=>{const v=await enTel();if(v>VER)return hayNueva(v);msg('Buscando…');if(NB.buscar)return NB.buscar();
    try{const j=await(await fetch('https://raw.githubusercontent.com/slotavarice-crypto/estudio-dibujo/main/app/version.json?t='+Date.now())).json();if(!(j.v>VER))return updR('igual');bkBox('Hay una versión nueva',`Es la ${+j.v} y tienes la ${VER}. Quita la app de recientes, ábrela otra vez y espera unos segundos: sale el botón para actualizar.`,true)}catch(_){updR('sin')}}
}
