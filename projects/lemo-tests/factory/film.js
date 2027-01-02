import * as L from './lib.js';
const {C,R,E,PL,shape,fillOnly,line,gline,shadow,tw,txt,FONT,pipe,rpoly,flange,chev,num,worker,gear,gauge,lamp,slab,room,belt,trestle,out,f1,setKS,take,clamp,lerp,seg,ss,eio,eo,ei,backE,spring,hash,pulse,steps}=L;
export default ({g,a,w,s,e,dur,sub})=>{
const ev=[],RX=i=>100+i*860,CX=i=>510+i*860,TB=640,BB=1500,BOT=960;
const tR=w('a2','research'),tV=w('a2','speaks'),tD=w('a2','draws'),tIdea=s('a2')+.55,tDrop=tD+.75,tIns=s('a3')+.75,tCop=w('a3','hundred'),tRej=w('a3','rejected')-.05,t4=s('a4'),t5=s('a5'),tAng=w('a5','angle'),tFac=w('a5','facts')-.1,tSto=w('a5','story'),tPass=t5+5.35,t6=s('a6'),tGate=t6+.75,tSub=w('a6','thousand')-.2,tHr=w('a6','eight')-.1,tNew=w('a6','new')-.2,tOpen=e('a6')-.1,t7=s('a7'),tPay=w('a7','paying'),t55=w('a7','fiftyfive')-.1,t8=s('a8'),tPorta=w('a1','theres')-.2,tPortb=e('a1')+.05;
// hero cargo: [t,x]; vertical drop at x=3420
const hx=t=>t<tDrop+1.0?steps([[0,-1150],[2.6,-560],[tIdea-1.1,-560],[tIdea,CX(0)],[tIdea+.55,CX(0)],[tR,CX(1)],[tR+.35,CX(1)],[tV,CX(2)],[tV+.25,CX(2)],[tD,CX(3)-120],[tD+.2,CX(3)-120],[tDrop,3400]],t):steps([[tDrop+.45,3400],[tIns,CX(2)+60],[t5-.3,CX(2)+60],[t5+.6,CX(3)],[tPass-.9,CX(3)],[tPass,CX(2)+60],[tPass+.35,CX(2)+60],[tGate,CX(1)+130],[tOpen,CX(1)+130],[t7+.6,CX(0)+90],[tPay+.1,CX(0)+90]],t);
const hy=t=>{const q=seg(t,tDrop,tDrop+.45);return lerp(TB,BB,q*q)};
const stage=t=>[tIdea+.15,tR+.1,tV+.05,tD+.05,tAng,tFac,tSto].map(q=>t<=q?0:backE(seg(t,q,q+.3)));
[tIdea,tR,tV,tD].forEach((q,i)=>ev.push({t:q,type:'station',n:i}));ev.push({t:tDrop,type:'chute'},{t:tDrop+.45,type:'thud'},{t:tCop,type:'belt',d:1.1},{t:tRej,type:'reject'},{t:tRej+.35,type:'thud'},{t:t5+.05,type:'switch'},{t:tAng,type:'station',n:4},{t:tFac,type:'station',n:5},{t:tSto,type:'station',n:6},{t:tPass,type:'ok'},{t:tSub,type:'counter',d:.7},{t:tHr,type:'counter',d:1},{t:tNew,type:'sign'},{t:tOpen,type:'gate'},{t:tPay,type:'coins',d:1.6},{t:t55,type:'ok'},{t:.5,type:'sign'},{t:tPorta,type:'whoosh'},{t:t8,type:'whoosh'});
for(let i=0;i<8;i++)ev.push({t:t8+1.1+i*.17,type:'station',n:i});
const T=(x,y,str,z,o={})=>txt(x,y,str,z,{w:800,ls:1.2,...o});
function sign(x,y,str,o={}){const z=o.z||44,wd=tw(str,z,800,FONT.en)+str.length*1.2+z,h=z*1.5,n=o.n,x0=x+(n?h+10:0);if(n)numb(x+h/2,y+h/2,n,h/2,o.on??1);shadow(R(x0,y,wd,h,3),6,5,o.sh||C.shade);shape(R(x0,y,wd,h,3),o.bg||C.cream,2.6);T(x0+z/2,y+h/2+z*.36,str,z,{fill:o.fc||C.ink});return x0-x+wd}
function numb(x,y,n,r,on){const k=on>0?backE(on,2.5):1;out(`<g transform="translate(${x} ${y}) scale(${lerp(.9,1,k)})">`);shape(E(0,0,r),on>0?C.sun:C.wallD,2.8);T(0,r*.42,n+'',r*1.25,{w:900,anchor:'middle',ls:0});out('</g>')}
// video tile
function tile(x,y,k,st,o={}){out(`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${o.rot||0}) scale(${k})">`);
 if(st&&st[3]<=0){ // still an idea: bulb, then sheet
  const b=1-seg(st[0],0,.01)*0;if(st[0]<=0||1){const up=st[1]>0?-0:0;shape(R(-78,-14,156,14,3),C.wallD,2.6);
   if(st[1]>0){out(`<g transform="translate(-34 -14) scale(${clamp(st[1],0,1.2)})">`);shape(R(-34,-92,68,92,3),C.cream,2.6);for(let i=0;i<5;i++)line([[-22,-76+i*16],[22-(i%2)*12,-76+i*16]],3);out('</g>')}
   if(st[2]>0){out(`<g transform="translate(42 -58) scale(${clamp(st[2],0,1.2)})">`);[14,34,54,30,44,18].forEach((h,i)=>gline([[-30+i*12,-h/2],[-30+i*12,h/2]],6,C.teal));out('</g>')}
   if(st[1]<=0){out(`<g transform="translate(0 -14) scale(${.9+.15*clamp(st[0],0,1.2)})">`);shape(R(-15,-34,30,34,4),C.wallD,2.6);line([[-15,-22],[15,-22]],2.4);line([[-15,-11],[15,-11]],2.4);shape(E(0,-72,42),st[0]>0?C.sun:C.cream,3);line([[-14,-62],[-6,-78],[0,-66],[6,-78],[14,-62]],3);if(st[0]>0)for(let i=0;i<7;i++){const q=(-200+i*36.6)*Math.PI/180;line([[Math.cos(q)*56,-72+Math.sin(q)*56],[Math.cos(q)*(66+st[0]*8),-72+Math.sin(q)*(66+st[0]*8)]],4)}out('</g>')}}}
 else{const gray=o.gray;shadow(R(-88,-110,176,110,10),10,8,o.sh||C.shade);shape(R(-88,-110,176,110,10),gray?C.wallS:C.cream,3);shape(R(-78,-100,156,76,5),gray?'#C9C3B5':C.tealL,2.4);if(!gray){fillOnly('M-76 -26L-40 -70L-14 -40L16 -78L76 -26Z',C.teal);fillOnly(E(48,-82,10),C.sun)}
  shape('M-16 -84L22 -62L-16 -40Z',gray?C.cream:C.red,2.6);gline([[-74,-12],[74,-12]],6,gray?'#B5AFA2':C.wallS);gline([[-74,-12],[-10,-12]],6,gray?'#8F8A80':C.red);
  if(st){[[C.sun,'ANGLE'],[C.teal,'FACTS'],[C.red,'STORY']].forEach(([c,n],i)=>{const q=st[4+i];if(q>0){out(`<g transform="translate(${-58+i*58} -110) scale(${clamp(q,0,1.2)})">`);line([[0,0],[0,-34]],4);shape(E(0,-46,20),c,2.8);if(i==0){line([[-8,-38],[8,-54]],4,C.ink);line([[-8,-38],[8,-38]],4,C.ink)}if(i==1)line([[-9,-46],[-2,-38],[10,-54]],4.5,C.cream);if(i==2)fillOnly('M0 -36C-16 -46 -10 -58 0 -51C10 -58 16 -46 0 -36Z',C.cream);out('</g>')}})}}
 out('</g>')}
function arm(x,y,tx,ty,col,o={}){const l1=o.l1||190,l2=o.l2||170,d=Math.min(Math.hypot(tx-x,ty-y),l1+l2-2),b=Math.atan2(ty-y,tx-x),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),q=b+(o.flip?c:-c),ex=x+Math.cos(q)*l1,ey=y+Math.sin(q)*l1;
 for(const [k,c2] of [[34,C.ink],[27,col]]){gline([[x,y],[ex,ey],[tx,ty]],k,c2)}shape(E(x,y,24),C.wallD,3);shape(E(ex,ey,18),C.wallD,3);shape(E(tx,ty,15),C.cream,3)}
const bot=(x,y,col,t,o={})=>{ // simple robot body with a screen, no face
 shape(R(x-46,y-24,92,24,5),C.wallD,3);line([[x,y-24],[x,y-60]],10);shape(R(x-62,y-170,124,112,12),col,3);shape(R(x-46,y-154,92,62,6),C.groundD,2.6);line([[x,y-170],[x,y-196]],4);shape(E(x,y-204,9),Math.sin(t*7)>0?C.red:C.redL,2.4);if(o.scr)o.scr(x,y-123)};
const dark=(x,y,wd,h,a)=>a>0&&out(`<path d="${R(x,y,wd,h)}" fill="${C.groundD}" opacity="${f1(a*10)/10}"/>`);
function world(t,o={}){const st=stage(t),spinT=t*60;
 // ground, stand, monitor
 fillOnly(R(-4000,2120,12000,1600),C.paperD);line([[-4000,2120],[8000,2120]],5);
 shadow('M1500 1800L1430 2060H2170L2100 1800Z',26,20);shape('M1500 1800L1430 2060H2170L2100 1800Z',C.blushD,4);shape(R(1150,2056,1300,64,18),C.blush,4);
 const mon=R(-26,-26,3652,1832,110);shadow(mon,34,28);shape(mon,C.blush,5);shape(R(30,30,3540,1720,64),C.ground,4);
 // wall breaks: intake top-left, output bottom-left
 for(const y of [TB-190,BB-190]){fillOnly(R(-40,y,84,230),y<900?C.ground:C.ground);line([[-26,y],[30,y]],5);line([[-26,y+230],[30,y+230]],5)}
 slab(40,860,3340,62);
 // infeed + gantry sign
 belt([-1500,TB],[3340,TB]);for(let x=-1400;x<-60;x+=260)trestle(x,TB+14,2110,40);
 const dy=(1-spring(t-.5,8,.4))*-300;line([[-1060,-10+dy],[-1060,170+dy]],5);line([[-300,-10+dy],[-300,170+dy]],5);shape(R(-1180,-40,1010,30,4),C.blushD,4);trestle(-1150,-12,2110,30);
 shadow(R(-1130,170+dy,900,190,6),14,11);shape(R(-1130,170+dy,900,190,6),C.sun,4);T(-680,302+dy,'AI VIDEO FACTORY',112,{anchor:'middle',w:900,ls:3});
 // --- top rooms
 const fr=[C.sun,C.teal,C.red,C.sun];for(let i=0;i<4;i++){room(RX(i),100,820,720,fr[i]);lamp(RX(i)+410,114,190,t>[tIdea,tR,tV,tD][i]-.4)}
 belt([-1500,TB],[3340,TB]);for(let i=0;i<4;i++)for(let x=RX(i)+110;x<RX(i)+800;x+=300)trestle(x,TB+14,784,24);
 fillOnly(R(3330,620,150,340),C.ground);line([[3330,660],[3330,960]],4);line([[3480,620],[3480,960]],4);
 const on=q=>seg(t,q,q+.35);
 sign(RX(0)+40,128,'IDEA',{n:1,on:on(tIdea),z:52});sign(RX(1)+40,128,'RESEARCH',{n:2,on:on(tR),z:52});sign(RX(2)+40,128,'VOICE',{n:3,on:on(tV),z:52});sign(RX(3)+40,128,'PICTURES',{n:4,on:on(tD),z:52});
 // 1 idea: worker who starts it
 worker(RX(0)+170,784,{s:3.4,coat:C.red,front:[t>tIdea-.2?120+20*Math.sin(t*6):60,-20],back:[-30],cap:C.sun});
 for(let i=0;i<3;i++){const b=.5+.5*Math.sin(t*2+i*2);shape(E(RX(0)+600+i*70,330+i%2*50,26),C.sunL,2.6);line([[RX(0)+600+i*70,356+i%2*50],[RX(0)+600+i*70,374+i%2*50]],8)}
 // 2 research
 const sh=[0,1,2];for(const r of sh){line([[RX(1)+470,330+r*92],[RX(1)+780,330+r*92]],6);for(let k=0;k<9;k++){const h=50+hash(r*9+k)*24;shape(R(RX(1)+480+k*33,330+r*92-h,28,h,2),[C.red,C.sun,C.teal,C.blush,C.wallS][Math.floor(hash(k*3+r)*5)],2.4)}}
 bot(RX(1)+130,784,C.teal,t,{scr:(x,y)=>{shape(E(x-6,y-4,14),C.cream,4);line([[x+5,y+7],[x+18,y+20]],6,C.cream)}});{const q=pulse(t,tR-.25,.8);arm(RX(1)+190,470,lerp(RX(1)+500,RX(1)+430,q),lerp(330,520,q),C.teal,{flip:1})}
 // 3 voice
 bot(RX(2)+130,784,C.red,t,{scr:(x,y)=>{for(let i=0;i<6;i++){const h=8+20*Math.abs(Math.sin(t*9+i*1.4))*(t>tV-.3?1:.2);gline([[x-32+i*13,y-h],[x-32+i*13,y+h]],6,C.sun)}}});
 line([[CX(2),200],[CX(2),380]],6);shape(R(CX(2)-34,370,68,116,34),C.wallD,3);for(let i=0;i<4;i++)line([[CX(2)-26,396+i*18],[CX(2)+26,396+i*18]],2.6);
 if(t>tV-.2&&t<tV+1.2)for(let i=0;i<3;i++){const r=60+((t*2+i/3)%1)*150;for(const k of [-1,1])out(`<path d="M${CX(2)+k*r*.8} ${428-r*.6}Q${CX(2)+k*r*1.15} 428 ${CX(2)+k*r*.8} ${428+r*.6}" fill="none" stroke="${C.teal}" stroke-width="8" stroke-linecap="round" opacity="${f1(1-(r-60)/150)}"/>`)}
 // 4 pictures: press
 {const q=pulse(t,tD-.25,.5),x=CX(3)-120,py=lerp(330,520,q);line([[x-150,200],[x-150,626]],12);line([[x+150,200],[x+150,626]],12);gline([[x,210],[x,py]],34,C.ink);gline([[x,210],[x,py]],27,C.wallD);shape(R(x-140,py-50,280,60,6),C.red,3);shape(R(x-170,196,340,40,5),C.blush,3);gear(x+260,300,58,12,spinT,C.sun);gear(x+330,372,40,9,-spinT*1.45,C.teal)}
 // --- bottom rooms (right to left)
 const lit=ss(seg(t,t5,t5+.35)),fb=[C.sun,C.red,C.teal,C.sun];for(let i=0;i<4;i++){room(RX(i),BOT,820,720,fb[i])}
 belt([3480,BB],[-1300,BB]);for(let i=0;i<4;i++)for(let x=RX(i)+110;x<RX(i)+800;x+=300)trestle(x,BB+14,1644,24);for(let x=-1200;x<-60;x+=260)trestle(x,BB+14,2110,30);
 // 5 YOU
 const Y=RX(3);lamp(Y+410,BOT+14,BOT+90,lit>.5);sign(Y+40,BOT+28,'YOU',{n:5,on:on(t5+.05),z:64});
 {const q=[tAng,tFac,tSto].reduce((m,x)=>Math.max(m,pulse(t,x-.25,.5)),0);worker(Y+200,1644,{s:4.6,coat:C.cream,cap:C.red,front:[lerp(70,100,q)+(t>t8?60+14*Math.sin(t*8):0),lerp(-30,-10,q)],back:[-28]});
  [['ANGLE',C.sun,tAng],['FACTS',C.teal,tFac],['STORY',C.red,tSto]].forEach(([n,c,tt],i)=>{const y=BOT+190+i*84,k=t>tt?1:0;shape(R(Y+500,y,270,66,4),C.cream,3);shape(R(Y+500,y,50,66,4),k?c:C.wallS,3);T(Y+572,y+49,n,46);})}
 dark(Y+14,BOT+14,792,692,(1-lit)*.62);
 // 6 inspector
 const I=RX(2);lamp(I+410,BOT+14,BOT+90,true);sign(I+40,BOT+28,'INSPECTOR',{n:6,on:on(tIns),z:52});
 const bad=t>tRej&&t<t5+1,ok=t>tPass;worker(I+190,1644,{s:4.2,coat:C.groundL,cap:C.groundD,front:[ok?60:t>tCop-.2?lerp(60,140,eo(seg(t,tCop-.2,tCop))):50,-10],back:[-25],prop:h=>{const c=ok?C.teal:C.red;out(`<g transform="translate(${h[0]} ${h[1]})">`);line([[0,6],[0,-20]],3);shape(E(0,-32,15),c,2);T(0,-27,ok?'OK':'STOP',ok?15:11,{anchor:'middle',fill:C.cream,ls:0,w:900});out('</g>')}});
 {const x=I+470,y=BOT+180;shape(R(x,y,310,190,5),C.cream,3);const q1=seg(t,w('a4','ban')-.2,w('a4','ban')+.1),q2=seg(t,w('a4','massproduced')-.1,w('a4','massproduced')+.2);T(x+24,y+76,'AI TOOLS',50);T(x+24,y+156,'COPIES',50);if(q1>0)line([[x+238,y+58],[x+254,y+76],[x+286,y+36]],11,C.teal);if(q2>0){line([[x+240,y+120],[x+282,y+160]],11,C.red);line([[x+282,y+120],[x+240,y+160]],11,C.red)}}
 // copies
 const fall=seg(t,tRej,tRej+.55);if(t>tCop-.3&&fall<1)for(let i=0;i<6;i++){const x=lerp(3560,I+470+i*200+60-60,eio(seg(t,tCop-.5+i*.02,tCop+.75)));if(i==0)continue;const f=ei(seg(t,tRej+i*.03,tRej+.45+i*.03));if(f<1)tile(x,BB-10+f*300,1.0,null,{gray:1,rot:f*(i%2?40:-50)})}
 const stamp=()=>{if(bad&&t<tRej+1.3){const q=backE(seg(t,tRej,tRej+.15)),x=I+520,y=BOT+470;out(`<g transform="translate(${x} ${y}) rotate(-8) scale(${lerp(1.7,1,q)})" opacity="${1-seg(t,tRej+1.0,tRej+1.3)}">`);shape(R(-250,-62,500,124,8),C.red,5);T(0,36,'REJECTED',104,{anchor:'middle',fill:C.cream,w:900,ls:4});out('</g>')}};
 // 7 toll gate
 const G=RX(1);lamp(G+410,BOT+14,BOT+90,t>tGate-.6);sign(G+40,BOT+28,'TOLL GATE',{n:7,on:on(tGate),z:52});
 {const bx=(y,lab,v,q,sub2)=>{shape(R(G+50,y,360,150,5),C.groundD,3.4);T(G+70,y+82,v,84,{fill:q>0?C.sun:C.groundL,w:900,ls:2});T(G+70,y+130,lab,36,{fill:C.cream})};
  bx(BOT+130,'SUBSCRIBERS',Math.round(1000*eo(seg(t,tSub,tSub+.7))).toLocaleString('en'),1);bx(BOT+296,'WATCH HOURS / YEAR',Math.round(8000*eo(seg(t,tHr,tHr+1))).toLocaleString('en'),1);
  const q=spring(t-tNew,8,.4);if(t>tNew){const yy=lerp(BOT-120,BOT+130,q);line([[G+500,BOT+14],[G+500,yy]],4);line([[G+740,BOT+14],[G+740,yy]],4);shape(R(G+440,yy,350,200,5),C.red,3.4);T(G+615,yy+62,'NEW RULE FROM',40,{anchor:'middle',fill:C.cream});T(G+615,yy+124,'FEB 1, 2027',62,{anchor:'middle',fill:C.cream,w:900});T(G+615,yy+176,'OR 20M SHORTS VIEWS IN 90 DAYS',24,{anchor:'middle',fill:C.cream})}
  const ga=eio(seg(t,tOpen,tOpen+.4))*82;out(`<g transform="translate(${G+330} ${BB-40}) rotate(${ga})">`);for(let i=0;i<5;i++)shape(R(-250+i*50,-11,50,22),i%2?C.cream:C.red,2.6);out('</g>');shape(R(G+312,BB-80,46,220,5),C.sun,3)}
 // 8 ad money
 const M=RX(0);lamp(M+410,BOT+14,BOT+90,t>t7-.2);sign(M+40,BOT+28,'AD MONEY',{n:8,on:on(t7+.5),z:52});
 {const run=seg(t,tPay,tPay+1.6),mx=M+560;shape(R(mx-150,BOT+130,330,170,10),C.teal,3.4);shape(R(mx-120,BOT+156,150,110,6),C.groundD,3);T(mx-45,BOT+230,'ADS',64,{anchor:'middle',fill:C.sun,w:900});gear(mx+110,BOT+212,46,10,t>tPay?spinT*2:0,C.sun);
  [[M+130,.55,C.sun,'YOU','55%'],[M+440,.45,C.wallS,'YOUTUBE','45%']].forEach(([x,p,c,n,pc],k)=>{const N=Math.round(p*20),m=Math.floor(N*run+.001);pipe([[mx-140+k*40,BOT+300],[mx-140+k*40,BOT+330+k*0],[x,BOT+330],[x,BOT+350]].slice(0,4),16,c,C.cream);for(let i=0;i<m;i++)shape(E(x,1430-i*11,50,11),c,2.4);T(x,1484,n,36,{anchor:'middle'});if(t>t55-.1+k*.25)T(x+62,1428,pc,k?54:92,{w:900,fill:k?C.ink:C.redD})})}
 // hero
 if(t<tPay+.1&&!(t<0))tile(hx(t),hy(t)-10,1.15,st,{rot:t>tDrop&&t<tDrop+.45?Math.sin(seg(t,tDrop,tDrop+.45)*3)*14:0});
 stamp();
}
// camera [t,[cx,cy,z]]
const cam=[[0,[-690,430,1.06]],[tIdea-1.3,[-600,440,1.1]],[tIdea-.1,[CX(0)+40,500,1.14]],[tIdea+.6,[CX(0)+60,500,1.16]],[tR,[CX(1),500,1.16]],[tR+.35,[CX(1)+20,500,1.16]],[tV,[CX(2),500,1.16]],[tV+.25,[CX(2)+20,500,1.16]],[tD+.1,[CX(3)-20,500,1.16]],[tDrop,[CX(3)-10,560,1.14]],[tDrop+.5,[CX(3)-40,1310,1.12]],[tIns+.1,[CX(2)+60,1350,1.14]],[tRej,[CX(2)+50,1350,1.2]],[t5-.25,[CX(2)+40,1350,1.24]],[t5+.6,[CX(3),1350,1.16]],[tPass-.95,[CX(3)-20,1350,1.22]],[tPass,[CX(2)+30,1350,1.16]],[tPass+.3,[CX(2)+10,1350,1.16]],[tGate,[CX(1)+10,1350,1.14]],[tOpen,[CX(1),1350,1.24]],[t7+.6,[CX(0)+10,1350,1.14]],[t8-.15,[CX(0),1350,1.2]],[t8+1.9,[1800,1010,.46]],[w('a8','interesting')-.6,[1800,1010,.46]],[dur-.6,[CX(3)-60,1340,1.02]]];
const camAt=(t,k)=>steps(cam.map(q=>[q[0],q[1][k]]),t);
const grp=(t,cx,cy,z)=>{setKS(Math.pow(z,-.6),1);out(`<g transform="translate(960 520) scale(${z}) translate(${-cx} ${-cy})">`);world(t);out('</g>')};
const stn=t=>t<tIdea-.4?'':t<tR-.4?1:t<tV-.4?2:t<tD-.4?3:t<tDrop+.5?4:t<t5-.1?6:t<tPass-.5?5:t<tGate-.4?6:t<t7+.2?7:t<t8?8:t>dur-2.6?5:'';
function draw(t){const cx=camAt(t,0),cy=camAt(t,1),z=camAt(t,2);grp(t,cx,cy,z);
 const pq=eio(seg(t,tPorta,tPorta+.35))*(1-eio(seg(t,tPortb,tPortb+.3)));if(pq>0){setKS(1,1);out(`<clipPath id="po"><circle cx="1430" cy="440" r="${330*pq}"/></clipPath><circle cx="1444" cy="452" r="${338*pq}" fill="${C.shade}"/><g clip-path="url(#po)"><rect width="1920" height="1080" fill="${C.ground}"/>`);grpIn(t);out(`</g><circle cx="1430" cy="440" r="${330*pq}" fill="none" stroke="${C.ink}" stroke-width="12"/><circle cx="1430" cy="440" r="${330*pq}" fill="none" stroke="${C.red}" stroke-width="6"/>`)}
 const c=sub(t);if(c){setKS(1,1);const wd=tw(c.s,36,600,'ARC')+120;shadow(R(60,968,wd,68,4),6,5);shape(R(60,968,wd,68,4),C.cream,2.6);shape(R(60,968,74,68,4),C.sun,2.6);const n=stn(t);if(n)T(97,1018,n+'',44,{anchor:'middle',w:900,ls:0});else{shape(E(97,1002,18),C.cream,2.6);line([[97,1002],[97,990]],3);line([[97,1002],[106,1006]],3)}txt(154,1015,c.s,36,{fam:'ARC',w:600})}
 a.innerHTML=`<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="background:${C.paper}">${take()}</svg>`}
const grpIn=t=>{out(`<g transform="translate(1430 440) scale(1.0) translate(${-(CX(2)-60)} ${-1390})">`);world(t);out('</g>')};
return{draw,ev}}
