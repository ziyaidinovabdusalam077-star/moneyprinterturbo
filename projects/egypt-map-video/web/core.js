// Globe renderer (WebGL2 ray-cast sphere) + Canvas2D helpers
const W=1920,H=1080,cv=document.getElementById('c'),g=cv.getContext('2d',{alpha:false});
const C={ink:'#07202b',paper:'#f4ecdb',red:'#ff5a36',ice:'#c4ebf5',och:'#f2bd4e'};
const D2R=Math.PI/180,KM=6371;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const ez=t=>{t=clamp(t);return t*t*t*(t*(6*t-15)+10)},out=t=>1-Math.pow(1-clamp(t),4);
const ramp=(t,a,b)=>clamp((t-a)/(b-a)),er=(t,a,b)=>ez(ramp(t,a,b));
const win=(t,a,b,i=.5,o=.5)=>er(t,a,a+i)*(1-er(t,b-o,b));
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const v3=(lon,lat)=>{const a=lat*D2R,o=lon*D2R,c=Math.cos(a);return[c*Math.cos(o),c*Math.sin(o),Math.sin(a)]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const nrm=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ll=v=>[Math.atan2(v[1],v[0])/D2R,Math.asin(clamp(v[2]/Math.hypot(...v),-1,1))/D2R];
function frame(lon,lat){const u=v3(lon,lat),o=lon*D2R,e=[-Math.sin(o),Math.cos(o),0];return{u,e,n:cross(u,e)}}
const F=1/Math.tan(15*D2R);
let cam;
function setCam(k){ // lat lon range pitch bearing ox oy
  const f=frame(k.lon,k.lat),b=k.brg*D2R,p=k.pitch*D2R,R=k.range/KM;
  const fw=add(mul(f.n,Math.cos(b)),mul(f.e,Math.sin(b)));
  const pos=add(f.u,mul(add(mul(f.u,Math.cos(p)),mul(fw,-Math.sin(p))),R));
  const look=nrm(add(f.u,mul(pos,-1))),up=nrm(add(mul(fw,Math.cos(p)),mul(f.u,Math.sin(p)))),right=cross(look,up);
  cam={...k,pos,look,up,right,ox:k.ox||0,oy:k.oy||0,pxkm:F*H/2/k.range};
}
function pv(v){const d=[v[0]-cam.pos[0],v[1]-cam.pos[1],v[2]-cam.pos[2]],z=dot(d,cam.look);
  const vis=z>0&&(dot(v,cam.pos)>1||dot(d,d)<dot(cam.pos,cam.pos)-1);
  return[W/2+cam.ox+dot(d,cam.right)/z*F*H/2,H/2+cam.oy-dot(d,cam.up)/z*F*H/2,vis]}
const pr=(lon,lat,alt=0)=>pv(alt?mul(v3(lon,lat),1+alt):v3(lon,lat));
// ---------- GL
const glc=document.createElement('canvas');glc.width=W;glc.height=H;
const gl=glc.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});
const FS=`#version 300 es
precision highp float;precision highp int;out vec4 o;
uniform vec3 P,L,U,R;uniform vec2 off;uniform float T;
uniform sampler2D tG,tR,tM,tD,tI;uniform vec4 dB;uniform float uDet,uFE,uNight,uDim,uSat,uHole,uFlood,uWarm,uGreen,uSea;uniform vec3 uCo,uTint;
const float PI=3.14159265;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float cracks(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=vec2(x,y);vec2 r=q+vec2(h(i+q),h(i+q+7.3))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
void main(){
 vec2 s=(gl_FragCoord.xy-vec2(960.,540.)-vec2(off.x,-off.y))/540.;
 vec3 d=normalize(L*${F.toFixed(6)}+R*s.x+U*s.y);
 float b=dot(P,d),c=dot(P,P)-1.,q=b*b-c;
 vec3 N=q>0.?P+d*(-b-sqrt(max(q,0.))):normalize(P+d*(-b));
 float lat=asin(clamp(N.z,-1.,1.)),lon=atan(N.y,N.x);
 float my=(1.-log(tan(PI/4.+min(lat,1.48)/2.))/PI)/2.,mx=lon/(2.*PI)+.5;
 vec2 dx=vec2(dFdx(mx),dFdx(my)),dy=vec2(dFdy(mx),dFdy(my));
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 vec3 col;
 vec3 sky=vec3(.018,.055,.078);
 float cl=length(P+d*(-b))-1.;
 if(q<=0.){
  float st=step(.9985,h(floor(gl_FragCoord.xy/2.)))*h(floor(gl_FragCoord.xy/2.)+3.);
  col=sky*(.6+.4*s.y)+st*.35+vec3(.35,.68,.78)*exp(-cl*26.)*.55*(1.-uNight*.6);
 }else{
  col=textureGrad(tG,vec2(mx,my),dx,dy).rgb;
  float rx=mx;vec2 ru=(vec2(rx,my)*64.-vec2(28.,22.))/vec2(14.,11.);vec2 sc=64./vec2(14.,11.);
  vec2 e=smoothstep(vec2(0.),vec2(.025),ru)*smoothstep(vec2(0.),vec2(.025),1.-ru);float ins=e.x*e.y;
  vec4 M=vec4(0.);
  if(ins>0.){col=mix(col,textureGrad(tR,ru,dx*sc,dy*sc).rgb,ins);M=vec4(textureGrad(tM,ru,dx*sc,dy*sc).rgb,0.);}
  if(uDet>0.){vec2 du=(vec2(rx>1.?mx:mx,my)-dB.xz)/(dB.yw-dB.xz),ds=1./(dB.yw-dB.xz);vec2 k=smoothstep(vec2(0.),vec2(.12),du)*smoothstep(vec2(0.),vec2(.12),1.-du);
    if(k.x*k.y>0.)col=mix(col,textureGrad(tD,du,dx*ds,dy*ds).rgb,k.x*k.y*uDet);}
  float lum=dot(col,vec3(.3,.55,.15)),land=smoothstep(-.02,.05,col.r-col.b);
  float la=lat*180./PI;
  col=mix(vec3(lum),col,uSat);
  vec2 sp=vec2(rx*1400.,my*1400.);
  float inF=clamp(dot(M.rgb,uCo),0.,1.);
  vec3 dk=mix(vec3(lum),col,.45)*vec3(.40,.47,.52);
  col=mix(col,mix(dk,col*vec3(1.13,1.06,.98),inF),uFE);
  col=mix(col,col*mix(vec3(1.),uTint,inF),uWarm);
  float ln=lon*180./PI;
  if(uGreen>0.){float q=n(sp*.16)*.5+n(sp*.45)*.32+n(sp*1.3)*.18,ro=.45+.85*lum;vec3 gr=mix(vec3(.30,.45,.22),vec3(.56,.60,.30),smoothstep(.3,.7,n(sp*.05+3.)*.5+n(sp*.17)*.3+n(sp*.6)*.2))*ro*1.12;
    col=mix(col,gr,uGreen*M.b*.92);float lk=smoothstep(.70,.72,q)*M.b*smoothstep(.0,.3,uGreen);col=mix(col,vec3(.13,.36,.42),lk*uGreen);}
  if(uSea>0.){float ed=27.3+.5*sin(ln*1.1)+.28*sin(ln*2.7+1.)+.1*sin(ln*7.)+max(0.,24.5-ln)*.8,e=mix(33.,ed,uSea),k=smoothstep(e-.03,e+.05,la)*max(M.r,M.b);
    col=mix(col,vec3(.07,.33,.42)*(.55+.6*lum)*(1.+.12*n(sp*.7+T)),k*.9);col+=vec3(.6,.85,.9)*k*(1.-smoothstep(e+.1,e+.35,la))*.5;}
  if(uHole>0.&&uDet>0.){vec2 fu=(vec2(mx,my)-dB.xz)/(dB.yw-dB.xz);if(fu.x>0.&&fu.y>0.&&fu.x<1.&&fu.y<1.){float q=texture(tI,fu).r,k=smoothstep(.0,.02,q);col=mix(col,col*mix(vec3(.42,.40,.52),vec3(.80,.70,.68),q),k*uHole*uDet*.85);}}
  if(uFlood>0.&&uDet>0.){vec2 fu=(vec2(mx,my)-dB.xz)/(dB.yw-dB.xz);if(fu.x>0.&&fu.y>0.&&fu.x<1.&&fu.y<1.){float q=texture(tI,fu).r,k=smoothstep(.004,.02,q)*(1.-smoothstep(uFlood-.03,uFlood,q));
    col=mix(col,mix(vec3(.10,.42,.52),vec3(.03,.20,.30),clamp((uFlood-q)*1.6,0.,1.))+.025*n(sp*40.+T),k*.92);}}
  col=mix(col,vec3(lum)*vec3(.055,.085,.125)+vec3(.006,.016,.028),uNight);
  float fr=1.-clamp(dot(N,normalize(P-N)),0.,1.);
  col+=vec3(.33,.66,.76)*pow(fr,3.2)*.62*(1.-uNight*.65);
 }
 col*=1.-uDim;
 vec2 vq=gl_FragCoord.xy/vec2(1920.,1080.)-.5;col*=1.-dot(vq,vq)*.62;
 col+=(h(gl_FragCoord.xy+fract(T)*vec2(61.,17.))-.5)*.012;
 o=vec4(col,1.);}`;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const pg=gl.createProgram();for(const[ty,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(pg,o)}
gl.linkProgram(pg);gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const uL={},u=n=>uL[n]??(uL[n]=gl.getUniformLocation(pg,n));
const an=gl.getExtension('EXT_texture_filter_anisotropic');
const DET={};
async function tex(unit,src,aniso=4){const im=new Image;im.src=src;await im.decode();const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(unit)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,aniso);return t}
let V,TM;
async function init(){
  await Promise.all(['800 40px Archivo','500 40px Archivo','italic 500 40px Spectral'].map(f=>document.fonts.load(f)));
  [V,TM]=await Promise.all(['/build/vec.json','/build/timing.json'].map(f=>fetch(f).then(r=>r.json())));
  await tex(0,'/build/global.png');await tex(1,'/build/region.png');await tex(2,'/build/mask_rgb.png',1);
  await tex(3,'/build/flood.png',1);
  for(const[k,c]of[['qatt',[28,30]],['delta',[31,30.9]],['lux',[32.5,25.8]],['nubia',[32.2,23.1]],['tawil',[35,22]],['gilf',[25.4,23.5]],['gerd',[35.05,11.15]]])DET[k]={t:await tex(4,`/build/d_${k}.png`),b:await fetch(`/build/d_${k}.json`).then(r=>r.json()),c};
  await loadMedia();
  [['tG',0],['tR',1],['tM',2],['tI',3],['tD',4]].forEach(([n,i])=>gl.uniform1i(u(n),i));
  for(const k of['eg','fr','de','nj','taw','hal','nas'])V[k+'V']=V[k].map(r=>r.map(p=>v3(...p)));for(const k of['white','blue','nile','ros','dam'])V[k+'V']=V[k].map(p=>v3(...p));V.gV=V.glow.map(l=>({v:v3(l[0],l[1]),s:l[2]}));
  V.bV=V.borders.map(r=>{const q=r.map(p=>v3(...p));return{q,c:q[q.length>>1]}});
  V.lV=V.lights.map(l=>({v:v3(l[0],l[1]),s:l[2]}));
  initScenes();
}
const U0={uDet:1,uFE:0,uNight:0,uDim:0,uSat:1,uHole:0,uFlood:0,uWarm:0,uGreen:0,uSea:0};
function globe(t,over){const q={...U0,...over};
  gl.uniform3fv(u('P'),cam.pos);gl.uniform3fv(u('L'),cam.look);gl.uniform3fv(u('U'),cam.up);gl.uniform3fv(u('R'),cam.right);gl.uniform2f(u('off'),cam.ox,cam.oy);gl.uniform1f(u('T'),t%7);
  let best=null,bd=9;const cu=v3(cam.lon,cam.lat);for(const k in DET){const d=1-dot(cu,v3(...DET[k].c));if(d<bd){bd=d;best=DET[k]}}
  q.uDet*=1-ramp(cam.range,1100,1900);if(q.uDet>0&&bd<.006){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,best.t);gl.uniform4fv(u('dB'),best.b)}else q.uDet=0;
  const co=q.uCo||[1,0,0],ti=q.uTint||[1.5,.75,.6];delete q.uCo;delete q.uTint;gl.uniform3fv(u('uCo'),co);gl.uniform3fv(u('uTint'),ti);
  for(const k in q)gl.uniform1f(u(k),q[k]);
  gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(glc,0,0)}
// ---------- vector helpers
function strokeV(vs,o={}){ // vs: unit vectors; o.a reveal 0..1
  const n=vs.length-1,m=n*(o.a??1),m0=n*(o.a0??0);if(m<=m0)return;g.beginPath();let on=false;
  for(let i=Math.floor(m0);i<=Math.min(n,Math.ceil(m));i++){let v=vs[i];if(i>m)v=add(mul(vs[i-1],i-m),mul(vs[i],1-(i-m)));
    const p=pv(v);if(p[2]){on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}else on=false}
  g.save();g.lineJoin='round';g.lineCap=o.cap||'round';g.globalAlpha*=o.al??1;if(o.dash){g.setLineDash(o.dash);g.lineDashOffset=o.doff||0}
  if(o.case){g.strokeStyle=o.case;g.lineWidth=(o.w||2)+(o.cw||5);g.stroke()}
  if(o.glow){g.shadowColor=o.glow;g.shadowBlur=o.blur||18}g.strokeStyle=o.c||C.paper;g.lineWidth=o.w||2;g.stroke();g.restore()}
function fillV(rs,c,al=1){g.save();g.globalAlpha*=al;g.fillStyle=c;g.beginPath();for(const r of rs){let on=false;for(const v of r){const p=pv(v);if(!p[2])continue;on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}g.closePath()}g.fill();g.restore()}
function gc(a,b,n=80,h=0){const A=v3(...a),B=v3(...b),w=Math.acos(clamp(dot(A,B),-1,1)),o=[];for(let i=0;i<=n;i++){const f=i/n;o.push(mul(add(mul(A,Math.sin((1-f)*w)/Math.sin(w)),mul(B,Math.sin(f*w)/Math.sin(w))),1+h*4*f*(1-f)))}return o}
function poly(pts,n=14){const o=[],P=i=>pts[clamp(i,0,pts.length-1)];for(let i=0;i<pts.length-1;i++){const[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)];for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push(v3(q(0),q(1)))}}o.push(v3(...pts[pts.length-1]));return o}
const tipOf=(vs,a)=>{const m=(vs.length-1)*clamp(a),i=Math.min(vs.length-2,Math.floor(m)),f=m-i;return add(mul(vs[i],1-f),mul(vs[i+1],f))};
function font(o){g.font=`${o.it?'italic ':''}${o.w||700} ${o.s||40}px ${o.f||'Archivo'}`;g.fontStretch=o.st||'condensed';g.letterSpacing=(o.ls||0)+'px';g.textAlign=o.al||'left';g.textBaseline=o.bl||'alphabetic'}
function txt(s,x,y,o={}){g.save();g.globalAlpha*=o.a??1;font(o);if(o.halo){g.lineJoin='round';g.strokeStyle=o.halo;g.lineWidth=o.hw||7;g.strokeText(s,x,y)}g.fillStyle=o.c||C.paper;g.fillText(s,x,y);const w=g.measureText(s).width;g.restore();return w}
// line that slides out of a mask, then back
function rise(s,x,y,t,a,b,o={}){const i=out(ramp(t,a,a+.6)),q=ez(ramp(t,b-.4,b));if(i<=0||q>=1)return;const h=(o.s||40)*1.25;g.save();g.beginPath();g.rect(-50,y-h*.86,W+100,h*1.12);g.clip();txt(s,x,y+(1-i)*h-q*h*1.1,{...o,a:(o.a??1)*Math.min(1,i*2)*(1-q)});g.restore()}
const HALO='rgba(5,24,33,.78)';
function city(name,lon,lat,a,o={}){if(a<=0)return;const p=pr(lon,lat);if(!p[2])return;const e=out(a),c=o.c||C.red,r=o.r||8;g.save();g.globalAlpha*=clamp(a*2);
  if(o.pulse!=null){const k=o.pulse%1.6/1.6;g.save();g.globalAlpha*=(1-k)*.8;g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(p[0],p[1],r+k*42,0,7);g.stroke();g.restore()}
  g.beginPath();g.arc(p[0],p[1],r*e+3,0,7);g.fillStyle=C.ink;g.fill();g.beginPath();g.arc(p[0],p[1],r*e,0,7);g.fillStyle=c;g.fill();g.beginPath();g.arc(p[0],p[1],r*.38*e,0,7);g.fillStyle=C.paper;g.fill();
  const s=o.s||38,sd=o.side||'r',x=p[0]+(sd=='r'?r+14:sd=='l'?-r-14:0),y=p[1]+(sd=='t'?-r-16:sd=='b'?r+s:s*.34);
  txt(name,x,y,{s,w:o.w||700,al:sd=='r'?'left':sd=='l'?'right':'center',halo:HALO,a:e,st:'semi-condensed'});
  if(o.sub)txt(o.sub,x,y+(o.ss||26)*1.25,{s:o.ss||26,w:500,al:sd=='r'?'left':sd=='l'?'right':'center',halo:HALO,a:e,c:o.sc||C.paper,st:'semi-condensed'});g.restore();return p}
function sea(name,lon,lat,a,s=40,rot=0){if(a<=0)return;const p=pr(lon,lat);if(!p[2])return;g.save();g.translate(p[0],p[1]);g.rotate(rot);txt(name,0,0,{s,f:'Spectral',it:1,w:500,al:'center',c:'#cfeaf0',a:a*.9,ls:s*.06,halo:'rgba(5,30,42,.35)',st:'normal'});g.restore()}
function area(name,lon,lat,a,s=60,c=C.paper,o={}){if(a<=0)return;const p=pr(lon,lat);if(!p[2])return;txt(name,p[0],p[1],{s,w:800,al:'center',c,a,ls:s*.1*(1+.5*(1-out(a))),halo:HALO,hw:8,st:'semi-condensed',...o})}
function scrim(a,side='l',w=900){if(a<=0)return;const x=side=='l'?[0,w]:side=='r'?[W,W-w]:null;let q;if(x)q=g.createLinearGradient(x[0],0,x[1],0);else q=g.createLinearGradient(0,H,0,H-w);
  q.addColorStop(0,`rgba(4,20,28,${.86*a})`);q.addColorStop(.55,`rgba(4,20,28,${.5*a})`);q.addColorStop(1,'rgba(4,20,28,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
function borders(a,w=1.6){if(a<=0)return;const cp=nrm(cam.pos);g.save();g.globalAlpha*=a;g.strokeStyle='rgba(20,40,46,.85)';g.lineWidth=w;g.setLineDash([]);g.beginPath();for(const b of V.bV){if(dot(b.c,cp)<.15)continue;let on=false;for(const v of b.q){const p=pv(v);if(p[2]&&p[0]>-300&&p[0]<W+300&&p[1]>-300&&p[1]<H+300){on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}else on=false}}g.stroke();g.restore()}
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,244,214,1)');q.addColorStop(.16,'rgba(255,205,120,.75)');q.addColorStop(.45,'rgba(255,150,60,.16)');q.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return c})();
function lights(a,f,L=V.lV){if(a<=0)return;g.save();g.globalCompositeOperation='lighter';const cp=cam.pos,k=clamp(Math.pow(7000/cam.range,.45),.7,2.2);for(const l of L){if(dot(l.v,cp)<1.02)continue;const p=pv(l.v);if(p[0]<-20||p[0]>W+20||p[1]<-20||p[1]>H+20)continue;const s=(5+Math.min(l.s,14)*3.1)*k;g.globalAlpha=a*clamp(.32+l.s*.16)*(f?f(l):1);g.drawImage(glow,p[0]-s/2,p[1]-s/2,s,s)}g.restore()}
const thin=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g,',');
