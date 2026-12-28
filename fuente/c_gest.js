/* ---------- gestos ---------- */
const P=new Map();let G=null,lp=0,down0=null,space=false,tdrag=null;
const loc=e=>{const r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
const gs=()=>{const a=[...P.values()];if(a.length<2)return{x:a[0].x,y:a[0].y,d:1,a:0,n:1};const[p,q]=a;return{x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(10,hyp(p.x-q.x,p.y-q.y)),a:Math.atan2(q.y-p.y,q.x-p.x),n:2}};
let hd=0;
/* rapidez (px por ms) → 1 lento y grueso … 0 rápido y fino */
const velP=v=>velo?.16+.84*Math.exp(-Math.max(0,v-.18)*velo*.22):1;
const pr=e=>press&&e.pointerType==='pen'?cl(e.pressure||.5,.02,1):1;
/* dedo quieto: toma el color de ahí. El puntito que alcanzó a pintarse se quita antes de leer */
function armPick(e,q,s){clearTimeout(lp);if(!eye||e.pointerType==='mouse')return;lp=setTimeout(()=>{if(S){if(S.scr>7||S.mode&&S.mode!=='wet')return;cancel()}else if(down0)down0=null;else return;clearTimeout(hd);if(need){const n=need;need=null;render(n)}try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}pick(q,s)},430)}
stage.addEventListener('pointerdown',e=>{
  e.preventDefault();if(AN.pl>=0){anStop();return}
  /* con un globo o unas líneas abiertas, el dedo los acomoda sin cerrar el panel */
  if(ED&&!P.size&&!(e.button>0)){const s=loc(e),q=toDoc(s.x,s.y),h=edDrag(q,s);if(h){try{stage.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,s);GX=h;return}}
  if(open_&&open_!=='pFilt'&&!(open_==='pLayer'&&big.matches)){const w=TX||ED;show(null);if(w||T)return}
  try{stage.setPointerCapture(e.pointerId)}catch(_){}
  const s=loc(e),q=toDoc(s.x,s.y);
  if(e.pointerType==='pen'&&!penSeen){penSeen=true;onlyPen=true;msg('Lápiz detectado: el dedo ahora mueve el lienzo')}
  if(e.pointerType==='touch'&&S&&S.pen)return;
  P.set(e.pointerId,s);
  if(P.size>1){clearTimeout(lp);clearTimeout(hd);
    if(GX){GX.cancel();GX=null}
    if(S){if(S.scr>40&&!S.grad){P.delete(e.pointerId);return}cancel()}
    if(tdrag&&tdrag.mv&&tdrag.d<26&&T){T.q=tdrag.q0;T.ang=tdrag.a0;mvT()}
    las=null;tdrag=null;picking=null;pvd=null;
    if(!G)G={t:performance.now(),max:2,mv:false,obj:!!T&&(T.foto||[...P.values()].some(nearT))};G.max=Math.max(G.max,P.size);G.p=G.o=gs();G.g0=G.rs=null;return}
  hover=null;lastUp=performance.now();
  if(F||wait||lost)return;
  if(e.button>0||space||tool==='hand'||(onlyPen&&e.pointerType==='touch'&&!T)){G={t:0,max:1,mv:true,p:gs()};return}
  if(T){tdrag=startT(s);return}
  if(pvm){let m=1e9;for(const v of GH()){const[a,b]=toScr(v.x,v.y),d=hyp(a-s.x,b-s.y);if(d<m){m=d;pvd={v,s}}}return}
  if(tool==='move'){grabAt(q,e.pointerId);return}
  if(tool==='vec'||tool==='text'||tool==='panel'||tool==='glo'){GX=(tool==='vec'?veDown:tool==='text'?txDown:tool==='glo'?gloDown:pdDown)(q,s);return}
  if(tool==='pick'||e.altKey){pick(q,s);return}
  if(tool==='fill'&&fo.mode==='line'){GX=ulDown(q);return}
  if(tool==='fill'||tool==='lasso'){const m=tool==='fill'?fo.mode:so.mode;
    if(m==='tap'||m==='wand'){down0={q,m,s};if(m==='tap')armPick(e,q,s)}
    else if(m==='grad'){if(okL()){cp(K.av,cur().s,full());S={grad:true,live:true,L:cur(),op:fl.o/100,a:q,e:q,scr:0,ls:s,in:[]}}}
    else{las=[q];las.kind=m}return}
  if(tool==='brush'&&br().luz){GX=lzPaintZone(q);return}
  begin(q,B[bi].vel&&tool==='brush'?velP(.5)*pr(e):pr(e));if(!S)return;S.scr=0;S.lt=e.timeStamp;S.am=0;S.v=.5;S.hx=s;S.ls=s;S.pen=e.pointerType==='pen';S.fp=s;
  if(tool==='brush'||S.mode==='wet')armPick(e,q,s);
});
stage.addEventListener('pointermove',e=>{
  const s=loc(e);
  if(!P.has(e.pointerId)){if(e.pointerType!=='touch'&&1){hover=s;req()}return}
  P.set(e.pointerId,s);
  if(G){const n=gs(),o=G.p;if(n.n!==o.n){G.p=n;G.g0=null;return}
    if(G.rs){if(n.n<2&&hyp(n.x-G.rs.x,n.y-G.rs.y)<16||n.n>1&&hyp(n.x-G.rs.x,n.y-G.rs.y)<5&&Math.abs(n.d-G.rs.d)<8){G.p=n;return}G.rs=null;G.g0=null;G.p=n;return}
    if(!G.mv){if(hyp(n.x-G.o.x,n.y-G.o.y)<10&&Math.abs(n.d-G.o.d)<14)return;G.mv=true;G.p=n;return}
    const k=n.d/o.d,da=n.a-o.a;
    if(T&&G.obj)pinchT(G,n);
    else if(!lockV){const x=V.x-o.x,y=V.y-o.y,c=Math.cos(da)*k,i=Math.sin(da)*k;V.x=n.x+x*c-y*i;V.y=n.y+x*i+y*c;V.s=cl(V.s*k,.05,40);V.r+=da;touched=true;place();if(n.n===2&&Math.abs(Math.log(n.d/G.o.d))>.02)msg(Math.round(V.s*(devicePixelRatio||1)*100)+'%')}
    G.p=n;return}
  const q=toDoc(s.x,s.y);
  if(picking){pick(q,s);return}
  if(GX){GX.move(q,s);return}
  if(tdrag){moveT(tdrag,s);return}
  if(pvd){const d=vec(s.x-pvd.s.x,s.y-pvd.s.y);pvd.v.x+=d.x;pvd.v.y+=d.y;if(RU&&pvd.v===RU.c)for(const p of[RU.a,RU.b]){p.x+=d.x;p.y+=d.y}pvd.s=s;req();return}
  if(down0&&hyp(s.x-down0.s.x,s.y-down0.s.y)>9)clearTimeout(lp);
  if(las){las.push(q);req();return}
  if(S&&S.grad){S.e=q;S.scr+=1;if(hyp(s.x-S.ls.x,s.y-S.ls.y)>6||S.moved){S.moved=true;S.stale=true;req()}return}
  if(S){S.fp=s;
    const free=S.shape==='free',c=free&&e.getCoalescedEvents?e.getCoalescedEvents():[];
    for(const v of c.length?c:[e]){const z=loc(v),m=hyp(z.x-S.ls.x,z.y-S.ls.y);S.scr+=m;S.am+=m;S.ls=z;
      const dt=v.timeStamp-S.lt;if(dt>=3){S.v+=(S.am/Math.min(dt,80)-S.v)*(1-Math.exp(-dt/(S.b.in||55)));S.lt=v.timeStamp;S.am=0}
      S.in.push([toDoc(z.x,z.y),S.b.vel?velP(S.v)*(v.pointerType==='pen'?.35+.65*pr(v):1):pr(v)])}
    if(hold&&free&&!S.pz&&!S.snap&&hyp(s.x-S.hx.x,s.y-S.hx.y)>5){S.hx=s;clearTimeout(hd);if(S.scr>60)hd=setTimeout(()=>{if(S&&!S.grad){pump(S);snapShape()}},620)}
    kick()}
});
/* El sistema interrumpe el toque al tomar captura, bajar avisos, etc.: eso nunca debe borrar ni deshacer */
function halt(){clearTimeout(lp);clearTimeout(hd);P.clear();if(GX){GX.cancel();GX=null}if(T&&(tdrag&&tdrag.mv||G&&G.obj&&G.mv))tsave();G=null;if(S)(S.scr>6?finish:cancel)();las=tdrag=picking=down0=pvd=null;req()}
/* si el lienzo quedó casi derecho, se endereza solo */
function level(){const q=Math.round(V.r/(TAU/4))*TAU/4,d=V.r-q;if(!d||Math.abs(d)>.075)return;const c=[stage.clientWidth/2,stage.clientHeight/2],p=toDoc(...c);V.r=q;const[x,y]=toScr(p.x,p.y);V.x+=c[0]-x;V.y+=c[1]-y;place()}
function up(e){
  if(!P.has(e.pointerId))return;if(e.type==='pointercancel')return halt();P.delete(e.pointerId);clearTimeout(lp);clearTimeout(hd);lastUp=performance.now();
  /* al levantar un dedo se vuelve a medir desde cero, y el que queda no mueve nada hasta que se arrastre a propósito */
  if(G){if(P.size){G.p=gs();G.g0=null;G.rs=G.p;return}const g=G;G=null;if(g.mv&&!g.obj)level();if(T&&g.obj&&g.mv)tsave();if(g.max>1&&g.max<4&&!g.mv&&performance.now()-g.t<300)g.max===2?undo():redo();return}
  if(picking){picking=null;used();if(tool==='pick')setTool('brush');req()}
  else if(pvd)pvd=null;
  else if(GX){const g=GX,z=loc(e);GX=null;g.up(toDoc(z.x,z.y),z)}
  else if(tdrag){const d=tdrag;tdrag=null;if(d.mv)tsave();else if(d.k==='o'&&grab==='obj'&&T.auto){endT(true,1);grabAt(toDoc(d.s0.x,d.s0.y),e.pointerId)}}
  else if(las)endLasso();
  else if(down0){const d=down0;down0=null;d.m==='wand'?wand(d.q):bucket(d.q)}
  else if(S)finish();
}
addEventListener('blur',()=>{if(P.size)halt()});
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('pointerleave',()=>{hover=null;req()});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{e.preventDefault();const s=loc(e),k=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),n=cl(V.s*k,.05,40)/V.s;V.x=s.x+(V.x-s.x)*n;V.y=s.y+(V.y-s.y)*n;V.s*=n;touched=true;place()},{passive:false});
for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());

