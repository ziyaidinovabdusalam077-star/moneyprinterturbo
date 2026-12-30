// Textures made in code (wood, rusty steel, concrete, sand, foam) and the water.
import * as THREE from 'three';
import {clamp,lerp,mulberry,TAU} from '/core/lib.js';
const S=512;
function noise(seed,oct,f0){const r=mulberry(seed),out=new Float32Array(S*S);let amp=1,sum=0;for(let o=0;o<oct;o++){const n=f0<<o,g=new Float32Array(n*n).map(()=>r());for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*n,v=y/S*n,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(p,s)=>g[(s%n)*n+p%n];out[y*S+x]+=amp*lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)}sum+=amp;amp*=.5}return out.map(v=>v/sum)}
function tex(fn,srgb=true,rep=[1,1]){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),d=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=fn(x,y,y*S+x),i=(y*S+x)*4;d.data[i]=q[0];d.data[i+1]=q[1];d.data[i+2]=q[2];d.data[i+3]=255}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const n1=noise(1,5,6),n2=noise(2,5,12),n3=noise(3,4,40);
// cell edges: used as foam lace and as light patterns on the seabed
const cells=(()=>{const r=mulberry(9),n=9,P=[];for(let i=0;i<n*n;i++)P.push([r(),r()]);const o=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const wx=x/S*n+(n1[y*S+x]-.5)*1.6,wy=y/S*n+(n2[y*S+x]-.5)*1.6,i=Math.floor(wx),j=Math.floor(wy);let a=9,b=9;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const c=P[((j+q+n)%n)*n+(i+p+n)%n],d=Math.hypot(i+p+c[0]-wx,j+q+c[1]-wy);if(d<a){b=a;a=d}else if(d<b)b=d}o[y*S+x]=clamp(1-(b-a)*3.2)}return o})();
const G=v=>[v*255,v*255,v*255];
export const T={
 steel:tex((x,y,i)=>{const k=clamp(n1[i]*2.2-.6),s=clamp(n2[(y>>3)*S+x]*2.4-.8);return mix(mix(hex('#7C3F28'),hex('#A85A34'),k),hex('#4C2A20'),s*.55+n3[i]*.15)}),
 steelB:tex((x,y,i)=>G(.35*n2[i]+.65*n3[i]),false),
 wood:tex((x,y,i)=>{const g=n2[((y*6)%S)*S+(x>>2)],l=.5+.5*Math.sin((y/S*9+n1[i]*2.5)*TAU);return mix(mix(hex('#B9793F'),hex('#D79A5C'),g),hex('#8A5429'),l*.32)}),
 woodB:tex((x,y,i)=>G(.5+.5*Math.sin((y/S*9+n1[i]*2.5)*TAU)*.6),false),
 hose:tex((x,y,i)=>{const k=clamp(n1[i]*5-3.0);return mix(hex('#15181B'),hex('#6E777C'),k*k*.8+n3[i]*.08)},true,[14,1]),
 conc:tex((x,y,i)=>{const v=.8+.16*(n1[i]-.5)*2+.1*(n3[i]-.5);return [v*236,v*232,v*222]}),
 concB:tex((x,y,i)=>G(n3[i]*.7+n2[i]*.3),false),
 sand:tex((x,y,i)=>mix(hex('#CDB98E'),hex('#A98F62'),clamp(n1[i]*1.7-.4+(n3[i]-.5)*.5)),true,[9,4]),
 sandB:tex((x,y,i)=>G(.5+.35*Math.sin((y/S*10+n1[i]*2.6)*TAU)+.3*(n3[i]-.5)),false,[9,4]),
 rock:tex((x,y,i)=>mix(hex('#7F8C93'),hex('#B4B7AE'),clamp(n1[i]*1.8-.4))),
 hill:tex((x,y,i)=>mix(hex('#5E9A4B'),hex('#93C466'),clamp(n3[i]*1.6-.3)),true,[10,5]),
 soil:tex((x,y,i)=>mix(hex('#B98A58'),hex('#8F6540'),clamp(n2[i]*1.8-.4)),true,[8,1]),
 cells:tex((x,y,i)=>[cells[i]*255,n2[i]*255,n1[i]*255],false)};
export const U={t:{value:0},cel:{value:T.cells},lvl:{value:0},ring:{value:0},sun:{value:new THREE.Vector3(.4,.75,.53).normalize()},dry:{value:0}};
// light dancing on things that are under water
export const under=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uCel:U.cel,uLvl:U.lvl,uRing:U.ring});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform float uT,uLvl,uRing;uniform sampler2D uCel;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float lv=(uRing>.5&&length(vWp.xz)<3.2)?uLvl:0.;float dp=lv-vWp.y;if(dp>0.&&vWp.y<-.02&&vWp.z<3.96&&vWp.z>-15.){vec2 p=vWp.xz*.13+vWp.y*.05;float a=texture2D(uCel,p+vec2(uT*.018,uT*.011)).r,b=texture2D(uCel,p*1.27-vec2(uT*.015,-uT*.02)+.37).r;float c=pow(min(a,b),2.2)*1.7;totalEmissiveRadiance+=diffuseColor.rgb*vec3(.75,1.,.95)*c*smoothstep(0.,.8,dp)*.6;diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.86,.92),smoothstep(0.,5.,dp));}`)};return m};
const WAVE=`uniform float uT;float wv(vec2 p){return .075*sin(.9*p.x+1.5*uT)+.06*sin(.8*p.y-1.2*uT+1.)+.045*sin(1.5*(p.x+p.y)+2.1*uT)+.02*sin(3.1*p.x-2.3*p.y+3.*uT);}`;
export const wave=(x,z,t)=>.075*Math.sin(.9*x+1.5*t)+.06*Math.sin(.8*z-1.2*t+1)+.045*Math.sin(1.5*(x+z)+2.1*t)+.02*Math.sin(3.1*x-2.3*z+3*t);
export const waterTop=(o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:!o.inner,side:2,uniforms:{uT:U.t,uCel:U.cel,uSun:U.sun,uRing:U.ring,uFoam:{value:0},uA:{value:o.inner?.9:.93},uIn:{value:o.inner?1:0},uPier:{value:0}},
 vertexShader:WAVE+`uniform float uIn;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=wv(w.xz)*(uIn>.5?.35:smoothstep(-70.,-12.,w.z));vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:WAVE+`varying vec3 vP;uniform sampler2D uCel;uniform vec3 uSun;uniform float uRing,uFoam,uA,uIn,uPier;
 void main(){vec2 p=vP.xz;float r=length(p);if(uIn<.5&&uRing>.5){float k=fract(-atan(p.y,p.x)*18./6.2831853)*2.,e=fract(k),q=clamp(e*5.,0.,1.)*clamp((1.-e)*5.,0.,1.);if(r<3.32+(k<1.?.17:-.17)*q*q*(3.-2.*q))discard;}float dist=length(cameraPosition-vP);float e=.05;
  float fd=1./(1.+dist*.028);vec2 g=vec2(wv(p+vec2(e,0.))-wv(p-vec2(e,0.)),wv(p+vec2(0.,e))-wv(p-vec2(0.,e)))/(2.*e);
  vec2 q=p*.11;vec3 a=texture2D(uCel,q+vec2(uT*.012,uT*.02)).rgb;float h0=texture2D(uCel,q*1.7+vec2(uT*.02,-uT*.013)).b+texture2D(uCel,q*3.9-vec2(uT*.03,uT*.02)).g*.5,hx=texture2D(uCel,(q+vec2(.004,0.))*1.7+vec2(uT*.02,-uT*.013)).b+texture2D(uCel,(q+vec2(.004,0.))*3.9-vec2(uT*.03,uT*.02)).g*.5,hz=texture2D(uCel,(q+vec2(0.,.004))*1.7+vec2(uT*.02,-uT*.013)).b+texture2D(uCel,(q+vec2(0.,.004))*3.9-vec2(uT*.03,uT*.02)).g*.5;
  g+=vec2(hx-h0,hz-h0)*7.*fd;vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(cameraPosition-vP);float fr=pow(1.-max(dot(n,v),0.),4.);
  vec3 deep=vec3(.002,.10,.12),shal=vec3(.008,.27,.28);vec3 col=mix(deep,shal,clamp(.45+g.x*.9-g.y*.9+(wv(p)*2.2),0.,1.));
  vec3 rf=reflect(-v,n);vec3 sky=mix(vec3(.16,.48,.55),vec3(.04,.27,.40),clamp(rf.y*1.2,0.,1.));col=mix(col,sky,clamp(fr*.6+.04,0.,.55));
  float sp=pow(max(dot(rf,uSun),0.),220.);col+=vec3(1.,.95,.82)*sp*2.2;
  float l=pow(a.r,2.6),f=0.;float ed=uIn>.5?smoothstep(2.55,3.15,r):smoothstep(6.4,3.3,r)*uRing;f+=ed*smoothstep(.9-ed*.8,1.0,l+ed*.3);
  float pr=uPier*(smoothstep(2.5,1.15,r));f+=pr*smoothstep(.95-pr*.75,1.05,l+pr*.22);
  float w=texture2D(uCel,vec2(p.x*.035+uT*.004,p.y*.12-uT*.01)).b;f+=smoothstep(.62,.72,w)*l*.4*fd*(1.-uIn);f+=smoothstep(.17,.22,wv(p))*l*.3;
  col=mix(col,vec3(.93,.98,.98),clamp(f,0.,1.));float haze=smoothstep(40.,150.,dist);col=mix(col,vec3(.12,.44,.50),haze*.6);
  gl_FragColor=vec4(col,mix(uA,1.,clamp(f+fr,0.,1.)));}`});
// the cut through the sea, facing the camera
export const waterFace=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{uT:U.t,uCel:U.cel,uDry:U.dry},
 vertexShader:WAVE+`varying vec3 vP;varying float vK;void main(){vec4 w=modelMatrix*vec4(position,1.);vK=uv.y;w.y=mix(-6.,wv(w.xz),uv.y);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vP;varying float vK;uniform float uT,uDry;uniform sampler2D uCel;void main(){vec3 c=mix(vec3(.005,.13,.20),vec3(.02,.36,.40),pow(vK,1.3));float a=mix(.42,.30,vK);
  float x=vP.x-vP.y*.45;float s=texture2D(uCel,vec2(x*.05+uT*.006,.3)).b*texture2D(uCel,vec2(x*.13-uT*.009,.7)).b;s=smoothstep(.24,.5,s)*pow(vK,1.5);c+=vec3(.4,.75,.7)*s*.6;a+=s*.12;
  float in0=smoothstep(3.3,3.0,abs(vP.x))*uDry;a*=1.-in0*.8;float d=(1.-vK)*6.;float e=smoothstep(.10,.03,d);c=mix(c,vec3(.85,.98,.98),e);a=max(a,e*.85);gl_FragColor=vec4(c,a);}`});
