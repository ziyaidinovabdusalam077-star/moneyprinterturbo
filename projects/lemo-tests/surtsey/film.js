import * as THREE from 'three';
import {clamp,lerp,seg,ss,eo,eio,ei,hash,monotone,mulberry,TAU} from '/core/lib.js';
import {makePost} from './post.js';import {makeSea,waveH} from './sea.js';
export default ({g,a,w,s,e,dur,sub})=>{
const ev=[],QS=new URLSearchParams(location.search);
const tNot=s('s2'),tIsl=w('s2','island'),tBorn=w('s2','born')-.1,t3=s('s3'),tArea=w('s3','almost')-.1,t4=s('s4'),tKept=w('s4','kept')-.1,t5=s('s5'),tLand=w('s5','land')-.2,t6=s('s6'),tSea=w('s6','sea'),tWind=w('s6','wind'),tBird=w('s6','birds')-.3,t7=s('s7'),tLost=w('s7','lost')-.2,tHalf=w('s7','half')-.1,t8=s('s8'),tBack=w('s8','taking')-.1;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(1920,1080);R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;a.appendChild(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-10,10,5,-5,1,1600),post=makePost(R,sc,cam,1920,1080,{ssaa:+(QS.get('ssaa')??1),aoRadius:.7,aoScale:1.5,aoThickness:1});post.bloom.strength=.4;post.bloom.threshold=.92;post.bloom.radius=.55;
const sea=makeSea(sc);
const hemi=new THREE.HemisphereLight('#eef6fb','#b8ad98',1.1),sun=new THREE.DirectionalLight('#fff',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:140});sc.add(hemi,sun,sun.target);
const glow=new THREE.PointLight('#ff7a2a',0,16,1.4);glow.position.set(0,4.4,0);sc.add(glow);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.9,...o});
const mesh=(geo,m,p,x=0,y=0,z=0,sh=true)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=sh;q.receiveShadow=true;p.add(q);return q};
// tiles
const cells=[];for(let q=-4;q<=4;q++)for(let r=-4;r<=4;r++){const d=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(d>4)continue;const i=(q+9)*31+r;if(d==4&&hash(i)<.42)continue;const x=Math.sqrt(3)*(q+r/2),z=1.5*r;
 const h=d==0?2.5:d==1?3.1+hash(i)*.7:d==2?2.0+hash(i)*.7:d==3?1.0+hash(i)*.6:.45+hash(i)*.25;cells.push({q,r,d,x,z,h,i,n:Math.atan2(z,x)})}
cells.sort((A,B)=>(A.d+hash(A.i)*.9)-(B.d+hash(B.i)*.9));
const N=cells.length,rise=(k)=>k<7?tIsl-.55+k*.17:t3+.15+(k-7)/(N-8)*(tArea-t3+1.0);
const lost=[...cells].sort((A,B)=>(B.d+hash(B.i*2.1)*1.3)-(A.d+hash(A.i*2.1)*1.3)).slice(0,Math.round(N*.5));
cells.forEach((c,k)=>{c.t=rise(k);const G=new THREE.Group();G.position.set(c.x,0,c.z);sc.add(G);c.G=G;const dark=c.d<=1?'#5a4a48':c.d==2?'#6f5d55':c.d==3?'#8a7460':'#3f4048';c.c0=new THREE.Color(dark).offsetHSL(0,0,(hash(c.i*1.7)-.5)*.05);c.c1=new THREE.Color(hash(c.i*4)>.5?'#86bf62':'#79b058');
 mesh(new THREE.CylinderGeometry(.95,.95,c.h+3-.1,6),M(new THREE.Color(dark).multiplyScalar(.72)),G,0,(c.h-3)/2-.05,0);c.top=mesh(new THREE.CylinderGeometry(.96,.96,.2,6),M(c.c0),G,0,c.h-.1,0);
 c.green=c.d>=1&&c.d<=3&&hash(c.i*5.5)>.22;c.tg=t6+.5+hash(c.i*8.8)*2.6;c.deco=[];
 if(c.d==0){c.lava=mesh(new THREE.CylinderGeometry(.8,.8,.12,6),new THREE.MeshStandardMaterial({color:'#ff7a2a',emissive:'#ff5a12',emissiveIntensity:2.4,flatShading:true}),G,0,c.h+.06,0,false)}
 if(c.green)for(let j=0;j<2+(hash(c.i)>.5);j++){const an=hash(c.i+j*9)*TAU,rr=.2+hash(c.i*2+j)*.4;const big=hash(c.i*3+j)>.6;const m=mesh(big?new THREE.IcosahedronGeometry(.2,0):new THREE.ConeGeometry(.09,.34,5),M(['#5fa04e','#a5cf6b','#4f8f4a'][j%3]),G,Math.cos(an)*rr,c.h+(big?.1:.17),Math.sin(an)*rr);c.deco.push([m,c.tg+.25+j*.12])}
 if(k%1==0)ev.push({t:c.t,type:'tile',n:c.d*2+(k%3),big:c.d<2})});
lost.forEach((c,k)=>{c.tl=t7+.15+k/(lost.length-1)*(tHalf-t7+.5);ev.push({t:c.tl+.15,type:'drop',n:k})});
const last=[...cells].filter(c=>!c.tl&&c.d>=2).slice(-3);last.forEach((c,i)=>{c.tl=tBack+.15+i*.45;ev.push({t:c.tl+.15,type:'drop',n:20+i*3})});
const bounce=u=>u<=0?0:1-Math.exp(-4.2*u)*Math.cos(9*u);
// lava bombs, smoke
const rnd=mulberry(7),bombs=[...Array(34)].map((_,i)=>{const m=mesh(new THREE.IcosahedronGeometry(.1+rnd()*.13,0),new THREE.MeshStandardMaterial({color:'#ff8a3a',emissive:'#ff5a10',emissiveIntensity:2.6,flatShading:true}),sc,0,0,0,false);return{m,a:rnd()*TAU,v:1.2+rnd()*2.0,u:5.5+rnd()*3.5,p:rnd(),d:1.5+rnd()*.7}});
const puffs=[...Array(30)].map((_,i)=>{const m=mesh(new THREE.IcosahedronGeometry(1,0),M(['#3b3b44','#4d4c56','#66636b'][i%3]),sc,0,0,0,true);return{m,p:i/30,a:rnd()*TAU,r:.6+rnd()*.7}});
// boat
function mkBoat(c){const B=new THREE.Group();sc.add(B);const sh=new THREE.Shape();sh.moveTo(-.9,-.36);sh.lineTo(.55,-.36);sh.lineTo(1.15,0);sh.lineTo(.55,.36);sh.lineTo(-.9,.36);sh.closePath();const h=mesh(new THREE.ExtrudeGeometry(sh,{depth:.42,bevelEnabled:false}),M(c),B,0,-.12,0);h.rotation.x=-Math.PI/2;mesh(new THREE.BoxGeometry(.62,.5,.5),M('#fbf3e6'),B,-.35,.52,0);mesh(new THREE.BoxGeometry(.72,.1,.6),M('#4f7fb8'),B,-.35,.82,0);const L=mesh(new THREE.BoxGeometry(.06,.2,.34),new THREE.MeshStandardMaterial({color:'#ffd58a',emissive:'#ffb347',emissiveIntensity:1.6}),B,-.03,.56,0,false);mesh(new THREE.CylinderGeometry(.03,.03,.9,5),M('#7d5436'),B,.4,.7,0);B.L=L;return B}
const boat=mkBoat('#d9644a'),b2=[mkBoat('#4f7fb8'),mkBoat('#e0874f'),mkBoat('#6a5a8e')];
const putB=(B,x,z,rot,t,vis=1)=>{B.visible=vis>0;B.position.set(x,waveH(x,z,t)*.8,z);B.rotation.set(.04*Math.sin(t*1.7),rot,.05*Math.sin(t*2.1+x));B.scale.setScalar(vis)};
// sign, hut, scientists on one shore tile
const home=cells.find(c=>c.d==3&&c.q==0&&c.r==3)||cells.find(c=>c.d==3&&c.z>3&&!c.tl);home.tl=undefined;const hut=new THREE.Group();home.G.add(hut);hut.position.y=home.h;mesh(new THREE.BoxGeometry(.7,.45,.55),M('#fbf3e6'),hut,-.2,.22,-.2);const rf=mesh(new THREE.CylinderGeometry(.42,.42,.8,3),M('#c9504a'),hut,-.2,.56,-.2);rf.rotation.set(0,0,Math.PI/2);rf.scale.set(.72,1,1);
const ppl=[['#e0874f',.45,.25],['#3f8f86',.1,.5]].map(([c,x,z])=>{const q=new THREE.Group();home.G.add(q);q.position.set(x,home.h,z);mesh(new THREE.ConeGeometry(.11,.34,6),M(c),q,0,.17,0);mesh(new THREE.IcosahedronGeometry(.075,0),M('#f0c9a4'),q,0,.4,0);return q});
const sign=new THREE.Group();sc.add(sign);mesh(new THREE.CylinderGeometry(.07,.07,1.9,6),M('#7d5436'),sign,0,.55,0);{const D=mesh(new THREE.CylinderGeometry(.72,.72,.12,16),M('#d9402f'),sign,0,1.75,0);D.rotation.x=Math.PI/2;const b=mesh(new THREE.BoxGeometry(.95,.24,.16),M('#fff6e8'),sign,0,1.75,0)}
// seeds and birds
const seeds=[...Array(40)].map((_,i)=>({m:mesh(new THREE.IcosahedronGeometry(.07,0),M('#f7df8f',{emissive:'#f7df8f',emissiveIntensity:.35}),sc,0,0,0,false),i}));
const birds=[...Array(14)].map((_,i)=>{const B=new THREE.Group();sc.add(B);const wg=k=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.14, 0,0,.16, k*.62,0,.04],3));ge.computeVertexNormals();const m=new THREE.Mesh(ge,M(i%3?'#ffffff':'#3a3d48',{side:2}));m.castShadow=true;B.add(m);return m};B.l=wg(-1);B.r=wg(1);mesh(new THREE.ConeGeometry(.09,.5,5),M(i%3?'#f4f1ea':'#2f323c'),B).rotation.x=Math.PI/2;return B});
// sky keys: t zen hor deep shal sun sunI hemiI el az stars
const SK=[[0,'#3d4a6b','#d58f6a','#244a62','#4f8a92','#b9a3b8',1.0,1.0,24,250,.0],[tNot,'#2f3857','#a5604f','#1d3b52','#457781','#c08f96',.9,.8,20,250,.25],[t3+1,'#2a3352','#7d4a4a','#1a3650','#3f6f7c','#ff9a62',1.0,.6,18,240,.5],[t3+4.4,'#5b7fb0','#f3cfae','#2f7f98','#77c9c2','#ffe0b8',2.1,.95,28,225,0],[t4+.6,'#8fc4e8','#eaf4f2','#3aa3b8','#86e0d2','#fff6e8',2.6,1.1,42,215,0],[t7-.5,'#8fc4e8','#eaf4f2','#3aa3b8','#86e0d2','#fff3dd',2.6,1.1,40,200,0],[t8,'#7f97c4','#f4c9a8','#2f7f9b','#77c9c2','#ffd3a0',2.2,.95,24,185,0],[dur,'#5a6699','#f0a27e','#2a5f7f','#62aeb0','#ffb884',1.9,.8,15,180,.15]].map(k=>k.map((v,i)=>i&&i<6?new THREE.Color(v):v));
const cm=(k)=>monotone(CAM.map(q=>[q[0],q[k]]));
const CAM=[[0,4.6,.6,3.6,62,27,10.5],[tNot-1,3.4,.9,2.8,56,27,12],[tNot,1.2,1.4,1,50,28,13],[tBorn+.6,0,1.6,0,42,29,13.5],[tArea+1.4,0,1.2,0,18,32,20],[t4,0,1.2,0,8,33,20.5],[t5-.3,0,1,1,-6,31,21],[tLand+.2,home.x+.4,home.h*.8,home.z+.6,-22,29,8.6],[t6-.3,home.x+.2,home.h*.8,home.z+.4,-28,29,8.8],[tWind+.4,0,1.6,.4,-46,31,15],[tBird+1.4,0,2.0,0,-60,30,16.5],[t7+.3,0,1.2,0,-72,31,20],[tHalf+.6,0,1.0,0,-88,33,19],[t8+.4,0,1.0,0,-96,30,18],[dur,0,1.2,0,-116,24,30]];
const cf=[1,2,3,4,5,6].map(cm);
ev.push({t:.3,type:'horn'},{t:.2,type:'erupt',d:t3+4.2},{t:tNot-.1,type:'boom'},{t:tBorn,type:'boom'},{t:t3+2.4,type:'boom'},{t:tKept,type:'sign'},{t:tKept+.55,type:'horn',g:.5},{t:tLand,type:'pop',n:1},{t:tLand+.25,type:'pop',n:3},{t:tLand+.6,type:'pop',n:5},{t:tWind-.2,type:'wind',d:2},{t:tBird,type:'gulls',d:4.4});cells.filter(c=>c.green).forEach((c,i)=>{if(i%2==0)ev.push({t:c.tg,type:'pop',n:i%8,g:.6})});
const erupt=t=>seg(t,-1,.2)*(1-ss(seg(t,t3+3.6,t3+4.6)));
function draw(t){let i=0;while(i<SK.length-2&&t>SK[i+1][0])i++;const A=SK[i],B=SK[i+1],u=ss(seg(t,A[0],B[0])),C=k=>A[k].clone().lerp(B[k],u),V=k=>lerp(A[k],B[k],u);
 const [tx,ty,tz,az,el,fh]=cf.map(f=>f(t)),D=Math.max(300,fh*3),dg=Math.PI/180,ce=Math.cos(el*dg);cam.position.set(tx+D*ce*Math.sin(az*dg),ty+D*Math.sin(el*dg),tz+D*ce*Math.cos(az*dg));cam.lookAt(tx,ty,tz);const fw=fh*16/9;Object.assign(cam,{left:-fw/2,right:fw/2,top:fh/2,bottom:-fh/2,near:1,far:D+fh*5+800});cam.updateProjectionMatrix();
 const cot=1/Math.tan(el*dg),c=post.comp;c.camDist.value=D;const nr=1-ss(seg(fh,10,15)),day=nr*seg(t,t4,t5);c.hz0.value=lerp(.1,.7,day)*fh*cot;c.hz1.value=lerp(.55,1.3,day)*fh*cot;c.zen.value.copy(C(1));c.hor.value.copy(C(2));c.stars.value=V(10);c.time.value=t;post.tilt.band.value=.32;
 sea.U.uTime.value=t;sea.U.uDeep.value.copy(C(3));sea.U.uShal.value.copy(C(4));sea.U.uTgt.value.set(tx,tz);sea.U.uFwd.value.set(-Math.sin(az*dg),-Math.cos(az*dg));sea.U.uSpanF.value=fh;
 sun.color.copy(C(5));sun.intensity=V(6);hemi.intensity=V(7);const se=V(8)*dg,sa=(az+V(9)-120)*dg*0+V(9)*dg;sun.position.set(60*Math.cos(se)*Math.sin(sa),60*Math.sin(se),60*Math.cos(se)*Math.cos(sa));
 const E=erupt(t),bl=[];glow.intensity=E*lerp(.12,1,ss(seg(t,tNot-.2,tBorn)))*(70+25*Math.sin(t*13)+15*Math.sin(t*29));
 for(const k of cells){const up=bounce((t-k.t+.22)*1.5),dn=k.tl?ei(seg(t,k.tl,k.tl+.7)):0,sh=k.tl?Math.sin(t*50)*.05*seg(t,k.tl-.3,k.tl)*(1-dn):0;k.G.visible=t>k.t-.22&&dn<1;k.G.position.y=(up-1)*(k.h+1)-dn*(k.h+1.2);k.G.position.x=k.x+sh;k.G.rotation.z=dn*.25*(k.x>0?-1:1);k.G.rotation.x=dn*.25*(k.z>0?1:-1);bl.push([k.x,k.z,2.6,clamp(up)*(1-.55*dn)]);
  if(k.green)k.top.material.color.copy(k.c0).lerp(k.c1,ss(seg(t,k.tg,k.tg+.7)));for(const [m,tt] of k.deco){const q=t<tt?0:bounce((t-tt)*2);m.visible=q>.01;m.scale.setScalar(Math.max(q,.001))}
  if(k.lava){const q=1-ss(seg(t,t3+3.8,t4+.8));k.lava.material.emissiveIntensity=2.4*q*(.85+.15*Math.sin(t*9));k.lava.material.color.set('#ff7a2a').lerp(new THREE.Color('#3f4048'),1-q)}}
 sea.drawShallow(bl);
 const y0=t<tIsl-.3?0:lerp(0,2.5,ss(seg(t,tIsl-.3,tBorn)));
 for(const b of bombs){const u=((t/b.d+b.p)%1)*b.d,st=t-u;const on=E>.2&&st>tNot-.6;b.m.visible=on;if(on){const x=b.v*u,y=y0+b.u*u-5.2*u*u;b.m.position.set(Math.cos(b.a)*x,y,Math.sin(b.a)*x);b.m.visible=y>-.1;b.m.rotation.set(u*5,u*4,0)}}
 for(const q of puffs){const u=(t*.13+q.p)%1,st=t-u/.13,al=clamp(erupt(Math.max(st,0)))*seg(t,-3,0);const y=y0+u*9,k=q.r*(.35+u*2.0)*Math.min(1,(1-u)*4)*al;q.m.visible=k>.03;q.m.scale.setScalar(Math.max(k,.001));q.m.position.set(Math.cos(q.a)*(.2+u*.9)+u*u*-4.2,y,Math.sin(q.a)*(.2+u*.9)+u*u*1.5);q.m.rotation.set(q.a+t*.3,q.a*2+t*.2,0)}
 // boats
 const u1=ss(seg(t,0,tNot)),u1b=ss(seg(t,tNot,t3));putB(boat,lerp(8.4,5.8,u1)+u1b*2.2,lerp(6.6,4.6,u1)+u1b*2,2.45+u1b*2.2,t,t<t3+.8?1-seg(t,t3+.3,t3+.8):0);
 b2.forEach((B,j)=>{const an=[1.15,2.05,.25][j],q=ss(seg(t,t4+.1+j*.12,tKept+.35+j*.1)),z=eio(seg(t,tKept+.45+j*.12,t5+.9)),rd=lerp(17,10.6,q)+z*11,th=an+z*.35;putB(B,Math.cos(th)*rd,Math.sin(th)*rd,-th+lerp(Math.PI,0,ss(seg(t,tKept+.4+j*.12,tKept+1.1+j*.12))),t,t>t4&&t<t5+1.2?1:0)});
 {const q=bounce((t-tKept)*1.7)*(1-ss(seg(t,t5+.5,t5+1)));sign.visible=t>tKept&&q>.02;sign.scale.setScalar(Math.max(q,.001)*1.5);sign.position.set(0,2.6,0);sign.rotation.y=az*dg}
 if(t>t5&&t<t6+1.5){const q=eo(seg(t,t5+.2,tLand)),x=home.x+lerp(7,2.0,q),z=home.z+lerp(6,1.7,q);putB(boat,x,z,2.4,t,1-seg(t,t6+1,t6+1.5))}
 const hq=t<tLand+.6?0:bounce((t-tLand-.6)*1.8);hut.visible=hq>.01;hut.scale.setScalar(Math.max(hq,.001));ppl.forEach((q,j)=>{const k=t<tLand+j*.25?0:bounce((t-tLand-j*.25)*2);q.visible=k>.01&&t<t8;q.scale.setScalar(Math.max(k,.001)*1.35);q.position.y=home.h+Math.abs(Math.sin(t*5+j))*.03;q.rotation.y=Math.sin(t*1.3+j*2)});
 seeds.forEach(({m,i})=>{const byS=i<16,st=(byS?tSea-1.0:tWind-.9)+hash(i)*1.1,u=seg(t,st,st+1.8);m.visible=u>0&&u<1;const an=hash(i*3)*TAU*.5-.4,r=lerp(byS?10:12,byS?6.6:1+hash(i*5)*4,u),x=Math.cos(an)*r,z=Math.sin(an)*r;m.position.set(x,byS?waveH(x,z,t)+.08:lerp(6,1.6,u)+Math.sin(t*4+i)*.3,z);m.scale.setScalar(byS?1.5:1.2)});
 birds.forEach((B,i)=>{const q=ss(seg(t,tBird+i*.07,tBird+1.4+i*.07));B.visible=q>0;const an=t*(.55+.12*hash(i))+i*TAU/14*1.0,r=lerp(15,3.6+hash(i*2)*3,q);B.position.set(Math.cos(an)*r,lerp(8,4.3+hash(i*7)*1.8,q)+Math.sin(t*1.4+i)*.25,Math.sin(an)*r);B.rotation.set(0,-an,0);const f=Math.sin(t*9+i*2)*.55;B.l.rotation.z=-f;B.r.rotation.z=f;B.scale.setScalar(1.25)});
 post.composer.render();
 // overlay
 g.clearRect(0,0,1920,1080);const T=(str,x,y,z,o={})=>{g.save();g.globalAlpha=o.a??1;g.font=`${o.w||600} ${z}px ${o.f||'Quicksand'}`;g.letterSpacing=(o.ls||0)+'px';g.textAlign=o.al||'left';g.shadowColor='rgba(18,30,58,.75)';g.shadowBlur=14;g.shadowOffsetY=3;g.fillStyle='#fff8ec';g.fillText(str,x,y);g.restore()};
 const rise=(str,x,y,z,t0,t1,o={})=>{if(t<t0||t>t1)return;g.save();g.beginPath();g.rect(0,y-z*1.15,1920,z*1.4);g.clip();let X=x;g.font=`600 ${z}px Josefin`;g.letterSpacing='0px';[...str].forEach((c,i)=>{const q=bounce((t-t0-i*.035)*2);T(c,X,y+(1-q)*z*1.3,z,{f:'Josefin',a:1-seg(t,t1-.35,t1)});X+=(()=>{g.font=`600 ${z}px Josefin`;return g.measureText(c).width})()+z*(o.k??.12)});g.restore()};
 rise('NOVEMBER 14, 1963',120,150,44,.35,5.4);rise('SOUTH OF ICELAND',120,226,44,.8,5.4);
 rise('SURTSEY',120,210,120,tBorn-.1,t3+2.0,{k:.18});rise('2.7 KM²',120,200,104,tArea,t4+.1);rise('OF NEW LAND',124,268,42,tArea+.3,t4+.1);
 rise('ABOUT HALF',120,200,96,tHalf-.55,t8+.2);rise('OF THE LAND IS GONE',124,266,42,tHalf-.2,t8+.2);
 const cc=sub(t);if(cc){g.font='600 44px Quicksand';g.letterSpacing='0px';const wd=g.measureText(cc.s).width;T(cc.s,960-wd/2+26,1002,44);const x=960-wd/2-26,y=982,r=20;const P=k=>[x+Math.cos(k*Math.PI/3)*r,y+Math.sin(k*Math.PI/3)*r*.58];const f=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.fill()};const dn=p=>[p[0],p[1]+13];f([P(0),P(1),P(2),P(3),dn(P(3)),dn(P(2)),dn(P(1)),dn(P(0))],'#6f5d55');f([0,1,2,3,4,5].map(P),t<t6+1?'#a98a68':'#86bf62')}
}
return{draw,ev}}
