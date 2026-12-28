/* ---------- documento ---------- */
let ckD=false,W=1080,H=1440,layers=[],act=0,nid=1,paper='#ffffff',SEL=null,T=null,F=null,S=null,frames=[],hist=[],hi=0;
/* em: lo borrado de una capa de agua · fxd: el agua ya recortada */
const killL=L=>{kill(L.s_);L.s_=null;L.zp=null;kill(L.fxs);kill(L.em);kill(L.fxd)},seen=L=>L.fx&&L.fxs?(L.em&&L.fxd?L.fxd:L.fxs):look(L),emV=(L,r)=>{if(L&&r&&r.w>0&&r.h>0)L.ef=uni(L.ef,r)};
const cur=()=>layers[act],full=()=>({x:0,y:0,w:W,h:H}),lib=new Set();
const newLayer=n=>{const L={/* s despierta la capa si estaba comprimida */get s(){if(!this.s_)wake(this);this.tu=++MT;return this.s_},set s(v){this.s_=v;this.zp=null},s_:null,zp:E0,tu:0,nd:null,id:nid,u:newId(),name:n||'Capa '+nid++,op:1,blend:'source-over',vis:true,clip:false,lock:false,hold:false,meta:null,fx:'',dn:1,vo:6,from:null,fxs:null,fs:null,em:null,fxd:null,ef:null,rv:0,d_:true,/* rv cuenta los cambios: sirve para saber si la línea cambió */get dirty(){return this.d_},set dirty(v){this.d_=v;if(v)this.rv++}};lib.add(L);return L};
function setup(w,h){lqKill();veDrop();for(const e of hist)e.free&&e.free();for(const L of lib)killL(L);lib.clear();dirs=[];AN.on=false;AN.pl=-1;clearTimeout(AN.t);memReset();if(K)freeK(K);layers=[];hist=[];hi=0;W=w;H=h;K=mkK(w,h);SEL=T=F=S=null;persp=0;VP=[];pvm=false;need=null}
const norm=(a,m=2,w=W,h=H)=>{const x=cl(Math.floor(a[0])-m,0,w),y=cl(Math.floor(a[1])-m,0,h),x2=cl(Math.ceil(a[2])+m,0,w),y2=cl(Math.ceil(a[3])+m,0,h);return{x,y,w:x2-x,h:y2-y}};
const uni=(a,b)=>{if(!a)return b;if(!b)return a;const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return{x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}};
const pad=(r,k,z)=>norm([r.x,r.y,r.x+r.w,r.y+r.h],k,z?z.w:W,z?z.h:H);
/* zona de una capa líquida que hay que volver a sombrear */
const inv=(L,r)=>{if(L&&r&&r.w>0&&r.h>0)L.fs=uni(L.fs,r)};
const live=()=>(S&&S.live)||T||F;
/* lo que se ve de una capa: la copia en trabajo si es la activa, o su versión líquida */
const viewOf=(L,raw)=>{if(VE&&VE.live&&VE.L===L)return VE.v;const a=L===cur()&&live();if(L.fx&&!raw&&L.fxs&&!(a&&F))return seen(L);return a&&!(S&&S.wet)?K.av:look(L)};
/* pdr: zona ya compuesta que falta llevar a la pantalla */
let pdr=null;
function render(r=full()){
  if(r.w<=0||r.h<=0||lost)return;
  for(const L of layers){if(!L.fx||(L===cur()&&F))continue;if(!L.fxs){L.fxs=surf(W,H);L.fs=full()}if(L.fs){const o=pad(L.fs,wetPad(L));L.fs=null;liquidTo(K,L.fxs,viewOf(L,1),o,L.dn,L.vo);r=uni(r,o);emV(L,o)}
    if(L.em){if(!L.fxd){L.fxd=surf(W,H);L.ef=full()}if(L.ef){const e=L.ef,s=S&&S.L===L&&S.live&&!S.grad&&!S.mode?S:null;L.ef=null;pass('cua',L.fxd,e,{A:L.fxs,E:s?s.wet?K.av:emLess(L,e,s):L.em});r=uni(r,e)}}}
  pdr=uni(pdr,r);if(T&&T.g){/* carpeta en movimiento: se ve como una sola imagen */const px=T.g.includes(cur())?{...cur(),op:1,blend:'source-over',clip:false,vis:true}:null,top=T.g[T.g.length-1];if(memOn())memRender(K.C,r,T.g,px);else compose(K.C,r,layers.flatMap(L=>L===top?[px]:T.g.includes(L)?[]:[L]),paper,l=>l===px?K.av:viewOf(l))}else if(AN.on)compose(K.C,r,AN.pl>=0?anList(AN.pl):anList(anCur(),AN.on2),paper,anView);else if(memOn())memRender(K.C,r);else compose(K.C,r,layers,paper,viewOf)}
let need=null,raf=0,inF=false,desk=[.7,.7,.72];
const kick=()=>{if(!raf&&!inF)raf=requestAnimationFrame(frame)};
const req=r=>{if(r&&r.w>0&&r.h>0)need=uni(need,r);kick()};
const all=()=>{if(T)T.stale=true;req(full())};
function frame(){raf=0;if(lost||!K)return;inF=true;let again=false;
  if(S){pump(S);again=S&&S.b&&S.b.hold&&WARP.has(S.mode)}if(T&&T.stale)drawT();if(VE&&VE.stale)veDraw();
  if(need){const n=need;need=null;render(n)}present();overlay();if(navOn)navDraw();inF=false;if(again)kick()}
/* círculo guía: borde = tamaño del pincel · interior = grosor real en este momento · punteado grande si el pincel es muy fino */
function ringOf(d){let c=null,r=0,i=0;const ok=!T&&!F&&!picking&&'brush eraser mix'.includes(tool);
  if(S&&!S.grad&&S.fp){c=S.fp;/* en Precisión el grosor se marca en la piedra, que es donde pinta */if(S.pz){const[x,y]=toScr(S.sx,S.sy2);c={x,y}}r=S.sz*V.s/2;i=S.hw*V.s/2}else if(hover&&ok){c=hover;r=br().z*V.s/2}if(!c)return{};
  return{rn:[c.x*d,c.y*d,Math.max(2,r)*d,i&&r-i>1.5?Math.max(1,i)*d:0],hr:r<11&&!(S&&S.pz)&&(S||hover.g)?20*d:0}}
function present(){if(SW)return sw.present();
  const d=comp.d||1,c=Math.cos(V.r)/V.s/d,s=Math.sin(V.r)/V.s/d,x=V.x*d,y=V.y*d,f=V.f,m=[c*f,s*f,-s,c];
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,comp.width,comp.height);use(PG.pre,{R:[0,0,comp.width,comp.height],C:K.C,E:K.sel,m,t:[W/2-m[0]*x-m[1]*y,H/2-m[2]*x-m[3]*y],D:[W,H],dk:desk,ck:ckD?.36:1,sel:SEL&&!T,z:V.s*d,...ringOf(d)});blend(null);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}

/* ---------- historial ---------- */
const PR=['name','op','blend','vis','clip','lock','fx','dn','vo','hold','dir','fix'];let dirs=[];
const snapR=(s,r)=>{const t=surf(r.w,r.h);cp(t,s,r,0,0);return t};
/* libera de la GPU lo que ya no se puede deshacer */
function sweep(){const u=new Set(layers);for(const h of hist)for(const e of flatE(h))if(e.s)for(const[L]of e.s.l)u.add(L);for(const L of lib)if(!u.has(L)){killL(L);lib.delete(L)}}
function push(e){if(MG){MG.push(e);return}for(const x of hist.splice(hi))x.free&&x.free();hist.push(e);hi++;let b=0;for(let i=hist.length-1;i>=0;i--){b+=hist[i].b||0;if((b>HB&&i<hist.length-1)||hist.length-i>80){hCut();for(const x of hist.splice(0,i+1))x.free&&x.free();hi=hist.length;break}}sweep();after()}
/* guarda la zona y luego la reemplaza con src */
/* em = nueva máscara de borrado (solo agua); si no viene src, la forma no cambia */
function commit(L,r,src,meta=null,em=null){const A=!em||!!src,t=A?snapR(L.s,r):null,t2=em?snapR(L.em,r):null;let mt0=L.meta;L.meta=meta;if(src)cp(L.s,src,r);if(em){cp(L.em,em,r);emV(L,r)}L.dirty=true;if(A)inv(L,r);push(mkC(L,r,t,t2,mt0));req(r)}
/* un paso del historial: la zona de antes, lista para intercambiarse */
function mkC(L,r,t,t2,mt0){const Z={x:0,y:0,w:r.w,h:r.h},sw_=(s,t)=>{const n=snapR(s,r);cp(s,t,Z,r.x,r.y);kill(t);return n};
  return{k:'c',L,r,get m(){return mt0},b:(t?t.b:0)+(t2?t2.b:0),t,t2,free(){this.x=1;kill(this.t);kill(this.t2)},swap(){this.bl=null;if(this.t){this.t=sw_(L.s,this.t);inv(L,r)}if(this.t2){this.t2=sw_(L.em,this.t2);emV(L,r)}const m=L.meta;L.meta=mt0;mt0=m;L.dirty=true;req(r)}}}
/* pintar encima de lo borrado lo vuelve a mostrar */
function emLess(L,r,s){const k=K.em||(K.em=surf(W,H));pass('mix',k,r,{L:L.em,S:K.st,H:s?K.hd:null,G:s?K.hb:null,E:K.sel,op:1,er:1,sel:!!SEL,hm:s?hmOf(s):0});return k}
const snap=()=>({a:act,p:paper,d:dirs,l:layers.map(L=>[L,PR.map(k=>L[k])])});
const back=s=>{act=s.a;if(s.d)dirs=s.d;paper=s.p;layers=s.l.map(([L,v])=>(PR.forEach((k,i)=>{if((k==='dn'||k==='vo')&&L[k]!==v[i])L.fs=full();L[k]=v[i]}),L));all()};
const mkSt=s=>({k:'s',s,free(){this.x=1},swap(){this.bl=null;const n=snap();back(this.s);this.s=n}});
function struct(f,old){const e=mkSt(old||snap());if(f){f();dirFix()}push(e);all()}
function undo(){if(S||TX||ED)return;veEnd();if(T)return tUndo();if(F)return endF(false);if(!hi)return msg('Nada que deshacer');hist[--hi].swap();after(1)}
function redo(){if(TX||ED)return;veEnd();if(T)return tRedo();if(S||F)return;if(hi>=hist.length)return msg('Nada que rehacer');hist[hi++].swap();after(1)}
let svT=0,shT=0,lastUp=0,dirtyAt=0;
const HB=cl((navigator.deviceMemory||5)*1.6e7,4.8e7,1.2e8);
let HV=0;function after(nf){HV++;memLater();ulLater();ubtn();refreshL();dirtyDoc=true;if(navOn)setTimeout(navPix,60);if(!nf){clearTimeout(shT);shT=setTimeout(shot,450)}const t=performance.now();dirtyAt=dirtyAt||t;/* si no paras de dibujar, igual se guarda cada 12 segundos entre trazo y trazo */if(t-dirtyAt>12e3){if(!svT)svT=setTimeout(save,130)}else{clearTimeout(svT);svT=setTimeout(save,2200)}}
const busy=()=>S||T||F||TX||ED||P.size||performance.now()-lastUp<300;
/* cuadro para el video del proceso: se reduce en la GPU y se comprime en otro hilo */
async function shot(){if(busy()){shT=setTimeout(shot,400);return}const k=Math.min(1,540/Math.max(W,H)),s=surf(Math.round(W*k/2)*2,Math.round(H*k/2)*2);
  try{if(need){const n=need;need=null;render(n);kick()}pass('dwn',s,all4(s),{A:K.C,R2:[0,0,s.w,s.h],bg:[1,1,1,1],D:[W,H]});const d=doc,b=await imgOf('jpg',s,.84);if(d===doc){frames.push({b});if(frames.length>260)frames=frames.filter((_,i)=>i%2||!i)}}catch(_){}kill(s)}

