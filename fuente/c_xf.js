/* ---------- mover y transformar ----------
 T.box: rectángulo del objeto antes de tocarlo · T.q: sus cuatro esquinas ahora [sup izq, sup der, inf der, inf izq] · T.st: copias ya puestas · T.h/T.i: pasos para deshacer */
let prevTool='brush',grab='all',lasMv=false;
const cpq=q=>q.map(p=>({x:p.x,y:p.y})),boxQ=([a,b,c,d])=>[{x:a,y:b},{x:c,y:b},{x:c,y:d},{x:a,y:d}],cen=q=>({x:(q[0].x+q[1].x+q[2].x+q[3].x)/4,y:(q[0].y+q[1].y+q[2].y+q[3].y)/4});
const areaQ=q=>Math.abs((q[2].x-q[0].x)*(q[3].y-q[1].y)-(q[3].x-q[1].x)*(q[2].y-q[0].y))/2,flatQ=q=>Math.abs(q[0].x-q[1].x+q[2].x-q[3].x)+Math.abs(q[0].y-q[1].y+q[2].y-q[3].y)<.01;
const convex=q=>{let s=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4],k=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);if(Math.abs(k)<9||(s&&Math.sign(k)!==s))return false;s=Math.sign(k)}return true};
/* matriz del lienzo hacia el objeto original (filas h0,h1,h2) y, si no hay perspectiva, la directa (m) */
function mapQ(q,[a,b,c,d]){const w=c-a,h=d-b;let[p0,p1,p2,p3]=q;
  if(flatQ(q)){let U=[(p1.x-p0.x)/w,(p1.y-p0.y)/w],N=[(p3.x-p0.x)/h,(p3.y-p0.y)/h],x=p0.x,y=p0.y;
    /* sin escala ni inclinación cae en píxeles enteros: mover, voltear o girar 90° no pierde nitidez */
    if([...U,...N].every(v=>Math.abs(v-Math.round(v))<1e-5&&Math.abs(v)<1.5)){U=U.map(Math.round);N=N.map(Math.round);x=Math.round(x);y=Math.round(y)}
    const D=U[0]*N[1]-U[1]*N[0];if(Math.abs(D)<1e-7)return null;const e=x-U[0]*a-N[0]*b,f=y-U[1]*a-N[1]*b;
    return{m:[U[0],U[1],N[0],N[1],e,f],h0:[N[1]/D,-N[0]/D,(N[0]*f-N[1]*e)/D],h1:[-U[1]/D,U[0]/D,(U[1]*e-U[0]*f)/D],h2:[0,0,1]}}
  const X1=p1.x-p2.x,X2=p3.x-p2.x,Y1=p1.y-p2.y,Y2=p3.y-p2.y,sx=p0.x-p1.x+p2.x-p3.x,sy=p0.y-p1.y+p2.y-p3.y,n=X1*Y2-X2*Y1;if(Math.abs(n)<1e-6)return null;
  const g=(sx*Y2-X2*sy)/n,k=(X1*sy-sx*Y1)/n,A=p1.x-p0.x+g*p1.x,B=p3.x-p0.x+k*p3.x,C=p0.x,E=p1.y-p0.y+g*p1.y,F=p3.y-p0.y+k*p3.y,G=p0.y;
  const r0=[F-G*k,C*k-B,B*G-C*F],r1=[G*g-E,A-C*g,C*E-A*G],r2=[E*k-F*g,B*g-A*k,A*F-B*E],o=cen(q),z=1/(r2[0]*o.x+r2[1]*o.y+r2[2]);
  return{m:null,h0:r0.map((v,i)=>(v*w+a*r2[i])*z),h1:r1.map((v,i)=>(v*h+b*r2[i])*z),h2:r2.map(v=>v*z)}}
const bndQ=(q,rep)=>rep?full():norm([Math.min(...q.map(p=>p.x)),Math.min(...q.map(p=>p.y)),Math.max(...q.map(p=>p.x)),Math.max(...q.map(p=>p.y))],3);
function xfDraw(d,q,rep,fast){const m=mapQ(q,T.box);if(m)pass('xf',d,bndQ(q,rep),{A:T.f,...m,bx:T.box,D:[W,H],rep:rep?1:0,fast},'over')}
function beginT(auto){
  if(T)return true;const g=grpT?dirL(grpT).filter(L=>L.vis):null;grpT=null;if(!g&&cur().fx&&(cur().em||(SEL&&!auto)))bakeL();const L=cur(),f=surf(W,H),b=surf(W,H);if(SEL){pass('cut',f,full(),{A:L.s,E:K.sel});pass('cut',b,full(),{A:L.s,E:K.sel,iv:1})}else{if(g){render();compose(f,full(),g,null,viewOf)}else cp(f,L.s,full());clearS(b)}
  const q=4,w=Math.ceil(W/q),h=Math.ceil(H/q),s=surf(w,h);pass('dwn',s,all4(s),{A:f,R2:[0,0,w,h],D:[w*q,h*q]});const d=read(s);kill(s);let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>1){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}
  if(x1<0){kill(f);kill(b);return false}
  let B=[Math.max(0,(x0-1)*q),Math.max(0,(y0-1)*q),Math.min(W,(x1+2)*q),Math.min(H,(y1+2)*q)];const u=q*3;
  /* ajusta el marco al píxel */
  const z=SW&&surf(B[2]-B[0],B[3]-B[1]);if(z)cp(z,f,{x:B[0],y:B[1],w:z.w,h:z.h},0,0);
  const edge=(x,y,w,h,v,back)=>{const a=z?read(z,{x:x-B[0],y:y-B[1],w,h}):read(f,{x,y,w,h}),n=v?h:w,m=v?w:h;for(let i=0;i<n;i++){const k=back?n-1-i:i;for(let j=0;j<m;j++)if(a[(v?k*w+j:j*w+k)*4+3]>5)return i}return 0},bw=B[2]-B[0],bh=B[3]-B[1],e=[edge(B[0],B[1],Math.min(u,bw),bh,0),edge(B[0],B[1],bw,Math.min(u,bh),1),edge(Math.max(B[0],B[2]-u),B[1],Math.min(u,bw),bh,0,1),edge(B[0],Math.max(B[1],B[3]-u),bw,Math.min(u,bh),1,1)];
  if(z)kill(z);if(bw>u)B=[B[0]+e[0],B[1],B[2]-e[2],B[3]];if(bh>u)B=[B[0],B[1]+e[1],B[2],B[3]-e[3]];
  T={L,g,f,b,b0:b,cut:!!SEL,box:B,q:boxQ(B),st:[],rep:false,m:'n',ang:0,kn:0,h:[],i:0,stale:true,last:full()};T.h.push(tst());ctxBar();sliders();viewT();all();return true}
/* si las asas quedan tapadas por la barra, aleja el lienzo un poco */
function viewT(){if(touched)return;const y=T.q.map(p=>toScr(p.x,p.y)[1]);if(Math.min(...y)<92||Math.max(...y)>$('ctx').offsetTop-12)fit()}
function drawT(){T.stale=false;const n=bndQ(T.q,T.rep),r=uni(T.last,n);T.last=n;cp(K.av,T.b,r);xfDraw(K.av,T.q,T.rep,T.fast);inv(T.L.fx?T.L:null,r);need=uni(need,r)}
const mvT=()=>{T.stale=true;tVals();kick()};
function endT(ok,stay){if(!T)return;const t=T,ch=t.i>0;tdrag=null;if(t.g&&ch){T=null;inv(t.L,full());if(ok)grpEnd(t)}else if(ok&&ch){T.fast=false;T.last=full();const m=t.L.meta,x=m&&!t.cut&&!t.st.length&&!t.rep&&flatQ(t.q)&&mapQ(t.q,t.box);if(!x)drawT();T=null;SEL=null;if(x)metaSet(t.L,metaX(m,x.m));else commit(t.L,full(),K.av)}else{T=null;if(ch)inv(t.L,full());if(t.auto)SEL=null}
  kill(t.f);kill(t.b0);if(t.b!==t.b0)kill(t.b);if(open_==='pSet')show(null);if(!stay&&tool==='move')setTool(prevTool);sliders();ctxBar();ubtn();if(!touched)fit();all()}
/* pasos propios: deshacer y rehacer funcionan mientras transformas */
const tst=()=>({q:cpq(T.q),st:T.st.slice(),rep:T.rep,m:T.m,ang:T.ang});
function tsave(){if(!T)return;const f=!T.i;T.fast=false;T.h.splice(T.i+1);T.h.push(tst());T.i++;T.stale=true;kick();ubtn();if(f)ctxBar()}
function tset(s){const n=T.st.length!==s.st.length;T.q=cpq(s.q);T.rep=s.rep;T.m=s.m;T.ang=s.ang;T.st=s.st.slice();T.fast=false;if(n){if(!T.st.length){if(T.b!==T.b0)kill(T.b);T.b=T.b0}else{cp(T.b,T.b0,full());for(const q of T.st)xfDraw(T.b,q)}T.last=full()}mvT();ctxBar();ubtn()}
const tUndo=()=>{if(T.i)tset(T.h[--T.i]);else endT(false)},tRedo=()=>{if(T.i<T.h.length-1)tset(T.h[++T.i])};
const ubtn=()=>{$('undo').disabled=T?false:!hi;$('redo').disabled=T?T.i>=T.h.length-1:hi>=hist.length};
/* operaciones */
const sclT=()=>Math.sqrt(areaQ(T.q)/areaQ(boxQ(T.box))),angT=a=>{a%=TAU;return a>Math.PI?a-TAU:a<=-Math.PI?a+TAU:a},limK=(k,s=sclT())=>cl(k,Math.max(.01,2/Math.sqrt(areaQ(boxQ(T.box))))/s,30/s);
const scaleT=k=>{const c=cen(T.q);k=limK(k);T.q=T.q.map(p=>({x:c.x+(p.x-c.x)*k,y:c.y+(p.y-c.y)*k}))};
const rotT=a=>{const c=cen(T.q),k=Math.cos(a),s=Math.sin(a);T.q=T.q.map(p=>({x:c.x+(p.x-c.x)*k-(p.y-c.y)*s,y:c.y+(p.x-c.x)*s+(p.y-c.y)*k}));T.ang=angT(T.ang+a)};
const shiftT=(x,y)=>{T.q=T.q.map(p=>({x:p.x+x,y:p.y+y}))},toMid=()=>{const b=T.q,x=b.map(p=>p.x),y=b.map(p=>p.y);shiftT(W/2-(Math.min(...x)+Math.max(...x))/2,H/2-(Math.min(...y)+Math.max(...y))/2)};
const flipT=h=>{const c=cen(T.q);T.q=T.q.map(p=>h?{x:2*c.x-p.x,y:p.y}:{x:p.x,y:2*c.y-p.y});T.ang=angT(-T.ang)};
const doT=f=>()=>{f();mvT();tsave()};
const fitT=()=>{const x=T.q.map(p=>p.x),y=T.q.map(p=>p.y);scaleT(Math.min(W/Math.max(1,Math.max(...x)-Math.min(...x)),H/Math.max(1,Math.max(...y)-Math.min(...y))));toMid()};
/* deja puesta una copia y sigues moviendo la nueva */
function dupT(){if(T.b===T.b0){T.b=surf(W,H);cp(T.b,T.b0,full())}xfDraw(T.b,T.q);T.st.push(cpq(T.q));T.last=uni(T.last,bndQ(T.q));const v=vec(26,26);shiftT(v.x,v.y);mvT();tsave();if(T.st.length===1)msg('Copia puesta: ahora mueves la nueva')}
/* tamaño real de cada lado, solo sin perspectiva */
const dimT=()=>{const[a,b,,d]=T.q;return[hyp(b.x-a.x,b.y-a.y),hyp(d.x-a.x,d.y-a.y)]};
function setDim(kw,kh){const c=cen(T.q),[a,b,,d]=T.q,U=[(b.x-a.x)*kw/2,(b.y-a.y)*kw/2],N=[(d.x-a.x)*kh/2,(d.y-a.y)*kh/2],p=(s,t)=>({x:c.x+U[0]*s+N[0]*t,y:c.y+U[1]*s+N[1]*t});T.q=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)]}
let keepR=true;
function tPane(){const d=pane('Medidas'),f=flatQ(T.q),num=(t,v,u,fn)=>{const l=el(`<label class="row"><span>${t}</span><input type="number" inputmode="decimal" step="any" value="${Math.round(v*10)/10}"><output>${u}</output></label>`);l.querySelector('input').onchange=e=>{const x=+e.target.value;if(e.target.value!==''&&isFinite(x)&&T){fn(x);mvT();tsave()}show('pSet')};d.append(l)};
  if(f){const[w,h]=dimT();num('Ancho',w,'px',x=>{const k=cl(x,1,W*20)/w;setDim(k,keepR?k:1)});num('Alto',h,'px',x=>{const k=cl(x,1,H*20)/h;setDim(keepR?k:1,k)})}else num('Tamaño',sclT()*100,'%',x=>scaleT(cl(x,1,3000)/100/sclT()));
  num('Ángulo',T.ang*360/TAU,'°',x=>rotT(x*TAU/360-T.ang));if(f){d.append(el(seg('kr',[[1,'Mantener proporción'],[0,'Libre']],+keepR)));onSeg('kr',v=>{keepR=!!+v;show('pSet')})}}
/* los dos controles de abajo pasan a ser tamaño y ángulo */
const p2v=p=>Math.round(Math.log(cl(p,5,400)/5)/Math.log(80)*1000),v2p=v=>Math.round(5*80**(v/1000));
function tVals(){const s=Math.round(sclT()*100),a=Math.round(T.ang*360/TAU);if(document.activeElement!==$('size')||!T.sl)$('size').value=p2v(s);if(document.activeElement!==$('opac')||!T.sl)$('opac').value=a;$('o1').textContent=s+'%';$('o2').textContent=a+'°'}
/* ---- asas ---- */
const HR=26;
function handles(){const s=T.q.map(p=>{const[x,y]=toScr(p.x,p.y);return{x,y}}),c=cen(s);let C=s;
  /* objeto muy chico en pantalla: el marco se dibuja más grande para que las asas no se encimen */
  if(flatQ(T.q)&&T.m==='n'){const U={x:(s[1].x-s[0].x)/2,y:(s[1].y-s[0].y)/2},N={x:(s[3].x-s[0].x)/2,y:(s[3].y-s[0].y)/2},g=(v,p)=>{const l=hyp(v.x,v.y);return l>46?v:l>.01?{x:v.x*46/l,y:v.y*46/l}:p},u=g(U,{x:46,y:0}),n=g(N,{x:0,y:46}),p=(a,b)=>({x:c.x+u.x*a+n.x*b,y:c.y+u.y*a+n.y*b});C=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)]}
  const E=C.map((a,i)=>{const b=C[(i+1)%4];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}),kn=(i,d=38)=>{const l=hyp(E[i].x-c.x,E[i].y-c.y)||1;return{x:E[i].x+(E[i].x-c.x)/l*d,y:E[i].y+(E[i].y-c.y)/l*d}},w=stage.clientWidth,h=$('ctx').offsetTop-6,vis=p=>p.x>18&&p.x<w-18&&p.y>66&&p.y<h-18;
  if(!tdrag&&!G){const i=[0,2,1,3].find(i=>vis(kn(i)));T.kn=i===undefined?-1:i}
  return{C,E,c,k:T.kn<0?kn(0,-44):kn(T.kn),ke:E[Math.max(0,T.kn)]}}
const inQ=(C,s)=>{let r=false;for(let i=0,j=3;i<4;j=i++)if((C[i].y>s.y)!==(C[j].y>s.y)&&s.x<(C[j].x-C[i].x)*(s.y-C[i].y)/(C[j].y-C[i].y)+C[i].x)r=!r;return r};
function hitT(s){const h=handles(),d=p=>hyp(p.x-s.x,p.y-s.y);if(d(h.k)<HR)return'r';let b='',m=HR;h.C.forEach((p,i)=>{if(d(p)<m){m=d(p);b='c'+i}});if(!b)h.E.forEach((p,i)=>{if(d(p)<Math.min(m,22)){m=d(p);b='e'+i}});return b||(inQ(h.C,s)?'m':'o')}
const nearT=s=>{const h=handles();return inQ(h.C,s)||h.C.some(p=>hyp(p.x-s.x,p.y-s.y)<HR)};
const startT=s=>({k:hitT(s),s0:s,q0:cpq(T.q),a0:T.ang,mv:false,d:0});
/* similitud medida en pantalla: el punto entre los dedos se queda bajo los dedos */
const simT=(q0,o,n,k,a)=>{const c=Math.cos(a)*k,i=Math.sin(a)*k;return q0.map(p=>{const[x,y]=toScr(p.x,p.y),X=x-o.x,Y=y-o.y;return toDoc(n.x+X*c-Y*i,n.y+X*i+Y*c)})};
function moveT(d,s){
  d.d=Math.max(d.d,hyp(s.x-d.s0.x,s.y-d.s0.y));if(!d.mv){if(d.d<3)return;d.mv=true}
  const q0=d.q0,v=vec(s.x-d.s0.x,s.y-d.s0.y),i=+d.k[1],per=T.m==='p';let q=null;
  if(d.k==='m'||d.k==='o')q=q0.map(p=>({x:p.x+v.x,y:p.y+v.y}));
  else if(d.k==='r'){const c=cen(q0),[x,y]=toScr(c.x,c.y),a=angT(Math.atan2(s.y-y,s.x-x)-Math.atan2(d.s0.y-y,d.s0.x-x));q=simT(q0,{x,y},{x,y},1,a);T.ang=angT(d.a0+a*V.f)}
  else if(d.k[0]==='c'){if(per){q=cpq(q0);q[i].x+=v.x;q[i].y+=v.y}else{const A=q0[(i+2)%4],e={x:q0[i].x-A.x,y:q0[i].y-A.y},k=limK(((e.x+v.x)*e.x+(e.y+v.y)*e.y)/(e.x*e.x+e.y*e.y||1),Math.sqrt(areaQ(q0)/areaQ(boxQ(T.box))));q=q0.map(p=>({x:A.x+(p.x-A.x)*k,y:A.y+(p.y-A.y)*k}))}}
  else{const a=i,b=(i+1)%4,oa=(i+3)%4,ob=(i+2)%4;q=cpq(q0);if(per){for(const j of[a,b]){q[j].x+=v.x;q[j].y+=v.y}}else{const e={x:(q0[a].x+q0[b].x-q0[oa].x-q0[ob].x)/2,y:(q0[a].y+q0[b].y-q0[oa].y-q0[ob].y)/2},l=hyp(e.x,e.y)||1,k=Math.max(2/l,((e.x+v.x)*e.x+(e.y+v.y)*e.y)/(l*l));for(const[j,o]of[[a,oa],[b,ob]])q[j]={x:q0[o].x+(q0[j].x-q0[o].x)*k,y:q0[o].y+(q0[j].y-q0[o].y)*k}}}
  if(per&&/[ce]/.test(d.k[0])&&!convex(q))return;T.q=q;T.fast=true;mvT()}
/* dos dedos sobre el objeto; un temblor pequeño no cambia tamaño ni ángulo */
function pinchT(g,n){if(!g.g0){g.g0=n;g.q0=cpq(T.q);g.a0=T.ang;g.s0=sclT();g.d1=g.r1=null}
  if(g.d1===null&&Math.abs(Math.log(n.d/g.g0.d))>.05)g.d1=n.d;if(g.r1===null&&Math.abs(angT(n.a-g.g0.a))>.13)g.r1=n.a;let a=g.r1===null?0:angT(n.a-g.r1);/* casi derecho = derecho */if(a){const t=g.a0+a*V.f,q=Math.round(t/(TAU/4))*TAU/4;if(Math.abs(t-q)<.06)a=(q-g.a0)*V.f}T.q=simT(g.q0,g.g0,n,g.d1===null?1:limK(n.d/g.d1,g.s0),a);T.ang=angT(g.a0+a*V.f);T.fast=true;mvT()}
function frameT(){const h=handles(),B='#1f8fff',path=()=>{og.beginPath();h.C.forEach((p,i)=>i?og.lineTo(p.x,p.y):og.moveTo(p.x,p.y));og.closePath()};
  path();og.lineWidth=3.5;og.strokeStyle='#ffffffcc';og.stroke();og.lineWidth=1.6;og.strokeStyle=B;og.stroke();
  og.beginPath();og.moveTo(h.ke.x,h.ke.y);og.lineTo(h.k.x,h.k.y);og.stroke();
  const dot=(p,r,sq)=>{og.beginPath();sq?og.rect(p.x-r,p.y-r,r*2,r*2):og.arc(p.x,p.y,r,0,TAU);og.fillStyle='#fff';og.shadowColor='#0006';og.shadowBlur=4;og.fill();og.shadowBlur=0;og.lineWidth=2;og.strokeStyle=B;og.stroke()};
  h.E.forEach(p=>dot(p,4.5,1));h.C.forEach(p=>dot(p,7.5,T.m==='p'));
  dot(h.k,13);og.beginPath();og.arc(h.k.x,h.k.y,6,-2.4,2);og.lineWidth=2;og.stroke();const x=h.k.x+6*Math.cos(2),y=h.k.y+6*Math.sin(2);og.beginPath();og.moveTo(x+4.5,y+1);og.lineTo(x-1,y+.5);og.lineTo(x+.5,y-5);og.stroke()}
/* ---- qué se agarra ---- */
function setGrab(w){if(T)endT(T.i>0,1);SEL=null;grab=w;if(w==='lasso'){setTool('lasso');so.mode='free';so.op='new';lasMv=true;ctxBar();msg('Rodea lo que quieres mover');return}
  tool='move';if(w==='obj'){msg('Toca el dibujo que quieres agarrar');ctxBar();req()}else startMove()}
function startMove(){if(!cur().vis||cur().hold){msg(cur().hold?'La capa está bloqueada':'Esta capa está oculta');setTool(prevTool);return}if(beginT())return;SEL=null;grab='obj';msg('Esta capa está vacía. Toca el dibujo que quieres agarrar');ctxBar();req()}
/* junta el trazo tocado con lo que lo toca y con lo que encierra */
function blob(d,x,y){const c=4,w=Math.ceil(W/c),h=Math.ceil(H/c),g=new Uint8Array(w*h),m=new Uint8Array(w*h),st=[];
  for(let Y=0;Y<H;Y++){const o=(Y>>2)*w;for(let X=0,i=Y*W*4+3;X<W;X++,i+=4){const v=d[i];if(v){const k=o+(X>>2);if(v>16)g[k]=2;else if(!g[k])g[k]=1}}}
  const s=(y>>2)*w+(x>>2);m[s]=1;st.push(s);while(st.length){const p=st.pop(),X=p%w,Y=p/w|0;for(let j=Math.max(0,Y-1);j<=Math.min(h-1,Y+1);j++)for(let i=Math.max(0,X-1);i<=Math.min(w-1,X+1);i++){const k=j*w+i;if(!m[k]&&g[k]===2){m[k]=1;st.push(k)}}}
  const out=k=>{if(!m[k]){m[k]=3;st.push(k)}};for(let i=0;i<w;i++){out(i);out((h-1)*w+i)}for(let j=0;j<h;j++){out(j*w);out(j*w+w-1)}
  while(st.length){const p=st.pop(),X=p%w,Y=p/w|0;if(X)out(p-1);if(X<w-1)out(p+1);if(Y)out(p-w);if(Y<h-1)out(p+w)}
  const e=(X,Y)=>{for(let j=Math.max(0,Y-1);j<=Math.min(h-1,Y+1);j++)for(let i=Math.max(0,X-1);i<=Math.min(w-1,X+1);i++)if(m[j*w+i]===1)return true;return false},a=new Uint8Array(W*H);
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const k=Y*w+X;if(m[k]===3&&!(g[k]===1&&e(X,Y)))continue;for(let j=Y*c;j<Math.min(H,Y*c+c);j++)a.fill(255,j*W+X*c,j*W+Math.min(W,X*c+c))}return a}
const grabAt=(q,id)=>heavy(async()=>{const R=Math.max(3,16/V.s),r=norm([q.x-R,q.y-R,q.x+R,q.y+R],0);let t=null;
  if(r.w>0&&r.h>0)for(const L of[cur(),...layers.filter(l=>l!==cur()).reverse()]){if(!L.vis||L.hold)continue;const d=read(look(L),r);let m=R*R;for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++)if(d[(y*r.w+x)*4+3]>20){const e=(r.x+x-q.x)**2+(r.y+y-q.y)**2;if(e<m){m=e;t={L,x:r.x+x,y:r.y+y}}}if(t)break}
  if(!t)return msg('Ahí no hay nada dibujado');const d=await readA(t.L.s);if(T||tool!=='move')return;if(t.L!==cur()){act=layers.indexOf(t.L);refreshL();msg('Agarraste algo de “'+t.L.name+'”')}
  const a=blob(d,t.x,t.y);SEL={a};upR(K.sel,a);if(!beginT(1)){SEL=null;return}T.auto=true;const p=P.get(id);if(p&&P.size===1){tdrag=startT(p);tdrag.k='m'}});
const rowGrab=o=>[o('Toda la capa',()=>setGrab('all'),grab==='all'&&!SEL),o('Tocar un dibujo',()=>setGrab('obj'),grab==='obj'),o('Con lazo',()=>setGrab('lasso'),!!SEL&&!(T&&T.auto))];
const rowsT=o=>[...(T.i||T.g?[]:[rowGrab(o)]),[...(T.g?[]:[o('Duplicar',dupT)]),o('Girar 90°',doT(()=>rotT(TAU/4))),o('Voltear ↔',doT(()=>flipT(1))),o('Voltear ↕',doT(()=>flipT(0))),...(T.g?[]:[o('Repetir',()=>{T.rep=!T.rep;T.last=full();mvT();tsave();ctxBar()},T.rep)]),o('Centrar',doT(toMid)),o('Ajustar al lienzo',doT(fitT)),o('Medidas',()=>show('pSet')),o('Restablecer',()=>{T.q=boxQ(T.box);T.ang=0;T.m='n';if(T.rep){T.rep=false;T.last=full()}mvT();tsave();ctxBar()})],
  [o('Cancelar',()=>endT(false)),o('Perspectiva',()=>{T.m=T.m==='p'?'n':'p';ctxBar();req();if(T.m==='p')msg('Jala cada esquina por separado')},T.m==='p'),o('Aplicar',()=>endT(true),2)]];

