/* ---------- mezclar y deformar ---------- */
const WARP=new Map([['push',0],['grow',1],['pinch',2],['cw',3],['ccw',4],['wave',5],['drip',6],['rest',7]]),FXK={blur:1,motion:2,sharp:3,pixel:4,dodge:5,burn:6,sat:7,desat:8};
function ops(S){const k=S.K,L=S.L,o=S.ops;S.ops=[];if(!o.length)return;const M=S.mode,b=S.b,sel=S.sel;
  if(FXK[M]){const t=tip(M==='pixel'?'mid':b.mk||'soft'),a=[];for(const[x,y,,,w,p,na]of o)a.push(x,y,w*(b.dm||1),(b.rot?na:0)+(b.a||0),M==='motion'?Math.cos(na)*.5+.5:1,M==='motion'?Math.sin(na)*.5+.5:1,0,M==='pixel'?1:(1-.66**(S.gap/(S.sz*.1)))*(.4+.6*p));return inst('dir',k.st,a,'over',{X:t})}
  if(WARP.has(M)){const m=WARP.get(M);for(const[x,y,px,py,w,p]of o){if(px===null&&!m)continue;const R=w/2,r=half(k,{x:x-R,y:y-R,w,h:w},1);let mx=x-(px??x),my=y-(py??y);const l=hyp(mx,my),z=R*.28;if(l>z){mx*=z/l;my*=z/l}if(SW){sw.warp(S,x,y,w,S.op*(.4+.6*p),mx,my);continue}
    pass('wrp',k.fb,r,{F:k.fa,c:[x,y],mv:[mx,my],D:[k.w,k.h],rad:R,k:S.op*(.4+.6*p),m});cp(k.fa,k.fb,r)}return}
  for(let[x,y,px,py,w0,p,na]of o){
    const n=Math.min(1040,w0*(b.dm||1)),h=n/2,rr=S.gap/(S.sz*.075),dep=v=>1-(1-v)**rr,a=S.op*(.4+.6*p),X=tip(b.mk||'soft'),ro=(b.rot?na:0)+(b.a||0)+(b.wv?.5*nz((S.wd=(S.wd||0)+(px===null?0:hyp(x-px,y-py)))/(w0*.12+3),S.seed%97):0);
    /* lo que se arrastra se apaga con la distancia y vuelve lo que había abajo (el dibujo al empezar el trazo).
       Al regresar el dedo, lo ya difuminado pasa a ser la nueva base: así tallar de ida y vuelta sigue mezclando */
    let fd=0;const dx=px===null?0:x-px,dy=px===null?0:y-py,dl=hyp(dx,dy);if(M!=='wet'&&dl>0){
      S.hx_=(S.hx_||0)*.7+dx/dl*.3;S.hy_=(S.hy_||0)*.7+dy/dl*.3;if(!S.tn_)S.tn_=[dx/dl,dy/dl,0];S.tn_[2]+=dl;
      if(S.hx_*S.tn_[0]+S.hy_*S.tn_[1]<-.2&&S.tn_[2]>w0*.12){if(!k.rb)k.rb=surf(k.w,k.h);cp(k.rb,k.av,all4(k.rb));S.bs=k.rb;S.tn_=[S.hx_,S.hy_,0]}
      const lm=(w0<150?w0:150*(w0/150)**.55)*(.25+.95*S.op*S.op)*(b.ld||1);S.fd=(S.fd||0)+dl/lm;if(S.fd>=(k.av.f16?.02:.08)){fd=1-Math.exp(-S.fd);S.fd=0}}
    const base=S.bs||L.s;
    /* pintar y fundir: la punta va cargada con tu color y se ensucia con el que ya hay */
    if(M==='wet'){const c=[...rg3(S.c),1];if(!S.ca){S.ca=1;pass('col',k.ca,all4(k.ca),{c})}pass('car',k.cb,all4(k.cb),{A:k.av,Y:k.ca,c:[x,y],n,k:dep(.09),pc:c,rf:dep(.085)});[k.ca,k.cb]=[k.cb,k.ca];if(px===null)px=x,py=y}
    else if(M==='blend'){pass('car',k.cb,all4(k.cb),{A:base,Y:k.ca,c:[x,y],n,k:S.ca?dep(.2):1,pc:[0,0,0,0],rf:0});[k.ca,k.cb]=[k.cb,k.ca];if(!S.ca){S.ca=1;continue}}else if(px===null)continue;
    const mx=x-(px??x),my=y-(py??y);if(SW){sw.smg(k,X,n,ro,x,y,mx,my,M==='blend'?dep(a*.6):M==='wet'?dep(a*.42):a*.96,M!=='smudge',L.lock,sel,M==='smudge'?fd:0,base);continue}
    const x0=Math.floor(Math.min(x,x-mx*1.5)-h-2),y0=Math.floor(Math.min(y,y-my*1.5)-h-2),q=norm([x0,y0,Math.max(x,x-mx*1.5)+h+2,Math.max(y,y-my*1.5)+h+2],0,k.w,k.h);if(q.w<=0||q.h<=0)continue;q.w=Math.min(q.w,k.sc.w);q.h=Math.min(q.h,k.sc.h);
    cp(k.sc,k.av,q,0,0);pass('smg',k.av,norm([x-h-1,y-h-1,x+h+1,y+h+1],0,k.w,k.h),{C:k.sc,X,E:k.sel,Y:k.ca,J:base,fd:M==='smudge'?fd:0,c:[x,y],mv:[mx,my],og:[q.x,q.y],qs:[q.w,q.h],n,ro,a:M==='blend'?dep(a*.6):M==='wet'?dep(a*.42):a*.96,lk:L.lock,sel,ca:M==='blend'||M==='wet'})}}
/* licuar trabaja por sesión: varios trazos seguidos deforman siempre el original, así no se emborrona y se puede restaurar */
let LQ=null;
const lqOn=L=>!!LQ&&LQ.k===K&&LQ.L===L&&!!LQ.tag&&LQ.tag===hist[hi-1]&&LQ.sel===SEL;
const lqKill=()=>{if(LQ&&LQ.base)kill(LQ.base);LQ=null};
function warpStart(S){const k=S.K,own=k!==K,keep=!own&&lqOn(S.L);
  if(!own){if(!keep){if(!LQ||LQ.k!==K){lqKill();LQ={k:K,base:surf(W,H)}}cp(LQ.base,S.L.s,full());LQ.L=S.L;LQ.sel=SEL}LQ.tag=null;S.base=LQ.base}
  if(SW)return sw.warpInit(S,own?null:LQ,keep);if(!k.fa){k.fa=surf(k.q1.w,k.q1.h,1);k.fb=surf(k.q1.w,k.q1.h,1)}if(!keep){clearS(k.fa);clearS(k.fb)}}
/* paso entre toques: las puntas con dibujo necesitan ir muy seguidas para que arrastren líneas y no dejen bolitas */
const mixGap=(b,z)=>{const liso=/^(soft|mid|tr4|tr6|dsc|disc)?$/.test(b.mk||''),e=(f,m,g)=>Math.max(Math.min(z*f,m),z*g);
  return Math.max(.8,FXK[b.md]?z*(b.tp&&!liso?.035:.1):WARP.has(b.md)?z*.07:SW?b.md!=='smudge'?e(.045,9,.034):liso?e(.03,9,.034):e(.022,6,.024):liso?e(.02,4,.011):e(.016,3.5,.009))};
function mixInit(S){const k=S.K;if(WARP.has(S.mode))warpStart(S);else if(!FXK[S.mode]){/* la zona de trabajo crece con el pincel: el tamaño que marca el círculo es el que se mezcla */
  const f=SW?3:0,q=S.sz*(S.b.dm||1)>450?1120:520;if(k.sc&&k.sc.w<q){kill(k.sc);k.sc=surf(q,q,f)}if(!k.sc){k.sc=surf(q,q,f);k.ca=surf(256,256,f);k.cb=surf(256,256,f)}if(SW)sw.deep(k)}}
const hmOf=S=>S.hb?4:S.b.li||S.b.x==='bolt'?3:S.b.t&&!(S.b.tn&&tono)?1:2;
/* actualiza la copia en trabajo (k.av) dentro de r */
function view(S,r){const k=S.K,L=S.wet?{s:S.L.em}:S.L,M=S.mode,E=S.E||k.sel,sel=S.sel,lk=L.lock,D=[k.w,k.h];
  if(!M)return pass('mix',k.av,r,{L:L.s,S:k.st,H:k.hd,G:k.hb,E,P:S.tex?texture(S.tex):null,op:S.op,er:S.wet?0:S.er,lk,sel,pap:S.tex?PAPS[S.tex]?S.b.pm||3:S.b.th?2:1:0,th:S.b.th||(PAPS[S.tex]?1:0),hm:hmOf(S),bm:S.bm||0,N:S.bm?S.bd||k.zr||(k.zr=surf(k.w,k.h)):null,cs:rg3(S.c),mc:!!(S.b.gw||S.b.osc||S.b.tn)});
  if(FXK[M]){if(M==='blur')blurTo(k,L.s,r,cl(S.sz*(S.b.am||.12),2,60));return pass('fx',k.av,r,{L:L.s,S:k.st,B:k.q2,E,D,k:FXK[M],op:S.op,lk,sel,P:Math.max(4,Math.round(S.sz*.13)),len:S.sz*.32,dv:S.e.na||0})}
  if(WARP.has(M)&&SW)return sw.warpView(S,r);
  if(WARP.has(M))pass('wap',k.av,r,{L:S.base||L.s,F:k.fa,E,D,sel,lk})}
/* un paso completo: cuerpo, punta y zona a refrescar */
function flushS(S,end){const k=S.K;advance(S,end);if(S.mode)ops(S);else drawQ(S,k.st);if(!S.d)return null;const r=norm(S.d,S.mode==='pixel'?Math.ceil(S.sz*.13)+4:S.mode==='motion'?6:3,k.w,k.h);S.d=null;if(r.w<=0||r.h<=0)return null;S.r=uni(S.r,r);view(S,r);return r}

/* ---------- trazo en vivo ---------- */
function begin(q,p){
  const ef=efOn();efLayer.nw=0;const L0=ef?efLayer():okL();if(!L0)return;const efN=efLayer.nw;if(tool==='brush'&&br().fx&&!toWet())return;const L=cur(),b=br();
  if(tool==='eraser'&&L.lock){msg('La capa está sellada: quita el candado para borrar');return}
  const mode=tool==='mix'?b.md:'';if(mode==='rest'&&!lqOn(L))msg('Restaurar regresa lo que acabas de licuar');const er=tool==='eraser';
  const rg_=!mode&&!L.fx?ulClip(q):null;if(rg_===false)return;
  const N=mkS(b,b.z,er?'#000000':b.cw||(b.lt<0?dusk(col,-b.lt):b.lt?tone(col,b.lt):b.hs?tint(col,Math.floor(Math.random()*5)-2,b.hs):col),{tex:patKey(b,L),op:b.o/100,er,mode,L,a:q,sx:q.x,sy2:q.y,sp2:p,to:null,sel:!!SEL||!!rg_,E:rg_});
  if(b.bm===1&&!er&&!mode&&Math.max(...unhex(N.c))<64){N.c='#ffffff';msg('Con un color tan oscuro no hay luz: usé blanco')}
  N.gap=gapOf(N);if(mode)N.gap=mixGap(b,b.z);else N.sy=syms();N.shape=mode?'free':shape;if(ef){N.ef=1;N.efN=efN;N.b0=b}
  if(taper&&!mode&&!(er&&!eb)&&!b.nt&&!b.x&&!b.bs&&N.shape==='free'&&(b.t||b.ps>.25))[N.ts,N.tl]=tapers(b,b.z);
  if(b.nv&&!mode&&N.shape==='free'){N.t0=N.tl;N.tx=N.tl+Math.min(b.z*5+60,300)}
  N.pz=(lazy||!!b.pz)&&!mode&&(N.shape!=='free'||!persp)&&!b.ray;if(N.pz){N.pt=0;N.pv=0;if(b.pz&&!er)N.sp2=p=1}
  const fa=N.pz&&b.pz&&!ang?0:Math.max(ang,b.fa||0);if(RU&&N.shape==='free'){N.gd=ruProj(q);if(N.gd){q=N.gd.f?N.gd.f(q):q;N.a=q;N.sx=q.x;N.sy2=q.y}}
  if(!mode&&!N.gd&&N.shape==='free'){if(persp)N.per=true;else if(fa&&tool==='brush'){N.fac=fa;N.raw=[{...q,p}]}}
  N.whole=!!(N.fac||N.per||N.shape!=='free');clearS(K.st);clearS(K.hd);bodyInit(N);/* en agua el borrador solo recorta: la gota no se vuelve a acomodar */
  if(er&&L.fx){N.wet=true;if(!L.em){L.em=surf(W,H);clearS(L.em)}}cp(K.av,N.wet?L.em:L.s,full());if(mode)mixInit(N);
  /* pinceles de luz y sombra: donde la capa está vacía se mezclan con lo que se ve debajo */
  if(b.bm&&!er&&!mode&&!L.fx){N.bm=b.bm;K.bd=K.bd||surf(W,H);if(memOn())cp(K.bd,memBelow(act),full());else compose(K.bd,full(),layers.slice(0,act),paper,viewOf);N.bd=K.bd}
  if(b.no&&!er&&!mode)N.occ=occOf(L.s,W,H);S=N;addPt(S,q.x,q.y,p);kick();document.body.classList.add('drw');if(HT[b.tex]&&tool==='brush')patUsed(N.tex)}
function extend(S,q,p){
  if(S.snap)return;S.e2=q;S.str=null;
  if(S.shape!=='free'){S.stale=true;return}
  if(S.per){if(!S.dir)S.dir=vpDir(S.a,q);if(S.dir){const t=(q.x-S.a.x)*S.dir.x+(q.y-S.a.y)*S.dir.y;setPts(S,line(S.a,{x:S.a.x+S.dir.x*t,y:S.a.y+S.dir.y*t}))}return}
  const soft=(d)=>S.sp2+=(p-S.sp2)*(1-Math.exp(-d/(S.sz*.9+8)));
  if(S.fac){const l=S.raw[S.raw.length-1],d=hyp(q.x-l.x,q.y-l.y);if(d>1.5){soft(d);S.raw.push({...q,p:S.sp2});S.stale=true}return}
  if(S.gd){if(!S.gd.f&&!S.gd.pick(q))return;q=S.gd.f(q)}
  const k=S.mode||S.b.x?1:1/(1+stab*.7),ox=S.sx,oy=S.sy2;S.sx+=(q.x-S.sx)*k;S.sy2+=(q.y-S.sy2)*k;if(S.gd){const z=S.gd.f({x:S.sx,y:S.sy2});S.sx=z.x;S.sy2=z.y}soft(hyp(S.sx-ox,S.sy2-oy));S.to={x:q.x,y:q.y,p:S.sp2};
  const l=S.pts[S.pts.length-1];if(hyp(S.sx-l.x,S.sy2-l.y)<.9)return;addPt(S,S.sx,S.sy2,S.sp2)}
/* la piedra: dentro de la zona quieta no se mueve; más allá la cuerda se tensa y la va jalando, despacio si apenas te pasas y más rápido si te alejas.
   Todo va por lo que recorre el dedo, no por tiempo: dedo quieto = trazo quieto, y al soltar se queda donde está */
function pzRun(S){const l=S.in.splice(0),n=l.length;if(!n)return;const now=performance.now(),h=cl(now-(S.pt||now-16),1,400)/n,R=pzR/V.s;S.pt=now;const an=S.pa=S.pa||{x:S.a.x,y:S.a.y},f=S.pf=S.pf||{x:S.a.x,y:S.a.y};
  for(const[a,pr_]of l){S.pq=S.str=a;S.pp=pr_;
    /* un dedo quieto siempre tiembla un poco: menos de 1.5 px no cuenta como movimiento */const ax=a.x-an.x,ay=a.y-an.y,al=hyp(ax,ay),mv=al*V.s-1.5;if(mv<=0){S.pv*=Math.exp(-h/70);continue}an.x+=ax/al*mv/V.s;an.y+=ay/al*mv/V.s;
    /* el peso también quita el temblor de la mano antes de jalar */const g=pzW?1-Math.exp(-mv/(pzW*2)):1;f.x+=(an.x-f.x)*g;f.y+=(an.y-f.y)*g;let q=f;if(S.gd){if(!S.gd.f&&!S.gd.pick(q))continue;q=S.gd.f(q)}
    const dx=q.x-S.sx,dy=q.y-S.sy2,d=hyp(dx,dy),ex=d-R;S.pl=ex>0;const m=ex<=0?0:pzW?ex*(1-Math.exp(-mv/(pzW*3.5))):ex;
    if(S.b.pz)S.pv+=(m*V.s/h-S.pv)*(1-Math.exp(-h/70));if(m<=0)continue;
    let z={x:S.sx+dx/d*m,y:S.sy2+dy/d*m};if(S.gd)z=S.gd.f(z);S.sx=z.x;S.sy2=z.y;const p=S.b.pz&&!S.er?S.pp*(velo?.1+.9*Math.exp(-Math.max(0,S.pv-.04)*velo*.5):1):S.pp;S.sp2+=(p-S.sp2)*(1-Math.exp(-m/(S.sz*.6+5)));
    if(S.shape!=='free'){/* en las formas la piedra es la esquina que estás jalando */S.e2={x:z.x,y:z.y,p:1};S.stale=true;continue}
    if(S.fac){/* los de ángulos: la piedra marca el camino y las esquinas se arman igual que siempre */const o=S.raw[S.raw.length-1];if(hyp(z.x-o.x,z.y-o.y)>1.5){S.raw.push({x:z.x,y:z.y,p:S.sp2});S.stale=true}continue}
    S.to={x:z.x,y:z.y,p:S.sp2};const o=S.pts[S.pts.length-1];if(hyp(z.x-o.x,z.y-o.y)>=.9)addPt(S,z.x,z.y,S.sp2)}}
function pump(s,end){
  if(s.grad){if(s.stale){s.stale=false;gradDraw(s)}return}
  if(s.pz&&!s.snap)pzRun(s);for(const[q,p]of s.in)extend(s,q,p);s.in.length=0;
  if(s.stale){s.stale=false;if(!s.snap)setPts(s,s.shape!=='free'?shapePts(s.a,s.e2):facet(s))}
  if(s.b.hold&&!end){const l=s.to||s.pts[s.pts.length-1];s.ops.push([l.x,l.y,l.x,l.y,s.sz,1,0]);grow(s,l.x,l.y,s.sz/2+2)}
  const r=flushS(s,end);if(r){s.wet?emV(s.L,r):inv(s.L,r);req(r)}}
/* al soltar no se recalcula nada: se guarda lo que ya está en pantalla */
const drwE=()=>{clearTimeout(drwE.t);drwE.t=setTimeout(()=>{if(!S)document.body.classList.remove('drw')},260)};
function finish(){const s=S;if(!s)return;drwE();
  if(s.grad){pump(s);if(!s.moved){cancel();return msg('Arrastra para marcar el degradado')}S=null;clearS(K.st);commit(s.L,full(),K.av);used();return}
  if(!lost)pump(s,true);const r=s.r;S=null;tipTrim();if(r&&r.w>0&&r.h>0){if(!s.er&&(!s.mode||s.mode==='wet'))used();if(s.ef)efSave(s,r);else if(s.wet)commit(s.L,r,null,null,K.av);else commit(s.L,r,K.av,null,s.L.fx&&s.L.em&&!s.mode?emLess(s.L,r,s):null);if(WARP.has(s.mode)&&LQ)LQ.tag=hist[hi-1]}}
function cancel(){if(!S)return;drwE();const s=S;S=null;s.wet?emV(s.L,s.r):inv(s.L,s.r||(s.grad?full():null));req(full());if(s.efN&&hi){hist[--hi].swap();hist.splice(hi);sweep();refreshL();ubtn()}}
