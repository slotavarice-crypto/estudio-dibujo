/* ---------- motor gráfico (WebGL2) ----------
 Las capas viven como texturas en la GPU. Un trazo son instancias (cápsulas, sellos, polígonos) dibujadas en un búfer de 16 bits;
 solo se recompone la zona tocada y nada se lee de vuelta mientras se dibuja. */
let gl=null,XF=false,K=null,PG={},VB={},lost=false,W1=null;
const FH=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 p;out vec4 o;
#define T(s,q) texture(s,(q)/vec2(textureSize(s,0)))
`;
const VSQ=`#version 300 es
uniform vec4 R;uniform vec2 Z;out vec2 p;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);p=R.xy+q*R.zw;gl_Position=vec4(p/Z*2.-1.,0,1);}`;
const FS={
col:`uniform vec4 c;void main(){o=c;}`,
lay:`uniform sampler2D A,B;uniform float op,cl;void main(){o=T(A,p)*op*(cl>0.?T(B,p).a:1.);}`,
mix:`uniform sampler2D L,S,H,G,E,P,N;uniform float th,op,er,lk,sel,pap,hm,bm;
vec3 bl(vec3 b,vec3 s){if(bm<2.5)return b*s;if(bm<3.5)return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,b));if(bm<4.5)return b+s-b*s;return min(vec3(1),b/max(vec3(1)-s,vec3(.002)));}
void main(){vec4 d=T(L,p),s=T(S,p);if(hm>0.){vec4 h=T(H,p);s=hm<1.5?max(s,h):hm<2.5?h+s*(1.-min(h.a,1.)):hm<3.5?s+h:h+s*(1.-min(h.a,1.));if(hm>3.5)s+=T(G,p)*(1.-min(s.a,1.));}s=clamp(s,0.,1.);s.rgb=min(s.rgb,vec3(s.a));
 if(pap>1.5){/* rayado: la línea se afila donde el trazo se desvanece */float a=0.;if(s.a>.004){float g=texture(P,p/vec2(textureSize(P,0))).r;if(pap<2.5)a=clamp((g-1.+s.a*th)*4.5+.5,0.,1.);else if(pap<3.5)/* lápiz: grises */a=clamp((g-1.+s.a*th)*2.+.5,0.,1.)*(.4+.6*s.a)*smoothstep(0.,.14,s.a);else{/* acuarela: el pigmento se junta en la orilla */float q=s.a+(g-.5)*.2,e=(q-.32)/.11;a=smoothstep(.12,.24,q)*(.5+.42*exp(-e*e)+(g-.5)*.2);}}s=vec4(s.rgb/max(s.a,.004),1.)*a;}s*=op;if(sel>0.)s*=T(E,p).r;if(pap>.5&&pap<1.5)s*=texture(P,p/512.).r;
 if(bm>.5&&er<.5){if(s.a<=0.){o=d;return;}vec4 n=T(N,p)*(1.-d.a);float a=lk>0.?d.a:s.a+d.a*(1.-s.a);
  if(bm<1.5)o=vec4(min(lk>0.?d.rgb+s.rgb*d.a:d.rgb+s.rgb+n.rgb*s.a,vec3(a)),a);
  else{float va=d.a+n.a;vec3 cs=s.rgb/s.a,B=mix(cs,bl(va>0.?min((d.rgb+n.rgb)/va,vec3(1)):vec3(0),cs),va);o=vec4(d.rgb*(1.-s.a)+B*s.a*(lk>0.?d.a:1.),a);}return;}
 o=er>0.?d*(1.-s.a):lk>0.?vec4(s.rgb*d.a+d.rgb*(1.-s.a),d.a):s+d*(1.-s.a);}`,
bld:`uniform sampler2D A,B,C;uniform float op,cl,m;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 cp(vec3 c){float l=lum(c),n=min(min(c.r,c.g),c.b),x=max(max(c.r,c.g),c.b);if(n<0.)c=l+(c-l)*l/(l-n);if(x>1.)c=l+(c-l)*(1.-l)/(x-l);return c;}
vec3 sl(vec3 c,float l){return cp(c+l-lum(c));}float sa(vec3 c){return max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b);}
vec3 ss(vec3 c,float s){float n=min(min(c.r,c.g),c.b),x=max(max(c.r,c.g),c.b);return x>n?(c-n)*s/(x-n):vec3(0);}
vec3 hl(vec3 b,vec3 s){return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,s));}
vec3 F(vec3 b,vec3 s){if(m<1.5)return b*s;if(m<2.5)return b+s-b*s;if(m<3.5)return hl(s,b);if(m<4.5)return min(b,s);if(m<5.5)return max(b,s);
 if(m<6.5)return mix(min(vec3(1),b/max(1.-s,1e-4)),vec3(0),vec3(lessThan(b,vec3(1e-4))));if(m<7.5)return mix(1.-min(vec3(1),(1.-b)/max(s,1e-4)),vec3(1),vec3(greaterThan(b,vec3(.9999))));
 if(m<8.5)return hl(b,s);if(m<9.5){vec3 d=mix(((16.*b-12.)*b+4.)*b,sqrt(b),step(.25,b));return mix(b-(1.-2.*s)*b*(1.-b),b+(2.*s-1.)*(d-b),step(.5,s));}
 if(m<10.5)return abs(b-s);if(m<11.5)return sl(ss(s,sa(b)),lum(b));if(m<12.5)return sl(ss(b,sa(s)),lum(b));if(m<13.5)return sl(s,lum(b));return sl(b,lum(s));}
void main(){vec4 s=T(A,p)*op*(cl>0.?T(B,p).a:1.),b=T(C,p);vec3 cs=s.a>0.?s.rgb/s.a:vec3(0),cb=b.a>0.?b.rgb/b.a:vec3(0);o=vec4(s.rgb*(1.-b.a)+b.rgb*(1.-s.a)+s.a*b.a*F(cb,cs),s.a+b.a*(1.-s.a));}`,
blur:`uniform sampler2D A;uniform vec2 dir,Z2;uniform float sg;void main(){float st=max(1.,sg/4.),w=0.;vec4 c=vec4(0);for(int i=-12;i<=12;i++){float x=float(i)*st,k=exp(-.5*x*x/(sg*sg));c+=texture(A,(p+dir*x)/Z2)*k;w+=k;}o=c/w;}`,
wid:`uniform sampler2D A;uniform vec2 dir,Z2,sg;uniform float f;void main(){vec2 w=vec2(0),c=vec2(0);for(int i=-22;i<=22;i++){float x=float(i);vec2 k=exp(-.5*x*x/(sg*sg));vec4 t=texture(A,(p+dir*x)/Z2);c+=(f>0.?t.aa:t.rg)*k;w+=k;}o=vec4(c/w,0,1);}`,
rel:`uniform sampler2D A,B;uniform vec2 Z2,Z8;uniform vec3 kh;
vec2 cub(vec2 q){q-=.5;vec2 f=fract(q),i=q-f,g=f*f,h=g*f,a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*g+3.*h)/6.,d=h/6.,c=1.-a-b-d,s=a+b,t=c+d;vec2 u=(i-.5+b/s)/Z8,v=(i+1.5+d/t)/Z8;
 return(texture(B,vec2(u.x,u.y)).rg*s.x+texture(B,vec2(v.x,u.y)).rg*t.x)*s.y+(texture(B,vec2(u.x,v.y)).rg*s.x+texture(B,vec2(v.x,v.y)).rg*t.x)*t.y;}
float h(vec2 d){return texture(A,(p+d*2.)/Z2).a*kh.x/8.+dot(cub((p+d*4.)/4.),kh.yz)/16.;}
void main(){vec2 x=vec2(1,0),y=vec2(0,1);o=vec4(h(x)-h(-x),h(y)-h(-y),cub(p/4.).x,texture(A,p/Z2).a);}`,
liq:`uniform sampler2D A,B,G;uniform vec2 D;uniform float dn,vo;vec4 b(vec2 q){return texture(B,q/D);}vec4 w(vec2 q){return texture(G,q/D);}vec4 acc;void ov(vec3 c,float q){acc=vec4(c*q,q)+acc*(1.-q);}
float bp(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
void main(){vec4 v=b(p),W=w(p);float m=T(A,p).a,V=vo/6.;vec3 c=v.a>.004?v.rgb/v.a:vec3(0);acc=vec4(0);
 if(m>.004){
  /* pendiente del abombado: orilla (b) + cuerpo (w), que crece con el tamaño de la gota */
  vec2 g=vec2(b(p+vec2(1.5,0)).a-b(p-vec2(1.5,0)).a,b(p+vec2(0,1.5)).a-b(p-vec2(0,1.5)).a)*3.4+W.rg*V;
  float s=length(g),l=1./sqrt(s*s+1.),R=s*l,cs=s>.01?-dot(g,vec2(-.6,-.8))/s:0.;float t=R*cs;
  ov(c,.03+dn*.065+max(0.,dn-5.)*.06);
  /* penumbra del lado de la luz y claridad que se junta en el lado contrario */
  if(t>0.)ov(c*.2,min(.62,pow(t,1.55)*.66));else ov(c*.16+.84,min(.85,pow(-t,1.8)*1.05));
  /* orilla que cierra la forma */
  ov(c*.1,smoothstep(.8,1.,R)*.3+smoothstep(.72,.5,v.a)*.3);
  /* brillo: resplandor suave, ventana nítida y reflejo de rebote */
  ov(vec3(1),bp(R,.58,.26)*smoothstep(.4,1.,cs)*.38);
  ov(vec3(1),smoothstep(.3,.5,bp(R,.6,.19)*smoothstep(.74,.95,cs))*.97);
  ov(vec3(1),smoothstep(.35,.85,bp(R,.8,.1)*smoothstep(.6,.96,-cs))*.6);acc*=m;}
 o=acc;}`,
fx:`uniform sampler2D L,S,B,E;uniform vec2 D;uniform float k,op,lk,sel,P,len;float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec4 d=T(L,p),s=T(S,p);float a=min(s.a,1.)*op;vec4 r=d;
 if(k<1.5)r=texture(B,p/D);else if(k<2.5){vec2 v=s.a>.001?normalize(s.rg/s.a*2.-1.+1e-5):vec2(0);r=vec4(0);for(int i=-8;i<=8;i++)r+=T(L,p+v*float(i)/8.*len);r/=17.;}
 else if(k<3.5){vec4 q=vec4(0);for(int i=0;i<8;i++){float t=float(i)*.785398;q+=T(L,p+vec2(cos(t),sin(t))*2.);}q/=8.;r=vec4(clamp(d.rgb+(d.rgb-q.rgb/max(q.a,.01)*d.a)*1.9,0.,d.a),d.a);}
 else if(k<4.5){vec2 c=(floor(p/P)+.5)*P;a=T(S,c).a>.4?1.:0.;r=vec4(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++)r+=T(L,c+(vec2(i,j)-1.5)*P*.25);r/=16.;}
 else{vec3 c=d.a>0.?d.rgb/d.a:vec3(0);float l=lu(c);if(k<5.5)c+=(1.-c)*a*(.3+.7*l);else if(k<6.5)c*=1.-a*(.7+.2*(1.-c));else if(k<7.5)c=mix(vec3(l),c,1.+a*1.5);else c=mix(c,vec3(l),a);r=vec4(clamp(c,0.,1.)*d.a,d.a);a=1.;}
 if(sel>0.)a*=T(E,p).r;if(lk>0.)r=r.a>0.?r/r.a*d.a:d;o=mix(d,r,a);}`,
smg:`uniform sampler2D C,X,E,Y,J;uniform vec2 c,mv,og,qs;uniform float fd,n,ro,a,lk,sel,ca;void main(){vec4 d=T(C,p-og),s;vec2 q=(p-c)/n+.5;
 if(ca>0.){s=texture(Y,q)*.4;for(int i=0;i<8;i++){float t=float(i)*.785398;s+=texture(Y,q+vec2(cos(t),sin(t))*.035)*.075;}}else{/* promedio a lo largo del paso: sin él, cada toque deja un eco del borde */s=vec4(0);for(int i=0;i<5;i++)s+=T(C,clamp(p-mv*(.6+.2*float(i))-og,vec2(.5),qs-.5))*.2;s=mix(s,T(J,p),fd);}
 vec2 u=p-c;float g=cos(ro),h=sin(ro);u=vec2(g*u.x+h*u.y,-h*u.x+g*u.y)/n+.5;float m=texture(X,u).a*a;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)m=0.;if(sel>0.)m*=T(E,p).r;if(lk>0.)s=s.a>0.?s/s.a*d.a:d;o=mix(d,s,m);}`,
car:`uniform sampler2D A,Y;uniform vec2 c;uniform vec4 pc;uniform float n,k,rf;void main(){vec2 u=p/256.;vec4 g=T(A,c+(u-.5)*n);o=mix(mix(texture(Y,u),g+pc*(1.-g.a),k),pc,rf);}`,
wrp:`uniform sampler2D F;uniform vec2 c,mv,D;uniform float rad,k,m;void main(){vec2 q=p*2.,d=q-c;float e=dot(d,d)/(rad*rad),f=e<1.?(1.-e)*(1.-e)*k:0.;vec2 u=vec2(0);
 if(m>6.5){o=vec4(texture(F,q/D).xy*(1.-clamp(f*.5,0.,1.)),0,1);return;}
 if(m<.5)u=-mv*f*1.1;else if(m<1.5)u=-d*f*.05;else if(m<2.5)u=d*f*.05;else if(m<4.5){float a=(m<3.5?-1.:1.)*f*.075,g=cos(a)-1.,s=sin(a);u=vec2(d.x*g-d.y*s,d.x*s+d.y*g);}
 else if(m<5.5)u.x=sin(q.y*6.28318/(rad*.48))*f*1.5;else u.y=-f*2.6*(.25+.75*(.5+.5*sin(q.x*.21+sin(q.x*.067)*3.)));o=vec4(u+texture(F,(q+u)/D).xy,0,1);}`,
wap:`uniform sampler2D L,F,E;uniform vec2 D;uniform float sel,lk;void main(){vec2 v=texture(F,p/D).xy;if(sel>0.)v*=T(E,p).r;vec4 d=T(L,p),r=dot(v,v)<1e-6?d:T(L,p+v);if(lk>0.)r=r.a>0.?r/r.a*d.a:d;o=r;}`,
xf:`uniform sampler2D A;uniform vec3 h0,h1,h2;uniform vec4 bx;uniform vec2 D;uniform float rep;
vec2 wr(vec2 q){return rep>0.?bx.xy+mod(q-bx.xy,bx.zw-bx.xy):q;}
float ins(vec2 q){vec2 a=clamp(q+.5,0.,1.)*clamp(D-q+.5,0.,1.);return a.x*a.y;}
vec4 cat(vec2 q){vec2 c=floor(q-.5)+.5,f=q-c,g=f*f,h=g*f,w0=g-.5*(h+f),w1=1.5*h-2.5*g+1.,w3=.5*(h-g),w2=1.-w0-w1-w3,m=w1+w2,a=c-1.,b=c+w2/m,d=c+2.;
 vec4 s=(T(A,a)*w0.x+T(A,vec2(b.x,a.y))*m.x+T(A,vec2(d.x,a.y))*w3.x)*w0.y+(T(A,vec2(a.x,b.y))*w0.x+T(A,b)*m.x+T(A,vec2(d.x,b.y))*w3.x)*m.y+(T(A,vec2(a.x,d.y))*w0.x+T(A,vec2(b.x,d.y))*m.x+T(A,d)*w3.x)*w3.y;
 s=max(s,0.);s.a=min(s.a,1.);s.rgb=min(s.rgb,s.aaa);return s;}
void main(){vec3 P=vec3(p,1);float w=dot(h2,P);if(w<1e-4){o=vec4(0);return;}vec2 q=vec2(dot(h0,P),dot(h1,P))/w,dx=(vec2(h0.x,h1.x)-q*h2.x)/w,dy=(vec2(h0.y,h1.y)-q*h2.y)/w;
 float m=max(length(dx),length(dy));if(m<1.02){q=wr(q);o=cat(q)*ins(q);return;}
 int n=int(clamp(ceil(m),2.,8.));vec4 c=vec4(0);for(int i=0;i<n;i++)for(int j=0;j<n;j++){vec2 e=wr(q+dx*((float(i)+.5)/float(n)-.5)+dy*((float(j)+.5)/float(n)-.5));c+=T(A,e)*ins(e);}o=c/float(n*n);}`,
/* agua con lo borrado: recorta lo ya sombreado sin volver a darle forma */
cua:`uniform sampler2D A,E;void main(){o=T(A,p)*(1.-T(E,p).a);}`,
cut:`uniform sampler2D A,E;uniform float iv;void main(){float e=T(E,p).r;o=T(A,p)*(iv>0.?1.-e:e);}`,
flp:`uniform sampler2D A;uniform vec2 D;uniform float h;void main(){o=T(A,h>0.?vec2(D.x-p.x,p.y):vec2(p.x,D.y-p.y));}`,
dwn:`uniform sampler2D A;uniform vec4 R2,bg;uniform vec2 D;void main(){vec2 q=(p-R2.xy)/R2.zw*D,e=D/R2.zw*.25;vec4 c=vec4(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=T(A,q+(vec2(i,j)-1.5)*e);c/=16.;o=c+bg*(1.-c.a);}`,
msk:`uniform sampler2D M;uniform vec3 c;void main(){o=vec4(c,1)*T(M,p).r;}`,
grd:`uniform vec2 a,b;uniform vec4 c0,c1;uniform float rad;void main(){vec2 d=b-a;float l=max(length(d),1.),t=rad>0.?length(p-a)/l:dot(p-a,d)/(l*l);o=mix(c0,c1,clamp(t,0.,1.));}`,
flt:`uniform sampler2D L,B,E,P;uniform vec3 cc;uniform vec2 D;uniform float k,v,sel;float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}void main(){vec4 d=T(L,p),r=d;vec3 c=d.a>0.?d.rgb/d.a:vec3(0);float l=lu(c);
 if(k<.5)c+=v*.00627;else if(k<1.5){float e=v*1.28,f=259.*(e+255.)/(255.*(259.-e));c=f*(c-.502)+.502;}else if(k<2.5)c=mix(vec3(l),c,1.+v/100.*(v>0.?2.:1.));
 else if(k<3.5){float a=radians(v),C=cos(a),N=sin(a),i=(1.-C)/3.,q=.57735*N,x=C+i,y=i-q,z=i+q;c=vec3(dot(c,vec3(x,y,z)),dot(c,vec3(z,x,y)),dot(c,vec3(y,z,x)));}
 else if(k<4.5)r=texture(B,p/D);else if(k<5.5){vec2 e=(floor(p/v)+.5)*v;r=vec4(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++)r+=T(L,min(e+(vec2(i,j)-1.5)*v*.25,D-.5));r/=16.;}
 else if(k<6.5){float a=clamp((.92-l-v*.0043)/((150.-v)/255.),0.,1.);r=vec4(0,0,0,d.a*a);}else if(k<7.5)c=mix(c,1.-c,v/100.);
 else if(k>12.5)c=mix(c,texture(P,vec2(clamp(l,0.,1.)*.996+.002,.5)).rgb,v/100.);
 else if(k>11.5){/* contorno: lo que queda a menos de v píxeles del dibujo */float w=.1/(v*.6),m=smoothstep(.048-w*.5,.048+w*.5,texture(B,p/D).a);r=d+vec4(cc,1)*m*(1.-d.a);}
 else if(k>10.5){/* trama: cada gris se vuelve puntos a 45 grados */vec2 q=vec2(p.x+p.y,p.x-p.y)*.70711/v*6.28318;float t=.5+.25*(cos(q.x)+cos(q.y)),g=1.-l,m=g<.03?0.:clamp((g*1.06-1.+t)*v*.55+.5,0.,1.);if(g>.93)m=1.;r=vec4(vec3(1.-m)*d.a,d.a);}
 else if(k>9.5){float a=1.-min(c.r,min(c.g,c.b));r=vec4(max(c-(1.-a),0.)*d.a,a*d.a);}else if(k>8.5)r=vec4(0,0,0,(1.-l)*d.a);
 else{float t=(texture(P,p/512.).r-.68)*v*.026;c=vec3(c.r*(1.+t*.75)+t*.05,c.g*(1.+t*.95),c.b*(1.+t)-t*.03);}
 if(k<3.5||(k>6.5&&k<8.5)||k>12.5)r=vec4(clamp(c,0.,1.)*d.a,d.a);o=sel>0.?mix(d,r,T(E,p).r):r;}`,
pre:`uniform sampler2D C,E;uniform vec4 m;uniform vec2 t,D;uniform vec3 dk;uniform vec4 rn;uniform float sel,z,hr,ck;
vec3 ring(vec3 c,float r,float w,float a){float e=abs(length(p-rn.xy)-r);c=mix(c,vec3(1),a*clamp(w+.9-e,0.,1.)*.75);return mix(c,vec3(0),a*clamp(w*.45+.5-e,0.,1.));}
void main(){vec2 d=vec2(m.x*p.x+m.y*p.y,m.z*p.x+m.w*p.y)+t;/* orilla del lienzo suavizada, también girado */float eg=min(min(d.x,D.x-d.x),min(d.y,D.y-d.y))*z,cv=clamp(eg+.5,0.,1.);if(cv<=0.){vec3 q=dk;if(rn.z>0.){q=ring(q,rn.z,1.5,1.);if(rn.w>0.)q=ring(q,rn.w,1.,.7);if(hr>0.)q=ring(q,hr,1.,.4);}o=vec4(q,1);return;}
 d=clamp(d,vec2(.5),D-.5);vec4 c;if(z>9.)c=texelFetch(C,ivec2(d),0);else if(z<.75){vec2 a=m.xz*.25,b=m.yw*.25;c=(T(C,d+a+b)+T(C,d+a-b)+T(C,d-a+b)+T(C,d-a-b))*.25;}else c=T(C,d);
 vec2 k=floor(d/16.);vec3 g=mix(vec3(ck),vec3(ck*.83-.03),mod(k.x+k.y,2.)),r=c.rgb+g*(1.-c.a);
 if(sel>0.){float e=T(E,d).r,w=1.3/z,x=max(max(T(E,d+vec2(w,0)).r,T(E,d-vec2(w,0)).r),max(T(E,d+vec2(0,w)).r,T(E,d-vec2(0,w)).r));r=mix(r,vec3(.09,.16,.38),.34*(1.-e));if(e<.5&&x>.5)r=vec3(.18,.48,1);}
 r=mix(dk,r,cv);if(rn.z>0.){r=ring(r,rn.z,1.5,1.);if(rn.w>0.)r=ring(r,rn.w,1.,.7);if(hr>0.)r=ring(r,hr,1.,.4);}o=vec4(r,1);}`
};
const VSP=`#version 300 es
uniform vec4 R;out vec2 p;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);p=q*R.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`;
/* cápsula: segmento con dos radios */
const VSC=`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec4 c;uniform vec2 Z;flat out vec3 A,B;flat out vec4 Q;out vec2 p;
void main(){float ra=max(a.z,.5),rb=max(b.z,.5);vec2 d=b.xy-a.xy;float l=length(d);vec2 u=l>1e-4?d/l:vec2(1,0),n=vec2(-u.y,u.x),q=vec2(gl_VertexID&1,gl_VertexID>>1);
p=a.xy+u*mix(min(-ra,l-rb)-1.,max(l+rb,ra)+1.,q.x)+n*(q.y*2.-1.)*(max(ra,rb)+1.);A=vec3(a.xy,ra);B=vec3(b.xy,rb);Q=c*min(1.,max(a.z,b.z)*2.);gl_Position=vec4(p/Z*2.-1.,0,1);}`;
const FSC=FH+`flat in vec3 A,B;flat in vec4 Q;
float sd(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 ba=b-a,pa=p-a;float l2=dot(ba,ba),rr=ra-rb,a2=l2-rr*rr;if(a2<=1e-3)return ra>rb?length(pa)-ra:length(p-b)-rb;float il=1./l2,y=dot(pa,ba),z=y-l2;vec2 xv=pa*l2-ba*y;float x2=dot(xv,xv),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-rb;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-ra;return(sqrt(x2*a2*il)+y*rr)*il-ra;}
void main(){o=Q*clamp(.5-sd(p,A.xy,B.xy,A.z,B.z),0.,1.);}`;
const VSS=`#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 c;uniform vec2 Z;out vec2 p;flat out vec4 Q;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),d=(q-.5)*a.z;float s=sin(a.w),k=cos(a.w);p=q;Q=c;gl_Position=vec4((a.xy+vec2(k*d.x-s*d.y,s*d.x+k*d.y))/Z*2.-1.,0,1);}`;
const FSS=FH+`flat in vec4 Q;uniform sampler2D X;void main(){vec4 t=texture(X,p);o=vec4(Q.rgb*max(t.r-t.g,0.)+t.g,t.a)*Q.a;}`;
const VSG=`#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;uniform vec2 Z;out vec2 p;flat out vec4 A,B,Q;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);p=mix(min(min(a.xy,a.zw),min(b.xy,b.zw))-2.,max(max(a.xy,a.zw),max(b.xy,b.zw))+2.,q);A=a;B=b;Q=c;gl_Position=vec4(p/Z*2.-1.,0,1);}`;
const FSG=FH+`flat in vec4 A,B,Q;vec2 edge(vec2 a,vec2 z,vec2 r){vec2 e=z-a,w=p-a,b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.);bool x=p.y>=a.y,y=p.y<z.y,q=e.x*w.y>e.y*w.x;if((x&&y&&q)||(!x&&!y&&!q))r.y=-r.y;r.x=min(r.x,dot(b,b));return r;}
void main(){vec2 r=vec2(1e9,1.);r=edge(A.xy,B.zw,r);r=edge(A.zw,A.xy,r);r=edge(B.xy,A.zw,r);r=edge(B.zw,B.xy,r);o=Q*clamp(.5-r.y*sqrt(r.x),0.,1.);}`;
function prog(fs,vs=VSQ,raw){
  const id=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,raw?fs:FH+fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(id,h)}
  gl.linkProgram(id);if(!gl.getProgramParameter(id,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(id));
  const u=[],n=gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(id,i);u.push([a.name,a.type,gl.getUniformLocation(id,a.name)])}return{id,u}}
function use(p,v){gl.useProgram(p.id);let n=0;for(const[k,t,l]of p.u){const x=v[k];
  if(t===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,(x||W1).tex);gl.uniform1i(l,n++)}
  else if(t===gl.FLOAT)gl.uniform1f(l,+x||0);else if(t===gl.FLOAT_VEC2)x?gl.uniform2f(l,x[0],x[1]):gl.uniform2f(l,0,0);else if(t===gl.FLOAT_VEC3)x?gl.uniform3f(l,x[0],x[1],x[2]):gl.uniform3f(l,0,0,0);else x?gl.uniform4f(l,x[0],x[1],x[2],x[3]):gl.uniform4f(l,0,0,0,0)}}
function blend(b){if(!b){gl.disable(gl.BLEND);return}gl.enable(gl.BLEND);gl.blendEquation(b==='max'?gl.MAX:gl.FUNC_ADD);if(b==='over')gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);else if(b==='under')gl.blendFunc(gl.ONE_MINUS_DST_ALPHA,gl.ONE);else gl.blendFunc(gl.ONE,gl.ONE)}
/* superficie: f=0 8 bits · 1 media precisión · 2 un canal */
function surf(w,h,f=0){if(SW)return sw.surf(w,h,f);const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);const hf=f===1&&XF;gl.texStorage2D(gl.TEXTURE_2D,1,f===2?gl.R8:hf?gl.RGBA16F:gl.RGBA8,w,h);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const s={tex,w,h,b:w*h*(f===2?1:hf?8:4)};if(f!==2){s.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,s.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)}return s}
const kill=s=>{if(SW)return sw.kill(s);if(s&&s.tex){gl.deleteTexture(s.tex);if(s.fbo)gl.deleteFramebuffer(s.fbo);s.tex=null}};
/* avisa a la GPU qué zona se toca para que no recorra el lienzo entero */
function clipTo(r,d){const x=Math.max(0,Math.floor(r.x)),y=Math.max(0,Math.floor(r.y));gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,Math.max(0,Math.min(d.w,Math.ceil(r.x+r.w))-x),Math.max(0,Math.min(d.h,Math.ceil(r.y+r.h))-y))}
/* un efecto que la GPU no compile no tumba la app: se omite y se avisa */
const badPG=new Set();function program(k){let p=PG[k];if(!p&&!badPG.has(k)){try{p=PG[k]=prog(FS[k],k==='pre'?VSP:VSQ)}catch(e){badPG.add(k);ENG.why+=(ENG.why?' · ':'')+'efecto '+k+': '+String(e.message).slice(0,160);msg('Tu GPU no admite este efecto')}}return p}
function pass(k,d,r,v={},b=null){if(r.w<=0||r.h<=0)return;if(SW)return sw.pass(k,d,r,v,b);if(!program(k)){const s=v.L||v.A;if(s&&s!==d&&s.w===d.w)cp(d,s,r);return}gl.bindFramebuffer(gl.FRAMEBUFFER,d.fbo);gl.viewport(0,0,d.w,d.h);v.R=[r.x,r.y,r.w,r.h];v.Z=[d.w,d.h];use(PG[k],v);blend(b);clipTo(r,d);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.SCISSOR_TEST)}
const all4=s=>({x:0,y:0,w:s.w,h:s.h});
function clearS(s,r){if(SW)return sw.clear(s,r);gl.bindFramebuffer(gl.FRAMEBUFFER,s.fbo);if(r){if(r.w<=0||r.h<=0)return;gl.enable(gl.SCISSOR_TEST);gl.scissor(r.x,r.y,r.w,r.h)}gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST)}
/* copia dentro de la GPU */
function cp(d,s,r,dx=r.x,dy=r.y){if(r.w<=0||r.h<=0)return;if(SW)return sw.cp(d,s,r,dx,dy);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,s.fbo);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,d.fbo);gl.blitFramebuffer(r.x,r.y,r.x+r.w,r.y+r.h,dx,dy,dx+r.w,dy+r.h,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
function inst(kind,d,a,b,v={},r=null){if(!a.length)return;if(SW)return sw.inst(kind,d,a,b,v);const q=VB[kind],n=a.length/q.n;if(!n)return;gl.bindFramebuffer(gl.FRAMEBUFFER,d.fbo);gl.viewport(0,0,d.w,d.h);v.Z=[d.w,d.h];use(PG[kind],v);blend(b);gl.bindVertexArray(q.va);gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);if(r)clipTo(r,d);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.SCISSOR_TEST);gl.bindVertexArray(null)}
function up2d(s,src,x=0,y=0){if(SW)return void s.g.drawImage(src,x,y);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
function upR(s,a){if(SW)return sw.upR(s,a);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,s.w,s.h,gl.RED,gl.UNSIGNED_BYTE,a);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)}
function read(s,r=all4(s)){if(SW)return sw.read(s,r);const a=new Uint8Array(r.w*r.h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,s.fbo);gl.readPixels(r.x,r.y,r.w,r.h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
/* lectura que no detiene el dibujo */
function readA(s,r=all4(s)){if(SW)return Promise.resolve(sw.read(s,r));return new Promise((ok,no)=>{
  const n=r.w*r.h*4,b=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b);gl.bufferData(gl.PIXEL_PACK_BUFFER,n,gl.STREAM_READ);gl.bindFramebuffer(gl.FRAMEBUFFER,s.fbo);gl.readPixels(r.x,r.y,r.w,r.h,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();const go=()=>{if(lost||gl.isContextLost())return no(Error('contexto'));const q=gl.clientWaitSync(f,0,0);if(q===gl.TIMEOUT_EXPIRED)return setTimeout(go,5);gl.deleteSync(f);const a=new Uint8Array(n);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,a);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteBuffer(b);ok(a)};setTimeout(go,2)})}
const gpuName=()=>{try{const x=gl.getExtension('WEBGL_debug_renderer_info');return x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}catch(_){return'?'}};
function onLost(e){e.preventDefault();lost=true;S=T=F=null;P.clear();G=null;msg('Recuperando tu dibujo…');setTimeout(()=>{if(lost)rebuild('la GPU no volvió')},1500)}
function initGL(){
  if(!gl){comp.addEventListener('webglcontextcreationerror',e=>{ENG.ev=e.statusMessage||ENG.ev},{once:false});const o={alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false};for(const x of[{...o,powerPreference:'high-performance'},o,{}]){try{gl=comp.getContext('webgl2',x)}catch(e){ENG.ev=e.message}if(gl)break}}
  if(!gl)return false;if(gl.isContextLost())throw Error('contexto perdido al iniciar');
  XF=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));PG={};badPG.clear();const mkp=(k,...a)=>{try{PG[k]=prog(...a)}catch(e){throw Error('programa '+k+': '+(e.message||'sin detalle')+' · '+gpuName())}};for(const k of['col','lay','mix','pre'])mkp(k,FS[k],k==='pre'?VSP:VSQ);mkp('cap',FSC,VSC,1);mkp('stp',FSS,VSS,1);mkp('pol',FSG,VSG,1);PG.dir=prog(FH+`flat in vec4 Q;uniform sampler2D X;void main(){o=vec4(Q.rgb,1)*(texture(X,p).a*Q.a);}`,VSS,1);
  const vb=(...z)=>{const va=gl.createVertexArray(),b=gl.createBuffer(),n=z.reduce((x,y)=>x+y,0);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;z.forEach((c,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,n*4,o*4);gl.vertexAttribDivisor(i,1);o+=c});gl.bindVertexArray(null);return{va,vb:b,n}};
  VB={cap:vb(3,3,4),stp:vb(4,4),pol:vb(4,4,4)};VB.dir=VB.stp;W1=null;W1=surf(1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,W1.fbo);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.disable(gl.DITHER);tips.clear();tipSz=0;for(const k in texs)delete texs[k];patT.clear();SK=null;smp.clear();return true}
/* juego de superficies de trabajo para un lienzo */
const mkK=(w,h)=>({w,h,st:surf(w,h,1),hd:surf(w,h,1),av:surf(w,h),tmp:surf(w,h),C:surf(w,h),sel:surf(w,h,2),q1:surf(Math.ceil(w/2),Math.ceil(h/2),1),q2:surf(Math.ceil(w/2),Math.ceil(h/2),1)});
const freeK=k=>{for(const i in k)kill(k[i])};
const half=(k,r,e)=>{const x=Math.max(0,Math.floor(r.x/2)-e),y=Math.max(0,Math.floor(r.y/2)-e);return{x,y,w:Math.min(k.q1.w,Math.ceil((r.x+r.w)/2)+e)-x,h:Math.min(k.q1.h,Math.ceil((r.y+r.h)/2)+e)-y}};
/* desenfoque gaussiano de la zona r a media resolución → k.q2 */
function blurTo(k,src,r,sg){if(SW)return sw.blurTo(k,src,r,sg);sg=Math.max(.4,sg/2);const e=Math.ceil(sg*3)+2,Z2=[k.q1.w,k.q1.h];pass('blur',k.q1,half(k,r,e),{A:src,dir:[1,0],Z2,sg});pass('blur',k.q2,half(k,r,2),{A:k.q1,dir:[0,1],Z2,sg})}
/* relieve del agua en cuatro escalas (5, 13, 34 y 80 px): cada tamaño de gota encuentra la suya y se abomba completo, no solo en la orilla */
const RS=[13,34,80],wetPad=L=>SW?200:190;
function liquidTo(k,dst,src,r,dn,vo=6){if(SW)return sw.liquid(k,dst,src,r,dn,vo);
  const w8=Math.ceil(k.w/8),h8=Math.ceil(k.h/8);if(!k.q3){k.q3=surf(k.q2.w,k.q2.h,1);k.e1=surf(w8,h8,1);k.e2=surf(w8,h8,1)}
  /* las escalas anchas miran lejos: se calculan a 1/8 de resolución */
  const z=pad(r,200,k),e=norm([z.x/8,z.y/8,(z.x+z.w)/8,(z.y+z.h)/8],1,w8,h8),sg=[RS[1]/8,RS[2]/8];blurTo(k,src,z,RS[0]);
  pass('wid',k.e1,e,{A:k.q2,dir:[1,0],Z2:[k.w/8,k.h/8],sg,f:1});pass('wid',k.e2,e,{A:k.e1,dir:[0,1],Z2:[w8,h8],sg,f:0});
  pass('rel',k.q3,half(k,pad(r,60,k),1),{A:k.q2,B:k.e2,Z2:[k.q2.w,k.q2.h],Z8:[w8,h8],kh:[RS[0]*2,RS[1]*2.6,RS[2]*3.4]});
  blurTo(k,src,pad(r,8,k),5);pass('liq',dst,r,{A:src,B:k.q2,G:k.q3,D:[k.w,k.h],dn,vo})}
const BI={'source-over':0,lighter:-1,multiply:1,screen:2,overlay:3,darken:4,lighten:5,'color-dodge':6,'color-burn':7,'hard-light':8,'soft-light':9,difference:10,hue:11,saturation:12,color:13,luminosity:14};
function compose(d,r,list,pap,view,tmp=K.tmp){
  pass('col',d,r,{c:pap?[...rg3(pap),1]:null});let b=null;
  for(const L of list){const c=L.clip&&b;if(!L.clip)b=L;drawL(d,r,L,c,view,tmp)}}
/* una capa sobre d; c = la capa que la recorta */
function drawL(d,r,L,c,view,tmp=K.tmp){if(!L.vis||(c&&!c.vis)||(L.zp&&L.zp.e&&!L.s_))return;const m=BI[L.blend]||0,v={A:view(L),B:c?view(c,1):null,op:L.op*(c?c.op:1),cl:!!c,m};
  if(m<=0)pass('lay',d,r,v,m?'add':'over');else{cp(tmp,d,r);v.C=tmp;pass('bld',d,r,v)}}

