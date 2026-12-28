/* ---------- relleno, cuentagotas ---------- */
/* ref: de dónde salen los bordes: all = toda la imagen, base = la capa base (bl = cuál; vacío = automática), cur = solo la capa actual */
const fo={mode:'tap',ref:'all',bl:'',gap:0,exp:2,gr:'lin',to:'none',pat:'',ps:1};
let wait=false;
const settle=async()=>{while(S)await new Promise(r=>setTimeout(r,16))};
/* la base: la que elegiste; si no, aquella a la que está recortada la capa, la de abajo o la de arriba que tenga algo dibujado */
const has=L=>L.vis&&L!==cur()&&!(L.zp&&L.zp.e&&!L.s_);
function fBase(){const p=layers.find(l=>l.u===fo.bl);if(p)return p;const c=cur().clip&&baseOf(act);return c||layers.slice(0,act).reverse().find(has)||layers.slice(act+1).find(has)||cur()}
function refPix(){const L=fo.ref==='cur'?cur():fo.ref==='base'?fBase():null;if(!L)render();return readA(L?seen(L):K.C)}
const noFill=()=>msg('Con ese margen ya no queda nada que rellenar. Toca “Más”');
/* pinta en la capa lo que marque una máscara (0–255) calculada en el segundo hilo */
function paintMask(L,a,box,op=fl.o/100){const m=surf(W,H,2);upR(m,a);const r=norm(box,1);clearS(K.st,r);if(fo.pat){const f=patNow();pass('cut',K.st,r,{A:f,E:m});kill(f)}else pass('msk',K.st,r,{M:m,c:rg3(col)});kill(m);paintSt(L,r,op)}
function paintSt(L,r,op=fl.o/100){cp(K.av,L.s,r);pass('mix',K.av,r,{L:L.s,S:K.st,E:K.sel,op,lk:L.lock,sel:!!SEL});commit(L,r,K.av,null,L.fx&&L.em?emLess(L,r):null);clearS(K.st,r);used()}
async function heavy(f){if(wait)return;wait=true;const t=setTimeout(()=>msg('Calculando…'),350);try{await f()}catch(_){msg('No se pudo completar')}clearTimeout(t);wait=false}
const region=async q=>{const x=q.x|0,y=q.y|0;if(q.x<0||q.y<0||x>=W||y>=H)return null;const d=await refPix();return job('region',{d,W,H,x,y,tol:fl.tol,gap:fo.gap,exp:fo.exp},[d.buffer])};
const bucket=q=>{const L=okL();if(L)heavy(async()=>{const m=await region(q);await settle();if(m&&!m.box)return noFill();if(m&&layers.includes(L))paintMask(L,m.a,m.box)})};
/* contorno → máscara; se rasteriza en un lienzo auxiliar */
function polyMask(p){const c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.fill();
  let b=[1e9,1e9,-1e9,-1e9];for(const q of p)b=[Math.min(b[0],q.x),Math.min(b[1],q.y),Math.max(b[2],q.x),Math.max(b[3],q.y)];const r=norm(b,2),a=new Uint8Array(W*H);if(r.w>0&&r.h>0){const d=g.getImageData(r.x,r.y,r.w,r.h).data;for(let y=0;y<r.h;y++)for(let x=0,o=(r.y+y)*W+r.x,j=y*r.w*4+3;x<r.w;x++,j+=4)a[o+x]=d[j]}return{a,box:[r.x,r.y,r.x+r.w,r.y+r.h]}}
const fillLoop=p=>{const L=okL();if(!L)return;const q=p.find(q=>q.x>=0&&q.y>=0&&q.x<W&&q.y<H);if(q)heavy(async()=>{const I=polyMask(p).a,d=await refPix(),m=await job('loop',{d,I,W,H,x:q.x|0,y:q.y|0,tol:fl.tol,gap:fo.gap,exp:fo.exp},[d.buffer,I.buffer]);await settle();if(!m.box)return m.no?msg('No encontré zonas cerradas ahí'):noFill();if(layers.includes(L))paintMask(L,m.a,m.box)})};
const patNow=()=>patFull(fo.pat,(PATS.find(p=>p[0]===fo.pat)||PATS[0])[2]*fo.ps,col);
function fillAll(){const L=okL();if(!L)return;if(fo.pat){const f=patNow();cp(K.st,f,full());kill(f)}else pass('col',K.st,full(),{c:[...rg3(col),1]});paintSt(L,full())}
function gradDraw(s){const a=s.a,b=s.e,c=rg3(col),t=fo.to==='none'?[0,0,0,0]:[...rg3(fo.to),1];pass('grd',K.st,full(),{a:[a.x,a.y],b:[b.x,b.y],c0:[...c,1],c1:t,rad:fo.gr==='rad'});pass('mix',K.av,full(),{L:s.L.s,S:K.st,E:K.sel,op:s.op,lk:s.L.lock,sel:!!SEL});inv(s.L,full());req(full())}
let picking=null;
function pick(q,s){const x=q.x|0,y=q.y|0;picking=s;if(q.x>=0&&q.y>=0&&x<W&&y<H){const d=read(K.C,{x,y,w:1,h:1}),a=d[3]/255;if(a)setCol(toHsv([d[0]/a,d[1]/a,d[2]/a]))}req()}

/* ---------- selección y transformar ---------- */
let las=null;const so={mode:'free',op:'new'};
function lasPts(){if(!las)return[];const m=las.kind;if(m!=='rect'&&m!=='oval')return las;const a=las[0],b=las[las.length-1];if(m==='rect')return[a,{x:b.x,y:a.y},b,{x:a.x,y:b.y}];const X=(a.x+b.x)/2,Y=(a.y+b.y)/2;return Array.from({length:64},(_,i)=>({x:X+Math.cos(TAU*i/64)*(b.x-a.x)/2,y:Y+Math.sin(TAU*i/64)*(b.y-a.y)/2}))}
function endLasso(){const p=lasPts(),k=las.kind,n=las.length;las=null;req();if(n<3||p.length<3)return;
  if(k==='loop')return fillLoop(p);const m=polyMask(p);if(k==='poly'){const L=okL();if(L&&m.box[2]>m.box[0])paintMask(L,m.a,m.box);return}selAdd(m.a);if(lasMv&&SEL)setTool('move')}
function selAdd(a){const o=SEL&&SEL.a;if(o&&so.op==='add')for(let i=0;i<a.length;i++)a[i]=Math.max(a[i],o[i]);else if(so.op==='sub'){if(!o)return;for(let i=0;i<a.length;i++)a[i]=o[i]*(255-a[i])/255}selSet(a)}
function selSet(a){if(!a.some(v=>v>9)){SEL=null;ctxBar();req();return}SEL={a};upR(K.sel,a);ctxBar();req()}
const wand=q=>heavy(async()=>{const m=await region(q);await settle();if(m&&m.box)selAdd(m.a)});
function invSel(){selSet(SEL.a.map(v=>255-v))}
const selLayer=()=>heavy(async()=>{const d=await readA(cur().s),a=new Uint8Array(W*H);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];selSet(a)});
function copySel(){const L=cur();render();struct(()=>{const n=newLayer();pass('cut',n.s,full(),{A:seen(L),E:K.sel});layers.splice(act+1,0,n);act++});SEL=null;ctxBar();msg('Copiado a una capa nueva')}
function flipL(h){const L=okL(1);if(!L)return;if(L.meta)return metaSet(L,metaX(L.meta,h?[-1,0,0,1,W,0]:[1,0,0,-1,0,H]));let e=null;if(L.em){e=K.em||(K.em=surf(W,H));pass('flp',e,full(),{A:L.em,D:[W,H],h})}pass('flp',K.tmp,full(),{A:L.s,D:[W,H],h});commit(L,full(),K.tmp,null,e)}
function clearSel(){const L=okL(1);if(!L)return;if(L.fx&&SEL){if(!L.em){L.em=surf(W,H);clearS(L.em)}pass('msk',K.st,full(),{M:K.sel,c:[0,0,0]});pass('mix',K.tmp,full(),{L:L.em,S:K.st,op:1});clearS(K.st);return commit(L,full(),null,null,K.tmp)}if(SEL)pass('cut',K.tmp,full(),{A:L.s,E:K.sel,iv:1});else clearS(K.tmp);commit(L,full(),K.tmp,null,L.em&&!SEL?K.tmp:null)}

/* ---------- filtros ---------- */
const FX=[['bri','Brillo',-100,100,0],['con','Contraste',-100,100,0],['sat','Saturación',-100,100,0],['hue','Tono',-180,180,0],['blu','Desenfoque',1,60,8],['mos','Mosaico',2,80,16],['lin','Extraer línea',0,100,35],['inv','Invertir',0,100,100],['wsh','Textura acuarela',0,100,50],['tra','Convertir a trama',4,34,9],['bor','Contorno con tu color',1,44,9],['map','Mapa de degradado',0,100,100]],fxK=id=>{const i=FX.findIndex(f=>f[0]===id);return i>8?i+2:i};
function filt1(k,v=0){if(!okL(1))return;const L=bakeL();pass('flt',K.tmp,full(),{L:L.s,B:K.q2,E:K.sel,P:texture('wash'),D:[W,H],k,v,sel:!!SEL});commit(L,full(),K.tmp)}
function beginF(f){if(F)endF(false);if(!okL(1))return;bakeL();F={f,L:cur(),v:f[4]};runF();ctxBar();show('pFilt')}
function runF(){const{f:[id],L,v}=F;if(id==='blu')blurTo(K,L.s,full(),v);if(id==='bor')blurTo(K,L.s,full(),v*.6);pass('flt',K.av,full(),{L:L.s,B:K.q2,E:K.sel,P:id==='map'?gmRamp():texture('wash'),D:[W,H],k:fxK(id),v,cc:rg3(col),sel:!!SEL});all()}
function endF(ok){if(!F)return;const L=F.L;F=null;if(ok)commit(L,full(),K.av);ctxBar();all();if(open_==='pFilt')show('pFilt')}

