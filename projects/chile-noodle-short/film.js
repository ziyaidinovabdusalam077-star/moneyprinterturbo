// Why Chile is a noodle. One map, one camera, three flags. Frame dur = frame 0: Chile flies back over the USA.
import {clamp,lerp,seg,ss,eio,eo,ei,back,hash,TAU} from '/core/lib.js';
import {spr,flag,grad,INK,bake} from './sprites.js';
export default ({g,T,D,S,maps})=>{
const W=1080,H=1920,ev=[],E=(t,type,o={})=>ev.push({t:Math.max(0,t),type,...o}),s=i=>T.seg[i].t0,e=i=>T.seg[i].t1,dur=T.dur;
const nm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,''),w=(i,x,n=0)=>{const q=T.seg[i].w.filter(q=>nm(q[0]).startsWith(x))[n];if(!q)throw Error(i+' '+x+': '+T.seg[i].w.map(q=>q[0]));return q[1]};
const Y=la=>-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI,iy=y=>(Math.atan(Math.exp(-y*Math.PI/180))*360/Math.PI-90);
// ---- Chile as points on a ball: a rigid turn keeps its true size
const v3=([lo,la])=>{const a=lo*Math.PI/180,b=la*Math.PI/180;return[Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)]},ll=v=>[Math.atan2(v[1],v[0])*180/Math.PI,Math.asin(clamp(v[2],-1,1))*180/Math.PI];
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],no=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},mid=(a,b)=>no(a.map((x,i)=>x+b[i]));
const fr=(a,b)=>{const m=mid(a,b),n=no(cr(a,b));return[m,n,cr(n,m)]};
const LA=[-118.24,34.05],NY=[-74.0,40.71],N0=[-69.6,-17.6],S0=[-68.2,-55.7],A=fr(v3(S0),v3(N0)),B=fr(v3(NY),v3(LA)),M=[0,1,2].map(i=>[0,1,2].map(j=>B[0][i]*A[0][j]+B[1][i]*A[1][j]+B[2][i]*A[2][j]));
const tr=M[0][0]+M[1][1]+M[2][2],ang=Math.acos(clamp((tr-1)/2,-1,1)),ax=no([M[2][1]-M[1][2],M[0][2]-M[2][0],M[1][0]-M[0][1]]);
const rot=(v,a)=>{const c=Math.cos(a),q=Math.sin(a),k=cr(ax,v),d=dt(ax,v)*(1-c);return v.map((x,i)=>x*c+k[i]*q+ax[i]*d)};
const CH3=S.chile.map(r=>r.map(v3)),mkp=(rs,f=q=>q)=>{const p=new Path2D();for(const r of rs){r.forEach((q,i)=>{const [x,y]=f(q);i?p.lineTo(x,Y(y)):p.moveTo(x,Y(y))});p.closePath()}return p};
const HK=[385,1250,1.5];const PT={};for(const k of ['chile','old','coast','tara','bolivia','peru'])PT[k]=mkp(S[k]);
const fly=u=>mkp(CH3,v=>ll(rot(v,ang*u)));
const wob=(k,t)=>mkp(S.chile,([x,y])=>[x+k*Math.sin(y*.42+t*9)*(.35+.65*clamp((y+56)/38)),y]);
// ---- camera: shots [start, move time, [lon,merc y,scale] at the start, same at the end]
const y=Y,tW=w('s1','hundred')-.55,tN=s('s2')-.1,SA=[[-66,y(-31),23.5],[-66,y(-31),24.6]],TN=dur-.97;
const C0=[-95.6,-21,20.6];
const shots=[[-9,0,[C0[0]-.9,C0[1]-.5,20],C0,0],
 [tW,.7,[-97,y(41.5)+2.4,47],[-95.6,y(41.5)+2.2,51]],[tN,1.15,...SA],[s('s6')-.12,.55,[-68,y(-53),60],[-67.6,y(-53.6),64]],
 [s('s7')-.1,.6,[-68.6,y(-22.5),74],[-68.6,y(-22.3),79]],[w('s7','nobody')-.3,.5,[-67.5,y(-20.5),50],[-67.4,y(-20.4),52]],[s('s8')-.1,.45,[-68.7,y(-22.6),84],[-68.7,y(-22.4),89]],[s('s9')-.12,.35,[-67.5,y(-20.5),50],[-67.5,y(-20.4),53]],
 [s('s10')-.1,.45,[-68.4,y(-22),80],[-68.3,y(-21.9),83]],[w('s10','bolivia',1)-.3,.45,[-67.6,y(-21.6),66],[-67.6,y(-21.6),72]],[s('c2')-.06,.16,[-69.2,y(-23.9),98],[-69.2,y(-23.9),104]],
 [s('s11')-.15,.4,[-68.6,y(-22.7),72],[-69,y(-22.9),76]],[s('b2')-.05,.25,[-67.6,y(-21.2),84],[-67.6,y(-21.2),88]],[s('c3')-.05,.16,[-69.5,y(-23.6),100],[-69.5,y(-23.6),106]],
 [s('s12')-.15,.5,[-67.9,y(-20),54],[-67.9,y(-20.2),58]],[w('s12','bolivia')-.25,.4,[-67.7,y(-21),68],[-67.7,y(-21),73]],[s('c4')-.1,.3,[-68.8,y(-22.3),80],[-68.8,y(-22.3),84]],[e('c4')+.0,dur-e('c4'),C0,C0]];
shots[0][3]=[C0[0]+.25,C0[1]+.2,20.95];shots[shots.length-1][2]=shots[shots.length-1][3]=shots[0][2];
const cam=t=>{let c=null;for(let i=0;i<shots.length;i++){const [a,d,p,q]=shots[i],n=i+1<shots.length?shots[i+1][0]+shots[i+1][1]:dur;if(t<a)break;const u=clamp((t-Math.max(0,a))/(n-Math.max(0,a))),v=p.map((x,j)=>j==2?x*Math.pow(q[2]/x,u):lerp(x,q[j],u));
  if(!c||d==0)c=v;else{const k=eio(seg(t,a,a+d));c=[lerp(c[0],v[0],k),lerp(c[1],v[1],k),c[2]*Math.pow(v[2]/c[2],k)]}}return c};
let C;const X_=lo=>W/2+(lo-C[0])*C[2],P=(lo,la)=>[X_(lo),H/2+(y(la)-C[1])*C[2]];
const at=(k,lo,la,t0,t1,size,o={})=>{const[t,d=.38]=[o.t,o.d];const u=seg(t,t0,t0+(d||.38));if(u<=0||t>t1)return;const q=1-ei(seg(t,t1-.18,t1)),[x,yy]=P(lo,la),z=size*(o.z0?C[2]/o.z0:1),dr=o.drop?(1-eo(u))*-(o.drop):0,sq=o.drop?0:Math.sin(u*Math.PI)*.16;spr(g,k,x,yy+dr,z*(o.drop?1:back(u,2.2))*q,{...o,sx:(o.sx||1)*(1+sq),sy:(o.sy||1)*(1-sq)})};
C=cam(TN);const XY=P(-70.9,-26.6);
// ---- layers
const clouds=[...Array(13)].map((_,i)=>({x:-128+94*hash(i*3.1+1),y:-62+122*hash(i*7.7+5),s:.7+.9*hash(i+9),k:i%3}));
for(let k=0;k<3;k++)bake('cloud'+k,420,260,c=>{c.filter='blur(13px)';for(let i=0;i<26;i++){const a=hash(i+k*50)*TAU,r=hash(i+k*50+300);c.fillStyle=`rgba(255,255,255,${.10+.16*hash(i+k*9)})`;c.beginPath();c.ellipse(Math.cos(a)*r*140,-120+Math.sin(a)*r*50,26+44*hash(i+70*k),14+22*hash(i+71*k),0,0,TAU);c.fill()}});
function map(t){const [cx,cy,z]=C;g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);g.imageSmoothingQuality='high';maps.forEach(([im,m],i)=>{const a=i?seg(z,40,46):1;if(!a)return;g.globalAlpha=a;const y0=(m[2]-.5)*360,y1=(m[3]-.5)*360;g.drawImage(im,m[0],y0,m[1]-m[0],y1-y0)});g.restore();g.fillStyle='rgba(6,14,20,.24)';g.fillRect(0,0,W,H)}
function sky(t){for(const c of clouds){const z=C[2]/22,x=X_(c.x+.0),yy=H/2+(c.y-C[1])*C[2],b=bake('cloud'+c.k,420,260),sc=c.s*(z<1.6?z:1.6+(z-1.6)*.55)*1.25,a=.62*(1-.45*seg(C[2],40,90));if(x<-700||x>W+700||yy<-500||yy>H+500)continue;const dx=18*Math.sin(TAU*(t/dur)+c.x);
 g.globalAlpha=a*.5;g.filter='brightness(0)';g.drawImage(b.c,x+dx-210*sc+40*z,yy-130*sc+60*z,420*sc,260*sc);g.filter='none';g.globalAlpha=a;g.drawImage(b.c,x+dx-210*sc,yy-130*sc,420*sc,260*sc)}g.globalAlpha=1}
function fillp(p,c,a=.86,o={}){if(a<=0)return;const z=C[2];g.save();if(o.clip){g.beginPath();g.rect(0,o.clip[0],W,o.clip[1]-o.clip[0]);g.clip()}g.translate(W/2,H/2);g.scale(z,z);g.translate(-C[0],-C[1]);
 const l=o.lift||0;g.save();g.translate((5+46*l)/z,(8+70*l)/z);g.globalAlpha=a*(.5-.15*l);g.filter=`blur(${6+14*l}px)`;g.fillStyle='#02060a';g.fill(p);g.restore();
 g.globalAlpha=a;g.fillStyle=c;g.fill(p);g.globalAlpha=Math.min(1,a*1.1);g.lineWidth=(o.lw||3)/z;g.lineJoin='round';g.strokeStyle='#fff6ea';g.stroke(p);if(o.fl){g.globalAlpha=o.fl;g.fillStyle='#fff';g.fill(p)}g.restore()}
const RED='#c5281f',GRN='#3f8f3a',ORG='#d98324';
// ---- words on the map: letters arrive one by one along a gentle arc
function label(str,x,yy,z,t,t0,t1,o={}){const u=t-t0;if(u<0||t>t1)return;const out=ei(seg(t,t1-.2,t1)),f=o.font||'Ale';g.save();g.translate(x,yy);g.rotate(o.r||0);g.font=`${f=='Ale'?800:900} ${z}px ${f}`;g.textAlign='left';const sp=o.sp??(f=='Ale'?z*.05:0),L=[...str].map(c=>g.measureText(c).width+sp),tot=L.reduce((a,b)=>a+b,0)-sp,cv=o.cv??.00022;let q=-tot/2+(o.al=='l'?tot/2:0);
 g.scale(Math.min(1,(o.w||940)/tot),Math.min(1,(o.w||940)/tot));[...str].forEach((c,i)=>{const k=back(seg(u,i*(o.st??.028),i*(o.st??.028)+.26),2.2),m=q+L[i]/2,a=clamp(k)*(1-out);q+=L[i];if(a<=0)return;g.save();g.translate(m,cv*m*m*1+(1-k)*26-out*30);g.rotate(cv*2*m);g.scale(.4+.6*k,.4+.6*k);g.globalAlpha=a;g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=16;g.shadowOffsetY=6;g.lineWidth=z*.1;g.lineJoin='round';g.strokeStyle='rgba(12,16,20,.8)';g.strokeText(c,-L[i]/2,0);g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle=o.c||'#fffaf0';g.fillText(c,-L[i]/2,0);g.restore()});g.restore()}
const YEL='#ffd23f',num=(str,x,yy,z,t,a,b,o={})=>label(str,x,yy,z,t,a,b,{font:'Arc',c:YEL,cv:0,st:.016,r:-.045,...o});
function bubble(str,x,yy,tx,ty,t,a,b,z=58){const k=back(seg(t,a,a+.24),2)*(1-ei(seg(t,b-.14,b)));if(k<=0||t>b)return;const L=str.split('|');g.save();g.translate(tx,ty);g.scale(k,k);g.translate(x-tx,yy-ty);g.font=`800 ${z}px Arc`;const w_=Math.max(...L.map(q=>g.measureText(q).width))+76,h=L.length*z*1.12+52,p=new Path2D();p.roundRect(-w_/2,-h/2,w_,h,46);const q=new Path2D(),dx=tx-x,dy=ty-yy,l=Math.hypot(dx,dy),nx=-dy/l*26,ny=dx/l*26,bx=clamp(dx*.25,-w_/2+50,w_/2-50);q.moveTo(bx+nx,ny);q.lineTo(dx,dy);q.lineTo(bx-nx,-ny);q.closePath();const u_=new Path2D(p);u_.addPath(q);
 g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=24;g.shadowOffsetY=10;g.lineJoin='round';g.lineWidth=13;g.strokeStyle=INK;g.stroke(u_);g.shadowColor='transparent';g.fillStyle='#fff';g.fill(p);g.fill(q);g.fillStyle=INK;g.textAlign='center';L.forEach((s_,i)=>g.fillText(s_,0,(i-(L.length-1)/2)*z*1.12+z*.35));g.restore()}
function arrow(x0,y0,x1,y1,k,c='#fff',lw=12){if(k<=0)return;const x=lerp(x0,x1,k),yy=lerp(y0,y1,k),a=Math.atan2(y1-y0,x1-x0);g.save();g.lineCap=g.lineJoin='round';for(const [q,l] of [['rgba(10,14,18,.75)',lw+9],[c,lw]]){g.strokeStyle=q;g.lineWidth=l;g.beginPath();g.moveTo(x0,y0);g.lineTo(x,yy);g.moveTo(x-34*Math.cos(a-.6),yy-34*Math.sin(a-.6));g.lineTo(x,yy);g.lineTo(x-34*Math.cos(a+.6),yy-34*Math.sin(a+.6));g.stroke()}g.restore()}
function chev(x,yy,d,t,k){if(k<=0)return;for(let i=0;i<3;i++){const q=clamp(1.3*Math.sin(t*9-i*1.1)*.5+.6)*k;g.save();g.translate(x,yy+d*i*52);g.globalAlpha=q;g.lineCap=g.lineJoin='round';for(const [c,l] of [['rgba(10,14,18,.8)',34],[YEL,20]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(-58,-d*36);g.lineTo(0,0);g.lineTo(58,-d*36);g.stroke()}g.restore()}}
// ---- captions: small, two to four words, lower third. The flags speak in bubbles instead
const caps=[];for(const q of D.segments){if(q.who)continue;const tk=q.text.split(/\s+/),ws=T.seg[q.id].w,n=tk.join('').length,wl=ws.reduce((a,b)=>a+nm(b[0]).length,0);let c=[],L=0,cw=0;const tm=f=>{let k=0;for(const x of ws){const l=nm(x[0]).length/wl;if(f<k+l-1e-6)return x[1];k+=l}return ws[ws.length-1][2]};let cum=0,t0=null;const tn=tk.map(nm).join('').length;
 tk.forEach((x,i)=>{if(t0==null)t0=tm(cum/tn);cum+=nm(x).length;c.push(x);const str=c.join(' '),last=i==tk.length-1,nx=last?'':tk[i+1];if(last||/[.,?!]$/.test(x)||(str+' '+nx).length>23){caps.push({a:t0,b:last?e(q.id):tm(cum/tn),s:str});c=[];t0=null}})}
caps.forEach((c,i)=>{const n=caps[i+1];c.b=Math.min(c.b+.35,n?Math.max(c.b,n.a):dur);for(const q of D.segments)if(q.who&&c.a<s(q.id))c.b=Math.min(c.b,s(q.id)-.02)});
function cap(t){const c=caps.find(c=>t>=c.a-.02&&t<c.b);if(!c)return;const k=eo(seg(t,c.a-.02,c.a+.1));g.save();g.translate(540,1330+(1-k)*14);g.globalAlpha=t<.05?1:k;g.font='700 54px Arc';g.textAlign='center';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=18;g.lineWidth=11;g.strokeStyle='rgba(8,12,16,.85)';g.strokeText(c.s,0,0);g.shadowBlur=0;g.fillStyle='#fff';g.fillText(c.s,0,0);g.restore()}
// ---- times
const t1=w('s1','new')-.05,tL=w('s1','los')-.05,t110=w('s1','hundred')-.1,tHome=tN+1.05,tNo=w('s2','noodle')-.1,tFl=w('s2','flag')-.12,tSo=w('s2','so')-.1,tAn=w('s3','andes')-.25,t4=w('s3','more')-.05,tP=w('s4','pacific')-.25,tNZ=w('s4','next')-.05,tCB=s('c1'),tD=w('s5','down')-.12,tU=w('s5','up')-.12,tRun=w('s6','chile')-.05,tCH=w('s6','cape')-.15,tDe=w('s7','desert')-.2,tRa=w('s7','some')-.1,tNob=w('s7','nobody')-.1,
 tWh=w('s8','white')-.3,tNi=w('s8','nitrate')-.15,tPl=w('s8','plants')-.2,tCa=w('s8','cannons')-.15,tEv=w('s9','everybody')-.1,tBe=w('s10','belonged')-.1,t78=w('s10','in')+.1,tTx=w('s10','tiny')-.1,tTk=w('s11','take')-.1,tAr=w('s11','so')-.1,tPe=w('s12','peru')-.1,tBt=w('s12','beat')-.1,t84=w('s12','by')+.1,tTop=w('s12','brand')-.1,tLo=w('s12','lost')-.15;
const AND=[...Array(9)].map((_,i)=>[lerp(-67.2,-70.2,i/8)+(i%2?.5:-.3),lerp(-20.5,-46,i/8)]);
function terr(t){ // who owns what on the map
 if(t<tHome-.02||t>TN+.0){const u=t<tHome?1-eio(seg(t,tN,tHome)):eio(seg(t,TN,dur)),fd=1-seg(t,TN,TN+.3);if(t>TN&&fd>0){fillp(PT.peru,ORG,.66*fd);fillp(PT.bolivia,GRN,.72*fd)}fillp(fly(u),RED,.9,{lift:u<1?Math.sin(Math.PI*u)*.9+.12:.12,lw:3});return}
 if(t<s('s7')){const k=Math.sin(Math.PI*seg(t,tNo-.05,tNo+1.0))*1.7;const sq=seg(t,tCB,tCB+.15)*(1-seg(t,e('c1'),e('c1')+.1));const r=seg(t,tRun,w('s6','out')+.1),go=t>s('s6')-.1;const p=k>.01?wob(k,t):sq?wob(.16*sq,t*5):PT.chile;
  if(go&&r<1){fillp(PT.chile,RED,.28);const y1=P(0,lerp(-44,-56.2,eio(r)))[1];fillp(PT.chile,RED,.9,{clip:[-50,y1]})}else fillp(p,RED,.9);return}
 const won=eio(seg(t,tBt+.15,tBt+1.0)),col=Math.max(seg(t,tEv,tEv+.35),0);
 const bl=seg(t,tBe,tBe+.15)*(1-seg(t,t78+.1,t78+.4))*(.35+.35*Math.sin(t*14));
 if(t>tEv){fillp(PT.peru,ORG,.66*col);fillp(PT.bolivia,GRN,.72*col)}
 if(won<1)fillp(PT.old,RED,.9);if(t>tEv){if(won<1){fillp(PT.coast,GRN,.86*col,{fl:bl});fillp(PT.tara,ORG,.8*col)}if(won>=1){fillp(PT.chile,RED,.92,{});g.save();const a=P(0,-24.1)[1],b=P(0,-17.3)[1];fillp(PT.coast,RED,0);g.restore();const f_=(1-seg(t,tTop+.1,tTop+.8))*seg(t,tTop-.1,tTop+.1);if(f_>0)fillp(PT.chile,'#fff',.45*f_,{clip:[0,a]})}else if(won>0){const a=P(0,-24.1)[1],b=P(0,-17.3)[1],c=lerp(a,b,won);fillp(PT.coast,RED,.94,{clip:[c,a+80]});fillp(PT.tara,RED,.94,{clip:[c,a+80],fl:.4*(1-seg(t,tTop+.1,tTop+.8))*seg(t,tTop-.1,tTop+.1)})}}}
const F=(c,lo,la,z,t,o={})=>{const[x,yy]=P(lo,la);return[x,yy,flag(g,c,x,yy,z,t,o)]},pop=(t,a,b=99)=>back(seg(t,a,a+.3),2)*(1-ei(seg(t,b-.16,b)));
const blind=(t,a,b)=>t>=a&&t<b;
function scene(t){
 // 1 over the USA
 const usa=1-seg(t,tN,tN+.2)+seg(t,dur-.16,dur);if(usa>0&&(t<tN+.3||t>dur-.3)){const z=C[2];const a=clamp(usa)*(t>tW?1-.0:1);g.save();g.globalAlpha=a;g.setLineDash([4,16]);g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();for(let i=0;i<=40;i++){const q=rot2(i/40);const p=P(...q);i?g.lineTo(...p):g.moveTo(...p)}g.stroke();g.setLineDash([]);for(const q of [LA,NY]){const p=P(...q);g.beginPath();g.arc(...p,13,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=7;g.strokeStyle=RED;g.stroke()}g.restore();
  const lab=(str,q,dx,dy,al,hit)=>{const p=P(...q);g.save();g.globalAlpha=a*(1-seg(t,tW,tW+.3)*(t<dur-.3?1:0));g.translate(p[0]+dx,p[1]+dy);const b=1+.16*Math.sin(Math.PI*seg(t,hit,hit+.3));g.scale(b,b);g.font='800 62px Ale';g.textAlign=al;g.lineJoin='round';g.lineWidth=12;g.strokeStyle='rgba(8,12,16,.85)';g.strokeText(str,0,0);g.fillStyle='#fff';g.fillText(str,0,0);g.restore()};lab('New York',NY,46,-50,'right',t1);lab('Los Angeles',LA,-22,92,'left',tL)}
 num('2,650 miles',430,350,112,t,tL-.1,tW+.25);
 if(blind(t,tW,tN+.2)){const q=v3([-71.1,-33.5]),c=ll(rot(q,ang)),p=P(...c),k=back(seg(t,t110-.25,t110+.05),1.6)*(1-seg(t,tN-.1,tN)),d=150-16*Math.abs(Math.sin(t*6));arrow(p[0]-60,p[1]-d-190,p[0]-16,p[1]-d+78,k);arrow(p[0]+76,p[1]+d+190,p[0]+26,p[1]+d-70,k);label('on average',540,470,76,t,w('s1','average')-.1,tN);num('110 miles',540,610,150,t,t110,tN+.05)}
 if(t<tW+.2)flag(g,'chile',HK[0],HK[1],HK[2]*(1-ei(seg(t,tW-.05,tW+.2))),t,{mouth:'grin',look:[.35,-1],L:-.5,R:1.15,rot:.05*Math.sin(TAU*t/2),hop:14*Math.abs(Math.sin(TAU*t/1.6))});
 // 2 home
 if(blind(t,tHome-.3,s('s6')+.3)){const nd=seg(t,tNo-.12,tNo+.18);if(nd>0&&t<tFl+.55){const q=P(-71.5,-20),o=ei(seg(t,tFl+.25,tFl+.55));spr(g,'fork',q[0]+12*Math.sin(t*9),q[1]+110-500*(1-back(nd,1.3))-700*o,1,{r:Math.PI+.12*Math.sin(t*9),sh:0})}
  const fa=tFl,fb=tAn+.05;if(t<fb){const u=seg(t,tSo,tSo+.25);F('chile',-57.5,-38,1.3*pop(t,fa,fb),t,{look:[t<tSo?0:-.9+.2*Math.sin(t*3),.1],mouth:t<tSo?'smile':'flat',L:lerp(.9+.3*Math.sin(t*14),.55,u),R:lerp(.9-.3*Math.sin(t*14),.55,u),hop:t<tSo?30*Math.abs(Math.sin((t-fa)*9)):8*Math.sin(Math.PI*u),rot:t<tSo?0:.06*Math.sin(t*3)})}
  label('CHILE',P(-77.3,-33)[0],P(0,-33)[1],108,t,tFl-.1,tAn+.1,{r:-1.5,sp:22})}
 if(blind(t,tAn-.1,s('s6')-.02)){const sq=seg(t,tCB-.12,tCB+.1)*(1-seg(t,e('c1'),e('c1')+.2)),out=seg(t,tD-.3,tD);
  AND.forEach(([lo,la],i)=>at('mount',lo-sq*1.9+4*ei(out),la,tAn+i*.055,tD,.66,{t,drop:520,d:.26}));
  if(t<tCB)label('THE ANDES',P(-57.6,-31)[0],P(0,-30)[1],100,t,tAn+.25,tP-.05,{r:-1.34,sp:10});num('4+ miles high',560,420,118,t,t4,tP-.02);
  for(let i=0;i<5;i++)at('wave',-77.6+(i%2?.9:0)+sq*2.2-4*ei(out)+.5*Math.sin(t*3.4+i),-22.5-i*5.2,tP+i*.07,tD,.72,{t,r:.07*Math.sin(t*3.4+i)});
  label('PACIFIC OCEAN',P(-82.6,-32)[0],P(0,-32)[1],84,t,tP+.1,tNZ,{r:-1.57,sp:8});
  at('sign',-79.2,-45.5,tNZ,tCB+.1,.95,{t,r:.03*Math.sin(t*5)});at('kiwi',-81.5,-52,tNZ+.3,tCB+.1,.9,{t,flip:1,r:.05*Math.sin(t*12)});
  if(t>tCB-.15&&t<tD){const k=pop(t,tCB-.15,tD);const z=F('chile',-71.3,-39.6,1.45*k,t,{sq:lerp(1,.5,sq)+.03*Math.sin(t*40)*sq,mood:1,mouth:t<e('c1')?'yell':'flat',talk:t<e('c1'),L:t<e('c1')?1.2:-.3,R:t<e('c1')?1.2:-.3,look:[t<w('s5','ways')?0:.8*Math.sin(t*7),0]});bubble("I can't|breathe!",330,470,P(-71.3,-28.6)[0],P(0,-27)[1],t,tCB,e('c1')+.35,78)}}
 if(blind(t,tD,s('s6')+.15)){const[x,a]=P(-71.3,-51.5),b=P(0,-13.8)[1];chev(x,a,1,t,seg(t,tD,tD+.15));chev(P(-70,0)[0],b,-1,t,seg(t,tU,tU+.15))}
 // 3 down to the Horn
 if(blind(t,s('s6')-.05,s('s7')+.25)){const u=seg(t,s('s6'),tCH+.3);const[x,yy]=P(lerp(-76.5,-72.5,eo(u)),lerp(-50,-56,u));spr(g,'ship',x,yy+8*Math.sin(t*3),.78,{r:.05*Math.sin(t*2.6),flip:0});spr(g,'foam',x-6,yy+10+8*Math.sin(t*3),.8);
  label('Cape Horn',P(-65.6,0)[0],P(0,-57.4)[1]+70,112,t,tCH,s('s7')+.1);if(t>tCH){const[a,b]=P(-67.28,-55.98),k=1+.5*((t*1.6)%1);g.beginPath();g.arc(a,b,13,0,TAU);g.fillStyle=YEL;g.fill();g.beginPath();g.arc(a,b,16*k*1.5,0,TAU);g.lineWidth=6;g.globalAlpha=2-k*1.33;g.strokeStyle=YEL;g.stroke();g.globalAlpha=1}
  at('end',-63.4,-53.2,w('s6','out')-.1,s('s7')+.1,.82,{t,drop:500,d:.28})}
 // 4 desert
 if(blind(t,s('s7')-.1,s('s10')+.06)){const b=tNob-.15;label('Atacama Desert',560,420,116,t,tDe,tNob);at('cactus',-69.3,-20.6,tDe+.1,tRa+9<b?0:b,.95,{t});at('cactus',-68.5,-23.4,tDe+.25,b,.75,{t,flip:1});
  if(blind(t,tRa-.02,b+.01)){at('phone',-64.9,-24.6,tRa,b,1.02,{t,d:.34,r:.04});const[x,yy]=P(-64.9,-24.6),k=pop(t,tRa,b);if(k>.9)['Today','Tomorrow','Next year','Year after'].forEach((n,i)=>{const q=back(seg(t,tRa+.3+i*.24,tRa+.5+i*.24));if(q<=0)return;g.save();g.translate(x,yy-6);g.rotate(.04);g.translate(0,-380+i*88);g.scale(q,q);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.roundRect(-108,-36,216,74,18);g.fill();g.fillStyle='#fff';g.font='800 27px Arc';g.textAlign='left';g.fillText(n,-96,10);spr(g,'sun',72,48,.62,{sh:0});g.restore()})}
  // asleep, then wide awake
  for(const[on,a,b2] of [[1,tNob-.05,tWh+.05],[2,s('s9')-.08,s('s10')+.05]])if(blind(t,a,b2)){[['peru',-73.6,-14.6],['bolivia',-62.6,-18.6],['chile',-74.1,-27.6]].forEach(([c,lo,la],i)=>{const aw=on==2&&t>tEv+i*.05,u=seg(t,tEv+i*.05,tEv+.45+i*.05);F(c,lo,la,1.12*pop(t,a+i*.09,b2),t,aw?{mood:1,mouth:'yell',look:[lo<-70?.9:-.9,i==1?.3:i?-.6:.6],L:1.5,R:1.5,hop:120*Math.sin(Math.PI*u)}:{lid:.06,mouth:'flat',rot:.1*Math.sin(t*2+i),L:-1.1,R:-1.1,sq:1+.025*Math.sin(t*4+i)});if(!aw)for(let j=0;j<3;j++){const q=(t*.55+j/3+i*.2)%1,p=P(lo,la);spr(g,'zed',p[0]+70+70*q+14*Math.sin(q*9),p[1]-260-130*q,.5+.5*q,{a:Math.sin(Math.PI*q)*pop(t,a,b2),sh:0})}})}
  if(blind(t,tWh-.05,s('s9'))){at('salt',-68.9,-21.9,tWh,s('s9')-.02,1.25,{t,drop:800,d:.3});label('NITRATE',540,440,150,t,tNi,s('s9'),{sp:10});at('sprout',-71.9,-25.6,tPl,s('s9')-.02,1.15,{t});
   if(t>tCa-.05){const k=seg(t,tCa+.18,tCa+.5);at('cannon',-66.3-.25*Math.sin(Math.PI*k),-25.7,tCa-.05,s('s9')-.02,1.1,{t});if(k>0&&k<1){const[x,yy]=P(-64.4,-24.3);spr(g,'puff',x+40*k,yy+30,.6+1.1*k,{a:1-k})}}}}
 // 5 ten cents
 if(blind(t,s('s10')-.05,s('s11')+.1)){const bb=s('c2')-.02;label('Bolivia’s coast',540,460,104,t,tBe,t78-.05);if(t>tBe&&t<t78)arrow(300,lerp(560,600,Math.sin(t*6)*.5+.5),P(-70.3,0)[0],P(0,-22.4)[1]-40,eo(seg(t,tBe+.15,tBe+.4)),YEL,14);
  num('1878',330,430,200,t,t78,w('s10','company'),{c:'#fffaf0',font:'Ale',r:0,st:.05});
  at('works',-69.6,-23.8,w('s10','chilean')-.15,s('c2')-.02,.72,{t,drop:500,d:.28});
  if(t>tBe&&t<bb){const k=pop(t,tBe,bb),tx=seg(t,tTx,tTx+.3),sp=t>s('b1');const[x,yy,h]=F('bolivia',-64.5,lerp(-21.9,-19.6,ss(seg(t,t78,t78+.4))),1.4*k,t,{look:[-.9,t<t78?.1:.5],hop:t<t78?24*Math.abs(Math.sin(t*8)):0,mouth:sp||t<t78?'grin':'smile',talk:sp,L:lerp(-.4,.25,tx),R:-.6,rot:-.05*tx});if(tx>0){spr(g,'coin',x-255,yy-95+6*Math.sin(t*5),1.15*back(tx),{r:.06*Math.sin(t*4)})}
   if(t>w('s10','chilean'))F('chile',-72.3,-28.1,1.15*pop(t,w('s10','chilean')-.1,bb),t,{look:[.8,-.9],mouth:'flat',mood:tx>0?1:0,lid:1,L:-.7,R:-.3});bubble('Ten cents,|please.',390,430,x-90,yy-310,t,s('b1'),bb,76)}
  if(t>bb){const k=seg(t,bb,bb+.1);F('chile',-69.2,-28.6,2.9*lerp(.9,1,k),t,{mood:-1,mouth:'flat',look:[.5,-.5],L:-1,R:-1,lid:.72});bubble('No.',740,430,620,610,t,s('c2'),s('s11')-.1,130)}}
 if(blind(t,s('s11')-.15,s('b2')+.1)){const pu=seg(t,tTk,tAr),out=s('b2')-.0;const lo=-69.3+1.5*ss(pu)*(1-seg(t,tAr+.3,tAr+.6))+.05*Math.sin(t*30)*(pu>0&&pu<1?1:0);at('works',lo,-23.1,s('s11')-.1,out,.85,{t,r:pu>0&&pu<1?.05+.03*Math.sin(t*22):0});const[x,yy]=P(lo,-23.1),scared=t>tAr+.35;
  const q=F('bolivia',-65.2+.9*pu,-22.4,1.3*pop(t,s('s11')-.1,out),t,{look:[-1,.2],mood:scared?1:-1,mouth:scared?'yell':'flat',L:scared?1.3:.1,R:scared?1.3:-.3,rot:scared?0:.18*pu,walk:pu>0&&!scared?.7:0});if(!scared&&t<out&&t>s('s11')+.15){g.strokeStyle=INK;g.lineWidth=13;g.beginPath();g.moveTo(x+110,yy-90);g.lineTo(q[2][0][0]*1.3+q[0],q[1]-150);g.stroke();g.strokeStyle='#d8a24a';g.lineWidth=6;g.stroke()}
  label('Bolivia takes it',560,450,98,t,tTk-.15,tAr+.1);
  const ar=eo(seg(t,tAr+.05,tAr+.9));if(ar>0){[[-74.6,-21.3,.62],[-76.1,-24.2,.78]].forEach(([a,b,z],i)=>{const[x,yy]=P(lerp(-82,a,ar)+.0,b);spr(g,'gun',x,yy+6*Math.sin(t*3+i),z,{r:.03*Math.sin(t*2.5+i),a:1-seg(t,out-.1,out)});spr(g,'foam',x,yy+12+6*Math.sin(t*3+i),z,{a:1-seg(t,out-.1,out)})});for(let i=0;i<3;i++){const u=seg(t,tAr+i*.1,tAr+.8+i*.1);if(u>0)F('chile',lerp(-70.3,-69.9+i*1.7,1)-.3,lerp(-31,-26.1+(i%2)*.5,eo(u)),.72*(1-seg(t,out-.1,out)),t+i*.2,{kepi:1,walk:1,mood:-1,mouth:'flat',look:[.5,-.8],L:-.9,R:.9,hop:10*Math.abs(Math.sin(t*16+i))})}}}
 if(blind(t,s('b2')-.02,s('c3')-.02)){const k=seg(t,s('b2')-.02,s('b2')+.12);const x=540+7*Math.sin(t*50);flag(g,'bolivia',x,1330,2.45*lerp(.85,1,k),t,{mood:1,mouth:'yell',talk:1,L:1+.5*Math.sin(t*22),R:1-.5*Math.sin(t*22),look:[-.9,.5]});bubble('Okay! Forget|the ten cents!',540,430,560,630,t,s('b2'),s('c3')-.03,86);const c=pop(t,s('b2')+.6);spr(g,'coin',760+500*ei(seg(t,s('b2')+1.1,s('b2')+1.9)),700-420*Math.sin(Math.PI*.6*seg(t,s('b2')+1.1,s('b2')+1.9)),1.1*c,{r:9*seg(t,s('b2')+1.1,s('b2')+1.9),sh:0})}
 if(blind(t,s('c3')-.02,s('s12')-.02)){flag(g,'chile',520,1400,3.0*lerp(.9,1,seg(t,s('c3')-.02,s('c3')+.1)),t,{kepi:1,mood:-1,lid:.66,mouth:'flat',look:[.6,-.2],L:-1,R:-1});bubble('Too late.',600,400,570,545,t,s('c3'),s('s12')-.06,120)}
 // 6 the new top
 if(blind(t,s('s12')-.1,s('c4')+.0)){const b=tLo+.05,bt=t>tBt;
  const pf=seg(t,tBt,tBt+.5);if(t<w('s12','bolivia')-.1){const q=w('s12','bolivia')-.1;F('peru',-73.2-1.0*pf,-13.6-.3*pf,1.15*pop(t,tPe,q),t,{mood:1,mouth:bt?'o':'yell',L:1.2,R:1.2,look:[.6,.9],rot:-.35*Math.sin(Math.PI*pf),hop:80*Math.sin(Math.PI*pf)});F('bolivia',-63.3+.6*pf,-18.4,1.15*pop(t,s('s12'),q),t,{mood:1,mouth:'o',L:1.1,R:1.1,look:[-.9,.6],rot:.3*Math.sin(Math.PI*pf),hop:70*Math.sin(Math.PI*pf)});
   const up=ss(seg(t,tBt-.1,tBt+.9));F('chile',-73.9,lerp(-29,-25.2,up),1.25*pop(t,s('s12')+.1,q),t,{kepi:1,walk:up>0&&up<1?1:0,mood:-1,mouth:up>=1?'grin':'flat',R:up>=1?1.2:.3,L:-.6,look:[.7,-.5]});if(up>0)arrow(P(-70,0)[0],P(0,-27)[1],P(-69.4,0)[0],P(0,lerp(-27,-19.4,up))[1],1,YEL,18);num('1884',540,430,200,t,t84,q,{c:'#fffaf0',font:'Ale',r:0,st:.05})}
  if(t>w('s12','bolivia')-.15){const k=pop(t,w('s12','bolivia')-.15,s('c4')-.02),ask=t>s('b3')-.1;const[x,yy]=F('bolivia',-64.6,-20.9,1.6*k,t,{tears:ask?0:1,mouth:ask?'sad':'sad',talk:0,look:[-.95,.25],L:ask?.3:-.9,R:-.8,mood:0,sq:1+.02*Math.sin(t*12)*(ask?0:1)});if(ask){ring(x,yy-100,1.6*pop(t,s('b3')-.1,s('c4')-.02))}label('no more coast',560,430,112,t,tLo,s('b3')-.05);bubble('Can I at least|visit the beach?',520,400,x-70,yy-330,t,s('b3'),s('c4')-.03,76)}
  }
 if(blind(t,s('b3')-.2,TN+.3)){at('chair',-72.9,-22.6,s('b3')-.15,TN+.28,1.0,{t})}
 if(blind(t,s('c4')-.05,dur+1)){const b=TN+.28,c=w('c4','ten')-.1;const gu=eio(seg(t,TN,dur)),p0=P(-70.9,-26.6),x=lerp(t>TN?XY[0]:p0[0],HK[0],gu),yy=lerp(t>TN?XY[1]:p0[1],HK[1],gu)-160*Math.sin(Math.PI*gu);flag(g,'chile',x,yy,lerp(1.75*pop(t,s('c4')-.1),HK[2],gu),t,{shades:eo(seg(t,s('c4')+.1,s('c4')+.4))*(1-gu),mouth:'grin',talk:t<e('c4'),L:-.4,R:lerp(lerp(-.5,.35,seg(t,c,c+.25)),1.15,gu),hop:0,rot:.04*Math.sin(t*4)*(1-gu)});if(t<b)F('bolivia',-64.3,-22.2,1.05*pop(t,s('c4'),b),t,{mood:t>c?1:0,mouth:t>c?'o':'smile',look:[-.95,.5],L:-.6,R:-.6});bubble(t<c?'Sure.':'Ten cents.',500,440,x+10,yy-340,t,t<c?s('c4'):c,t<c?c:TN+.06,t<c?110:104);if(t>c&&t<b)spr(g,'coin',x+300,yy-120,1.1*pop(t,c,b),{r:.1*Math.sin(t*5)})}
}
const gA=v3(LA),gB=v3(NY),gO=Math.acos(dt(gA,gB)),rot2=u=>ll(gA.map((x,i)=>(Math.sin((1-u)*gO)*x+Math.sin(u*gO)*gB[i])/Math.sin(gO)));
function ring(x,yy,z){if(z<=0)return;g.save();g.translate(x,yy);g.scale(z,z);g.lineWidth=46;g.strokeStyle=INK;g.beginPath();g.ellipse(0,0,104,34,0,.0,Math.PI);g.stroke();g.lineWidth=35;g.strokeStyle='#fff';g.stroke();g.strokeStyle='#ff7a3c';for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,0,104,34,0,.1+i*.78,.45+i*.78);g.stroke()}g.restore()}
const vg=g.createRadialGradient(540,900,620,540,960,1230);vg.addColorStop(0,'rgba(0,4,10,0)');vg.addColorStop(1,'rgba(0,4,10,.62)');const bt_=g.createLinearGradient(0,1150,0,1920);bt_.addColorStop(0,'rgba(0,6,12,0)');bt_.addColorStop(1,'rgba(0,6,12,.6)');
const tmp=new OffscreenCanvas(W,H),tg=tmp.getContext('2d'),G0=g;
function under(t){map(t);terr(t);sky(t)}
function draw(t){t=((t%dur)+dur)%dur;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';
 const a=cam(Math.max(0,t-.008)),b=cam(Math.min(dur,t+.008)),v=Math.hypot((b[0]-a[0])*b[2],(b[1]-a[1])*b[2],900*Math.log(b[2]/a[2])),n=v<9?1:Math.min(30,Math.round(v/7)+2);
 if(n>1){const big=document.createElement?0:0;tg.globalAlpha=1;tg.clearRect(0,0,W,H);for(let i=0;i<n;i++){C=cam(clamp(t+(i/(n-1)-.5)*.017,0,dur));under(t);tg.globalAlpha=1/(i+1);tg.drawImage(g.canvas,0,0)}g.globalAlpha=1;g.drawImage(tmp,0,0);C=cam(t)}else{C=cam(t);under(t)}
 g.fillStyle=vg;g.fillRect(0,0,W,H);g.fillStyle=bt_;g.fillRect(0,0,W,H);
 const sk=SH.reduce((m,[x,q])=>m+(t>=x&&t<x+.3?q*Math.exp(-(t-x)*13):0),0);g.save();g.translate(sk*Math.sin(t*95),sk*Math.cos(t*81));scene(t);g.restore();cap(t)}
const SH=[[tAn+.3,8],[tP+.1,6],[tCB,16],[w('s6','out')+.12,10],[tWh+.25,14],[tCa+.2,22],[tEv,14],[s('c2'),14],[s('c3'),16],[tBt,20]];
// ---- sounds
for(const q of shots.slice(1))E(q[0]+.1,'sweep');
E(t1,'pop',{n:3});E(tL,'pop',{n:5});E(t110,'hit');E(tHome-.05,'thud');E(tNo,'zip',{n:2});E(tNo+.3,'zip',{n:5});E(tFl,'pop',{n:7});E(tSo,'pop',{n:2});for(let i=0;i<9;i++)E(tAn+.2+i*.055,'hit',{soft:1});E(t4,'pin');E(tP,'water',{d:1.2});for(let i=0;i<5;i++)E(tP+i*.07,'pop',{n:i+2});E(tNZ,'sign');E(tNZ+.3,'pop',{n:9});E(tCB,'stomp');E(tD,'zip',{n:1});E(tU,'zip',{n:7});
E(s('s6')+.3,'water',{d:2.6});E(w('s6','out')+.15,'thud');E(w('s6','out')+.15,'sign');E(tCH,'pin');E(tCH,'gulls',{d:1.1});E(tDe,'wind',{d:2.4});E(tDe+.1,'pop',{n:1});E(tRa,'pop',{n:5});for(let i=0;i<4;i++)E(tRa+.3+i*.24,'pop',{n:4+i,g:.7});for(let i=0;i<3;i++)E(tNob+i*.09,'unpop');
E(tWh+.25,'boom');E(tNi,'shimmer');E(tPl,'pop',{n:8});E(tCa+.18,'boom');E(tEv,'reject');for(let i=0;i<3;i++)E(tEv+i*.05,'jump',{n:i*3});E(tBe,'pin');E(t78,'thud');E(w('s10','chilean')+.1,'thud');E(tTx,'coins',{d:.5});E(s('c2'),'stomp');E(tTk,'belt',{d:1});E(tAr,'horn',{lo:1});E(tAr+.1,'horn',{g:.8});for(let i=0;i<8;i++)E(tAr+.1+i*.13,'step',{n:i%2});E(s('b2')+1.15,'coins',{d:.7});E(s('c3'),'stomp');
E(tPe,'pop',{n:4});E(tBt,'boom');E(tBt+.1,'chute');E(t84,'thud');E(tTop,'good');for(let i=0;i<4;i++)E(tLo+i*.16,'drop',{n:i*4+4});E(s('b3')-.1,'pop',{n:6});E(s('c4')+.1,'zip',{n:6});E(w('c4','ten')-.05,'coins',{d:.45});E(w('c4','ten')-.05,'ok');E(TN+.1,'chute');
return{draw,ev}};
