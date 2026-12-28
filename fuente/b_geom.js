function line(p,q,o=[],a=1,b=1){const n=Math.max(2,Math.ceil(hyp(q.x-p.x,q.y-p.y)/4));for(let i=0;i<=n;i++)o.push({x:lerp(p.x,q.x,i/n),y:lerp(p.y,q.y,i/n),p:lerp(a,b,i/n)});return o}
/* tramo recto con extremos finos y centro apenas más grueso */
function swell(a,b,o,p,q){const l=line(a,b,[],p,q),e=.7-.055*real,m=1+.025*real;l.forEach((c,i)=>{c.p=Math.max(.3,c.p)*lerp(e,m,Math.max(0,Math.sin(Math.PI*i/(l.length-1)))**.8);o.push(c)});return o}
/* simplifica el trazo a tramos rectos (Ramer-Douglas-Peucker) */
function facet(S){
  const P=S.raw,n=P.length,eps=(1.5+S.fac*2.4)/V.s,keep=[0],stk=[[0,n-1]],cut=new Set([0,n-1]);
  while(stk.length){const[a,b]=stk.pop(),A=P[a],Z=P[b],dx=Z.x-A.x,dy=Z.y-A.y,l=hyp(dx,dy);let m=0,k=-1;for(let i=a+1;i<b;i++){const d=l<1?hyp(P[i].x-A.x,P[i].y-A.y):Math.abs((P[i].x-A.x)*dy-(P[i].y-A.y)*dx)/l;if(d>m){m=d;k=i}}if(m>eps){cut.add(k);stk.push([a,k],[k,b])}}
  const c=[...cut].sort((a,b)=>a-b),o=[];for(let i=1;i<c.length;i++){const a=P[c[i-1]],b=P[c[i]];S.b.sw?swell(a,b,o,a.p,b.p):line(a,b,o,a.p,b.p)}return o;
}
function vpDir(a,q){const x=q.x-a.x,y=q.y-a.y,l=hyp(x,y);if(l<14/V.s)return null;const D=VP.map(v=>({x:v.x-a.x,y:v.y-a.y}));if(persp<3)D.push({x:0,y:1});if(persp<2)D.push({x:1,y:0});let b=null,m=-1;for(const d of D){const n=hyp(d.x,d.y);if(n<1)continue;const c=Math.abs(d.x*x+d.y*y)/n/l;if(c>m){m=c;b={x:d.x/n,y:d.y/n}}}return b}
const setP=n=>{persp=n;pvm=false;RU=null;const y=H*.4;VP=n===1?[{x:W/2,y}]:n===2?[{x:-W*.25,y},{x:W*1.25,y}]:n===3?[{x:-W*.25,y},{x:W*1.25,y},{x:W/2,y:H*1.7}]:[];ctxBar();req()};
function shapePts(a,b){
  const o=[];
  if(shape==='line')line(a,b,o);
  else if(shape==='circ'){const r=hyp(b.x-a.x,b.y-a.y),n=Math.max(24,Math.ceil(r*2));for(let i=0;i<=n;i++)o.push({x:a.x+r*Math.cos(TAU*i/n),y:a.y+r*Math.sin(TAU*i/n),p:1})}
  else if(shape==='poly'){const r=hyp(b.x-a.x,b.y-a.y),t=Math.atan2(b.y-a.y,b.x-a.x),v=i=>({x:a.x+r*Math.cos(t+TAU*i/shN),y:a.y+r*Math.sin(t+TAU*i/shN)});for(let i=0;i<shN;i++)line(v(i),v(i+1),o)}
  else if(shape==='rect'){const c={x:b.x,y:a.y},d={x:a.x,y:b.y};line(a,c,o);line(c,b,o);line(b,d,o);line(d,a,o)}
  else{const X=(a.x+b.x)/2,Y=(a.y+b.y)/2,rx=Math.abs(b.x-a.x)/2,ry=Math.abs(b.y-a.y)/2,n=Math.max(16,Math.ceil((rx+ry)));for(let i=0;i<=n;i++)o.push({x:X+rx*Math.cos(TAU*i/n),y:Y+ry*Math.sin(TAU*i/n),p:1})}
  return o;
}
/* al dejar quieto el dedo: recta, elipse o polígono limpio */
function snapShape(){
  if(!S||S.snap||S.mode||S.per||S.shape!=='free')return;const P=S.fac?S.raw:S.pts,n=P.length;if(n<6)return;const a=P[0],z=P[n-1],ch=hyp(z.x-a.x,z.y-a.y);let len=0,dev=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  P.forEach((q,i)=>{if(i)len+=hyp(q.x-P[i-1].x,q.y-P[i-1].y);if(ch>1)dev=Math.max(dev,Math.abs((q.x-a.x)*(z.y-a.y)-(q.y-a.y)*(z.x-a.x))/ch);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)});
  let o=null;const mk2=S.b.sw?swell:line;
  if(len<ch*1.2&&dev<ch*.14)o=mk2(a,z,[],.85,.85);
  else if(ch<len*.2){const X=(x0+x1)/2,Y=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;let e=0;P.forEach(q=>e+=Math.abs(((q.x-X)/rx)**2+((q.y-Y)/ry)**2-1));
    if(e/n<.2){const m=Math.max(24,Math.ceil((rx+ry)*1.2)),t0=Math.atan2((a.y-Y)/ry,(a.x-X)/rx);o=[];for(let i=0;i<=m;i++)o.push({x:X+rx*Math.cos(t0+TAU*i/m),y:Y+ry*Math.sin(t0+TAU*i/m),p:.8})}
    else{const eps=hyp(x1-x0,y1-y0)*.07;let k=0,f=0;P.forEach((q,i)=>{const d=hyp(q.x-a.x,q.y-a.y);if(d>f){f=d;k=i}});const rdp=(i,j)=>{const A=P[i],Z=P[j],l=hyp(Z.x-A.x,Z.y-A.y)||1;let m=0,g=-1;for(let q=i+1;q<j;q++){const d=Math.abs((P[q].x-A.x)*(Z.y-A.y)-(P[q].y-A.y)*(Z.x-A.x))/l;if(d>m){m=d;g=q}}return m>eps?[...rdp(i,g),...rdp(g,j).slice(1)]:[i,j]},c=[...rdp(0,k),...rdp(k,n-1).slice(1)].map(i=>P[i]);c[c.length-1]=c[0];if(c.length<9){o=[];for(let i=1;i<c.length;i++)mk2(c[i-1],c[i],o,.85,.85)}}}
  if(!o)return;S.snap=true;S.whole=true;S.tl=S.ts=0;clearS(K.st);if(S.r)grow(S,S.r.x,S.r.y,0),grow(S,S.r.x+S.r.w,S.r.y+S.r.h,0);setPts(S,o);kick();
}

