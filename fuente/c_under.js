/* ---------- colorear bajo la línea ----------
 El segundo hilo divide el lienzo en zonas según la tinta: cierra huecos y cada zona llega hasta la mitad de la línea.
 Con ese mapa se rellena de un toque o se pinta sin salirse de la zona donde empezó el trazo */
IC.under='M4 19c5.500-1 9-4.500 11-9.500M14 4.500l5.500 5.500-2 2L12 6.500zM4 19l2-6 4 4zM13 20h7';
const UL={pin:false,g:1,map:null,key:'',busy:null,t:0},ULG=[['Chicos',8],['Medios',20],['Grandes',44]];
const ulOn=()=>tool==='fill'&&fo.mode==='line'||UL.pin&&/brush|eraser/.test(tool);
const ulInk=()=>layers.slice(act+1).filter(L=>L.vis&&(!AN.on||L.fix||(anU().find(u=>u.l.includes(cur()))||{l:[]}).l.includes(L))&&L.op>.05&&!(L.meta&&/glo|txt/.test(L.meta.k))),ulKey=l=>l.map(L=>[L.u,L.rv,L.op,L.clip].join()).join('|')+'/'+UL.g+'/'+W+'x'+H+doc.id;
async function ulMap(l){const s=surf(W,H);let d;try{render();compose(s,full(),l,null,viewOf);d=await readA(s)}finally{kill(s)}const q=Math.max(1,Math.ceil(Math.sqrt(W*H/1.7e6)));return job('zones',{d,W,H,q,r:ULG[UL.g][1]*Math.min(W,H)/1080/2/q},[d.buffer])}
/* busca la línea: lo que haya arriba de la capa; si no hay nada, la capa actual es la línea y el color va en una debajo */
function ulSync(){if(UL.busy)return UL.busy;return UL.busy=(async()=>{try{
  await settle();let l=ulInk(),k=ulKey(l);if(l.length&&UL.map&&UL.key===k)return true;const d=doc;
  if(l.length){const m=await ulMap(l);if(d!==doc)return false;if(m.n>30&&k===ulKey(ulInk())){UL.map=m;UL.key=k;return true}if(m.n>30)return false}
  const L=cur();if(!L.vis){msg('La capa está oculta');return false}const m=await ulMap([L]);if(d!==doc||L!==cur()||S)return false;if(m.n<=30){msg('Primero dibuja la línea en esta capa o en una de arriba');return false}
  const i=act,D=layers[i-1];if(D&&D.vis&&!D.hold&&!D.meta&&!D.fx&&/^Color/.test(D.name)){act--;refreshL()}else{struct(()=>{const n=newLayer('Color');n.id=nid++;layers.splice(i,0,n);act=i});msg('El color va en la capa “Color”, debajo de tu línea')}
  UL.map=m;UL.key=ulKey(ulInk());return true}catch(_){return false}finally{UL.busy=null}})()}
const ulLater=()=>{clearTimeout(UL.t);if(ulOn())UL.t=setTimeout(()=>{if(ulOn()&&!S&&!T)ulSync()},500)};
const ulAt=q=>{const m=UL.map,x=cl(q.x/m.q|0,0,m.w-1),y=cl(q.y/m.q|0,0,m.h-1);return m.L[y*m.w+x]};
/* máscara del tamaño del lienzo con la orilla suavizada */
function ulMask(ids){const m=UL.map,{L,w,h,q}=m,I=new Set(ids);let b=[1e9,1e9,-1,-1];for(const i of I){const o=i*4;b=[Math.min(b[0],m.B[o]),Math.min(b[1],m.B[o+1]),Math.max(b[2],m.B[o+2]),Math.max(b[3],m.B[o+3])]}
  const one=I.size===1?ids[0]:-1,on=one>=0?i=>L[i]===one?1:0:i=>I.has(L[i])?1:0,a=new Uint8Array(W*H),x0=Math.max(0,b[0]*q-1),y0=Math.max(0,b[1]*q-1),x1=Math.min(W,(b[2]+1)*q+1),y1=Math.min(H,(b[3]+1)*q+1);
  if(q===1){const X0=Math.max(0,b[0]-1),X1=Math.min(W-1,b[2]+1);for(let y=y0;y<y1;y++){const u=y?-W:0,d=y<H-1?W:0;for(let x=X0;x<=X1;x++){const i=y*W+x,c=on(i),l=x?on(i-1):c,r=x<W-1?on(i+1):c,s=c*4+(l+r+on(i+u)+on(i+d));if(s)a[i]=s*255/8}}}
  else for(let y=y0;y<y1;y++){const v=cl((y+.5)/q-.5,0,h-1.001),j=v|0,t=v-j;for(let x=x0;x<x1;x++){const u=cl((x+.5)/q-.5,0,w-1.001),i=u|0,s=u-i,o=j*w+i,z=(on(o)*(1-s)+on(o+1)*s)*(1-t)+(on(o+w)*(1-s)+on(o+w+1)*s)*t;if(z>.2)a[y*W+x]=cl((z-.5)*q+.5,0,1)*255}}
  return{a,box:[x0,y0,x1,y1]}}
/* un toque rellena una zona; arrastrando se rellenan todas las que toques */
function ulDown(q){if(!okL(1))return null;const pts=[q];let on=true;return{move(z){pts.push(z)},up(){if(!on)return;heavy(async()=>{if(UL.key!==ulKey(ulInk())||!UL.map){if(!await ulSync())return}await settle();const L=okL();if(!L)return;const ids=new Set();let p=pts[0];for(const z of pts){const n=Math.max(1,Math.ceil(hyp(z.x-p.x,z.y-p.y)/(UL.map.q*2)));for(let i=0;i<=n;i++){const x=lerp(p.x,z.x,i/n),y=lerp(p.y,z.y,i/n);if(x>=0&&y>=0&&x<W&&y<H&&(pts.length<2||!ulTip({x,y})))ids.add(ulAt({x,y}))}p=z}
    if(!ids.size)return;let m=ulMask([...ids]);if(fo.exp<0){m=await job('grow',{m:m.a,r:fo.exp,W,H},[m.a.buffer]);await settle();if(!m.box)return noFill();if(!layers.includes(L))return}paintMask(L,m.a,m.box)})},cancel(){on=false}}}
/* al arrastrar, pasar sobre la línea no cuenta */
const ulTip=q=>{const m=UL.map,x=cl(q.x/m.q|0,0,m.w-1),y=cl(q.y/m.q|0,0,m.h-1);return m.K[y*m.w+x]};
/* al empezar un trazo: solo se puede pintar dentro de la zona de donde sale */
function ulClip(q){if(!UL.pin||SEL||!/brush|eraser/.test(tool))return null;if(!UL.map||UL.key!==ulKey(ulInk())){ulSync().then(k=>k&&msg('Listo: ya puedes pintar sin salirte'));msg('Revisando tu línea…');return false}
  const id=ulAt(q);if(!K.rg)K.rg=surf(W,H,2);if(K.rgK!==UL.key+id){upR(K.rg,ulMask([id]).a);K.rgK=UL.key+id}return K.rg}
const rowUL=o=>[o('Rellenar',()=>{UL.pin=false;fo.mode='line';setTool('fill');ulLater()},tool==='fill'),o('Pintar dentro',()=>{UL.pin=true;setTool('brush');ulLater()},UL.pin&&tool!=='fill'),o('Huecos: '+ULG[UL.g][0].toLowerCase(),()=>{UL.g=(UL.g+1)%3;ctxBar();ulLater();msg('Cierra huecos '+ULG[UL.g][0].toLowerCase()+' de la línea')}),o('Salir',()=>{UL.pin=false;UL.map=null;if(fo.mode==='line')fo.mode='tap';setTool('brush')})];
function ulStart(){UL.pin=false;fo.mode='line';setTool('fill');msg('Toca una zona, o arrastra para rellenar varias');ulLater()}
