/* ---------- guardado y galería ---------- */
const db=()=>new Promise((ok,no)=>{const q=indexedDB.open('estudio-dibujo',1);q.onupgradeneeded=()=>q.result.createObjectStore('d');q.onsuccess=()=>ok(q.result);q.onerror=no});
const tx=async(m,f)=>{const b=await db();try{return await new Promise((ok,no)=>{const t=b.transaction('d',m),q=f(t.objectStore('d'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{b.close()}};
const get=k=>tx('readonly',s=>s.get(k)),put=(k,v)=>tx('readwrite',s=>s.put(v,k)),del=k=>tx('readwrite',s=>s.delete(k)),delAll=p=>tx('readwrite',s=>s.delete(IDBKeyRange.bound(p,p+'\uffff')));
let idx=[],doc=null,saving=Promise.resolve(),dirtyDoc=false,warned=false;
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function save(){clearTimeout(svT);svT=0;if(S||(T&&!document.hidden)||F||TX||ED||P.size){svT=setTimeout(save,dirtyAt&&performance.now()-dirtyAt>12e3?130:700);return saving}return saving=saving.then(store)}
const putAll=(P,D)=>tx('readwrite',s=>{for(const[k,v]of P)s.put(v,k);for(const k of D)s.delete(k)});
/* deshacer aunque salgas: se guardan los últimos pasos junto con el dibujo. old = los que aún no se cargan al volver */
const HN=20,desc=L=>({id:L.id,u:L.u,name:L.name,op:L.op,blend:L.blend,vis:L.vis,clip:L.clip,lock:L.lock,fx:L.fx,dn:L.dn,vo:L.vo,from:L.from,hold:L.hold,dir:L.dir||null,fix:!!L.fix,meta:L.meta,em:!!L.em});const flatH=h=>h.k==='g'?h.l.flatMap(flatH):[h];
const hCut=()=>{if(doc)doc.old=[]};
async function histOut(d,P){
  const L_=[...hist.slice(Math.max(0,hi-HN),hi)],o=[],v=HV,one=async e=>{if(e.x||HV!==v)return null;if(e.k==='g'){const l=[];for(const c of e.l){const q=await one(c);if(!q)return null;l.push(q)}return{id:'g',k:'g',l}}
    if(!e.bl){const z={id:newId()};if(e.k==='c'){const t=e.t?await imgOf('png',e.t):null;if(e.x||HV!==v)return null;const t2=e.t2?await imgOf('png',e.t2):null;if(e.x||HV!==v)return null;z.v={t,t2}}e.bl=z}
    const z=e.bl;if(z.v&&!d.hk.has(z.id))P.push(['hs:'+d.id+':'+z.id,z.v]);
    return(e.k==='c'?{id:z.id,k:'c',u:e.L.u,r:e.r,m:e.m}:e.k==='f'?{id:z.id,k:'f',h:e.h}:{id:z.id,k:'s',a:e.s.a,p:e.s.p,d:e.s.d,l:e.s.l.map(([L,v])=>[L.u,v])})};
  for(let i=L_.length-1;i>=0;i--){const q=await one(L_[i]);if(!q)return null;o.unshift(q)}
  return[...(d.old||[]),...o].slice(-HN)}
/* al abrir: del paso más nuevo al más viejo, sin detener la pantalla */
async function histIn(d,ds){
  d.old=ds.H;const M=new Map(layers.map(L=>[L.u,L])),ok=()=>doc===d&&!lost&&d.old.length,ld=async u=>{if(M.has(u))return;const g=ds.G.find(l=>l.u===u),b=g&&await get('ly:'+d.id+':'+u),b2=g&&g.em&&await get('ly:'+d.id+':'+u+':m');if(!b)throw 0;const i=await bmp(b),i2=b2?await bmp(b2):null;return{g,i,i2}};
  try{while(ok()){
    const h=d.old[d.old.length-1],fh=flatH(h),us=[...new Set(fh.flatMap(h=>h.k==='c'?[h.u]:h.k==='f'?[]:h.l.map(x=>x[0])))],nw=[];for(const u of us){const q=await ld(u);if(q)nw.push(q)}
    const VM=new Map();for(const q of fh)if(q.k==='c'){const v=await get('hs:'+d.id+':'+q.id);if(!v)throw 0;VM.set(q.id,{v,i:v.t?await bmp(v.t):null,i2:v.t2?await bmp(v.t2):null})}
    while(ok()&&(S||P.size))await new Promise(r=>setTimeout(r,120));if(!ok())return;
    for(const q of nw){const n=nid,L=newLayer('x');nid=n;for(const k of LK)if(q.g[k]!==undefined)L[k]=q.g[k];L.u=q.g.u;L.sv=d.id;L.dirty=false;d.lk.add(L.u);up2d(L.s,q.i);if(q.i2){L.em=surf(W,H);clearS(L.em);up2d(L.em,q.i2)}M.set(L.u,L)}
    const mkE=h=>{if(h.k==='g')return mkG(h.l.map(mkE));let e;const{v,i,i2}=VM.get(h.id)||{};if(h.k==='c'){const sf=m=>{if(!m)return null;const s=surf(h.r.w,h.r.h);clearS(s);up2d(s,m);return s};e=mkC(M.get(h.u),h.r,sf(i),sf(i2),h.m)}else if(h.k==='f')e=mkF(h.h);else e=mkSt({a:h.a,p:h.p,d:h.d,l:h.l.map(([u,v])=>[M.get(u),v])});
    e.bl={id:h.id,v};return e},e=mkE(h);d.old.pop();hist.unshift(e);hi++;ubtn();let b=0;for(const x of hist)b+=x.b||0;if(b>HB)d.old=[];
    await new Promise(r=>setTimeout(r,0))}
  }catch(_){d.old=[]}}
const LK=['id','name','op','blend','vis','clip','lock','fx','dn','vo','from','hold','dir','fix','meta'];
/* cada capa y cada cuadro van en su propio registro: solo se escribe lo que cambió */
async function store(){
  if(!doc||!dirtyDoc||lost)return;dirtyDoc=false;dirtyAt=0;const d=doc;
  try{
    render();if(AN.on&&AN.pl<0){compose(K.C,full(),anList(anCur()),paper,anView);req(full())}const k=Math.min(1,420/Math.max(W,H)),s=surf(Math.max(1,Math.round(W*k)),Math.max(1,Math.round(H*k)));pass('dwn',s,all4(s),{A:K.C,R2:[0,0,s.w,s.h],bg:[1,1,1,1],D:[W,H]});
    const thumb=await imgOf('jpg',s,.88);kill(s);
    const Ls=[...layers],meta={v:2,W,H,act,nid,paper,layers:Ls.map(desc),dirs,an:AN.on?{fps:AN.fps,on2:AN.on2}:null},v0=HV,PT=[],DL=[],sv=[];d.hk=d.hk||new Set();
    /* capas borradas que un paso guardado todavía puede regresar */
    const G=new Set();for(const h of hist.slice(Math.max(0,hi-HN),hi))for(const e of flatE(h))if(e.s)for(const[L]of e.s.l)if(!Ls.includes(L))G.add(L);const go=[...G].map(desc);
    for(const L of[...Ls,...G])if(lib.has(L)&&(L.dirty||L.sv!==d.id)){L.dirty=false;PT.push(['ly:'+d.id+':'+L.u,await imgOf('png',look(L))]);if(L.em&&L.em.tex)PT.push(['ly:'+d.id+':'+L.u+':m',await imgOf('png',L.em)]);sv.push(L)}
    let H_=null;if(HV===v0&&d===doc)H_=await histOut(d,PT);if(HV!==v0||d!==doc)H_=null;
    for(const f of frames)if(!f.k){f.k=newId();await put('fr:'+d.id+':'+f.k,f.b)}meta.fr=frames.map(f=>f.k).filter(Boolean);
    const Go=[...go,...(d.gone||[]).filter(g=>H_&&!go.some(x=>x.u===g.u)&&!Ls.some(x=>x.u===g.u)&&H_.flatMap(flatH).some(h=>h.k==='c'?h.u===g.u:h.l&&h.l.some(x=>x[0]===g.u)))];
    if(H_){meta.hist=H_;meta.gone=Go;const ks=new Set(H_.flatMap(flatH).filter(h=>h.k==='c').map(h=>h.id));for(const k of d.hk)if(!ks.has(k))DL.push('hs:'+d.id+':'+k);d.hn=ks}
    const kp=u=>meta.layers.some(l=>l.u===u)||Go.some(g=>g.u===u)||!H_&&(d.gone||[]).some(g=>g.u===u);
    const dead=[...d.lk].filter(u=>!kp(u));for(const u of dead)DL.push('ly:'+d.id+':'+u,'ly:'+d.id+':'+u+':m');
    /* todo de un jalón: si se corta a la mitad, queda completo lo anterior */
    PT.push(['doc:'+d.id,meta]);try{await putAll(PT,DL)}catch(e){if(!H_)throw e;/* sin espacio: primero el dibujo, luego los pasos */meta.hist=[];meta.gone=[];await putAll(PT.filter(x=>!x[0].startsWith('hs:')),[...d.hk].map(k=>'hs:'+d.id+':'+k));d.hn=new Set()}
    for(const L of sv){L.sv=d.id;d.lk.add(L.u)}for(const u of dead){d.lk.delete(u);for(const L of lib)if(L.u===u)L.sv=null}
    if(H_){d.hk=d.hn;d.gone=meta.gone}else for(const[k]of PT)if(k.startsWith('hs:'))d.hk.add(k.split(':')[2]);
    for(const k of d.fk||[])if(!meta.fr.includes(k))await del('fr:'+d.id+':'+k);d.fk=meta.fr;
    idx=[{id:d.id,name:d.name,W:meta.W,H:meta.H,t:Date.now(),thumb},...idx.filter(i=>i.id!==d.id)];await put('idx',idx);await put('last',d.id);
  }catch(e){if(d!==doc||lost)return;dirtyDoc=true;for(const L of layers)L.dirty=true;if(!warned){warned=true;msg('Aquí no se puede guardar solo: exporta tu dibujo antes de salir')}}
}
const loadFrames=async()=>{for(const f of frames)if(!f.b)f.b=await get('fr:'+doc.id+':'+f.k);frames=frames.filter(f=>f.b)};
const bmp=b=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(b);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u});
async function openDoc(id,raw){
  if(!raw){if(TX)txEnd(true);edEnd(true);if(T)endT(true);if(F)endF(false);if(S)finish();await save()}
  const d=await get('doc:'+id);if(!d)return false;
  const big=d.layers.length>(mem.nb||Math.floor(MPX/(d.W*d.H))),bl=await Promise.all(d.layers.map(l=>l.blob||(l.u?get('ly:'+id+':'+l.u):null))),ims=big?bl.map(()=>null):await Promise.all(bl.map(b=>b?bmp(b):null)),ems=await Promise.all(d.layers.map(async l=>{const b=l.em&&await get('ly:'+id+':'+l.u+':m');return b?bmp(b):null})),e=idx.find(i=>i.id===id);
  /* con muchas capas se abren de una en una y se guardan comprimidas, para no llenar la memoria */const zs=[];if(big){const s=surf(d.W,d.H);try{for(let i=0;i<bl.length;i++){if(!bl[i]){zs.push(E0);continue}if(i%8===7)msg(`Abriendo… ${i+1} de ${bl.length} capas`);const im=await bmp(bl[i]);clearS(s);up2d(s,im);zs.push(await memZip(s))}}finally{kill(s)}}
  setup(d.W,d.H);nid=d.nid;paper=d.paper;frames=d.v===2?(d.fr||[]).map(k=>({k})):(d.frames||[]).map(b=>({b}));doc={id,name:e?e.name:'Dibujo',lk:new Set(),fk:d.fr||[],hk:new Set((d.hist||[]).flatMap(flatH).filter(h=>h.k==='c').map(h=>h.id)),gone:d.gone||[],old:[]};
  layers=d.layers.map((l,i)=>{const L=newLayer('x'),old=!l.u;for(const k of LK)if(l[k]!==undefined)L[k]=l[k];if(!old){L.u=l.u;L.sv=id;L.dirty=false;doc.lk.add(l.u)}if(zs[i])L.zp=zs[i];if(ims[i])up2d(L.s,ims[i]);if(ems[i]){L.em=surf(W,H);clearS(L.em);up2d(L.em,ems[i])}return L});dirs=d.dirs||[];if(d.an){AN.on=true;AN.fps=d.an.fps||8;AN.on2=d.an.on2!==false}act=cl(d.act,0,layers.length-1);
  dirtyDoc=!(e&&e.thumb)||d.v!==2;put('last',id).catch(()=>0);ready();for(const g of doc.gone)doc.lk.add(g.u);if((d.hist||[]).length)histIn(doc,{H:d.hist,G:d.gone||[]});return true;
}
function newDoc(w,h,bg,keepIt){
  setup(w,h);nid=1;frames=[];paper=bg;let n=1;while(idx.some(i=>i.name==='Dibujo '+n))n++;doc={id:newId(),name:'Dibujo '+n,lk:new Set()};
  layers=[newLayer(),newLayer()];act=1;dirtyDoc=!!keepIt;ready();if(keepIt)save();
}
function ready(){pager();setTool('brush');ctxBar();fit();all();refreshL();$('undo').disabled=$('redo').disabled=true}
/* cambia el espacio del lienzo; stretch = escalar el dibujo */
function resizeDoc(w,h,stretch){
  const k=stretch?Math.min(w/W,h/H):1,X=Math.round((w-W*k)/2),Y=Math.round((h-H*k)/2);
  remake(w,h,(d,s,OW,OH)=>k===1?cp(d,s,{x:0,y:0,w:OW,h:OH},X,Y):pass('dwn',d,norm([X,Y,X+OW*k,Y+OH*k],0),{A:s,R2:[X,Y,OW*k,OH*k],D:[OW,OH]}),[k,0,0,k,X,Y]);
}
async function dupDoc(e){const d=await get('doc:'+e.id),id=newId();if(d.v===2){for(const l of d.layers){await put('ly:'+id+':'+l.u,await get('ly:'+e.id+':'+l.u));if(l.em)await put('ly:'+id+':'+l.u+':m',await get('ly:'+e.id+':'+l.u+':m'))}d.fr=[];d.hist=[];d.gone=[]}await put('doc:'+id,d);idx.splice(idx.indexOf(e)+1,0,{...e,id,name:(e.name+' copia').slice(0,60),t:Date.now()});await put('idx',idx)}
async function rmDoc(id){await del('doc:'+id);await delAll('ly:'+id+':');await delAll('fr:'+id+':');await delAll('hs:'+id+':');if(bookOf(id)){for(const b of books)b.p=b.p.filter(i=>i!==id);books=books.filter(b=>b.p.length);await bkPut()}}
