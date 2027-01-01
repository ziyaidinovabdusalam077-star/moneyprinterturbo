import * as T from './three.module.min.js';
const D=await (await fetch('city.json')).json();for(const w of[500,600,800])await document.fonts.load(w+' 40px A','Aa Жя Ққ Әі °');
const HZ=location.search.includes('wide'),Z=(a,b)=>HZ?a:b,W=Z(1920,1080),H=Z(1080,1920),cv=document.getElementById('c'),_=document.body.classList.toggle('wide',HZ),R=new T.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.autoClear=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,W/H,5,2e5);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,eo=x=>1-Math.pow(1-cl(x),3);
const U={t:{value:0},grow:{value:0},night:{value:0},px:{value:.001},fogD:{value:9000},prog:{value:new Float32Array(5)},floors:{value:0},cp:{value:new T.Vector3()},refl:{value:null},res:{value:new T.Vector2(W,H)},clip:{value:0},rf:{value:1}};
const FOG=`uniform float fogD;uniform vec3 cp;uniform float night;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.72,.38,.22),vec3(.24,.20,.34),smoothstep(0.,.13,h));c=mix(c,vec3(.035,.06,.15),smoothstep(.08,.55,h));float w=max(0.,dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(-.9,0.,-.35))));return c*(.62+.55*w*w);}
vec3 fogit(vec3 c,vec3 p){vec3 d=p-cp;float f=1.-exp(-pow(length(d)/fogD,1.6));return mix(c,skyc(normalize(vec3(d.x,abs(d.y)*.2,d.z))),f*night);}`;
const mat=(v,f,o={})=>new T.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,...o});
const add=(g,m,o,layer=0)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=o;q.layers.set(layer);sc.add(q);return q};
const flat={depthWrite:false,depthTest:false,side:T.DoubleSide};
// ground: Sentinel-2 image, graded to dusk near the city
const tex=await new T.TextureLoader().loadAsync('sat.jpg');tex.anisotropy=8;tex.colorSpace=T.NoColorSpace;U.sat={value:tex};U.sb={value:new T.Vector4(...D.sat)};
{const g=new T.PlaneGeometry(4e5,4e5);g.rotateX(-Math.PI/2);add(g,mat(`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`uniform sampler2D sat;uniform vec4 sb;varying vec3 w;${FOG}
void main(){vec2 q=(vec2(w.x,-w.z)-sb.xy)/(sb.zw-sb.xy);vec3 c=texture2D(sat,clamp(q,0.,1.)).rgb;float e=smoothstep(0.,.06,q.x)*smoothstep(1.,.94,q.x)*smoothstep(0.,.06,q.y)*smoothstep(1.,.94,q.y);c=mix(vec3(.05,.08,.12),c,e);
float l=dot(c,vec3(.3,.5,.2));vec3 n=mix(vec3(l),c,.55)*vec3(.24,.26,.36)+vec3(.012,.018,.032);c=mix(c*1.05,n,night);gl_FragColor=vec4(fogit(c,w),1.);}`,flat),0);}
// parks as grass, footpaths
{const pos=[];for(const p of D.green){const o=p.map(a=>new T.Vector2(a[0],a[1]));if(o.length<3)continue;for(const f of T.ShapeUtils.triangulateShape(o,[]))for(const i of f)pos.push(o[i].x,0,-o[i].y)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));add(g,mat(`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec3 w;${FOG}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){float n=ns(w.xz*.03)*.5+ns(w.xz*.15)*.3,d=length(w-cp);n+=mix(.1,ns(w.xz*1.3)*.2,smoothstep(700.,100.,d));vec3 c=mix(vec3(.05,.095,.06),vec3(.115,.165,.075),n);gl_FragColor=vec4(fogit(c,w),night*.88);}`,{...flat,transparent:true}),.5)}
// water
{const pos=[];for(const p of D.w){const v=r=>r.map(a=>new T.Vector2(a[0],a[1]));const o=v(p[0]),hs=p.slice(1).map(v);if(o.length<3)continue;const f=T.ShapeUtils.triangulateShape(o,hs),a=[...o,...hs.flat()];for(const t of f)for(const i of t)pos.push(a[i].x,0,-a[i].y)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
add(g,mat(`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`uniform sampler2D refl;uniform vec2 res;uniform float t;varying vec3 w;${FOG}
void main(){vec2 s=gl_FragCoord.xy/res;float d=length(w-cp);float a=min(1.,900./d);vec2 r=vec2(sin(w.x*.21+t*1.3+sin(w.z*.13)*2.),sin(w.z*.34+t*1.7+sin(w.x*.1)*2.))*.006*a;vec3 m=vec3(0.);for(int i=0;i<5;i++)m+=texture2D(refl,s+r+vec2(0.,float(i-2)*.004)).rgb*.2;
vec3 v=normalize(cp-w);float f=.22+.78*pow(1.-max(v.y,0.),3.);vec3 c=vec3(.012,.04,.075)+m*f*.95;gl_FragColor=vec4(fogit(c,w),night);}`,{...flat,transparent:true}),1);}
// ribbons (roads, metro, routes)
function ribbon(lines,y=0){const P=[],O=[],S=[],C=[],I=[];let n=0;lines.forEach((l,k)=>{let s=0;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<.05)continue;const ux=dx/L,uy=dy/L;
for(const [p,e,q]of[[a,-1,-1],[a,-1,1],[b,1,-1],[b,1,1]]){P.push(p[0],y,-p[1]);O.push(ux*e-uy*q,0,-(uy*e+ux*q));S.push(e<0?s:s+L,e,q)}I.push(n,n+1,n+2,n+1,n+3,n+2);n+=4;s+=L}});
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('o',new T.Float32BufferAttribute(O,3));g.setAttribute('s',new T.Float32BufferAttribute(S,3));g.setIndex(I);return g}
const RV=(hw,px)=>`attribute vec3 o;attribute vec3 s;uniform float px;varying vec3 w,q;varying float A;void main(){vec4 v=viewMatrix*vec4(position,1.);float m=px*${px.toFixed(2)}*max(-v.z,1.);float h=max(${hw.toFixed(1)},m);A=min(1.,${hw.toFixed(1)}/m*1.6);w=position+o*h;q=s;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const road=(k,hw,px,c,a,o,tr=0)=>add(ribbon(D.r[k]||[]),mat(RV(hw,px),`varying vec3 w,q;varying float A;uniform float t;${FOG}
void main(){float r=length(w);float g=night*smoothstep(15000.,9000.,r)*${a.toFixed(2)};vec3 c=vec3(${c});float e=1.-smoothstep(.5,1.,abs(q.z));float a=g*A*(.45+.55*e);
float D=length(w-cp),nr=smoothstep(5200.,1800.,D)*step(.5,TR);if(nr>0.){float sd=sign(q.z),ln=q.x*sd,sp=ln/95.-t*.16*(1.+.25*sd),id=floor(sp),f=fract(sp),rn=fract(sin(id*12.9898+sd*4.1)*43758.5453);float wd=.035+D*.000012;float car=step(.35,rn)*smoothstep(wd,0.,abs(f-.3-.4*fract(rn*7.)))*smoothstep(.34,.0,abs(abs(q.z)-.45));
c+=mix(vec3(1.,.12,.06),vec3(1.,.9,.68),step(0.,sd))*car*nr*1.9;a=max(a,car*nr*g);float lp=smoothstep(.07+D*.00002,0.,abs(fract(q.x/38.)-.5))*smoothstep(.3,0.,abs(abs(q.z)-.9));c+=vec3(1.,.62,.28)*lp*nr*1.2;a=max(a,lp*nr*g);}
gl_FragColor=vec4(fogit(c,w),a);}`.replace('TR',tr.toFixed(1)).replace('smoothstep(15000.,9000.,r)',/motor|trunk|prim/.test(k)?'smoothstep(24000.,16000.,r)':'smoothstep(5500.,3500.,r)'),{...flat,transparent:true}),o);
D.r.foot=D.foot;road('foot',1.3,.28,'.36,.33,.31',.62,2);
for(const k of['residential','unclassified','living_street'])road(k,3,.5,'.17,.2,.3',.6,2);
road('tertiary',5.5,.6,'.2,.2,.27',.85,2,1);road('secondary',7.5,.7,'.27,.24,.27',.9,3,1);road('primary',9,.8,'.36,.28,.25',.92,3,1);road('trunk',10,1,'.46,.33,.24',.92,4,1);road('motorway',10,1.1,'.5,.34,.24',.95,4,1);
// light rail viaduct with trains
add(ribbon(D.rail,10),mat(RV(4.5,1.1),`varying vec3 w,q;varying float A;uniform float t;${FOG}
void main(){float f=fract(q.x/1500.-t*.016*sign(q.z)+.2);float tr=smoothstep(.0,.004,f)*smoothstep(.046,.042,f);vec3 c=mix(vec3(.2,.25,.33),vec3(.55,.95,1.)*1.25,tr*step(.12,abs(q.z)));gl_FragColor=vec4(fogit(c,w),night*min(1.,A)*smoothstep(15000.,9000.,length(w)));}`,{side:T.DoubleSide,transparent:true,depthWrite:false}),11);
const KEY=['lrt','mega','bait','khan','air'];
const COL=['.35,.85,1.','1.,.72,.3','1.,.72,.3','.35,.95,.8','1.,.5,.38'];
KEY.forEach((k,i)=>{const l=D.routes[k].pts,L=l.slice(1).reduce((s,p,j)=>s+Math.hypot(p[0]-l[j][0],p[1]-l[j][1]),0);const g=ribbon([l]);
for(const [o,a,x,hw,px]of[[5,.28,flat,22,8],[6,1,flat,7,2.6],[20,.32,{...flat},7,2.4]])add(g,mat(RV(hw,px),`varying vec3 w,q;varying float A;uniform float t;uniform float prog[5];uniform float rf;
void main(){float d=prog[${i}]*${(L+30).toFixed(1)};if(q.x>d||prog[${i}]<=0.)discard;float e=1.-smoothstep(${a<.3?'.0':'.75'},1.,abs(q.z));float h=exp(-abs(d-q.x)/${(L*.05).toFixed(1)});float f=exp(-pow(fract(q.x/${(L/2.2).toFixed(1)}-t*.7)-.5,2.)*90.);gl_FragColor=vec4(vec3(${COL[i]})*(1.05+h*.8+f*.6),rf*e*${a.toFixed(2)});}`,{...x,transparent:true}),o)});
// buildings
{const P=[],N=[],F=[],I=[];let n=0,seed=0;const pen=[];for(const [h,b,r]of D.b){seed++;let ar=0,cx=0,cy=0;for(let i=0;i<r.length;i++){const a=r[i],c=r[(i+1)%r.length];ar+=a[0]*c[1]-c[0]*a[1];cx+=a[0];cy+=a[1]}cx/=r.length;cy/=r.length;const cw=ar<0,q=cw?[...r].reverse():r,dist=Math.hypot(cx,cy);if(dist<45)continue;let u=0;const sd=seed*.6180339%1;
for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length],dx=c[0]-a[0],dy=c[1]-a[1],L=Math.hypot(dx,dy);if(L<.05)continue;for(const [p,y,uu]of[[a,b,u],[c,b,u+L],[c,h,u+L],[a,h,u]]){P.push(p[0],y,-p[1]);N.push(dy/L,0,dx/L);F.push(uu,sd,h,dist)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4;u+=L}
let f;try{f=T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(a[0],a[1])),[])}catch(e){continue}for(const p of q){P.push(p[0],h,-p[1]);N.push(0,1,0);F.push(-1,sd,h,dist)}for(const t of f)I.push(n+t[0],n+t[1],n+t[2]);n+=q.length}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('f',new T.Float32BufferAttribute(F,4));g.setIndex(I);
const m=mat(`attribute vec4 f;uniform float grow;varying vec3 w,n;varying vec4 q;flat varying float sd;void main(){float k=clamp((grow*9000.-f.w)/1400.,0.,1.);k=1.-pow(1.-k,3.);w=position;w.y*=k;n=normal;q=f;sd=f.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(k<=0.)gl_Position=vec4(2.,2.,2.,0.);}`,`varying vec3 w,n;varying vec4 q;flat varying float sd;uniform float clip;${FOG}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){if(clip>.5&&w.y<.3)discard;float tall=smoothstep(25.,160.,q.z);vec3 base=mix(mix(vec3(.15,.145,.175),vec3(.19,.15,.145),step(.6,fract(sd*7.3))),vec3(.12,.15,.23),tall)*(.85+.3*sd);
float s=max(0.,dot(n,normalize(vec3(-.8,.25,-.45))));vec3 c=base*(.75+.35*n.y)+vec3(.55,.27,.13)*s*(n.y>.5?.06:.3)+vec3(.05,.07,.13)*max(0.,n.x)*.6;
c*=mix(.55,1.,smoothstep(0.,22.,w.y));
if(q.x<0.){float d=length(w-cp);vec2 k=w.xz/7.;vec2 a=abs(fract(k)-.5),fk=fwidth(k);float l=(1.-smoothstep(.0,fk.x+.02,.5-max(a.x,a.y)))*smoothstep(1500.,300.,d);c=vec3(.15,.155,.185)*(.8+.35*sd)+vec3(.05,.025,.01)-l*.02+.03*step(.82,h2(floor(k)+sd))*smoothstep(1500.,300.,d);}
if(q.x>=0.){vec2 g=vec2(q.x/3.4,w.y/3.7),id=floor(g),r=fract(g);vec2 fw=fwidth(g);float aa=clamp(1.3-max(fw.x,fw.y)*1.6,0.,1.);float win=smoothstep(.12,.12+fw.x+.02,r.x)*smoothstep(.12,.12+fw.x+.02,1.-r.x)*smoothstep(.2,.2+fw.y+.02,r.y)*smoothstep(.12,.12+fw.y+.02,1.-r.y);
float rnd=h2(id+sd*91.),th=mix(.76,.7,tall);float lit=step(th,rnd);vec3 wc=mix(vec3(1.,.68,.34),vec3(.8,.88,1.),step(.8,h2(id*1.7+sd*13.)));float br=.35+.9*h2(id*2.3+sd);
float av=(1.-th)*.5*.75;vec3 em=mix(vec3(1.,.72,.42)*av,wc*lit*win*br,aa);c+=em*smoothstep(0.,1.,q.z/14.)*1.05;c=mix(c,c*1.25+vec3(.01,.015,.03),(1.-lit)*win*aa*.5);
float ed=smoothstep(1.6,0.,abs(w.y-q.z))*tall;c+=vec3(.35,.42,.6)*ed*.5;}
gl_FragColor=vec4(fogit(c,w),1.);}`,{side:T.DoubleSide,transparent:true});add(g,m,10);console.log('tris',I.length/3)}
// the fictional tower: 30 floors with wavy balconies
const FL=30,FH=3.3;{const P=[],N=[],F=[],I=[];let n=0;const M=48,prof=(i)=>{const k=i/FL,s=1-.06*k*k,rot=-.23;return Array.from({length:M},(_,j)=>{const a=j/M*2*Math.PI,c=Math.cos(a),d=Math.sin(a),e=2/3.4,x=Math.sign(c)*Math.pow(Math.abs(c),e)*19*s,y=Math.sign(d)*Math.pow(Math.abs(d),e)*13*s;return[x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot)]})};
const wall=(r,s,y0,y1,k,i)=>{for(let j=0;j<M;j++){const a=r[j],b=r[(j+1)%M],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);for(const [p,y]of[[a,y0],[b,y0],[b,y1],[a,y1]]){P.push(p[0]*s,y,-p[1]*s);N.push(dy/L,0,dx/L);F.push(i,k,j+(p===b?1:0))}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}};
const cap=(r,s,y,k,i,ny)=>{P.push(0,y,0);N.push(0,ny,0);F.push(i,k,0);for(const p of r){P.push(p[0]*s,y,-p[1]*s);N.push(0,ny,0);F.push(i,k,0)}for(let j=0;j<M;j++)I.push(n,n+1+j,n+1+(j+1)%M);n+=M+1};
for(let i=0;i<FL;i++){const r=prof(i),y=8+i*FH;wall(r,.93,y,y+FH,0,i);const bl=r.map((p,j)=>{const a=j/M*2*Math.PI,q=1.07+.055*Math.sin(3*a+i*.42)+.03*Math.sin(i*.21+1);return[p[0]*q,p[1]*q]});wall(bl,1,y-.1,y+.5,1,i);cap(bl,1,y+.5,1,i,1);cap(bl,1,y-.1,1,i,-1)}
const top=prof(FL);cap(top,1.05,8+FL*FH,1,FL-1,1);wall(top,1.05,8+FL*FH-.5,8+FL*FH+4,1,FL-1);
const pod=prof(0).map(p=>[p[0]*1.75,p[1]*1.9]);wall(pod,1,0,8,2,0);cap(pod,1,8,1,0,1);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('f',new T.Float32BufferAttribute(F,3));g.setIndex(I);
var tower=add(g,mat(`attribute vec3 f;uniform float floors;varying vec3 w,n,q;void main(){float k=clamp(floors-f.x,0.,1.);w=position;w.y+=(1.-k)*(1.-k)*26.;n=normal;q=f;gl_Position=k<=0.?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,n,q;uniform float floors,t;${FOG}
float h1(float x){return fract(sin(x*78.233+3.1)*43758.5453);}
void main(){vec3 c;vec3 v=normalize(cp-w);float s=max(0.,dot(n,normalize(vec3(-.8,.25,-.45)))),fl=floor(q.x+.5);
if(q.y>.5&&q.y<1.5){c=n.y<-.5?vec3(1.,.66,.34)*.5:n.y>.5?vec3(.36,.33,.34):vec3(.62,.56,.53)*(.5+.75*s+.15*max(0.,n.x))+vec3(.16,.09,.03);}
else{float id=floor(q.z/2.),f=fract(q.z/2.),y=fract((w.y-8.)/3.3),rn=h1(id+fl*17.),l=step(.42,rn);float m=smoothstep(.03,.07,f)*smoothstep(.03,.07,1.-f);
vec3 rf=reflect(-v,n);vec3 sk=skyc(normalize(vec3(rf.x,abs(rf.y)+.02,rf.z)));float fr=.18+.82*pow(1.-max(0.,dot(n,v)),4.);
vec3 room=mix(vec3(1.,.7,.38),vec3(1.,.86,.66),h1(id*3.+fl))*(.35+.4*h1(id*5.+fl*3.))*mix(.65,1.15,smoothstep(.1,.9,y));room*=1.-.35*smoothstep(.02,.0,abs(f-.33-.3*rn)-.035)*step(.6,h1(id+fl*3.));
c=mix(vec3(.028,.04,.065),room,l*.85)*m+vec3(.05,.05,.06)*(1.-m);c+=sk*fr*m*.75;if(q.y>1.5)c=mix(vec3(.3,.26,.24)*(.5+.6*s),vec3(1.,.72,.42)*.7,m*smoothstep(.0,.2,w.y/8.)*smoothstep(1.,.8,w.y/8.));}
float nw=clamp(1.-(floors-q.x)/5.,0.,1.)*step(floors,${FL}.);c+=vec3(1.,.7,.35)*nw*.9;gl_FragColor=vec4(fogit(c,w),1.);}`,{side:T.DoubleSide,transparent:true}),10,1);}
// landmarks as own simple models: Nur Alem sphere, Baiterek, Khan Shatyr
{const P=[],N=[],C=[],I=[];let n=0;const surf=(f,U,V_,k,o)=>{const at=(u,v)=>{const p=f(u,v),e=1e-3,a=f(u+e,v),b=f(u,Math.min(v+e,1)),g=f(u,Math.min(v+e,1)-e);const A=new T.Vector3(a[0]-p[0],a[1]-p[1],a[2]-p[2]),B=new T.Vector3(b[0]-g[0],b[1]-g[1],b[2]-g[2]);return[p,A.cross(B).normalize()]};
for(let j=0;j<=V_;j++)for(let i=0;i<=U;i++){const[p,m]=at(i/U,j/V_);P.push(p[0]+o[0],p[1],p[2]-o[1]);N.push(m.x,m.y,m.z);C.push(k,i/U,j/V_)}for(let j=0;j<V_;j++)for(let i=0;i<U;i++){const a=n+j*(U+1)+i,b=a+U+1;I.push(a,a+1,b+1,a,b+1,b)}n+=(U+1)*(V_+1)};
const TAU=2*Math.PI,cs=u=>[Math.cos(u*TAU),Math.sin(u*TAU)],L=D.lm;
surf((u,v)=>{const a=cs(u),e=(v-.5)*Math.PI;return[a[0]*40*Math.cos(e),60+40*Math.sin(e),a[1]*40*Math.cos(e)]},72,40,0,L.alem);
surf((u,v)=>{const a=cs(u),q=v<.5?[62-6*v,v*24]:[59-70*(v-.5),12+4*(v-.5)];return[a[0]*q[0],q[1],a[1]*q[0]]},64,8,1,L.alem);
surf((u,v)=>{const a=cs(u),e=(v-.5)*Math.PI;return[a[0]*11*Math.cos(e),97+11*Math.sin(e),a[1]*11*Math.cos(e)]},40,24,2,L.bait);
const br=v=>7+9*Math.pow(Math.abs(v-.45)/.55,2.6)*(v>.45?1:.7);
surf((u,v)=>{const a=cs(u);return[a[0]*4.5,v*88,a[1]*4.5]},20,4,4,L.bait);
for(let k=0;k<20;k++)surf((u,v)=>{const a=cs(k/20+v*.0),b=cs(u),q=br(v)+b[0]*.45;const c=cs(k/20);return[c[0]*q-c[1]*b[1]*.45,v*101,c[1]*q+c[0]*b[1]*.45]},5,26,3,L.bait);
surf((u,v)=>{const a=cs(u),s=1-v,q=Math.pow(s,1.75)*.86+s*.14,lean=v*v*-16;return[a[0]*98*q+lean,8+v*v*.0+ (Math.pow(v,1.0))*122,a[1]*86*q]},96,48,5,L.khan);
surf((u,v)=>{const a=cs(u);return[a[0]*99,v*8,a[1]*87]},96,2,1,L.khan);
surf((u,v)=>{const a=cs(u),q=1.4*(1-v)+.3;return[a[0]*q-16,118+v*32,a[1]*q]},8,2,3,L.khan);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('f',new T.Float32BufferAttribute(C,3));g.setIndex(I);
add(g,mat(`attribute vec3 f;uniform float grow;varying vec3 w,n,q;void main(){float k=clamp((grow*9000.-length(position.xz))/1400.,0.,1.);k=1.-pow(1.-k,3.);w=position;w.y*=k;n=normal;q=f;gl_Position=k<=0.?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,n,q;uniform float t,clip;${FOG}
float ln(float x,float k){float f=fwidth(x),d=abs(fract(x-.5)-.5);return (1.-smoothstep(k,k+f*1.2,d))*clamp(1.2-f*1.5,0.,1.);}
void main(){vec3 v=normalize(cp-w),m=normalize(n);if(dot(m,v)<0.)m=-m;float s=max(0.,dot(m,normalize(vec3(-.8,.25,-.45)))),fr=pow(1.-max(0.,dot(m,v)),3.);vec3 c;
if(q.x<.5){float g=max(ln(q.z*16.,.05),max(ln(q.y*28.+q.z*8.,.05),ln(q.y*28.-q.z*8.,.05)));vec3 a=mix(vec3(.05,.16,.34),vec3(.12,.5,.72),smoothstep(.1,.95,q.z));float fl=.55+.45*sin(floor(q.z*16.)*1.7+floor(q.y*28.)*2.3+t*.8);c=a*(.5+.5*fl)+s*vec3(.6,.32,.16)+fr*vec3(.5,.55,.75)+g*vec3(.3,.55,.7)*.55;}
else if(q.x<1.5)c=vec3(.2,.19,.22)+s*vec3(.4,.22,.12)+vec3(1.,.7,.38)*.35*ln(q.y*60.,.3)*step(.1,1.-abs(m.y));
else if(q.x<2.5){float g=max(ln(q.z*9.,.06),ln(q.y*18.,.06));c=vec3(1.,.66,.2)*(.75+.5*s+.5*fr)+g*vec3(.25,.15,.02);}
else if(q.x<3.5)c=vec3(.78,.8,.86)*(.62+.5*s);
else if(q.x<4.5)c=vec3(.2,.34,.5)+s*.3;
else{float g=max(ln(q.y*36.,.05),ln(q.z*14.,.05));vec3 a=mix(vec3(.1,.5,.5),vec3(.55,.35,.75),smoothstep(0.,.9,q.z+.12*sin(t*.5+q.y*6.283)));c=a*(.5+.25*(1.-q.z))+s*vec3(.55,.32,.2)+fr*vec3(.3,.35,.45)+g*vec3(.5,.6,.65)*.4;}
gl_FragColor=vec4(fogit(c,w),1.);}`,{side:T.DoubleSide,transparent:true}),10)}
// trees in the parks
{const b=new T.IcosahedronGeometry(1,2),g=new T.InstancedBufferGeometry();g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);const a=new Float32Array(D.trees.length*4);D.trees.forEach((p,i)=>a.set([p[0],p[2],-p[1],(i*.618)%1],i*4));g.setAttribute('k',new T.InstancedBufferAttribute(a,4));g.instanceCount=D.trees.length;
add(g,mat(`attribute vec4 k;uniform float grow,t;varying vec3 w,n;varying float s,y;void main(){float G=clamp((grow*9000.-length(k.xz))/1400.,0.,1.);vec3 p=position;p*=1.+.16*sin(p.x*5.+k.w*40.)*sin(p.z*6.+k.w*17.)*cos(p.y*5.)+.07*sin(p.x*13.+k.w*9.)*sin(p.y*12.+k.w*5.)*sin(p.z*14.);p.xz*=1.-.25*p.y;float h=k.y*G;w=vec3(k.x,0.,k.z)+vec3(p.x*h*.36,h*.56+p.y*h*.46,p.z*h*.36);w.x+=sin(t*1.1+k.w*30.+w.x*.03)*.12*p.y;n=normal;s=k.w;y=p.y;gl_Position=G<=0.?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,n;varying float s,y;${FOG}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 m=normalize(n);float D=length(w-cp),g=(h3(floor(w*3.2))*.6+h3(floor(w*7.))*.4-.5)*smoothstep(420.,60.,D);m=normalize(m+g*.9);float l=max(0.,dot(m,normalize(vec3(-.8,.25,-.45))));vec3 c=mix(vec3(.05,.1,.075),vec3(.1,.145,.07),s)*(.62+.5*y)*(1.+g*.9)+vec3(.5,.3,.12)*l*.3;gl_FragColor=vec4(fogit(c,w),1.);}`,{transparent:true}),10)}
// plot glow and light beam
{const g=new T.PlaneGeometry(420,420);g.rotateX(-Math.PI/2);add(g,mat(`varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec2 q;uniform float floors,t;void main(){float r=length(q);float a=exp(-r/55.)*.55*clamp(floors/8.,0.,1.);float p=fract(t*.45);a+=smoothstep(7.,0.,abs(r-p*200.))*(1.-p)*.5*clamp(floors/8.,0.,1.);gl_FragColor=vec4(vec3(1.,.68,.3)*a,a);}`,{...flat,transparent:true,blending:T.AdditiveBlending}),7,1);
const b=new T.PlaneGeometry(1,1);b.translate(0,.5,0);U.beam={value:0};add(b,mat(`varying vec2 q;uniform float px;uniform vec3 cp;void main(){q=vec2(position.x*2.,position.y);vec3 d=normalize(vec3(cp.z,0.,-cp.x));float L=length(cp);vec3 p=d*position.x*max(16.,px*26.*L)+vec3(0.,position.y*max(520.,L*.16),0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec2 q;uniform float beam;void main(){float a=pow(1.-abs(q.x),2.5)*pow(1.-q.y,1.4)*beam;gl_FragColor=vec4(vec3(1.,.72,.36)*a*1.3,a);}`,{side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}),19,1);}
// sky
{const g=new T.SphereGeometry(1,48,32);const m=add(g,mat(`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*1000.,1.);gl_Position=p.xyww;}`,`varying vec3 d;${FOG}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 n=normalize(d);vec3 c=skyc(n);vec2 g=vec2(atan(n.x,n.z)*160.,n.y*170.);vec2 i=floor(g);float s=step(.992,h2(i))*smoothstep(.35,.0,length(fract(g)-.5))*smoothstep(.25,.6,n.y);gl_FragColor=vec4(c+s*.5,1.);}`,{side:T.DoubleSide,depthTest:false,depthWrite:false}),-1);}
// post
const rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,...o}),A=rt(W,H,{samples:4}),RF=rt(W/2,H/2),B1=rt(W/4,H/4),B2=rt(W/4,H/4);U.refl.value=RF.texture;
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const V=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,pm=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false});
const bright=pm(`uniform sampler2D a;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=texture2D(a,u+vec2(float(i%2)-.5,float(i/2)-.5)*vec2(${2/W},${2/H})).rgb*.25;gl_FragColor=vec4(max(c-.55,0.),1.);}`,{a:{value:A.texture}});
const blur=pm(`uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)/32.);c+=texture2D(a,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fin=pm(`uniform sampler2D a,b;uniform float t,night,fl;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2))+t)*43758.5);}void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.85*night;c=mix(c,1.-exp(-c*1.85),night);c=pow(max(c,0.),vec3(mix(1.,.86,night)));vec2 v=u-.5;c*=1.-dot(v,v)*.55;c+=(h(gl_FragCoord.xy)-.5)*.018;c+=fl;gl_FragColor=vec4(c,1.);}`,{a:{value:A.texture},b:{value:B1.texture},t:U.t,night:U.night,fl:{value:0}});
const pass=(m,o)=>{qm.material=m;R.setRenderTarget(o);R.render(qs,qc)};
// camera path: t, target east, north, up, log distance, pitch from vertical, bearing
// one continuous take: keys are time, target east, north, up, log distance, pitch from vertical, bearing
const to=k=>D.routes[k].to,KEYT=[13,14.8,16.6,18.4,20.5];
const m_=(t,k,d,p,b,dx=0,dy=0)=>[t,to(k)[0]/2+dx,to(k)[1]/2+dy,0,d,p,b];
const AL=D.lm.alem,TAIL=[[23.3,16,185,45,260,34,-4],[23.9,10,125,40,120,46,2],[25.1,2,86,20,45,84,17],[30.5,-2,84,112,45,86,-15],[31.7,0,80,142,62,80,-12]];
const KV=[[0,0,-900,0,45000,0,-10],[.9,0,-900,0,42000,1,-10],[4.5,AL[0],AL[1]-20,40,760,64,-34],[6.5,AL[0]+10,AL[1]+330,40,860,68,-16],[8.6,0,10,60,520,72,0],[10.9,0,10,62,600,67,20],
m_(KEYT[0],'lrt',3500,46,8,0,0),m_(KEYT[1],'mega',5000,43,0,0,30),m_(KEYT[2],'bait',11200,38,-4,0,150),m_(KEYT[3],'khan',13500,36,-2,500,-100),m_(KEYT[4],'air',39000,22,6,-900,200),m_(21.3,'air',39600,22,7,-900,200),...TAIL,[33.8,0,10,86,400,73,2],[36.5,0,20,80,500,74,-8]];
const KW=[[0,0,-900,0,30000,0,-10],[.9,0,-900,0,28000,1,-10],[4.5,AL[0],AL[1],40,560,66,-34],[6.5,AL[0]+10,AL[1]+330,40,640,69,-16],[8.6,0,10,52,370,74,0],[10.9,0,10,54,430,69,20],
m_(KEYT[0],'lrt',2300,48,8),m_(KEYT[1],'mega',2900,46,0),m_(KEYT[2],'bait',6200,42,-4),m_(KEYT[3],'khan',7000,40,-2),m_(KEYT[4],'air',20500,26,6,-900,300),m_(21.3,'air',20900,26,7,-900,300),...TAIL,[33.8,0,10,74,290,76,2],[36.5,0,20,70,360,76,-8]],K=Z(KW,KV);
function raw(t){const n=K.length;let i=0;while(i<n-2&&t>K[i+1][0])i++;const f=(k,c)=>c===4?Math.log(K[k][4]):K[k][c],s=(k,c)=>(f(k+1,c)-f(k,c))/(K[k+1][0]-K[k][0]),tan=(k,c)=>{if(k===0)return s(0,c);if(k===n-1)return s(n-2,c);const a=s(k-1,c),b=s(k,c);return a*b<=0?0:2*a*b/(a+b)};
const a=K[i][0],h=K[i+1][0]-a,x=cl((t-a)/h),v=c=>{const p=f(i,c),q=f(i+1,c),m=tan(i,c)*h,o=tan(i+1,c)*h,x2=x*x,x3=x2*x;return(2*x3-3*x2+1)*p+(x3-2*x2+x)*m+(3*x2-2*x3)*q+(x3-x2)*o},d=Math.exp(v(4)),A=K[i],B=K[i+1],zoom=Math.abs(Math.log(B[4]/A[4]))>.5,k=zoom?(d-A[4])/(B[4]-A[4]):0;
// on strong zooms the target moves in step with the distance, so the ground does not race past
return[1,2,3].map(c=>zoom?lerp(A[c],B[c],k):v(c)).concat([v(4),v(5),v(6)])}
// Gaussian smoothing in time: no jerk at the keys
const HZs=60,SG=.38,TAB=[];{const R0=[];for(let i=-120;i<=37*HZs+120;i++)R0.push(raw(cl(i/HZs,0,36.5)));const w=[];let S=0;for(let j=-90;j<=90;j++){const g=Math.exp(-((j/HZs/SG)**2)/2);w.push(g);S+=g}for(let i=90;i<R0.length-90;i++){const o=[0,0,0,0,0,0];for(let j=-90;j<=90;j++)for(let c=0;c<6;c++)o[c]+=R0[i+j][c]*w[j+90]/S;TAB.push(o)}}
function path(t){const x=t*HZs+30,i=Math.floor(x),f=x-i,a=TAB[i],b=TAB[i+1];const o=a.map((v,c)=>lerp(v,b[c],f));o[3]=Math.exp(o[3]);return o}window.path=path;
function place(q){const [e,n,h,d,p,b]=q,P=p*Math.PI/180,B=b*Math.PI/180,g=new T.Vector3(e,h,-n);cam.up.set(Math.sin(B),1e-4+Math.sin(P),-Math.cos(B)).normalize();cam.position.set(e-Math.sin(B)*Math.sin(P)*d,h+Math.cos(P)*d,-(n-Math.cos(B)*Math.sin(P)*d));cam.lookAt(g);return d}
const ST=KEYT.map(a=>a-1),NAME=[['«Ұлы Дала» LRT','Станция LRT'],['Mega Silk Way','Торговый центр'],['Бәйтерек','Монумент Байтерек'],['Хан Шатыр','Торговый центр'],['Әуежай','Аэропорт']],LAST=1.15,X0=Z(110,84);
const ui=document.getElementById('ui');const prj=(e,n,h)=>{const v=new T.Vector3(e,h,-n).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z<1]};
const txt=(s,x,y,size,a,b,t,o={})=>{const i=eo((t-a)/.6),q=1-ss(b-.35,b,t);if(t<a||t>b)return'';return`<div class="t ${o.c||'big'}" style="left:${x}px;top:${y}px;font-size:${size}px;color:${o.col||'#fff'};opacity:${i*q};transform:translateY(${(1-i)*40}px);${o.s||''}">${s}</div>`};
// Kazakh line large, Russian line under it
const duo=(kk,ru,y,size,a,b,t,col)=>txt(kk,X0,y,size,a,b,t,{col})+txt(ru,X0+2,y+size*1.12,Math.round(size*.46),a+.15,b,t,{c:'sub'});
const pin=(e,n,h,s,o,g='',L0=90)=>{const[x,y,k]=prj(e,n,h);if(HZ&&!g)o*=ss(860,960,x);if(!k||o<=0||x<-60||x>W+60)return'';const L=L0*o,X=cl(x,200,W-200);return`<div class=pin style="left:${x}px;top:${y}px;height:${L}px;opacity:${o}"></div><div class="lab ${g}" style="left:${X}px;top:${y-L}px;opacity:${o}">${s}</div>`};
const two=(a,b)=>a===b?a:`${a}<small>${b}</small>`;
const shade=(y,h,d,o)=>HZ?`<div class=shade style="top:0;height:1080px;width:1150px;background:linear-gradient(90deg,rgba(4,8,18,${.88*o}) 20%,rgba(4,8,18,0))"></div>`:`<div class=shade style="top:${y}px;height:${h}px;background:linear-gradient(${d},rgba(4,8,18,${.86*o}),rgba(4,8,18,0))"></div>`;
let P5;const V0=24.9,V1=30.3,DUR=36;
window.seek=t=>{U.t.value=t;const P=path(t),vw=ss(22.6,24.6,t)*(1-ss(30.6,32.6,t));
cam.fov=lerp(38,Z(44,50),vw);const d=place(P),hgt=cam.position.y;
cam.near=cl(d*.03,2.5,1e5);cam.far=d*4+60000;if(HZ)cam.setViewOffset(W,H,-330*ss(5.6,7.6,t),0,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();U.px.value=2*Math.tan(cam.fov*Math.PI/360)/H;U.cp.value.copy(cam.position);
U.night.value=ss(1.3,3.6,t);U.grow.value=lerp(0,2,ss(2.3,5.2,t));U.floors.value=t<7.2?0:lerp(0,FL+12,ss(7.2,10,t));if(U.floors.value>FL+9)U.floors.value=200;
U.fogD.value=Math.max(7800,d*3.2);U.beam.value=ss(7.4,8.2,t)*lerp(.3,.9,ss(11.6,14,t))*(1-ss(21.4,23,t))+.3*ss(32.4,33.6,t);KEY.forEach((k,i)=>U.prog.value[i]=t>22.8?0:ss(0,1,(t-ST[i])/LAST));
U.rf.value=1-ss(22,22.7,t);cam.layers.enable(0);cam.layers.enable(1);
if(d<6500&&t>2){const c=cam.clone();U.clip.value=1;const p=cam.position,q=new T.Vector3();cam.getWorldDirection(q);
// mirrored view: flip world y in the view matrix, flip image back in clip space
const M=new T.Matrix4().makeScale(1,-1,1);c.matrixAutoUpdate=false;c.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(M);c.matrixWorld.copy(c.matrixWorldInverse).invert();c.matrixWorldAutoUpdate=false;
const hid=sc.children.filter(o=>o.renderOrder>=0&&o.renderOrder!==10);hid.forEach(o=>o.visible=false);const r=U.refl.value;U.refl.value=null;R.setRenderTarget(RF);R.clear();R.render(sc,c);U.refl.value=r;hid.forEach(o=>o.visible=true);U.clip.value=0}else{R.setRenderTarget(RF);R.setClearColor(0x0a1020,1);R.clear()}
R.setRenderTarget(A);R.setClearColor(0x050a14,1);R.clear();R.render(sc,cam);
pass(bright,B1);blur.uniforms.a.value=B1.texture;blur.uniforms.d.value.set(4/W*1.3,0);pass(blur,B2);blur.uniforms.a.value=B2.texture;blur.uniforms.d.value.set(0,4/H*1.3);pass(blur,B1);
pass(fin,null);
let h=`<div class=shade style="bottom:0;height:230px;background:linear-gradient(0deg,rgba(4,8,18,.8),rgba(4,8,18,0))"></div>`;
if(t<4.6){const y=Z(300,290);h+=shade(0,900,'180deg',1-ss(4,4.6,t))+txt('Сатып алушының<br>бір сұрағы бар:',X0,y,Z(74,84),-1,4.2,t,{s:'line-height:1.06'})+txt('Бұл қай жерде?',X0,y+Z(172,194),Z(104,118),.7,4.2,t,{col:'#f3b557'})+txt('Покупатель спрашивает:<br>где это находится?',X0+2,y+Z(312,352),Z(40,46),1,4.2,t,{c:'sub',s:'line-height:1.25'})}
h+=pin(...D.lm.alem,102,'Нұр Әлем',ss(4.4,4.8,t)*(1-ss(5.9,6.3,t)),HZ?'n':'');
if(t>7.3&&t<11.9){const o=1-ss(11.4,11.9,t);h+=shade(0,760,'180deg',ss(7.3,8,t)*o)+duo('Сіздің жобаңыз','Ваш проект',Z(380,290),Z(96,112),7.7,11.7,t,'#f3b557')+txt('Астана, сол жағалау · левый берег',X0+2,Z(560,480),Z(36,42),8.3,11.7,t,{c:'sub'})}
if(t>11.4&&t<23){const o=ss(11.5,12,t)*(1-ss(22.1,22.7,t)),cnt=ST.reduce((x,a)=>x+eo((t-a)/.4),0),RH=Z(96,100),y0=Z(360,1752-cnt*RH);h+=`<div style="opacity:${1-ss(22.1,22.6,t)}">`+shade(0,620,'180deg',o)+`<div class=shade style="bottom:0;height:${Z(0,2040-y0)}px;background:linear-gradient(0deg,rgba(4,8,18,${.94*o}) 62%,rgba(4,8,18,0))"></div>`+duo('Қанша шақырым?','Сколько километров?',Z(180,290),Z(88,98),11.8,60,t);
h+=pin(0,0,110,two('Сіздің жобаңыз','Ваш проект'),ss(12.2,12.6,t),'g');
KEY.forEach((k,i)=>{const a=ST[i],p=cl((t-a)/LAST);if(t<a)return;const q=D.routes[k],op=ss(.15,.5,t-a),end=q.to,nx=ST[i+1]||99;h+=pin(end[0],end[1],0,two(...(i===4?NAME[i]:i?[NAME[i][0],NAME[i][0]]:['LRT','LRT'])),ss(a+LAST-.4,a+LAST-.05,t)*(1-ss(nx+.1,nx+.45,t))*(1-ss(21,21.3,t)));
h+=`<div class=row style="top:${y0+i*RH}px;height:${RH}px;opacity:${op}"><b>${(q.km*ss(0,1,p)).toFixed(1).replace('.',',')}<i>км</i></b><span>${NAME[i][0]}<small>${NAME[i][1]}</small></span></div>`});
h+=`<div class=sub style="position:absolute;left:${X0}px;top:${Z(y0+cnt*RH+14,1772)}px;font-size:26px;opacity:${.85*ss(12,12.4,t)}">Жол бойынша қашықтық · Расстояние по дорогам</div></div>`}
if(t>V0-.3&&t<31.6){const o=ss(V0-.3,V0+.2,t)*(1-ss(30.9,31.5,t)),hh=t<25.7?(P5??=(p=>p[2]+Math.cos(p[4]*Math.PI/180)*p[3])(path(25.7))):hgt,f=Math.round(cl((hh-8)/FH,1,FL));h+=`<div style="opacity:${o}">`+shade(0,720,'180deg',.9)+duo('Терезеден көрініс','Вид из окна',Z(290,290),Z(80,92),V0,60,t)+`<div class="t big" style="left:${X0}px;top:${Z(450,460)}px;font-size:170px;color:#f3b557;font-variant-numeric:tabular-nums">${f}<span class=sub style="font-size:46px;color:#fff;margin-left:26px;letter-spacing:0">қабат · этаж</span></div></div>`;
h+=pin(...D.lm.adp,312,'Abu Dhabi Plaza',ss(25.3,25.8,t)*(1-ss(27.4,27.9,t)),'n',40)+pin(40,560,4,two('Ботаникалық бақ','Ботанический сад'),ss(26.6,27.1,t)*(1-ss(29,29.4,t)),'n',60)+pin(...D.lm.khan,152,'Хан Шатыр',ss(28.8,29.3,t)*(1-ss(30.7,31.1,t)),'n',40)}
if(t>32){h+=shade(0,1000,'180deg',ss(32.2,33,t))+txt('Сіздің жобаңыз.',X0,Z(280,290),Z(100,106),32.4,60,t)+txt('Осы картада.',X0,Z(392,416),Z(100,106),32.8,60,t,{col:'#f3b557'})+txt('Ваш проект. На этой карте.',X0+2,Z(526,566),Z(44,52),33.2,60,t,{c:'sub'})+txt('Құрылыс салушыларға арналған видео<br>Видео о локации для застройщиков',X0+2,Z(640,680),Z(32,38),33.7,60,t,{c:'sub',s:'line-height:1.4;opacity:.8'})}
ui.innerHTML=h;R.getContext().finish()};
window.cam=cam;window.ready=1;
