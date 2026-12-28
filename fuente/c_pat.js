/* ---------- elegir patrón, favoritos y guardar ---------- */
IC.save='M5 4h11.500L20 7.500V20H4V5a1 1 0 0 1 1-1M8 4v5h7V4M7.500 20v-7h9v7';IC.star='M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.8z';IC.crack='M13 2.500l-3 5 4 3.500-4.500 4 2.500 6.500M14 11l5.500-1.500M9.500 15L4 13.500M10 7.500L5 5.500';
const TLN=['Chica','Media','Grande','Extra'],PER=9,patB_=()=>setB&&!setB.md?setB:br(),patOn=()=>tool==='brush'&&!T&&!F&&!!HT[br().tex];
const patName=n=>(PATN.find(p=>p[0]===n)||[0,'Patrón'])[1];
/* aplica un patrón: si es de otro tipo, cambia al pincel de ese tipo; en un pincel normal, se le pone encima */
function patSet(k){const[n,s,z]=patSplit(k);let b=patB_();if(HT[b.tx0]&&b.tex!==n&&!setB){const x=B.find(q=>q.tx0===n&&q.tex===n&&!q.cu);if(x){bi=B.indexOf(x);b=x;setTool('brush');rb=[x.n,...rb.filter(q=>q!==x.n)].slice(0,24)}}
  if(b.tex!==n){setPr(b,'tex',n);setPr(b,'th',HT[n])}setPr(b,'pt',s);setPr(b,'pl',cur().id);patAsk(patKey(b,cur()));keep();sliders()}
const patCur=()=>{const b=patB_();return HT[b.tex]?patJoin(b.tex,b.pt||0):''},patFav=k=>{const i=patF.indexOf(k);if(i>=0)patF.splice(i,1);else patF.unshift(k);patF=patF.slice(0,150);keep();msg(i>=0?'Quitado de favoritos':'Patrón guardado en favoritos');return i<0};
/* quitar el patrón: a un pincel normal se le regresa lo suyo; uno que es de patrón se cambia por el último normal que usaste */
function patOff(){const b=patB_(),d=b.dv||{};if('tex'in d&&!HT[d.tex]){for(const k of['tex','th','pt','tl','pl'])if(k in d){b[k]=d[k]??undefined;delete d[k]}eC.delete(b.n);msg('Patrón quitado de '+b.n)}
  else{const ok=x=>x&&!HT[x.tex]&&!x.md&&!x.fx,x=rb.map(n=>B.find(q=>q.n===n)).find(ok)||B.find(q=>q.n==='Pluma')||B.find(ok);setB=null;bi=B.indexOf(x);setTool('brush');rb=[x.n,...rb.filter(q=>q!==x.n)].slice(0,24);msg('Sin patrón: ahora usas '+x.n)}
  keep();show(null);sliders();ctxBar()}
/* tira de patrones sobre el lienzo */
let patPg=0;
function patStrip(){const b=br(),z=1,s=b.pt||0,d=document.createElement('div');d.className='pst';patPg=s/PER|0;patAsk(patKey(b,cur()));
  const fill=()=>{d.innerHTML='';const B1=(t,f,c='')=>{const e=document.createElement('button');e.innerHTML=t;e.className=c;e.onclick=f;d.append(e);return e};
    B1(ico('grid')+'Patrones',()=>show('pPat'),'tx go');B1('✕<br>Quitar',patOff,'tx qt').setAttribute('aria-label','Quitar el patrón');if(patPg)B1('‹<br>Antes',()=>{patPg--;patSet(patJoin(b.tex,patPg*PER+PER-1,z));fill()},'tx');
    for(let i=0;i<PER;i++){const q=patPg*PER+i,k=patJoin(b.tex,q,z),e=B1('<canvas width="96" height="96"></canvas>',()=>{patSet(k);for(const x of d.querySelectorAll('.th'))x.classList.toggle('on',x===e)},'th'+(q===(b.pt||0)?' on':''));e.setAttribute('aria-label','Patrón '+(q+1));e.firstChild.dataset.w='1';patPic(k,e.firstChild)}
    B1('Generar<br>más ›',()=>{patPg++;patSet(patJoin(b.tex,patPg*PER,z));fill();d.scrollLeft=0},'tx');
    const o=d.querySelector('.on');if(o)requestAnimationFrame(()=>{d.scrollLeft=o.offsetLeft-150})};fill();return d}
let patTab='var';
const patIO=(()=>{let io=null;return c=>{io=io||new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){io.unobserve(e.target);patPic(e.target.dataset.k,e.target)}},{root:sheet,rootMargin:'160px'});io.observe(c)}})();
PN.pPat=()=>{const b=patB_(),d=pane('Patrones'),n=HT[b.tex]?b.tex:'zgri',z=1,now=patCur();if(now){const q=el('<button class="wide" style="margin:0 0 8px">✕ Quitar patrón</button>').firstChild;q.onclick=patOff;d.append(q)}
  d.append(el(seg('pq',[['var','Variantes'],['tip','Tipos'],['fav','Favoritos'],['use','Usados']],patTab)));onSeg('pq',v=>{patTab=v;sheet.scrollTop=0;show('pPat')});
  const G=el('');G.className='pgr';d.append(G);
  const tile=(k,name)=>{const e=document.createElement('div');e.className='pti'+(k===now||patTab==='tip'&&patSplit(k)[0]===b.tex?' on':'');e.innerHTML=`<button class="pm1"><canvas width="192" height="192" data-k="${k}"></canvas>${name?`<span>${name}</span>`:''}</button>`+(patTab==='tip'?'':`<button class="ps1${patF.includes(k)?' on':''}" aria-label="Favorito">${ico('star')}</button>`);
    e.firstChild.onclick=()=>{patSet(k);if(patTab==='tip'){patTab='var';sheet.scrollTop=0}show('pPat')};if(e.lastChild!==e.firstChild)e.lastChild.onclick=ev=>{const on=patFav(k);ev.currentTarget.classList.toggle('on',on);if(patTab==='fav')show('pPat')};G.append(e);patIO(e.querySelector('canvas'))};
  if(patTab==='var'){const pg=(b.pt||0)/PER|0;for(let i=0;i<PER;i++)tile(patJoin(n,pg*PER+i,z),'');
    const nv=el(`<button ${pg?'':'disabled'}>‹ Anteriores</button><span>${esc(patName(n))} · ${pg*PER+1}–${pg*PER+PER}</span><button class="go">Generar más ›</button>`);nv.className='pnv';d.append(nv);const go=q=>{patSet(patJoin(n,q*PER,z));show('pPat')};nv.children[0].onclick=()=>go(pg-1);nv.children[2].onclick=()=>go(pg+1);
    if(HT[b.tex]){d.append(el('<h2 class="s">Tamaño del patrón</h2>'+seg('ptl',TLN.map((t,i)=>[i,t]),b.tl??1)));onSeg('ptl',v=>{setPr(b,'tl',+v);patAsk(patKey(b,cur()));keep();sliders();show('pPat')});slide(d,'Cuánto llena',20,100,Math.round((b.th||.6)*100),v=>setPr(b,'th',v/100),v=>v+'%');
      tog(d,'Otro patrón en cada capa',patL,v=>{patL=v;if(v)setPr(b,'pl',cur().id);keep()})}
    d.append(el('<p class="why">Cada número es un patrón fijo: puedes generar más y volver a los de antes. Toca la estrella para guardarlo.</p>'))}
  else if(patTab==='tip')for(const[k,nm]of PATN)tile(k,nm);
  else{const L=patTab==='fav'?patF:patH;for(const k of L)tile(k,patName(patSplit(k)[0]));if(!L.length)d.append(el(`<p class="why">${patTab==='fav'?'Toca la estrella de un patrón para guardarlo aquí.':'Aquí aparecen los patrones con los que vas pintando.'}</p>`))}};
/* tercera barra: 4 tallas. «Pincel» deja que el dibujo crezca con el grosor, como antes */
const tlOk=b=>tool==='brush'&&!T&&!F&&(HT[b.tex]?1:b.bs||b.k&&SH[b.k]&&!b.md&&!b.ray&&!b.fx&&(b.sc>=.4||b.ra)?2:0);
function tlBar(){const b=br(),m=tlOk(b),on=!!m&&!hidU.has('sr3');$('sr3').hidden=!m;document.body.classList.toggle('tl3',on);if(m){$('l3').textContent=m===1?'Patrón':'Dibujo';const cur_=m===2&&!b.bs?-1:b.tl??1,L=[...(m===2&&!b.bs0?[[-1,'Pincel']]:[]),...TLN.map((t,i)=>[i,t])];$('tlb').innerHTML=L.map(([v,t])=>`<button data-v="${v}" class="${v===cur_?'on':''}" aria-pressed="${v===cur_}">${t}</button>`).join('')}}
$('tlb').onclick=e=>{const x=e.target.closest('button');if(!x)return;const b=br(),v=+x.dataset.v;if(v<0)setPr(b,'bs',0);else{if(!HT[b.tex]&&!b.bs)setPr(b,'bs',Math.round(cl((b.def?b.def[0]:b.z)*(b.dm||1),24,130)));setPr(b,'tl',v)}if(HT[b.tex])patAsk(patKey(b,cur()));else warm(b);keep();tlBar()};
/* pinceles favoritos */
const favK=b=>b.n+'|'+b.c,favB=b=>fvB.includes(favK(b)),favT=b=>{const k=favK(b),i=fvB.indexOf(k);if(i>=0)fvB.splice(i,1);else fvB.unshift(k);keep();msg(i>=0?'Quitado de favoritos':'Pincel guardado en favoritos');return i<0};
/* guardar */
const ago=t=>{const s=(Date.now()-t)/1e3;return s<50?'hace un momento':s<3600?'hace '+Math.round(s/60)+' min':when(t).toLowerCase()};
async function saveNow(){if(T)endT(true);txEnd(true);veEnd();edEnd(true);dirtyDoc=true;await save();const e=idx.find(i=>i.id===doc.id),ok=!!e&&Date.now()-e.t<2e4&&!dirtyDoc;msg(ok?'Guardado en Mi galería':'Aquí no se pudo guardar: descarga la imagen');return ok}
PN.pSave=()=>{const e=idx.find(i=>i.id===doc.id),d=pane('Guardar dibujo'),b=(h,t,s,i,f,c='')=>{const x=document.createElement('button');x.className='svb '+c;x.innerHTML=ico(i)+`<span>${t}<small>${s}</small></span>`;x.onclick=f;h.append(x)};
  const nm=el(`<label class="row"><span>Nombre</span><input type="text" maxlength="60" value="${esc(doc.name)}" aria-label="Nombre del dibujo"></label>`);d.append(nm);nm.querySelector('input').onchange=async ev=>{const v=ev.target.value.trim().slice(0,60);if(!v)return;doc.name=v;const q=idx.find(i=>i.id===doc.id);if(q){q.name=v;await put('idx',idx).catch(()=>0)}};
  b(d,'Guardar','En Mi galería, con sus capas'+(e?' · último: '+ago(e.t):''),'save',async()=>{await saveNow();show(null)},'go');
  b(d,'Guardar una copia','Queda aparte y sigues en este','dup',async()=>{if(!await saveNow())return;const q=idx.find(i=>i.id===doc.id);await dupDoc(q);show(null);msg('Copia guardada en Mi galería')});
  d.append(el('<h2 class="s">Descargar a tu teléfono</h2>'));b(d,'Imagen PNG','Máxima calidad','img',()=>exportPng(false));b(d,'PNG sin fondo','Fondo transparente','clip',()=>exportPng(true));b(d,'JPG','Pesa menos, para compartir','img',()=>exportPng(false,null,1));b(d,'Solo la capa actual',esc(cur().name)+', en PNG','layers2',()=>exportPng(true,cur()));b(d,'Respaldo con capas','Archivo .zip que se puede volver a abrir en Mi galería','save',()=>{show(null);bakSave([{id:doc.id,name:doc.name}],fnm(doc.name)+'-respaldo')});b(d,'Video del proceso','Cómo lo fuiste dibujando','full',player);
  d.append(el('<p class="why">También se guarda solo mientras dibujas. Si borras los datos del navegador se borra la galería: descarga lo que no quieras perder.</p>'))};
$('pSave').innerHTML=ico('save');$('pSave').onclick=()=>show(open_==='pSave'?null:'pSave');

