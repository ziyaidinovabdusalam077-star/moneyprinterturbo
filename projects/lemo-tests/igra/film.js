// «Я не написал ни одной строчки кода. А игра работает!»: the New Year room (money/room.js), the hero and Clawd talk, the camera flies into the laptop,
// four steps to a real small game (game.js, the same code as the playable file), then back to the room. Loops: the last pose of the room is frame 0.
import * as THREE from 'three';
import {clamp,lerp,seg,ss,eio,eo,back,track,TAU} from '/core/lib.js';
import {kit,C,PY} from '../desk/desk.js';
import {makeRoom} from '../money/room.js';
import {actor,talkOf,H0,C0} from '../money/actor.js';
import * as G from './game.js';
export default async ({g,a,T,w,s,e,dur,sub})=>{
const ev=[],E=(t,type,o={})=>ev.push({t,type,...o}),OX=996,OR='#D97757',ORD='#A8431F',ORL='#F9DDD1',W=(i,x,n=0)=>w(i,x,n)-.05,ON=(t,q,d=.24)=>back(seg(t,q,q+d));
const code=(await (await fetch('igra/game.js')).text()).split('\n').slice(0,70);
// ---- times
const tGame=W('i1','игра'),tCr=W('i2','вот'),tName=W('i2','его'),tWr=W('i2','пишет'),tLook=W('i3','тогда');
const B4=s('i4')-.14,tIn=B4-.06,tFo=W('i4','папку'),tOp=W('i4','открой'),tPay=W('i4','программа'),B5=s('i5')-.14,tL=[B5+.5,W('i5','кто'),W('i5','что'),W('i5','как')],B6=s('i6')-.14,tEn=W('i6','энтер'),tAl=W('i6','разреши'),tCo=W('i6','код')-.1;
const B7=s('i7')-.14,tBr=W('i7','браузере'),tGo=W('i7','вот'),B8=s('i8'),tAi=W('i8','ай'),tDig=W('i8','лезть'),tNo=W('i8','нет'),B9=s('i9')-.14,tTy=W('i9','просто'),tSend=W('i9','и'),tFix=W('i9','исправит')+.1,B10=s('i10')-.14,tRe=W('i10','страницу'),tPl=W('i10','вот'),B11=s('i11')-.14,tM=['открытку','сайт','калькулятор'].map(q=>W('i11',q)),tOut=W('i11','только')-.1,tErr=W('i11','краб'),tFr=W('i12','друзья'),tHome=tOut+1.1;
// ---- the two games are really played here, 120 steps a second: what falls and when is set, the crab runs by itself
function play(rules,t0,len,drops){const st=G.newGame(rules),S=[],q=drops.slice().sort((x,y)=>x[0]-y[0]);let k=0;for(let i=0;i<len*120;i++){const t=i/120;while(k<q.length&&t>=q[k][0]){G.drop(st,q[k][1],q[k][2]);k++}
 const gi=st.items.filter(o=>o.type=='gift').sort((x,y)=>y.y-x.y)[0];G.step(st,1/120,gi?gi.x:st.x,null);if(i%2==0)S.push(structuredClone(st))}
 return{at:t=>S[clamp(Math.round((t-t0)*60),0,S.length-1)|0],S,t0}}
const g1=.0+tGo-.9,hit=(y,v)=>(y+60)/v,vI=G.RULES.icicleSpeed,tb=tAi-g1; // the icicle lands exactly on the word «Ай»
const one=play({},g1,B9-g1+1,[[0,'gift',300],[.8,'gift',590],[1.6,'gift',250],[2.0,'icicle',760],[2.5,'gift',520],[2.9,'icicle',130],[3.4,'gift',330],[4.1,'gift',640],[tb-3.3,'gift',450],[tb-2.6,'icicle',770],[tb-2.25,'icicle',130],[tb-1.85,'icicle',800],[tb-1.45,'icicle',110],[tb-1.1,'icicle',760],[tb-.9,'icicle',170],[tb-hit(G.FLOOR-130,vI),'icicle',450]].filter(q=>q[0]>=0&&(q[2]==450||q[0]<tb-3.5||q[1]=='icicle')));
const g2=tRe+.3,two=play({icicleSpeed:430,snow:true},g2,B11-g2+1,[[0,'gift',330],[.35,'icicle',700],[.75,'gift',560],[1.15,'icicle',140],[1.5,'gift',300],[1.95,'icicle',760],[2.2,'gift',520],[2.7,'icicle',110],[2.9,'gift',300],[3.5,'gift',560]]);
for(const q of [one,two])q.S.forEach((z,i)=>{const p=q.S[i-1],t=q.t0+i/60;if(!p||t>(q==one?B9:B11)||t<(q==one?tGo:tRe))return;if(z.score>p.score)E(t,'pop',{n:z.score+3});if(z.lives<p.lives)E(t,'bonk')});
function film(g,ox,ev){
const K=kit(g,sub,'clawd'),{txt,rr,card,tick,cross,pop,desk}=K;
const head=(q,n)=>{if(n){g.beginPath();g.arc(134,PY+64,38,0,TAU);g.fillStyle=OR;g.fill();txt(134,PY+82,n,50,{w:800,al:'center',c:'#fff',ls:0})}txt(n?192:100,PY+82,q,54,{w:750,ls:-1.6})};
const type=(q,t,x,y)=>q.slice(0,Math.floor(q.length*seg(t,x,y)+1e-6));
const folder=(x,y,z,o=0)=>{g.save();g.translate(x,y);g.scale(z,z);g.save();g.shadowColor='rgba(40,60,120,.35)';g.shadowBlur=34;g.shadowOffsetY=16;rr(-150,-110,130,60,18,'#3E86E8');rr(-150,-84,300,200,24,'#3E86E8');g.restore();rr(-128,-96+10*o,256,120,14,'#fff');const q=g.createLinearGradient(0,-50,0,116);q.addColorStop(0,'#7DB6FF');q.addColorStop(1,'#4C92F2');rr(-150,-52+18*o,300,168-18*o,24,q);rr(-130,-40+18*o,260,8,4,'rgba(255,255,255,.45)');g.restore()};
const crabIcon=(x,y,p,o={})=>K.bot(x,y,{p,free:1,eye:'mid',...o});
// 0, 8: the plan
const ST=[['Папка','пустая, на компьютере','#2F6BE6'],['Запрос','обычными словами','#8B5CFF'],['Код','его пишет краб',OR],['Правка','просто пожалуйся','#1E8E4E']];
function plan(t){head('Игра без кода');ST.forEach(([p,q,c],i)=>{const y=466+i*198;card(96,y,888,178,34);g.beginPath();g.arc(186,y+89,52,0,TAU);g.fillStyle=c;g.fill();txt(186,y+111,i+1,62,{w:800,al:'center',c:'#fff'});txt(270,y+84,p,62,{w:750,ls:-1.5});txt(270,y+138,q,40,{c:C.mut})})}
// 1: a folder goes into Claude Code
function pane1(t){head('Папка',1);const u=eio(seg(t,tOp,tOp+.75));card(96,466,888,500,36,'#EAF2FF');card(560,520,370,392,32,u>.9?ORL:'#fff',.2);crabIcon(745,742,u>.9?15:13,{eye:u>.9?'happy':'left',arm:u>.9?'up':'down'});txt(745,852,'Claude Code',48,{w:750,al:'center',c:u>.9?ORD:C.ink});
 const k=ON(t,tFo-.1);if(k>0&&u<1){const x=lerp(320,745,u),y=lerp(690,690,u)-170*Math.sin(u*Math.PI),z=lerp(1,.25,u);pop(x,y,k,()=>{folder(0,0,z,seg(t,tFo+.1,tFo+.4));if(u==0)txt(0,178,'моя-игра',46,{w:700,al:'center',c:C.blue})})}
 if(u>=1){rr(150,640,350,104,30,'#fff',C.grn,5);tick(206,692,46,C.grn,seg(t,tOp+.75,tOp+1));txt(246,708,'моя-игра',46,{w:700,c:C.grn})}
 pop(540,1154,ON(t,tPay),()=>{card(-444,-150,888,300,34);txt(-400,-58,'Нужна подписка',56,{w:750,ls:-1.5});txt(-400,0,'тариф Pro, при оплате помесячно',36,{c:C.mut});txt(-400,104,'20 $',92,{w:800,c:ORD,ls:-3});txt(-176,102,'в месяц',46,{w:600,c:C.mut});rr(196,42,204,72,36,ORL);txt(298,91,'от Pro',40,{w:700,al:'center',c:ORD})})}
// 2: the request
const PR=[['Сделай игру в одном файле.','что','#2F6BE6','#DCE7FC'],['Герой — краб в шапке.','герой',OR,ORL],['Он ловит подарки.','ловит','#1E8E4E','#DDF3E4'],['Сосулька отнимает жизнь. Их три.','проигрыш','#D93025','#FBE3E0']];
function pane2(t){head('Запрос',2);card(96,466,888,740,36,'#fff',.16);PR.forEach(([q,l,c,bg],i)=>{const on=t>tL[i],y=506+i*168;const k=ON(t,tL[i],.2);if(!on)return;pop(540,y+68,k,()=>rr(-412,-68,824,142,26,bg));rr(152,y+18,l.length*17+40,42,21,c);txt(152+(l.length*17+40)/2,y+48,l,28,{w:700,al:'center',c:'#fff',ls:-.3});const v=type(q,t,tL[i]+.06,tL[i]+.75);const x=txt(154,y+114,v,46,{w:650,ls:-1});if(v.length<q.length)rr(160+x,y+76,5,46,2,C.ink)});
 pop(540,1290,ON(t,tL[3]+.7),()=>{rr(-444,-58,888,116,32,C.blk);txt(-396,18,'Отправить',50,{w:700,c:'#fff'});rr(196,-36,204,72,20,'#3A3A44');txt(298,16,'Enter',40,{w:700,al:'center',c:'#fff'})})}
// 3: permission, then the real code of the game
const paint=q=>{const o=[];const re=/(\/\/.*$)|('[^']*')|\b(export|const|function|return|if|for|of|new|else)\b|(\b\d+\.?\d*\b)|([^\w'\/]+|\/|\w+)/g;let m;while(m=re.exec(q))o.push([m[0],m[1]?'#7F8A99':m[2]?'#A8E6A1':m[3]?'#FF9E7A':m[4]?'#FFD479':'#E8ECF3']);return o};
const PC=code.map(paint);
function pane3(t){head('Код',3);const u=seg(t,tEn,tEn+.12)*(1-seg(t,tEn+.2,tEn+.36)),gone=eio(seg(t,tCo,tCo+.35));
 if(gone<1){g.save();g.globalAlpha=1-gone;pop(540,620+8*u,1,()=>{card(-250,-130,500,250-14*u,40,u>0?ORL:'#fff',.25);txt(-20,24,'Enter',94,{w:750,al:'center',ls:-3});g.strokeStyle=C.ink;g.lineWidth=10;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(190,-50);g.lineTo(190,14);g.lineTo(140,14);g.moveTo(160,-6);g.lineTo(140,14);g.lineTo(160,34);g.stroke()});
  pop(540,1040,ON(t,tAl-.5),()=>{card(-444,-200,888,400,36,'#fff',.2);txt(-396,-106,'Создать файл?',58,{w:750,ls:-1.5});rr(-396,-66,792,86,20,C.side);txt(-364,-8,'igra.html',44,{m:1,w:600,c:C.blue});const ok=t>tAl+.25;rr(-396,56,500,104,30,ok?C.grn:C.blk);txt(-146,125,ok?'Разрешено':'Разрешить',50,{w:700,al:'center',c:'#fff'});rr(128,56,268,104,30,C.side);txt(262,125,'Нет',50,{w:650,al:'center',c:C.mut})});g.restore()}
 if(gone>0){g.save();g.globalAlpha=gone;g.save();g.shadowColor='rgba(20,20,40,.45)';g.shadowBlur=44;g.shadowOffsetY=18;rr(96,466,888,780,32,'#1D2230');g.restore();rr(96,466,888,76,[32,32,0,0],'#2A3042');txt(136,516,'igra.html',34,{m:1,c:'#B9C3D6'});rr(700,484,256,42,21,OR);txt(828,515,t>B7-.25?'готово':'краб пишет…',28,{w:700,al:'center',c:'#fff',ls:-.3});
  g.beginPath();g.rect(96,546,888,690);g.clip();const n=seg(t,tCo+.1,B7+.1)*52,top=Math.max(0,n-12.5);for(let i=Math.floor(top);i<Math.min(PC.length,n);i++){const y=598+(i-top)*50;txt(166,y,i+1,26,{m:1,c:'#56607A',al:'right'});let x=188,left=i+1>n?Math.floor((n-i)*code[i].length):1e3;for(const [q,c] of PC[i]){if(left<=0)break;x+=txt(x,y,q.slice(0,left),27,{m:1,c});left-=q.length}}g.restore()}}
// 4, 6: the game in a browser
const GX=96,GY=546,GS=1;
function browser(t,z,spin){card(GX,466,888,980,32,'#fff',.25);rr(GX+84,480,660,54,27,C.side);txt(GX+118,518,'igra.html',32,{m:1,c:C.mut});g.save();g.translate(GX+44,507);g.rotate(spin*TAU);g.strokeStyle=spin>0&&spin<1?C.blue:C.mut;g.lineWidth=6;g.lineCap='round';g.beginPath();g.arc(0,0,16,.5,TAU-.5);g.stroke();g.beginPath();g.moveTo(16,-16);g.lineTo(15,-5);g.lineTo(4,-7);g.stroke();g.restore();
 g.save();g.beginPath();g.roundRect(GX,GY,888,900,[0,0,32,32]);g.clip();if(z){g.translate(GX,GY);G.draw(g,z)}else{g.fillStyle='#fff';g.fillRect(GX,GY,888,900)}g.restore()}
function pane4(t){head(t<B8-.1?'Игра работает!':'Слишком быстро');browser(t,t<tGo-.05?null:one.at(t),0);if(t<tGo-.05){const k=ON(t,B7+.25);pop(540,960,k,()=>{folder(0,0,1.1,1);rr(-110,-170,220,150,20,'#fff',C.line,3);txt(0,-76,'igra',54,{w:800,al:'center',c:ORD})})}
 if(t>tDig){const k=ON(t,tDig);g.fillStyle=`rgba(15,20,40,${.62*seg(t,tDig,tDig+.2)})`;g.fillRect(50,PY,980,1400);pop(540,900,k,()=>{g.save();g.rotate(-.05);g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;rr(-380,-190,760,380,36,'#1D2230');g.restore();for(let i=0;i<6;i++){let x=-336;for(const [q,c] of PC[i+28]){if(x<330)x+=txt(x,-118+i*52,q,26,{m:1,c})}}g.restore();cross(0,0,420,C.red,seg(t,tNo,tNo+.28))})}}
// 5: complain
const CP=['Сосульки слишком быстрые.','Сделай медленнее. И добавь снег.'];
function pane5(t){head('Правка',4);pop(540,596,ON(t,B9+.2),()=>{card(-380,-130,824,268,40,C.blue,.25);CP.forEach((q,i)=>{const v=type(q,t,tTy+i*.75,tTy+i*.75+.7);txt(-330,-18+i*78,v,46,{w:650,c:'#fff',ls:-1})});txt(-330,-82,'ты',30,{w:700,c:'rgba(255,255,255,.7)'})});
 pop(500,960,ON(t,Math.max(tSend,tTy+1.55)),()=>{card(-404,-190,840,400,40,'#fff',.2);txt(-356,-124,'Claude Code',34,{w:700,c:ORD});rr(-356,-92,744,86,18,C.redL);txt(-330,-36,'− icicleSpeed: 1150',40,{m:1,w:600,c:C.red});const k=eo(seg(t,tFix-.25,tFix));if(k>0){g.globalAlpha=k;rr(-356,8,744,86,18,C.grnL);txt(-330,64,'+ icicleSpeed: 430',40,{m:1,w:600,c:C.grn});rr(-356,108,744,86,18,C.grnL);txt(-330,164,'+ snow: true',40,{m:1,w:600,c:C.grn});tick(330,58,58,C.grn,seg(t,tFix,tFix+.25))}});
 pop(540,1290,ON(t,tFix+.15),()=>{rr(-300,-54,600,108,54,C.grn);txt(0,18,'Исправлено',52,{w:750,al:'center',c:'#fff'})})}
function pane6(t){head(t<tPl?'Обновляем':'Теперь можно играть');browser(t,t<tRe+.3?(t<tRe?one.at(B9):null):two.at(t),seg(t,tRe-.1,tRe+.45))}
// 7: what else
const MI=[()=>{rr(-76,-56,152,112,16,'#E5433A');g.fillStyle='#fff';g.font='800 52px Inter';g.textAlign='center';g.fillText('2027',0,18);for(const [x,y] of [[-56,-36],[54,-34],[-50,40],[52,38]]){g.beginPath();g.arc(x,y,6,0,TAU);g.fillStyle='#FFD45E';g.fill()}},()=>{rr(-76,-56,152,112,16,'#8B5CFF');rr(-64,-44,128,16,8,'rgba(255,255,255,.55)');rr(-64,-18,56,62,10,'#fff');rr(4,-18,60,14,7,'#fff');rr(4,6,60,14,7,'rgba(255,255,255,.6)');rr(4,30,40,14,7,'#FFD45E')},()=>{rr(-56,-68,112,136,18,'#1E8E4E');rr(-42,-54,84,34,8,'#DDF3E4');for(let i=0;i<9;i++)rr(-42+(i%3)*30,-8+(i/3|0)*24,24,18,6,i==8?'#FFD45E':'#fff')}];
function pane7(t){head('Что ещё можно');['Открытка','Сайт','Калькулятор'].forEach((q,i)=>{const y=466+i*264;g.save();g.setLineDash([16,12]);rr(98,y+2,884,236,34,null,'#D5D2CA',4);g.restore();pop(540,y+120,ON(t,tM[i]),()=>{card(-444,-120,888,240,36,['#FBE3E0','#EAE2FF','#DDF3E4'][i],.2);g.save();g.translate(-314,0);g.scale(1.15,1.15);MI[i]();g.restore();txt(-176,24,q,72,{w:780,ls:-2.5});tick(370,4,64,C.grn,seg(t,tM[i]+.15,tM[i]+.4))})})}
const TT=[0,B4,B5,B6,B7,B9,B10,B11,tHome],at=[0,1,2,3,4,5,4,5,0],PN=[plan,pane1,pane2,pane3,pane4,pane5,pane6,pane7,plan],P0=[860,466],hop=(t,x,y,h=56)=>[[t-.3,x,y],[t,x,y,'jump',h]];
const V=[[0,...P0,'cut'],[B4+.1,...P0],[B4+.13,900,466,'cut'],...hop(tOp+.75,900,466),[tPay-.1,900,466],[tPay+.35,800,1004,'jump',150],[B5+.1,800,1004],[B5+.13,860,466,'cut'],...hop(tL[1]+.15,860,466),...hop(tL[3]+.15,860,466),[B6+.1,860,466],[B6+.13,860,466,'cut'],[tCo,860,466],...hop(tCo+.55,860,466),[B9+.1,860,466],[B9+.13,860,466,'cut'],...hop(tFix+.15,860,466),[B11+.1,860,466],[B11+.13,860,466,'cut'],...hop(tM[0]+.1,860,466),[tHome+.1,860,466],[tHome+.13,...P0,'cut'],[999,...P0]];
const cam=[[0,[540,850,1.04]],[B4,[540,850,1.04]],[tFo+.3,[530,800,1.12]],[tOp+.9,[552,800,1.13]],[tPay+.5,[540,900,1.11]],[B5,[540,890,1.1]],[B5+.35,[540,830,1.08]],[tL[3]+.5,[540,890,1.09]],[B6,[540,890,1.09]],[B6+.35,[540,830,1.07]],[tEn+.2,[540,810,1.09]],[tAl+.3,[540,910,1.08]],[tCo+.5,[540,860,1.07]],[B7-.1,[540,880,1.13]],[B7+.35,[540,870,1.04]],[tGo+.7,[540,950,1.09]],[B8,[540,950,1.07]],[tAi,[540,990,1.13]],[tDig+.35,[540,900,1.08]],[B9-.05,[540,900,1.12]],[B9+.35,[540,830,1.08]],[tFix+.3,[540,890,1.09]],[B10+.3,[540,870,1.04]],[tPl+.5,[540,950,1.07]],[B11-.2,[540,940,1.1]],[B11+.35,[540,850,1.07]],[tM[2]+.3,[540,870,1.11]],[tOut,[540,850,1.04]],[999,[540,850,1.04]]];
const inGame=t=>(t>B7+.13&&t<B9+.13)||(t>B10+.13&&t<B11+.13);
return desk({ox,name:'Мастерская краба',tabs:['План','Папка','Запрос','Код','Игра','Правка'],TT,at,V,cam,camf:(t,c)=>{const q=t-tAi;return q>0&&q<.5?[c[0]+12*Math.sin(q*70)*Math.exp(-q*8),c[1],c[2]]:c},cur:[[0,[1400,1700]],[999,[1400,1700]]],ev,speck:OR,wall:['#243E7A'],clicks:[],nocap:()=>true,hide:()=>true,pane:(k,t,m)=>PN[k](t,m),
 // after the fix the snow leaves the window and covers it
 out:t=>{const k=seg(t,tPl,tPl+1)*(1-seg(t,B11-.15,B11+.1));if(k>0){g.save();g.globalAlpha=k;g.fillStyle='#fff';for(let i=0;i<150;i++){const y=(i*157+t*(150+(i%7)*38))%2100-60,x=(i*211)%1300-110+26*Math.sin(t*1.3+i);if(x>40&&x<1040&&y>180&&y<1650)continue;g.beginPath();g.arc(x,y,5+(i%5)*1.7,0,TAU);g.fill()}const h=46*k;g.shadowColor='rgba(40,60,120,.35)';g.shadowBlur=16;g.shadowOffsetY=8;g.beginPath();g.moveTo(56,196);for(let x=56;x<=1024;x+=8)g.lineTo(x,192-h*(.55+.25*Math.sin(x*.012)+.2*Math.sin(x*.031+1))*Math.min(1,(x-50)/50,(1030-x)/50));g.lineTo(1024,204);g.closePath();g.fill();g.restore()}},
 act:(t,m,o)=>{const nr=(x,y)=>t>=x&&t<y;o.hide=inGame(t);if(t<B4||t>tHome)o.eye='happy';if(nr(tOp+.7,tPay)||nr(tFix,B10)||nr(B11+.2,tOut)){o.eye='happy';o.arm='up'}if(nr(tPay+.35,B5))o.eye='down';if(nr(B5+.13,B6))o.eye='down';if(nr(tCo,B7)){o.eye='down';o.sq=.7*Math.max(0,Math.sin(t*22))}if(nr(B9+.13,tFix))o.eye='wide'}})}
// ---- the wide picture on the laptop, the room
const lap=document.createElement('canvas');lap.width=3072;lap.height=1920;const wide=film(lap.getContext('2d'),OX,[]),full=film(g,0,ev),room=makeRoom(a,lap,1080,1920,{soft:2.3,decor:1,wall:'#2E6A62'}),{txt,mw,rr}=kit(g,sub);
function caption(t){const c=sub(t);if(!c||t>dur-.08)return;const w=q=>mw(q,50,{w:650});let L=[c.s];if(w(c.s)>860){const q=c.s.split(' ');let b=1,best=1e9;for(let i=1;i<q.length;i++){const v=Math.max(w(q.slice(0,i).join(' ')),w(q.slice(i).join(' ')));if(v<best){best=v;b=i}}L=[q.slice(0,b).join(' '),q.slice(b).join(' ')]}const X=Math.max(...L.map(w))+84,H=30+L.length*66,y=1510-H/2;g.save();g.setTransform(1,0,0,1,0,0);g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=7;rr(540-X/2,y,X,H,L.length>1?44:H/2,'rgba(22,25,31,.94)');g.restore();L.forEach((q,i)=>txt(540,y+64+i*64,q,50,{w:650,c:'#fff',al:'center'}));g.restore()}
// ---- camera in the room: [time, position, look at, field of view]
const A=[[1.95,2.45,3.75],[-.02,1.58,-.8],50];
const KP=[[0,...A],[tGame-.3,[.5,2.35,3.55],[.05,1.62,-.75],47],[tGame+.7,[.35,2.3,3.4],[.1,1.62,-.75],46],[tCr+.9,[1.55,2.0,2.75],[.5,1.55,-.5],44],[tName+.9,[1.8,2.0,2.6],[.56,1.53,-.5],44],[tWr+.2,[.9,2.3,3.0],[.2,1.62,-.7],45],[s('i3')+.1,[1.3,2.35,3.1],[.1,1.66,-.75],46],[tLook-.25,[1.75,2.55,2.5],[0,1.62,-.5],47],[tIn-.85,[1.62,2.62,.55],[-.1,1.6,-.02],50],[tIn,[.5,2.2,-.6],[-.1,1.55,.5],52]];
const KQ=[[tOut,[.5,2.2,-.6],[-.1,1.55,.5],52],[tOut+.8,[1.6,2.6,.5],[-.05,1.62,-.1],50],[tErr+.1,[1.75,2.05,2.7],[.52,1.54,-.5],44],[tErr+1.0,[1.4,2.05,2.8],[.48,1.54,-.5],44],[tFr,[.1,2.3,3.4],[.08,1.64,-.75],46],[tFr+1.2,[-.35,2.35,3.5],[.03,1.62,-.8],47],[tFr+2.3,[.7,2.42,3.7],[0,1.6,-.8],49],[dur-.2,...A],[dur,...A]];
const mk=k=>[1,2].map(i=>track(k.map(q=>[q[0],q[i]]))).concat(track(k.map(q=>[q[0],[q[3]]]))),c1=mk(KP),c2=mk(KQ),dm=new THREE.PerspectiveCamera(),sp=room.screenPose,MID=(tIn+tOut)/2;
function pose(t){const f=t<MID,c=f?c1:c2,p=c[0](t),l=c[1](t);dm.position.set(...p);dm.lookAt(...l);const o={pos:dm.position.clone(),quat:dm.quaternion.clone(),fov:c[2](t)[0]},u=f?ss(seg(t,tIn-1.05,tIn)):1-ss(seg(t,tOut,tOut+1));if(u>0){o.pos.lerp(sp.pos,u);o.quat.slerp(sp.quat,u);o.fov=lerp(o.fov,sp.fov,u)}o.u=u;return o}
// ---- what the two do, beat by beat; actor() makes it flow
function raw(t){t=((t%dur)+dur)%dur;const nr=(x,y)=>t>=x&&t<y,o=pose(t),h=H0(),c=C0(),yaw=clamp(Math.atan2(o.pos.x+.1,o.pos.z+1.1),-.7,.7);h.look=yaw*.65;h.ex=clamp(yaw*.3,-1,1);c.ry=clamp(Math.atan2(o.pos.x-.92,o.pos.z+.1),-1.1,1.1)*.75;
 if(nr(.25,tGame-.2)){h.L=[-1.55,0,-.42];h.R=[-1.55,0,.42];h.up=1}            // shrugs: not one line
 if(nr(tGame-.2,tCr-.3)){h.L=[-2.2,0,-.5];h.R=[-2.2,0,.5];h.happy=t>tGame+.2&&t<tCr-.45;c.hop=1;c.happy=1;c.arms=1}
 if(nr(tCr-.3,tName+.2)){h.R=[-1.25,0,.45];h.look=.5;h.ex=.6;h.ey=-.35;h.up=1;c.happy=t>tCr+.2;c.wave=t>tCr+.2?1:0}
 if(nr(tWr-.2,s('i3')-.2)){c.walk=1;c.ry=-.9;h.type=1;h.look=.35;h.ex=.4;h.ey=-.4}
 if(nr(s('i3')-.2,tLook-.1)){h.L=[-1.7,0,-.4];h.up=1;h.wide=t<tLook-.5}
 if(nr(tLook-.1,tOut+.6)){h.look=0;h.nod=.14;h.ex=0;h.ey=-.7;h.type=1;c.ry=-.9}
 if(nr(tOut+.6,tErr-.1)){h.R=[-2.0,0,.25];h.up=1}                              // one arm up: check it yourself
 if(nr(tErr-.1,s('i12')-.1)){h.look=.5;h.ex=.6;h.ey=-.35;c.wide=1;c.arms=.9;c.ry=.25}
 if(nr(s('i12')-.1,dur-.9)){h.L=[-1.6,0,-.4];h.up=1;c.happy=1}
 return{h,c}}
const act=actor(raw),talk=talkOf(T);
function room3(t){const o=pose(t),vt=t>MID?t-dur:t;wide(t<MID?Math.min(t,B4-.06):t);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1080,1920);const q=act(t);q.hero.talk=talk(t);q.hero.blink=((vt+.9)%3.1+3.1)%3.1<.11;q.hero.tilt=.04*Math.sin(vt*1.7);room.draw(vt,{...o,hero:q.hero,crab:{...q.crab,blink:((vt+2)%3.7+3.7)%3.7<.1},mask:ss(seg(o.u,.55,.85))})}
// ---- sounds
E(.1,'shimmer');E(tGame+.1,'good');E(tCr+.2,'born');for(let i=0;i<9;i++)E(tWr+i*.12,'key',{g:.6});E(tLook+.1,'whoosh');E(tIn-.55,'rise',{d:.6});E(tIn,'switch');
E(tFo-.1,'pop',{n:3});E(tOp+.1,'whoosh');E(tOp+.75,'good');E(tPay,'coins',{d:.5});tL.forEach((t,i)=>{E(t,'pop',{n:i+2});for(let j=0;j<8;j++)E(t+.06+j*.085,'key',{g:.7})});E(tEn,'button');E(tAl-.5,'notify');E(tAl+.25,'mclick');for(let t=tCo+.2;t<B7-.1;t+=.07)E(t,'key',{g:.6});E(B7+.25,'pop',{n:4});E(tGo,'switch');E(tDig,'zip',{n:3});E(tNo,'reject');for(let j=0;j<16;j++)E(tTy+j*.09,'key',{g:.7});E(Math.max(tSend,tTy+1.55),'notify');E(tFix,'good');E(tRe-.1,'mclick');E(tPl,'shimmer');tM.forEach((t,i)=>E(t,'station',{n:i*2+2}));E(tOut+.05,'whoosh');E(tErr,'unpop');E(dur-.5,'shimmer');
return{ev,draw(t){if(t>=tIn&&t<tOut){room.el.style.visibility='hidden';full(t)}else{room.el.style.visibility='visible';room3(t)}caption(t)}}}
