// The hero as a real 3D figure: a site worker with joints, vest, gloves, boots and a face that can act.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {clamp,lerp,TAU} from '/core/lib.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},ctex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export function makeFigure(sc,under,o={}){
 const S=(c,q={})=>under(new THREE.MeshStandardMaterial({color:c,roughness:.7,...q}));
 const skin=S(o.skin||'#E3A277',{roughness:.5,emissive:'#8A4A2C',emissiveIntensity:.38}),navy=S(o.trousers||'#22324F',{roughness:.85}),shirt=S(o.shirt||'#2E4468',{roughness:.85}),glove=S('#24282E',{roughness:.6}),boot=S('#6B4524',{roughness:.5}),sole=S('#17191D',{roughness:.7}),hel=S(o.helmet||'#E23B22',{roughness:.22}),band=S('#DDE3E6',{roughness:.3,metalness:.35}),hair=S('#3A2417',{roughness:.8});
 const G=new THREE.Group(),B=new THREE.Group();sc.add(G);G.add(B);
 const add=(g,m,p,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q},grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
 const limb=(r0,r1,L)=>{const v=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;v.push(new THREE.Vector2(Math.max(1e-4,Math.sin(a)*r1),-L-Math.cos(a)*r1))}for(let i=1;i<8;i++){const u=i/8;v.push(new THREE.Vector2(lerp(r1,r0,u)+Math.sin(u*Math.PI)*.012,-L*(1-u)))}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;v.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r0),Math.sin(a)*r0))}return new THREE.LatheGeometry(v,28)};
 const TH=.55,SHN=.5,FT=.115,HIP=TH+SHN+FT;
 // legs
 const legs=[-1,1].map(k=>{const h=grp(B,k*.135,HIP,0);add(limb(.148,.115,TH),navy,h);const n=grp(h,0,-TH,0);add(limb(.115,.092,SHN-.04),navy,n);add(new THREE.CylinderGeometry(.111,.107,.075,28),band,n,0,-.22,0);const f=grp(n,0,-SHN,0);
  add(new THREE.CylinderGeometry(.098,.108,.16,28),boot,f,0,.03,0);const b=add(new THREE.SphereGeometry(1,28,18),boot,f,0,-.045,.085);b.scale.set(.112,.085,.2);const s=add(new RoundedBoxGeometry(.215,.05,.41,4,.024),sole,f,0,-.09,.075);return{h,n,f}});
 // body with the vest
 const T=grp(B,0,HIP,0);{const p=add(new THREE.SphereGeometry(1,32,22),navy,T,0,.03,0);p.scale.set(.285,.19,.2)}
 const vc=cv(1024,512),v=vc.getContext('2d');v.fillStyle=o.vest||'#FF6A13';v.fillRect(0,0,1024,512);for(let i=0;i<9000;i++){v.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(90,20,0,.05)';v.fillRect(Math.random()*0+((i*397)%1024),(i*211)%512,3,2)}
 const stripe=(a,b)=>{v.fillStyle='#E6F23A';v.fillRect(0,a-9,1024,b-a+18);v.fillStyle='#DCE3E6';v.fillRect(0,a,1024,b-a);v.fillStyle='rgba(120,135,145,.25)';for(let x=0;x<1024;x+=10)v.fillRect(x,a,2,b-a)};stripe(300,342);stripe(400,442);
 for(const x of [410,614,154,870]){v.fillStyle='#E6F23A';v.fillRect(x-29,0,58,300);v.fillStyle='#DCE3E6';v.fillRect(x-20,0,40,300)}
 v.fillStyle=o.shirt||'#2E4468';v.beginPath();v.moveTo(452,0);v.lineTo(512,165);v.lineTo(572,0);v.fill();v.strokeStyle='#A93A00';v.lineWidth=5;v.beginPath();v.moveTo(452,0);v.lineTo(512,165);v.lineTo(512,512);v.moveTo(572,0);v.lineTo(512,165);v.stroke();
 const vt=ctex(vc);vt.wrapS=THREE.RepeatWrapping;vt.offset.x=.5;const vm=S('#fff',{map:vt,roughness:.75});
 const prof=[[.262,-.06],[.285,0],[.282,.12],[.285,.25],[.305,.4],[.315,.52],[.3,.6],[.255,.66],[.19,.7],[.12,.725],[.001,.73]].map(q=>new THREE.Vector2(...q));const sp=new THREE.SplineCurve(prof).getPoints(40).map(q=>new THREE.Vector2(Math.max(.001,q.x),q.y));const tg=new THREE.LatheGeometry(sp,56);{const p=tg.attributes.position,uv=tg.attributes.uv;for(let i=0;i<p.count;i++){uv.setY(i,clamp((p.getY(i)+.06)/.79))}}
 const tor=add(tg,vm,T);tor.scale.z=.7;const rim=add(new THREE.TorusGeometry(.268,.016,10,48),S('#C94A06'),T,0,-.055,0);rim.rotation.x=Math.PI/2;rim.scale.y=.7;
 // arms
 const arms=[-1,1].map(k=>{const s=grp(T,k*.325,.56,0);add(limb(.108,.08,.4),shirt,s);const cuff=add(new THREE.TorusGeometry(.105,.02,10,32),S('#C94A06'),s,0,.0,0);cuff.rotation.y=Math.PI/2;cuff.position.x=-k*.035;const e=grp(s,0,-.4,0);add(limb(.08,.064,.33),shirt,e);add(new THREE.CylinderGeometry(.086,.083,.055,24),band,e,0,-.13,0);
  const h=grp(e,0,-.36,0);add(new THREE.CylinderGeometry(.07,.078,.09,24),glove,h,0,.0,0);add(new RoundedBoxGeometry(.085,.15,.14,5,.04),glove,h,0,-.09,0);for(let i=0;i<4;i++){const f=add(new THREE.CapsuleGeometry(.022,.07,6,12),glove,h,-k*.012,-.19+Math.abs(i-1.4)*.01,-.051+i*.034);f.rotation.z=-k*.18}const th=add(new THREE.CapsuleGeometry(.024,.065,6,12),glove,h,-k*.012,-.1,.085);th.rotation.x=-.65;return{s,e,h}});
 // head
 add(new THREE.CylinderGeometry(.088,.1,.16,28),skin,T,0,.76,0);{const c=add(new THREE.TorusGeometry(.105,.03,12,36),shirt,T,0,.72,0);c.rotation.x=Math.PI/2}
 const N=grp(T,0,.8,0),hg=new THREE.SphereGeometry(.245,48,36);N.scale.setScalar(1.17);const shapeHead=(g)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=clamp(-y/.245);x*=.93-.16*d*d;z*=.95-.05*d;y*=1.1;p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g};add(shapeHead(hg),skin,N,0,.22,0);
 const fc=cv(768,768),f=fc.getContext('2d'),ft=ctex(fc);const pg=shapeHead(new THREE.SphereGeometry(.2475,48,40,Math.PI/2-.95,1.9,Math.PI*.24,Math.PI*.6));const fm=add(pg,new THREE.MeshStandardMaterial({map:ft,emissiveMap:ft,emissive:'#fff',emissiveIntensity:.3,transparent:true,roughness:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),N,0,.22,0);fm.castShadow=false;
 {const n=add(new THREE.SphereGeometry(.042,20,16),skin,N,0,.185,.238);n.scale.set(.9,1.05,1)}for(const k of [-1,1]){const e=add(new THREE.SphereGeometry(.058,20,16),skin,N,k*.226,.2,-.005);e.scale.set(.5,1.1,.8)}
 {const h=add(new THREE.SphereGeometry(.25,40,20,0,TAU,0,Math.PI*.62),hair,N,0,.225,-.028);h.scale.set(.955,1.02,.93)}
 // helmet
 const H=grp(N,0,.295,0);H.rotation.x=-.06;{const g=new THREE.SphereGeometry(.292,48,24,0,TAU,0,Math.PI/2);const d=add(g,hel,H);d.scale.set(.97,.92,1.08);const r=add(new THREE.TorusGeometry(.288,.018,12,56),hel,H);r.rotation.x=Math.PI/2;r.scale.set(.985,1.095,1);const P=new THREE.CylinderGeometry(.31,.325,.022,48,1,false,-.95,1.9),br=add(P,hel,H,0,.0,.06);br.scale.z=1.1;br.rotation.x=.04;
  for(const [x,w] of [[0,.05],[-.11,.028],[.11,.028]]){const a=new THREE.TorusGeometry(.278,w*.5,10,40,Math.PI*.8);const q=add(a,hel,H,x,-.004,0);q.rotation.set(0,Math.PI/2,0);q.rotation.order='YXZ';q.rotation.x=0;q.rotation.z=Math.PI*.1;const s=Math.sqrt(1-(x/.31)**2);q.scale.set(1.1*s,.96*s,1)}}
 {const st=[];for(const k of [-1,1])for(let i=0;i<=10;i++){const u=k<0?i/10:1-i/10;st.push(new THREE.Vector3(k*lerp(.236,.03,u*u),lerp(.28,-.045,Math.sin(u*Math.PI/2)),lerp(.03,.11,u)))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(st),60,.009,8),sole,N)}
 const INK='#241712';
 const face=q=>{f.clearRect(0,0,768,768);f.lineCap=f.lineJoin='round';const l=q.eye||[0,0],Q=q.wide?1.14:1;
  for(const k of [-1,1]){const x=384+k*108,y=318;f.strokeStyle=INK;
   if(q.happy||q.blink){f.lineWidth=17;f.beginPath();q.happy?f.arc(x,y+26,42,Math.PI*1.14,Math.PI*1.86):f.arc(x,y-14,42,.4,Math.PI-.4);f.stroke()}
   else{const g=f.createRadialGradient(x,y,10,x,y,64);g.addColorStop(0,'#fff');g.addColorStop(1,'#E4E6E8');f.fillStyle=g;f.beginPath();f.ellipse(x,y,47*Q,57*Q,0,0,TAU);f.fill();f.save();f.clip();const ix=x+l[0]*17,iy=y+l[1]*22;const ig=f.createRadialGradient(ix,iy+8,4,ix,iy,33);ig.addColorStop(0,'#9A6235');ig.addColorStop(1,'#4A2A16');f.fillStyle=ig;f.beginPath();f.arc(ix,iy,32,0,TAU);f.fill();f.fillStyle='#120C0A';f.beginPath();f.arc(ix,iy,18,0,TAU);f.fill();f.fillStyle='#fff';f.beginPath();f.arc(ix+11,iy-13,9,0,TAU);f.fill();f.restore();f.lineWidth=11;f.beginPath();f.ellipse(x,y,48*Q,58*Q,0,Math.PI*1.08,Math.PI*1.92);f.stroke()}
   const b=y+(q.wide?-104:-84)-(q.happy?6:0),fl=q.mouth=='flat';f.strokeStyle='#3A2417';f.lineWidth=24;f.beginPath();f.moveTo(x-44,b+(fl?k*-12:10));f.quadraticCurveTo(x,b-16,x+44,b+(fl?k*12:10));f.stroke()}
  f.fillStyle='rgba(205,85,60,.2)';for(const k of [-1,1]){f.beginPath();f.ellipse(384+k*178,428,48,32,0,0,TAU);f.fill()}
  const x=384,y=540;f.strokeStyle='#5B2519';f.lineWidth=15;f.beginPath();
  if(q.mouth=='o'){f.ellipse(x,y,36,46,0,0,TAU);f.fillStyle='#4E1420';f.fill();f.save();f.clip();f.fillStyle='#C95262';f.beginPath();f.ellipse(x,y+38,30,20,0,0,TAU);f.fill();f.restore()}
  else if(q.mouth=='grin'){f.moveTo(x-96,y-34);f.quadraticCurveTo(x,y-8,x+96,y-34);f.quadraticCurveTo(x+62,y+62,x,y+62);f.quadraticCurveTo(x-62,y+62,x-96,y-34);f.closePath();f.fillStyle='#4E1420';f.fill();f.save();f.clip();f.fillStyle='#fff';f.fillRect(x-100,y-40,200,46);f.fillStyle='#C95262';f.beginPath();f.ellipse(x,y+64,48,28,0,0,TAU);f.fill();f.restore()}
  else if(q.mouth=='flat'){f.moveTo(x-46,y+6);f.quadraticCurveTo(x,y-14,x+48,y+8);f.stroke()}else{f.moveTo(x-66,y-16);f.quadraticCurveTo(x,y+44,x+68,y-18);f.stroke()}ft.needsUpdate=true};
 const height=(a,b)=>TH*Math.cos(a)+SHN*Math.cos(a-b)+FT;
 return{mesh:G,draw(q){const W=q.walk,ph=(W||0)*TAU,cr=q.crouch||0,A=[];
  legs.forEach((L,i)=>{const p=ph+(i?0:Math.PI);let h=W==null?cr*.9:.52*Math.sin(p),n=W==null?cr*1.8+.03:.1+.95*Math.max(0,Math.sin(p+2.1));if(q.lift&&i){h+=1.0*q.lift;n+=1.05*q.lift}L.h.rotation.set(-h,0,W==null?(i?1:-1)*.05:0);L.n.rotation.x=n;L.f.rotation.x=W==null?h-n:clamp(h-n,-.3,.45);A.push(height(h,n))});
  B.position.y=Math.max(...A)-HIP;T.rotation.set(W==null?cr*.5+.012*(q.br||0):.07,W==null?0:-.12*Math.sin(ph),0);
  arms.forEach((a,i)=>{const k=i?1:-1,g=i?q.aR:q.aL;if(g==null){const sw=W==null?.03*(q.br||0):.62*Math.sin(ph+(i?0:Math.PI));a.s.rotation.set(sw,0,k*.13);a.e.rotation.set(W==null?-.22:-.5-.25*Math.max(0,-sw),0,0)}else{const m=Math.abs(g);a.s.rotation.set(m<1.4?-.25:-.12,0,g*.92);a.e.rotation.set(-.12,0,m>1.8?g*.16:g*.1)}});
  N.rotation.set(.2*((q.eye||[0,0])[1])+(q.happy?-.06:0),(q.look||0)*.45+(q.eye?q.eye[0]*.12:0),q.tilt||0);face(q)}}}
