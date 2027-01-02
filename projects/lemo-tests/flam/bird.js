// A flamingo in code: leg 0..1 (lifted), neck 1.. (length), dead, tilt. Origin = the standing foot.
import {clamp,lerp,TAU} from '/core/lib.js';
export function bird(g,x,y,s,o={}){const L=o.leg||0,K=o.neck||1,t=o.t||0;g.save();g.translate(x,y);g.scale(s*(o.flip?-1:1),s);if(o.rot)g.rotate(o.rot);g.lineCap=g.lineJoin='round';
 const br=o.dead?0:Math.sin(t*2.2)*5,gr=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 const D=o.dead,P=D?['#C9B7C9','#A892AE','#8D779A','#E3D6E3']:['#FF9FA6','#F4707F','#D94A66','#FFC9C6'],LG=D?['#A892AE','#7E6A8C']:['#F58A92','#D65A70'];
 const leg=(hx,a1,a2,back)=>{const k=[hx+Math.sin(a1)*212,-430+Math.cos(a1)*212],f=[k[0]+Math.sin(a2)*218,k[1]+Math.cos(a2)*218];const c=back?LG[1]:LG[0];g.strokeStyle=c;g.lineWidth=21;g.beginPath();g.moveTo(hx,-440);g.lineTo(...k);g.lineTo(...f);g.stroke();g.lineWidth=6;g.strokeStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(hx-4,-430);g.lineTo(k[0]-4,k[1]);g.lineTo(f[0]-4,f[1]);g.stroke();g.fillStyle=c;g.beginPath();g.ellipse(...k,18,22,0,0,TAU);g.fill();
  g.save();g.translate(...f);g.rotate(-a2*.75);g.fillStyle=c;g.beginPath();g.moveTo(-12,-14);g.quadraticCurveTo(30,-12,74,6);g.quadraticCurveTo(56,12,38,8);g.quadraticCurveTo(24,18,4,10);g.quadraticCurveTo(-14,12,-18,2);g.closePath();g.fill();g.restore()};
 leg(-46,lerp(-.03,.62,L),lerp(.03,-2.15,L),1);
 g.save();g.translate(0,br);
 // tail and far wing
 g.fillStyle=P[2];g.beginPath();g.moveTo(-110,-590);g.bezierCurveTo(-210,-590,-262,-520,-290,-440);g.bezierCurveTo(-220,-446,-150,-450,-90,-470);g.closePath();g.fill();
 // neck behind the body front
 const pts=[[104,-560],[186,-590],[212,-680],[140,-760],[92,-850],[140,-925],[196,-934]].map(([a,b],i)=>[a+(K>1?26*Math.sin(i*2+t*3)*Math.min(1,K-1):0),-560+(b+560)*(i==0?1:lerp(1,K,Math.min(1,i/3)))]);
 const cr=u=>{const n=pts.length-1,q=clamp(u)*n,i=Math.min(n-1,Math.floor(q)),f=q-i,p=j=>pts[clamp(j,0,n)],h=d=>{const a=p(i-1)[d],b=p(i)[d],c=p(i+1)[d],e=p(i+2)[d];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-e)*f*f+(3*b-a-3*c+e)*f*f*f)};return[h(0),h(1)]};
 const N=Math.round(46*Math.max(1,K*.7)),neck=(w0,w1,c,dx)=>{g.strokeStyle=c;for(let i=0;i<N;i++){const a=cr(i/N),b=cr((i+1)/N),w=lerp(w0,w1,Math.pow(i/N,.7));g.lineWidth=w;g.beginPath();g.moveTo(a[0]+dx*w/60,a[1]);g.lineTo(b[0]+dx*w/60,b[1]);g.stroke()}};
 neck(92,46,P[1],0);
 // body
 g.fillStyle=gr(-650,-420,P[0],P[1]);g.beginPath();g.moveTo(-190,-560);g.bezierCurveTo(-130,-668,70,-676,140,-600);g.bezierCurveTo(196,-530,130,-430,10,-424);g.bezierCurveTo(-90,-420,-170,-470,-190,-560);g.closePath();g.fill();
 neck(74,30,P[0],-9);
 // wing with three rows of feathers
 g.save();g.beginPath();g.moveTo(-232,-500);g.bezierCurveTo(-150,-640,20,-664,92,-588);g.bezierCurveTo(120,-520,20,-470,-60,-474);g.bezierCurveTo(-130,-476,-180,-470,-232,-500);g.closePath();g.fillStyle=gr(-650,-460,P[3],P[1]);g.fill();g.clip();for(let r=0;r<3;r++)for(let i=0;i<7;i++){const fx=80-i*52-r*22,fy=-596+r*42+i*4;g.fillStyle=r%2?P[1]:P[0];g.globalAlpha=.55;g.beginPath();g.ellipse(fx,fy+14,40,25,.35,0,TAU);g.fill();g.globalAlpha=.5;g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.ellipse(fx,fy+14,40,25,.35,.4,2.6);g.stroke()}g.restore();
 g.fillStyle=D?'#4E4258':'#3A2A3A';g.beginPath();g.moveTo(-232,-500);g.bezierCurveTo(-180,-512,-150,-500,-120,-478);g.bezierCurveTo(-160,-474,-200,-478,-232,-500);g.fill();
 // head
 const h=cr(1);g.save();g.translate(h[0],h[1]);g.rotate((o.look||0)*.35);g.fillStyle=gr(-50,50,P[0],P[1]);g.beginPath();g.ellipse(8,0,52,44,.1,0,TAU);g.fill();
 g.fillStyle='#FFF1E4';g.beginPath();g.moveTo(42,-26);g.bezierCurveTo(92,-26,122,6,116,52);g.lineTo(84,44);g.bezierCurveTo(74,30,58,26,40,24);g.closePath();g.fill();
 g.fillStyle='#2B2230';g.beginPath();g.moveTo(101,-2);g.bezierCurveTo(126,22,124,62,104,92);g.bezierCurveTo(92,78,86,58,80,44);g.bezierCurveTo(92,34,98,18,101,-2);g.closePath();g.fill();g.strokeStyle='rgba(43,34,48,.5)';g.lineWidth=3.5;g.beginPath();g.moveTo(46,8);g.quadraticCurveTo(76,12,92,34);g.stroke();
 if(D){g.strokeStyle='#2B2230';g.lineWidth=7;for(const k of [-1,1]){g.beginPath();g.moveTo(8,-14-k*11);g.lineTo(30,-14+k*11);g.stroke()}}
 else if(o.blink){g.strokeStyle='#2B2230';g.lineWidth=6;g.beginPath();g.arc(19,-16,12,.2,Math.PI-.2);g.stroke()}
 else{const R=o.wide?21:15;g.fillStyle='#fff';g.beginPath();g.arc(19,-14,R,0,TAU);g.fill();g.fillStyle='#FFC93A';g.beginPath();g.arc(20,-13,R*.72,0,TAU);g.fill();g.fillStyle='#1C1420';g.beginPath();g.arc(21+(o.ex||0)*4,-13+(o.ey||0)*5,R*.42,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(24,-18,R*.17,0,TAU);g.fill()}
 g.restore();g.restore();
 leg(14,.02,-.05,0);g.restore();return h}
