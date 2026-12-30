// The redrawn scene: two elephants, a fence, a visitor from behind (nobody in particular). 900x675.
import {clamp,lerp,hash,TAU} from '/core/lib.js';
export function scene(g){
const rr=(x,y,W,H,r,f,st,lw=4)=>{g.beginPath();g.roundRect(x,y,W,H,r);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}};
const lg=(x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const at=(x,y,z,r,fn)=>{g.save();g.translate(x,y);g.rotate(r||0);g.scale(z,z);fn();g.restore()};
function ele(x,y,z,o={}){const t=o.t||0,L=o.trunk||0,c0=o.c0||'#9AA3B4',c1=o.c1||'#6C7488',c2='#555C70';at(x,y,z,0,()=>{if(o.flip)g.scale(-1,1);g.lineCap=g.lineJoin='round';const sw=Math.sin(t*1.6)*.12;
 g.strokeStyle=c1;g.lineWidth=16;g.beginPath();g.moveTo(-238,-330);g.quadraticCurveTo(-285+sw*120,-250,-262+sw*170,-170);g.stroke();
 for(const [lx,c] of [[-150,c2],[70,c2]])rr(lx,-190,84,190,[20,20,26,26],c);
 g.fillStyle=lg(0,-460,0,-120,c0,c1);g.beginPath();g.moveTo(-240,-280);g.bezierCurveTo(-250,-430,-120,-470,10,-456);g.bezierCurveTo(150,-450,200,-380,196,-280);g.bezierCurveTo(190,-150,90,-130,-20,-132);g.bezierCurveTo(-150,-128,-232,-160,-240,-280);g.fill();
 for(const lx of [-212,128]){rr(lx,-210,92,210,[20,20,28,28],lg(0,-210,0,0,c0,c1));g.fillStyle='#E9E3D6';for(let i=0;i<3;i++){g.beginPath();g.ellipse(lx+22+i*24,-8,10,8,0,Math.PI,TAU);g.fill()}}
 // trunk: tapered tube that can grow
 const pts=[];const n=44;for(let i=0;i<=n;i++){const u=i/n;let px=290+70*Math.sin(u*1.7)+40*Math.sin(t*1.5+u*2)*u,py=-350+300*u;if(L>0){const v=u*(1+L);px=290+360*v*Math.min(1,L)+0;py=-350+300*u*(1-Math.min(1,L))+(70*Math.sin(v*2.4+t*3)-60)*Math.min(1,L)*Math.min(1,u*3)}pts.push([px,py])}
 for(const [dx,k,c] of [[0,1,c1],[-6,.66,c0]])for(let i=0;i<n;i++){const u=i/n;g.strokeStyle=c;g.lineWidth=lerp(92,38,Math.pow(u,.6))*k;g.beginPath();g.moveTo(pts[i][0]+dx,pts[i][1]+dx);g.lineTo(pts[i+1][0]+dx,pts[i+1][1]+dx);g.stroke()}
 // head, tusk, ear, eye
 g.fillStyle=lg(0,-500,0,-270,c0,c1);g.beginPath();g.ellipse(232,-378,122,112,.1,0,TAU);g.fill();
 g.fillStyle='#FFF8E8';g.beginPath();g.moveTo(286,-300);g.quadraticCurveTo(330,-250,392,-268);g.quadraticCurveTo(340,-226,268,-276);g.fill();
 const er=.1*Math.sin(t*2.2);at(178,-400,1,er,()=>{g.fillStyle=c2;g.beginPath();g.moveTo(10,-88);g.bezierCurveTo(-120,-130,-170,-20,-112,96);g.bezierCurveTo(-70,150,10,110,30,40);g.closePath();g.fill();g.fillStyle='#B98F9A';g.globalAlpha*=.55;g.beginPath();g.moveTo(-6,-60);g.bezierCurveTo(-94,-88,-128,-10,-88,72);g.bezierCurveTo(-52,106,-4,78,6,28);g.closePath();g.fill()});
 if(o.blink){g.strokeStyle='#1E1B26';g.lineWidth=7;g.beginPath();g.arc(278,-404,13,.2,Math.PI-.2);g.stroke()}else{g.fillStyle='#fff';g.beginPath();g.arc(280,-406,19,0,TAU);g.fill();g.fillStyle='#1E1B26';g.beginPath();g.arc(285,-404,12,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(289,-409,4,0,TAU);g.fill()}})}
function guy(x,y,z,t,o={}){at(x,y,z,0,()=>{const b=Math.sin(t*2)*4;rr(-150,-290+b,300,420,[110,110,30,30],lg(-150,0,150,0,o.a||'#C2452F',o.b||'#8E2B22'));g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=6;g.beginPath();g.moveTo(0,-200+b);g.lineTo(0,130);g.stroke();rr(-70,-318+b,140,60,26,o.b||'#8E2B22');rr(-42,-360+b,84,70,24,'#D9A077');g.fillStyle='#D9A077';for(const k of [-1,1]){g.beginPath();g.ellipse(k*86,-420+b,16,26,0,0,TAU);g.fill()}g.fillStyle=lg(-90,-520,90,-340,o.h||'#3B2A22','#1E1512');g.beginPath();g.ellipse(0,-436+b,88,98,0,0,TAU);g.fill()})}
function back0(){g.fillStyle=lg(0,0,0,675,'#A9C9DA','#DDE3CB');g.fillRect(-60,-60,1020,800);for(let i=0;i<9;i++){g.fillStyle=['#6E9A57','#86AE62','#557F4C'][i%3];g.beginPath();g.ellipse(i*120-10,235+20*Math.sin(i*2),110,80+20*Math.sin(i*3),0,0,TAU);g.fill()}g.fillStyle=lg(0,250,0,400,'#C8B48D','#A98F66');g.fillRect(-60,262,1020,140);g.fillStyle=lg(0,390,0,740,'#D9C08F','#B8965F');g.fillRect(-60,392,1020,400);for(let i=0;i<30;i++){g.fillStyle='rgba(120,90,50,.22)';g.beginPath();g.ellipse(hash(i)*900,410+hash(i+40)*280,20+20*hash(i*2),5,0,0,TAU);g.fill()}}
const eles=t=>{ele(195,500,.54,{t,c0:'#8F98AA',c1:'#626A7E',blink:t%3.1<.12&&t>0});ele(722,512,.6,{t:t+2,flip:1})};
const rail=()=>{g.strokeStyle='#5B4632';g.lineWidth=16;for(const y of [560,625]){g.beginPath();g.moveTo(-60,y);g.lineTo(960,y);g.stroke()}for(let i=0;i<7;i++)rr(20+i*150,535,20,220,6,'#4A3828')};
const vid=t=>{back0();eles(t);rail();guy(470,740,.78,t)};
// end of the trunk (top edge), in elephant units
const tip=(t,L)=>{const m=Math.min(1,L);return[290+360*(1+L)*m,-350+300*(1-m)+(70*Math.sin((1+L)*2.4+t*3)-60)*m-22]};
return{ele,guy,back0,eles,rail,vid,tip}}
