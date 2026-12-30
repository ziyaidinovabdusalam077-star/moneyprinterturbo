// The flat hero: a 2D cartoon drawn every frame on an upright card inside the 3D world.
import * as THREE from 'three';
import {clamp,lerp,TAU} from '/core/lib.js';
export const TW=900,TH=1100,FEET=1050;
const INK='#2A1F2D';
export function paint(c,o){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,TW,TH);c.translate(TW/2-20,FEET);c.lineCap=c.lineJoin='round';
 const W=o.walk,ph=W==null?0:W*TAU,S=Math.sin(ph),bob=W==null?(o.br||0)*4:-Math.abs(Math.cos(ph))*14,cr=(o.crouch||0)*60,by=bob+cr,hipY=-282+by,shY=-520+by,lean=W==null?0:.05;
 const grad=(x0,y0,x1,y1,a,b)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const shape=(f,path,lw=8)=>{c.beginPath();path();c.fillStyle=f;c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()};
 const tube=(pts,w0,w1,f)=>{// smooth limb through three joints
  const N=22,L=[],R=[];let px,py;for(let i=0;i<=N;i++){const u=i/N,a=(1-u)*(1-u),b=2*u*(1-u),d=u*u,k=1.0,mx=pts[1][0]*1.5-(pts[0][0]+pts[2][0])*.25,my=pts[1][1]*1.5-(pts[0][1]+pts[2][1])*.25;const x=a*pts[0][0]+b*mx+d*pts[2][0],y=a*pts[0][1]+b*my+d*pts[2][1];const tx=2*(1-u)*(mx-pts[0][0])+2*u*(pts[2][0]-mx),ty=2*(1-u)*(my-pts[0][1])+2*u*(pts[2][1]-my),l=Math.hypot(tx,ty)||1,w=lerp(w0,w1,u)/2;L.push([x-ty/l*w,y+tx/l*w]);R.push([x+ty/l*w,y-tx/l*w])}
  shape(f,()=>{L.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));R.reverse().forEach(q=>c.lineTo(...q));c.closePath()})};
 // two-bone leg: hip, knee, ankle
 const leg=(k,s,dk)=>{const p=ph+(s>0?0:Math.PI);let hip=W==null?k*.05:.5*Math.sin(p),kn=W==null?.04:Math.max(0,Math.sin(p+2.2))*1.05+.08;if(o.lift&&k>0){hip+=.95*o.lift;kn+=1.1*o.lift}
  const hx=k*30,hy=hipY-6,L=128,sq=1-cr/300,kx=hx+Math.sin(hip)*L,ky=hy+Math.cos(hip)*L*sq,ax=kx+Math.sin(hip-kn)*118,ay=Math.min(-34,ky+Math.cos(hip-kn)*118*sq);
  tube([[hx,hy],[kx,ky],[ax,ay]],82,60,grad(hx-40,0,hx+44,0,dk?'#2A4E94':'#3F74CF',dk?'#1D3A73':'#2A559F'));
  c.save();c.translate(ax,ay);c.rotate(W==null?0:clamp((hip-kn)*-.5+.05,-.35,.6));shape(grad(0,-20,0,34,dk?'#8A5B34':'#C98645',dk?'#5E3C22':'#8E5A2E'),()=>{c.moveTo(-34,34);c.lineTo(-33,-14);c.quadraticCurveTo(-2,-26,26,-12);c.quadraticCurveTo(38,2,62,6);c.quadraticCurveTo(80,14,76,34);c.closePath()});c.fillStyle=INK;c.beginPath();c.roundRect(-38,26,118,13,6);c.fill();c.restore()};
 const arm=(k,a,dk)=>{const sx=k*76,sy=shY+44,el=W==null&&Math.abs(a)<1?.18:.35,b=a>=0?1:-1,L=88,ex=sx+Math.sin(a-b*el*.5)*L,ey=sy+Math.cos(a-b*el*.5)*L,hx=ex+Math.sin(a+b*el)*86,hy=ey+Math.cos(a+b*el)*86;
  tube([[sx,sy],[ex,ey],[hx,hy]],64,46,grad(sx-36,sy,sx+36,sy,dk?'#D8C7A8':'#FFF4DC',dk?'#BBA685':'#E2CFAB'));
  c.save();c.translate(hx,hy);c.rotate(-(a+b*el));shape(dk?'#D99A6C':'#F6C093',()=>{c.moveTo(-22,-4);c.bezierCurveTo(-32,30,-22,56,2,56);c.bezierCurveTo(26,56,32,28,22,-4);c.closePath()},7);shape(dk?'#D99A6C':'#F6C093',()=>{c.ellipse(24*b,20,11,19,-.5*b,0,TAU)},6);c.restore()};
 const aL=o.aL??(W==null?-.2:-S*.8),aR=o.aR??(W==null?.2:S*.8);
 c.save();c.rotate(lean);
 arm(-1,aL,1);leg(-1,-1,1);leg(1,1,0);
 // body
 shape(grad(-90,0,96,0,'#FFF6E2','#DDC9A4'),()=>{c.moveTo(-72,shY+6);c.quadraticCurveTo(0,shY-22,72,shY+6);c.quadraticCurveTo(108,shY+30,100,shY+110);c.lineTo(92,hipY+10);c.quadraticCurveTo(0,hipY+44,-92,hipY+10);c.lineTo(-100,shY+110);c.quadraticCurveTo(-108,shY+30,-72,shY+6);c.closePath()});
 const den=grad(-90,0,100,0,'#4A82DD','#2A559F');
 shape(den,()=>{c.moveTo(-97,shY+138);c.quadraticCurveTo(0,shY+160,97,shY+138);c.lineTo(93,hipY+18);c.quadraticCurveTo(50,hipY+62,6,hipY+34);c.quadraticCurveTo(-46,hipY+62,-93,hipY+18);c.closePath()});
 shape(den,()=>c.roundRect(-46,shY+58,112,104,16));
 for(const k of [-1,1]){c.strokeStyle=INK;c.lineWidth=31;c.beginPath();c.moveTo(10+k*46,shY+66);c.quadraticCurveTo(10+k*58,shY+30,k*62,shY+6);c.stroke();c.strokeStyle='#3767B8';c.lineWidth=17;c.stroke();shape('#FFD15A',()=>c.arc(10+k*42,shY+76,11,0,TAU),5)}
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=4;c.setLineDash([9,8]);c.beginPath();c.roundRect(-16,shY+102,56,46,8);c.stroke();c.setLineDash([]);
 // head
 const lk=(o.look||0)*14,hx=6+lk,hy=shY-146;c.save();c.translate(hx,hy+130);c.rotate(o.tilt||0);c.translate(-hx,-hy-130);
 shape('#E0A578',()=>c.roundRect(hx-34,shY-34,60,52,14));
 shape(grad(0,hy-90,0,hy+140,'#FFD3A8','#EFB285'),()=>{c.moveTo(hx-122,hy-30);c.bezierCurveTo(hx-134,hy+70,hx-84,hy+136,hx+8,hy+138);c.bezierCurveTo(hx+96,hy+138,hx+132,hy+70,hx+122,hy-30);c.bezierCurveTo(hx+110,hy-130,hx-110,hy-130,hx-122,hy-30);c.closePath()});
 shape('#EFB285',()=>c.ellipse(hx-112,hy+32,24,31,0,0,TAU),7);
 c.fillStyle='#6B3E26';c.beginPath();c.moveTo(hx-122,hy-30);c.quadraticCurveTo(hx-126,hy+4,hx-104,hy+8);c.quadraticCurveTo(hx-92,hy-14,hx-86,hy-34);c.closePath();c.fill();
 // face
 const ex=hx+40,ey=hy+22,l=o.eye||[0,0],Q=o.wide?1.18:1;
 for(const k of [-1,1]){const x=ex+k*46;c.lineWidth=8;c.strokeStyle=INK;if(o.blink||o.happy){c.beginPath();if(o.happy)c.arc(x,ey+14,20,Math.PI*1.12,Math.PI*1.88);else c.arc(x,ey-8,20,.35,Math.PI-.35);c.lineWidth=10;c.stroke()}
  else{c.fillStyle='#fff';c.beginPath();c.ellipse(x,ey,25*Q,33*Q,0,0,TAU);c.fill();c.lineWidth=6;c.stroke();c.save();c.beginPath();c.ellipse(x,ey,22*Q,30*Q,0,0,TAU);c.clip();const ix=x+l[0]*9*Q+3,iy=ey+l[1]*13*Q;c.fillStyle='#6A3F23';c.beginPath();c.arc(ix,iy,16.5,0,TAU);c.fill();c.fillStyle='#1C1420';c.beginPath();c.arc(ix,iy,10,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ix+6,iy-7,5.5,0,TAU);c.fill();c.restore()}
  const bh=(o.wide?-60:-46)+(o.happy?-6:0);c.lineWidth=12;c.strokeStyle='#5A3320';c.beginPath();c.moveTo(x-20,ey+bh+(o.mouth=='flat'?k*-6:4));c.quadraticCurveTo(x,ey+bh-9,x+20,ey+bh+(o.mouth=='flat'?k*6:4));c.stroke()}
 c.strokeStyle='#C9825A';c.lineWidth=8;c.beginPath();c.moveTo(ex+2,ey+30);c.quadraticCurveTo(ex+20,ey+46,ex-4,ey+50);c.stroke();
 c.fillStyle='rgba(240,105,90,.32)';for(const k of [-1]){c.beginPath();c.ellipse(ex+k*72-6,ey+56,24,15,0,0,TAU);c.fill()}
 const mx=ex-2,my=hy+94;c.strokeStyle=INK;c.lineWidth=8;c.beginPath();
 if(o.mouth=='o'){c.ellipse(mx,my,16,21,0,0,TAU);c.fillStyle='#7B2433';c.fill();c.stroke();c.fillStyle='#E8697A';c.beginPath();c.ellipse(mx,my+11,10,7,0,0,TAU);c.fill()}
 else if(o.mouth=='grin'){c.moveTo(mx-46,my-16);c.quadraticCurveTo(mx,my-4,mx+46,my-16);c.quadraticCurveTo(mx+30,my+34,mx,my+34);c.quadraticCurveTo(mx-30,my+34,mx-46,my-16);c.closePath();c.fillStyle='#7B2433';c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-50,my-22,100,22);c.fillStyle='#E8697A';c.beginPath();c.ellipse(mx,my+34,26,14,0,0,TAU);c.fill();c.restore();c.stroke()}
 else if(o.mouth=='flat'){c.moveTo(mx-22,my+2);c.quadraticCurveTo(mx,my-6,mx+24,my+3);c.stroke()}else{c.moveTo(mx-32,my-6);c.quadraticCurveTo(mx,my+24,mx+34,my-10);c.stroke()}
 // helmet with a shadow on the forehead
 c.fillStyle='rgba(120,55,30,.22)';c.beginPath();c.ellipse(hx+6,hy-38,122,22,0,0,Math.PI);c.fill();
 shape(grad(hx-120,hy-170,hx+120,hy-30,'#FF7A4D','#D93A22'),()=>{c.moveTo(hx-138,hy-40);c.bezierCurveTo(hx-140,hy-204,hx+136,hy-212,hx+138,hy-44);c.closePath()});
 shape(grad(0,hy-190,0,hy-50,'#FF9468','#E4492C'),()=>{c.moveTo(hx-26,hy-44);c.bezierCurveTo(hx-34,hy-130,hx-26,hy-184,hx+2,hy-184);c.bezierCurveTo(hx+30,hy-184,hx+36,hy-130,hx+30,hy-44);c.closePath()},6);
 shape(grad(0,hy-58,0,hy-20,'#F2603C','#C93220'),()=>{c.moveTo(hx-142,hy-52);c.lineTo(hx+140,hy-54);c.quadraticCurveTo(hx+196,hy-48,hx+202,hy-30);c.quadraticCurveTo(hx+160,hy-16,hx+110,hy-22);c.lineTo(hx-134,hy-20);c.quadraticCurveTo(hx-154,hy-34,hx-142,hy-52);c.closePath()});
 c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=13;c.beginPath();c.arc(hx-8,hy-40,108,3.75,4.35);c.stroke();
 c.restore();arm(1,aR,0);c.restore();
}
export function makeHero(scene,h=2.6){const cv=document.createElement('canvas');cv.width=TW;cv.height=TH;const c=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.premultiplyAlpha=true;
 const k=h/880,geo=new THREE.PlaneGeometry(TW*k,TH*k);geo.translate(20*k,(TH/2-(TH-FEET))*k,0);
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,premultipliedAlpha:true,alphaTest:.02,side:THREE.DoubleSide,color:'#f4f4f4'}));m.renderOrder=0;m.castShadow=true;
 m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5,side:THREE.DoubleSide});scene.add(m);
 return{mesh:m,draw(o){paint(c,o);tex.needsUpdate=true}}}
