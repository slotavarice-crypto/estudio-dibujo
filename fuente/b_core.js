/* texturas de papel, fijas al lienzo y sin costuras (un canal, se repiten) */
const rngF=s=>{const e={s};return()=>rnd(e)};
const texs={};
/* papel para lápices: cuánto sobresale cada punto. El grafito agarra primero lo alto, y al repasar se llena lo hondo.
 Se reparte parejo de 0 a 1, para que el lápiz se cierre poco a poco */
const PAPS={papel:[[256,1],[140,.55],[40,.1]],cera:[[190,1],[92,.7],[31,.2]],carb:[[230,.9],[84,.7],[17,.25]],agua:[[4,.9],[9,.7],[21,.35],[128,.14]]};
/* las mismas cuentas que en la GPU, ya resueltas para cada papel y cada fuerza */
const pLut=new Map();function papLut(m,t){const k=m+'/'+t;let T=pLut.get(k);if(T)return T;if(pLut.size>7)pLut.clear();T=new Uint8Array(65536);for(let p=0;p<256;p++)for(let a=2;a<256;a++){const g=p/255,s=a/255;let v;if(m<3.5)v=cl((g-1+s*t)*2+.5,0,1)*(.4+.6*s)*sst(0,.14,s);else{const q=s+(g-.5)*.2,e=(q-.32)/.11;v=sst(.12,.24,q)*(.5+.42*Math.exp(-e*e)+(g-.5)*.2)}T[p<<8|a]=Math.round(cl(v,0,1)*255)}pLut.set(k,T);return T}
function papTex(k){const N=512,Q=rngF(k.length*37+k.charCodeAt(0)),a=new Float32Array(N*N),S3=t=>t*t*(3-2*t);
  for(const[c,amp]of PAPS[k]){const g=Array.from({length:c*c},Q),q=N/c;for(let y=0,i=0;y<N;y++){const v=y/q,b=v|0,fy=S3(v-b),b2=(b+1)%c;for(let x=0;x<N;x++,i++){const u=x/q,e=u|0,fx=S3(u-e),e2=(e+1)%c;a[i]+=amp*((g[b*c+e]*(1-fx)+g[b*c+e2]*fx)*(1-fy)+(g[b2*c+e]*(1-fx)+g[b2*c+e2]*fx)*fy)}}}
  let m=1e9,M=-1e9;for(let i=0;i<a.length;i++){a[i]+=(Q()-.5)*.22;if(a[i]<m)m=a[i];if(a[i]>M)M=a[i]}
  const h=new Uint32Array(1024),s=1023/(M-m);for(const v of a)h[(v-m)*s|0]++;for(let i=1;i<1024;i++)h[i]+=h[i-1];
  const o=new Uint8Array(N*N);for(let i=0;i<a.length;i++)o[i]=255*h[(a[i]-m)*s|0]/a.length;return texs[k]=patUp(o,N)}
const patUp=(o,N)=>{const s=surf(N,N,2);upR(s,o);s.a=o;if(!SW){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)}return s};
function texture(k){if(texs[k])return texs[k];if(HT[k.split(/[#@]/)[0]])return patTex(k);if(PAPS[k])return papTex(k);const N=512,Q=rngF({wash:5,cel:23,grain:41,lapiz:77,fino:59}[k]),a=new Float32Array(N*N),S3=t=>t*t*(3-2*t),
  add=(c,amp,sm)=>{const g=Array.from({length:c*c},Q),q=N/c;for(let y=0,i=0;y<N;y++){const v=y/q,b=v|0,fy=sm(v-b);for(let x=0;x<N;x++,i++){const u=x/q,e=u|0,fx=sm(u-e),e2=(e+1)%c,b2=(b+1)%c;a[i]+=amp*((g[b*c+e]*(1-fx)+g[b*c+e2]*fx)*(1-fy)+(g[b2*c+e]*(1-fx)+g[b2*c+e2]*fx)*fy)}}};
  const fine=k==='grain'||k==='lapiz'||k==='fino';if(fine){add(k==='lapiz'?230:170,.6,t=>t);add(64,.25,S3)}else{add(5,.42,S3);add(11,.28,S3);add(29,.2,S3);add(90,.16,t=>t)}
  const o=new Uint8Array(N*N);for(let i=0;i<a.length;i++){const n=a[i];let v;
    if(k==='grain')v=.42+.58*sst(.34,.6,n+(Q()-.5)*.16);else if(k==='fino')v=.7+.3*sst(.3,.66,n+(Q()-.5)*.34);else if(k==='lapiz')v=.06+.94*sst(.33,.58,n+(Q()-.5)*.2);
    else{const e1=Math.exp(-(((n-.47)/.02)**2)),e2=Math.exp(-(((n-.57)/.024)**2));v=k==='wash'?.42+.5*sst(.36,.64,n)+.1*e1+.08*e2:.8+.16*sst(.4,.6,n)+.1*e1;v-=Q()*(k==='wash'?.07:.04)}o[i]=cl(v,0,1)*255}
  const s=surf(N,N,2);upR(s,o);s.a=o;if(SW)return texs[k]=s;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);return texs[k]=s}
/* mancha irregular: distancia a la forma + ruido en varias escalas = orilla rota; otro ruido abre los huecos */
const blotS={mo:0,mq:1,mf:2,md:3},blotC=new Map();
function blot(k,v,n){const key=k+v+'_'+n;let c=blotC.get(key);if(c)return c;const R=rngF(v*97+blotS[k]*31+11),S3=t=>t*t*(3-2*t),layer=l=>{const L=l.map(([m,a])=>[m,a,Array.from({length:(m+2)*(m+2)},R)]);return(x,y)=>{let s=0;for(const[m,a,g]of L){const u=x*m,w=y*m,i=u|0,j=w|0,p=S3(u-i),q=S3(w-j),o=j*(m+2)+i;s+=a*((g[o]*(1-p)+g[o+1]*p)*(1-q)+(g[o+m+2]*(1-p)+g[o+m+3]*p)*q)}return s}},
  /* casi redonda y maciza: el ruido fino pica la orilla sin deformar la silueta; solo la seca tiene huecos, y cerca del borde */
  dry=k==='md',A=layer([[4,.16],[8,.36],[15,.32],[28,.16]]),H=dry?layer([[9,.4],[19,.35],[38,.25]]):null,t=mk(n,n),im=t.g.createImageData(n,n),d=im.data;
  for(let y=0,i=3;y<n;y++)for(let x=0;x<n;x++,i+=4){const u=(x+.5)/n,w=(y+.5)/n,X=Math.abs(u*2-1),Y=Math.abs(w*2-1),D=k==='mo'?hyp(X,Y):k==='mf'?hyp(X,Y/.4):(X**7+Y**7)**(1/7);if(D>1.05)continue;
    const e=.83-D+(A(u,w)-.5)*(k==='mf'?.5:.72),h=dry?.7-.13*sst(.2,.9,D)-H(u,w):1;d[i]=255*cl(e*n*.3+.5,0,1)*cl(h*n*.16+.5,0,1)*cl((1-Math.max(X,Y))*n*.25,0,1)}
  t.g.putImageData(im,0,0);blotC.set(key,t);return t}
/* puntas suaves con dibujo propio: vetas, neblina, partículas y marcadores */
const SOFT={aur:1,cumu:1,cums:1,cerd:1,veta:1,alc:1,alcf:1,sq:1,sket:1,mist:1,fog:1};
function softTip(k,v,g,n){if(n>512&&k!=='sket'&&k!=='mist'){const q=mk(512,512);softTip(k,v,q.g,512);g.imageSmoothingQuality='high';g.drawImage(q,0,0,n,n);return}const R=rngF(v*157+k.length*41+k.charCodeAt(0)),h=n/2,S3=t=>t*t*(3-2*t);
  if(k==='sket'){const m=7,P=[];for(let i=0;i<m;i++){const a=(i+(R()-.5)*.7)/m*TAU,r=h*(.62+R()*.36);P.push([h+Math.cos(a)*r,h+Math.sin(a)*r])}g.fillStyle='#000';g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();return}
  if(k==='mist'){g.fillStyle='#000';for(let i=0;i<620;i++){const a=R()*TAU,d=Math.abs(R()+R()+R()-1.5)/1.5*h*.97,s=n*(.0035+R()*.0045);g.globalAlpha=.35+R()*.65;disc(g,h+Math.cos(a)*d,h+Math.sin(a)*d,s)}g.globalAlpha=1;return}
  /* nube: unión de borlas de varios tamaños. Unas orillas salen nítidas y otras se deshacen, como en un cúmulo */
  if(k==='cumu'||k==='cums'){const s=k==='cums',C=[[0,0,.42]];for(let i=0;i<7;i++){const a=(i+(R()-.5)*.9)/7*TAU,q=.36+R()*.16;C.push([Math.cos(a)*q,Math.sin(a)*q,.2+R()*.16])}for(let i=0;i<15;i++){const a=(i+(R()-.5)*1.2)/15*TAU,q=.5+R()*.13;C.push([Math.cos(a)*q,Math.sin(a)*q,.11+R()*.11])}for(let i=0;i<9;i++){const a=R()*TAU,q=.62+R()*.07;C.push([Math.cos(a)*q,Math.sin(a)*q,.05+R()*.07])}
    const p1=R()*TAU,p2=R()*TAU,im=g.createImageData(n,n),d=im.data;for(let y=0,i=3;y<n;y++)for(let x=0;x<n;x++,i+=4){const u=(x+.5)/h-1,w=(y+.5)/h-1;let e=-9;for(let j=0;j<C.length;j++){const c=C[j],q=c[2]-e;if(q>0){const X=u-c[0],Y=w-c[1],z=X*X+Y*Y;if(z<q*q)e=c[2]-Math.sqrt(z)}}
      const an=Math.atan2(w,u),m=.5+.3*Math.sin(an+p1)+.2*Math.sin(an*2+p2),f=s?.1+.2*m:.018+.085*m*m;d[i]=255*sst(-f*.35,f,e)*sst(1,.93,Math.max(Math.abs(u),Math.abs(w)))}g.putImageData(im,0,0);return}
  const im=g.createImageData(n,n),d=im.data,L1=Array.from({length:90},R),L=(t,m,o)=>{const x=t*m+o,i=Math.floor(x),f=S3(x-i);return L1[(i%90+90)%90]*(1-f)+L1[((i+1)%90+90)%90]*f},
    N=(k==='fog'?[[3,.6],[7,.4]]:[[4,.45],[9,.33],[21,.22]]).map(([m,a])=>[m,a,Array.from({length:(m+2)*(m+2)},R)]),ns=(x,y)=>{let s=0;for(const[m,a,q]of N){const u=x*m,w=y*m,i=u|0,j=w|0,p=S3(u-i),t=S3(w-j),o=j*(m+2)+i;s+=a*((q[o]*(1-p)+q[o+1]*p)*(1-t)+(q[o+m+2]*(1-p)+q[o+m+3]*p)*t)}return s};
  for(let y=0,i=3;y<n;y++){const V=(y+.5)/n,w=V*2-1,s=k==='aur'?0:k==='cerd'?L(V,86,7)*.6+L(V,31,20)*.4:k==='veta'?L(V,58,3)*.55+L(V,19,40)*.45:L(V,34,3)*.62+L(V,13,40)*.38;for(let x=0;x<n;x++,i+=4){const U=(x+.5)/n,u=U*2-1,D=hyp(u,w);let a;
    if(k==='aur'){const z=ns(U*.8,V*.98)*.55+L(V+.05*Math.sin(U*7+v*2),30,v*7)*.45;a=sst(.47,.6,z*(1.18-.75*D**3))*sst(1,.86,D)}
    else if(k==='cerd')a=sst(1,.9,hyp(u,w))*sst(.36,.56,s);
    else if(k==='veta')a=sst(1,.45,hyp(u*.9,w))*(.1+.9*Math.pow(sst(.22,.72,s),1.5));
    else if(k==='alc')a=sst(1,.72,D)*(.3+.7*sst(.25,.7,s));
    else if(k==='alcf'){const q=Math.max(0,Math.abs(u)-.62)/.38,z=Math.abs(w)/.3;a=sst(1,.62,hyp(q,z))*(.35+.65*sst(.2,.7,L(U,22,7)))}
    else if(k==='sq'){const q=(Math.abs(u)**6+Math.abs(w)**6)**(1/6);a=sst(.99,.8,q)*(.45+.55*ns(U,V))}
    else a=sst(1,.15,D)*Math.pow(sst(.28,.74,ns(U,V)),1.3);
    d[i]=255*cl(a,0,1)}}
  g.putImageData(im,0,0)}
/* sellos: una textura por dibujo, con mipmaps. Rojo = tinta que se tiñe, blanco = luz fija */
const tips=new Map();
function tipDraw(k,v,c,n){
  const t=mk(n,n),g=t.g,h=n/2,R=rngF(7+v*131),K=a=>`rgba(0,0,0,${a})`,rad=(...a)=>{g.fillStyle=rg(g,h,h,h,...a);g.fillRect(0,0,n,n)};let own=false;
  if(NUB[k]){cloudTip(k,v,c,n,g);own=true}
  else if(SH[k]){g.save();g.translate(h,h);g.scale(n/100,n/100);SH[k](g,c,v,R);g.restore();own=true}
  else if(k==='glow'){rad([0,'#fff'],[.16,'#fff'],[.3,al(c,.7)],[.6,al(c,.16)],[1,al(c,0)]);own=true}
  else if(k==='soft')rad([0,K(1)],[.3,K(.75)],[.65,K(.22)],[1,K(0)]);
  else if(k==='mid')rad([0,K(1)],[.55,K(.92)],[.8,K(.4)],[1,K(0)]);
  else if(k==='tr4'||k==='tr6'){const a=k==='tr4'?.36:.62,e=[];for(let i=0;i<=8;i++){const t=i/8;e.push([a+(1-a)*t,K(.5+.5*Math.cos(t*Math.PI))])}rad([0,K(1)],...e)}
  else if(k==='nsf')v?rad([0,K(1)],[.86,K(1)],[.93,K(.7)],[1,K(0)]):rad([0,K(1)],[.56,K(1)],[.68,K(.9)],[.8,K(.55)],[.91,K(.16)],[1,K(0)]);
  else if(k==='disc')rad([0,K(1)],[.84,K(1)],[.92,K(.5)],[1,K(0)]);
  else if(k==='tri'){/* tres líneas sueltas: una gruesa y dos finas */for(const[x,y,r]of[[0,0,.25],[.2,-.72,.15],[-.25,.7,.17]]){g.save();g.translate(h+x*h,h+y*h);g.fillStyle=rg(g,0,0,r*h*1.12,[0,K(1)],[.72,K(1)],[1,K(0)]);g.fillRect(-h,-h,n,n);g.restore()}}
  else if(k==='dsc'){/* orilla de unos 2 px a cualquier grosor: v = qué tan chico es el pincel */const q=1-[.04,.08,.16,.28,.5][v];rad([0,K(1)],[q,K(1)],[(q+1)/2,K(.5)],[1,K(0)])}
  else if(TX2[k])(/^(acua|taza|chor|moho)$/.test(k)?stTip:/^(aurv|agua)$/.test(k)?fxTip:texTip)(k,v,g,n);
  else if(SOFT[k])softTip(k,v,g,n);
  else if(k==='water'||k==='chalk')k==='water'?rad([0,K(.45)],[.7,K(.55)],[.9,K(1)],[1,K(0)]):0;
  else if(k==='flat'){g.beginPath();g.ellipse(h,h,h*.98,h*.24,0,0,TAU);g.fill()}
  else if(k==='slash'){g.beginPath();g.moveTo(0,h);g.quadraticCurveTo(h*.7,h-n*.035,n,h);g.quadraticCurveTo(h*.7,h+n*.035,0,h);g.fill()}
  else if(k==='dry'){const N=56;for(let i=0;i<N;i++){const y=(i+.5)/N*2-1,e=Math.abs(y),q=rngF(i*77+3)(),j=R();if(q<.2+e*.2+v*.16)continue;const c=Math.sqrt(1-y*y)*h*(.6+j*.25);g.fillRect(h-c,h+y*h,c*2,n/N+.6)}}
  else if(k==='scr'){const N=90;for(let i=0;i<N;i++){const y=(i+.5)/N*2-1,e=Math.abs(y),q=rngF(i*61+11)(),j=R();if(q<(e<.55?.012+v*v*.05:.16+(e-.55)*1.5+v*.1))continue;const c=Math.sqrt(1-y*y)*h*(.5+j*.45);g.fillRect(h-c*(.8+j*.2),h+y*h,c*2,n/N+.7)}}
  else if(blotS[k]!==undefined)g.drawImage(blot(k,v,n),0,0);
  else if(k==='bristle')for(let i=0;i<46;i++){g.fillStyle=K(.25+R()*.75);disc(g,h+(R()-.5)*n*.3,h+(R()-.5)*n*.9,n*(.012+R()*.03))}
  else if(k==='spat')for(let i=0;i<16;i++){const a=R()*TAU,d=R()*h*.88;disc(g,h+Math.cos(a)*d,h+Math.sin(a)*d,n*(.008+R()**3*.07))}
  if(k==='chalk'||k==='water'){const d=g.getImageData(0,0,n,n),q=d.data,m=k==='chalk'?14:9,low=Array.from({length:(m+2)**2},R);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4+3,D=hyp(x-h,y-h)/h,u=x/n*m,v=y/n*m,a=u|0,b=v|0,L=(p,r,f)=>p+(r-p)*f,w=m+2,z=L(L(low[b*w+a],low[b*w+a+1],u-a),L(low[b*w+w+a],low[b*w+w+a+1],u-a),v-b);if(k==='water')q[i]*=.55+z*.6;else q[i]=D>1?0:z+R()*.55>.8?255*(1-D**6):0}g.putImageData(d,0,0)}
  if(!own){g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,n,n)}
  return t}
/* memoria de puntas: se conservan las últimas usadas y las demás se sueltan, para que el teléfono no se quede sin memoria */
const lru=(M,max,off)=>({m:new Map(),b:0,get(k){const e=this.m.get(k);if(e){this.m.delete(k);this.m.set(k,e)}return e&&e.v},put(k,v,b){this.m.set(k,{v,b});this.b+=b;return v},trim(){for(const[k,e]of this.m){if(this.b<=max||this.m.size<2)break;this.m.delete(k);this.b-=e.b;off(e.v)}},clear(){this.m.clear();this.b=0}});
const zero=v=>{for(const c of v.length?v:[v])if(c)c.width=0},tipB=lru(0,3.6e7,zero),tipC=lru(0,3e7,zero),big$=k=>!!(TX2[k]||SOFT[k]||NUB[k]||SH[k]);
/* dibujo sin teñir en el tamaño n: silueta y, aparte, la capa de luces y sombras propias */
function tipBase(k,v,n){const K0=k+v+'/',q=tipB.get(K0+n);if(q)return q;let z=null;
  for(const m of[1024,576,288,144])if(m>n&&(z=tipB.get(K0+m)))break;
  const sm=c=>{if(!c)return null;const t=mk(n,n);t.g.imageSmoothingQuality='high';t.g.drawImage(c,0,0,n,n);return t};let o;
  if(z)o=[sm(z[0]),sm(z[1])];
  else if(TX2[k]||SOFT[k])o=[tipDraw(k,v,'#000000',n),null];
  else{const t=tipDraw(k,v,'#ff0000',n),I=t.g.getImageData(0,0,n,n),A=I.data;let any=false;
    for(let i=0;i<A.length;i+=4){const a=A[i+3];if(!a)continue;const w=A[i+1],e=(A[i]-w)/255;if(e>.985){A[i+3]=0;continue}any=true;const g=e<1?w/(1-e):w;A[i]=A[i+1]=A[i+2]=g;A[i+3]=255*(1-e)}
    let l=null;if(any){l=mk(n,n);l.g.putImageData(I,0,0)}o=[t,l]}
  tipB.put(K0+n,o,n*n*4*(o[1]?2:1));tipB.trim();return o}
function tipAt(k,v,c,D){const n=D<=40?64:D<=110?144:D<=300||!HI2[k]?288:D>560&&HI2[k]===2?1024:576,q=k+v+'/'+n+c;let t=tipC.get(q);if(t)return t;
  if(big$(k)){const[a,l]=tipBase(k,v,n);t=mk(n,n);const g=t.g;g.drawImage(a,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,n,n);if(l){g.globalCompositeOperation='source-atop';g.drawImage(l,0,0)}g.globalCompositeOperation='source-over'}else t=tipDraw(k,v,c,n);
  tipC.put(q,t,n*n*4);tipC.trim();return t}
let tipLo=false,tipSz=0;
/* se llama entre trazos: suelta de la GPU lo que hace rato no se usa */
function tipTrim(){if(SW||S)return;for(const[k,s]of tips){if(tipSz<=4.8e7)break;tips.delete(k);tipSz-=s.b;gl.deleteTexture(s.tex)}}
function tip(k,v=0){const key=(tipLo&&!SW?'~':'')+k+v;let s=tips.get(key);if(s){if(!SW){tips.delete(key);tips.set(key,s)}return s}
  /* sin GPU: se guarda ya teñido, por color y tamaño */
  if(SW){tips.set(key,s={at:(c,D)=>tipAt(k,v,c,D)});return s}
  const n=tipLo?256:HI2[k]===2?1024:HI2[k]?512:256,t=tipDraw(k,v,'#ff0000',n);
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,n>512?11:n>256?10:9,gl.RGBA8,n,n);up2d({tex},t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);t.width=0;
  s={tex,w:n,h:n,b:n*n*5.4};tipSz+=s.b;tips.set(key,s);return s}

/* al elegir un pincel se preparan sus dibujos poco a poco, para que el primer trazo no se atore */
let wmT=0;function warm(b){clearTimeout(wmT);if(b.tex){const k=patKey(b,cur());HT[b.tex]?patAsk(k):setTimeout(()=>texture(k),30)}if(b.bk&&SW)setTimeout(()=>{if(!S)for(let v=0;v<4;v++)tipAt(b.bk,v,b.cw||col,b.z*(b.co||1))},60);if(!b.k||!big$(b.k))return;let v=0;const n=b.ray?3:b.vr||1,go=()=>{if(S||P.size){wmT=setTimeout(go,200);return}const t=tip(b.k,v);if(SW)t.at(b.cw||col,(b.bs?bsOf(b):b.z*(b.dm||1))*1.02);if(++v<n)wmT=setTimeout(go,24)};wmT=setTimeout(go,60)}
/* ---- trazo ----
 El cuerpo (lo que ya no cambia) se dibuja una vez. La punta, con su afinado, se redibuja en cada cuadro desde el mismo estado:
 lo que se ve con el dedo puesto es exactamente lo que queda al soltarlo. */
const rnd=e=>{const s=e.s=e.s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const newQ=()=>({cap:{over:[],under:[],max:[],add:[]},pol:[],st:new Map()});
const newE=s=>({s,Q:null,QL:null,na:null,set:null,dist:0,acc:0,px:null,py:0,pw:0,pb:0,n:0,i:1});
/* tallas: el pincel marca el espacio y esto el tamaño de cada dibujo o del patrón. Son 4 fijas y se ajustan al lienzo */
const TZ=[.5,1,1.7,2.8],TZP=[.5,1,1.6,2.5],docK=()=>{const v=Math.min(W,H)/1080;return[.5,.75,1,1.5,2].reduce((a,b)=>Math.abs(Math.log(b/v))<Math.abs(Math.log(a/v))?b:a)},bsOf=b=>b.bs*TZ[b.tl??1]*docK();
const mkS=(b,sz,c,o={})=>{if(b.bs&&!b.t&&!b.md&&!o.mode)b={...b,x:b.x||'are',bs:o.K&&o.K===SK?Math.min(b.bs,b.x==='enr'?34:46):bsOf(b)};const seed=Math.random()*1e9|0;return{b,sz,c,pts:[],cum:[],sy:[(x,y)=>[x,y]],seed,q:newQ(),ops:[],in:[],e:newE(seed),K,live:true,tot:1e9,r:null,d:null,hr:null,hw:sz,tl:0,ts:0,...o}};
const rc=new Map(),rg3=h=>{let v=rc.get(h);if(!v){v=unhex(h).map(x=>x/255);if(rc.size>900)rc.clear();rc.set(h,v)}return v};
const nz=(d,s)=>(Math.sin(d*.19+s)+Math.sin(d*.071+s*2.3)+Math.sin(d*.43+s*.7)*.6)/2.6,hsh=k=>{const s=Math.sin(k*127.1)*43758.5453;return s-Math.floor(s)};
const vn=(d,s)=>{const i=Math.floor(d),f=d-i,t=f*f*(3-2*f);return(hsh(i+s*7.7)*(1-t)+hsh(i+1+s*7.7)*t)*2-1};
function grow(S,x,y,d){const q=S.d||(S.d=[1e9,1e9,-1e9,-1e9]);if(x-d<q[0])q[0]=x-d;if(y-d<q[1])q[1]=y-d;if(x+d>q[2])q[2]=x+d;if(y+d>q[3])q[3]=y+d}
const cap=(S,m,x,y,r,X,Y,R,c,a=1)=>{S.q.cap[m].push(x,y,r,X,Y,R,c[0]*a,c[1]*a,c[2]*a,a);grow(S,X,Y,R+2);grow(S,x,y,r+2)};
const stamp=(S,t,add,x,y,D,ro,c,a)=>{let q=S.q.st.get(t);if(!q)S.q.st.set(t,q={over:[],add:[],under:[]});(add===2?q.under:add?q.add:q.over).push(x,y,D,ro,c[0],c[1],c[2],a);grow(S,x,y,D*.72)};
/* largo del afinado de cada punta, corto para que el trazo no se aleje de lo que marca el dedo */
const tapers=(b,sz)=>{const l=Math.min(sz*1.5+14,190)*(b.long?1.7:1)*(b.sw?.7+real*.12:.8);return[l,l]};
function lockA(S,an){if(S.la==null){const a=S.pts[0],q=S.pts.find(p=>hyp(p.x-a.x,p.y-a.y)>14);if(!q)return an;S.la=Math.atan2(q.y-a.y,q.x-a.x)}return S.la}
function emit(S,e,x,y,p,an){
  const b=S.b,rem=S.tot-e.dist,R=()=>rnd(e);
  e.na=e.na===null?an:e.na+Math.atan2(Math.sin(an-e.na),Math.cos(an-e.na))*.2;
  let f=1;if(S.ts&&!b.ns)f=Math.min(f,Math.sin(cl(e.dist/S.ts,0,1)*Math.PI/2));if(S.tl&&!b.spl)f=Math.min(f,Math.sin(cl(rem/S.tl,0,1)*Math.PI/2));if(S.ts&&!b.ns)f=.05+.95*f;
  if(b.sw)f*=1+.04*real*sst(0,1,e.dist/(S.ts*2+1))*sst(0,1,rem/(S.tl*1.6+1));
  const sd=S.seed%97,w=Math.max(.5,S.sz*(1-b.ps+b.ps*p)*f*(1+(b.wob||0)*vn(e.dist/(S.sz*.8+5),sd)));S.hw=S.sz*(1-b.ps+b.ps*p);
  let Q=[[x,y]],QL=[w/2],C=null;
  if(b.mul){Q=[];QL=[];for(let k=0;k<b.mul;k++){const o=S.sz*b.off*.7;Q.push([x+o*nz(e.dist*.35,sd+k*31),y+o*nz(e.dist*.35,sd+k*53+9)]);let h=w*(k?.105:.21);
      /* salida: las líneas se acaban una tras otra y la principal queda como hilo. Entre más rápido se suelta, más larga y ligera */
      if(b.nv&&S.tl){const t=cl(rem/S.tl,0,1),n=k?cl((t-.2*k)/(1-.2*k),0,1):t,v=S.fv||0;h*=lerp(Math.sin(n*Math.PI/2),n**1.7,v);if(n>0&&t<1)h=Math.max(h,.4)}
      QL.push(h)}}
  else if(b.cnt){const nx=-Math.sin(e.na),ny=Math.cos(e.na);Q=[];QL=[];for(let k=0;k<b.cnt;k++){const u=(k+.5)/b.cnt*2-1+(hsh(k+sd)-.5)*.5/b.cnt,o=(u+nz(e.dist*3/S.sz,k*7+sd)*.07)*w*.5*b.spr,en=b.spl&&S.tl?cl((rem/S.tl-.62*hsh(k*11+sd))/.38,0,1):1;Q.push([x+nx*o,y+ny*o]);QL.push(en>0?Math.max(.35,S.sz*b.lw*(.3+hsh(k*3+sd)*.45)*Math.min(1,f*1.6)*(1-.35*u*u)*en*(b.sk?sst(-.95+u*u*.95,-.3+u*u*.95,vn(e.dist/(S.sz*(.35+hsh(k*7)*.9))+k*5.3,sd+k)):1)):0)}}
  else if(b.bri){const L=briOf(b.sh,b.bri),r=w/2,a=(b.rot?e.na:0)+(b.a||0)+(b.sh==='o'?hsh(sd*1.3)*TAU:b.sh==='q'?Math.floor(hsh(sd*1.3)*4)*TAU/4:0),c=Math.cos(a),s=Math.sin(a),dr=(b.dr||0)*2-1,tp=sst(.02,.13,e.dist/S.sz);Q=[];QL=[];
    for(let k=0;k<L.length;k++){const q=L[k],u=q[0]*r,v=q[1]*r,t=cl((p-q[2]*b.hg)/.14+.5,0,1),n=t>0&&dr>-1?sst(-.16,.16,vn(e.dist/(S.sz*.8+12)+k*3.7,sd+k)-dr):t;Q.push([x+u*c-v*s,y+u*s+v*c]);const g=t*n;QL.push(g>.04&&tp>.05?Math.max(.4,S.sz*b.lw/2*q[3]*(.35+.65*g)*f*tp):0)}
    if(b.co)C={t:tip(b.bk,cl(Math.floor((vn(e.dist/(S.sz*1.2+16)+7,sd)+1)*2),0,3)),D:w*b.co*(1+.05*vn(e.dist/(S.sz*.7+9)+3,sd+2)),a}}
  else if(b.coil){const a=e.dist/(S.sz*.085);Q=[[x+Math.cos(a)*w*.44,y+Math.sin(a)*w*.44]];QL=[Math.max(.4,S.sz*b.lw/2)]}
  if(S.mode)S.ops.push([x,y,e.px,e.py,w,p,e.na]),grow(S,x,y,w/2+2),e.px!==null&&grow(S,e.px,e.py,w/2+2);
  else if(b.t==='pen'){
    const tn=b.tn&&tono,A=tn?b.tn*tono/5:0,c0=rg3(S.c),br=b.body?w*.41*(b.spl&&S.tl?sst(.05,.75,rem/S.tl):1):0;
    /* raíz y punta más oscuras, luz a cierta distancia del arranque */
    const len=tn?-.42*(1-sst(0,S.sz*1.6,e.dist))-.42*(1-sst(0,S.tl||1,rem)):0;
    for(const m of S.sy){
      /* la mancha se estampa muy seguido para que la orilla quede en líneas y no en dientes */
      if(C){const o=e.C&&e.px!==null?e:null,n=o?cl(Math.ceil(hyp(x-e.px,y-e.py)/Math.max(.7,S.sz*(SW?.026:.0085))),1,SW?2:14):1;let da=o?C.a-e.C.a:0;da=Math.atan2(Math.sin(da),Math.cos(da));for(let i=1;i<=n;i++){const k=i/n,a=o?e.C.a+da*k:C.a,u=o?lerp(e.px,x,k):x,v=o?lerp(e.py,y,k):y,[X,Y]=m(u,v),[g,z]=m(u+Math.cos(a),v+Math.sin(a));stamp(S,C.t,2,X,Y,o?lerp(e.C.D,C.D,k):C.D,Math.atan2(z-Y,g-X),c0,1)}}
      if(b.body&&br>.3){const[X,Y]=m(x,y),[a,z]=e.px===null?[X,Y]:m(e.px,e.py);cap(S,tn?'under':'max',a,z,e.px===null?br:e.pb,X,Y,br,tn?rg3(tone(S.c,-.62*A)):c0)}
      Q.forEach((z,k)=>{if(QL[k]<.02)return;const[X,Y]=m(...z),[a,q]=e.Q?m(...e.Q[k]):[X,Y],r0=e.Q?e.QL[k]:QL[k];
        /* contorno blanco: va debajo de toda la línea */if(b.ol){const o=b.ol*Math.sqrt(S.sz)*cl(QL[k]/(S.sz*.12),.25,1);cap(S,'under',a,q,r0+o,X,Y,QL[k]+o,[1,1,1])}
        if(!tn)return cap(S,b.ol?'over':'max',a,q,r0,X,Y,QL[k],c0);
        if(b.bri)return cap(S,'over',a,q,r0,X,Y,QL[k],rg3(tone(S.c,Math.round(briOf(b.sh,b.bri)[k][4]*4*sst(.05,.6,e.dist/S.sz))/4*.42*A)));
        const lit=b.body&&!b.nolit?1.15*Math.exp(-(((e.dist/S.sz-2.5-(hsh(k*9.1+sd)-.5)*.5)/.42)**2)):0,v=b.coil?Math.sin(e.dist/(S.sz*.085)+.8)*.85:(hsh(k*5.3+sd)*2-1)*.72+len+lit+nz(e.dist*2/S.sz,k*3+sd)*.18;
        cap(S,'over',a,q,r0,X,Y,QL[k],rg3(tone(S.c,v*A)))})}
    /* ventosas a un lado, del tamaño del brazo en ese punto */
    if(b.vt){e.va=(e.va||0)+(e.px===null?0:hyp(x-e.px,y-e.py))/Math.max(w,3);if(e.va>.3&&w>4){e.va=0;e.vn=(e.vn||0)+1;const nx=-Math.sin(e.na),ny=Math.cos(e.na),t=tip('vent');for(const m of S.sy)for(const[o,d]of[[.3,.3],[.03,.2]]){const[X,Y]=m(x+nx*w*o,y+ny*w*o);stamp(S,t,0,X,Y,w*d,0,c0,1)}}}
    e.pb=br}
  else if(b.t==='nib')for(const m of S.sy){
    const c=Math.cos(b.a)/2,s=Math.sin(b.a)/2,a=e.Q?e.px:x,z=e.Q?e.py:y,u=Math.max(1.5,e.Q?e.pw:w),W2=Math.max(1.5,w),k=rg3(S.c),h=Math.max(.6,w*.07),t=[[a-c*u,z-s*u],[a+c*u,z+s*u],[x+c*W2,y+s*W2],[x-c*W2,y-s*W2]].map(q=>m(...q));
    S.q.pol.push(...t.flat(),k[0],k[1],k[2],1);for(const q of t)grow(S,...q,3);for(const[i,j]of[[0,3],[1,2],[2,3]])cap(S,'max',...t[i],h,...t[j],h,k)}
  else if(b.x)Q=special(S,e,x,y,w,an,Q);
  else for(let i=0;i<(b.ct||1);i++){
    const v=b.k==='dsc'?cl(Math.round(Math.log2(100/w)),0,4):b.dry?cl(Math.floor((1-p)*1.6+(nz(e.dist*6/(S.sz+8),sd+5)+1)*1.1+(b.k==='scr'?2.6*sst(1,.1,rem/(S.sz*1.5)):0)),0,3):b.seq?e.n%b.vr:b.vr?Math.floor(R()*b.vr):0,D=w*(b.dm||1)*(b.sj?1-b.sj*R():1)*(b.ks?b.ks+(1-b.ks)*R()**5*.5:1),
    c=b.osc?tone(S.c,-Math.round((R()**1.4)*5)/5*b.osc):b.hj?tint(S.c,Math.floor(R()*5)-2,b.hj):b.tn&&tono?tone(S.c,Math.round((R()*2-1)*4)/4*.9*b.tn*tono/5):S.c,t=tip(b.k,v),o=b.sc?S.sz*b.sc:0,qa=b.sd?R()*TAU:0,qd=b.sd?R()**b.sd*o*.5:0,ox=b.sd?x+Math.cos(qa)*qd:x+(R()-.5)*o,oy=b.sd?y+Math.sin(qa)*qd:y+(R()-.5)*o,ro=b.ra?R()*TAU:(b.lk?lockA(S,an):b.rot?(b.ta?an:b.seq||b.dry||b.sp>.2?e.na:an):0)+(b.a||0)+(b.aj?(R()-.5)*b.aj*2:0),oj=b.oj?1-b.oj*R():1;
    for(const m of S.sy){const[X,Y]=m(ox,oy),[X2,Y2]=m(ox+Math.cos(ro),oy+Math.sin(ro));stamp(S,t,b.li,X,Y,D,Math.atan2(Y2-Y,X2-X),rg3(c),(SW&&b.fl<.06?1-(1-b.fl)**3:b.fl)*oj*(1-b.pf+b.pf*p));
      /* orilla de otro color, siempre por debajo del centro */if(b.gw)stamp(S,tip(b.gk||'tr4'),2,X,Y,D*b.gd,0,rg3(edgeOf(S.c,b.gw)),b.ga)}
    /* brillos muy leves, regados */if(b.gp&&R()<b.gp){const a=R()*TAU,d=R()**.7*w*.36,z=w*(.022+R()**4*.13),o=.3+R()*.6,q=rg3(tone('#ffffff',0)),g=tip('dest');for(const m of S.sy){const[X,Y]=m(x-Math.cos(an)*w*.24+Math.cos(a)*d,y-Math.sin(an)*w*.24+Math.sin(a)*d);stamp(S,g,0,X,Y,z,0,q,o)}}}
  e.px=x;e.py=y;e.pw=w;e.Q=Q;e.QL=QL;e.C=C;e.n++;
}
function special(S,e,x,y,w,an,Q){
  if(UNI[S.b.x])return unique(S,e,x,y,w,an);
  const c=rg3(S.c),R=()=>rnd(e);
  if(S.b.x==='crk'){/* grieta: línea quebrada que se ramifica y se adelgaza */const o=(R()-.5)*S.sz*.42,z=[x-Math.sin(an)*o,y+Math.cos(an)*o],r=Math.max(.45,w*.026);if(!e.Q)return[[x,y]];
    const ln=[[e.Q[0],z,r,r]],br=(p,a,l,q,d)=>{const n=3+Math.floor(R()*3);for(let i=0;i<n;i++){a+=(R()-.5)*1.25;const t=[p[0]+Math.cos(a)*l/n,p[1]+Math.sin(a)*l/n],u=q*(1-(i+1)/n*.85);ln.push([p,t,q*(1-i/n*.85),u]);if(d<2&&R()<.42)br(t,a+(R()<.5?-1:1)*(.5+R()*.8),l*(.35+R()*.35),u,d+1);p=t}};
    if(R()<.62)br(z,an+(R()<.5?-1:1)*(.5+R()*1),S.sz*(.2+R()*.42),r*.8,0);for(const m of S.sy)for(const[a,q,g,h]of ln){const A=m(...a),Z=m(...q);cap(S,'max',...A,Math.max(.3,g),...Z,Math.max(.25,h),c)}return[z]}
  if(S.b.x==='bolt'){const o=(R()-.5)*S.sz*.75,z=[x-Math.sin(an)*o,y+Math.cos(an)*o],b=R(),a1=R(),l1=R(),sg=R()<.5?-1:1;if(!e.Q)return[[x,y]];
    const ln=[[e.Q[0],z]];if(b<.24){const a=an+sg*(.6+a1*.5),l=S.sz*(.4+l1*.7),q=[z[0]+Math.cos(a)*l,z[1]+Math.sin(a)*l];ln.push([z,q,1],[q,[q[0]+Math.cos(a+.7)*l*.6,q[1]+Math.sin(a+.7)*l*.6],1])}
    for(const m of S.sy)for(const[a,q,s]of ln){const A=m(...a),Z=m(...q),k=(s?.55:1)*S.sz/2;for(const[l,al,h]of[[.62,.07],[.36,.14],[.17,.6],[.075,1,1]])cap(S,'add',...A,Math.max(.4,l*k),...Z,Math.max(.4,l*k),h?[1,1,1]:c,al)}return[z]}
  const set=e.set||(e.set=new Set()),put=(k,f)=>{if(!set.has(k)){set.add(k);f()}},r=w/2;
  for(const m of S.sy){const[X,Y]=m(x,y);
    if(S.b.x==='tone'){const pr=S.b.pr||.31,P=S.b.pit||9,k=Math.SQRT1_2,u=(X+Y)*k/P,v=(Y-X)*k/P,n=Math.ceil(r/P);for(let i=Math.floor(u-n);i<=u+n;i++)for(let j=Math.floor(v-n);j<=v+n;j++){const a=(i-j)*P*k,b=(i+j)*P*k;if(hyp(a-X,b-Y)<=r)put(i*1e5+j,()=>cap(S,'max',a,b,P*pr,a,b,P*pr,c))}}
    else if(S.b.x==='scale'){const P=Math.max(9,S.sz*.3),q=P*.5,n=Math.ceil(r/q)+1,J=Math.round(Y/q),t=tip('arc');for(let j=J-n;j<=J+n;j++)for(let i=Math.floor((X-r)/P)-1;i<=(X+r)/P+1;i++){const a=(i+(j&1)/2)*P,b=j*q;if(hyp(a-X,b-Y)<=r)put(i*1e5+j,()=>stamp(S,t,0,a,b+P*.24,P*1.1,0,c,1))}}
    else{const P=Math.max(1,Math.round(S.sz)),i=Math.floor(X/P),j=Math.floor(Y/P);put(i*1e5+j,()=>{const u=i*P,v=j*P;S.q.pol.push(u,v,u+P,v,u+P,v+P,u,v+P,c[0],c[1],c[2],1);grow(S,u+P/2,v+P/2,P)})}}
  return Q}
const lerp=(a,b,t)=>a+(b-a)*t,mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,p:(a.p+b.p)/2});
const gapOf=S=>{const b=S.b;return b.x==='enr'?Math.max(1.5,b.bs*.05):b.bs?Math.max(4,b.bs*.3):b.bri?cl(S.sz*(SW?.05:.028),1,SW?16:9):b.coil?Math.max(.8,S.sz*.02):b.cnt?Math.max(3,S.sz*.07):b.t?cl(S.sz*.09,1.2,5):Math.max(.8,S.sz*b.sp*(b.dm||1)*(SW&&b.fl<.06?3:1))};
/* recorre una curva; dry = solo medir */
function curve(S,e,a,c,b,dry){
  const len=hyp(c.x-a.x,c.y-a.y)+hyp(b.x-c.x,b.y-c.y),sp=S.gap,n=Math.max(1,Math.ceil(len/Math.max(.6,sp/(S.b.t?2:S.b.sp>.2?14:3))));let lx=a.x,ly=a.y;
  if(!dry&&e.px===null&&!e.n){const o=c.x===a.x&&c.y===a.y?b:c;emit(S,e,a.x,a.y,a.p,Math.atan2(o.y-a.y,o.x-a.x))}
  for(let i=1;i<=n;i++){const t=i/n,x=lerp(lerp(a.x,c.x,t),lerp(c.x,b.x,t),t),y=lerp(lerp(a.y,c.y,t),lerp(c.y,b.y,t),t),d=hyp(x-lx,y-ly);e.dist+=d;if(!dry){e.acc+=d;if(e.acc>=sp){e.acc=S.b.t?0:e.acc%sp;emit(S,e,x,y,lerp(a.p,b.p,t),Math.atan2(y-ly,x-lx))}}lx=x;ly=y}}
function walk(S,e,P,i,dry){if(i===1)curve(S,e,P[0],P[0],mid(P[0],P[1]),dry);else curve(S,e,mid(P[i-2],P[i-1]),P[i-1],mid(P[i-1],P[i]),dry)}
function tail(S,e,P,dry){const n=P.length,z=P[n-1];if(n===1){if(!dry)emit(S,e,z.x,z.y,z.p,0);return}curve(S,e,mid(P[n-2],z),z,z,dry);if(!dry&&S.b.t)emit(S,e,z.x,z.y,z.p,e.na||0)}
const addPt=(S,x,y,p)=>{const l=S.pts[S.pts.length-1];S.cum.push(l?S.cum[S.cum.length-1]+hyp(x-l.x,y-l.y):0);S.pts.push({x,y,p})};
const setPts=(S,a)=>{S.pts=[];S.cum=[];for(const q of a)addPt(S,q.x,q.y,q.p)};
/* avanza el cuerpo y redibuja la punta. whole = todo es punta (formas que cambian enteras) */
function advance(S,end){
  let P=S.pts;if(!P.length)return;
  /* mezclar y tramas: se aplican al instante hasta donde está el dedo, sin rezago */
  if(S.mode||S.b.x){if(P.length===1&&!S.e.n)emit(S,S.e,P[0].x,P[0].y,P[0].p,0);for(;S.e.i<P.length;S.e.i++)curve(S,S.e,P[S.e.i-1],P[S.e.i-1],P[S.e.i]);return}
  /* rayos: el primer punto es la fuente de luz y el dedo marca hacia dónde y qué tan lejos llegan */
  if(S.b.ray===2){const h=S.hr;S.d=null;if(h)clearS(S.K.hd,norm(h,3,S.K.w,S.K.h));pull(S,P[0],S.to||P[P.length-1]);drawQ(S,S.K.hd);S.hr=[...S.d];if(h){grow(S,h[0],h[1],0);grow(S,h[2],h[3],0)}return}
  if(S.b.ray){const a=P[0],z=S.to||P[P.length-1],L=hyp(z.x-a.x,z.y-a.y),on=S.on||(S.on=L>S.sz*.06),/* el foco está a 12% del borde del dibujo: se compensa para que no se mueva de donde tocaste */D=on?Math.max(S.sz*.2,L*1.14):S.sz,an=on?Math.atan2(z.y-a.y,z.x-a.x):Math.PI/2,h=S.hr;S.d=null;if(h)clearS(S.K.hd,norm(h,3,S.K.w,S.K.h));const t=tip('sol',S.seed%3);for(const m of S.sy){const[X,Y]=m(a.x+Math.cos(an)*D*.38,a.y+Math.sin(an)*D*.38),[A,B_]=m(a.x,a.y);stamp(S,t,0,X,Y,D,Math.atan2(Y-B_,X-A)-Math.PI/2,rg3(S.c),1)}drawQ(S,S.K.hd);S.hr=[...S.d];if(h){grow(S,h[0],h[1],0);grow(S,h[2],h[3],0)}return}
  /* tinta nerviosa: el largo de la salida sale de la velocidad con que viene el dedo */
  if(S.tx){const n=P.length,q=P.slice(-4),v=q.reduce((a,z)=>a+z.p,0)/q.length;S.fv=cl((.68-v)/.36,0,1);S.tl=Math.max(Math.min(S.t0,S.tx),Math.min(S.t0+(S.tx-S.t0)*S.fv,S.cum[n-1]*.8))}
  if(S.whole)S.e=newE(S.seed);else{const T=S.cum[S.cum.length-1]-(S.b.k==='scr'?S.sz*1.6:0)-(S.tx||S.tl?(S.tx||S.tl)*(S.b.sw||S.tx?1.65:1.02)+S.sz*(S.b.sw||S.tx?.3:.06)+8:3);S.tot=1e9;while(S.e.i<P.length-1&&S.cum[S.e.i]<T){walk(S,S.e,P,S.e.i);S.e.i++}}
  drawQ(S,S.K.st);
  if(S.to&&!S.whole&&hyp(S.to.x-P[P.length-1].x,S.to.y-P[P.length-1].y)>.7)P=[...P,S.to];
  const c=()=>({...S.e}),m=c();for(let i=m.i;i<P.length;i++)walk(S,m,P,i,1);tail(S,m,P,1);S.tot=m.dist;
  if(S.hr){clearS(S.K.hd,norm(S.hr,3,S.K.w,S.K.h));if(S.hb)clearS(S.K.hb,norm(S.hr,3,S.K.w,S.K.h));const h=S.hr;grow(S,h[0],h[1],0);grow(S,h[2],h[3],0)}
  const d=S.d;S.d=null;const h=c();for(let i=h.i;i<P.length;i++)walk(S,h,P,i);tail(S,h,P);if(S.hb){inst('cap',S.K.hb,S.q.cap.under,'over');S.q.cap.under=[];for(const[k,v]of S.q.st)if(v.under.length){inst('stp',S.K.hb,v.under,'over',{X:k});v.under=[]}}drawQ(S,S.K.hd);S.hr=S.d&&[...S.d];if(d){grow(S,d[0],d[1],0);grow(S,d[2],d[3],0)}}
/* cuerpo del mechón de la punta: va debajo de las hebras ya dibujadas */
function bodyInit(S){if(S.b.gw||S.b.ol||(S.b.body||S.b.co)&&S.b.tn&&tono){S.K.hb=S.K.hb||surf(S.K.w,S.K.h,1);clearS(S.K.hb);S.hb=true}}
function drawQ(S,t){const wh={li:!!(UNI[S.b.x]||S.b.vt||S.b.ray===2)},q=S.q,r=S.d&&norm(S.d,3,t.w,t.h);for(const[k,v]of q.st){if(v.over.length)inst('stp',t,v.over,'over',{X:k},r);if(v.add.length)inst('stp',t,v.add,'add',{X:k},r)}
  for(const m of['over','under','max','add'])if(q.cap[m].length)inst('cap',t,q.cap[m],m,wh,r);for(const[k,v]of q.st)if(v.under.length)inst('stp',t,v.under,'under',{X:k},r);if(q.pol.length)inst('pol',t,q.pol,'max',wh,r);S.q=newQ()}
