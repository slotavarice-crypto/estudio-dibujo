/* gesto suelto de una herramienta: {move,up,cancel} */
let GX=null;
const apart=(a,b)=>hyp(a.x-b.x,a.y-b.y),near2=(p,s)=>{const[x,y]=toScr(p.x,p.y);return hyp(x-s.x,y-s.y)};
/* ---------- capas con datos (texto, viñetas, vector) ----------
 meta guarda con qué se hizo la capa, así se puede volver a editar; pintar encima la vuelve normal */
const METN={txt:'de texto',frm:'de viñetas',vec:'vectorial',glo:'de globo',lin:'de líneas'};
const mxP=(m,p)=>({x:m[0]*p.x+m[2]*p.y+m[4],y:m[1]*p.x+m[3]*p.y+m[5]}),mxM=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function metaX(m,M){if(m.k==='txt'||m.k==='glo'||m.k==='lin')return{...m,m:mxM(M,m.m)};if(m.k==='frm')return{...m,p:m.p.map(q=>q.map(p=>mxP(M,p)))};const s=Math.sqrt(Math.abs(M[0]*M[3]-M[1]*M[2]));return{...m,s:m.s.map(t=>t.raw?efX(t,M,s):{...t,z:t.z*s,p:t.p.map(p=>mxP(M,p))})}}
/* dibuja en K.tmp lo que describen los datos */
function metaDraw(m,d=K.tmp){clearS(d);if(m.k==='vec'){for(const t of m.s)strokeTo(d,t)}else{const c=m.k==='txt'?txtDraw(m):m.k==='frm'?frmDraw(m):edPaint[m.k](m);up2d(d,c);c.width=0}return d}
function metaSet(L,m){metaDraw(m);commit(L,full(),K.tmp,m)}
/* capa donde sí se puede pintar: sobre un texto o vector se abre una nueva; bajo las viñetas se usa la de abajo */
function freeL(){const L=cur();if(L.meta.k==='frm'){const D=layers[act-1];if(D&&D.vis&&!D.hold&&!D.meta){act--;refreshL();return cur()}}else{const U=layers[act+1];if(U&&U.vis&&!U.hold&&!U.meta&&!U.fx){act++;refreshL();return cur()}}
  if(layers.length>=capMax(W,H)){msg('Llegaste al máximo de capas');return null}const i=L.meta.k==='frm'?act:act+1;struct(()=>{layers.splice(i,0,newLayer());act=i});msg('Capa nueva para no dañar la capa '+metN(L.meta));return cur()}
const metN=m=>m.ef?'de efecto':METN[m.k];
function okL(any){const L=cur();if(!L.vis){msg('La capa está oculta');return null}if(L.hold){msg('La capa está bloqueada');return null}if(L.meta&&!any){if(/eraser|mix/.test(tool)){msg('Es una capa '+metN(L.meta)+'. En Capas ⋮ elige Rasterizar para borrarla o mezclarla');return null}return freeL()}return L}

/* ---------- reglas ---------- */
let RU=null;
function setRu(k){persp=0;VP=[];pvm=false;shape='free';const x=W/2,y=H/2,r=Math.min(W,H)*.3;RU=!k?null:{k,...(k==='line'||k==='par'?{a:{x:x-r,y:y+(k==='par'?r*.4:0)},b:{x:x+r,y:y-(k==='par'?r*.4:0)}}:k==='ell'?{c:{x,y},a:{x:x+r,y},b:{x,y:y-r*.62}}:k==='cur'?{a:{x,y},b:{x:x+Math.min(W,H)*.48,y}}:{a:{x,y}})};ctxBar();req()}
const GH=()=>persp?VP:RU?[RU.a,RU.b,RU.c].filter(Boolean):[];
/* cómo se pega un trazo que empieza en q. f = proyección; null = está lejos de la regla y se dibuja libre */
function ruProj(q){const R=RU,{a,b,c}=R,L=(p,d)=>z=>{const t=(z.x-p.x)*d.x+(z.y-p.y)*d.y;return{x:p.x+d.x*t,y:p.y+d.y*t}},un=(x,y)=>{const l=hyp(x,y)||1;return{x:x/l,y:y/l}},C=(o,r)=>z=>{const d=un(z.x-o.x,z.y-o.y);return{x:o.x+d.x*r,y:o.y+d.y*r}},far=52/V.s;
  if(R.k==='line'){const f=L(a,un(b.x-a.x,b.y-a.y));return apart(f(q),q)>far?null:{f}}
  if(R.k==='par')return{f:L(q,un(b.x-a.x,b.y-a.y))};
  if(R.k==='rad')return{f:L(a,un(q.x-a.x,q.y-a.y))};
  if(R.k==='con')return{f:C(a,Math.max(1,apart(a,q)))};
  if(R.k==='ell'){const u={x:a.x-c.x,y:a.y-c.y},v={x:b.x-c.x,y:b.y-c.y},D=u.x*v.y-u.y*v.x||1,f=z=>{const x=z.x-c.x,y=z.y-c.y,s=(x*v.y-y*v.x)/D,t=(u.x*y-u.y*x)/D,l=hyp(s,t)||1;return{x:c.x+(u.x*s+v.x*t)/l,y:c.y+(u.y*s+v.y*t)/l}};return apart(f(q),q)>far?null:{f}}
  /* curvilínea: rectas al centro o arcos que pasan por dos puntos opuestos del círculo */
  const r=apart(a,b)||1,x=q.x-a.x,y=q.y-a.y,arc=(x,y,sw)=>{if(Math.abs(y)<1){const d=sw?{x:0,y:1}:{x:1,y:0};return{d,f:L(q,d)}}const k=(x*x+y*y-r*r)/(2*y),o=sw?{x:a.x+k,y:a.y}:{x:a.x,y:a.y+k},t=un(sw?-(q.y-o.y):-(q.y-o.y),q.x-o.x);return{d:t,f:C(o,apart(o,q))}},cd=[{d:un(x,y),f:L(a,un(x,y))},arc(x,y),arc(y,x,1)];
  return{f:null,pick(z){const p=z.x-q.x,w=z.y-q.y,l=hyp(p,w);if(l<9/V.s)return false;let m=-1;for(const e of cd){const c=Math.abs(e.d.x*p+e.d.y*w)/l;if(c>m){m=c;this.f=e.f}}return true}}}
function drawGuide(){const R=RU,ln=(p,q)=>{og.beginPath();og.moveTo(...toScr(p.x,p.y));og.lineTo(...toScr(q.x,q.y));og.stroke()},pl=f=>{og.beginPath();for(let i=0;i<=72;i++){const p=f(TAU*i/72);i?og.lineTo(...toScr(p.x,p.y)):og.moveTo(...toScr(p.x,p.y))}og.stroke()},{a,b,c}=R,far=W+H;
  og.save();og.lineWidth=1.4;og.strokeStyle='#1f8fff';
  if(R.k==='line'||R.k==='par'){const l=apart(a,b)||1,d={x:(b.x-a.x)/l,y:(b.y-a.y)/l},n={x:-d.y,y:d.x},g=R.k==='par'?Math.min(W,H)/9:0;for(let i=g?-14:0;i<=(g?14:0);i++){og.globalAlpha=i||g?.4:1;const o={x:a.x+n.x*g*i,y:a.y+n.y*g*i};ln({x:o.x-d.x*far,y:o.y-d.y*far},{x:o.x+d.x*far,y:o.y+d.y*far})}}
  else if(R.k==='ell')pl(t=>({x:c.x+(a.x-c.x)*Math.cos(t)+(b.x-c.x)*Math.sin(t),y:c.y+(a.y-c.y)*Math.cos(t)+(b.y-c.y)*Math.sin(t)}));
  else if(R.k==='con'){og.globalAlpha=.45;for(let i=1;i<9;i++)pl(t=>({x:a.x+Math.cos(t)*far*i/16,y:a.y+Math.sin(t)*far*i/16}))}
  else if(R.k==='rad'){og.globalAlpha=.4;for(let i=0;i<36;i++)ln(a,{x:a.x+Math.cos(TAU*i/36)*far,y:a.y+Math.sin(TAU*i/36)*far})}
  else{const r=apart(a,b);pl(t=>({x:a.x+Math.cos(t)*r,y:a.y+Math.sin(t)*r}));og.globalAlpha=.4;for(let i=0;i<12;i++)ln(a,{x:a.x+Math.cos(TAU*i/12)*r,y:a.y+Math.sin(TAU*i/12)*r});
    for(const s of[-1,1])for(const h of[.25,.5,.75]){const y=s*h*r,k=(y*y-r*r)/(2*y),R2=Math.abs(y-k),m=Math.atan2(-k,r),e=Math.PI-m;for(const sw of[0,1]){og.beginPath();for(let i=0;i<=30;i++){let A=m+(e-m)*i/30;if(s<0&&m>0&&false)A=0;const px=Math.cos(A)*R2,py=k+Math.sin(A)*R2;const q=sw?{x:a.x+py,y:a.y+px}:{x:a.x+px,y:a.y+py};if(i)og.lineTo(...toScr(q.x,q.y));else og.moveTo(...toScr(q.x,q.y))}og.stroke()}}}
  og.restore();for(const p of GH()){const[x,y]=toScr(p.x,p.y);og.beginPath();og.arc(x,y,pvm?11:5,0,TAU);og.fillStyle='#1f8fff';og.fill();og.lineWidth=2;og.strokeStyle='#fff';og.stroke()}}

/* ---------- vector: líneas por puntos que se pueden volver a editar ---------- */
let VE=null,vCur=true;const cpR=t=>t.raw?t.p.map(q=>({...q})):cpq(t.p);
const veDrop=()=>{if(VE){kill(VE.bl);kill(VE.ab);kill(VE.v);VE=null}};
function veEnd(){if(!VE)return;if(VE.stale||VE.live)veSave();veDrop();sliders();ctxBar();all()}
function vecPts(t){const P=t.p,n=P.length,o=[];if(n<2)return[{...P[0],p:1}];const m=t.cl&&n>2?n:n-1,at=i=>t.cl&&n>2?P[(i+n)%n]:P[cl(i,0,n-1)];
  for(let i=0;i<m;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),l=apart(b,c),k=Math.max(1,Math.ceil(l/4));for(let j=i?1:0;j<=k;j++){const u=j/k;if(!t.cv){o.push({x:lerp(b.x,c.x,u),y:lerp(b.y,c.y,u),p:1});continue}
    /* Catmull-Rom centrípeta: pasa por los puntos sin hacer rizos */
    const e=.5,t1=Math.max(1e-3,apart(a,b)**e),t2=Math.max(1e-3,l**e),t3=Math.max(1e-3,apart(c,d)**e),f=(p0,p1,p2,p3)=>{const m1=(a===b?p2-p1:t2*((p1-p0)/t1-(p2-p0)/(t1+t2)+(p2-p1)/t2)),m2=(c===d?p2-p1:t2*((p2-p1)/t2-(p3-p1)/(t2+t3)+(p3-p2)/t3)),A=2*(p1-p2)+m1+m2,B=-3*(p1-p2)-2*m1-m2;return((A*u+B)*u+m1)*u+p1};o.push({x:f(a.x,b.x,c.x,d.x),y:f(a.y,b.y,c.y,d.y),p:1})}}return o}
function strokeTo(d,t){const b=t.b,s=mkS(b,t.z,t.c,{L:{s:d,lock:false},tex:patKey(b),op:t.o/100,seed:t.sd,e:newE(t.sd),mode:''});s.gap=gapOf(s);if(!b.nt&&!b.x&&!b.bs&&(b.t||b.ps>.25)&&!t.cl)[s.ts,s.tl]=tapers(b,t.z);s.whole=true;clearS(K.st);clearS(K.hd);bodyInit(s);cp(K.av,d,full());if(t.raw)efMap(s,t);setPts(s,t.raw?t.p:vecPts(t));flushS(s,true);if(s.r)cp(d,K.av,s.r)}
function veOpen(L,i,st){veDrop();const m=L.meta,bl=surf(W,H),ab=surf(W,H);clearS(bl);clearS(ab);m.s.forEach((t,j)=>{if(j!==i)strokeTo(j<i?bl:ab,t)});const t=st||m.s[i];VE={L,i,st:{...t,p:cpR(t)},bl,ab,v:surf(W,H),live:false,stale:false,n:-1,add:!!st};sliders();ctxBar();req()}
function veDraw(){VE.stale=false;VE.live=true;cp(VE.v,VE.bl,full());strokeTo(VE.v,VE.st);pass('lay',VE.v,full(),{A:VE.ab,op:1},'over');need=full()}
const veMv=()=>{VE.stale=true;kick()};
function veSave(){if(!VE)return;if(VE.stale)veDraw();if(!VE.live)return;const s=VE.L.meta.s.slice();s[VE.i]={...VE.st,p:cpR(VE.st)};VE.live=false;const V2=VE;VE=null;commit(V2.L,full(),V2.v,{...V2.L.meta,s});VE=V2}
const vBrush=()=>{const b=B[bi].fx?B.find(b=>b.n==='Pluma'):B[bi];return{...b,def:undefined,dv:undefined}};
function vecLayer(){const L=cur();if(L.meta&&L.meta.k==='vec'&&!L.meta.ef&&L.vis&&!L.hold)return L;if(layers.length>=capMax(W,H)){msg('Llegaste al máximo de capas');return null}struct(()=>{const n=newLayer('Vector');n.id=nid++;n.meta={k:'vec',s:[]};layers.splice(act+1,0,n);act++});return cur()}
const veHit=(L,q)=>{for(let i=L.meta.s.length-1;i>=0;i--){const t=L.meta.s[i],r=Math.max(15/V.s,t.z/2+5/V.s);if(vecPts(t).some(p=>apart(p,q)<r))return i}return-1};
function veDown(q,s){
  if(VE){const P=VE.st.p,mv0=(i)=>{const p0={...P[i]};VE.n=i;ctxBar();req();return{move(z){P[i].x=p0.x+z.x-q.x;P[i].y=p0.y+z.y-q.y;this.m=1;veMv()},up(){if(this.m||VE.stale)veSave()},cancel(){P[i]=p0;veMv()}}};
    let n=-1,m=24;P.forEach((p,i)=>{const d=near2(p,s);if(d<m){m=d;n=i}});if(n>=0){if(VE.add&&n===0&&P.length>2){VE.st.cl=1;VE.add=false;veMv()}return mv0(n)}
    if(VE.add){P.push({...q});veMv();return mv0(P.length-1)}
    /* tocar la línea entre dos puntos agrega uno ahí */
    const k=P.length-(VE.st.cl?0:1);for(let i=0;i<k;i++){const g=vecPts({...VE.st,cl:0,p:VE.st.cv?[P[(i-1+P.length)%P.length],P[i],P[(i+1)%P.length],P[(i+2)%P.length]]:[P[i],P[(i+1)%P.length]]});if(P.length>1&&segD(P[i],P[(i+1)%P.length],q)<18/V.s||(VE.st.cv&&P.length>3&&g.some(p=>apart(p,q)<8/V.s))){P.splice(i+1,0,{...q});veMv();return mv0(i+1)}}
    veEnd()}
  for(const L of[cur(),...layers.slice().reverse()]){if(!L.meta||L.meta.k!=='vec'||L.meta.ef||!L.vis||L.hold)continue;const i=veHit(L,q);if(i<0)continue;act=layers.indexOf(L);refreshL();veOpen(L,i);const p0=cpq(VE.st.p);return{move(z){VE.st.p=p0.map(p=>({x:p.x+z.x-q.x,y:p.y+z.y-q.y}));this.m=1;veMv()},up(){if(this.m)veSave()},cancel(){VE.st.p=p0;veMv()}}}
  /* línea nueva: puntos con toques, o a mano y se simplifica sola */
  const L=vecLayer();if(!L)return null;const b=vBrush(),raw=[{...q}];veOpen(L,L.meta.s.length,{b,z:B[bi].z,o:B[bi].o,c:b.cw||col,p:[{...q}],cv:vCur?1:0,cl:0,sd:Math.random()*1e9|0});veMv();
  return{move(z,e){if(!this.on&&hyp(e.x-s.x,e.y-s.y)<9)return;this.on=1;if(apart(z,raw[raw.length-1])<2.5/V.s)return;raw.push(z);VE.add=false;VE.st.p=raw.slice();veMv()},up(){if(raw.length>2){VE.st.p=rdpQ(raw,1.7/V.s);VE.add=false}veMv();veSave();ctxBar()},cancel(){veDrop();ctxBar();all()}}}
const segD=(a,b,q)=>{const x=b.x-a.x,y=b.y-a.y,t=cl(((q.x-a.x)*x+(q.y-a.y)*y)/(x*x+y*y||1),0,1);return hyp(q.x-a.x-x*t,q.y-a.y-y*t)};
function rdpQ(P,e){const k=new Set([0,P.length-1]),st=[[0,P.length-1]];while(st.length){const[a,b]=st.pop();let m=0,g=-1;for(let i=a+1;i<b;i++){const d=segD(P[a],P[b],P[i]);if(d>m){m=d;g=i}}if(m>e){k.add(g);st.push([a,g],[g,b])}}return[...k].sort((a,b)=>a-b).map(i=>({x:P[i].x,y:P[i].y}))}
const veOp=f=>()=>{if(!VE)return;f(VE.st);veMv();requestAnimationFrame(()=>{veSave();ctxBar()})};
function veDel(){const{L,i}=VE,s=L.meta.s.filter((_,j)=>j!==i);veDrop();metaSet(L,{...L.meta,s});ctxBar()}
function veDup(){const{L,st}=VE,d=vec(24,24),t={...st,sd:st.sd,p:st.p.map(p=>({x:p.x+d.x,y:p.y+d.y}))};veEnd();const s=[...L.meta.s,t];metaSet(L,{...L.meta,s});veOpen(L,s.length-1)}
const rowsV=o=>VE?[[o(VE.add?'Listo':'Soltar',veEnd,2),o('Quitar punto',()=>{if(VE.st.p.length<2)return veDel();VE.st.p.splice(VE.n<0?VE.st.p.length-1:VE.n,1);VE.n=-1;veMv();requestAnimationFrame(veSave)}),o('Borrar línea',veDel),o('Duplicar',veDup)],[o('Curva',veOp(t=>{t.cv=1;vCur=true}),!!VE.st.cv),o('Recta',veOp(t=>{t.cv=0;vCur=false}),!VE.st.cv),o('Cerrar forma',veOp(t=>{t.cl=t.cl?0:1;VE.add=false}),!!VE.st.cl),o('Usar mi pincel',veOp(t=>{t.b=vBrush()})),o('Usar mi color',veOp(t=>{t.c=col}))]]:[[o('Curva',()=>{vCur=true;ctxBar()},vCur),o('Recta',()=>{vCur=false;ctxBar()},!vCur)]];
function drawNodes(){if(VE.st.raw)return;const P=VE.st.p;P.forEach((p,i)=>{const[x,y]=toScr(p.x,p.y),r=i===VE.n?7:5;og.beginPath();og.rect(x-r,y-r,r*2,r*2);og.fillStyle=i===VE.n?'#1f8fff':'#fff';og.fill();og.lineWidth=2;og.strokeStyle=i===VE.n?'#fff':'#1f8fff';og.stroke()})}

/* ---------- texto ---------- */
let TX=null,txP={f:'Bangers',b:0,i:0,al:'c',ls:1,ow:0,oc:'#ffffff',v:0,z:0};
const FT=[['Figtree','Normal'],['Comic Neue','Diálogo'],['Luckiest Guy','Impacto'],['Bangers','Cómic'],['Patrick Hand','A mano'],['Permanent Marker','Plumón'],['Anton','Gruesa'],['Lora','Con remates'],['Dancing Script','Cursiva'],['Special Elite','Máquina'],['Creepster','Terror'],['Press Start 2P','Píxel']];
let ftL=false;const fonts=()=>{if(ftL)return;ftL=true;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?'+FT.slice(1).map(f=>'family='+f[0].replace(/ /g,'+')+(/Comic/.test(f[0])?':ital,wght@0,400;0,700;1,400;1,700':/Lora|Dancing/.test(f[0])?':wght@400;700':'')).join('&')+'&display=swap';document.head.append(l)};
const fcss=m=>`${m.i?'italic ':''}${m.b?700:400} ${m.z}px "${m.f}",Figtree,sans-serif`;
const tmC=mk(4,4);
function txtLay(m){const g=tmC.g,L=m.t.split('\n'),lh=m.z*1.18*m.ls;g.font=fcss(m);if(m.v){const n=Math.max(1,...L.map(l=>[...l].length)),w=L.length*lh,h=n*m.z*1.04;return{L,lh,box:[-w/2,-h/2,w/2,h/2]}}const w=Math.max(m.z*.3,...L.map(l=>g.measureText(l).width)),h=L.length*lh;return{L,lh,box:[-w/2,-h/2,w/2,h/2]}}
function txtDraw(m){const c=mk(W,H),g=c.g,{L,lh,box}=txtLay(m);g.setTransform(...m.m);g.font=fcss(m);g.lineJoin='round';g.textBaseline='middle';const put=(f)=>{L.forEach((l,i)=>{if(m.v){g.textAlign='center';[...l].forEach((c,j)=>f(c,box[2]-lh*(i+.5),box[1]+m.z*1.04*(j+.5)))}else{g.textAlign=m.al==='l'?'left':m.al==='r'?'right':'center';f(l,m.al==='l'?box[0]:m.al==='r'?box[2]:0,box[1]+lh*(i+.5))}})};
  if(m.ow){g.strokeStyle=m.oc;g.lineWidth=m.z*m.ow*.024;put((t,x,y)=>g.strokeText(t,x,y))}g.fillStyle=m.c;put((t,x,y)=>g.fillText(t,x,y));return c}
const txHit=q=>layers.slice().reverse().find(L=>{if(!L.vis||L.hold||!L.meta||L.meta.k!=='txt')return false;const m=L.meta.m,D=m[0]*m[3]-m[1]*m[2]||1,x=q.x-m[4],y=q.y-m[5],u=(m[3]*x-m[2]*y)/D,v=(m[0]*y-m[1]*x)/D,b=txtLay(L.meta).box,p=14/V.s;return u>b[0]-p&&u<b[2]+p&&v>b[1]-p&&v<b[3]+p});
function txDown(q,s){const L=txHit(q);return{move(z,e){if(!L||hyp(e.x-s.x,e.y-s.y)<6)return;act=layers.indexOf(L);SEL=null;refreshL();GX=null;if(beginT()){tdrag=startT(s);tdrag.k='m'}},up(){txOpen(q,L)},cancel(){}}}
function txOpen(q,L){fonts();if(!L&&layers.length>=capMax(W,H))return msg('Llegaste al máximo de capas');
  if(L){act=layers.indexOf(L);TX={L,old:snapR(L.s,full()),m:{...L.meta}}}else{const n=newLayer('Texto');n.id=nid++;TX={L:n,isNew:1,m:{k:'txt',t:'',c:col,...txP,z:txP.z||Math.round(Math.min(W,H)*.09),m:[1,0,0,1,Math.round(q.x),Math.round(q.y)]}};layers.splice(act+1,0,n);act++}refreshL();
  /* sube la vista para que el texto quede a la vista arriba del panel */
  const y=toScr(TX.m.m[4],TX.m.m[5])[1],h=stage.clientHeight;TX.vy=V.y;if(y>h*.3){V.y+=h*.22-y;place()}show('pText')}
let txT=0;function txUpd(){if(!TX)return;const t=TX,m=t.m,go=()=>{if(TX!==t)return;clearS(t.L.s);const c=txtDraw(m);up2d(t.L.s,c);c.width=0;all()};go();if(document.fonts&&!document.fonts.check(fcss(m)))document.fonts.load(fcss(m),m.t||'A').then(go,()=>0)}
function txEnd(ok){const t=TX;if(!t)return;TX=null;if(touched)V.y=t.vy;else fit();const m=t.m,full_=m.t.trim();for(const k in txP)txP[k]=m[k];
  if(t.isNew){const i=layers.indexOf(t.L);layers.splice(i,1);act=Math.max(0,i-1);if(ok&&full_){struct(()=>{t.L.meta=m;layers.splice(act+1,0,t.L);act++});SEL=null;setTool('move')}else{refreshL();all()}}
  else{cp(t.L.s,t.old,full());kill(t.old);if(ok&&!full_){if(layers.length>1)struct(()=>{layers.splice(layers.indexOf(t.L),1);act=Math.max(0,act-1)})}else if(ok&&JSON.stringify(m)!==JSON.stringify(t.L.meta))metaSet(t.L,m);all()}}
function txPane(){if(!TX)return show(null);const m=TX.m,d=pane('Texto',`<textarea id="tt" rows="2" placeholder="Escribe aquí" aria-label="Texto">${esc(m.t)}</textarea><div class="seg fts" id="tf">${FT.map(([f,n])=>`<button data-v="${f}" class="${f===m.f?'on':''}" style="font-family:'${f}',Figtree,sans-serif">${n}</button>`).join('')}</div>`);
  const up=()=>{txUpd()};$('tt').oninput=e=>{m.t=e.target.value;up()};onSeg('tf',v=>{m.f=v;for(const b of $('tf').children)b.classList.toggle('on',b.dataset.v===v);up()});
  slide(d,'Tamaño',0,1000,Math.round(Math.log(m.z/8)/Math.log(80)*1000),v=>{m.z=Math.round(8*80**(v/1000));up()},v=>Math.round(8*80**(v/1000)),()=>0);slide(d,'Contorno',0,20,m.ow,v=>{m.ow=v;up()},v=>v||'No',()=>0);slide(d,'Renglones',6,20,Math.round(m.ls*10),v=>{m.ls=v/10;up()},v=>v/10,()=>0);
  d.append(el(`<div class="seg" id="ta">${[['b','Negrita',m.b],['i','Cursiva',m.i],['v','Vertical',m.v],['l','Izquierda',m.al==='l'],['c','Centro',m.al==='c'],['r','Derecha',m.al==='r']].map(([k,t,o])=>`<button data-v="${k}" class="${o?'on':''}">${t}</button>`).join('')}</div><p class="why">Color del texto</p><div class="sw" id="t1"></div><p class="why">Color del contorno</p><div class="sw" id="t2"></div><div class="seg" style="margin-top:10px"><button id="tn">Cancelar</button><button id="ty" class="on">Listo</button></div>`));
  onSeg('ta',v=>{if('biv'.includes(v))m[v]=m[v]?0:1;else m.al=v;up();for(const b of $('ta').children){const k=b.dataset.v;b.classList.toggle('on','biv'.includes(k)?!!m[k]:m.al===k)}});
  const cs=[...new Set([col,'#1a1a1a','#ffffff',...recent])].slice(0,8),sw=(id,k)=>{$(id).innerHTML=cs.map(c=>`<button aria-label="Color ${c}" data-c="${c}" style="background:${c}"></button>`).join('');$(id).onclick=e=>{const c=e.target.dataset.c;if(c){m[k]=c;if(k==='oc'&&!m.ow){m.ow=6}up()}}};sw('t1','c');sw('t2','oc');
  $('tn').onclick=()=>{txEnd(false);show(null)};$('ty').onclick=()=>show(null);if(TX.isNew&&!m.t)setTimeout(()=>$('tt')&&$('tt').focus(),60)}

/* ---------- viñetas ---------- */
let PDL=null;
const frmL=()=>layers.slice().reverse().find(l=>l.meta&&l.meta.k==='frm'&&l.vis);
const TPL=[['Una',[[0,0,1,1]]],['Dos',[[0,0,1,.5],[0,.5,1,.5]]],['Tres',[[0,0,1,1/3],[0,1/3,1,1/3],[0,2/3,1,1/3]]],['Cuatro',[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]],['Yonkoma',[[0,0,1,.25],[0,.25,1,.25],[0,.5,1,.25],[0,.75,1,.25]]],['Manga',[[0,0,1,.36],[0,.36,.42,.3],[.42,.36,.58,.3],[0,.66,.6,.34],[.6,.66,.4,.34]]],['Diagonal',[[0,0,1,1]],[[0,.36,1,.27],[0,.72,1,.63]]],['Acción',[[0,0,1,1]],[[0,.3,1,.4],[.36,.33,.5,1],[0,.72,.43,.64]]],['Choque',[[0,0,1,1]],[[.62,0,.4,1],[0,.42,.53,.36],[.5,.66,1,.6]]]];
function frmNew(i){const M=Math.round(Math.min(W,H)*.04),g=Math.round(Math.min(W,H)*.022),lw=Math.max(3,Math.round(Math.min(W,H)*.005)),w=W-2*M,h=H-2*M,p=TPL[i][1].map(([a,b,c,d])=>{const e=1e-6,l=M+a*w+(a>e?g/2:0),t=M+b*h+(b>e?g/2:0),r=M+(a+c)*w-(a+c<1-e?g/2:0),z=M+(b+d)*h-(b+d<1-e?g/2:0);return[{x:l,y:t},{x:r,y:t},{x:r,y:z},{x:l,y:z}]}),L=frmL(),m={k:'frm',p,lw,g,gc:L?L.meta.gc:0};for(const[a,b,c,d]of TPL[i][2]||[]){const A={x:M+a*w,y:M+b*h},Z={x:M+c*w,y:M+d*h},q=m.p.findIndex(p=>inP(p,{x:(A.x+Z.x)/2,y:(A.y+Z.y)/2})),l=apart(A,Z),n={x:-(Z.y-A.y)/l,y:(Z.x-A.x)/l};if(q>=0)m.p.splice(q,1,cutP(m.p[q],A,{x:-n.x,y:-n.y},g/2),cutP(m.p[q],A,n,g/2))}
  if(L&&!L.hold)metaSet(L,m);else{if(layers.length>=capMax(W,H))return msg('Llegaste al máximo de capas');metaDraw(m);struct(()=>{const n=newLayer('Viñetas');n.id=nid++;n.meta=m;cp(n.s,K.tmp,full());layers.push(n);act=layers.length-1})}ctxBar();msg('Arrastra una línea para dividir una viñeta')}
function frmDraw(m){const c=mk(W,H),g=c.g,path=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath()};g.fillStyle=m.gc?'#000':'#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';for(const p of m.p){path(p);g.fill()}g.globalCompositeOperation='source-over';g.strokeStyle='#000';g.lineWidth=m.lw;g.lineJoin='miter';if(m.lw)for(const p of m.p){path(p);g.stroke()}return c}
const inP=(p,q)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].y>q.y)!==(p[j].y>q.y)&&q.x<(p[j].x-p[i].x)*(q.y-p[i].y)/(p[j].y-p[i].y)+p[i].x)r=!r;return r};
const cutP=(p,a,n,o)=>{const r=[],d=q=>(q.x-a.x)*n.x+(q.y-a.y)*n.y-o;p.forEach((q,i)=>{const z=p[(i+1)%p.length],u=d(q),v=d(z);if(u>=0)r.push(q);if((u>=0)!==(v>=0)){const t=u/(u-v);r.push({x:lerp(q.x,z.x,t),y:lerp(q.y,z.y,t)})}});return r},areaP=p=>Math.abs(p.reduce((s,q,i)=>{const z=p[(i+1)%p.length];return s+q.x*z.y-z.x*q.y},0))/2;
function pdDown(q){const L=frmL();if(!L){show('pPanel');return null}const fix=z=>{const x=z.x-q.x,y=z.y-q.y,a=Math.atan2(y,x),k=Math.round(a/(Math.PI/2))*Math.PI/2;/* casi recta: se endereza y así se ve desde que arrastras */return Math.abs(a-k)<.06?(Math.abs(Math.cos(k))>.5?{x:z.x,y:q.y}:{x:q.x,y:z.y}):z};
  return{move(z){PDL=[q,fix(z)];req()},cancel(){PDL=null;req()},up(z){const l=PDL;PDL=null;req();const m=L.meta;if(!l||apart(...l)<24/V.s){const p=m.p.find(p=>inP(p,q));if(!p)return;const k=polyMask(p);selSet(k.a);if(cur()===L){const i=layers.indexOf(L);if(i>0){act=i-1;refreshL()}}setTool('brush');return msg('Dibujas solo dentro de esta viñeta')}
    const[a,b]=l,c={x:(a.x+b.x)/2,y:(a.y+b.y)/2},i=m.p.findIndex(p=>inP(p,c)),d=apart(a,b),n={x:-(b.y-a.y)/d,y:(b.x-a.x)/d};if(i<0)return msg('Arrastra dentro de una viñeta');const u=cutP(m.p[i],a,n,m.g/2),v=cutP(m.p[i],a,{x:-n.x,y:-n.y},m.g/2);if(u.length<3||v.length<3||areaP(u)<900||areaP(v)<900)return;metaSet(L,{...m,p:[...m.p.slice(0,i),v,u,...m.p.slice(i+1)]})}}}
function frmPane(){const L=frmL(),d=pane('Viñetas',`<div class="tpl">${TPL.map(([n,r],i)=>`<button data-v="${i}"><svg viewBox="0 0 30 40" aria-hidden="true">${r.map(([a,b,c,e])=>`<rect x="${a*30+1.2}" y="${b*40+1.2}" width="${c*30-2.4}" height="${e*40-2.4}"/>`).join('')}${(TPL[i][2]||[]).map(([a,b,c,e])=>`<path d="M${1.2+a*27.6} ${1.2+b*37.6}L${1.2+c*27.6} ${1.2+e*37.6}"/>`).join('')}</svg>${n}</button>`).join('')}</div>`);d.firstChild.onclick=e=>{const b=e.target.closest('button');if(b){show(null);frmNew(+b.dataset.v)}};
  if(L){let m=L.meta;slide(d,'Línea',0,40,m.lw,v=>{m={...m,lw:v}},v=>v||'Sin',()=>metaSet(L,m));slide(d,'Separación',0,120,m.g,v=>{m={...m,g:v}},v=>v+' px',()=>{L.meta={...L.meta,g:m.g};dirtyDoc=true;L.dirty=true});tog(d,'Calle negra entre viñetas',m.gc,v=>{m={...m,gc:v?1:0};metaSet(L,m)});d.append(el('<p class="why">Arrastra una línea dentro de una viñeta para dividirla. Toca una viñeta para dibujar solo ahí.</p>'))}}

/* ---------- patrones y materiales ---------- */
const PATS=[['dot','Puntos',14],['big','Puntos grandes',30],['line','Líneas',12],['diag','Diagonal',16],['cross','Cruzado',18],['grid','Cuadrícula',28],['chk','Tablero',40],['tri','Triángulos',36],['wave','Olas',36],['brick','Ladrillos',56],['scale','Escamas',36],['star','Estrellas',52],['heart','Corazones',46],['flow','Flores',60],['rain','Lluvia',46],['noise','Grano',128]];
function patCv(id,s,c){s=Math.max(4,Math.round(s));const w=s,h=id==='brick'?Math.round(s/2)*2:s,t=mk(w,h),g=t.g,S9=(f)=>{for(const x of[-w,0,w])for(const y of[-h,0,h]){g.save();g.translate(x,y);f();g.restore()}},sh=(k,x,y,z)=>S9(()=>{g.translate(x,y);g.scale(z/100,z/100);SH[k](g,c,0,rngF(3))}),L=(a,b,x,y)=>{g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()};g.fillStyle=g.strokeStyle=c;g.lineWidth=Math.max(1,s*.11);
  if(id==='dot'||id==='big'){const r=s*(id==='big'?.24:.2);S9(()=>{disc(g,w/4,h/4,r);disc(g,w*.75,h*.75,r)})}else if(id==='line')g.fillRect(0,0,w,Math.max(1,Math.round(s*.28)));else if(id==='diag'||id==='cross')S9(()=>{L(-w,h*2,w*2,-h);if(id==='cross')L(-w,-h,w*2,h*2)});
  else if(id==='grid'){const k=Math.max(1,Math.round(s*.07));g.fillRect(0,0,w,k);g.fillRect(0,0,k,h)}else if(id==='chk'){const a=Math.round(s/2);g.fillRect(0,0,a,a);g.fillRect(a,a,w-a,h-a)}else if(id==='tri'){g.beginPath();g.moveTo(0,h);g.lineTo(w/2,0);g.lineTo(w,h);g.fill()}
  else if(id==='wave')S9(()=>{for(const y of[.25,.75]){g.beginPath();g.moveTo(0,h*y);g.bezierCurveTo(w*.25,h*(y-.24),w*.25,h*(y-.24),w*.5,h*y);g.bezierCurveTo(w*.75,h*(y+.24),w*.75,h*(y+.24),w,h*y);g.stroke()}});
  else if(id==='brick'){const k=Math.max(1,Math.round(s*.05));g.fillRect(0,0,w,k);g.fillRect(0,h/2,w,k);g.fillRect(0,0,k,h/2);g.fillRect(Math.round(w/2),h/2,k,h/2)}
  else if(id==='scale')S9(()=>{g.lineWidth=Math.max(1,s*.06);for(const[x,y]of[[.5,0],[0,.5],[1,.5]]){g.beginPath();g.arc(w*x,h*y,w*.5,0,Math.PI);g.stroke()}});
  else if(id==='star'){sh('star',w/4,h/4,s*.42);sh('star',w*.75,h*.75,s*.3)}else if(id==='heart'){sh('heart',w/4,h/4,s*.44);sh('heart',w*.75,h*.75,s*.44)}else if(id==='flow'){sh('flower',w/4,h/4,s*.5);sh('flower',w*.75,h*.75,s*.34)}
  else if(id==='rain')S9(()=>{L(w*.3,h*.05,w*.18,h*.5);L(w*.82,h*.5,w*.7,h*.95)});else{const R=rngF(9);for(let i=0;i<w*h*.16;i++){g.globalAlpha=.25+R()*.75;g.fillRect(R()*w|0,R()*h|0,1,1)}}return t}
function patFull(id,s,c){const v=mk(W,H),g=v.g;g.fillStyle=g.createPattern(patCv(id,s,c),'repeat');g.fillRect(0,0,W,H);const f=surf(W,H);up2d(f,v);v.width=0;return f}
/* agrega un lienzo ya dibujado como capa nueva, recortado a la selección */
function addSurf(n,f){if(layers.length>=capMax(W,H)){kill(f);return msg('Llegaste al máximo de capas')}struct(()=>{const L=newLayer(n);L.id=nid++;if(SEL)pass('cut',L.s,full(),{A:f,E:K.sel});else cp(L.s,f,full());layers.splice(act+1,0,L);act++});kill(f)}
function matPane(){const d=pane('Materiales',`<div class="seg" id="m0"><button data-v="photo">Importar foto</button><button data-v="paste" ${CLIP?'':'disabled'}>Pegar</button></div><h2 class="s">Efectos</h2><div class="seg" id="m1"><button data-v="lin">Líneas de acción</button><button data-v="glo">Globo</button><button data-v="tra">Convertir a trama</button><button data-v="bor">Contorno a la capa</button></div><h2 class="s">Patrones con tu color</h2><div class="pats" id="m2"></div><p class="why">Se agregan en una capa nueva. Si hay una selección, solo la llenan.</p>`);
  onSeg('m0',v=>{show(null);v==='photo'?$('file').click():pasteSel()});onSeg('m1',v=>{show(null);if(v==='lin')linOpen();else if(v==='glo'){setTool('glo');msg('Arrastra para dibujar el globo')}else beginF(FX.find(f=>f[0]===v))});patGrid($('m2'),'',(id,s)=>{show(null);const f=patFull(id,s*fo.ps,col);addSurf(PATS.find(p=>p[0]===id)[1],f)})}
function patGrid(h,on,fn){for(const[id,n,s]of PATS){const b=document.createElement('button'),c=mk(96,60);b.className=id===on?'on':'';b.setAttribute('aria-label',n);c.g.fillStyle='#fff';c.g.fillRect(0,0,96,60);c.g.fillStyle=c.g.createPattern(patCv(id,s,'#26262a'),'repeat');c.g.fillRect(0,0,96,60);b.append(c,n);b.onclick=()=>fn(id,s);h.append(b)}}

/* ---------- selección: portapapeles y tamaño ---------- */
let CLIP=null;
function copyClip(cut){const L=okL(1);if(!L)return;render();if(CLIP)kill(CLIP);CLIP=surf(W,H);if(SEL)pass('cut',CLIP,full(),{A:seen(L),E:K.sel});else cp(CLIP,seen(L),full());if(cut)clearSel();msg(cut?'Cortado':'Copiado')}
function pasteSel(){if(!CLIP||!CLIP.tex)return msg('Primero copia algo');if(layers.length>=capMax(W,H))return msg('Llegaste al máximo de capas');struct(()=>{const n=newLayer('Pegado');n.id=nid++;cp(n.s,CLIP,{x:0,y:0,w:Math.min(W,CLIP.w),h:Math.min(H,CLIP.h)});layers.splice(act+1,0,n);act++});SEL=null;setTool('move')}
const selAll=()=>selSet(new Uint8Array(W*H).fill(255)),growSel=r=>{if(!SEL)return msg('Primero selecciona algo');const m=SEL.a.slice();heavy(async()=>{const o=await job('grow',{m,r,W,H},[m.buffer]);if(!o.box){SEL=null;ctxBar();req();return}selSet(o.a)})};
function selPane(){const has=!!SEL,d=pane('Selección',`<div class="g" id="s1">${[['wand','Varita','wand'],['free','Lazo','lasso'],['rect','Rectángulo','rect'],['oval','Óvalo','oval']].map(([k,t,i])=>`<button data-v="${k}" class="${tool==='lasso'&&so.mode===k?'on':''}">${ico(i)}${t}</button>`).join('')}</div><div class="seg" id="s2" style="margin-top:8px"><button data-v="all">Todo</button><button data-v="none" ${has?'':'disabled'}>Quitar</button><button data-v="inv" ${has?'':'disabled'}>Invertir</button><button data-v="lay">Contenido de la capa</button><button data-v="copy">Copiar</button><button data-v="cut">Cortar</button><button data-v="paste" ${CLIP?'':'disabled'}>Pegar</button><button data-v="crop" ${has?'':'disabled'}>Recortar lienzo</button></div>`);
  onSeg('s1',v=>{show(null);setTool('lasso',v);msg(v==='wand'?'Toca una zona para seleccionarla':'Rodea el área que quieres seleccionar')});onSeg('s2',v=>{show(null);({all:selAll,none:()=>{SEL=null;ctxBar();req()},inv:invSel,lay:selLayer,copy:()=>copyClip(),cut:()=>copyClip(1),paste:pasteSel,crop:cropSel})[v]()});
  if(has){let n=8;slide(d,'Bordes',1,60,n,v=>n=v,v=>v+' px',()=>0);const s=el(seg('s3',[[1,'Ampliar'],[-1,'Reducir']],''));d.append(s);onSeg('s3',v=>{show(null);growSel(+v*n)})}}

/* ---------- lienzo completo ---------- */
const mkF=h=>({k:'f',h,b:0,free(){this.x=1},swap(){this.bl=null;flipAll(h)}});
function flipAll(h){lqKill();for(const L of layers){pass('flp',K.tmp,full(),{A:L.s,D:[W,H],h});cp(L.s,K.tmp,full());if(L.em){pass('flp',K.tmp,full(),{A:L.em,D:[W,H],h});cp(L.em,K.tmp,full());emV(L,full())}L.dirty=true;if(L.meta)L.meta=metaX(L.meta,h?[-1,0,0,1,W,0]:[1,0,0,-1,0,H]);inv(L,full())}SEL=null;ctxBar();all()}
function flipDoc(h){if(T)endT(true);edEnd(true);veEnd();flipAll(h);push(mkF(h))}
function remake(w,h,fn,M){if(T)endT(true);txEnd(true);edEnd(true);veEnd();const OW=W,OH=H,a=act,D_=dirs,A_=AN.on,old=layers.map(L=>[L,L.s]);for(const[L]of old){lib.delete(L);kill(L.fxs);kill(L.fxd);L.fxs=L.fxd=null;L.fs=L.ef=null}layers=[];setup(w,h);act=a;dirs=D_;AN.on=A_;layers=old.map(([L,s])=>{L.s=surf(w,h);clearS(L.s);lib.add(L);L.dirty=true;fn(L.s,s,OW,OH);kill(s);if(L.em){const e=L.em;L.em=surf(w,h);clearS(L.em);fn(L.em,e,OW,OH);kill(e)}if(L.meta)L.meta=metaX(L.meta,M);return L});dirtyDoc=true;ready();save()}
const rotDoc=()=>{const OW=W,OH=H,M=[0,1,-1,0,OH,0];remake(OH,OW,(d,s)=>pass('xf',d,full(),{A:s,m:M,h0:[0,1,0],h1:[-1,0,OH],h2:[0,0,1],bx:[0,0,OW,OH],D:[OW,OH],rep:0},'over'),M)};
function cropSel(){if(!SEL)return;let x0=W,y0=H,x1=-1,y1=-1;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)if(SEL.a[i]>127){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}const w=x1-x0+1,h=y1-y0+1;if(w<64||h<64)return msg('La selección es muy chica para recortar');remake(w,h,(d,s)=>cp(d,s,{x:x0,y:y0,w,h},0,0),[1,0,0,1,-x0,-y0]);msg('Lienzo recortado')}

/* ---------- navegador ---------- */
let navOn=false,navC=null,navB=false;
async function navPix(){if(!navOn||lost||navB||!K)return;navB=true;const k=112/Math.max(W,H),w=Math.max(8,Math.round(W*k)),h=Math.max(8,Math.round(H*k)),s=surf(w,h);try{pass('dwn',s,all4(s),{A:K.C,R2:[0,0,w,h],bg:[1,1,1,1],D:[W,H]});const a=wkUn(await readA(s)),c=mk(w,h);c.g.putImageData(new ImageData(a,w,h),0,0);navC=c;navDraw()}catch(_){}kill(s);navB=false}
function navDraw(){if(!navOn||!navC)return;const c=$('nav'),w=navC.width,h=navC.height,g=c.getContext('2d');if(c.width!==w*2||c.height!==h*2){c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px'}g.setTransform(1,0,0,1,0,0);g.imageSmoothingQuality='high';g.drawImage(navC,0,0,w*2,h*2);const k=w*2/W,S_=[[0,0],[stage.clientWidth,0],[stage.clientWidth,stage.clientHeight],[0,stage.clientHeight]].map(p=>toDoc(...p));g.beginPath();S_.forEach((p,i)=>i?g.lineTo(p.x*k,p.y*k):g.moveTo(p.x*k,p.y*k));g.closePath();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.lineWidth=2.5;g.strokeStyle='#1f8fff';g.stroke()}
{const n=$('nav');const go=e=>{const r=n.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,[a,b]=toScr(x,y);V.x+=stage.clientWidth/2-a;V.y+=stage.clientHeight/2-b;touched=true;place()};n.onpointerdown=e=>{n.setPointerCapture(e.pointerId);go(e)};n.onpointermove=e=>{if(n.hasPointerCapture(e.pointerId))go(e)}}
const setNav=v=>{navOn=v;$('nav').hidden=!v;navPix()};

