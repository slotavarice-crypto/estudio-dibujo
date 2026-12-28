/* ---------- luz por zona ----------
 Pintas una zona y de ahí salen los rayos. Queda como capa editable: m.z = trazos de la zona, lo demás son los ajustes */
const LZC=['#ffffff','#fff1b8','#ffcf7a','#ff9d5c','#a8ecff','#c9ffb0'],LZM=[['pla','Plano'],['ton','Variado'],['dos','Dos colores'],['arc','Arcoíris']];
let zP={y:'abr',an:90,ap:40,f:70,n:26,l:55,w:35,v:55,g:35,d:30,c:'#ffffff',c2:'#ffcf7a',cm:'pla',il:0};
EDP.luz='pLuz';EDN.luz='Luz';edPaint.luz=m=>luzDraw(m);METN.luz='de luz';
/* un rayo: borde suave a lo ancho y se apaga a lo largo; k = qué tan angosto nace respecto a cómo termina */
const lzS=new Map();
function lzRay(c,k){const id=c+k,h=lzS.get(id);if(h)return h;if(lzS.size>90)lzS.clear();const w=64,l=256,a=mk(w,l),d=a.g.createImageData(w,l),[r,g,b]=unhex(c),q=d.data;
  for(let y=0,i=0;y<l;y++){const t=(y+.5)/l,e=Math.min(1,t/.13),f=e*e*(3-2*e)*(1-t)**1.55*(1-.25*t),hw=(k+(1-k)*t)*.5,s=Math.min(1,.35+.65*k/(k+(1-k)*t)*1.6);for(let x=0;x<w;x++,i+=4){const u=((x+.5)/w-.5)/hw;if(Math.abs(u)>=1)continue;const z=(1-u*u)**2*(.72+.28*Math.exp(-u*u*18));q[i]=r;q[i+1]=g;q[i+2]=b;q[i+3]=255*z*f*s}}
  a.g.putImageData(d,0,0);lzS.set(id,a);return a}
function lzDot(c){const id='.'+c,h=lzS.get(id);if(h)return h;const a=mk(32,32);a.g.fillStyle=rg(a.g,16,16,16,[0,al(c,1)],[.25,al(c,.85)],[.5,al(c,.3)],[1,al(c,0)]);a.g.fillRect(0,0,32,32);lzS.set(id,a);return a}
/* la zona en chiquito: de aquí sale en qué puntos nacen los rayos y el brillo */
function lzZone(m){let b=[1e9,1e9,-1e9,-1e9];for(const s of m.z)for(let i=0;i<s.p.length;i+=2){const x=s.p[i],y=s.p[i+1];b=[Math.min(b[0],x-s.r),Math.min(b[1],y-s.r),Math.max(b[2],x+s.r),Math.max(b[3],y+s.r)]}
  const w=Math.max(1,b[2]-b[0]),h=Math.max(1,b[3]-b[1]),k=Math.min(1,150/Math.max(w,h)),pd=4,c=mk(Math.ceil(w*k)+pd*2,Math.ceil(h*k)+pd*2),g=c.g;g.setTransform(k,0,0,k,pd-b[0]*k,pd-b[1]*k);g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#fff';
  for(const s of m.z){g.lineWidth=s.r*2;g.beginPath();g.moveTo(s.p[0],s.p[1]);for(let i=2;i<s.p.length;i+=2)g.lineTo(s.p[i],s.p[i+1]);if(s.p.length<4)g.lineTo(s.p[0]+.01,s.p[1]);g.stroke()}
  const d=g.getImageData(0,0,c.width,c.height).data,P_=[];let sx=0,sy=0;for(let y=0,i=3;y<c.height;y++)for(let x=0;x<c.width;x++,i+=4)if(d[i]>127){const X=(x+.5-pd)/k+b[0],Y=(y+.5-pd)/k+b[1];P_.push([X,Y]);sx+=X;sy+=Y}
  if(!P_.length)P_.push([m.z[0].p[0],m.z[0].p[1]]);return{c,k,pd,b,P:P_,cx:P_.length&&sx?sx/P_.length:P_[0][0],cy:sy?sy/P_.length:P_[0][1]}}
function lzCol(m,R,q){if(m.cm==='dos')return R()<.5?m.c:m.c2;if(m.cm==='arc')return hexOf(toRgb([Math.round(q*7)/7*290,.55,1]));if(m.cm!=='ton')return m.c;
  const[h,s,v]=toHsv(unhex(m.c)),i=R()*6|0;/* el blanco no tiene tono: se varía entre cálido y frío */if(s<.08)return[m.c,m.c,'#fff0c4','#ffe0a6','#e2f4ff','#fff8e6'][i];return hexOf(toRgb([(h+[-15,-8,0,0,5,8][i]+360)%360,cl(s*[1,.7,1,.45,1.1,.85][i],0,1),cl(v*[.94,1.06,1,1.1,1,1.04][i],0,1)]))}
function luzPaint(g,m){const Z=lzZone(m),S_=Math.min(m.cw,m.ch),A=m.an*TAU/360,dx=Math.cos(A),dy=Math.sin(A),v=m.v/100,F_=m.f/100,N=m.n,L=S_*m.l/50,ab=m.y==='abr'?m.ap*TAU/720:0;
  /* los puntos de la zona, ordenados de un lado al otro de la luz: así los rayos la cubren parejo */
  const U=Z.P.map(([x,y])=>[(x-Z.cx)*-dy+(y-Z.cy)*dx,x,y]).sort((a,b)=>a[0]-b[0]),sp=U[U.length-1][0]-U[0][0],W0=S_*.0016*m.w*(.6+.4*Math.min(1,20/N)),
    wide=sp+2*Math.tan(Math.min(ab,1.2))*L*.4,den=N*W0*1.6/Math.max(W0,wide),aa=F_*1.25/(1+den*.42);
  const put=(s,x,y,a,w,l,o)=>{g.save();g.translate(x,y);g.rotate(a-TAU/4);g.globalAlpha=cl(o,0,1);g.drawImage(s,-w/2,-l*.05,w,l*1.05);g.restore()};g.imageSmoothingQuality='high';
  if(m.g){const c=Z.c,t=mk(c.width+40,c.height+40);t.g.filter='blur(5px)';t.g.drawImage(c,20,20);if(!('filter'in t.g)||t.g.filter==='none'){t.g.clearRect(0,0,t.width,t.height);for(let i=0;i<24;i++){t.g.globalAlpha=1/(i+1);const a=i*2.4,r=Math.sqrt(i/24)*9;t.g.drawImage(c,20+Math.cos(a)*r,20+Math.sin(a)*r)}t.g.globalAlpha=1}t.g.filter='none';t.g.globalCompositeOperation='source-in';t.g.fillStyle=m.c;t.g.fillRect(0,0,t.width,t.height);g.globalAlpha=cl(m.g/100*F_*1.1,0,1);g.drawImage(t,Z.b[0]-(Z.pd+20)/Z.k,Z.b[1]-(Z.pd+20)/Z.k,t.width/Z.k,t.height/Z.k);g.globalAlpha=1}
  const s1=rngF(m.sd)()*99,mo=[],vl=Math.ceil(N/36);
  for(let i=0;i<N;i++){const R=rngF(m.sd+i*7919+1),q=cl((i+.5+(R()-.5)*1.7*v)/N,0,.9999),ix=q*U.length|0,near=Math.max(1,U.length/N*.5|0),[,x,y]=U[cl(ix+((R()-.5)*near|0),0,U.length-1)],e=.5+.5*vn(q*9+3,s1),
      a=A+ab*(q*2-1)*(1-.12*v)+(R()-.5)*(ab*.35+.02)*v,wn=1+v*(R()**2.2*2.6-.62),w=Math.max(.8,W0*wn),l=L*(1-v*.62*R())*(.75+.25*wn/(wn+.4)),o=aa*(1-v*.72*(1-e)*R())*(wn>1?1/Math.sqrt(wn):1),c=lzCol(m,R,q);
    const w1=w*1.15+2*Math.tan(Math.min(.5,ab/Math.sqrt(N)*1.1))*l,k=Math.max(.05,Math.round(w/w1*12)/12),s=lzRay(c,k);
    if(!(i%vl))put(s,x,y,a,w1*2.6,l*1.04,o*.2*Math.sqrt(vl));put(s,x,y,a,w1*1.25,l,o);
    /* hilos finos dentro del rayo */
    const nf=2+(R()*3|0);for(let j=0;j<nf;j++){const f=(R()-.5)*.62,b=a+Math.atan2(f*(w1-w),l);put(s,x-dy*f*w,y+dx*f*w,b,Math.max(1,w1*(.12+R()*.2)),l*(.6+R()*.45),o*(.35+R()*.5))}
    mo.push([x,y,a,w,w1,l,c])}
  if(m.d){const n=Math.round(m.d/100*(40+N*5)),R=rngF(m.sd+5);for(let i=0;i<n;i++){const[x,y,a,w,w1,l,c]=mo[R()*mo.length|0],t=.08+R()**.8*.95,f=(R()-.5)*(w+(w1-w)*t)*1.7,r=S_*(.0013+R()**3*.0052),X=x+Math.cos(a)*l*t-Math.sin(a)*f,Y=y+Math.sin(a)*l*t+Math.cos(a)*f;g.globalAlpha=cl(F_*(.3+R()*.8)*(1-t*.55),0,1);g.drawImage(lzDot(c),X-r*2,Y-r*2,r*4,r*4)}g.globalAlpha=1}}
/* fast: mientras se mueve un control se calcula en chico; al soltar sale completa */
function luzDraw(m,fast){const c=mk(W,H),k=fast?Math.min(1,Math.sqrt(3e5/(W*H))):1;if(!m.z.length)return c;if(k===1){c.g.setTransform(...m.m);luzPaint(c.g,m);return c}const a=mk(Math.ceil(W*k),Math.ceil(H*k));a.g.setTransform(...m.m.map(v=>v*k));luzPaint(a.g,m);c.g.imageSmoothingQuality='high';c.g.drawImage(a,0,0,W*k,H*k,0,0,W,H);a.width=0;return c}
/* ---- con el dedo ---- */
let LZ=null;/* trazo de zona que se está pintando, en puntos del lienzo */
const lzR=()=>br().luz?br().z/2:zP.r||45;
function lzPaintZone(q){LZ={r:ED&&ED.k==='luz'?ED.r:lzR(),p:[q]};req();return{move(z){const l=LZ.p[LZ.p.length-1];if(hyp(z.x-l.x,z.y-l.y)>Math.max(1.5,LZ.r*.12)){LZ.p.push(z);req()}},
  up(){const z=LZ;LZ=null;const add=m=>{const s=Math.sqrt(Math.abs(m.m[0]*m.m[3]-m.m[1]*m.m[2]))||1;return[...m.z,{r:Math.round(z.r/s*10)/10,p:z.p.flatMap(p=>locM(m.m,p).map(v=>Math.round(v*10)/10))}]};
    if(ED&&ED.k==='luz'){ED.m={...ED.m,z:add(ED.m)};edNow();lzBtn();return}
    const m={k:'luz',...zP,m:[1,0,0,1,0,0],cw:W,ch:H,z:[],sd:Math.random()*1e6|0};if(br().luz&&col!==lzLast){m.c=zP.c=col}lzLast=col;m.z=add(m);if(edOpen('luz',null,m)){ED.r=z.r;ED.ob=ED.L.blend;lzIl();msg('Pinta más zona o jala la flecha para apuntar la luz')}},cancel(){LZ=null;req()}}}
let lzLast='';
const lzIl=()=>{if(ED&&ED.k==='luz'){ED.L.blend=ED.m.il?'lighter':ED.ob==='lighter'?'source-over':ED.ob;all()}};
function lzArrow(m){if(!m.z.length)return null;const Z=ED&&ED.zc&&ED.zk===m.z?ED.zc:lzZone(m);if(ED){ED.zc=Z;ED.zk=m.z}const a=m.an*TAU/360,l=Math.min(m.cw,m.ch)*m.l/50*.8,p=mxP(m.m,{x:Z.cx,y:Z.cy}),q=mxP(m.m,{x:Z.cx+Math.cos(a)*l,y:Z.cy+Math.sin(a)*l}),A=toScr(p.x,p.y),B_=toScr(q.x,q.y);let dx=B_[0]-A[0],dy=B_[1]-A[1];const d=hyp(dx,dy)||1,
    /* la punta siempre queda a la mano, aunque el rayo salga de la pantalla */w=stage.clientWidth-26,sh=$('sheet'),h=(sh.hidden?stage.clientHeight:Math.max(150,sh.getBoundingClientRect().top-stage.getBoundingClientRect().top))-26,t=[1,...(dx?[((dx>0?w:26)-A[0])/dx]:[]),...(dy?[((dy>0?h:80)-A[1])/dy]:[])].filter(v=>v>0),k=Math.max(Math.min(1,54/d),Math.min(...t));return{A,B:[A[0]+dx*k,A[1]+dy*k],Z,k}}
function luzDrag(q,s){const w=lzArrow(ED.m);if(w&&hyp(s.x-w.B[0],s.y-w.B[1])<30){const l0=ED.m.l;ED.gr=1;return{move(z){const m=ED.m,p=locM(m.m,z),dx=p[0]-w.Z.cx,dy=p[1]-w.Z.cy,d=hyp(dx,dy);if(d<4)return;const an=(Math.round(Math.atan2(dy,dx)*360/TAU)+360)%360,l=w.k===1?cl(Math.round(d/.8/Math.min(m.cw,m.ch)*50),5,150):l0;zP.an=an;zP.l=l;ED.m={...m,an,l};lzSl();edUpd()},up(){ED.gr=0;keep();req()},cancel(){ED&&(ED.gr=0)}}}return lzPaintZone(q)}
function drawLuz(){if(LZ){og.save();og.lineCap=og.lineJoin='round';og.lineWidth=LZ.r*2*V.s;og.strokeStyle='#ff855266';og.beginPath();LZ.p.forEach((p,i)=>{const[x,y]=toScr(p.x,p.y);i?og.lineTo(x,y):og.moveTo(x,y)});if(LZ.p.length<2){const[x,y]=toScr(LZ.p[0].x,LZ.p[0].y);og.lineTo(x+.01,y)}og.stroke();og.restore()}
  else if(ED&&ED.k==='luz'){const w=lzArrow(ED.m);if(!w)return;const{A,B:b}=w,a=Math.atan2(b[1]-A[1],b[0]-A[0]);for(const[c,l]of[['#fff',5],['#ff8552',2.4]]){og.strokeStyle=c;og.lineWidth=l;og.beginPath();og.moveTo(...A);og.lineTo(b[0]-Math.cos(a)*14,b[1]-Math.sin(a)*14);og.stroke()}
    og.fillStyle='#ff8552';og.strokeStyle='#fff';og.lineWidth=2.5;og.beginPath();og.arc(A[0],A[1],4.5,0,TAU);og.fill();og.stroke();og.beginPath();og.arc(b[0],b[1],14,0,TAU);og.fill();og.stroke();og.fillStyle='#fff';og.beginPath();for(const[r,t]of[[8,0],[6.5,2.4],[2.2,Math.PI],[6.5,-2.4]])og.lineTo(b[0]+Math.cos(a+t)*r,b[1]+Math.sin(a+t)*r);og.fill()}}
/* ---- panel ---- */
let lzS1=null,lzS2=null;const lzSl=()=>{for(const[l,v,f]of[[lzS1,ED.m.an,'°'],[lzS2,ED.m.l,'']])if(l&&l.isConnected){l.children[1].value=v;l.children[2].textContent=v+f}},lzBtn=()=>{const b=$('zu');if(b)b.disabled=!ED||ED.m.z.length<2};
function luzPane(){if(!ED||ED.k!=='luz')return show(null);if(ED.r===undefined){ED.r=lzR();ED.ob=ED.L.blend}const m=()=>ED.m,set=o=>{ED.m={...ED.m,...o};for(const k in o)if(k in zP)zP[k]=o[k];edUpd();keep()},d=pane('Luz por zona'),
    S=(t,a,b,k,f=v=>v)=>slide(d,t,a,b,m()[k],v=>set({[k]:v}),f,()=>0),sg=(id,l,k)=>{d.append(el(seg(id,l,m()[k])));onSeg(id,v=>{set({[k]:v});show('pLuz')})},
    sw=(t,k)=>{const h=el(`<div class="row"><span>${t}</span><div class="sw zsw">${[...new Set([...LZC,col,...recent.slice(0,3),m()[k]])].map(c=>`<button data-c="${c}" aria-label="Color ${c}" class="${c===m()[k]?'on':''}" style="background:${c}"></button>`).join('')}</div></div>`);h.querySelector('.sw').onclick=e=>{const c=e.target.dataset.c;if(c){set({[k]:c});show('pLuz')}};d.append(h)};
  sg('zy',[['rec','Recto'],['abr','Se expande']],'y');lzS1=S('Dirección',0,359,'an',v=>v+'°');if(m().y==='abr')S('Apertura',5,170,'ap',v=>v+'°');S('Fuerza',5,100,'f',v=>v+'%');S('Cuántos rayos',1,150,'n');lzS2=S('Largo',5,150,'l');S('Grosor',3,150,'w');S('Variación',0,100,'v',v=>v||'Parejos');
  d.append(el('<h2 class="s">Color</h2>'));sg('zc',LZM,'cm');if(m().cm!=='arc')sw(m().cm==='dos'?'Primero':'Color','c');if(m().cm==='dos')sw('Segundo','c2');
  d.append(el('<h2 class="s">Detalles</h2>'));S('Brillo al nacer',0,100,'g',v=>v||'No');S('Polvo de luz',0,100,'d',v=>v||'No');tog(d,'Iluminar lo que está abajo',m().il,v=>{set({il:v?1:0});lzIl()});slide(d,'Pincel de la zona',4,400,Math.round(ED.r*2),v=>{ED.r=v/2;if(br().luz)br().z=v},v=>v+' px',()=>{keep();sliders()});
  d.append(el('<div class="seg" style="margin-top:8px"><button id="zu">Quitar último trazo</button><button id="zv">Otra variante</button></div><p class="why">Sigue pintando en el lienzo para agregar zona. Jala la flecha para apuntar y alargar la luz.</p><div class="seg" style="margin-top:8px"><button id="tn">Cancelar</button><button id="ty" class="on">Listo</button></div>'));
  $('zu').onclick=()=>{if(m().z.length>1){ED.m={...m(),z:m().z.slice(0,-1)};edUpd();lzBtn()}};lzBtn();$('zv').onclick=()=>set({sd:Math.random()*1e6|0});$('tn').onclick=()=>{edEnd(false);show(null)};$('ty').onclick=()=>show(null)}
const rowLz=o=>cur().meta&&cur().meta.k==='luz'&&!cur().hold?[o('Editar esta luz',()=>edOpen('luz',cur()))]:null;
