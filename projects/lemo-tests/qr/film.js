// "You can destroy almost a third of this code", as one screen recording in the Video desk app. Hero: Clawd, the Claude Code mascot.
// The code is real (version 2, level H, one block of 44 codewords) and he eats exactly codewords 0-13 plus the alignment square: see check.py. Loops: a new code is frame 0.
import {clamp,lerp,seg,ss,eio,eo,back,hash,TAU} from '/core/lib.js';
import {kit,C,PY,WX,WY,WW} from '../desk/desk.js';
export default async ({g,T,w,s,e,dur,sub})=>{
const {txt,mw,rr,card,tick,cross,bot,head,pop,desk}=kit(g,sub,'clawd'),ev=[],E=(t,type,o={})=>ev.push({t,type,...o});
const OR='#D97757',ORD='#A8431F',ORL='#F9DDD1',GRD='#14663A',GRL='#D5F0DE',BK='#17171C';
const QR=['1111111010010111001111111','1000001011111010101000001','1011101010001001001011101','1011101001110110001011101','1011101000011111001011101','1000001010011111001000001','1111111010101010101111111','0000000011110001100000000','0011101011011010011100111','0010010000100100010110011','1100011011110110110000011','1001100011000111011111101','0110011101111110010010011','1101000010011101000000111','1010001000010001000101010','1010010010110110000000011','1000101001010100111111101','0000000011110110100010001','1111111001101011101010111','1000001001001101100011000','1011101011011010111111000','1011101010011110000010101','1011101011000101110010101','1000001001111010101011100','1111111000100001101101001'],N=25;
// codeword of every cell (-1: squares, timing, format)
const CW=(()=>{const m=[...Array(N)].map(()=>Array(N).fill(-1)),fn=(r,c)=>(r<9&&c<9)||(r<9&&c>16)||(r>16&&c<9)||r==6||c==6||(r>15&&r<21&&c>15&&c<21);let i=0,up=true;for(let c=24;c>0;c-=2){if(c==6)c--;for(let k=0;k<N;k++){const r=up?N-1-k:k;for(const q of [c,c-1])if(!fn(r,q)){if(i<352)m[r][q]=i>>3;i++}}up=!up}return m})();
const align=(r,c)=>r>15&&r<21&&c>15&&c<21,eat=(r,c)=>(CW[r][c]>=0&&CW[r][c]<14)||align(r,c),fTR=(r,c)=>r<7&&c>17;
const B2=s('q2')-.12,tHe=w('q2','he')-.05,tMs=w('q2','whole')-.05,B3=s('q3')-.12,tLk=w('q3','look')-.05,tBit=w('q3','this')-.05,tAll=w('q3','and')-.05,tBu=w('q3','backup')-.04,B4=s('q4')-.12,tLo=w('q4','lose')-.05,tOt=w('q4','the')-.1,tWas=w('q4','was')-.08,B5=s('q5')-.12,tRm=w('q5','remembers')-.08,tEv=w('q5','every')+.15,B6=s('q6')-.12,t94=w('q6','nineteen')-.05,tOil=w('q6','oil')-.04,tDi=w('q6','dirt')-.04,tHa=w('q6','greasy')-.02,B7=s('q7')-.12,tSq=w('q7','these')-.05,B8=s('q8')-.05,tJ=w('q8','just')-.05,tNo=w('q8','nothing')-.04,B9=s('q9')-.12,tWt=w('q9','waiter')-.05,tWh=w('q9','what')-.02,tJu=w('q9','just')-.04,tRe=tJu+.1;
const tS=w('q1','still')-.08,tOK=w('q1','works')-.02;
// ---- the code on its card
const M=28,X0=190,Y0=500,RY=r=>Y0+M*r,TOP=460;
const LED=[12,15,18,21,25],P0=.72,PS=.52,XL=722,XR=848;
const passOf=r=>r<12?0:r<15?1:r<18?2:r<21?3:4;
const eT=(r,c)=>{const p=passOf(r),x=X0+(c+.5)*M,d=p%2?x-XL:XR-x;return P0+p*PS-(p?.12:.05)+.36*clamp((d-20)/150)+hash(r*7+c)*.05};
// fn(r,c,dark) -> null | [scale,colour,dx,dy]
function code(x,y,m,fn,q=0){for(let r=0;r<N;r++)for(let c=0;c<N;c++){const d=QR[r][c]=='1',o=fn?fn(r,c,d):d?[1,BK]:null;if(!o||o[0]<=0)continue;const z=m*o[0]+(o[0]==1?.5:0);g.fillStyle=o[1];g.fillRect(x+c*m+(m-z)/2+(o[2]||0),y+r*m+(m-z)/2+(o[3]||0),z,z)}}
const eaten=(r,c,d)=>d&&!eat(r,c)?[1,BK]:null;
const base=()=>card(96,TOP,888,780,28,'#fff');
function bar(q,k,o={}){const f={idle:'#fff',ok:C.grnL,bad:C.redL,or:ORL}[k],c={idle:C.mut,ok:C.grn,bad:C.red,or:ORD}[k];card(96,358,o.W||690,84,24,f,.1);const x=k=='idle'||k=='or'?132:188;if(k=='ok')tick(152,402,46,C.grn,o.k??1);if(k=='bad')cross(152,400,48,C.red,o.k??1);txt(x,415,q,o.z||43,{w:k=='idle'?600:700,c,ls:-.8})}
const sweep=(t,a,b,c)=>{const u=seg(t,a,b);if(u<=0||u>=1)return;const y=lerp(TOP+16,TOP+764,u),q=g.createLinearGradient(0,y-150,0,y);q.addColorStop(0,c+'00');q.addColorStop(1,c+'55');g.fillStyle=q;g.fillRect(98,Math.max(TOP+2,y-150),884,y-Math.max(TOP+2,y-150));rr(98,y-4,884,8,4,c)};
// ---- 1: he eats it
function page(t,end){base();if(end)t=0;code(X0,Y0,M,(r,c,d)=>{if(!d)return null;if(!eat(r,c))return[1,BK];const u=seg(t,eT(r,c),eT(r,c)+.12);return[1-u,u>0?OR:BK]});
 // crumbs
 for(let i=0;i<46;i++){const a=P0+i*.054,u=(t-a)/.55;if(u>0&&u<1){const p=Math.min(4,Math.floor((a-P0+.12)/PS)),k=clamp((a-P0-p*PS)/.36),x=p%2?lerp(XL,XR,k):lerp(XR,XL,k),z=13*(1-u);g.fillStyle=i%3?BK:OR;g.fillRect(x+(hash(i)*2-1)*150*u,RY(LED[p])-60-130*u*hash(i+9)+190*u*u,z,z)}}
 sweep(t,tS,tOK+.05,C.grn);
 const n=Math.floor(32*seg(t,P0,P0+5*PS-.2));
 if(t<P0)bar('Scan me','idle');else if(t<tS)bar(`${n}% of the data eaten`,'or');else if(t<tOK)bar('Scanning...','idle');else if(t<tMs)bar('NICE TRY. STILL HERE','ok',{k:seg(t,tOK,tOK+.25)});else bar('Eaten: 14 of 16 message blocks','or',{W:790});
 if(t>tMs){const u=seg(t,tMs,tMs+.5);for(let r=9;r<N;r++)for(let c=15;c<N;c++)if(CW[r][c]>=0&&CW[r][c]<14&&(CW[r][c]+1)/14<=u*1.05){const cw=CW[r][c];rr(X0+c*M+2,RY(r)+2,M-4,M-4,6,cw%2?'#F9DDD1':'#F3C3AF')}}}
// ---- 2: message and backup
function inside(t){base();const z=seg(t,tAll,tBu);code(X0,Y0,M,(r,c,d)=>{const q=CW[r][c];if(t>tBit&&q>=0&&q<16){const u=back(seg(t,tBit+q*.018,tBit+q*.018+.16));return[q<14||align(r,c)?.86*u:u,q<14?(q%2?'#EDA88D':'#E8957A'):d?ORD:ORL]}if(q>=16&&z*30>q-16)return[1,d?GRD:GRL];if(eat(r,c)||!d)return null;return[1,t>tBit?'#B9BBC0':BK]});
 if(t<tLk)bar('How?','idle');else if(t<tBit)0;else if(t<tAll)bar('Message: 16 blocks','or');else bar(`Backup: ${Math.min(28,Math.floor(z*28.99))} blocks`,'ok');
 if(t>=tBit)pop(708,1018,back(seg(t,tBit+.15,tBit+.4)),()=>{rr(-124,-42,248,84,22,ORD);txt(0,18,'message',50,{w:700,al:'center',c:'#fff'})});
 pop(410,850,back(seg(t,tBu,tBu+.22)),()=>{rr(-190,-66,380,132,30,C.grn);txt(0,30,'BACKUP',86,{w:800,al:'center',c:'#fff',ls:-2})})}
// ---- 3: the idea of the maths
const bx=[76,326,576],BY=640;
function math(t){head('Math','the simple idea');card(96,470,888,790,28);const gone=t>tLo+.32&&t<tWas;['3','5','2'].forEach((q,i)=>{const x=bx[i]+44,k=i==1?(gone?0:t>=tWas?back(seg(t,tWas,tWas+.22)):1):1;if(i==1&&gone){g.save();g.setLineDash([16,12]);rr(x,BY,170,170,28,null,OR,6);g.restore();txt(x+85,BY+116,'?',92,{w:700,al:'center',c:OR})}pop(x+85,BY+85,k,()=>{rr(-85,-85,170,170,28,i==1&&t>tWas?GRL:C.blueL);txt(0,34,q,100,{w:750,al:'center',c:i==1&&t>tWas?C.grn:C.blue})});if(i<2)txt(x+210,BY+110,'+',70,{w:600,al:'center',c:C.mut})});
 txt(836,BY+110,'=',70,{w:600,al:'center',c:C.mut});rr(866,BY+20,84,130,22,C.grnL);txt(908,BY+108,'10',62,{w:750,al:'center',c:C.grn});txt(908,BY+192,'backup',27,{w:650,al:'center',c:C.grn});
 const q='10 - 3 - 2',m=Math.floor(q.length*seg(t,tOt,tWas-.25));if(m>0){const X=250;txt(X,1080,q.slice(0,m),104,{w:700,ls:-2});if(t>tWas-.2){const W=mw(q,104,{w:700,ls:-2});pop(X+W+150,1045,back(seg(t,tWas-.05,tWas+.18)),()=>txt(0,36,'= 5',104,{w:800,al:'center',c:C.grn,ls:-2}))}}else if(t>tLo+.3)txt(540,1070,'missing piece...',58,{w:600,al:'center',c:C.mut})}
// ---- the friend
function chat(t){head('Math','in real life');const b=(x,y,W,H,f,L,c,k,o={})=>{pop(x+(o.r?W:0),y+H,k,()=>{g.save();g.translate(o.r?-W:0,-H);card(0,0,W,H,36,f,.12);L.forEach((q,i)=>txt(38,68+i*62,q,46,{w:560,c}));g.restore()})};
 const del=t>B5+.5;b(del?380:294,590,del?604:690,del?110:112,del?'#ECEAE4':C.blue,[del?'You deleted this message':'I can eat an entire menu'],del?C.mut:'#fff',1,{r:1});
 g.beginPath();g.arc(146,846,46,0,TAU);g.fillStyle='#8B5CFF';g.fill();txt(146,862,'S',48,{w:750,c:'#fff',al:'center'});
 if(t<tRm){for(let i=0;i<3;i++){g.beginPath();g.arc(238+i*36,850-9*Math.max(0,Math.sin(t*9-i)),12,0,TAU);g.fillStyle='#B9BBC0';g.fill()}}
 b(212,790,772,174,'#fff',['"I can eat an entire menu."','You. Tuesday. 2:14 am.'],C.ink,back(seg(t,tRm,tRm+.22)));b(212,1010,560,112,'#fff',['I have screenshots.'],C.ink,back(seg(t,tEv,tEv+.22)))}
// ---- 4: the factory
const boxX=t=>lerp(1300,540,eo(seg(t,B6+.05,w('q6','made')+.15))),HX=290,HY=640,HM=20;
function factory(t){g.fillStyle='#E4EAEE';g.fillRect(WX,PY,WW,1300);for(let i=0;i<4;i++){rr(90+i*245,390,190,150,8,'#F7FAFB');rr(180+i*245,390,8,150,0,'#C9D3DA')}g.fillStyle='#C3CDD4';g.fillRect(WX,1262,WW,400);rr(WX-10,1190,WW+20,74,37,'#3A424B');for(let i=0;i<9;i++){const x=((i*125-(t<w('q6','made')+.15?boxX(t)*-1:540))%1125+1125)%1125+20;g.beginPath();g.arc(x,1227,24,0,TAU);g.fillStyle='#7B8793';g.fill();g.beginPath();g.arc(x,1227,8,0,TAU);g.fillStyle='#3A424B';g.fill()}
 const x=boxX(t)-540;g.save();g.translate(x,0);rr(210,580,660,612,10,'#CFA06A');rr(210,580,660,30,8,'#B98852');rr(270,618,540,540,10,'#fff');code(HX,HY-2,HM,(r,c,d)=>d?[1,BK]:null);
 const oil=eo(seg(t,tOil,tOil+.2));if(oil>0){g.save();g.translate(HX+HM*20.6,HY+HM*11.2);g.scale(oil,oil);g.fillStyle='#1D2026';for(const [x,y,r] of [[0,0,62],[-46,14,36],[44,-10,40],[22,40,34],[-20,-34,30],[84,30,12],[-88,-14,10],[66,-52,9]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(0,0,42,3.5,4.6);g.stroke();g.restore()}
 const di=seg(t,tDi,tDi+.3);if(di>0){g.save();g.beginPath();g.rect(270,618,540,540);g.clip();for(let i=0;i<90;i++)if(hash(i+4)<di){g.fillStyle=`rgba(150,104,58,${.25+.3*hash(i+2)})`;g.beginPath();g.arc(270+540*hash(i*1.7),618+540*hash(i*3.1+1),3+13*hash(i+.5)**3,0,TAU);g.fill()}g.restore()}
 const h=eo(seg(t,tHa,tHa+.12));if(h>0){g.save();g.translate(HX+HM*20.4,HY+HM*20.2);g.scale(1.25*h,1.25*h);g.rotate(.14);g.fillStyle='#5B4632';g.strokeStyle='#5B4632';g.lineCap='round';for(const [x0,y0,x1,y1,W] of [[-26,-6,-38,-50,17],[-8,-14,-11,-70,18],[11,-14,16,-68,18],[28,-6,41,-48,16],[26,26,60,0,18]]){g.lineWidth=W;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}g.beginPath();g.roundRect(-36,-20,72,68,28);g.fill();g.restore()}g.restore();
 if(t>tOil-.25&&t<tOil+.02){const u=seg(t,tOil-.25,tOil);g.fillStyle='#22252B';g.beginPath();g.ellipse(HX+HM*20.4,lerp(420,HY+HM*13,u*u),16,28,0,0,TAU);g.fill()}
 const y=back(seg(t,t94,t94+.25));pop(292,478,y,()=>{rr(-154,-68,308,136,28,'#1E2329');txt(0,38,'1994',108,{w:800,al:'center',c:C.yel,ls:-3})});
 const ok=e('q6')-.35;if(t>ok)pop(812,478,back(seg(t,ok,ok+.2)),()=>{rr(-176,-46,352,92,26,C.grnL);tick(-134,2,46,C.grn);txt(-98,17,'still scans',48,{w:700,c:C.grn})})}
// ---- 5: the weak spot
function squares(t){base();const off=t>=tJ;const F=[[0,0],[18,0],[0,18]];code(X0,Y0,M,(r,c,d)=>{if(!d||(off&&fTR(r,c)))return null;const i=F.findIndex(([a,b])=>c>=a&&c<a+7&&r>=b&&r<b+7);return[1,t>tSq&&i>=0?(t<tNo?ORD:BK):t>tSq&&t<B8?'#C4C6CB':BK]});
 if(t>tSq&&t<B8)F.forEach(([a,b],i)=>{const k=back(seg(t,tSq+.12+i*.22,tSq+.34+i*.22)),p=1+.02*Math.sin(t*9+i);if(k>0)pop(X0+(a+3.5)*M,Y0+(b+3.5)*M,k*p,()=>rr(-M*3.5-16,-M*3.5-16,M*7+32,M*7+32,26,null,OR,12))});
 if(off&&t<B9){g.save();g.setLineDash([16,12]);rr(X0+18*M,Y0,7*M,7*M,14,null,C.red,6);g.restore()}
 sweep(t,B8+.55,tNo+.25,C.red);if(t>tNo-.4&&t<tNo+.02)bar('Scanning...','idle');else if(t<tSq)bar('Weak spot','idle');else if(t<tNo)bar('3 corner squares','or');else bar('No code found','bad',{k:seg(t,tNo,tNo+.2)})}
const finder=(x,y,m,rot)=>{g.save();g.translate(x,y);g.rotate(rot);for(let r=0;r<7;r++)for(let c=0;c<7;c++){g.fillStyle=QR[r][c]=='1'?ORD:'#fff';g.fillRect((c-3.5)*m-.3,(r-7)*m-.3,m+.6,m+.6)}g.restore()};
// ---- 6: the restaurant
function menu(t){g.fillStyle='#F6E7D3';g.fillRect(WX,PY,WW,1300);for(let i=0;i<14;i++){g.fillStyle=i%2?'#F6E7D3':'#F2DEC5';g.fillRect(WX+i*70,PY,70,900)}g.fillStyle='#9C5B34';g.fillRect(WX,1240,WW,420);g.fillStyle='#B56E43';g.fillRect(WX,1240,WW,22);
 g.save();g.shadowColor='rgba(70,35,10,.35)';g.shadowBlur=40;g.shadowOffsetY=14;g.fillStyle='#FFFDF8';g.beginPath();g.moveTo(420,500);g.lineTo(940,500);for(const [x,y,r] of [[940,640,46],[940,720,42]])g.arc(x,y,r,-Math.PI/2,Math.PI/2,true);g.lineTo(940,1240);g.lineTo(420,1240);g.closePath();g.fill();g.restore();
 txt(660,592,'Menu',84,{w:750,al:'center',ls:-2});['Soup','Pasta','Dessert'].forEach((q,i)=>{txt(480,668+i*58,q,40,{w:550});g.fillStyle='#E3D9C8';g.fillRect(640,656+i*58,190,5)});code(505,860,14,eaten);
 for(let i=0;i<9;i++){g.fillStyle=i%3?BK:OR;const z=8+hash(i)*9;g.fillRect(800+hash(i+3)*170,1240-z,z,z)}
 bot(200,1240,{hero:'clap',p:11,free:1,eye:t>tWh?'wide':'right',arm:t>tWt&&t<tWh+.4?'up':'down',sq:.12*Math.max(0,Math.sin(t*5))});g.fillStyle='#17171C';g.beginPath();g.moveTo(200,1191);g.lineTo(172,1177);g.lineTo(172,1205);g.closePath();g.moveTo(200,1191);g.lineTo(228,1177);g.lineTo(228,1205);g.closePath();g.fill();
 pop(200,1060,back(seg(t,tWt,tWt+.22)),()=>{card(-126,-226,310,206,32,'#fff',.2);g.fillStyle='#fff';g.beginPath();g.moveTo(-24,-24);g.lineTo(28,-24);g.lineTo(0,14);g.fill();txt(-92,-148,'Sir?',56,{w:700});txt(-92,-72,'The code?',50,{w:650})});
 if(t>tWh+.3)pop(620,400,back(seg(t,tWh+.3,tWh+.52)),()=>{rr(-160,-42,320,84,26,OR);txt(0,16,'New code',46,{w:700,al:'center',c:'#fff'})})}
// ---- route
const TT=[0,B3,B4,B5,B6,B7,B9,tRe],at=[0,1,2,2,3,4,5,0],PN=[t=>page(t),inside,math,chat,factory,squares,menu,t=>page(t,1)],S0=[880,TOP];
const V=[[0,...S0,'cut'],[.2,...S0],[P0,XR,RY(12),'jump',90]];LED.forEach((r,p)=>{const a=p%2?XL:XR,b=p%2?XR:p==4?800:XL,t0=P0+p*PS;if(p)V.push([t0,a,RY(r),'fall']);V.push([t0+.38,b,RY(r),'run'])});
V.push([B3+.1,800,RY(25)],[B3+.13,...S0,'cut'],[tBu-.3,...S0],[tBu+.06,...S0,'jump',60],[B4+.1,...S0],[B4+.13,bx[1]+129,BY,'cut'],[tLo,bx[1]+129,BY],[tLo+.3,bx[1]+129,BY,'jump',70],[tLo+.5,bx[1]+129,BY+170,'fall'],[tWas-.03,bx[1]+129,BY+170],[tWas+.3,bx[1]+129,BY,'jump',90],[B5+.1,bx[1]+129,BY],
 [B5+.13,700,590,'cut'],[tRm+.05,700,590],[tRm+.45,600,790,'jump',60],[tEv+.75,600,790],[B6+.1,600,790],[B6+.13,1300,580,'cut'],[w('q6','made')+.15,540,580],[B7+.1,540,580],[B7+.13,...S0,'cut'],[tSq,...S0],[tSq+.36,...S0,'jump',50],[tJ,...S0],[tJ+.42,850,WY,'jump',120],[B9+.1,850,WY],[B9+.13,850,1240,'cut'],[tRe+.1,850,1240],[tRe+.13,...S0,'cut'],[99,...S0]);
const cc=[640,404];
const cur=[[0,cc],[.7,[1190,1150]],[tWh+.2,[1190,1100]],[tJu-.12,cc],[dur,cc]];
const cam=[[0,[540,850,1.08]],[.5,[545,850,1.1]],[P0+.2,[550,840,1.13]],[tS-.1,[556,860,1.15]],[tS+.25,[540,850,1.08]],[tOK,[540,840,1.09]],[tOK+.3,[540,800,1.12]],[B2,[540,800,1.13]],[tHe,[560,860,1.13]],[tHe+.4,[566,890,1.17]],[tMs,[566,890,1.18]],[tMs+.4,[540,850,1.1]],[B3,[540,850,1.1]],[B3+.4,[540,860,1.08]],[tLk,[540,860,1.1]],[tLk+.55,[640,980,1.3]],[tBit,[640,980,1.31]],[tBit+.4,[590,900,1.14]],[tAll,[590,890,1.14]],[tAll+.6,[540,850,1.08]],[tBu,[540,850,1.09]],[tBu+.2,[530,850,1.14]],[B4,[530,850,1.12]],[B4+.35,[540,850,1.08]],[tLo,[540,820,1.12]],[tLo+.5,[540,830,1.16]],[tOt+.2,[540,880,1.13]],[tWas+.3,[540,890,1.16]],[B5,[540,890,1.14]],[B5+.3,[540,840,1.1]],[tRm,[540,840,1.12]],[tRm+.4,[540,890,1.13]],[tEv+.3,[540,920,1.15]],[B6,[540,920,1.14]],[B6+.4,[540,860,1.06]],[t94,[540,850,1.08]],[t94+.4,[520,810,1.13]],[tOil-.1,[540,850,1.12]],[tOil+.3,[556,880,1.17]],[tHa,[558,890,1.18]],[tHa+.5,[556,880,1.17]],[B7,[540,870,1.12]],[B7+.4,[540,850,1.08]],[tSq+.8,[540,850,1.12]],[B8,[540,850,1.1]],[tJ,[560,840,1.08]],[tJ+.45,[550,665,.93]],[tNo,[550,665,.93]],[tNo+.3,[550,668,.94]],[B9-.02,[550,668,.945]],[B9+.05,[540,850,1.12]],[B9+.4,[540,860,1.08]],[tWt,[540,860,1.09]],[tWt+.4,[530,880,1.13]],[tRe-.15,[540,850,1.1]],[tRe+.35,[540,850,1.08]],[dur,[540,850,1.08]]];
const helmet=(x,y)=>{g.save();g.fillStyle='#F2B61F';g.beginPath();g.arc(x,y,46,Math.PI,0);g.fill();rr(x-66,y-6,132,15,7,'#D99A0C');rr(x-9,y-52,18,44,7,'#FBD15A');g.restore()};
const drawF=desk({name:'Video desk',tabs:['Code','Inside','Math','Origin','Corners','Menu'],TT,at,V,cam,cur,ev,speck:OR,wall:['#234B4A'],clicks:[tJu],nocap:t=>t>dur-.11,pane:(k,t,m)=>PN[k](t,m),
 hide:t=>t>.65&&t<tWh+.3,spot:()=>null,
 out:(t,m)=>{if(t>=tJ&&t<B9+.1){const u=eo(seg(t,tJ,tJ+.2)),k=lerp(1,.86,u);finder(lerp(X0+21.5*M,m.x,u),lerp(RY(7),m.y-94,u),M*k,.07*Math.sin(t*5)*u)}},
 act:(t,m,o)=>{const nr=(a,b)=>t>=a&&t<b,mun=()=>o.sq=.9*Math.max(0,Math.sin(t*34));
  if(nr(0,P0)){o.eye=t<.2?'happy':'down';if(t<.5){o.arm='wave';o.wv=Math.floor((t+70)*7)%2*2}}
  if(nr(P0,tS-.1)){o.eye='happy';mun()}if(nr(tS,tOK))o.eye='up';if(nr(tOK,B2)){o.eye='wide';o.bang=1}
  if(nr(tHe,tMs)){o.eye='shut';mun()}if(nr(tMs,B3+.1)){o.eye='happy';o.arm='up'}
  if(nr(B3+.1,tAll))o.eye=t<tLk?'mid':'down';if(nr(tBu,B4+.1)){o.eye='wide';o.arm='up'}
  if(nr(B4+.1,tLo))o.eye='down';if(nr(tLo+.5,tOt)){o.eye='happy';mun()}if(nr(tOt,tWas))o.eye='down';if(nr(tWas,B5+.1)){o.eye='wide';o.arm='up'}
  if(nr(B5+.1,B5+.5))o.eye='shut';if(nr(B5+.5,tRm))o.eye='happy';if(nr(tRm+.45,B6+.1)){o.eye=t>tEv?'x':'wide';if(t>tEv)o.arm='up'}
  if(nr(B6+.13,w('q6','made')+.15)){o.x=boxX(t);o.y=580;o.free=1;o.eye='left'}if(nr(w('q6','made')+.15,B7+.1)){o.eye=t>tOil-.3&&t<tHa+.5?'down':'happy';if(t>e('q6')-.35)o.arm='up'}
  if(nr(tSq+.36,tJ))o.eye='down';if(nr(tJ,B9+.1)){o.arm='up';o.eye=t<tNo?'happy':t<tNo+.6?'wide':Math.floor(t*4)%2?'left':'right'}
  if(nr(B9+.1,tRe+.1)){o.eye=t<tWt?'shut':t<tWh+.3?'left':'happy';if(t<tWt)mun();if(t>tJu-.15){o.arm='wave';o.wv=Math.floor(t*7)%2*2}}
  if(t>tRe+.1){o.eye='happy';o.arm='wave';o.wv=Math.floor((t-dur+70)*7)%2*2}
  if(nr(B6+.13,B7+.1))o.hat=1},
 top:(t,m)=>{if(t>=B6+.13&&t<B7+.1)helmet(t<w('q6','made')+.15?boxX(t):m.x,580-92)}});
// ---- sounds
for(let i=0;i<14;i++)E(P0+i*.185,'button',{g:.7});E(tS,'depth',{d:tOK-tS});E(tOK,'match');E(tMs,'counter',{d:.45});E(tLk,'whoosh');for(let i=0;i<6;i++)E(tBit+i*.05,'pop',{n:i});E(tAll,'rise',{d:tBu-tAll});E(tBu,'hit');E(tBu+.02,'good');E(tLo+.3,'button');E(tLo+.32,'unpop');for(let q=tOt;q<tWas-.25;q+=.09)E(q,'key');E(tWas,'good');E(B5+.5,'unpop');E(tRm,'notify');E(tEv,'notify');E(B6+.1,'belt',{d:1.4});E(t94,'hit',{g:.5});E(tOil,'plop');E(tDi,'plop');E(tHa,'stomp');E(e('q6')-.35,'match');[0,1,2].forEach(i=>E(tSq+.12+i*.22,'pop',{n:2+i*2}));E(tJ,'lift');E(tNo,'stop');E(tWt,'pop',{n:4});E(tWh+.3,'pop',{n:7});E(tRe+.2,'shimmer');
return{draw:drawF,ev}}
