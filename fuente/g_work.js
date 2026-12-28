/* ---------- segundo hilo: relleno y compresión ---------- */
function wkDil(m,r,W,H){if(!r)return m;const a=new Uint8Array(W*H),b=new Uint8Array(W*H);
  for(let y=0;y<H;y++){let c=0,o=y*W;for(let x=0;x<Math.min(r,W);x++)c+=m[o+x];for(let x=0;x<W;x++){if(x+r<W)c+=m[o+x+r];if(x-r-1>=0)c-=m[o+x-r-1];a[o+x]=c?1:0}}
  for(let x=0;x<W;x++){let c=0;for(let y=0;y<Math.min(r,H);y++)c+=a[y*W+x];for(let y=0;y<H;y++){if(y+r<H)c+=a[(y+r)*W+x];if(y-r-1>=0)c-=a[(y-r-1)*W+x];b[y*W+x]=c?1:0}}return b}
function wkNot(m){const o=new Uint8Array(m.length);for(let i=0;i<m.length;i++)o[i]=m[i]?0:1;return o}
function wkSim(d,i0,tol,n){const o=new Uint8Array(n),t=tol*2.55,a=d[i0*4],b=d[i0*4+1],c=d[i0*4+2],e=d[i0*4+3];for(let i=0,j=0;i<n;i++,j+=4)o[i]=Math.abs(d[j+3]-e)<=t&&Math.abs(d[j]-a)<=t&&Math.abs(d[j+1]-b)<=t&&Math.abs(d[j+2]-c)<=t?1:0;return o}
function wkFlood(p,stk,W,H){const m=new Uint8Array(W*H);
  while(stk.length){const i=stk.pop();if(m[i]||!p[i])continue;const y=i/W|0,a=y*W;let l=i,r=i;while(l>a&&p[l-1]&&!m[l-1])l--;while(r<a+W-1&&p[r+1]&&!m[r+1])r++;
    let u=0,v=0;for(let j=l;j<=r;j++){m[j]=1;if(y>0){const o=p[j-W]&&!m[j-W];if(o&&!u)stk.push(j-W);u=o}if(y<H-1){const o=p[j+W]&&!m[j+W];if(o&&!v)stk.push(j+W);v=o}}}return m}
/* borde suave + caja ocupada */
function wkOut(m,W,H){const a=new Uint8Array(W*H);let x0=W,y0=H,x1=-1,y1=-1;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){let v=m[i]*9;if(x&&y&&x<W-1&&y<H-1)v=m[i-W-1]+m[i-W]+m[i-W+1]+m[i-1]+m[i]+m[i+1]+m[i+W-1]+m[i+W]+m[i+W+1];if(v){a[i]=v*255/9;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}}return{a,box:x1<0?null:[x0,y0,x1+1,y1+1]}}
function wkRegion({d,W,H,x,y,tol,gap,exp}){const s=y*W+x,p=wkSim(d,s,tol,W*H),g=Math.ceil(gap/2);let m;
  if(g){const p2=wkNot(wkDil(wkNot(p),g,W,H));let k=p2[s]?s:-1;for(let r=1;k<0&&r<=g+2;r++)for(let a=-r;a<=r&&k<0;a++)for(let b=-r;b<=r;b++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H&&p2[Y*W+X]){k=Y*W+X;break}}
    if(k>=0){m=wkDil(wkFlood(p2,[k],W,H),g,W,H);for(let i=0;i<m.length;i++)m[i]&=p[i]}}
  m=m||wkFlood(p,[s],W,H);/* exp negativo = rellenar menos: deja ese margen antes de la línea */return wkOut(exp<0?wkNot(wkDil(wkNot(m),-exp,W,H)):wkDil(m,exp,W,H),W,H)}
function wkLoop({d,I,W,H,x,y,tol,gap,exp=2}){const sim=wkSim(d,y*W+x,tol,W*H),g=Math.ceil(gap/2),free=g?wkNot(wkDil(wkNot(sim),g,W,H)):sim.slice(),seeds=[];
  for(let i=0;i<I.length;i++){I[i]=I[i]>127?1:0}
  for(let i=0;i<I.length;i++){free[i]&=I[i];if(free[i]&&(i%W===0||i%W===W-1||i<W||i>=W*(H-1)||!I[i-1]||!I[i+1]||!I[i-W]||!I[i+W]))seeds.push(i)}
  let out=wkFlood(free,seeds,W,H);if(g)out=wkDil(out,g,W,H);let n=0;const m=new Uint8Array(W*H);for(let i=0;i<m.length;i++)if(I[i]&&!(out[i]&&sim[i])){m[i]=1;n++}
  if(n<12)return{box:null,no:1};const o=wkNot(wkDil(wkNot(m),exp<0?1-exp:1,W,H));return wkOut(exp>2?wkDil(o,exp-2,W,H):o,W,H)}
function wkGrow({m,r,W,H}){for(let i=0;i<m.length;i++)m[i]=m[i]>127?1:0;return wkOut(r>0?wkDil(m,r,W,H):wkNot(wkDil(wkNot(m),-r,W,H)),W,H)}
/* divide el lienzo en zonas. Primero marca el centro de cada espacio más ancho que el hueco permitido, luego crece
 desde lo más abierto hacia lo angosto (así dos zonas se topan justo en el hueco) y al final entra bajo la línea */
function wkZones({d,W,H,q,r}){const w=Math.ceil(W/q),h=Math.ceil(H/q),N=w*h,K=new Uint8Array(N);let n=0;
  for(let y=0,i=0;y<H;y++){const o=(y/q|0)*w;for(let x=0;x<W;x++,i+=4){const a=d[i+3];if(a>60&&a-(.299*d[i]+.587*d[i+1]+.114*d[i+2])>80){const j=o+(x/q|0);if(!K[j]){K[j]=1;n++}}}}
  const T=Math.max(1,Math.round(r*3)),M=T+1,D=new Uint16Array(N);for(let i=0;i<N;i++)D[i]=K[i]?0:M;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let v=D[i];if(!v)continue;if(x){const t=D[i-1]+3;if(t<v)v=t}if(y){const t=D[i-w]+3;if(t<v)v=t;if(x){const u=D[i-w-1]+4;if(u<v)v=u}if(x<w-1){const u=D[i-w+1]+4;if(u<v)v=u}}D[i]=v}
  for(let y=h-1,i=N-1;y>=0;y--)for(let x=w-1;x>=0;x--,i--){let v=D[i];if(!v)continue;if(x<w-1){const t=D[i+1]+3;if(t<v)v=t}if(y<h-1){const t=D[i+w]+3;if(t<v)v=t;if(x<w-1){const u=D[i+w+1]+4;if(u<v)v=u}if(x){const u=D[i+w-1]+4;if(u<v)v=u}}D[i]=v}
  const L=new Int32Array(N).fill(-1),stk=new Int32Array(N);let id=0;const flood=(s,ok)=>{let p=0;stk[p++]=s;L[s]=id;while(p){const i=stk[--p],x=i%w;if(x&&L[i-1]<0&&ok(i-1)){L[i-1]=id;stk[p++]=i-1}if(x<w-1&&L[i+1]<0&&ok(i+1)){L[i+1]=id;stk[p++]=i+1}if(i>=w&&L[i-w]<0&&ok(i-w)){L[i-w]=id;stk[p++]=i-w}if(i<N-w&&L[i+w]<0&&ok(i+w)){L[i+w]=id;stk[p++]=i+w}}id++};
  for(let i=0;i<N;i++)if(L[i]<0&&D[i]>T)flood(i,j=>D[j]>T);
  const head=new Int32Array(M+1).fill(-1),nx=new Int32Array(N);let top=-1;const add=i=>{const v=D[i];nx[i]=head[v];head[v]=i;if(v>top)top=v},nb=(i,f)=>{const x=i%w;if(x)f(i-1);if(x<w-1)f(i+1);if(i>=w)f(i-w);if(i<N-w)f(i+w)};
  for(let i=0;i<N;i++)if(L[i]>=0){const l=L[i];nb(i,j=>{if(L[j]<0&&D[j]){L[j]=l;add(j)}})}
  while(top>0){const i=head[top];if(i<0){top--;continue}head[top]=nx[i];const l=L[i];nb(i,j=>{if(L[j]<0&&D[j]){L[j]=l;add(j)}})}
  for(let i=0;i<N;i++)if(L[i]<0&&D[i])flood(i,j=>D[j]>0);
  let a=0,b=0;for(let i=0;i<N;i++)if(L[i]>=0){const x=i%w;if(x&&L[i-1]<0||x<w-1&&L[i+1]<0||i>=w&&L[i-w]<0||i<N-w&&L[i+w]<0)stk[b++]=i}
  while(a<b){const i=stk[a++],l=L[i];nb(i,j=>{if(L[j]<0){L[j]=l;stk[b++]=j}})}
  if(!id){L.fill(0);id=1}const B=new Int32Array(id*4);for(let i=0;i<id;i++){B[i*4]=w;B[i*4+1]=h;B[i*4+2]=-1;B[i*4+3]=-1}for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const o=L[i]*4;if(x<B[o])B[o]=x;if(y<B[o+1])B[o+1]=y;if(x>B[o+2])B[o+2]=x;if(y>B[o+3])B[o+3]=y}
  return{L,B,K,w,h,q,n:n*q}}
/* comprime una capa sin perder nada, por cuadros de 64: vacío, liso, de pocos colores o tal cual. Casi todo lo dibujado con un color ocupa de 4 a 50 veces menos */
function wkZip({a,w,h}){const T=64,tw=Math.ceil(w/T),t=new Uint8Array(tw*Math.ceil(h/T)),u=new Uint32Array(a.buffer,a.byteOffset,w*h),hk=new Uint32Array(1024),hv=new Int16Array(1024).fill(-1),pal=new Uint32Array(256),sl=new Uint16Array(256),ix=new Uint8Array(T*T);let d=new Uint8Array(1<<16),o=0,e=1;
  for(let y=0,k=0;y<h;y+=T)for(let x=0;x<w;x+=T,k++){const C=Math.min(T,w-x),R=Math.min(T,h-y);let n=0,j=0,l=0,li=-1,raw=false;
    for(let r=0;r<R&&!raw;r++)for(let c=0,p=(y+r)*w+x;c<C;c++,p++){const v=u[p];if(li<0||v!==l){let q=Math.imul(v,0x9E3779B1)>>>22;while(hv[q]>=0&&hk[q]!==v)q=q+1&1023;if(hv[q]<0){if(n>255){raw=true;break}hk[q]=v;hv[q]=n;sl[n]=q;pal[n++]=v}l=v;li=hv[q]}ix[j++]=li}
    for(let i=0;i<n;i++)hv[sl[i]]=-1;
    if(o+R*C*4+1100>d.length){const q=new Uint8Array(d.length*2+R*C*4);q.set(d);d=q}
    const p4=v=>{d[o++]=v;d[o++]=v>>>8;d[o++]=v>>>16;d[o++]=v>>>24};
    if(raw){t[k]=4;for(let r=0;r<R;r++){d.set(a.subarray(((y+r)*w+x)*4,((y+r)*w+x+C)*4),o);o+=C*4}}
    else if(n===1){if(pal[0]){t[k]=1;p4(pal[0])}}
    else{t[k]=n>16?3:2;d[o++]=n-1;for(let i=0;i<n;i++)p4(pal[i]);if(n>16){d.set(ix.subarray(0,j),o);o+=j}else for(let r=0,q=0;r<R;r++)for(let c=0;c<C;c+=2){d[o++]=ix[q]|(c+1<C?ix[q+1]<<4:0);q+=c+1<C?2:1}}
    if(t[k])e=0}
  return e?{e:1}:{t,d:d.slice(0,o),w,h}}
function wkUn(a){for(let i=0;i<a.length;i+=4){const v=a[i+3];if(v&&v<255){const k=255/v;a[i]=Math.min(255,a[i]*k+.5);a[i+1]=Math.min(255,a[i+1]*k+.5);a[i+2]=Math.min(255,a[i+2]*k+.5)}}return new Uint8ClampedArray(a.buffer,a.byteOffset,a.length)}
async function wkImg({a,bm,w,h,q},t){const c=new OffscreenCanvas(w,h),g=c.getContext('2d');if(bm){g.drawImage(bm,0,0);bm.close()}else g.putImageData(new ImageData(wkUn(a),w,h),0,0);return c.convertToBlob({type:t,quality:q})}
let wk=null,wkN=0;const wkP=new Map();
const patGen=(()=>{let g;return(...a)=>(g=g||patLib())(...a)})();
try{if(typeof OffscreenCanvas==='undefined')throw 0;const u=URL.createObjectURL(new Blob(['const PG=('+patLib+')();\n'+[wkDil,wkNot,wkSim,wkFlood,wkOut,wkRegion,wkLoop,wkGrow,wkZones,wkZip,wkUn,wkImg].map(f=>f.toString()).join('\n')+`
onmessage=async e=>{const{id,k,v}=e.data;try{const r=k==='region'?wkRegion(v):k==='loop'?wkLoop(v):k==='grow'?wkGrow(v):k==='zones'?wkZones(v):k==='zip'?wkZip(v):k==='pat'?PG(v.k,v.s,v.st,v.m):await wkImg(v,k==='jpg'?'image/jpeg':'image/png');postMessage({id,r},k==='pat'?[r.buffer]:k==='zip'?r.e?[]:[r.t.buffer,r.d.buffer]:r.L?[r.L.buffer,r.B.buffer,r.K.buffer]:r.a?[r.a.buffer]:[])}catch(x){postMessage({id,x:String(x)})}}`],{type:'text/javascript'}));
  wk=new Worker(u);wk.onmessage=e=>{const{id,r,x}=e.data,p=wkP.get(id);wkP.delete(id);if(p)x?p[1](Error(x)):p[0](r)};wk.onerror=e=>{e.preventDefault&&e.preventDefault();wk=null;for(const p of wkP.values())p[1](Error('hilo'));wkP.clear()}}catch(_){wk=null}
/* si el navegador no permite el segundo hilo, se hace aquí mismo */
function job(k,v,tr=[]){if(wk)return new Promise((ok,no)=>{wkP.set(++wkN,[ok,no]);wk.postMessage({id:wkN,k,v},tr)});
  if(k==='region')return Promise.resolve(wkRegion(v));if(k==='loop')return Promise.resolve(wkLoop(v));if(k==='grow')return Promise.resolve(wkGrow(v));if(k==='zones')return Promise.resolve(wkZones(v));if(k==='zip')return Promise.resolve(wkZip(v));if(k==='pat')return new Promise(ok=>setTimeout(()=>ok(patGen(v.k,v.s,v.st,v.m)),20));const c=mk(v.w,v.h);c.g.putImageData(new ImageData(wkUn(v.a),v.w,v.h),0,0);return new Promise(r=>c.toBlob(r,k==='jpg'?'image/jpeg':'image/png',v.q))}
/* comprime una superficie sin detener el dibujo: en el motor compatible se manda una foto del lienzo al otro hilo, sin leer píxeles aquí */
async function imgOf(k,s,q){if(SW&&wk&&window.createImageBitmap){try{const bm=await createImageBitmap(s.cv);return await job(k,{bm,w:s.w,h:s.h,q},[bm])}catch(_){}}const a=await readA(s);return job(k,{a,w:s.w,h:s.h,q},[a.buffer])}

