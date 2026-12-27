/* ---------- respaldo: un .zip con cada dibujo y sus capas ---------- */
const crcT=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?c>>>1^0xEDB88320:c>>>1;t[i]=c>>>0}return t})();
const crc32=a=>{let c=-1;for(let i=0;i<a.length;i++)c=crcT[(c^a[i])&255]^c>>>8;return(c^-1)>>>0};
/* escribe sin comprimir: las imágenes ya vienen comprimidas */
async function zipMk(F_){const te=new TextEncoder(),out=[],cd=[];let off=0;const D=new Date(),dt=(D.getFullYear()-1980)<<9|(D.getMonth()+1)<<5|D.getDate(),tm=D.getHours()<<11|D.getMinutes()<<5|D.getSeconds()>>1;
  for(const[n,b]of F_){const nm=te.encode(n),a=new Uint8Array(await b.arrayBuffer()),c=crc32(a),f=(sig,x)=>{const h=new DataView(new ArrayBuffer(x?46:30));let p=0;const s=v=>{h.setUint16(p,v,true);p+=2},l=v=>{h.setUint32(p,v,true);p+=4};l(sig);if(x)s(20);s(20);s(0x800);s(0);s(tm);s(dt);l(c);l(a.length);l(a.length);s(nm.length);s(0);if(x){s(0);s(0);s(0);l(0);l(off)}return h.buffer};
    out.push(f(0x04034b50),nm,b);cd.push(f(0x02014b50,1),nm);off+=30+nm.length+a.length}
  const cb=new Blob(cd),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,F_.length,true);e.setUint16(10,F_.length,true);e.setUint32(12,cb.size,true);e.setUint32(16,off,true);return new Blob([...out,cb,e.buffer],{type:'application/zip'})}
/* archivo cortado a la mitad: se recorre desde el principio y se rescata lo que esté completo */
async function zipFix(f){const M=new Map(),td=new TextDecoder();let o=0;while(o+30<=f.size){const h=new DataView(await f.slice(o,o+30).arrayBuffer());if(h.getUint32(0,true)!==0x04034b50)break;const m=h.getUint16(8,true),z=h.getUint32(18,true),l=h.getUint16(26,true),x=h.getUint16(28,true),b=o+30+l+x;if(b+z>f.size)break;M.set(td.decode(await f.slice(o+30,o+30+l).arrayBuffer()),{m,z,o});o=b+z}return M}
async function zipRd(f){const n=f.size,t0=Math.max(0,n-66e3),t=new DataView(await f.slice(t0).arrayBuffer());let p=t.byteLength-22;while(p>=0&&t.getUint32(p,true)!==0x06054b50)p--;const M0=p<0?await zipFix(f):null;if(M0&&!M0.size)throw Error('zip');
  const k=M0?0:t.getUint16(p+10,true),sz=M0?0:t.getUint32(p+12,true),at=M0?0:t.getUint32(p+16,true),c=new DataView(await f.slice(at,at+sz).arrayBuffer()),td=new TextDecoder(),M=M0||new Map();
  for(let i=0,q=0;i<k;i++){if(c.getUint32(q,true)!==0x02014b50)throw Error('zip');const m=c.getUint16(q+10,true),z=c.getUint32(q+20,true),l=c.getUint16(q+28,true),x=c.getUint16(q+30,true),y=c.getUint16(q+32,true),o=c.getUint32(q+42,true);M.set(td.decode(new Uint8Array(c.buffer,q+46,l)),{m,z,o});q+=46+l+x+y}
  return async(name,type)=>{const e=M.get(name);if(!e)return null;const h=new DataView(await f.slice(e.o,e.o+30).arrayBuffer()),s=e.o+30+h.getUint16(26,true)+h.getUint16(28,true),b=f.slice(s,s+e.z);const r=e.m===8?await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():await b.arrayBuffer();return new Blob([r],{type})}}
const taOut=(k,v)=>ArrayBuffer.isView(v)?{$t:v.constructor.name,a:[...v]}:v,TAK={Float32Array,Float64Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array},taIn=(k,v)=>v&&v.$t&&TAK[v.$t]&&Array.isArray(v.a)?new TAK[v.$t](v.a):v;
async function bakMk(L,fr){const F_=[],J={app:'estudio-dibujo',v:1,docs:[]};
  for(const e of L){const d=await get('doc:'+e.id);if(!d)continue;const i=J.docs.length,dir='dibujos/'+String(i+1).padStart(2,'0')+'/',{hist:_h,gone:_g,...m}=d;
    if(d.v===2){for(const l of d.layers){const b=await get('ly:'+e.id+':'+l.u);if(b)F_.push([dir+'capas/'+l.u+'.png',b]);const b2=l.em&&await get('ly:'+e.id+':'+l.u+':m');if(b2)F_.push([dir+'capas/'+l.u+'-m.png',b2])}m.fr=[];if(fr)for(const k of d.fr||[]){const b=await get('fr:'+e.id+':'+k);if(b){m.fr.push(k);F_.push([dir+'video/'+k+'.jpg',b])}}}
    else{/* dibujos de la primera versión */m.v=2;m.fr=[];m.layers=d.layers.map((l,j)=>{const{blob,...q}=l;q.u='v1c'+j;if(blob)F_.push([dir+'capas/'+q.u+'.png',blob]);return q});delete m.frames}
    if(e.thumb)F_.push([dir+'vista.jpg',e.thumb]);J.docs.push({id:e.id,dir,name:e.name,W:e.W,H:e.H,t:e.t,m})}
  J.books=books.map(b=>({n:b.n,p:b.p.filter(i=>J.docs.some(d=>d.id===i))})).filter(b=>b.p.length);
  for(const id of new Set(B.filter(b=>b.own).map(b=>b.own))){const b=await get('ub:'+id);if(b)F_.push(['pinceles/'+id+'.png',b])}
  try{J.pref=localStorage.getItem('estudio-pref3')}catch(_){}
  F_.unshift(['estudio.json',new Blob([JSON.stringify(J,taOut)],{type:'application/json'})]);return zipMk(F_)}
let bkBusy=false;
async function bakSave(L,name){if(bkBusy)return;bkBusy=true;try{
    msg('Preparando el respaldo…');await save();await save();if(dirtyDoc&&L.some(e=>doc&&e.id===doc.id))return msg('No se pudo guardar el dibujo; intenta otra vez');
    L=L.map(e=>idx.find(i=>i.id===e.id)||e);const d=await soon(dl,4000);let z=await bakMk(L,true);
    if(!d)return msg('Aquí no se puede descargar. Abre la app en tu navegador y hazlo ahí');
    for(let i=0;i<2;i++)try{await d.save({filename:name+'.zip',data:z});return msg('Respaldo descargado')}catch(e){const c=e&&e.code;if(c==='declined')return msg('No se descargó');if(c==='too_large'){if(!i){z=await bakMk(L,false);continue}return msg(L.length>1?'Pesa demasiado junto: respalda los dibujos uno por uno':'Este dibujo pesa demasiado para descargarlo aquí')}return msg('Aquí no se puede descargar. Abre la app en tu navegador y hazlo ahí')}
  }catch(_){msg('No se pudo hacer el respaldo')}finally{bkBusy=false}}
const day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},fnm=s=>s.normalize('NFD').replace(/[^\w -]/g,'').trim()||'dibujo';
/* aviso que se queda en pantalla mientras trabaja, y si algo falla explica qué */
function bkBox(t,p,ok){const m=$('modal');if(!t){m.hidden=true;m.innerHTML='';return}m.innerHTML='<form><h2></h2><p></p></form>';const f=m.firstChild;f.children[0].textContent=t;f.children[1].textContent=p;f.onsubmit=e=>e.preventDefault();if(ok){const b=document.createElement('div');b.className='bt';b.innerHTML='<button type="button" id="mn" class="go">Entendido</button>';b.firstChild.onclick=()=>bkBox();f.append(b)}m.hidden=false}
const kb=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.ceil(n/1e3)+' KB';
/* se lee completo de una vez: algunos teléfonos no dejan leer por pedazos lo que eliges */
async function bkRead(f){try{return new Blob([await f.arrayBuffer()])}catch(_){return new Blob([await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error||Error('lectura'));r.readAsArrayBuffer(f)})])}}
async function bakOpen(f){if(bkBusy)return;bkBusy=true;const nm=f.name||'archivo',sz=f.size;let n=0,bad=0,fl=0,st='leer el archivo',er='';bkBox('Abriendo el respaldo…',nm+' · '+kb(sz));try{
    f=await bkRead(f);if(!f.size)throw Error('vacío');st='entender el archivo';const rd=await zipRd(f),j=await rd('estudio.json','application/json');if(!j)throw 0;const J=JSON.parse(await j.text(),taIn);if(J.app!=='estudio-dibujo'||!Array.isArray(J.docs))throw 0;await save();const nm_=new Map();
    st='guardar los dibujos';let q_=0;for(const e of[...J.docs].reverse()){bkBox('Abriendo el respaldo…','Dibujo '+(++q_)+' de '+J.docs.length);try{
      const m=e.m,id=newId(),P_=[];if(!(m.W>=16&&m.H>=16&&m.W<=4096&&m.H<=4096&&m.layers.length))throw 0;m.hist=[];m.gone=[];
      for(const l of m.layers){l.name=String(l.name||'Capa').slice(0,60);const b=await rd(e.dir+'capas/'+l.u+'.png','image/png');if(b){await bmp(b);P_.push(['ly:'+id+':'+l.u,b])}else fl++;const b2=l.em&&await rd(e.dir+'capas/'+l.u+'-m.png','image/png');if(b2)P_.push(['ly:'+id+':'+l.u+':m',b2]);else l.em=false}
      if(!P_.length)throw 0;const fr=[];for(const k of m.fr||[]){const b=await rd(e.dir+'video/'+k+'.jpg','image/jpeg');if(b){fr.push(k);P_.push(['fr:'+id+':'+k,b])}}m.fr=fr;P_.push(['doc:'+id,m]);await putAll(P_,[]);
      idx.unshift({id,name:String(e.name||'Dibujo').slice(0,60),W:m.W,H:m.H,t:+e.t||Date.now(),thumb:await rd(e.dir+'vista.jpg','image/jpeg')});await put('idx',idx);nm_.set(e.id,id);n++}catch(x){bad++;er=String(x&&(x.name||x.message)||x)}}
    for(const b of J.books||[]){const p=(b.p||[]).map(i=>nm_.get(i)).filter(Boolean);if(p.length)books.unshift({id:newId(),n:String(b.n||'Proyecto').slice(0,40),p})}await bkPut();
    cards();bkBox();if(!n){bkBox('No se pudo abrir ningún dibujo','El archivo trae '+J.docs.length+', pero falló al guardarlos. Mándame captura de esto: '+er+' · '+kb(sz),1);return}
    const tx_=(n===1?'1 dibujo recuperado':n+' dibujos recuperados')+(bad?' · '+bad+' no se pudieron leer':'')+(fl?' · el archivo estaba incompleto y faltan '+fl+' capas':'');msg(tx_);if(J.pref&&await ask({t:tx_+'. ¿Traer también tus pinceles?',p:'Tus favoritos, tamaños y pinceles guardados del respaldo reemplazan los de aquí.',ok:'Traer'})){for(const o of JSON.parse(J.pref).own||[]){const b=await rd('pinceles/'+o.id+'.png','image/png');if(b)await put('ub:'+o.id,b)}await save();localStorage.setItem('estudio-pref3',J.pref);location.reload()}
  }catch(x){let h='';try{h=[...new Uint8Array(await f.slice(0,4).arrayBuffer())].map(v=>v.toString(16).padStart(2,'0')).join(' ')}catch(_){}
    const no=st==='entender el archivo'&&!/^50 4b/.test(h);bkBox(no?'Ese archivo no es un respaldo de la app':'No se pudo '+st,(no?'Elegiste “'+nm+'”. Busca el que se llama respaldo-dibujos y termina en .zip. ':'')+'Si es el correcto, mándame captura de esto: '+String(x&&(x.name+' '+x.message)||x).slice(0,120)+' · '+kb(sz)+' · '+h,1)}finally{bkBusy=false}}
$('bkf').onchange=e=>{const f=e.target.files[0];if(!f)return;bakOpen(f).finally(()=>{e.target.value=''})};
$('bkb').onclick=()=>{const m=$('modal'),end=()=>{m.hidden=true;m.innerHTML=''},k=idx.length;m.innerHTML=`<form><h2>Respaldo</h2><p>Un archivo con tus dibujos y todas sus capas. Sirve por si cambias de teléfono o se borra el navegador. Abrirlo no borra nada de lo que ya tienes.</p></form>`;m.hidden=false;const F_=m.firstChild;
  const b=(t,s,i,f,c='')=>{const x=document.createElement('button');x.type='button';x.className='svb '+c;x.innerHTML=ico(i)+`<span>${t}<small>${s}</small></span>`;x.onclick=()=>{end();f()};F_.append(x)};
  if(k)b('Descargar respaldo',k===1?'Tu dibujo':'Tus '+k+' dibujos','save',()=>bakSave([...idx],'respaldo-dibujos-'+day()),'go');b('Abrir un respaldo','Elige el archivo .zip','fold',()=>$('bkf').click());
  const c=document.createElement('div');c.className='bt';c.innerHTML='<button type="button">Cerrar</button>';c.firstChild.onclick=end;F_.append(c)};
