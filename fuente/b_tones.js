/* k de −1 (sombra, más frío) a 1 (luz, más cálido) */
const tc=new Map();
function tone(c,k){const q=Math.round(cl(k,-1,1)*9),key=c+q;let r=tc.get(key);if(r)return r;const[h,s,v]=toHsv(unhex(c)),t=q/9,u=Math.abs(t);
  r=hexOf(toRgb([(h+(t>0?9:-10)*u*(s>.05?1:0)+360)%360,cl(s*(t>0?1-.38*u:1+.12*u),0,1),cl(t>0?v+(1-v)*.52*u+.03*u:v*(1-.55*u),0,1)]));if(tc.size>600)tc.clear();tc.set(key,r);return r}
/* sombra pintada: baja la luz, sube el color; los blancos se van a azul */
function dusk(c,u){let[h,s,v]=toHsv(unhex(c));if(s<.07){h=215;s=.17}else{s=cl(s*1.45+.1,0,1);h=(h+360-9*u)%360}return hexOf(toRgb([h,s,cl(v*(1-.46*u),0,1)]))}
function tint(c,i,hj){hj*=tono/5;const[h,s,v]=toHsv(unhex(c));return hexOf(toRgb([(h+i*hj/2+360)%360,s,cl(v+i*.05,0,1)]))}
