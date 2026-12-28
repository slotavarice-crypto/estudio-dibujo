/* ---------- capas sin límite ----------
 Mientras quepan, todas las capas viven en la GPU como siempre. Al pasar de lo que aguanta el teléfono:
 · las que no se usan se comprimen en memoria (L.zp) y sueltan su superficie (L.s_); L.s las despierta sola
 · lo que está debajo de la capa actual es una sola imagen (mem.P) y lo de arriba otra (mem.A), así dibujar cuesta lo mismo con 5 que con 200 */
const E0={e:1},mem={nb:0,P:null,A:[],nd:new Set(),pool:[],buf:null,run:false,t:0};let MT=0;
const MPX=Math.max(32e6,Math.min(8,navigator.deviceMemory||4)*8e6);
const memNB=()=>mem.nb||Math.max(2,Math.floor(MPX/(W*H))),memOn=()=>layers.length>memNB();
function unzip(z,s){clearS(s);if(z.e)return;const T=64,{w,h,t,d}=z,tw=Math.ceil(w/T);if(!mem.buf||mem.buf.length<w*T)mem.buf=new Uint32Array(w*T);const B=mem.buf,b8=new Uint8Array(B.buffer),pal=new Uint32Array(256),u4=o=>(d[o]|d[o+1]<<8|d[o+2]<<16|d[o+3]<<24)>>>0;let o=0;
  if(!SW){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.tex)}
  for(let y=0,k=0;y<h;y+=T){const R=Math.min(T,h-y);let any=0;for(let i=0;i<tw;i++)any|=t[k+i];if(!any){k+=tw;continue}
    for(let x=0;x<w;x+=T,k++){const C=Math.min(T,w-x),f=t[k];
      if(f<2){const v=f?u4(o):0;o+=f?4:0;for(let r=0;r<R;r++)B.fill(v,r*w+x,r*w+x+C)}
      else if(f===4)for(let r=0;r<R;r++){b8.set(d.subarray(o,o+C*4),(r*w+x)*4);o+=C*4}
      else{const n=d[o++]+1;for(let i=0;i<n;i++,o+=4)pal[i]=u4(o);if(f===3)for(let r=0;r<R;r++){let p=r*w+x;for(let c=0;c<C;c++)B[p++]=pal[d[o++]]}
        else for(let r=0;r<R;r++){let p=r*w+x;for(let c=0;c<C;c+=2){const v=d[o++];B[p++]=pal[v&15];if(c+1<C)B[p++]=pal[v>>4]}}}}
    if(SW)s.g.putImageData(new ImageData(new Uint8ClampedArray(B.buffer,0,w*R*4),w,R),0,y);else gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,w,R,gl.RGBA,gl.UNSIGNED_BYTE,b8.subarray(0,w*R*4))}}
const rawSW=s=>new Uint8Array(s.g.getImageData(0,0,s.w,s.h).data.buffer);
async function memZip(s){const w=s.w,h=s.h,a=SW?rawSW(s):await readA(s);return job('zip',{a,w,h},[a.buffer])}
const memZipS=s=>wkZip({a:SW?rawSW(s):read(s),w:s.w,h:s.h});
function wake(L){const s=surf(W,H);if(L.zp&&!L.zp.e)unzip(L.zp,s);L.zp=null;L.s_=s;memLater();/* si se abren muchas de golpe, se guarda de una vez la que lleva más sin usarse */if(memOn()){const a=memAw();if(a.length>memNB()+5){const c=a.filter(x=>x!==L&&(x.N||!memHot(x))).sort((x,y)=>x.tu-y.tu)[0];if(c)memPackS(c)}}}
/* ver una capa sin despertarla: se abre en una superficie prestada (hay 3 y se van turnando). Solo para leer */
function look(L){if(L.s_||!L.zp)return L.s_||L.s;const q=mem.pool;let i=q.findIndex(e=>e.z===L.zp),e;if(i>=0){e=q.splice(i,1)[0];q.push(e);return e.s}
  if(q.length>2)e=q.shift();else e={s:surf(W,H)};unzip(L.zp,e.s);e.z=L.zp;q.push(e);return e.s}
const memHot=L=>L===cur()||L.fx||L.em||(T&&T.g&&T.g.includes(L))||[S,VE,ED,TX].some(o=>o&&o.L===L);
const memAw=()=>[...lib,...mem.nd].filter(L=>L.s_);
async function memPack(L){const s=L.s_,r=L.rv,t=L.tu,z=await memZip(s);if(lost||L.s_!==s||L.rv!==r||L.tu!==t||!L.N&&memHot(L))return false;L.zp=z;L.s_=null;kill(s);return true}
function memPackS(L){const s=L.s_;if(!s)return;L.zp=memZipS(s);L.s_=null;kill(s)}
/* para recorridos que tocan todas las capas: no dejar que se junten */
const memTidy=L=>{if(memAw().length>memNB())memPackS(L)};
const memLater=()=>{clearTimeout(mem.t);mem.t=setTimeout(memTick,700)};
async function memTick(){if(mem.run||lost||!K)return;mem.run=true;try{
  for(const n of mem.nd)if(!memOn()||!n.L.every(L=>layers.includes(L))||n.k!==n.L.map(memK).join()){kill(n.s_);mem.nd.delete(n);for(const L of n.L)if(L.nd===n)L.nd=null}
  if(!memOn()){memDrop();return}
  for(let i=0;i<400;i++){while(S||P.size||T)await new Promise(r=>setTimeout(r,250));if(lost||!K)return;const a=memAw();if(a.length<=memNB())break;
    const c=a.filter(L=>L.N||!memHot(L)).sort((x,y)=>x.tu-y.tu)[0];if(!c)break;const d=doc;if(!await memPack(c))c.tu=++MT;if(d!==doc)return;await new Promise(r=>setTimeout(r,0))}
  }catch(_){}finally{mem.run=false}}
const memDrop=()=>{if(mem.P)kill(mem.P.s);for(const a of mem.A)kill(a.s);for(const e of mem.pool)kill(e.s);mem.P=null;mem.A=[];mem.pool=[]};
/* dead = la GPU ya se perdió: no hay nada que soltar */
function memReset(dead){clearTimeout(mem.t);if(!dead){memDrop();for(const n of mem.nd)kill(n.s_)}mem.P=null;mem.A=[];mem.pool=[];mem.nd.clear()}
/* huella de una capa: si no cambia, la imagen unida sigue sirviendo */
const bsL=L=>L.clip?baseOf(layers.indexOf(L)):null,memK=L=>{const b=bsL(L);return[L.u,L.rv,L.op,L.blend,L.clip,L.vis,L.fx&&L.dn+'.'+L.vo,b?[b.u,b.rv,b.op,b.vis]:''].join('/')};
/* grupos de 8 capas normales seguidas ya unidas: cambiar de capa no obliga a abrir todas otra vez */
const NG=8;
function memNode(l,i){const n0=l[i].nd,ok=n=>n&&mem.nd.has(n)&&n.L.every((L,j)=>l[i+j]===L)&&n.k===n.L.map(memK).join();if(ok(n0))return n0;
  const g=l.slice(i,i+NG);if(g.length<NG||g[0].clip||g.some(L=>L.vis&&BI[L.blend]!==0||L.fx||L.nd&&L.nd!==n0&&mem.nd.has(L.nd))||g.filter(L=>!L.s_).length<NG/2)return null;
  if(n0){kill(n0.s_);mem.nd.delete(n0)}const n={N:1,L:g,k:g.map(memK).join(),s_:surf(W,H),zp:null,tu:++MT,rv:0,op:1,blend:'source-over',vis:true,clip:false,get s(){return this.s_}};
  clearS(n.s_);for(const L of g){drawL(n.s_,full(),L,bsL(L),viewOf);L.nd=n}mem.nd.add(n);return n}
function memDraw(d,l){for(let i=0;i<l.length;){const n=memNode(l,i);if(n){drawL(d,full(),n,null,look);if(n.s_&&memAw().length>memNB()+3)memPackS(n);i+=NG}else{drawL(d,full(),l[i],bsL(l[i]),viewOf);i++}}memLater()}
/* todo lo que va debajo de la capa n, ya con el papel */
function memBelow(n){const l=layers.slice(0,n),k=[String(paper),...l.map(memK)],P_=mem.P;if(P_&&P_.k.length<=k.length&&P_.k.every((x,i)=>x===k[i])){if(P_.k.length<k.length){memDraw(P_.s,l.slice(P_.k.length-1));P_.k=k}return P_.s}
  const s=P_?P_.s:surf(W,H);pass('col',s,full(),{c:paper?[...rg3(paper),1]:null});memDraw(s,l);mem.P={s,k};return s}
/* lo que va encima: tramos normales unidos; las que se mezclan de otro modo, o se recortan con lo que estás dibujando, van sueltas */
function memAbove(lo,hi,top){const it=[],old=mem.A,nw=[];let run=[];
  const end=()=>{if(!run.length)return;const l=run,k=l.map(memK);run=[];let a=old.find(a=>a.k.join()===k.join());
    if(!a){const q=old.find(a=>a.k.length<k.length&&!nw.includes(a)&&a.k.every((x,i)=>x===k[k.length-a.k.length+i])),s=surf(W,H);clearS(s);memDraw(s,q?l.slice(0,l.length-q.k.length):l);if(q)drawL(s,full(),{op:1,blend:'source-over',vis:true,s:q.s},null,L=>L.s);a={s,k}}
    nw.push(a);it.push([{op:1,blend:'source-over',vis:true,s:a.s,mg:1},null])};
  for(let i=hi+1;i<layers.length;i++){const L=layers[i];if(!L.vis)continue;const b=bsL(L),j=b?layers.indexOf(b):-1;if(BI[L.blend]!==0||j>=lo&&j<=hi){end();if(!L.s_&&!(L.zp&&L.zp.e)&&it.length<memNB()-1)L.s;it.push([L,b&&j>=lo&&j<=hi&&top?top:b])}else run.push(L)}
  end();for(const a of old)if(!nw.includes(a))kill(a.s);mem.A=nw;return it}
function memRender(d,r,g,px){let lo=act,hi=act;if(g){const q=g.map(L=>layers.indexOf(L));lo=Math.min(...q);hi=Math.max(...q)}else cur().s;
  const b=memBelow(lo),it=memAbove(lo,hi,px),v=L=>L===px?K.av:L.mg?L.s:viewOf(L);cp(d,b,r);if(px)drawL(d,r,px,null,v);else drawL(d,r,cur(),bsL(cur()),v);for(const[L,c]of it)drawL(d,r,L,c,v)}
