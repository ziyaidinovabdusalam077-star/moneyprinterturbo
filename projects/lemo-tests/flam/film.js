// "Nobody filmed this video", as one screen recording in the Video desk app. 1080x1920, the last frame is the first frame.
import {clamp,lerp,seg,ss,eio,eo,back,hash,TAU} from '/core/lib.js';
import {bird} from './bird.js';
import {kit,C,PY,WX,WY,WW} from '../desk/desk.js';
export default async ({g,T,w,s,e,dur,sub})=>{
const {txt,mw,rr,card,tick,cross,bot,head,pop,desk}=kit(g,sub),ev=[],E=(t,type,o={})=>ev.push({t,type,...o});
const n1=w('f1','filmed')+.12,n2=w('f1','drew')+.12,n3=w('f1','not')+.05,A4=s('f2')-.1,Tc=w('f2','sentence'),Q1=e('f2')+.1,A6=s('f3')-.08,A7=w('f3','and')-.08,Tcr=w('f3','creepy'),A8=s('f4')-.12,T1=w('f4','one'),A9=w('f4','but')-.02,TF=w('f4','two')+.12,A10=s('f5')-.1,Th=w('f5','hook'),Tl=w('f5','lines')+.1,Td=w('f5','deleted')+.1,A12=s('f6')-.1,A13=w('f6','every')-.08,A14=s('f7')-.1,TL=w('f7','leg',1),A16=s('f8')-.1,TN=w('f8','number')+.1,A17=w('f8','oops')-.32,A18=s('f9')-.1,A19=w('f9','one')-.06,A20=s('f10')-.1,A21=w('f10','you')-.08,Tk=A21+.42,A22=s('f11')-.1,A23=w('f11','tell')-.1,Tr=dur-.62;
let hp=[0,0];const FR=Math.round(dur*30),W6=T.seg.f6.w.slice(3);
// ---- the finished video, seen in the player (860 x 660)
const VX=110,VY=430,VW=860,VH=660;
function lake(t){g.fillStyle='#8FB4E6';const q=g.createLinearGradient(0,0,0,440);q.addColorStop(0,'#5C8FDB');q.addColorStop(.55,'#BFD0EA');q.addColorStop(1,'#FFD0AE');g.fillStyle=q;g.fillRect(0,0,VW,442);const r=g.createRadialGradient(650,380,10,650,380,330);r.addColorStop(0,'#FFF6DC');r.addColorStop(.17,'#FFE6B4');r.addColorStop(1,'#FFD0AE00');g.fillStyle=r;g.fillRect(200,0,VW-200,442);
 for(const [y,a,c] of [[385,34,'#9C9DC6'],[412,24,'#7784AE']]){g.fillStyle=c;g.beginPath();g.moveTo(0,442);for(let x=0;x<=VW;x+=12)g.lineTo(x,y-a*Math.sin(x*.007+a)-a*.4*Math.sin(x*.017+a));g.lineTo(VW,442);g.fill()}
 const v=g.createLinearGradient(0,440,0,VH);v.addColorStop(0,'#F6C7AC');v.addColorStop(1,'#5E95BF');g.fillStyle=v;g.fillRect(0,440,VW,VH-440);for(const [x,k,l] of [[120,.13,1],[190,.11,0],[760,.12,1]])bird(g,x,468,k,{leg:l,t:t+x});
 g.strokeStyle='#fff';g.lineCap='round';for(let i=0;i<20;i++){const y=455+i*i*.5,x=hash(i)*VW+16*Math.sin(t*1.1+i),W=20+i*5;g.globalAlpha=.16+.1*Math.sin(t*2+i*2);g.lineWidth=2+i*.12;g.beginPath();g.moveTo(x-W,y);g.lineTo(x+W,y);g.stroke()}for(let i=0;i<3;i++){const u=(t*.5+i/3+9)%1;g.globalAlpha=(1-u)*.7;g.lineWidth=3;g.beginPath();g.ellipse(412,600,30+u*110,(30+u*110)*.16,0,0,TAU);g.stroke()}g.globalAlpha=1;
 bird(g,402,600,.6,{leg:1,t,blink:(t+9)%2.3<.1,look:.1*Math.sin(t)})}
function publish(t,end){const vt=end?Math.max(Tr,t)-dur:t;card(VX-14,VY-14,VW+28,VH+28,30,'#12161B',.25);g.save();g.beginPath();g.roundRect(VX,VY,VW,VH,18);g.clip();g.translate(VX,VY);lake(vt);
 if(end&&t<Tr+.25){g.globalAlpha=1-seg(t,Tr,Tr+.25);g.fillStyle='rgba(20,24,32,.28)';g.fillRect(0,0,VW,VH);g.beginPath();g.arc(430,330,74,0,TAU);g.fillStyle='rgba(15,20,24,.8)';g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(408,292);g.lineTo(468,330);g.lineTo(408,368);g.fill()}g.restore();
 const k=end?eo(seg(t,Tr+.05,Tr+.4)):1;g.save();g.globalAlpha=k;[['camera','none',n1],['artist','none',n2],['voice','not human',n3]].forEach(([a,b,tt],i)=>{const x=96+i*300,on=!end&&t>=tt,q=on?eo(seg(t,tt,tt+.18)):0;const dy=on?8*Math.exp(-(t-tt)*9)*Math.cos((t-tt)*25):0;card(x,1150+dy,288,170,22,on?C.redL:'#fff');txt(x+28,1204+dy,a,31,{c:C.mut});if(on)txt(x+28,1274+dy,b,b.length>5?48:58,{w:750,c:C.red,a:q});else rr(x+28,1236+dy,120,20,10,C.line)});g.restore();
 if(end){const c=eo(seg(t,A22+.1,A22+.4))*(1-seg(t,Tr,Tr+.25));if(c>0){g.save();g.globalAlpha=c;g.translate(0,(1-c)*30);card(96,1130,888,96,30);g.beginPath();g.arc(146,1178,30,0,TAU);g.fillStyle='#F2807A';g.fill();txt(146,1191,'S',36,{w:700,c:'#fff',al:'center'});txt(194,1193,'who made this??',44,{w:650});const r=eo(seg(t,A23+.05,A23+.3));if(r>0){g.globalAlpha=c*r;card(394,1240,590,90,30,C.blue);txt(434,1300,'an AI. watch it again',44,{w:650,c:'#fff'})}g.restore()}}}
// ---- idea
const Q='Why do flamingos stand on one leg?',Qw=Q.split(' '),wt=T.seg.f2.w.slice(-7).map(q=>q[1]);const typed=t=>{let n=0;for(let i=0;i<7;i++){const a=wt[i],b=wt[i+1]??e('f2');n+=Math.floor((Qw[i].length+(i<6?1:0))*seg(t,a-.04,Math.min(b-.05,a+.4)))}return Q.slice(0,n)};
const sb=[880,790];
function idea(t){txt(540,590,'What are we making?',74,{w:700,al:'center',ls:-2.6});card(96,660,888,220,34);const q=typed(t),a=q.slice(0,17),b=q.slice(17);if(q){txt(140,748,a,58,{w:550});txt(140,824,b,58,{w:550})}else txt(140,748,'one sentence',58,{c:'#B4B8BD'});if(t>Tc&&(t*2%1<.6||q))rr(140+(q?mw(b||a,58,{w:550})+6:-4),b?776:700,4,62,1,C.ink);
 const p=Math.abs(t-Q1)<.09?4:0;rr(sb[0]-54+p,sb[1]-54+p,108-2*p,108-2*p,26,C.ink);bot(sb[0],sb[1]+33,{p:6,eye:t>wt[2]?(t*1.7%1<.5?'left':'wide'):'shut',clap:.3*seg(t,wt[2],wt[2]+.2)})}
// ---- sources
const S=[['Flamingo','en.wikipedia.org'],['Why birds stand on one leg','notes'],['Mechanical evidence that...','Biology Letters, 2017'],['Bird legs and heat','notes']],SY=[480,690,900,1110];
function sources(t,m){head('Sources','4 pages');S.forEach((q,i)=>{const y=SY[i];card(96,y,888,170,24,i==2&&t>A7-.3?'#FFFBEA':'#fff');const r=t<A7?(Math.abs(m.y-y)<12?clamp((m.x-96)/888):m.y>y+12?1:0):1;if(r>0&&i<3){g.save();g.beginPath();g.roundRect(96,y,888,170,24);g.clip();g.fillStyle='rgba(47,107,230,.08)';g.fillRect(96,y,888*r,170);g.restore()}txt(136,y+76,q[0],46,{w:650});txt(136,y+128,q[1],28,{m:1,c:C.mut})});
 const k=eo(seg(t,A7,A7+.25));if(k>0){g.save();g.globalAlpha=k;g.translate(0,(1-k)*40);card(86,620,908,560,30,'#fff',.3);txt(136,700,'Biology Letters, 2017',32,{m:1,c:C.mut});const hi=eo(seg(t,w('f3','finds'),Tcr+.25))*3;['Dead flamingos could','"support body weight on','one leg without any','muscle activity"'].forEach((q,i)=>{const y=800+i*92,W=mw(q,62,{w:650}),z=i?clamp(hi-i+1):0;if(z>0)rr(126,y-60,(W+20)*z,80,12,C.yel);txt(136,y,q,62,{w:650})});g.restore()}}
// ---- figure 1: the test
const FX=500,FY=1240,FS=.77;const fall=t=>{const f=seg(t,TF,TF+.55);return f<1?Math.PI/2*f*f*f:Math.PI/2-.12*Math.abs(Math.sin((t-TF-.55)*9))*Math.exp(-(t-TF-.55)*4)};
function figure(t){head('Figure 1','the test');card(96,470,888,850,28);g.save();g.beginPath();g.roundRect(98,472,884,846,26);g.clip();g.fillStyle='#EEF2F4';g.fillRect(96,470,888,850);g.fillStyle='#DDE5E8';g.fillRect(96,FY-4,888,140);g.strokeStyle='#D3DCE0';g.lineWidth=2;for(let i=1;i<9;i++){g.beginPath();g.moveTo(96,FY-i*96);g.lineTo(984,FY-i*96);g.stroke()}
 const f=ss(seg(t,TF,TF+.55)),wob=t<TF?.05*Math.sin((t-A9)*17)*seg(t,A9+.25,TF):0;g.fillStyle='rgba(30,40,60,.16)';g.beginPath();g.ellipse(FX+20+90*f,FY+6,170+170*f,18,0,0,TAU);g.fill();bird(g,lerp(FX,190,f),lerp(FY,FY-118,f),FS,{leg:1-eo(seg(t,A9,A9+.3)),dead:1,rot:wob+fall(t),t,look:.5});
 if(t>TF+.5){const u=seg(t,TF+.5,TF+1.1);g.globalAlpha=1-u;g.fillStyle='#B9AFC6';for(let i=0;i<8;i++){const x=250+i*90+(i-4)*34*u,z=26*(1-u*.4);g.fillRect(x,FY-10-50*u*(1+hash(i)),z,z)}g.globalAlpha=1}g.restore();
 [['one leg',T1,1],['two legs',TF+.5,0]].forEach(([q,a,ok],i)=>{const k=back(seg(t,a,a+.22));pop(256,552+i*96,k,()=>{rr(-132,-40,264,80,24,ok?C.grnL:C.redL);txt(-106,14,q,42,{w:650,c:ok?C.grn:C.red});ok?tick(94,-2,34,C.grn):cross(94,0,46,C.red)})})}
// ---- script: three first lines, two of them get flattened
const H=[['Flamingos are beautiful','pink birds that often...',34],['Why do flamingos','stand on one leg?',35],['A dead flamingo can','stand on one leg.',41]],HY=[480,720,960];
function script(t){head('Script','first line');H.forEach(([a,b,n],i)=>{const y=HY[i],q=i==0?seg(t,Tl-.02,Tl+.1):i==1?seg(t,Td-.02,Td+.1):0;if(q>=1)return;const win=i==2&&t>Th;g.save();g.translate(540,y+210);g.scale(1+.06*q,1-q);g.translate(-540,-y-210);card(96,y,888,210,26,win?C.grnL:'#fff');if(win)rr(96,y,888,210,26,null,C.grn,5);txt(140,y+88,a,52,{w:600});txt(140,y+156,b,52,{w:600});txt(944,y+134,Math.round(n*eo(seg(t,A10+.15+i*.08,A10+.6+i*.08))),86,{w:750,al:'right',c:win?C.grn:'#A9AEB6'});g.restore()});
 for(const [a,y] of [[Tl,690],[Td,930]]){const u=seg(t,a+.02,a+.5);if(u>0&&u<1)for(let i=0;i<14;i++){g.fillStyle=['#A9AEB6','#D9DCE1',C.mag][i%3];const z=18*(1-u);g.fillRect(540+(i-6.5)*(50+40*u),y-90*Math.sin(u*Math.PI)*hash(i+3)-z,z,z)}}}
// ---- voice
const bars=[...Array(26)].map((_,i)=>70+230*Math.abs(Math.sin(i*.9+2*hash(i)))*(.4+.6*Math.sin(i/25*Math.PI))),bx=i=>134+i*32.5,BB=860;
function voice(t){head('Voice','narrator, English');card(96,470,888,430,28);const pi=26*seg(t,A12+.1,A13);bars.forEach((h,i)=>rr(bx(i)-11,BB-h,22,h,7,i<=pi?C.blue:'#D9DCE1'));
 W6.forEach((q,i)=>{const x=96+(i%3)*300,y=970+Math.floor(i/3)*190,on=t>=q[1]-.02;card(x,y,288,170,24,on?C.blueL:'#fff');txt(x+28,y+76,q[0].replace('.',''),50,{w:650,c:on?C.ink:'#B4B8BD'});txt(x+28,y+134,q[1].toFixed(2)+' s',38,{m:1,c:on?C.blue:'#C9CCD1'})})}
// ---- draw: the bird is three numbers
const DX=650,DY=1280,DS=.79,codeX=130;const lift=t=>Math.max(0,back(seg(t,TL-.02,TL+.26)));const grow=t=>eo(seg(t,A17+.12,A17+1.15)),neck=t=>lerp(1,6.5,grow(t));
function drawTab(t){head('Draw','flamingo.js');card(96,470,888,850,28);g.save();g.beginPath();g.roundRect(98,472,884,846,26);g.clip();g.fillStyle='#FFF4EC';g.fillRect(96,470,888,850);g.fillStyle='#FBDCC9';g.fillRect(96,DY-6,888,100);g.fillStyle='rgba(120,40,40,.13)';g.beginPath();g.ellipse(DX+20,DY+4,170,18,0,0,TAU);g.fill();if(t<A17+.05)bird(g,DX,DY,DS,{leg:lift(t),t,wide:t>TL,ex:1});g.restore();
 card(120,500,372,300,22);[['body','pink'],['neck',t>TN+.05?'9':'1'],['leg ',t>TL?'1':'0']].forEach(([a,b],i)=>{const y=580+i*82,hot=(i==2&&t>TL&&t<TL+.9)||(i==1&&t>A16&&t<A18);if(t<A14+.12+i*.25)return;if(hot)rr(136,y-54,340,74,12,i==1?C.redL:C.yel);txt(156,y,a+' = ',48,{m:1,c:'#7A5AC8'});txt(156+mw('neck = ',48,{m:1}),y,b,48,{m:1,w:700,c:hot&&i==1?C.red:C.ink})})}
// ---- render
const pr=t=>Math.pow(seg(t,A18+.05,A20-.12),1.15),GX=108,GY=480,gc=i=>[GX+(i%6)*147,GY+Math.floor(i/6)*196];
function render(t){const u=pr(t),n=Math.floor(FR*u);head('Render',n.toLocaleString('en-US')+' / '+FR.toLocaleString('en-US'));const m=Math.min(24,Math.floor(24*seg(u,0,.96))+1);for(let i=0;i<24;i++){const [x,y]=gc(i);rr(x,y,135,182,14,'#EFEDE7');if(i<m){const z=back(seg(24*seg(u,0,.96)-i,0,.8));pop(x+67,y+91,z,()=>{g.beginPath();g.roundRect(-67,-91,135,182,14);g.save();g.clip();g.fillStyle='#FFE1CC';g.fillRect(-67,-91,135,182);g.fillStyle='#8DBBD8';g.fillRect(-67,58,135,40);bird(g,-6,74,.148,{leg:.5+.5*Math.sin(i*.55),t:i*.2});g.restore()})}}
 rr(96,1286,888,34,17,'#E4E1DA');rr(96,1286,Math.max(34,888*u),34,17,C.blue)}
// ---- the joke
function joke(t){head('Script','one joke');card(96,470,888,400,28);['Why do flamingos','lift one leg?'].forEach((q,i)=>txt(140,560+i*74,q,60,{w:700}));['If they lifted both,',"they'd fall over."].forEach((q,i)=>txt(140,730+i*74,q,60,{w:600,c:C.blue}));card(96,960,888,360,28);const you=t>A21;txt(140,1040,'Is it funny?',46,{w:650});
 const u=.5+.42*Math.sin(t*7);rr(500,1010,440,36,18,'#EDEBE5');rr(500,1010,you?440*eo(seg(t,Tk,Tk+.3)):440*u,36,18,you?C.grn:C.mag);txt(140,1106,you?'your call':'the AI: no idea',38,{c:C.mut});
 const k=eo(seg(t,A21-.05,A21+.15));if(k>0){g.save();g.globalAlpha=k;const p=Math.abs(t-Tk)<.09?4:0,ok=t>Tk;rr(140,1160,380,120,24,C.side,C.line,3);txt(330,1236,'Delete',48,{w:650,al:'center'});rr(560+p,1160+p,380-2*p,120-2*p,24,ok?C.grn:C.blue);txt(750,1236,ok?'Haha, keep':'Keep',48,{w:650,c:'#fff',al:'center'});g.restore()}}
// ---- route of the mascot
const bk=[FX-40,FY-650*FS],P0=[800,VY-14];
const V=[[-1,...P0],[n1-.42,...P0],[n1,240,1150,'jump',260],[n2-.36,240,1150],[n2,540,1150,'jump',120],[n3-.36,540,1150],[n3,840,1150,'jump',120],[A4+.1,840,1150],
 [A6+.13,180,SY[0],'cut'],[A6+.7,760,SY[0],'run'],[A6+1.0,560,SY[1],'jump',70],[A6+1.35,860,SY[1],'run'],[A7-.05,700,SY[2],'jump',70],[A7+.12,800,620,'jump',120],[A8+.1,800,620],
 [A8+.13,...bk,'cut'],[TF-.02,...bk],[TF+.5,840,470,'jump',90],[A10+.1,840,470],
 [A10+.13,700,HY[2],'cut'],[Tl-.42,700,HY[2]],[Tl,600,HY[0],'jump',110],[Tl+.24,600,HY[1],'fall'],[Td-.3,600,HY[1]],[Td-.02,600,HY[1],'jump',110],[Td+.24,600,HY[2],'fall'],[A12+.1,600,HY[2]]];
{const st=[2,5,9,13,17,21,24];st.forEach((b,i)=>V.push([lerp(A12+.14,A13-.05,i/(st.length-1)),bx(b),BB-bars[b],i?'jump':'cut',70]));W6.forEach((q,i)=>V.push([q[1]+.02,240+(i%3)*300,970+Math.floor(i/3)*190,'jump',i==0||i==3?150:90]));const L=V[V.length-1];V.push([A14+.1,L[1],L[2]])}
V.push([A14+.13,300,500,'cut'],[TL-.3,300,500],[TL+.02,300,500,'jump',110],[A17+.1,300,500],[A17+.2,DX+165,DY-990*DS,'cut'],[A18+.1,DX+165,DY-990*DS],
 [A18+.13,130,1286,'cut'],[A20-.1,950,1286,'run'],[A20+.13,820,960,'cut'],[A22+.1,820,960],[A22+.13,...P0,'cut'],[99,...P0]);
const cc=[430+VX,330+VY];
const cur=[[0,[cc[0]+10,cc[1]+10]],[.7,[1150,1240]],[A4,[1000,1200]],[Tc-.05,[420,780]],[wt[3],[430,900]],[Q1-.06,[sb[0]+6,sb[1]+6]],[A6,[1150,1000]],[A16-.1,[1100,1000]],[TN-.06,[396,655]],[A17+.2,[420,700]],[A21-.2,[1000,1420]],[Tk-.05,[770,1220]],[A22,[800,1300]],[A23,[960,1500]],[Tr-.05,cc],[dur,[cc[0]+10,cc[1]+10]]];
const cam=[[0,[540,850,1.08]],[n1-.3,[540,850,1.1]],[n1+.15,[330,1090,1.42]],[n2-.2,[360,1090,1.42]],[n2+.2,[540,1090,1.42]],[n3-.2,[540,1090,1.42]],[n3+.15,[720,1090,1.45]],[A4-.05,[730,1090,1.5]],[A4+.35,[540,800,1.1]],[wt[0],[530,810,1.14]],[Q1-.25,[540,810,1.17]],[Q1,[640,810,1.3]],[A6,[640,810,1.3]],[A6+.35,[540,760,1.08]],[A7-.05,[540,860,1.1]],[A7+.4,[540,880,1.1]],[Tcr-.05,[540,890,1.15]],[Tcr+.15,[540,850,1.18]],[A8-.05,[540,850,1.19]],[A8+.35,[530,850,1.06]],[A9,[530,850,1.1]],[TF+.1,[540,860,1.04]],[A10-.05,[560,900,1.1]],[A10+.4,[540,860,1.04]],[Th,[540,960,1.14]],[Tl-.1,[540,780,1.1]],[Td+.3,[540,960,1.12]],[A12,[540,960,1.1]],[A12+.3,[520,700,1.12]],[A13-.1,[560,720,1.13]],[A13+.35,[540,980,1.12]],[A14-.05,[540,1010,1.13]],[A14+.35,[530,830,1.1]],[TL-.35,[540,880,1.08]],[TL+.15,[570,980,1.17]],[A16-.05,[570,960,1.15]],[A16+.35,[400,700,1.5]],[A17,[420,690,1.55]],[A17+.2,[540,820,1]],[A18,[540,820,1]],[A18+.4,[540,860,1.06]],[A19-.1,[540,900,1.06]],[A19+.4,[640,1000,1.32]],[A20-.05,[660,1010,1.34]],[A20+.35,[540,820,1.1]],[A21-.1,[540,860,1.1]],[A21+.35,[540,990,1.15]],[A22-.05,[540,990,1.17]],[A22+.4,[540,1010,1.12]],[Tr-.18,[540,1000,1.12]],[dur-.17,[540,850,1.08]],[dur,[540,850,1.08]]];
const TT=[0,A4,A6,A8,A10,A12,A14,A18,A20,A22],at=[6,0,1,1,2,3,4,5,2,6];
const PN=[t=>publish(t),idea,sources,figure,script,voice,drawTab,render,joke,t=>publish(t,1)];
const drawF=desk({name:'Video desk',tabs:['Idea','Sources','Script','Voice','Draw','Render','Publish'],TT,at,V,cam,cur,ev,wall:['#1D5B57'],clicks:[Tc,Q1,TN,Tk,Tr],nocap:t=>t>dur-.11,pane:(k,t,m)=>PN[k](t,m),
 hide:t=>(t>.75&&t<A4+.1)||(t>A6+.1&&t<A16-.1)||(t>A17+.1&&t<A21-.15),
 spot:t=>{const a=ss(seg(t,A7+.1,A7+.4))*(1-ss(seg(t,A8-.1,A8+.1)));return[a,70,600,940,600]},
 camf:(t,c)=>{if(t<A17+.12||t>A18+.35)return c;const hy=DY-DS*(560+374*neck(t)),k=t<A18?eio(seg(t,A17+.12,A17+.7)):1-eio(seg(t,A18-.02,A18+.3));return[c[0],lerp(c[1],hy+380,k),c[2]]},
 out:t=>{if(t>A17+.05&&t<A18+.08){g.save();g.beginPath();g.rect(-460,-3000,2000,3000+DY+40);g.clip();const h=bird(g,DX,DY,DS,{leg:1,neck:neck(t),t:t*1.6,wide:1,ey:1,look:.5});hp=[DX+h[0]*DS,DY+h[1]*DS];g.restore()}},
 act:(t,m,o)=>{const near=(a,b)=>t>=a&&t<b;if(near(A4+.1,A6+.13))o.hide=1;if(t<n1-.42){o.eye=t>w('f1','nobody')?'down':'happy';o.arm='wave';o.wv=Math.floor(t*7)%2*.8}
  if(near(n3,A4)){o.eye='happy';o.arm='up'}if(near(A7+.12,A8))o.eye=t>Tcr?'wide':'down';if(near(Tcr,A8)){o.clap=.7;o.bang=seg(t,Tcr,Tcr+.1);o.x=m.x+Math.round(Math.sin(t*45))*2}
  if(near(A8+.1,TF)){o.eye=t>A9+.25?'wide':'down';if(t>A9+.25){o.arm='up';o.x=m.x+40*Math.sin((t-A9)*17)*seg(t,A9+.25,TF)*.5;o.free=1}}if(near(TF+.5,A10))o.eye='down';
  if(near(A10+.1,Tl-.42)){o.eye=t>Th?'happy':'up';o.arm=t>Th?'up':'down'}if(near(Td+.24,A12)){o.eye='happy';o.clap=.6*Math.abs(Math.sin(t*12))}
  if(near(TL,TL+1)){o.eye='happy';o.arm='up'}if(near(A16,A17+.1))o.eye='down';
  if(near(A17+.1,A18+.1)){o.x=hp[0]+4;o.y=hp[1]-40*DS;o.eye='wide';o.arm='up';o.clap=.8;o.free=1;o.nodust=1}
  if(near(A20+.1,A21)){o.eye=t*3%1<.5?'left':'right';o.clap=.25}if(near(A21,A22)){o.eye=t>Tk?'happy':'down';if(t>Tk){o.arm='up';o.clap=.7*Math.abs(Math.sin(t*14))}}
  if(t>A22+.1){o.eye='happy';o.arm='wave';o.wv=Math.floor((t-dur+70)*7)%2*.8;if(t<A23){o.eye='down';o.arm='down'}}}});

// ---- sounds
for(let k=0,l=0;k<400;k++){const t=wt[0]-.1+k*.02;if(t>Q1)break;const n=typed(t).length;if(n!=l&&n%2==0)E(t,'key');l=n}
E(n1,'strike');E(n2,'strike');E(n3,'strike');E(w('f3','finds'),'mark');E(Tcr,'stop');E(T1,'good');E(TF+.05,'depth',{d:.45});E(TF+.55,'flop');E(Th,'good');E(Tl,'stomp');E(Td,'stomp');W6.forEach((q,i)=>E(q[1],'pop',{n:i+3}));for(let i=0;i<3;i++)for(let j=0;j<4;j++)E(A14+.12+i*.25+j*.05,'key',{g:.7});E(TL,'pop',{n:9});E(A17+.15,'lift');E(A17+.15,'rise',{d:1});E(A17+.32,'stop');E(A18+.05,'counter',{d:A20-A18-.2});E(Tk+.03,'shimmer');E(Tk+.05,'good');E(A22+.1,'notify');E(A23+.05,'pop',{n:5});
return{draw:drawF,ev}}
