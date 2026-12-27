/* ---------- motor compatible ----------
 Mismas operaciones que el motor de GPU, hechas con lienzos 2D y sin leer píxeles mientras se dibuja.
 Entra solo cuando WebGL2 no existe o no pasa la autoprueba. */
let SW=false;const ENG={why:''};
const tmp2=new Map();
/* lienzos auxiliares reutilizables */
let auxB=0;const auxZ=c=>c.width*c.height*(c.f16?8:4),aux=(w,h,i)=>{const k=w+'x'+h+':'+i;let c=tmp2.get(k);if(c)tmp2.delete(k);else{const n=w*h*(i>=30?8:4),M=Math.max(3e7,W*H*22);while(tmp2.size&&(auxB+n>M||tmp2.size>27)){const o=tmp2.keys().next().value,z=tmp2.get(o);auxB-=auxZ(z);z.width=0;tmp2.delete(o)}c=mk(w,h,i>=30);c.f16=i>=30;auxB+=n}tmp2.set(k,c);return c};
/* uno chico que solo crece, para cuadrículas de tamaño variable */
let cell=null;const cells=(w,h)=>{if(!cell||cell.width<w||cell.height<h)cell=mk(Math.max(w,cell?cell.width:64),Math.max(h,cell?cell.height:64));cell.g.imageSmoothingEnabled=true;return cell};
const css=c=>{const a=c[3]||0;return a<=0?'rgba(0,0,0,0)':`rgba(${Math.round(c[0]/a*255)},${Math.round(c[1]/a*255)},${Math.round(c[2]/a*255)},${a})`};
const blt=(g,s,r,dx=0,dy=0)=>{if(r.w>0&&r.h>0)g.drawImage(s,r.x,r.y,r.w,r.h,r.x+dx,r.y+dy,r.w,r.h)};
const clip2=(g,r,f)=>{g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();f(g);g.restore()};
/* dibuja la zona (sx,sy,w,h) de c en X,Y y prolonga sus orillas M píxeles: más allá del lienzo se toma el color del borde, no vacío */
function ext(g,c,sx,sy,w,h,X,Y,M){const f=(a,b,u,v,x,y,p,q)=>g.drawImage(c,a,b,u,v,x,y,p,q),x2=X+w,y2=Y+h,a2=sx+w-1,b2=sy+h-1;
  f(sx,sy,1,1,X-M,Y-M,M,M);f(a2,sy,1,1,x2,Y-M,M,M);f(sx,b2,1,1,X-M,y2,M,M);f(a2,b2,1,1,x2,y2,M,M);f(sx,sy,1,h,X-M,Y,M,h);f(a2,sy,1,h,x2,Y,M,h);f(sx,sy,w,1,X,Y-M,w,M);f(sx,b2,w,1,X,y2,w,M);f(sx,sy,w,h,X,Y,w,h)}
/* ventana N×N de c colocada en X,Y con sus orillas prolongadas: se arma en píxeles enteros y se mueve de una pieza, sin costuras */
function win(q,c,w,h,X,Y,N,i){if(X<=0&&Y<=0&&X+w>=N&&Y+h>=N)return q.drawImage(c,0,0,w,h,X,Y,w,h);const x=Math.floor(X),y=Math.floor(Y),p=aux(N+3,N+3,i);p.g.clearRect(0,0,N+3,N+3);ext(p.g,c,0,0,w,h,x+1,y+1,N+90);q.drawImage(p,X-x-1,Y-y-1)}
const BM2=['source-over','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','hue','saturation','color','luminosity'];
const sw={
surf(w,h,f){const c=mk(w,h,f===3);if(w*h>2e5)c.addEventListener('contextrestored',swLost);return{tex:1,cv:c,g:c.g,w,h,f16:f===3,b:w*h*(f===2?1:f===3?8:4)}},
kill(s){if(s&&s.tex){s.tex=null;s.cv.width=0}},
clear(s,r){if(r)s.g.clearRect(r.x,r.y,r.w,r.h);else s.g.clearRect(0,0,s.w,s.h)},
cp(d,s,r,dx,dy){if(r.w<=0||r.h<=0)return;d.g.clearRect(dx,dy,r.w,r.h);d.g.drawImage(s.cv,r.x,r.y,r.w,r.h,dx,dy,r.w,r.h)},
read(s,r){const c=mk(r.w,r.h),g=c.getContext('2d');g.drawImage(s.cv,-r.x,-r.y);const d=g.getImageData(0,0,r.w,r.h).data;c.width=0;for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a<255){d[i]=d[i]*a/255;d[i+1]=d[i+1]*a/255;d[i+2]=d[i+2]*a/255}}return new Uint8Array(d.buffer)},
upR(s,a){const im=new ImageData(s.w,s.h),d=im.data;for(let i=0,j=3;i<a.length;i++,j+=4)d[j]=a[i];s.g.putImageData(im,0,0);if(K&&s===K.sel)this.selView(s)},
/* vista de la selección: oscurece lo de fuera y marca el borde */
selView(s){this.sg='';const v=s.v||(s.v=mk(s.w,s.h)),o=aux(s.w,s.h,3),g=v.g,e=Math.max(1,Math.round(1.4/V.s));g.globalCompositeOperation='copy';g.fillStyle='rgba(23,41,97,.34)';g.fillRect(0,0,s.w,s.h);g.globalCompositeOperation='source-over';
  o.g.globalCompositeOperation='source-over';o.g.clearRect(0,0,s.w,s.h);for(const[a,b]of[[e,0],[-e,0],[0,e],[0,-e]])o.g.drawImage(s.cv,a,b);o.g.globalCompositeOperation='source-in';o.g.fillStyle='#2f7bff';o.g.fillRect(0,0,s.w,s.h);o.g.globalCompositeOperation='source-over';g.drawImage(o,0,0);g.globalCompositeOperation='destination-out';g.drawImage(s.cv,0,0);g.globalCompositeOperation='source-over'},
/* cápsula: los dos círculos y sus tangentes en un solo contorno cerrado, que se rellena mucho más rápido */
link(q,a,b,r0,c,d,r1){const x=c-a,y=d-b,l=hyp(x,y);if(l<.01||l<=Math.abs(r0-r1)){if(r0>r1){q.moveTo(a+r0,b);q.arc(a,b,r0,0,TAU)}else{q.moveTo(c+r1,d);q.arc(c,d,r1,0,TAU)}return}
  const t=Math.atan2(y,x),f=Math.acos((r0-r1)/l);q.moveTo(c+Math.cos(t-f)*r1,d+Math.sin(t-f)*r1);q.arc(c,d,r1,t-f,t+f);q.arc(a,b,r0,t+f,t-f+TAU);q.closePath()},
inst(kind,d,a,b,v){
  const g=d.g;g.save();g.globalCompositeOperation=b==='under'?'destination-over':b==='add'?'lighter':b==='max'&&v&&v.li?'lighten':'source-over';
  if(kind==='cap'){let c='';const n=a.length;g.beginPath();for(let i=0;i<n;i+=10){const q=css([a[i+6],a[i+7],a[i+8],a[i+9]]);if(q!==c){if(c){g.fillStyle=c;g.fill();g.beginPath()}c=q}this.link(g,a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5])}g.fillStyle=c;g.fill()}
  else if(kind==='pol'){for(let i=0;i<a.length;i+=12){g.fillStyle=css([a[i+8],a[i+9],a[i+10],a[i+11]]);g.beginPath();g.moveTo(a[i],a[i+1]);g.lineTo(a[i+2],a[i+3]);g.lineTo(a[i+4],a[i+5]);g.lineTo(a[i+6],a[i+7]);g.closePath();g.fill()}}
  else for(let i=0;i<a.length;i+=8){const D=a[i+2],h=D/2,k=Math.cos(a[i+3]),s=Math.sin(a[i+3]);g.setTransform(k,s,-s,k,a[i],a[i+1]);g.globalAlpha=Math.min(1,a[i+7]);g.drawImage(v.X.at(kind==='dir'?'#000000':hexOf([a[i+4],a[i+5],a[i+6]].map(x=>Math.round(x*255))),D),-h,-h,D,D)}
  g.restore()},
blurTo(k,src,r,sg){const q=half(k,r,2),t=k.q2,g=t.g;g.save();g.beginPath();g.rect(q.x,q.y,q.w,q.h);g.clip();g.clearRect(q.x,q.y,q.w,q.h);
  if(g.filter!==undefined){const P=Math.ceil(sg*1.5)+4,z=half(k,r,P),cw=t.w+2*P,ch=t.h+2*P,c=aux(cw,ch,4),h=c.g,X=z.x+P,Y=z.y+P;h.globalCompositeOperation='source-over';h.clearRect(z.x,z.y,z.w+2*P,z.h+2*P);h.imageSmoothingQuality='high';h.drawImage(src.cv,z.x*2,z.y*2,z.w*2,z.h*2,X,Y,z.w,z.h);
    /* en la orilla del lienzo el desenfoque continúa el color del borde */
    const R=Math.floor(k.w/2)-1+P,B=Math.floor(k.h/2)-1+P;if(!z.x)h.drawImage(c,P,Y,1,z.h,0,Y,P,z.h);if(z.x+z.w>=t.w){h.clearRect(R+1,Y,cw-R,z.h);h.drawImage(c,R,Y,1,z.h,R+1,Y,cw-R,z.h)}
    const x0=z.x,wd=z.w+2*P;if(!z.y)h.drawImage(c,x0,P,wd,1,x0,0,wd,P);if(z.y+z.h>=t.h){h.clearRect(x0,B+1,wd,ch-B);h.drawImage(c,x0,B,wd,1,x0,B+1,wd,ch-B)}
    g.filter=`blur(${Math.max(.3,sg/2)}px)`;g.drawImage(c,-P,-P);g.filter='none'}
  else{const f=Math.max(1.5,sg*1.1),w=Math.max(1,Math.ceil(k.w/f)),hh=Math.max(1,Math.ceil(k.h/f)),c=aux(w,hh,5);c.g.clearRect(0,0,w,hh);c.g.imageSmoothingQuality='high';c.g.drawImage(src.cv,0,0,w,hh);g.imageSmoothingQuality='high';g.drawImage(c,0,0,t.w,t.h)}g.restore()},
/* volumen del agua: mismo relieve en cuatro escalas que la GPU. La pendiente hacia la luz se dibuja como rojo−verde en un mapa a 1/4 de resolución
 y un filtro de color la convierte en penumbra, claridad y brillos */
liquid(k,dst,src,r,dn,vo){
  const w=k.w,h=k.h,V=vo/6,o=dst.g,A=src.cv,t=aux(w,h,1),g=t.g,op=(g,m)=>g.globalCompositeOperation=m,w8=Math.ceil(w/8),h8=Math.ceil(h/8),w4=Math.ceil(w/4),h4=Math.ceil(h/4);
  if(!k.q3){k.q3=surf(k.q2.w,k.q2.h,3);k.e1=surf(w8,h8,3);k.e2=surf(w8,h8,3)}
  const z=pad(r,230,k),y=half(k,z,0);this.blurTo(k,src,z,RS[0]);clearS(k.q3);cp(k.q3,k.q2,y);
  {const P=26,d=aux(w8,h8,38),c=aux(w8+2*P,h8+2*P,39);d.g.clearRect(0,0,w8,h8);d.g.drawImage(k.q3.cv,0,0,w/8,h/8);c.g.clearRect(0,0,w8+2*P,h8+2*P);ext(c.g,d,0,0,w8,h8,P,P,P);
   for(const[e,q]of[[k.e1,RS[1]/8],[k.e2,8.2]]){e.g.clearRect(0,0,w8,h8);if(e.g.filter!==undefined){e.g.filter=`blur(${q}px)`;e.g.drawImage(c,-P,-P);e.g.filter='none'}else{const m=aux(Math.ceil(w8/q),Math.ceil(h8/q),12);m.g.clearRect(0,0,m.width,m.height);m.g.drawImage(d,0,0,m.width,m.height);e.g.imageSmoothingQuality='high';e.g.drawImage(m,0,0,w8,h8)}}}
  this.blurTo(k,src,pad(r,40,k),5);
  /* todo se compone a media resolución; a tamaño completo solo se recorta con la silueta nítida */
  const w2=k.q2.w,h2=k.q2.h,r2=half(k,r,8),B=k.q2.cv,G=k.q3.cv,H=(6+V*4)/2,hf=i=>{const c=aux(w2,h2,i);c.g.globalAlpha=1;op(c.g,'source-over');c.g.clearRect(r2.x,r2.y,r2.w,r2.h);return c},on=(c,f)=>clip2(c.g,r2,f),ink=(g,c)=>{g.globalAlpha=1;op(g,'source-in');g.fillStyle=c;g.fillRect(r2.x,r2.y,r2.w,r2.h);op(g,'source-over')};
  /* suma de siluetas corridas ±: [lienzo, px por celda, cuánto se corre, peso] */
  const KG=1.7+V*6.7,sc=[[B,2,3,1.7],[G,2,7.8,1.7*V],[k.e1.cv,8,20,2.2*V],[k.e2.cv,8,40,2.8*V]],r4=norm([r.x/4-7,r.y/4-7,(r.x+r.w)/4+7,(r.y+r.h)/4+7],0,w4,h4),edge=r.x<60||r.y<60||r.x+r.w>w-60||r.y+r.h>h-60;
  const sum=(i,col,X,Y)=>{const c=aux(w4,h4,i);clip2(c.g,r4,g=>{op(g,'source-over');g.clearRect(r4.x,r4.y,r4.w,r4.h);op(g,'lighter');for(const[s,u,d,m]of sc){if(m<=0)continue;g.globalAlpha=m/KG;g.setTransform(u/4,0,0,u/4,0,0);const x=X*d/u,y=Y*d/u;if(edge)ext(g,s,0,0,s.width,s.height,x,y,Math.ceil(d/u)+2);else g.drawImage(s,x,y)}g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(col){op(g,'source-in');g.fillStyle=col;g.fillRect(r4.x,r4.y,r4.w,r4.h)}});return c};
  const map=(i,X,Y)=>{const p=sum(33,'#f00',-X,-Y),n=sum(34,'#0f0',X,Y),m=aux(w4,h4,i);clip2(m.g,r4,g=>{op(g,'source-over');g.fillStyle='#000';g.fillRect(r4.x,r4.y,r4.w,r4.h);op(g,'lighter');blt(g,p,r4);blt(g,n,r4)});return m};
  /* a tamaño completo: dentro o fuera de la silueta */
  const put=(c,m)=>{clip2(g,r,g=>{op(g,'source-over');g.clearRect(r.x,r.y,r.w,r.h);g.imageSmoothingQuality='low';g.drawImage(c,0,0,w2*2,h2*2);op(g,m);blt(g,A,r)});clip2(o,r,o=>blt(o,t,r))};
  o.clearRect(r.x,r.y,r.w,r.h);
  clip2(o,r,o=>{o.globalAlpha=Math.min(1,.03+dn*.065+(dn>5?(dn-5)*.06:0));blt(o,A,r)});
  const I=hf(42),add=(f,a=1)=>{const q=hf(41);on(q,f);on(I,g=>{g.globalAlpha=a;blt(g,q,r2)})};
  /* luz y penumbra con el tono propio de cada parte */
  const tone=(c,f)=>add(g=>{g.drawImage(c,0,0,w4*2,h4*2);op(g,'source-in');g.drawImage(A,0,0,w/2,h/2);op(g,'source-atop');g.fillStyle=f;g.fillRect(r2.x,r2.y,r2.w,r2.h)}),rim=()=>add(g=>{g.fillStyle='#0a1020';g.fillRect(r2.x,r2.y,r2.w,r2.h);op(g,'destination-out');blt(g,B,r2)},.42);
  if(this.svg()){
    const M=map(36,.6,.8),N=map(37,.8,-.6),flt=(i,u,f,q)=>{const R=q>1?r2:r4,x=aux(q>1?w2:w4,q>1?h2:h4,i);clip2(x.g,R,g=>{op(g,'source-over');g.clearRect(R.x,R.y,R.w,R.h);g.filter=this.fid(f,KG);g.drawImage(u,0,0,w4*q,h4*q);g.filter='none'});return x};
    tone(flt(18,M,'dk',1),'rgba(0,0,0,.8)');tone(flt(18,M,'lt',1),'rgba(255,255,255,.84)');rim();
    const spot=(f,c,a)=>{const x=flt(19,M,f,2),y=flt(20,N,c,2);on(x,g=>{op(g,'destination-in');blt(g,y,r2)});add(g=>{if(f==='sp')g.filter=this.fid('th',KG);blt(g,x,r2);g.filter='none';ink(g,'#fff')},a)};
    spot('sf','c1',.38);spot('sp','c0',.97);spot('rb','c2',.6)}
  else{/* sin filtros SVG: producto de siluetas opuestas y brillo en banda */
    const P=(X,Y)=>{const a=sum(33,'',-X,-Y),b=sum(34,'',X,Y);clip2(a.g,r4,g=>{op(g,'destination-out');blt(g,b,r4)});return a};tone(P(.6,.8),'rgba(0,0,0,.8)');tone(P(-.6,-.8),'rgba(255,255,255,.84)');rim();
    const e=3+V,z=e+3.5+V*1.5;add(g=>{g.drawImage(A,e,e*1.3,w/2,h/2);op(g,'destination-out');g.drawImage(A,z,z*1.3,w/2,h/2);ink(g,'#fff')},.9)}
  put(I,'destination-in')},
/* filtros: alfa = tabla(pendiente), con la pendiente entre −4 y 4 */
fid(n,KG){const F=this.ff||(this.ff=new Map()),q=Math.round(KG*4)/4,id='w'+n+String(q).replace('.','_');if(!F.has(id)){
    const bp=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),st=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},T={dk:(t,R)=>t>0?Math.min(.62,R**1.55*.66):0,lt:(t,R)=>t<0?Math.min(.85,R**1.8*1.05):0,sf:(t,R)=>t>0?bp(R,.58,.26):0,sp:(t,R)=>t>0?bp(R,.6,.2):0,rb:(t,R)=>t<0?st(.35,.85,bp(R,.8,.1)):0,c0:t=>Math.exp(-((t/.5)**2)),th:t=>st(.3,.52,t/8+.5),c1:t=>1-st(.2,1.3,Math.abs(t)),c2:t=>1-st(.4,1.2,Math.abs(t))}[n],v=[];
    for(let i=0;i<=128;i++){const t=(i-64)/16;v.push(+T(t,Math.abs(t)/Math.sqrt(1+t*t)).toFixed(3))}
    const N='http://www.w3.org/2000/svg',mk1=(t,a,p)=>{const e=document.createElementNS(N,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};if(!this.sd){this.sd=mk1('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute'},document.body)}
    const f=mk1('filter',{id,x:0,y:0,width:1,height:1,'color-interpolation-filters':'sRGB'},this.sd);if(n==='th')mk1('feGaussianBlur',{stdDeviation:1.2},f);else mk1('feColorMatrix',{type:'matrix',values:`0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${KG/8} ${-KG/8} 0 0 .5`},f);mk1('feFuncA',{type:'table',tableValues:v.join(' ')},mk1('feComponentTransfer',{},f));F.set(id,`url(#${id})`)}return F.get(id)},
/* ¿este navegador aplica filtros SVG en un lienzo? */
svg(){if(this.sv===undefined){this.sv=false;try{const a=mk(8,8),b=mk(8,8);if(b.g.filter!==undefined){a.g.fillStyle='#000';a.g.fillRect(0,0,8,8);a.g.fillStyle='#600';a.g.fillRect(0,0,4,8);b.g.filter=this.fid('dk',8);b.g.drawImage(a,0,0);b.g.filter='none';const d=b.g.getImageData(0,0,8,8).data;this.sv=d[4*(8*4+1)+3]>60&&d[4*(8*4+6)+3]<12}}catch(_){}}return this.sv},
/* más precisión para mezclar: con 8 bits cada pasada redondea y la pintura acaba perdiendo opacidad */
deep(k){if(k.av.f16)return;const n=this.surf(k.w,k.h,3);this.cp(n,k.av,{x:0,y:0,w:k.w,h:k.h},0,0);this.kill(k.av);k.av=n},
/* rayado sin GPU: solo la zona del cuadro, píxel por píxel */
hatch(q,r,v,w,h){let c=this.hc;if(!c||c.width<r.w||c.height<r.h){c=this.hc=document.createElement('canvas');c.width=Math.max(r.w,c.width<9999?256:0);c.height=Math.max(r.h,256);c.g=c.getContext('2d',{willReadFrequently:true})}const g=c.g;g.globalCompositeOperation='copy';g.drawImage(q.canvas,-r.x,-r.y);const im=g.getImageData(0,0,r.w,r.h),D=im.data,P=v.P.a,t=v.th,N=v.P.w,ix=new Int32Array(r.w);for(let x=0;x<r.w;x++)ix[x]=(x+r.x)%N;
  const C=new Float64Array(256);for(let a=2;a<256;a++)C[a]=((a/255*t-1)*4.5+.5)*255;if(v.pap>2.5){const T=papLut(v.pap,t);for(let y=0,i=3,W=r.w;y<r.h;y++){const o=(y+r.y)%N*N;for(let x=0;x<W;x++,i+=4){const a=D[i];if(a)D[i]=T[P[o+ix[x]]<<8|a]}}}else for(let y=0,i=3,W=r.w;y<r.h;y++){const o=(y+r.y)%N*N;for(let x=0;x<W;x++,i+=4){const a=D[i];if(a<2){if(a)D[i]=0}else D[i]=P[o+ix[x]]*4.5+C[a]}}g.putImageData(im,0,0);q.globalCompositeOperation='source-over';q.clearRect(r.x,r.y,r.w,r.h);q.drawImage(c,0,0,r.w,r.h,r.x,r.y,r.w,r.h)},
/* un toque de arrastrar o mezclar: se toma la muestra ya corrida, se recorta con la punta y se cambia por lo que había.
   Máscara y muestra van en la misma caja de píxeles enteros, así no quedan huecos ni dientes */
mks:new Map(),
mask(X,n,ro,N){const r=Math.round(ro*60)/60,k=n.toFixed(1)+'/'+r;let e=this.mks.get(k);if(e&&e.X===X)return e.c;if(this.mks.size>11)this.mks.delete(this.mks.keys().next().value);const c=mk(N,N),z=N/2;c.g.translate(z,z);c.g.rotate(r);c.g.imageSmoothingQuality='high';c.g.drawImage(X.at('#000000',n),-n/2,-n/2,n,n);this.mks.set(k,{X,c});return c},
smg(k,X,n,ro,x,y,mx,my,a,car,lk,sel,fd,base){const d=k.av,g=d.g,N=Math.max(4,Math.ceil(n)+2),x0=Math.round(x-N/2),y0=Math.round(y-N/2);if(x0>=d.w||y0>=d.h||x0+N<=0||y0+N<=0)return;let m=this.mask(X,n,ro,N);
  if(sel){const f=aux(N,N,32);f.g.globalCompositeOperation='copy';f.g.drawImage(m,0,0);f.g.globalCompositeOperation='destination-in';f.g.drawImage(k.sel.cv,-x0,-y0);f.g.globalCompositeOperation='source-over';m=f}
  const t=aux(N,N,30),q=t.g;q.save();q.globalCompositeOperation='source-over';q.clearRect(0,0,N,N);
  if(car)q.drawImage(k.ca.cv,(N-n)/2,(N-n)/2,n,n);else{const u=hyp(mx,my)>1.5?[.7,1.3]:[1];q.globalCompositeOperation='lighter';for(const f of u){/* 127+128 = 255: con dos mitades iguales se gana luz en cada toque */q.globalAlpha=u[1]?(f<1?127:128)/255:1;win(q,d.cv,d.w,d.h,mx*f-x0,my*f-y0,N,35)}if(fd){q.globalAlpha=fd;q.globalCompositeOperation='destination-out';q.fillRect(0,0,N,N);q.globalCompositeOperation='lighter';win(q,base.cv,d.w,d.h,-x0,-y0,N,35)}q.globalAlpha=1}
  q.globalCompositeOperation='destination-in';q.drawImage(m,0,0);q.restore();
  g.save();g.globalAlpha=a;if(lk)g.globalCompositeOperation='source-atop';else{g.globalCompositeOperation='destination-out';g.drawImage(m,x0,y0);g.globalCompositeOperation='lighter'}g.drawImage(t,x0,y0);g.restore()},
/* capa·(1−m) + muestra·m */
cross(g,m,s,a,lk){g.save();g.globalAlpha=a;if(lk){g.globalCompositeOperation='source-atop';s(g)}else{g.globalCompositeOperation='destination-out';m(g);g.globalCompositeOperation='lighter';s(g)}g.restore()},
pass(kind,d,r,v,b){
  const g=d.g,w=d.w,h=d.h;if(b===null&&kind!=='bld')g.clearRect(r.x,r.y,r.w,r.h);
  switch(kind){
  case'col':if(v.c&&v.c[3]){g.fillStyle=css(v.c);g.fillRect(r.x,r.y,r.w,r.h)}return;
  case'lay':case'bld':{let s=v.A.cv;if(v.cl){const t=aux(w,h,1);clip2(t.g,r,q=>{q.globalCompositeOperation='source-over';q.clearRect(r.x,r.y,r.w,r.h);blt(q,s,r);q.globalCompositeOperation='destination-in';blt(q,v.B.cv,r)});s=t}g.save();g.globalAlpha=v.op;g.globalCompositeOperation=kind==='bld'?BM2[v.m]:b==='add'?'lighter':'source-over';blt(g,s,r);g.restore();return}
  case'mix':{const t=aux(w,h,1);clip2(t.g,r,q=>{q.globalCompositeOperation='source-over';q.clearRect(r.x,r.y,r.w,r.h);if(v.hm>3.5&&v.G)blt(q,v.G.cv,r);blt(q,v.S.cv,r);if(v.hm){if(v.hm===3)q.globalCompositeOperation='lighter';blt(q,v.H.cv,r)}if(v.pap>1.5)this.hatch(q,r,v,w,h);q.globalCompositeOperation='destination-in';if(v.sel)blt(q,v.E.cv,r);if(v.pap&&v.pap<1.5){q.fillStyle=v.P.pt||(v.P.pt=q.createPattern(v.P.cv,'repeat'));q.fillRect(r.x,r.y,r.w,r.h)}});
    if(v.bm){const M=[0,'lighter','multiply','overlay','screen','color-dodge'][v.bm],u=aux(w,h,3);
      /* donde la capa está vacía: color ya mezclado con lo de abajo, puesto por detrás */
      /* trazo de varios colores: se vuelve macizo dibujándolo sobre sí mismo, para saber qué color toca en cada punto */
      let mc=null;if(v.mc&&!v.lk){const n=Math.ceil(r.w/192)*192,m=Math.ceil(r.h/192)*192,f=(c,a)=>{const q=c.g;q.globalCompositeOperation='copy';q.drawImage(a,-r.x,-r.y);q.globalCompositeOperation='source-over';return q},A=[aux(n,m,21),aux(n,m,22)];let q=f(A[0],t);/* 16 capas del trazo sobre sí mismo */for(let i=0;i<4;i++){const z=A[1-i%2].g;z.globalCompositeOperation='copy';z.drawImage(A[i%2],0,0);z.globalCompositeOperation='source-over';z.drawImage(A[i%2],0,0);q=z}mc=q.canvas;q.globalCompositeOperation='destination-over';q.fillStyle=css([...v.cs,1]);q.fillRect(0,0,n,m)}
      if(!v.lk)clip2(u.g,r,q=>{q.globalCompositeOperation='source-over';q.clearRect(r.x,r.y,r.w,r.h);blt(q,v.N.cv,r);q.globalCompositeOperation=M;if(mc)q.drawImage(mc,0,0,r.w,r.h,r.x,r.y,r.w,r.h);else{q.fillStyle=css([...v.cs,1]);q.fillRect(r.x,r.y,r.w,r.h)}q.globalCompositeOperation='destination-in';blt(q,t,r)});
      clip2(t.g,r,q=>{q.globalCompositeOperation='destination-in';blt(q,v.L.cv,r)});
      clip2(g,r,g=>{blt(g,v.L.cv,r);g.globalAlpha=v.op;if(!v.lk){g.globalCompositeOperation='destination-over';blt(g,u,r)}g.globalCompositeOperation=M;blt(g,t,r)});return}
    clip2(g,r,g=>{blt(g,v.L.cv,r);g.globalAlpha=v.op;g.globalCompositeOperation=v.er?'destination-out':v.lk?'source-atop':'source-over';blt(g,t,r)});return}
  case'cua':blt(g,v.A.cv,r);clip2(g,r,g=>{g.globalCompositeOperation='destination-out';blt(g,v.E.cv,r)});return;
  case'cut':g.save();blt(g,v.A.cv,r);clip2(g,r,g=>{g.globalCompositeOperation=v.iv?'destination-out':'destination-in';blt(g,v.E.cv,r)});g.restore();return;
  case'flp':g.save();g.translate(v.h?w:0,v.h?0:h);g.scale(v.h?-1:1,v.h?1:-1);g.drawImage(v.A.cv,0,0);g.restore();return;
  case'dwn':clip2(g,r,g=>{if(v.bg){g.fillStyle=css(v.bg);g.fillRect(r.x,r.y,r.w,r.h)}g.imageSmoothingQuality='high';g.drawImage(v.A.cv,...v.R2)});return;
  case'msk':clip2(g,r,g=>{blt(g,v.M.cv,r);g.globalCompositeOperation='source-in';g.fillStyle=css([...v.c,1]);g.fillRect(r.x,r.y,r.w,r.h)});return;
  case'grd':{const[a,c]=[v.a,v.b],l=Math.max(1,hyp(c[0]-a[0],c[1]-a[1])),q=v.rad?g.createRadialGradient(a[0],a[1],0,a[0],a[1],l):g.createLinearGradient(...a,...c);q.addColorStop(0,css(v.c0));q.addColorStop(1,v.c1[3]?css(v.c1):css(v.c0).replace('rgb(','rgba(').replace(/,1\)$/,',0)'));g.fillStyle=q;g.fillRect(r.x,r.y,r.w,r.h);return}
  case'xf':clip2(g,r,g=>{if(!v.m)return this.persp(g,r,v);g.transform(...v.m);g.imageSmoothingQuality=v.fast?'medium':'high';if(!v.rep)return void g.drawImage(v.A.cv,0,0);
    const[a,b,c,e]=v.bx;if(!v.A.tl){v.A.tl=mk(c-a,e-b);v.A.tl.g.drawImage(v.A.cv,-a,-b)}g.fillStyle=g.createPattern(v.A.tl,'repeat');const X=[],Y=[];for(const[x,y]of[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]]){X.push(v.h0[0]*x+v.h0[1]*y+v.h0[2]-a);Y.push(v.h1[0]*x+v.h1[1]*y+v.h1[2]-b)}g.translate(a,b);const x=Math.min(...X)-1,y=Math.min(...Y)-1;g.fillRect(x,y,Math.max(...X)-x+1,Math.max(...Y)-y+1)});return;
  case'liq':return;
  case'fx':return this.fx(d,r,v);
  case'car':{g.clearRect(0,0,w,h);g.drawImage(v.Y.cv,0,0);const n=v.n,t=aux(w,h,31),q=t.g,X=v.c[0]-n/2,Y=v.c[1]-n/2,A=v.A;q.save();q.clearRect(0,0,w,h);q.scale(w/n,h/n);win(q,A.cv,A.w,A.h,-X,-Y,Math.ceil(n),35);q.restore();if(v.rf){q.save();q.globalCompositeOperation='destination-over';q.fillStyle=css(v.pc);q.fillRect(0,0,w,h);q.restore()}this.cross(g,g=>g.fillRect(0,0,w,h),g=>g.drawImage(t,0,0),v.k);if(v.rf){g.save();g.globalAlpha=v.rf;g.fillStyle=css(v.pc);g.fillRect(0,0,w,h);g.restore()}return}
  case'flt':return this.filt(d,r,v)}
},
fx(d,r,v){
  const g=d.g,w=d.w,h=d.h,t=aux(w,h,1),m=aux(w,h,2),k=v.k,L=v.L.cv,full2=(c,f)=>clip2(c.g,r,q=>{q.globalCompositeOperation='source-over';q.clearRect(r.x,r.y,r.w,r.h);f(q)});
  full2(m,q=>{if(k===4){const P=v.P,x=Math.floor(r.x/P),y=Math.floor(r.y/P),a=Math.ceil(r.w/P)+1,b=Math.ceil(r.h/P)+1,s=cells(a,b);s.g.clearRect(0,0,a,b);s.g.imageSmoothingEnabled=true;s.g.drawImage(v.S.cv,x*P,y*P,a*P,b*P,0,0,a,b);for(let i=0;i<4;i++)s.g.drawImage(s,0,0,a,b,0,0,a,b);q.imageSmoothingEnabled=false;q.drawImage(s,0,0,a,b,x*P,y*P,a*P,b*P)}else blt(q,v.S.cv,r);if(v.sel){q.globalCompositeOperation='destination-in';blt(q,v.E.cv,r)}});
  blt(g,L,r);const cr=()=>{clip2(t.g,r,q=>{q.globalCompositeOperation='destination-in';blt(q,m,r)});clip2(g,r,g=>this.cross(g,g=>blt(g,m,r),g=>blt(g,t,r),k===4?1:v.op,v.lk))};
  if(k===1){full2(t,q=>q.drawImage(v.B.cv,0,0,w,h));return cr()}
  if(k===2){const a=v.dv||0,c=Math.cos(a),s=Math.sin(a);const M=Math.ceil(v.len)+2,u=aux(w+2*M,h+2*M,8),z={x:r.x,y:r.y,w:r.w+2*M,h:r.h+2*M};clip2(u.g,z,q=>{q.clearRect(z.x,z.y,z.w,z.h);ext(q,L,0,0,w,h,M,M,M)});full2(t,q=>{q.globalCompositeOperation='lighter';q.globalAlpha=1/11;for(let i=-5;i<=5;i++)q.drawImage(u,Math.round(c*i/5*v.len)-M,Math.round(s*i/5*v.len)-M)});return cr()}
  if(k===4){const P=v.P,x=Math.floor(r.x/P),y=Math.floor(r.y/P),a=Math.ceil(r.w/P)+1,b=Math.ceil(r.h/P)+1,s=cells(a,b);s.g.clearRect(0,0,a,b);s.g.imageSmoothingQuality='high';s.g.drawImage(L,x*P,y*P,a*P,b*P,0,0,a,b);full2(t,q=>{q.imageSmoothingEnabled=false;q.drawImage(s,0,0,a,b,x*P,y*P,a*P,b*P)});return cr()}
  if(k===3){this.blurTo(K&&K.w===w?K:SK,v.L,r,3);full2(t,q=>{blt(q,L,r);q.globalCompositeOperation='difference';q.drawImage(v.B.cv,0,0,w,h);q.globalCompositeOperation='destination-in';blt(q,m,r)});clip2(g,r,g=>{g.globalAlpha=v.op*.55;g.globalCompositeOperation='overlay';full2(t,q=>{q.fillStyle='#808080';blt(q,L,r);q.globalCompositeOperation='source-atop';q.globalAlpha=.5;q.filter='invert(1)';q.drawImage(v.B.cv,0,0,w,h);q.filter='none';q.globalAlpha=1;q.globalCompositeOperation='destination-in';blt(q,m,r)});blt(g,t,r)});return}
  const[cm,cc,ca]={5:['soft-light','#fff',1],6:['source-atop','#000',.75],7:['saturation','#f00',1],8:['saturation','#777',1]}[k];
  full2(t,q=>{blt(q,m,r);q.globalCompositeOperation='destination-in';blt(q,L,r);q.globalCompositeOperation='source-in';q.fillStyle=cc;q.fillRect(r.x,r.y,r.w,r.h)});clip2(g,r,g=>{g.globalAlpha=v.op*ca;g.globalCompositeOperation=cm;blt(g,t,r);if(k===5){g.globalCompositeOperation='source-atop';g.globalAlpha=v.op*.3;blt(g,t,r)}})},
filt(d,r,v){
  const g=d.g,w=d.w,h=d.h,k=v.k,t=aux(w,h,1),q=t.g,x=v.v;q.save();q.globalCompositeOperation='copy';q.drawImage(v.L.cv,0,0);q.globalCompositeOperation='source-over';
  if(k===4){q.clearRect(0,0,w,h);q.imageSmoothingQuality='high';q.drawImage(v.B.cv,0,0,w,h)}
  else if(k===5){const a=Math.ceil(w/x),b=Math.ceil(h/x),s=cells(a,b);s.g.clearRect(0,0,a,b);s.g.imageSmoothingQuality='high';s.g.drawImage(v.L.cv,0,0,a*x,b*x,0,0,a,b);q.clearRect(0,0,w,h);q.imageSmoothingEnabled=false;q.drawImage(s,0,0,a,b,0,0,a*x,b*x)}
  else if(k===12){const s=aux(w,h,3),z=s.g;z.save();z.globalCompositeOperation='copy';z.imageSmoothingQuality='high';z.drawImage(v.B.cv,0,0,w,h);z.restore();const im=z.getImageData(0,0,w,h),D=im.data,[R,G,B]=v.cc.map(c=>c*255),f=.1/(x*.6);for(let i=0;i<D.length;i+=4){const a=D[i+3]/255;D[i]=R;D[i+1]=G;D[i+2]=B;D[i+3]=255*sst(.048-f*.5,.048+f*.5,a)}z.putImageData(im,0,0);q.globalCompositeOperation='destination-over';q.drawImage(s,0,0)}
  else{const im=q.getImageData(0,0,w,h),D=im.data,a=x*Math.PI/180,C=Math.cos(a),N=Math.sin(a),i3=(1-C)/3,e=.57735*N,X=C+i3,Y=i3-e,Z=i3+e,c=(259*(x*1.28+255))/(255*(259-x*1.28)),s=1+x/100*(x>0?2:1),ta=k===8?texture('wash').a:null;
    for(let i=0,p=0;i<D.length;i+=4,p++){if(!D[i+3])continue;let R=D[i],G=D[i+1],B=D[i+2];const l=.299*R+.587*G+.114*B;
      if(k===0){R+=x*1.6;G+=x*1.6;B+=x*1.6}else if(k===1){R=c*(R-128)+128;G=c*(G-128)+128;B=c*(B-128)+128}else if(k===2){R=l+(R-l)*s;G=l+(G-l)*s;B=l+(B-l)*s}
      else if(k===3){const r0=R*X+G*Y+B*Z,g0=R*Z+G*X+B*Y,b0=R*Y+G*Z+B*X;R=r0;G=g0;B=b0}else if(k===6){D[i+3]*=cl((235-l-x*1.1)/(150-x),0,1);R=G=B=0}else if(k===9){D[i+3]*=1-l/255;R=G=B=0}else if(k===10){const m=Math.min(R,G,B),a=255-m;D[i+3]*=a/255;if(a){R=(R-m)*255/a;G=(G-m)*255/a;B=(B-m)*255/a}}else if(k===11){const X=p%w+.5,Y=(p/w|0)+.5,u=(X+Y)*.70711/x*6.28318,o=(X-Y)*.70711/x*6.28318,z=1-l/255,m=z>.93?1:z<.03?0:cl((z*1.06-1+.5+.25*(Math.cos(u)+Math.cos(o)))*x*.55+.5,0,1);R=G=B=255*(1-m)}else if(k===13){const z=Math.round(l)*4,f=x/100,r=v.P.a;R+=(r[z]-R)*f;G+=(r[z+1]-G)*f;B+=(r[z+2]-B)*f}else if(k===7){const f=x/100;R+=(255-2*R)*f;G+=(255-2*G)*f;B+=(255-2*B)*f}
      else{const f=(ta[((p/w|0)&511)*512+(p%w&511)]/255-.68)*x*.026;R=R*(1+f*.75)+f*12;G*=1+f*.95;B=B*(1+f)-f*8}D[i]=R;D[i+1]=G;D[i+2]=B}q.putImageData(im,0,0)}
  q.restore();if(v.sel){q.save();q.globalCompositeOperation='destination-in';q.drawImage(v.E.cv,0,0);q.restore();blt(g,v.L.cv,r);clip2(g,r,g=>{g.globalCompositeOperation='destination-out';blt(g,v.E.cv,r);g.globalCompositeOperation='lighter';blt(g,t,r)})}else blt(g,t,r)},
/* se lee de una copia: leer un lienzo directamente puede sacarlo de la tarjeta gráfica y volverlo lento */
crop(s,[a,b,c,e]){const t=mk(c-a,e-b);t.g.drawImage(s.cv,-a,-b);const d=t.g.getImageData(0,0,c-a,e-b).data;t.width=0;return d},
/* perspectiva píxel por píxel: mientras arrastras va a un tercio de resolución y al soltar se afina */
persp(g,r,v){const[ax,ay,bx,by]=v.bx,sw=bx-ax,sh=by-ay,q=v.fast?(r.w*r.h>6e5?5:3):1,w=Math.ceil(r.w/q),h=Math.ceil(r.h/q),s=v.A.px||(v.A.px=this.crop(v.A,v.bx)),im=new ImageData(w,h),d=im.data,[A,B,C]=v.h0,[E,F,G]=v.h1,[I,J,L]=v.h2;
  for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o+=4){const X=r.x+(x+.5)*q,Y=r.y+(y+.5)*q,z=I*X+J*Y+L;if(z<1e-4)continue;const U=(A*X+B*Y+C)/z,N=(E*X+F*Y+G)/z;if(!v.rep&&(U<ax-.5||N<ay-.5||U>bx+.5||N>by+.5))continue;
    const m=q>1?1:Math.min(4,Math.ceil(Math.max(hyp(A-U*I,E-N*I),hyp(B-U*J,F-N*J))/z-.02))||1;let R=0,V_=0,Z=0,T_=0;
    for(let i=0;i<m;i++)for(let j=0;j<m;j++){const e=(i+.5)/m-.5,f=(j+.5)/m-.5;let u=U+((A-U*I)*e+(B-U*J)*f)/z-ax-.5,n=N+((E-N*I)*e+(F-N*J)*f)/z-ay-.5;if(v.rep){u=((u%sw)+sw)%sw;n=((n%sh)+sh)%sh}const a=Math.floor(u),b=Math.floor(n),p=u-a,t=n-b;
      for(let k=0;k<4;k++){let c=a+(k&1),l=b+(k>>1);if(v.rep){c%=sw;l%=sh}else if(c<0||l<0||c>=sw||l>=sh)continue;const O=(l*sw+c)*4,W_=s[O+3]*(k&1?p:1-p)*(k>>1?t:1-t);R+=s[O]*W_;V_+=s[O+1]*W_;Z+=s[O+2]*W_;T_+=W_}}
    if(T_>0){d[o]=R/T_;d[o+1]=V_/T_;d[o+2]=Z/T_;d[o+3]=T_/(m*m)}}
  const t=mk(w,h);t.g.putImageData(im,0,0);g.drawImage(t,r.x,r.y,w*q,h*q);t.width=0},
/* deformar: guarda cuánto se movió cada píxel y muestrea siempre el original */
warpInit(S,q,keep){if(keep&&q.src){S.src=q.src;S.fx=q.fx;S.fy=q.fy;S.cw=q.base.w;S.ch=q.base.h;return}const s=S.L.s;S.cw=s.w;S.ch=s.h;const c=mk(s.w,s.h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(s.cv,0,0);S.src=g.getImageData(0,0,s.w,s.h).data;c.width=0;S.fx=new Float32Array(s.w*s.h);S.fy=new Float32Array(s.w*s.h);if(q){q.src=S.src;q.fx=S.fx;q.fy=S.fy}},
warp(S,x,y,w,k,mx,my){
  const R=w/2,cw=S.cw,ch=S.ch,M=S.mode,m=Math.ceil(R*.3)+2,x0=Math.max(0,Math.floor(x-R)),y0=Math.max(0,Math.floor(y-R)),x1=Math.min(cw-1,Math.ceil(x+R)),y1=Math.min(ch-1,Math.ceil(y+R));if(x1<=x0||y1<=y0)return;
  const a0=Math.max(0,x0-m),b0=Math.max(0,y0-m),a1=Math.min(cw-1,x1+m),b1=Math.min(ch-1,y1+m),tw=a1-a0+1,th=b1-b0+1,tX=new Float32Array(tw*th),tY=new Float32Array(tw*th);
  for(let j=0;j<th;j++){const o=(b0+j)*cw+a0;tX.set(S.fx.subarray(o,o+tw),j*tw);tY.set(S.fy.subarray(o,o+tw),j*tw)}
  for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){const dx=X-x,dy=Y-y,q=(dx*dx+dy*dy)/(R*R);if(q>=1)continue;const f=(1-q)*(1-q)*k;let ux=0,uy=0;if(M==='rest'){const z=Y*cw+X,u=1-Math.min(1,f*.5);S.fx[z]*=u;S.fy[z]*=u;continue}
    if(M==='push'){ux=-mx*f*1.1;uy=-my*f*1.1}else if(M==='grow'){ux=-dx*f*.05;uy=-dy*f*.05}else if(M==='pinch'){ux=dx*f*.05;uy=dy*f*.05}
    else if(M==='cw'||M==='ccw'){const a=(M==='cw'?-1:1)*f*.075,c=Math.cos(a)-1,s=Math.sin(a);ux=dx*c-dy*s;uy=dx*s+dy*c}
    else if(M==='wave')ux=Math.sin(Y*TAU/(w*.24))*f*1.5;else uy=-f*2.6*(.25+.75*(.5+.5*Math.sin(X*.21+Math.sin(X*.067)*3)));
    const sx=cl(X+ux-a0,0,tw-1.001),sy=cl(Y+uy-b0,0,th-1.001),i=sx|0,j=sy|0,u=sx-i,v=sy-j,o=j*tw+i,A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v,z=Y*cw+X;
    S.fx[z]=ux+tX[o]*A+tX[o+1]*B+tX[o+tw]*C+tX[o+tw+1]*D;S.fy[z]=uy+tY[o]*A+tY[o+1]*B+tY[o+tw]*C+tY[o+tw+1]*D}},
warpView(S,r){const k=S.K,im=new ImageData(r.w,r.h),d=im.data,cw=S.cw,ch=S.ch,s=S.src;
  for(let y=0,j=0;y<r.h;y++)for(let x=0;x<r.w;x++,j+=4){const X=r.x+x,Y=r.y+y,z=Y*cw+X,fx=S.fx[z],fy=S.fy[z];if(!fx&&!fy){const o=z*4;d[j]=s[o];d[j+1]=s[o+1];d[j+2]=s[o+2];d[j+3]=s[o+3];continue}
    const sx=cl(X+fx,0,cw-1.001),sy=cl(Y+fy,0,ch-1.001),a=sx|0,b=sy|0,u=sx-a,v=sy-b,o=(b*cw+a)*4,q=o+cw*4,A=(1-u)*(1-v)*s[o+3],B=u*(1-v)*s[o+7],C=(1-u)*v*s[q+3],D=u*v*s[q+7],t=A+B+C+D;
    if(t>0){d[j]=(s[o]*A+s[o+4]*B+s[q]*C+s[q+4]*D)/t;d[j+1]=(s[o+1]*A+s[o+5]*B+s[q+1]*C+s[q+5]*D)/t;d[j+2]=(s[o+2]*A+s[o+6]*B+s[q+2]*C+s[q+6]*D)/t;d[j+3]=t}}
  const g=k.av.g;if(!S.sel&&!S.L.lock)return g.putImageData(im,r.x,r.y);const t=aux(k.w,k.h,1);t.g.globalCompositeOperation='source-over';t.g.putImageData(im,r.x,r.y);
  g.clearRect(r.x,r.y,r.w,r.h);clip2(t.g,r,q=>{q.globalCompositeOperation='destination-in';if(S.sel)blt(q,k.sel.cv,r);if(S.L.lock)blt(q,S.L.s.cv,r)});blt(g,S.L.s.cv,r);clip2(g,r,g=>{if(S.sel&&!S.L.lock){g.globalCompositeOperation='destination-out';blt(g,k.sel.cv,r);g.globalCompositeOperation='lighter'}else g.globalCompositeOperation='source-atop';blt(g,t,r)})},
present(){const d=comp.d||1,g=this.pg,c=`rgb(${desk.map(v=>Math.round(v*255))})`,R=ringOf(1),sg=[V.x,V.y,V.s,V.r,V.f,d,comp.width,comp.height,c,paper,ckD,W,H,!!SEL,!!T].join();
  /* solo se vuelve a pintar el pedazo de pantalla que cambió: la zona del trazo y el círculo guía */
  let Q=null;const a=(x,y,m)=>{Q=Q||[1e9,1e9,-1e9,-1e9];Q[0]=Math.min(Q[0],x-m);Q[1]=Math.min(Q[1],y-m);Q[2]=Math.max(Q[2],x+m);Q[3]=Math.max(Q[3],y+m)},rb=R.rn?[R.rn[0],R.rn[1],Math.max(R.rn[2],R.hr||0)+4]:null,z=pdr;pdr=null;
  if(sg===this.sg){if(z)for(const[x,y]of[[z.x,z.y],[z.x+z.w,z.y],[z.x,z.y+z.h],[z.x+z.w,z.y+z.h]])a(...toScr(x,y),2+V.s);if(rb)a(...rb);if(this.rb)a(...this.rb);if(!Q)return}
  this.sg=sg;this.rb=rb;g.setTransform(1,0,0,1,0,0);g.save();if(Q){const x=Math.max(0,Math.floor(Q[0]*d)),y=Math.max(0,Math.floor(Q[1]*d)),u=Math.min(comp.width,Math.ceil(Q[2]*d)),v=Math.min(comp.height,Math.ceil(Q[3]*d));if(u<=x||v<=y)return void g.restore();g.beginPath();g.rect(x,y,u-x,v-y);g.clip()}
  g.fillStyle=c;g.fillRect(0,0,comp.width,comp.height);g.setTransform(d,0,0,d,0,0);g.translate(V.x,V.y);g.rotate(V.r);g.scale(V.s*V.f,V.s);g.translate(-W/2,-H/2);
  if(!paper){if(this.ckv!==ckD){this.ckv=ckD;const k=mk(32,32);k.g.fillStyle=ckD?'#5c5c5c':'#fff';k.g.fillRect(0,0,32,32);k.g.fillStyle=ckD?'#454548':'#d4d4d8';k.g.fillRect(16,0,16,16);k.g.fillRect(0,16,16,16);this.ck=g.createPattern(k,'repeat')}g.fillStyle=this.ck;g.fillRect(0,0,W,H)}
  g.imageSmoothingEnabled=V.s*d<=9;g.drawImage(K.C.cv,0,0);if(SEL&&!T&&K.sel.v)g.drawImage(K.sel.v,0,0);if(R.rn){g.setTransform(d,0,0,d,0,0);const o=(r,w,a)=>{g.globalAlpha=a;g.beginPath();g.arc(R.rn[0],R.rn[1],r,0,TAU);g.lineWidth=w+1.6;g.strokeStyle='#fff';g.stroke();g.lineWidth=w;g.strokeStyle='#000';g.stroke()};o(R.rn[2],1,1);if(R.rn[3])o(R.rn[3],.8,.75);if(R.hr)o(R.hr,.8,.4);g.globalAlpha=1}g.restore()}
};
/* el sistema puede vaciar los lienzos para liberar memoria: se rearma todo desde lo guardado */
let swT=0;function swLost(e){if(!SW||lost||!e.target.width)return;lost=true;S=T=F=null;P.clear();G=null;clearTimeout(swT);swT=setTimeout(()=>rebuild(ENG.why||'2D'),60)}
/* cambia de motor: el lienzo visible se sustituye porque uno que ya fue WebGL no admite 2D */
function enter2D(why){SW=true;ENG.why=String(why||'').slice(0,300);gl=null;const n=comp.cloneNode(false);comp.replaceWith(n);n.width=comp.width;n.height=comp.height;n.d=comp.d;comp=n;sw.pg=n.getContext('2d',{alpha:false});sw.sg='';n.addEventListener('contextrestored',()=>{sw.sg='';all()});tmp2.clear();auxB=0;sw.mks.clear();sw.hc=null;cell=null;W1=null;tips.clear();tipSz=0;tipB.clear();tipC.clear();for(const k in texs)delete texs[k];patT.clear();SK=null;smp.clear()}
/* arranca la GPU y comprueba con un dibujo mínimo que da los píxeles correctos */
function boot(){
  let prev=0;try{prev=+localStorage.getItem('estudio-gl')||0;if(prev>=3)return enter2D('La GPU falló en los arranques anteriores');localStorage.setItem('estudio-gl',prev+1)}catch(_){}
  try{if(!initGL())return enter2D('WebGL2 no disponible: '+(ENG.ev||'sin detalle'));
    const k=mkK(64,64),r={x:0,y:0,w:64,h:64};inst('cap',k.st,[16,32,8,48,32,8,1,0,0,1],'max');inst('stp',k.hd,[32,32,30,0,0,0,1,1],'over',{X:tip('mid')});pass('mix',k.av,r,{L:k.tmp,S:k.st,H:k.hd,op:1,hm:2});pass('col',k.C,r,{c:[1,1,1,1]});pass('lay',k.C,r,{A:k.av,op:1},'over');
    const a=read(k.C),p=(x,y)=>[...a.subarray((y*64+x)*4,(y*64+x)*4+3)],near=(q,w)=>q.every((v,i)=>Math.abs(v-w[i])<40),e=gl.getError(),t=[p(2,2),p(14,32),p(32,32)];freeK(k);
    if(e||!near(t[0],[255,255,255])||!near(t[1],[255,0,0])||!near(t[2],[0,0,255]))return enter2D('La autoprueba de la GPU no dio lo esperado: error '+e+' · '+t.map(v=>v.join(',')).join(' | '))}
  catch(e){return enter2D('La GPU rechazó el motor: '+(e&&e.message||e))}}

