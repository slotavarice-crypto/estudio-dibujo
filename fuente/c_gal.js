let urls=[];
const when=t=>{const d=(new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5;return d<1?'Hoy':d<2?'Ayer':new Date(t).toLocaleDateString('es-MX',{day:'numeric',month:'short'})};
let openCard=null;
function cards(){
  urls.forEach(URL.revokeObjectURL);urls=[];const box=$('cards');box.innerHTML='';bkClean();const BK=books.find(b=>b.id===bkO)||null;if(!BK)bkO=null;$('hh').textContent=BK?BK.n:'Mi galería';$('hbk').hidden=!BK;
  if(BK)bookHead(BK,box);else{
  const n=el(`<button class="im">${ico('add')}Nuevo lienzo</button>`);n.className='cd nw';n.onclick=()=>canvasForm('new');box.append(n);const q=el(`<button class="im">${ico('book')}Proyecto de páginas</button>`);q.className='cd nw pj';q.onclick=async()=>{const b=await bkNew();if(!b)return;canvasForm('new',async()=>{if(!books.includes(b))books.unshift(b);b.p=[doc.id];doc.name=(b.n+' 1').slice(0,60);dirtyDoc=true;await save();await bkPut();pager()})};box.append(q)}
  const dn=new Set();for(const e of BK?BK.p.map(i=>idx.find(q=>q.id===i)):idx){if(!BK){const b=bookOf(e.id);if(b){if(!dn.has(b)){dn.add(b);bookCard(b,box)}continue}}
    const c=el(`<button class="im" aria-label="Abrir ${esc(e.name)}"><img alt=""></button><div class="in"><div><b>${BK?'Página '+(BK.p.indexOf(e.id)+1):esc(e.name)}</b><small>${e.W}×${e.H} · ${when(e.t)}</small></div><button aria-label="Opciones de ${esc(e.name)}">${ico('dots')}</button></div>`);
    c.className='cd'+(doc&&e.id===doc.id?' cur':'');if(e.thumb){const u=URL.createObjectURL(e.thumb);urls.push(u);c.querySelector('img').src=u}
    c.querySelector('.im').onclick=()=>goDoc(e.id);
    c.querySelector('.in button').onclick=()=>{openCard=openCard===e.id?null:e.id;cards()};
    if(openCard===e.id){const a=el('');a.className='ac';[['Abrir',()=>goDoc(e.id)],['Renombrar',async()=>{const v=await ask({t:'Renombrar dibujo',val:e.name,ok:'Guardar'});if(v&&v.trim()){e.name=v.trim().slice(0,60);if(doc&&doc.id===e.id)doc.name=e.name;await put('idx',idx);cards()}}],
      ['Duplicar',async()=>{await dupDoc(e);openCard=null;cards()}],
      ...(BK?[['‹ Antes',()=>bkMv(BK,e.id,-1)],['Después ›',()=>bkMv(BK,e.id,1)]]:[]),['Proyecto…',()=>bkPick(e)],['Respaldar',()=>bakSave([e],fnm(e.name)+'-respaldo')],['Borrar',async()=>{if(!await ask({t:'¿Borrar “'+e.name+'”?',p:'Se elimina de este dispositivo y no se puede recuperar.',ok:'Borrar'}))return;await rmDoc(e.id);idx=idx.filter(i=>i!==e);await put('idx',idx);openCard=null;if(doc&&doc.id===e.id){dirtyDoc=false;if(idx[0])await openDoc(idx[0].id);else newDoc(1080,1440,'#ffffff')}cards()}]]
      .forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>Promise.resolve(f()).catch(()=>msg('No se pudo completar'));a.append(b)});c.append(a)}
    box.append(c)}
}
async function goDoc(id){try{if(doc&&doc.id===id||await openDoc(id))$('home').hidden=true}catch(_){msg('No se pudo abrir')}}
$('gal').onclick=async()=>{show(null);if(T)endT(true);txEnd(true);veEnd();await save();openCard=null;cards();$('home').hidden=false};
$('hx').onclick=()=>$('home').hidden=true;$('hbk').onclick=()=>{bkO=null;openCard=null;cards()};
/* diálogos */
function ask({t,p,val,ok}){return new Promise(res=>{
  const m=$('modal');m.innerHTML=`<form><h2>${esc(t)}</h2>${p?`<p>${esc(p)}</p>`:''}${val!=null?`<input type="text" id="mv" maxlength="60" style="margin-top:10px" value="${esc(val)}">`:''}<div class="bt"><button type="button" id="mn">Cancelar</button><button class="go">${ok}</button></div></form>`;m.hidden=false;
  const end=v=>{m.hidden=true;m.innerHTML='';res(v)};m.querySelector('form').onsubmit=e=>{e.preventDefault();end(val!=null?$('mv').value:true)};$('mn').onclick=()=>end(null);if(val!=null)$('mv').select()})}
const SZ=[['Vertical',1080,1440],['Horizontal',1440,1080],['Cuadrado',1200,1200],['Historia',1080,1920],['Página manga',1240,1754],['Portada',1920,1080],['Perfil',800,800],['Tira',800,2400],['Detalle alto',2000,2600]];
const capMax=(w,h)=>cl(Math.floor(32e6/(w*h)),3,AN.on?60:20);
function canvasForm(mode,then){
  const m=$('modal'),rs=mode==='resize';let bg='#ffffff',how='keep';
  m.innerHTML=`<form><h2>${rs?'Cambiar tamaño del lienzo':'Nuevo lienzo'}</h2><div class="sz">${SZ.map(([n,w,h],i)=>{const k=40/Math.max(w,h);return`<button type="button" data-v="${i}"><span class="bx"><i style="width:${w*k}px;height:${h*k}px"></i></span>${n}<small>${w}×${h}</small></button>`}).join('')}</div>
  <div class="wh"><label>Ancho en px<input type="number" id="cw" inputmode="numeric" min="64" max="3000" value="${rs?W:1080}"></label><label>Alto en px<input type="number" id="ch" inputmode="numeric" min="64" max="3000" value="${rs?H:1440}"></label></div><p id="cn"></p>
  ${rs?seg('mo',[['keep','Mantener tamaño del dibujo'],['fit','Escalar el dibujo']],how)+'<p>Se centra en el nuevo espacio. No se puede deshacer.</p>':'<h2 class="s">Fondo</h2>'+seg('mo',[['#ffffff','Blanco'],['#f4ead6','Papel'],['#1c1c22','Oscuro'],['','Transparente']],bg)}
  <div class="bt"><button type="button" id="mn">Cancelar</button><button class="go">${rs?'Cambiar':'Crear'}</button></div></form>`;m.hidden=false;
  const wh=()=>[cl(Math.round(+$('cw').value)||0,0,9999),cl(Math.round(+$('ch').value)||0,0,9999)],good=([w,h])=>w>=64&&h>=64&&w<=3000&&h<=3000&&w*h<=9e6;
  const upd=()=>{const a=wh();$('cn').textContent=good(a)?`Hasta ${capMax(...a)} capas con este tamaño.`:'Cada lado va de 64 a 3000 px, con máximo 9 millones de píxeles en total.';m.querySelector('.go').disabled=!good(a);m.querySelectorAll('.sz button').forEach((b,i)=>b.className=SZ[i][1]===a[0]&&SZ[i][2]===a[1]?'on':'')};
  m.querySelector('.sz').onclick=e=>{const b=e.target.closest('button');if(b){$('cw').value=SZ[b.dataset.v][1];$('ch').value=SZ[b.dataset.v][2];upd()}};$('cw').oninput=$('ch').oninput=upd;upd();
  onSeg('mo',v=>{if(rs)how=v;else bg=v;for(const b of $('mo').children)b.className=b.dataset.v===v?'on':''});
  const end=()=>{m.hidden=true;m.innerHTML=''};$('mn').onclick=()=>{end();bkClean()};
  m.querySelector('form').onsubmit=async e=>{e.preventDefault();const a=wh();if(!good(a))return;const b=bg||null,k=how;end();if(rs)resizeDoc(...a,k==='fit');else{await save();newDoc(...a,b,true);$('home').hidden=true;then&&await then()}};
}

