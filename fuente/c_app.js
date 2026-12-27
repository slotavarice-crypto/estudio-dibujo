/* ---------- dentro del APK ----------
 La app de Android presta tres cosas: guardar archivos en el teléfono, el botón Atrás y avisar que hay versión nueva */
if(NB){
  window.atras=()=>{if(!$('v3d').hidden&&$('modal').hidden&&$('play').hidden){d3Close();return true}if(!$('modal').hidden){const b=$('mn')||$('modal').querySelector('.bt button');b&&b.click();return true}if(!$('play').hidden){const b=$('px');b&&b.click();return true}if(open_){show(null);return true}if(!$('home').hidden){if(bkO)$('hbk').click();else $('home').hidden=true;return true}if(document.body.classList.contains('zen')){zen(false);return true}if(T){endT(true);return true}return false};
  /* el texto llega de la app: se muestra como texto y al tocar se guarda y se recarga */
  window.hayNueva=v=>{const e=$('nvo');e.hidden=false;e.onclick=async()=>{e.textContent='Guardando…';try{if(T)endT(true);txEnd(true);veEnd();edEnd(true);await save();await save()}catch(_){}location.reload()}};
  setTimeout(()=>{if(!lost)try{NB.listo(VER)}catch(_){}},3500);
}
