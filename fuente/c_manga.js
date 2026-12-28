/* ---------- globos y líneas de acción: capas que se siguen pudiendo editar ----------
 ED = sesión abierta: L capa, m datos, old lo que había antes. Mientras está abierta se ve en vivo y al cerrar se guarda un solo paso */
let ED=null,edR=0,edF=0;
const EDP={glo:'pGlo',lin:'pLin'},EDN={glo:'Globo',lin:'Líneas de acción'},edPaint={glo:m=>gloDraw(m),lin:m=>linDraw(m)};
function edOpen(k,L,m0,pane_=1){if(ED)edEnd(true);if(k==='glo')fonts();
  if(L){act=layers.indexOf(L);ED={k,L,old:snapR(L.s,full()),m:{...L.meta}}}
  else{const n=newLayer(EDN[k]),f=layers.findIndex(l=>l.meta&&l.meta.k==='frm');n.id=nid++;/* los globos van sobre las viñetas; las líneas, debajo */
    let at=k==='glo'?Math.max(act+1,f+1):f>=0&&act>=f?f:act+1;if(k==='lin')while(at>0&&layers[at-1].meta&&/glo|txt/.test(layers[at-1].meta.k))at--;ED={k,L:n,isNew:1,m:m0,back:act,sel:!!SEL&&k==='lin'};layers.splice(at,0,n);act=at}
  if(k==='luz')ED.ob=ED.L.blend;refreshL();edNow();if(pane_)show(EDP[k]);return true}
function edNow(fast){clearTimeout(edF);edF=0;const e=ED;if(!e)return;const c=edPaint[e.k](e.m,fast===1);if(fast===1)edF=setTimeout(edNow,220);clearS(e.L.s);if(e.sel){clearS(K.tmp);up2d(K.tmp,c);pass('cut',e.L.s,full(),{A:K.tmp,E:K.sel})}else up2d(e.L.s,c);c.width=0;all()}
function edUpd(){if(!edR)edR=requestAnimationFrame(()=>{edR=0;edNow(ED&&ED.k==='luz'?1:0)})}
function edEnd(ok){const e=ED;if(!e)return;if(edR||edF){cancelAnimationFrame(edR);edR=0;if(ok)edNow();clearTimeout(edF);edF=0}ED=null;const L=e.L;LZ=null;let nb='';if(e.k==='luz'&&!e.isNew&&L.blend!==e.ob){if(ok)nb=L.blend;L.blend=e.ob}
  if(e.isNew){const i=layers.indexOf(L);layers.splice(i,1);act=Math.max(0,Math.min(e.back,layers.length-1));if(ok)struct(()=>{L.meta=e.sel?null:e.m;layers.splice(i,0,L);act=i});else{refreshL();all()}}
  else{cp(L.s,e.old,full());kill(e.old);if(ok&&JSON.stringify(e.m)!==JSON.stringify(L.meta)){const c=edPaint[e.k](e.m);clearS(K.tmp);up2d(K.tmp,c);c.width=0;commit(L,full(),K.tmp,e.m)}if(nb)struct(()=>L.blend=nb);all()}ctxBar();req()}
const locM=(m,q)=>{const D=m[0]*m[3]-m[1]*m[2]||1,x=q.x-m[4],y=q.y-m[5];return[(m[3]*x-m[2]*y)/D,(m[0]*y-m[1]*x)/D]};

/* ---------- globos ---------- */
const GT=[['ovl','Tinta'],['fin','Fino'],['spk','Grito'],['uni','Destello'],['rag','Rasgado'],['tho','Pensar'],['oct','Placa'],['box','Narración'],['dsh','Susurro'],['sof','Suave']];
let gP={y:'ovl',lw:7,c:'#000000',f:'#ffffff',tc:'#000000',ft:'Comic Neue',b:1,i:1,up:1,ts:100};
const gElip=y=>!/oct|box/.test(y);
function gloNew(x,y,w,h){const k=Math.min(W,H)/1080;return{k:'glo',...gP,lw:gP.lw*k,t:'',w,h,sd:Math.random()*1e6|0,tl:/uni|rag|sof|box|oct/.test(gP.y)?null:[w*.35,h*1.5],m:[1,0,0,1,Math.round(x),Math.round(y)]}}
/* contorno del cuerpo; si hay cola se abre hacia su punta */
function gloPts(m,k=1){const R=rngF(m.sd),w=m.w*k,h=m.h*k,a1=R()*TAU,a2=R()*TAU,a3=R()*TAU,o=[],N=200,am=m.y==='fin'||m.y==='dsh'?.6:1,
  at=t=>{const c=Math.cos(t),s=Math.sin(t),e=.86,r=1+am*(.02*Math.sin(2*t+a1)+.016*Math.sin(3*t+a2)+.007*Math.sin(7*t+a3));return[w*Math.sign(c)*Math.abs(c)**e*r,h*Math.sign(s)*Math.abs(s)**e*r]};
  const T_=m.tl&&hyp(m.tl[0]/w,m.tl[1]/h)>1.06?m.tl:null,ta=T_?Math.atan2(T_[1]/h,T_[0]/w):9,da=T_?cl(.075+.05*Math.min(w,h)/Math.max(w,h),.08,.17):0;
  for(let i=0;i<N;i++){const t=i/N*TAU;let d=Math.atan2(Math.sin(t-ta),Math.cos(t-ta));if(T_&&Math.abs(d)<da)continue;o.push([...at(t),0])}
  if(T_){const A=at(ta-da),B_=at(ta+da),dx=T_[0]-(A[0]+B_[0])/2,dy=T_[1]-(A[1]+B_[1])/2,bx=-dy*.12,by=dx*.12,q=[];const cv=(P,Q,r)=>{for(let i=1;i<12;i++){const u=r?1-i/12:i/12,v=1-u,mx=P[0]+dx*.45+bx,my=P[1]+dy*.45+by;q.push([v*v*P[0]+2*u*v*mx+u*u*Q[0],v*v*P[1]+2*u*v*my+u*u*Q[1],1])}};cv(A,T_,0);q.push([...T_,1]);cv(B_,T_,1);
    let j=0,b=9;o.forEach((p,i)=>{const t=Math.atan2(p[1]/h,p[0]/w),d=Math.atan2(Math.sin(t-(ta-da)),Math.cos(t-(ta-da)));if(d<=0&&-d<b){b=-d;j=i}});o.splice(j+1,0,...q)}
  return o}
const pathOf=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
function gloPaint(g,m){const R=rngF(m.sd+7),{w,h,lw,y}=m;g.lineJoin=g.lineCap='round';g.fillStyle=m.f;g.strokeStyle=m.c;g.lineWidth=lw;
  if(y==='ovl'){const p=gloPts(m),n=p.length,a1=R()*TAU,a2=R()*TAU;pathOf(g,p);g.fill();
    /* tinta: el grosor cambia a lo largo del trazo, como con pincel, y un segundo trazo se despega un poco */
    const th=(i,k)=>{const t=i/n*TAU;return lw*(.42+.6*(.5+.5*Math.sin(t+a1))**1.6+.28*(.5+.5*Math.sin(3*t+a2)))*k};
    for(let i=0;i<n;i++){const q=p[(i+1)%n];g.lineWidth=Math.max(.6,th(i,p[i][2]||q[2]?.62:1));g.beginPath();g.moveTo(p[i][0],p[i][1]);g.lineTo(q[0],q[1]);g.stroke()}
    if(lw>3)for(let k=0;k<2;k++){const s=R()*n|0,L=n*(.2+R()*.2)|0,e=lw*(.55+R()*.5);for(let i=0;i<L;i++){const a=p[(s+i)%n],b=p[(s+i+1)%n];if(a[2]||b[2])break;const u=1+e/hyp(a[0],a[1]);g.lineWidth=Math.max(.4,lw*.42*Math.sin(i/L*Math.PI));g.beginPath();g.moveTo(a[0]*u,a[1]*u);g.lineTo(b[0]*u,b[1]*u);g.stroke()}}}
  else if(y==='fin'||y==='dsh'){pathOf(g,gloPts(m));g.fill();if(!lw)return;g.lineWidth=lw*.55;if(y==='dsh')g.setLineDash([lw*2.6,lw*2.2]);g.stroke();g.setLineDash([])}
  else if(y==='spk'){const n=17+Math.round(6*(w+h)/900),p=[];let b=9,bi=0;const ta=m.tl?Math.atan2(m.tl[1]/h,m.tl[0]/w):0;for(let i=0;i<n;i++){const t=(i+(R()-.5)*.5)/n*TAU,r=1.12+R()**1.5*.3,u=(i+.5)/n*TAU,v=.9+R()*.07;p.push([w*Math.cos(t)*r,h*Math.sin(t)*r],[w*Math.cos(u)*v,h*Math.sin(u)*v]);const d=Math.abs(Math.atan2(Math.sin(t-ta),Math.cos(t-ta)));if(d<b){b=d;bi=i*2}}if(m.tl)p[bi]=[...m.tl];
    g.beginPath();p.forEach((q,i)=>{const z=p[(i+1)%p.length];if(!i)g.moveTo(...q);g.quadraticCurveTo((q[0]+z[0])/2*.975,(q[1]+z[1])/2*.975,z[0],z[1])});g.closePath();g.fill();if(lw){g.lineJoin='miter';g.miterLimit=9;g.stroke()}}
  else if(y==='uni'){g.save();g.scale(w,h);g.fillStyle=rg(g,0,0,1.12,[0,m.f],[.9,m.f],[1,/^#/.test(m.f)?al(m.f,0):m.f]);disc(g,0,0,1.12);g.restore();g.fillStyle=m.c;const n=Math.round(TAU*Math.sqrt((w*w+h*h)/2)/Math.max(4,lw*1.35));
    for(let i=0;i<n;i++){const t=(i+(R()-.5)*.7)/n*TAU,c=Math.cos(t),s=Math.sin(t),L=(i%2?.1:.2)+R()**2*.26,e=Math.min(w,h),x=w*c,z=h*s,l=hyp(c/w,s/h),nx=c/w/l,ny=s/h/l,k=lw*(.2+R()*.32),r=1+R()*.03;g.beginPath();g.moveTo(x*r-ny*k,z*r+nx*k);g.lineTo(x*r+ny*k,z*r-nx*k);g.lineTo(x*r+nx*L*e,z*r+ny*L*e);g.fill()}}
  else if(y==='rag'){const N=260,p=[],s=R()*99;for(let i=0;i<N;i++){const t=i/N*TAU,c=Math.cos(t),q=Math.sin(t),e=.8,r=1+.05*vn(t*7,s)+.05*vn(t*21,s+3)+.035*(R()-.5);p.push([w*Math.sign(c)*Math.abs(c)**e*r,h*Math.sign(q)*Math.abs(q)**e*r])}pathOf(g,p);g.fill();for(let i=0;i<46;i++){const q=p[R()*N|0],l=lw*(1+R()*3.2),a=Math.atan2(q[1],q[0])+1.57+(R()-.5)*.8;g.strokeStyle=m.f;g.lineWidth=lw*(.12+R()*.3);g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l);g.stroke()}
    if(m.c!==m.f&&m.f!=='#000000'&&lw){g.strokeStyle=m.c;g.lineWidth=lw*.5;pathOf(g,p);g.stroke()}}
  else if(y==='tho'){const n=9+Math.round(3*Math.max(w,h)/Math.min(w,h)),C=[];for(let i=0;i<n;i++){const t=(i+R()*.35)/n*TAU;C.push([w*.78*Math.cos(t),h*.74*Math.sin(t),Math.min(w,h)*(.3+R()*.1)])}g.fillStyle=m.c;for(const c of C)disc(g,c[0],c[1],c[2]+lw*.35);g.fillStyle=m.f;for(const c of C)disc(g,c[0],c[1],Math.max(1,c[2]-lw*.35));g.save();g.scale(w*.84,h*.8);disc(g,0,0,1);g.restore();
    if(m.tl){const a=Math.atan2(m.tl[1],m.tl[0]),L=hyp(...m.tl),e=1/hyp(Math.cos(a)/w,Math.sin(a)/h)*1.12;[[.12,.11],[.55,.07],[1,.042]].forEach(([u,r])=>{const d=e+(L-e)*u,z=Math.min(w,h)*r;if(d<e)return;g.fillStyle=m.f;disc(g,Math.cos(a)*d,Math.sin(a)*d,z);if(lw){g.lineWidth=lw*.7;g.stroke()}})}}
  else if(y==='oct'){const P=k=>{const c=Math.min(h*.62,w*.34);return[[-w-k,0],[-w+c-k*.4,-h-k],[w-c+k*.4,-h-k],[w+k,0],[w-c+k*.4,h+k],[-w+c-k*.4,h+k]]};g.lineJoin='miter';pathOf(g,P(lw*1.6));g.fill();if(lw){g.lineWidth=lw*.62;g.stroke();pathOf(g,P(-lw*.4));g.lineWidth=lw*.34;g.stroke()}}
  else if(y==='box'){g.lineJoin='miter';g.fillRect(-w,-h,w*2,h*2);if(lw){g.lineWidth=lw*.7;g.strokeRect(-w,-h,w*2,h*2)}}
  else{g.save();g.scale(w,h);g.fillStyle=rg(g,0,0,1.2,[0,m.f],[.68,m.f],[1,al(m.f,0)]);disc(g,0,0,1.2);g.restore();const n=Math.round((w+h)/Math.max(12,lw*3.4));for(let i=0;i<n;i++){const t=(i+R()*.5)/n*TAU,r=1.03+R()*.12,z=lw*(.45+R()*1.1),x=w*Math.cos(t)*r,q=h*Math.sin(t)*r;g.fillStyle=rg(g,x,q,z*2,[0,al(m.c,.28)],[1,al(m.c,0)]);disc(g,x,q,z*2);g.fillStyle=m.f;disc(g,x,q,z)}}}
/* acomoda el texto: busca el tamaño más grande que cabe dentro del globo y parte los renglones solo */
function gloFit(m){let t=m.t.trim();if(!t)return null;if(m.up)t=t.toUpperCase();const g=tmC.g,el_=gElip(m.y),k=m.y==='tho'?.86:m.y==='oct'?.74:m.y==='uni'?.86:.84,rx=m.w*k,ry=m.h*(el_?.86:.82),css=z=>`${m.i?'italic ':''}${m.b?700:400} ${z}px "${m.ft}",Figtree,sans-serif`,man=t.includes('\n'),P_=man?t.split('\n').map(l=>l.trim()):t.split(/\s+/);g.font=css(100);const wd=P_.map(s=>g.measureText(s).width/100),sp=g.measureText(' ').width/100,LH=1.1;
  const room=(y,z)=>{const a=Math.abs(y)+z*.44;return a>ry?-1:el_?2*rx*Math.sqrt(1-(a/ry)**2*.92):2*rx};
  const tryZ=z=>{if(man){const n=P_.length;for(let i=0;i<n;i++)if(wd[i]*z>room((i-(n-1)/2)*z*LH,z))return null;return P_}
    for(let n=1;n<=P_.length;n++){const o=[];let j=0,ok=true;for(let i=0;i<n&&j<P_.length;i++){const r=room((i-(n-1)/2)*z*LH,z);let s='',u=0;while(j<P_.length&&u+(s?sp:0)*z+wd[j]*z<=r){u+=(s?sp:0)*z+wd[j]*z;s+=(s?' ':'')+P_[j++]}if(!s){ok=false;break}o.push(s)}if(ok&&j===P_.length&&o.length===n)return o}return null};
  let a=4,b=m.h*1.3,best=null;for(let i=0;i<16;i++){const z=(a+b)/2,o=tryZ(z);if(o){best=[o,z];a=z}else b=z}if(!best)best=[tryZ(4)||[t],4];const z=best[1]*m.ts/100;return{L:best[0],z,css:css(z),LH}}
function gloText(g,m){const f=gloFit(m);if(!f)return;g.font=f.css;g.textAlign='center';g.textBaseline='middle';g.fillStyle=m.tc;f.L.forEach((l,i)=>g.fillText(l,0,(i-(f.L.length-1)/2)*f.z*f.LH+f.z*.03))}
function gloDraw(m){const c=mk(W,H),g=c.g;g.setTransform(...m.m);gloPaint(g,m);gloText(g,m);return c}
const gloHit=q=>layers.slice().reverse().find(L=>{if(!L.vis||L.hold||!L.meta||L.meta.k!=='glo')return false;const[x,y]=locM(L.meta.m,q);return hyp(x/L.meta.w,y/L.meta.h)<1.08});
const gloTip=(m,s)=>{if(!m.tl)return false;const[x,y]=toScr(...Object.values(mxP(m.m,{x:m.tl[0],y:m.tl[1]})));return hyp(x-s.x,y-s.y)<26};
/* con la herramienta Globo: arrastrar en blanco crea, tocar un globo lo abre, arrastrarlo lo mueve y jalar el punto cambia la cola */
function gloDown(q,s){const C=cur().meta&&cur().meta.k==='glo'&&!cur().hold?cur():null;
  if(C&&gloTip(C.meta,s)){edOpen('glo',C,null,0);return edDrag(q,s,1)}
  const L=gloHit(q);if(L)return{move(z,e){if(hyp(e.x-s.x,e.y-s.y)<7)return;act=layers.indexOf(L);SEL=null;refreshL();GX=null;if(beginT()){tdrag=startT(s);tdrag.k='m'}},up(){edOpen('glo',L)},cancel(){}};
  let on=false;return{move(z,e){if(!on&&hyp(e.x-s.x,e.y-s.y)<14)return;const w=Math.max(24,Math.abs(z.x-q.x)/2),h=Math.max(20,Math.abs(z.y-q.y)/2);if(!on){on=edOpen('glo',null,gloNew(0,0,w,h),0);if(!on){GX=null;return}}ED.m={...ED.m,w,h,tl:ED.m.tl&&[w*.35,h*1.5],m:[1,0,0,1,(q.x+z.x)/2,(q.y+z.y)/2]};edUpd()},
    up(){if(on)show('pGlo');else{const w=Math.min(W,H)*.2;edOpen('glo',null,gloNew(cl(q.x,w,W-w),cl(q.y,w,H-w),w,w*.78))}},cancel(){if(on)edEnd(false)}}}
/* gestos sobre el lienzo mientras el panel está abierto */
function edDrag(q,s,solo){const m=ED.m;let ch=false;if(m.k==='luz')return luzDrag(q,s);
  if(m.k==='glo'){if(solo||gloTip(m,s))return{move(z){ch=true;ED.m={...ED.m,tl:locM(m.m,z)};edUpd()},up(){if(solo)edEnd(true)},cancel(){if(solo)edEnd(false)}};
    const[x,y]=locM(m.m,q);if(hyp(x/m.w,y/m.h)<1.05)return{move(z){const a=[...m.m];a[4]+=z.x-q.x;a[5]+=z.y-q.y;ED.m={...ED.m,m:a};edUpd()},up(){},cancel(){}};return null}
  const y=m.y,o=q;q={};[q.x,q.y]=locM(m.m,o);return{move(z_){const z={};[z.x,z.y]=locM(m.m,z_);ch=true;if(/vel|llu/.test(y)){if(hyp(z.x-q.x,z.y-q.y)>12)ED.m={...ED.m,an:Math.round(Math.atan2(z.y-q.y,z.x-q.x)*360/TAU)}}else ED.m={...ED.m,x:z.x,y0:z.y};edUpd()},up(){if(!ch&&!/vel|llu/.test(y)){ED.m={...ED.m,x:q.x,y0:q.y};edNow()}},cancel(){}}}
function gloPane(){if(!ED||ED.k!=='glo')return show(null);const m=()=>ED.m,set=o=>{ED.m={...ED.m,...o};for(const k in o)if(k in gP)gP[k]=k==='lw'?o[k]/(Math.min(W,H)/1080):o[k];edUpd()},d=pane('Globo',`<textarea id="tt" rows="2" placeholder="¿Qué dice?" aria-label="Texto del globo">${esc(m().t)}</textarea><div class="gt" id="gt"></div>`);
  $('tt').oninput=e=>{set({t:e.target.value});ftG()};const ftG=()=>{const f=`700 40px "${ED.m.ft}"`;if(document.fonts&&!document.fonts.check(f))document.fonts.load(f,ED.m.t||'A').then(()=>ED&&edUpd(),()=>0)};ftG();
  for(const[y,n]of GT){const b=document.createElement('button'),c=mk(104,76),q={...ED.m,y,w:34,h:23,lw:4,tl:/uni|rag|sof|box|oct/.test(y)?null:[14,35],f:y==='rag'?'#000000':'#ffffff',c:'#000000'};b.className=y===m().y?'on':'';b.setAttribute('aria-label',n);c.g.fillStyle=y==='sof'?'#8f8f97':'#e9e9ec';c.g.fillRect(0,0,104,76);c.g.translate(52,34);gloPaint(c.g,q);b.append(c,n);b.onclick=()=>{const o={y};if(y==='rag'&&m().f==='#ffffff'){o.f='#000000';o.tc='#ffffff'}else if(m().y==='rag'&&m().f==='#000000'){o.f='#ffffff';o.tc='#000000'}o.tl=/uni|rag|sof|box|oct/.test(y)?null:m().tl||[m().w*.35,m().h*1.5];set(o);show('pGlo')};$('gt').append(b)}
  slide(d,'Línea',0,40,Math.round(m().lw),v=>set({lw:v}),v=>v||'Sin',()=>0);slide(d,'Tamaño de letra',40,170,m().ts,v=>set({ts:v}),v=>v+'%',()=>0);
  const f=el(`<div class="seg fts" id="tf">${FT.map(([f,n])=>`<button data-v="${f}" class="${f===m().ft?'on':''}" style="font-family:'${f}',Figtree,sans-serif">${n}</button>`).join('')}</div><div class="seg" id="ga" style="margin-top:7px">${[['up','MAYÚSCULAS',m().up],['b','Negrita',m().b],['i','Cursiva',m().i],['tl','Cola',m().tl],['neg','Negro con letra blanca',m().f==='#000000'],['sd','Otra forma',0]].map(([k,t,o])=>`<button data-v="${k}" class="${o?'on':''}">${t}</button>`).join('')}</div><p class="why">${m().tl?'Jala el punto naranja para mover la cola. ':''}Arrastra el globo para acomodarlo.</p><div class="seg" style="margin-top:8px"><button id="tn">Cancelar</button><button id="ty" class="on">Listo</button></div>`);d.append(f);
  onSeg('tf',v=>{set({ft:v});ftG();show('pGlo')});onSeg('ga',v=>{const M=m();if(v==='sd')return set({sd:Math.random()*1e6|0});if(v==='tl')set({tl:M.tl?null:[M.w*.35,M.h*1.5]});else if(v==='neg')set(M.f==='#000000'?{f:'#ffffff',tc:'#000000',c:'#000000'}:{f:'#000000',tc:'#ffffff',c:M.y==='rag'?'#000000':'#ffffff'});else set({[v]:M[v]?0:1});show('pGlo')});
  $('tn').onclick=()=>{edEnd(false);show(null)};$('ty').onclick=()=>show(null)}

/* ---------- líneas de acción ---------- */
const LT=[['foc','Foco'],['imp','Impacto'],['vel','Velocidad'],['cur','Curvas'],['llu','Verticales'],['neg','Fondo negro']];
let lP={y:'foc',n:55,w:45,r:38,ir:50,an:0,c:'#000000'};
function linOpen(){const L=cur();if(L.meta&&L.meta.k==='lin'&&!L.hold)return edOpen('lin',L);if(edOpen('lin',null,{k:'lin',...lP,x:W/2,y0:H/2,sc:1,cw:W,ch:H,m:[1,0,0,1,0,0],sd:Math.random()*1e6|0}))msg('Arrastra en el lienzo para mover el centro o girarlas')}
/* huso: línea afilada en las dos puntas; k = dónde está lo más grueso */
const huso=(g,ax,ay,bx,by,w,k=.5)=>{const dx=bx-ax,dy=by-ay,l=hyp(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w,mx=ax+dx*k,my=ay+dy*k;g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(ax+dx*k*.5+nx*.8,ay+dy*k*.5+ny*.8,mx+nx,my+ny);g.quadraticCurveTo(mx+dx*(1-k)*.5+nx*.8,my+dy*(1-k)*.5+ny*.8,bx,by);g.quadraticCurveTo(mx+dx*(1-k)*.5-nx*.8,my+dy*(1-k)*.5-ny*.8,mx-nx,my-ny);g.quadraticCurveTo(ax+dx*k*.5-nx*.8,ay+dy*k*.5-ny*.8,ax,ay);g.fill()};
function linPaint(g,m,W_,H_){const R=rngF(m.sd),S=Math.min(W_,H_),X=m.x,Y=m.y0,far=hyp(W_,H_)*1.05,r0=S*.5*m.r/50*m.sc,ir=m.ir/100,wk=S*.00012*m.w*m.sc,n=Math.round(24+m.n*4.2),s1=R()*99,cu=t=>.5+.5*vn(t,s1);g.fillStyle=m.c;
  const an=m.an*TAU/360,dens=a=>cu(a*7/TAU*3)*.75+cu(a*19/TAU*3+40)*.45;
  if(m.y==='foc'||m.y==='neg'){const N=m.y==='neg';if(N){g.fillRect(0,0,W_,H_);g.globalCompositeOperation='destination-out'}
    for(let i=0;i<n*1.5;i++){const a=(i+(R()-.5)*(.5+ir*2.2))/(n*1.5)*TAU,d=dens(a);if(R()>.35+d*(1.25-ir*.4))continue;const c=Math.cos(a),s=Math.sin(a),j=1+(R()**1.6)*ir*1.15-ir*.12,h=wk*(R()<.6?.35+R()*.5:1+R()*2.6)*(.5+d);
      if(N){const l=r0*(.8+R()**2.2*2.6*(.4+ir));if(R()<.5)huso(g,X+c*r0*.2,Y+s*r0*.2,X+c*l,Y+s*l,h*.9+r0*.012,.3)}else{const x=X+c*r0*j,y=Y+s*r0*j,e=far/(r0*j+1);g.beginPath();g.moveTo(x,y);g.lineTo(X+c*far-s*h*Math.min(e,9),Y+s*far+c*h*Math.min(e,9));g.lineTo(X+c*far+s*h*Math.min(e,9),Y+s*far-c*h*Math.min(e,9));g.fill()}}
    if(N){g.save();g.translate(X,Y);g.beginPath();for(let i=0;i<90;i++){const a=i/90*TAU,r=r0*(.55+.08*vn(i*.7,s1)+(i%2)*.07*ir);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.restore();g.globalCompositeOperation='source-over'}}
  else if(m.y==='imp'){for(let i=0;i<n*2.1;i++){const a=R()*TAU,d=dens(a);if(R()>.25+d)continue;const c=Math.cos(a),s=Math.sin(a),q=r0*(.96+R()**2*ir*1.5),l=q+r0*(.12+R()**2.4*(1.1+ir*2.6)*(.4+d)),h=wk*(.4+R()**2*2.4)*(.5+d);huso(g,X+c*q,Y+s*q,X+c*l,Y+s*l,h,.16+R()*.2)}
    for(let i=0;i<n*.32;i++){const a=R()*TAU,l=r0*(1.05+R()*1.9),z=wk*(.5+R()**3*5.5),x=X+Math.cos(a)*l,y=Y+Math.sin(a)*l;g.beginPath();for(let k=0;k<7;k++){const b=k/7*TAU,q=z*(.55+R()*.75);g.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}g.fill()}}
  else if(m.y==='cur'){for(let i=0;i<n*1.25;i++){const u=R(),r=r0*.6+(far-r0*.6)*u**1.15,a=R()*TAU,L=(.25+R()*1.1)*(.5+ir),h=wk*(.35+R()**2*2.6)*(.5+cu(r/S*14));const k=18;g.beginPath();for(let j=0;j<=k;j++){const t=j/k,b=a+L*t,q=r+h*Math.sin(t*Math.PI);g.lineTo(X+Math.cos(b)*q,Y+Math.sin(b)*q*.92)}for(let j=k;j>=0;j--){const t=j/k,b=a+L*t,q=r-h*Math.sin(t*Math.PI);g.lineTo(X+Math.cos(b)*q,Y+Math.sin(b)*q*.92)}g.fill()}}
  else{const V=m.y==='llu',c=Math.cos(V?an+TAU/4:an),s=Math.sin(V?an+TAU/4:an),cx=W_/2,cy=H_/2;for(let i=0;i<n*1.7;i++){const v=(R()-.5)*far,d=cu(v/S*9)*.8+cu(v/S*31)*.5;if(R()>.18+d)continue;if(!V&&Math.abs(v)<r0*.9*R())continue;const h=wk*(.35+R()**2.2*3)*(.4+d);
      let a,b;if(V){a=-far*.52;b=a+far*(.12+R()**1.4*.62*(.55+ir)*(1.35-m.r/100));g.beginPath();g.moveTo(cx+c*a-s*(v-h),cy+s*a+c*(v-h));g.lineTo(cx+c*a-s*(v+h),cy+s*a+c*(v+h));g.lineTo(cx+c*b-s*v,cy+s*b+c*v);g.fill()}
      else{const L=far*(.18+R()*.7);a=(R()-.5)*(far-L*.4)-L/2;b=a+L;huso(g,cx+c*a-s*v,cy+s*a+c*v,cx+c*b-s*v,cy+s*b+c*v,h,.2+R()*.55)}}}}
/* se pintan en su propio espacio y con su recorte: al girar o achicar la capa quedan igual que en la vista previa */
function linDraw(m){const c=mk(W,H),a=mk(m.cw,m.ch);linPaint(a.g,m,m.cw,m.ch);c.g.imageSmoothingQuality='high';c.g.setTransform(...m.m);c.g.drawImage(a,0,0);a.width=0;return c}
function linPane(){if(!ED||ED.k!=='lin')return show(null);const m=()=>ED.m,set=o=>{ED.m={...ED.m,...o};for(const k in o)if(k in lP)lP[k]=o[k];edUpd()},d=pane('Líneas de acción','<div class="gt" id="gt"></div>');
  for(const[y,n]of LT){const b=document.createElement('button'),c=mk(104,76);b.className=y===m().y?'on':'';b.setAttribute('aria-label',n);const c1=mk(104,76);linPaint(c1.g,{...ED.m,y,x:52,y0:38,n:22,w:150,r:y==='llu'?20:34,ir:50,an:0,sd:5,c:'#000000',sc:1},104,76);c.g.fillStyle='#fff';c.g.fillRect(0,0,104,76);c.g.drawImage(c1,0,0);b.append(c,n);b.onclick=()=>{set({y});show('pLin')};$('gt').append(b)}
  const y=m().y;slide(d,'Cantidad',0,100,m().n,v=>set({n:v}),v=>v,()=>0);slide(d,'Grosor',5,150,m().w,v=>set({w:v}),v=>v,()=>0);slide(d,y==='llu'?'Más cortas':y==='vel'?'Claro al centro':'Centro libre',0,100,m().r,v=>set({r:v}),v=>v,()=>0);slide(d,'Irregular',0,100,m().ir,v=>set({ir:v}),v=>v,()=>0);if(/vel|llu/.test(y))slide(d,'Ángulo',-180,180,m().an,v=>set({an:v}),v=>v+'°',()=>0);
  const cs=[...new Set(['#000000','#ffffff',col])];d.append(el(`<div class="seg" id="lc">${cs.map(c=>`<button data-v="${c}" class="${c===m().c?'on':''}">${c==='#000000'?'Negras':c==='#ffffff'?'Blancas':'Color actual'}</button>`).join('')}<button data-v="sd">Otra variación</button></div><p class="why">${ED.sel?'Solo llenan la selección. ':''}Arrastra en el lienzo para ${/vel|llu/.test(y)?'girarlas':'mover el centro'}.</p><div class="seg" style="margin-top:8px"><button id="tn">Cancelar</button><button id="ty" class="on">Listo</button></div>`));
  onSeg('lc',v=>{if(v==='sd')return set({sd:Math.random()*1e6|0});set({c:v});show('pLin')});$('tn').onclick=()=>{edEnd(false);show(null)};$('ty').onclick=()=>show(null)}
/* punto naranja de la cola */
function drawTip(){if(T)return;const L=ED?ED.L:cur(),m=ED?ED.m:L.meta;if(!m||m.k!=='glo'||!m.tl)return;const q=mxP(m.m,{x:m.tl[0],y:m.tl[1]}),[x,y]=toScr(q.x,q.y);og.beginPath();og.arc(x,y,9,0,TAU);og.fillStyle='#ff8552';og.fill();og.lineWidth=2.5;og.strokeStyle='#fff';og.stroke()}
