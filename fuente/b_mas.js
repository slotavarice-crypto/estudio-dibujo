/* ---------- segunda tanda: humo, manchas, únicos y texturas fijas del lienzo ---------- */
Object.assign(SH,{
/* tinta derramada y rocío */
derr(g,c,v,R){const S=(a,b)=>a+(b-a)*R(),p=[];g.fillStyle=c;const n=11+v%3*2,sx=S(.84,1),ar=Array.from({length:n},(_,i)=>[(i+S(-.55,.55))/n*TAU,R()<.3?S(.45,.95):S(.05,.36),S(.05,.12)]);g.save();g.rotate(R()*TAU);g.scale(1,sx);for(let i=0;i<260;i++){const t=i/260*TAU;let r=19+1.8*Math.sin(t*2+v)+2.4*Math.sin(t*3+v*3)+1.3*Math.sin(t*5+v)+.5*Math.sin(t*13);for(const[a,l,w]of ar){const d=Math.atan2(Math.sin(t-a),Math.cos(t-a));r+=l*20*Math.exp(-((d/w)**2))+l*7*Math.exp(-((d/(w*2.6))**2))}p.push([Math.cos(t)*r,Math.sin(t)*r])}g.beginPath();p.forEach(q=>g.lineTo(...q));g.fill();
  for(const[a,l,w]of ar){const r=20+l*24,x=Math.cos(a)*r,y=Math.sin(a)*r,z=S(1.2,3.4)*(.5+l*.7);if(l>.2)disc(g,x,y,z);if(R()<.7){const d=Math.min(46,r+S(4,13)),q=S(.6,2.2);g.save();g.translate(Math.cos(a)*d,Math.sin(a)*d);g.rotate(a);g.beginPath();g.ellipse(0,0,q*S(1,1.9),q,0,0,TAU);g.fill();g.restore()}}for(let i=0;i<46;i++){const a=R()*TAU,d=S(22,48);disc(g,Math.cos(a)*d,Math.sin(a)*d,.25+R()**4*2)}g.restore();g.fillStyle='#fff';hz(g,-10,-7,-2,-12,1.1,-.2);disc(g,-11.500,-4.500,.8)},
roci(g,c,v,R){const S=(a,b)=>a+(b-a)*R(),k=Array.from({length:4},()=>[S(-20,20),S(-20,20)]);for(let i=0;i<900;i++){const q=k[i%4],s=i%3?13:24,x=q[0]*(i%3?1:.3)+(R()+R()+R()-1.5)*s,y=q[1]*(i%3?1:.3)+(R()+R()+R()-1.5)*s;if(hyp(x,y)>48)continue;g.fillStyle=al(c,S(.35,1));disc(g,x,y,.27+R()**12*1.7)}},
/* polvareda de manga: borlas blancas con contorno a medias */
polv(g,c,v,R){const S=(a,b)=>a+(b-a)*R(),P=[];for(let i=0;i<10;i++){const a=R()*TAU,d=S(8,25);P.push([Math.cos(a)*d,Math.sin(a)*d*.8,S(9,17)])}P.push([0,3,21]);P.sort((a,b)=>b[2]-a[2]);g.lineCap='round';g.fillStyle=c;for(const[x,y,r]of P)disc(g,x,y,r+1.3);g.fillStyle='#fff';for(const[x,y,r]of P)disc(g,x,y,r);g.fillStyle=c;for(const[x,y,r]of P){const a0=S(-3.4,-1.9),L=S(1,2.1);let Q=null;for(let i=0;i<=16;i++){const t=i/16,a=a0+L*t,z=r*(.94-.12*t),q=[x+Math.cos(a)*z,y+Math.sin(a)*z];if(Q){g.lineWidth=.3+1.5*Math.sin(t*Math.PI);g.strokeStyle=c;g.beginPath();g.moveTo(...Q);g.lineTo(...q);g.stroke()}Q=q}for(let i=0;i<4;i++){const a=S(.5,2.3);hz(g,x+Math.cos(a)*r*.96,y+Math.sin(a)*r*.96,x+Math.cos(a)*r*S(.5,.75),y+Math.sin(a)*r*S(.5,.75),S(.3,.8))}}for(let i=0;i<9;i++){const a=R()*TAU;disc(g,Math.cos(a)*S(38,47),Math.sin(a)*S(34,46),S(.4,1.6))}}});
Object.assign(HI2,{derr:1,roci:1,polv:1});
/* manchas calculadas punto por punto */
Object.assign(TX2,{acua:1,taza:1,chor:1,moho:1});NUB.hden=1;
function stTip(k,v,g,n){const m=Math.min(n,384),R=rngF(v*173+k.length*19+k.charCodeAt(0)*7),im=g.createImageData(m,m),d=im.data,n1=nf(R,3),n2=nf(R,8),n3=nf(R,20),n4=nf(R,52),n5=nf(R,120),s1=nf(R,60,2),s2=nf(R,24,3),C=[[0,0,.5]];
  if(k==='acua')for(let i=0;i<6;i++){const t=(i+R()*.8)/6*TAU;C.push([Math.cos(t)*.4,Math.sin(t)*.4,.18+R()*.22])}
  const dr=Array.from({length:90},()=>[R(),R(),R()]);
  for(let y=0,i=3;y<m;y++)for(let x=0;x<m;x++,i+=4){const U=(x+.5)/m,V=(y+.5)/m,u=U*2-1,w=V*2-1,D=hyp(u,w),a=n2(U,V),b=n3(U,V);let z=0;
    if(k==='acua'){let e=-9;for(const[p,q,r]of C)e=Math.max(e,r-hyp(u-p,w-q));e+=(n1(U,V)-.5)*.26+(a-.5)*.13+(b-.5)*.05;/* orilla que se seca más oscura, flor de agua y grano */const fl=Math.abs(n1(V,U)-.5)*2;z=sst(0,.022,e)*(.2+.62*Math.exp(-e*15)+.2*a+.16*sst(.12,.0,fl)+.16*(n4(U,V)-.5)+.1*(n5(U,V)-.5))*sst(1,.93,D)}
    else if(k==='taza'){const q=.74+(n1(U,V)-.5)*.05,t=D-q,h=.05+.05*n1(V,U);z=(sst(h,h*.72,Math.abs(t))*(.34+.5*sst(.4,1,Math.abs(t)/h))*sst(.2,.46,a*.7+b*.3+.08)+.16*sst(q,q-.1,D)*sst(.42,.7,a)+(D>q&&D<.97?sst(.74,.8,n3(V,U)*.6+a*.4)*.7:0))*(.82+.18*n5(U,V))*sst(1,.95,D)}
    else if(k==='chor'){const c=Math.min(89,U*90|0),L=dr[c],M=s1(U,V*.5),l=.18+.78*sst(.35,.85,s2(U,.2)*.6+L[0]*.4),t=(V-.05-.24*sst(.2,.8,s2(U,.6)*.55+L[1]*.2+n3(U,.3)*.25))/l,edge=sst(1,.55,Math.abs(u)+(a-.5)*.5);z=t<0?0:sst(1,.72,t+(M-.5)*.35)*sst(.32,.62,M*.6+s2(U,V)*.4+.12*(1-t))*(1-.45*Math.min(1,t))*edge*sst(0,.1,t+.03*b)}
    else{const f=n1(U,V)*.35+a*.65,q=n4(U,V)*.55+b*.45;z=(sst(.53,.6,q*.62+f*.5-D*.12)*(.55+.45*n5(U,V))+.3*sst(.5,.72,f)*sst(.35,.65,n5(U,V)))*sst(1,.62,D+(a-.5)*.7)}
    d[i]=255*cl(z,0,1)}
  if(m===n)g.putImageData(im,0,0);else{const q=mk(m,m);q.g.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(q,0,0,n,n)}}
/* hilos de humo: una hoja de líneas suaves casi iguales que se pliega como seda */
UNI.hil=(S,e,x,y,w,an,R)=>{const c=rg3(S.c),na=e.Q?e.Q.na+Math.atan2(Math.sin(an-e.Q.na),Math.cos(an-e.Q.na))*.03:an,nx=-Math.sin(na),ny=Math.cos(na),q=e.dist/S.sz,sd=S.seed%61,t=tip('soft'),N=18,st=.25+.75*cl(q/.7,0,1);for(let k=0;k<N;k++){const f=k/(N-1),s=(f-.5)*.62,o=w*.5*st*(s+.62*vn(q*.62+f*1.5,sd)+.3*vn(q*1.35+f*2.6,sd+9)),a=(.022+.12*Math.max(0,vn(q*.9+f*5.2,sd+21))**1.2+(k===0||k===N-1?.05:0))*S.b.fa2,D=Math.max(3,w*(.042+.045*(.5+.5*vn(q*.8+k,sd+4))));for(const m of S.sy){const[X,Y]=m(x+nx*o,y+ny*o);stamp(S,t,0,X,Y,D,0,c,a)}}/* velo tenue entre los hilos */const v=w*.4*st*vn(q*.62+.75,sd);for(const m of S.sy){const[X,Y]=m(x+nx*v,y+ny*v);stamp(S,t,0,X,Y,w*.42*st,0,c,.011)}return{z:[x,y],na}};
/* nube llana: solo color y forma. Un cuerpo macizo con borlas redondas a los lados; el tamaño decide cuántas y qué tan distintas son,
   para que en chico quede una orilla simple y en grande aparezcan borlas más finas */
UNI.nub=(S,e,x,y,w,an,R)=>{const c=rg3(S.c),b=S.b,k=cl((w-30)/200,0,1),q=e.Q||{},f=b.lb||1,sf=b.sf||0,nx=-Math.sin(e.na),ny=Math.cos(e.na),d=e.px===null?0:hyp(x-e.px,y-e.py),sd=S.seed%71,
  put=(X,Y,r,v=0)=>{for(const m of S.sy){const[A,B_]=m(X,Y);if(sf)stamp(S,tip('nsf',v),0,A,B_,r*(v?2.12:2.42),0,c,1);else cap(S,'max',A,B_,r,A,B_,r,c)}},
  /* cada borla trae una o dos medianas encimadas en su orilla de afuera; nunca bolitas sueltas */
  bor=(X,Y,r,dir)=>{put(X,Y,r,R()<.4?1:0);if(k>.12){const n=R()<k*1.1?(R()<k*.7?2:1):0;for(let i=0;i<n;i++){const a=dir+(i?-1:1)*(.45+R()*.6),z=r*(.5+.2*R());put(X+Math.cos(a)*(r-z*.68),Y+Math.sin(a)*(r-z*.68),z,R()<.5?1:0)}}},
  /* hacia arriba las borlas crecen y abajo se aplanan, como en una nube */
  rad=u=>w*f*(.225+.05*u+(R()-.5)*lerp(.05,.12,k));
  if(sf)put(x,y,w*.29);else for(const m of S.sy){const[A,B_]=m(e.px===null?x:e.px,e.px===null?y:e.py),[X,Y]=m(x,y);cap(S,'max',A,B_,(e.px===null?w:e.pw)*.3,X,Y,w*.3,c)}
  if(!e.Q){const n=Math.round(lerp(5,7,k)/f),o=R()*TAU;for(let i=0;i<n;i++){const a=o+(i+(R()-.5)*.55)/n*TAU,r=rad(-Math.sin(a));bor(x+Math.cos(a)*(w*.46-r),y+Math.sin(a)*(w*.46-r)*.9,r,a)}q.n=[w*.24,w*.36]}
  else for(let i=0;i<2;i++){q.n[i]-=d;if(q.n[i]<=0){const s=i?1:-1,u=-ny*s,r=rad(u),h=.45+.045*u+.05*vn(e.dist/(w*.75)+i*9,sd),o=(w*h-r)*s,g=(R()-.5)*r*.35;bor(x+nx*o+Math.cos(e.na)*g,y+ny*o+Math.sin(e.na)*g,r,Math.atan2(ny*s,nx*s));q.n[i]+=Math.max(2,r*lerp(1.5,1.22,k)*(.8+.4*R()))}}
  return{z:[x,y],n:q.n}};
