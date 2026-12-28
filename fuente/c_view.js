/* ---------- vista ---------- */
let V={x:0,y:0,s:1,r:0,f:1},touched=false,hover=null;
function place(){req()}
function fit(){const w=stage.clientWidth,z=document.body.classList.contains('zen'),t=z?0:T?96:54,h=stage.clientHeight-t-(z?0:T?stage.clientHeight-$('ctx').offsetTop+14:barS?84:10);V={x:w/2,y:t+h/2,s:Math.max(.02,Math.min((w-10)/W,(h-8)/H)),r:0,f:V.f};touched=false;place()}
const vec=(x,y)=>{const c=Math.cos(-V.r),s=Math.sin(-V.r);return{x:(x*c-y*s)/V.s*V.f,y:(x*s+y*c)/V.s}};
const toDoc=(x,y)=>{const v=vec(x-V.x,y-V.y);return{x:v.x+W/2,y:v.y+H/2}};
const toScr=(x,y)=>{x=(x-W/2)*V.s*V.f;y=(y-H/2)*V.s;const c=Math.cos(V.r),s=Math.sin(V.r);return[V.x+x*c-y*s,V.y+x*s+y*c]};
const roV=new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);ov.width=stage.clientWidth*d;ov.height=stage.clientHeight*d;ov.d=d;comp.width=ov.width;comp.height=ov.height;comp.d=d;sw.sg='';touched?place():fit()});
function poly(p,close){og.beginPath();p.forEach((q,i)=>{const[x,y]=toScr(q.x,q.y);i?og.lineTo(x,y):og.moveTo(x,y)});if(close)og.closePath();og.lineWidth=2.5;og.setLineDash([]);og.strokeStyle='#fff';og.stroke();og.lineWidth=1.4;og.setLineDash([5,5]);og.strokeStyle='#000';og.stroke();og.setLineDash([])}
let ovOn=false;
function overlay(){
  const on=sym!=='none'||persp||las||T||picking||RU||grid||VE||PDL||ED||LZ||tool==='glo'||(S&&S.str)||(S&&S.grad&&S.moved);if(!on&&!ovOn)return;ovOn=!!on;
  og.setTransform(ov.d||1,0,0,ov.d||1,0,0);og.clearRect(0,0,9999,9999);
  const X=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}];
  if(sym!=='none'){const c={x:W/2,y:H/2},l=[],R=Math.max(W,H);if(sym==='v'||sym==='q')l.push([{x:W/2,y:0},{x:W/2,y:H}]);if(sym==='h'||sym==='q')l.push([{x:0,y:H/2},{x:W,y:H/2}]);if(sym==='r'||sym==='k')for(let i=0;i<symN;i++)l.push([c,{x:c.x+Math.cos(TAU*i/symN)*R*.5,y:c.y+Math.sin(TAU*i/symN)*R*.5}]);
    og.strokeStyle='#1f8fff';og.lineWidth=1;l.forEach(([a,b])=>{og.beginPath();og.moveTo(...toScr(a.x,a.y));og.lineTo(...toScr(b.x,b.y));og.stroke()})}
  if(persp){og.save();og.beginPath();X.forEach((q,i)=>i?og.lineTo(...toScr(q.x,q.y)):og.moveTo(...toScr(q.x,q.y)));og.clip();og.lineWidth=1;og.globalAlpha=.38;
    VP.forEach((v,i)=>{og.strokeStyle=['#1f8fff','#e0218a','#0a9a6b'][i];og.beginPath();const[a,b]=toScr(v.x,v.y),R=(W+H)*4*V.s;for(let k=0;k<72;k++){const t=TAU*k/72+V.r;og.moveTo(a,b);og.lineTo(a+Math.cos(t)*R,b+Math.sin(t)*R)}og.stroke()});og.restore();
    VP.forEach((v,i)=>{const[a,b]=toScr(v.x,v.y);og.beginPath();og.arc(a,b,pvm?11:5,0,TAU);og.fillStyle=['#1f8fff','#e0218a','#0a9a6b'][i];og.fill();og.lineWidth=2;og.strokeStyle='#fff';og.stroke()})}
  if(las)poly(lasPts(),las.kind==='rect'||las.kind==='oval');
  if(S&&S.grad&&S.moved){const[a,b]=toScr(S.a.x,S.a.y),[c,d]=toScr(S.e.x,S.e.y);og.beginPath();og.moveTo(a,b);og.lineTo(c,d);og.lineWidth=4;og.strokeStyle='#fff';og.stroke();og.lineWidth=1.6;og.strokeStyle='#000';og.stroke();for(const[x,y,k]of[[a,b,col],[c,d,'#fff']]){og.beginPath();og.arc(x,y,8,0,TAU);og.fillStyle=k;og.fill();og.stroke()}}
  if(RU)drawGuide();
  if(grid){const n=Math.min(W,H)/6;og.save();og.lineWidth=1;og.strokeStyle='#1f8fff';og.globalAlpha=.4;og.beginPath();for(let x=W/2%n;x<W;x+=n){og.moveTo(...toScr(x,0));og.lineTo(...toScr(x,H))}for(let y=H/2%n;y<H;y+=n){og.moveTo(...toScr(0,y));og.lineTo(...toScr(W,y))}og.stroke();og.restore()}
  if(PDL)poly(PDL);if(ED||tool==='glo')drawTip();if(LZ||ED&&ED.k==='luz')drawLuz();if(VE)drawNodes();
  if(S&&S.str){/* piedra, zona quieta y cuerda */const[a,b]=toScr(S.sx,S.sy2),[c,d]=toScr(S.str.x,S.str.y);/* zona quieta punteada, para no confundirla con el círculo del grosor */const f=()=>{og.setLineDash([4,4]);og.beginPath();og.arc(a,b,pzR,0,TAU);og.stroke();og.setLineDash([]);og.beginPath();og.moveTo(a,b);og.lineTo(c,d);og.stroke()};og.lineWidth=3;og.strokeStyle='#ffffffb0';f();og.lineWidth=1.2;og.strokeStyle=S.pl?'#1f8fff':'#77777f';f()}
  if(T)frameT();
  if(picking){const{x,y}=picking,Y=y-(y>80?62:-62);og.beginPath();og.arc(x,Y,30,0,TAU);og.fillStyle=col;og.fill();og.lineWidth=4;og.strokeStyle='#fff';og.stroke();og.lineWidth=1;og.strokeStyle='#000';og.stroke()}
}
/* el fondo de la mesa sigue el tema claro u oscuro */
const deskCol=()=>{const m=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);if(m)desk=m.slice(0,3).map(v=>(/^color/.test(getComputedStyle(document.body).backgroundColor)?+v:v/255));if(K)req()};
new MutationObserver(deskCol).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',deskCol);

