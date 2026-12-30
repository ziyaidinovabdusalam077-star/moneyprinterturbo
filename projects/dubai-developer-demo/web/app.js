import * as T from './three.module.min.js';
const D=await (await fetch('city.json')).json();await document.fonts.load('800 40px A');await document.fonts.load('600 40px A');
const HZ=location.search.includes('wide'),Z=(a,b)=>HZ?a:b,W=Z(1920,1080),H=Z(1080,1920),cv=document.getElementById('c'),_=document.body.classList.toggle('wide',HZ),R=new T.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.autoClear=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,W/H,5,2e5);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,eo=x=>1-Math.pow(1-cl(x),3);
const U={t:{value:0},grow:{value:0},night:{value:0},px:{value:.001},fogD:{value:9000},prog:{value:new Float32Array(5)},floors:{value:0},cp:{value:new T.Vector3()},refl:{value:null},res:{value:new T.Vector2(W,H)},clip:{value:0},view:{value:0}};
const FOG=`uniform float fogD;uniform vec3 cp;uniform float night;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.62,.33,.2),vec3(.20,.17,.30),smoothstep(0.,.13,h));c=mix(c,vec3(.035,.06,.15),smoothstep(.08,.55,h));float w=max(0.,dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(-.9,0.,-.35))));return c*(.62+.55*w*w);}
vec3 fogit(vec3 c,vec3 p){vec3 d=p-cp;float f=1.-exp(-pow(length(d)/fogD,1.6));return mix(c,skyc(normalize(vec3(d.x,abs(d.y)*.2,d.z))),f*night);}`;
const mat=(v,f,o={})=>new T.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,...o});
const add=(g,m,o,layer=0)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=o;q.layers.set(layer);sc.add(q);return q};
const flat={depthWrite:false,depthTest:false,side:T.DoubleSide};
// ground: Sentinel-2 image, graded to dusk near the city
const tex=await new T.TextureLoader().loadAsync('sat.jpg');tex.anisotropy=8;tex.colorSpace=T.NoColorSpace;U.sat={value:tex};U.sb={value:new T.Vector4(...D.sat)};
{const g=new T.PlaneGeometry(4e5,4e5);g.rotateX(-Math.PI/2);add(g,mat(`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`uniform sampler2D sat;uniform vec4 sb;varying vec3 w;${FOG}
void main(){vec2 q=(vec2(w.x,-w.z)-sb.xy)/(sb.zw-sb.xy);vec3 c=texture2D(sat,clamp(q,0.,1.)).rgb;float e=smoothstep(.185,.24,q.x)*smoothstep(1.,.94,q.x)*smoothstep(0.,.06,q.y)*smoothstep(1.,.94,q.y);c=mix(vec3(.05,.08,.12),c,e);
float l=dot(c,vec3(.3,.5,.2));vec3 n=mix(vec3(l),c,.35)*vec3(.17,.2,.32)+vec3(.012,.018,.035);c=mix(c*1.05,n,night);gl_FragColor=vec4(fogit(c,w),1.);}`,flat),0);}
// water
{const pos=[];for(const p of D.w){const v=r=>r.map(a=>new T.Vector2(a[0],a[1]));const o=v(p[0]),hs=p.slice(1).map(v);if(o.length<3)continue;const f=T.ShapeUtils.triangulateShape(o,hs),a=[...o,...hs.flat()];for(const t of f)for(const i of t)pos.push(a[i].x,0,-a[i].y)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
add(g,mat(`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`uniform sampler2D refl;uniform vec2 res;uniform float t;varying vec3 w;${FOG}
void main(){vec2 s=gl_FragCoord.xy/res;float d=length(w-cp);float a=min(1.,900./d);vec2 r=vec2(sin(w.x*.21+t*1.3+sin(w.z*.13)*2.),sin(w.z*.34+t*1.7+sin(w.x*.1)*2.))*.006*a;vec3 m=vec3(0.);for(int i=0;i<5;i++)m+=texture2D(refl,s+r+vec2(0.,float(i-2)*.004)).rgb*.2;
vec3 v=normalize(cp-w);float f=.22+.78*pow(1.-max(v.y,0.),3.);vec3 c=vec3(.012,.04,.075)+m*f*.95;gl_FragColor=vec4(fogit(c,w),night);}`,{...flat,transparent:true}),1);}
// ribbons (roads, metro, routes)
function ribbon(lines,hw,minpx,cols,id=-1){const P=[],O=[],S=[],C=[],I=[];let n=0;lines.forEach((l,k)=>{let s=0;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<.05)continue;const ux=dx/L,uy=dy/L;
for(const [p,e,q]of[[a,-1,-1],[a,-1,1],[b,1,-1],[b,1,1]]){P.push(p[0],0,-p[1]);O.push(ux*e-uy*q,0,-(uy*e+ux*q));S.push(e<0?s:s+L,e,q)}I.push(n,n+1,n+2,n+1,n+3,n+2);n+=4;s+=L}});
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('o',new T.Float32BufferAttribute(O,3));g.setAttribute('s',new T.Float32BufferAttribute(S,3));g.setIndex(I);return g}
const RV=(hw,px)=>`attribute vec3 o;attribute vec3 s;uniform float px;varying vec3 w,q;varying float A;void main(){vec4 v=viewMatrix*vec4(position,1.);float m=px*${px.toFixed(2)}*max(-v.z,1.);float h=max(${hw.toFixed(1)},m);A=min(1.,${hw.toFixed(1)}/m*1.6);w=position+o*h;q=s;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const road=(k,hw,px,c,a,o)=>add(ribbon(D.r[k]||[]),mat(RV(hw,px),`varying vec3 w,q;varying float A;uniform float t;${FOG}
void main(){float r=length(w);float g=night*smoothstep(15000.,9000.,r)*${a.toFixed(2)};vec3 c=vec3(${c});float e=1.-smoothstep(.5,1.,abs(q.z));gl_FragColor=vec4(fogit(c,w),g*A*(.45+.55*e));}`.replace('smoothstep(15000.,9000.,r)',/motor|trunk|prim/.test(k)?'smoothstep(24000.,16000.,r)':'smoothstep(5500.,3500.,r)'),{...flat,transparent:true}),o);
for(const k of['residential','unclassified','living_street'])road(k,3,.5,'.17,.2,.3',.6,2);
road('tertiary',4.5,.6,'.27,.28,.38',.8,2);road('secondary',5.5,.7,'.4,.36,.4',.85,3);road('primary',6.5,.8,'.62,.46,.36',.9,3);road('trunk',8,1,'.85,.55,.32',.9,4);road('motorway',8,1.1,'.95,.6,.32',.95,4);
const KEY=['metro','mall','difc','beach','dxb'];
const COL=['.35,.85,1.','1.,.72,.3','1.,.72,.3','.35,.95,.8','1.,.45,.35'];
KEY.forEach((k,i)=>{const l=D.routes[k].pts,L=l.slice(1).reduce((s,p,j)=>s+Math.hypot(p[0]-l[j][0],p[1]-l[j][1]),0);const g=ribbon([l]);
for(const [o,a,x,hw,px]of[[5,.28,flat,22,8],[6,1,flat,7,2.6],[20,.32,{...flat},7,2.4]])add(g,mat(RV(hw,px),`varying vec3 w,q;varying float A;uniform float t;uniform float prog[5];
void main(){float d=prog[${i}]*${(L+30).toFixed(1)};if(q.x>d||prog[${i}]<=0.)discard;float e=1.-smoothstep(${a<.3?'.0':'.75'},1.,abs(q.z));float h=exp(-abs(d-q.x)/${(L*.05).toFixed(1)});float f=exp(-pow(fract(q.x/${(L/2.2).toFixed(1)}-t*.7)-.5,2.)*90.);gl_FragColor=vec4(vec3(${COL[i]})*(1.05+h*.8+f*.6),e*${a.toFixed(2)});}`,{...x,transparent:true}),o)});
// buildings
{const P=[],N=[],F=[],I=[];let n=0,seed=0;const pen=[];for(const [h,b,r]of D.b){seed++;let ar=0,cx=0,cy=0;for(let i=0;i<r.length;i++){const a=r[i],c=r[(i+1)%r.length];ar+=a[0]*c[1]-c[0]*a[1];cx+=a[0];cy+=a[1]}cx/=r.length;cy/=r.length;const cw=ar<0,q=cw?[...r].reverse():r,dist=Math.hypot(cx,cy);if(dist<75&&h<60)continue;let u=0;const sd=seed*.6180339%1;
for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length],dx=c[0]-a[0],dy=c[1]-a[1],L=Math.hypot(dx,dy);if(L<.05)continue;for(const [p,y,uu]of[[a,b,u],[c,b,u+L],[c,h,u+L],[a,h,u]]){P.push(p[0],y,-p[1]);N.push(dy/L,0,dx/L);F.push(uu,sd,h,dist)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4;u+=L}
let f;try{f=T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(a[0],a[1])),[])}catch(e){continue}for(const p of q){P.push(p[0],h,-p[1]);N.push(0,1,0);F.push(-1,sd,h,dist)}for(const t of f)I.push(n+t[0],n+t[1],n+t[2]);n+=q.length}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('f',new T.Float32BufferAttribute(F,4));g.setIndex(I);
const m=mat(`attribute vec4 f;uniform float grow;varying vec3 w,n;varying vec4 q;flat varying float sd;void main(){float k=clamp((grow*9000.-f.w)/1400.,0.,1.);k=1.-pow(1.-k,3.);w=position;w.y*=k;n=normal;q=f;sd=f.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(k<=0.)gl_Position=vec4(2.,2.,2.,0.);}`,`varying vec3 w,n;varying vec4 q;flat varying float sd;uniform float clip;${FOG}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){if(clip>.5&&w.y<.3)discard;float tall=smoothstep(25.,220.,q.z);vec3 base=mix(vec3(.085,.1,.155),vec3(.10,.135,.22),tall)*(.85+.3*sd);
float s=max(0.,dot(n,normalize(vec3(-.8,.25,-.45))));vec3 c=base*(.75+.35*n.y)+vec3(.55,.27,.13)*s*(n.y>.5?.06:.3)+vec3(.05,.07,.13)*max(0.,n.x)*.6;
c*=mix(.55,1.,smoothstep(0.,22.,w.y));
if(q.x>=0.){vec2 g=vec2(q.x/3.4,w.y/3.7),id=floor(g),r=fract(g);vec2 fw=fwidth(g);float aa=clamp(1.3-max(fw.x,fw.y)*1.6,0.,1.);float win=smoothstep(.12,.12+fw.x+.02,r.x)*smoothstep(.12,.12+fw.x+.02,1.-r.x)*smoothstep(.2,.2+fw.y+.02,r.y)*smoothstep(.12,.12+fw.y+.02,1.-r.y);
float rnd=h2(id+sd*91.),th=mix(.86,.7,tall);float lit=step(th,rnd);vec3 wc=mix(vec3(1.,.68,.34),vec3(.8,.88,1.),step(.8,h2(id*1.7+sd*13.)));float br=.35+.9*h2(id*2.3+sd);
float av=(1.-th)*.5*.75;vec3 em=mix(vec3(1.,.72,.42)*av,wc*lit*win*br,aa);c+=em*smoothstep(0.,1.,q.z/14.)*1.05;c=mix(c,c*1.25+vec3(.01,.015,.03),(1.-lit)*win*aa*.5);
float ed=smoothstep(1.6,0.,abs(w.y-q.z))*tall;c+=vec3(.35,.42,.6)*ed*.5;}
gl_FragColor=vec4(fogit(c,w),1.);}`,{side:T.DoubleSide,transparent:true});add(g,m,10);console.log('tris',I.length/3)}
// the tower: 72 twisting floors
const FL=72,FH=3.7;{const P=[],N=[],F=[],I=[];let n=0;const M=48,prof=(i)=>{const k=i/FL,s=1-.22*k*k,rot=.5+i*.0165;return Array.from({length:M},(_,j)=>{const a=j/M*2*Math.PI,c=Math.cos(a),d=Math.sin(a),e=2/3.4,x=Math.sign(c)*Math.pow(Math.abs(c),e)*23*s,y=Math.sign(d)*Math.pow(Math.abs(d),e)*16.5*s;return[x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot)]})};
const wall=(r,s,y0,y1,k,i)=>{for(let j=0;j<M;j++){const a=r[j],b=r[(j+1)%M],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);for(const [p,y]of[[a,y0],[b,y0],[b,y1],[a,y1]]){P.push(p[0]*s,y,-p[1]*s);N.push(dy/L,0,dx/L);F.push(i,k,j+(p===b?1:0))}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}};
const cap=(r,s,y,k,i,ny)=>{P.push(0,y,0);N.push(0,ny,0);F.push(i,k,0);for(const p of r){P.push(p[0]*s,y,-p[1]*s);N.push(0,ny,0);F.push(i,k,0)}for(let j=0;j<M;j++)I.push(n,n+1+j,n+1+(j+1)%M);n+=M+1};
for(let i=0;i<FL;i++){const r=prof(i),y=8+i*FH;wall(r,.93,y,y+FH,0,i);wall(r,1.05,y-.1,y+.75,1,i);cap(r,1.05,y+.75,1,i,1);cap(r,1.05,y-.1,1,i,-1)}
const top=prof(FL);cap(top,1.05,8+FL*FH,1,FL-1,1);wall(top,1.05,8+FL*FH-.5,8+FL*FH+7,1,FL-1);
const pod=prof(0).map(p=>[p[0]*1.75,p[1]*1.9]);wall(pod,1,0,8,2,0);cap(pod,1,8,1,0,1);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('f',new T.Float32BufferAttribute(F,3));g.setIndex(I);
var tower=add(g,mat(`attribute vec3 f;uniform float floors;varying vec3 w,n,q;void main(){float k=clamp(floors-f.x,0.,1.);w=position;w.y+=(1.-k)*(1.-k)*26.;n=normal;q=f;gl_Position=k<=0.?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,n,q;uniform float floors,t;${FOG}
float h1(float x){return fract(sin(x*78.233+3.1)*43758.5453);}
void main(){vec3 c;float s=max(0.,dot(n,normalize(vec3(-.8,.25,-.45))));vec3 v=normalize(cp-w);if(q.y>.5&&q.y<1.5){c=vec3(1.,.66,.28)*(n.y<-.5?.55:.62+.5*s+.25*max(0.,n.x));}
else{float id=floor(q.z/2.);float l=step(.38,h1(id+q.x*17.));float m=smoothstep(.04,.1,fract(q.z/2.))*smoothstep(.04,.1,1.-fract(q.z/2.));c=vec3(.05,.075,.13)+vec3(.5,.26,.12)*s*.5+vec3(1.,.62,.3)*l*m*(.25+.45*h1(id*3.+q.x));c+=pow(1.-max(0.,dot(n,v)),3.)*vec3(.2,.22,.35);if(q.y>1.5)c=vec3(1.,.72,.42)*(.35+.35*m);}
float nw=clamp(1.-(floors-q.x)/9.,0.,1.)*step(floors,${FL}.);c+=vec3(1.,.7,.35)*nw*.9;gl_FragColor=vec4(fogit(c,w),1.);}`,{side:T.DoubleSide,transparent:true}),10,1);}
// plot glow and light beam
{const g=new T.PlaneGeometry(420,420);g.rotateX(-Math.PI/2);add(g,mat(`varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec2 q;uniform float floors,t;void main(){float r=length(q);float a=exp(-r/55.)*.55*clamp(floors/8.,0.,1.);float p=fract(t*.45);a+=smoothstep(7.,0.,abs(r-p*200.))*(1.-p)*.5*clamp(floors/8.,0.,1.);gl_FragColor=vec4(vec3(1.,.68,.3)*a,a);}`,{...flat,transparent:true,blending:T.AdditiveBlending}),7,1);
const b=new T.PlaneGeometry(1,1);b.translate(0,.5,0);U.beam={value:0};add(b,mat(`varying vec2 q;uniform float px;uniform vec3 cp;void main(){q=vec2(position.x*2.,position.y);vec3 d=normalize(vec3(cp.z,0.,-cp.x));float L=length(cp);vec3 p=d*position.x*max(16.,px*26.*L)+vec3(0.,position.y*max(900.,L*.16),0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec2 q;uniform float beam;void main(){float a=pow(1.-abs(q.x),2.5)*pow(1.-q.y,1.4)*beam;gl_FragColor=vec4(vec3(1.,.72,.36)*a*1.3,a);}`,{side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}),19,1);}
// sky
{const g=new T.SphereGeometry(1,48,32);const m=add(g,mat(`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*1000.,1.);gl_Position=p.xyww;}`,`varying vec3 d;${FOG}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 n=normalize(d);vec3 c=skyc(n);vec2 g=vec2(atan(n.x,n.z)*160.,n.y*170.);vec2 i=floor(g);float s=step(.992,h2(i))*smoothstep(.35,.0,length(fract(g)-.5))*smoothstep(.25,.6,n.y);gl_FragColor=vec4(c+s*.5,1.);}`,{side:T.DoubleSide,depthTest:false,depthWrite:false}),-1);}
// post
const rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,...o}),A=rt(W,H,{samples:4}),RF=rt(W/2,H/2),B1=rt(W/4,H/4),B2=rt(W/4,H/4);U.refl.value=RF.texture;
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const V=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,pm=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false});
const bright=pm(`uniform sampler2D a;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=texture2D(a,u+vec2(float(i%2)-.5,float(i/2)-.5)*vec2(${2/W},${2/H})).rgb*.25;gl_FragColor=vec4(max(c-.55,0.),1.);}`,{a:{value:A.texture}});
const blur=pm(`uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)/32.);c+=texture2D(a,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
const fin=pm(`uniform sampler2D a,b;uniform float t,night,fl;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2))+t)*43758.5);}void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.85*night;c=mix(c,1.-exp(-c*1.55),night);c=pow(max(c,0.),vec3(mix(1.,.86,night)));vec2 v=u-.5;c*=1.-dot(v,v)*.55;c+=(h(gl_FragCoord.xy)-.5)*.018;c+=fl;gl_FragColor=vec4(c,1.);}`,{a:{value:A.texture},b:{value:B1.texture},t:U.t,night:U.night,fl:{value:0}});
const pass=(m,o)=>{qm.material=m;R.setRenderTarget(o);R.render(qs,qc)};
// camera path: t, target east, north, up, log distance, pitch from vertical, bearing
const DV=18,EN=24,to=k=>D.routes[k].to.map(v=>v/2);
const m_=(t,k,d,p,b,dx=0,dy=0)=>[t,to(k)[0]+dx,to(k)[1]+dy,0,d,p,b];
const KV=[[0,-5200,-1500,0,47000,0,-6],[.7,-5000,-1300,0,45000,1,-6],[3.5,0,300,0,5200,42,-30],[4.7,0,120,90,1500,62,-30],[6.6,0,40,175,980,70,-16],[8.5,-40,80,150,1300,62,-4],
m_(10,'metro',3300,48,-8),m_(11.8,'mall',4300,47,4),m_(13.6,'difc',8800,42,8),m_(15.4,'beach',11800,38,0),m_(17.3,'dxb',30500,30,14,300,-1500),m_(18.1,'dxb',31000,30,13,300,-1500)];
const KW=[[0,-3800,-800,0,31500,0,-6],[.7,-3600,-700,0,30000,1,-6],[3.5,0,200,0,3700,42,-30],[4.7,0,100,60,1050,62,-30],[6.6,0,20,125,690,70,-16],[8.5,-40,50,110,860,62,-4],
m_(10,'metro',2500,48,-8,-230,60),m_(11.8,'mall',2800,47,4),m_(13.6,'difc',5600,42,8),m_(15.4,'beach',7600,38,0),m_(17.3,'dxb',19500,30,14),m_(18.1,'dxb',19900,30,13)],K=Z(KW,KV);
const E2=Z([[EN-.1,10,20,135,700,73,4],[27,5,30,140,790,73,14],[30.2,0,40,150,880,73,24]],[[EN-.1,20,40,215,1000,75,-30],[27,10,60,235,1150,74,-10],[30.2,0,90,250,1300,73,6]]);
function path(K,t){const n=K.length;let i=0;while(i<n-2&&t>K[i+1][0])i++;const f=(k,c)=>c===4?Math.log(K[k][4]):K[k][c],s=(k,c)=>(f(k+1,c)-f(k,c))/(K[k+1][0]-K[k][0]),tan=(k,c)=>{if(k===0)return s(0,c);if(k===n-1)return s(n-2,c);const a=s(k-1,c),b=s(k,c);return a*b<=0?0:2*a*b/(a+b)};
const a=K[i][0],h=K[i+1][0]-a,x=cl((t-a)/h);return[1,2,3,4,5,6].map(c=>{const p=f(i,c),q=f(i+1,c),m=tan(i,c)*h,o=tan(i+1,c)*h,x2=x*x,x3=x2*x,v=(2*x3-3*x2+1)*p+(x3-2*x2+x)*m+(3*x2-2*x3)*q+(x3-x2)*o;return c===4?Math.exp(v):v})}
function place(q){const [e,n,h,d,p,b]=q,P=p*Math.PI/180,B=b*Math.PI/180,g=new T.Vector3(e,h,-n);cam.up.set(Math.sin(B),1e-4+Math.sin(P),-Math.cos(B)).normalize();cam.position.set(e-Math.sin(B)*Math.sin(P)*d,h+Math.cos(P)*d,-(n-Math.cos(B)*Math.sin(P)*d));cam.lookAt(g);return d}
const ST=[9,10.8,12.6,14.4,16.2],NAME=['Business Bay Metro','Dubai Mall','DIFC','Jumeirah Beach','DXB Terminal 3'],LAST=1.15;
const ui=document.getElementById('ui');const prj=(e,n,h)=>{const v=new T.Vector3(e,h,-n).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z<1]};
const txt=(s,x,y,size,a,b,t,o={})=>{const i=eo((t-a)/.45),q=1-ss(b-.3,b,t);if(t<a||t>b)return'';return`<div class="t ${o.c||'big'}" style="left:${x}px;top:${y}px;font-size:${size}px;color:${o.col||'#fff'};opacity:${i*q};transform:translateY(${(1-i)*46}px);${o.s||''}">${s}</div>`};
const pin=(e,n,h,s,o,g='')=>{const[x,y,k]=prj(e,n,h);if(HZ&&!g)o*=ss(890,970,x);if(!k||o<=0)return'';const L=90*o,X=cl(x,190,W-190);return`<div class=pin style="left:${x}px;top:${y}px;height:${L}px;opacity:${o}"></div><div class="lab ${g}" style="left:${X}px;top:${y-L}px;opacity:${o}">${s}</div>`};
const shade=(y,h,d,o)=>HZ?`<div class=shade style="top:0;height:1080px;width:1150px;background:linear-gradient(90deg,rgba(4,8,18,${.9*o}) 20%,rgba(4,8,18,0))"></div>`:`<div class=shade style="top:${y}px;height:${h}px;background:linear-gradient(${d},rgba(4,8,18,${.86*o}),rgba(4,8,18,0))"></div>`;
window.seek=t=>{U.t.value=t;const v=t>=DV&&t<EN,e=t>=EN;let d,far=false;U.view.value=v?1:0;
const fl=v?lerp(4,66,ss(DV+.35,EN-.7,t)):0;
if(v){const y=8+fl*FH,k=(t-DV)/(EN-DV);cam.up.set(0,1,0);cam.fov=46;cam.position.set(9,y,-24);const az=lerp(6,14,ss(0,1,k))*Math.PI/180;cam.lookAt(9+Math.sin(az)*1300,lerp(430,425,k),-24-Math.cos(az)*1300);d=1400}
else{cam.fov=38;d=place(path(e?E2:K,t))}
cam.near=v?4:Math.max(4,d*.03);cam.far=v?1e5:d*4+60000;if(HZ)cam.setViewOffset(W,H,-(v||e?330:330*ss(3.4,4.8,t)),0,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();U.px.value=2*Math.tan(cam.fov*Math.PI/360)/H;U.cp.value.copy(cam.position);
U.night.value=v||e?1:ss(1.3,3.3,t);U.grow.value=v||e?2:lerp(0,2,ss(2.5,5.6,t));U.floors.value=e?200:v?0:t<4.8?0:lerp(0,FL+12,ss(4.8,7.3,t));if(U.floors.value>FL+9)U.floors.value=200;
U.fogD.value=v||e?7500:Math.max(9000,d*3.2);U.beam.value=v?0:e?.35:ss(5,5.8,t)*lerp(.35,.9,ss(9,12,t));KEY.forEach((k,i)=>U.prog.value[i]=v?0:e?0:ss(0,1,(t-ST[i])/LAST));
cam.layers.enable(0);v?cam.layers.disable(1):cam.layers.enable(1);
if(d<6500&&t>2){const c=cam.clone();U.clip.value=1;const p=cam.position,q=new T.Vector3();cam.getWorldDirection(q);
// mirrored view: flip world y in the view matrix, flip image back in clip space
const M=new T.Matrix4().makeScale(1,-1,1);c.matrixAutoUpdate=false;c.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(M);c.matrixWorld.copy(c.matrixWorldInverse).invert();c.matrixWorldAutoUpdate=false;
const hid=sc.children.filter(o=>o.renderOrder>=0&&o.renderOrder!==10);hid.forEach(o=>o.visible=false);const r=U.refl.value;U.refl.value=null;R.setRenderTarget(RF);R.clear();R.render(sc,c);U.refl.value=r;hid.forEach(o=>o.visible=true);U.clip.value=0}else{R.setRenderTarget(RF);R.setClearColor(0x0a1020,1);R.clear()}
R.setRenderTarget(A);R.setClearColor(0x050a14,1);R.clear();R.render(sc,cam);
pass(bright,B1);blur.uniforms.a.value=B1.texture;blur.uniforms.d.value.set(4/W*1.3,0);pass(blur,B2);blur.uniforms.a.value=B2.texture;blur.uniforms.d.value.set(0,4/H*1.3);pass(blur,B1);
fin.uniforms.fl.value=Math.max(0,.55*(1-Math.abs(t-DV)/.14),.55*(1-Math.abs(t-EN)/.14));pass(fin,null);
let h=`<div class=shade style="bottom:0;height:230px;background:linear-gradient(0deg,rgba(4,8,18,.8),rgba(4,8,18,0))"></div>`;
if(t<4.4){h+=shade(0,900,'180deg',1-ss(3.9,4.4,t));h+=txt('Your buyer has<br>one question:',Z(110,84),Z(330,300),Z(84,92),-1,3.9,t,{s:'line-height:1.02'})+txt('Where is it?',Z(110,84),Z(525,520),Z(136,146),.75,3.9,t,{col:'#f3b557'})}
if(t>5&&t<8.9){const o=1-ss(8.5,8.9,t);h+=shade(0,760,'180deg',ss(5.2,5.8,t)*o);h+=txt('Your tower',Z(110,84),Z(420,290),Z(128,150),5.4,8.7,t,{col:'#f3b557'})+txt('Business Bay, Dubai',Z(114,88),Z(562,450),Z(54,64),6,8.7,t,{s:'font-weight:600;letter-spacing:0;font-stretch:100%'})}
if(t>8.5&&t<DV){const o=ss(8.5,8.9,t),cnt=ST.reduce((x,a)=>x+eo((t-a)/.4),0),y0=Z(355,1762-cnt*92);h+=shade(0,620,'180deg',o)+`<div class=shade style="bottom:0;height:${Z(0,2050-y0)}px;background:linear-gradient(0deg,rgba(4,8,18,${.94*o}) 62%,rgba(4,8,18,0))"></div>`;h+=txt('How far is it?',Z(110,84),Z(190,290),Z(96,112),8.8,DV+1,t);
h+=pin(0,0,275,'Your tower',ss(9,9.3,t),'g');
KEY.forEach((k,i)=>{const a=ST[i],p=cl((t-a)/LAST);if(t<a)return;const q=D.routes[k],op=ss(.18,.42,t-a),end=q.pts[q.pts.length-1],nx=ST[i+1]||99;h+=pin(end[0],end[1],0,NAME[i],ss(a+LAST-.4,a+LAST-.1,t)*(1-ss(nx+.1,nx+.4,t)));
h+=`<div class=row style="top:${y0+i*92}px;opacity:${op}"><b>${(q.km*ss(0,1,p)).toFixed(1)}<i>km</i></b><span>${NAME[i]}</span></div>`});
h+=`<div class=t style="left:${Z(110,84)}px;top:${Z(y0+cnt*92+14,1772)}px;font-size:26px;font-weight:500;opacity:${.75*ss(9,9.4,t)}">Driving distance by road</div>`}
if(v){h+=shade(0,700,'180deg',.9);h+=txt('The view',Z(110,84),Z(330,290),Z(104,112),DV+.1,EN+1,t);h+=`<div class="t big" style="left:${Z(110,84)}px;top:${Z(448,410)}px;font-size:190px;color:#f3b557;font-variant-numeric:tabular-nums"><span style="font-size:70px;color:#fff;margin-right:24px;letter-spacing:0">Floor</span>${Math.round(fl)}</div>`;h+=pin(...D.burj,835,'Burj Khalifa',ss(DV+3.1,DV+3.5,t)*(1-ss(EN-.4,EN-.1,t)))}
if(e){h+=shade(0,1000,'180deg',ss(EN,EN+.5,t));h+=txt('Your project.',Z(110,84),Z(310,290),Z(112,132),EN+.25,40,t)+txt('On this map.',Z(110,84),Z(424,424),Z(112,132),EN+.8,40,t,{col:'#f3b557'})+txt('Location film for developers.<br>Vertical, widescreen, any language.',Z(114,88),Z(580,600),Z(38,46),EN+1.5,40,t,{s:'font-weight:600;letter-spacing:0;font-stretch:100%;line-height:1.3'})}
ui.innerHTML=h;R.getContext().finish()};
window.ready=1;
