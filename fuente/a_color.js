/* ---------- color ---------- */
let hsv=[12,.78,.85],recent=[];
const toRgb=([h,s,v])=>[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))});
const hexOf=a=>'#'+a.map(v=>v.toString(16).padStart(2,'0')).join('');
const toHsv=([r,g,b])=>{r/=255;g/=255;b/=255;const v=Math.max(r,g,b),c=v-Math.min(r,g,b),h=c&&(v===r?(g-b)/c:v===g?2+(b-r)/c:4+(r-g)/c);return[(h*60+360)%360,v?c/v:0,v]};
const unhex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let col='#000000';
function setCol(a){hsv=a;col=hexOf(toRgb(a));$('chip').style.background=col;document.documentElement.style.setProperty('--ac',col);if(open_==='pColor')paintWheel()}
const used=()=>{if(recent[0]!==col){recent=[col,...recent.filter(c=>c!==col)].slice(0,8);keep()}};

