// Mascot Screencast: every window is drawn on canvas; the mascot stands only on top edges of drawn things
import {clamp,lerp,seg,ss,eio,eo,back,spring,hash,track,TAU} from '/core/lib.js';
export default async ({g,w,s,e,dur,sub})=>{
const C={ink:'#1E2329',mut:'#7B828B',line:'#E3E2DD',pane:'#FBFAF7',side:'#F1EFEA',blue:'#2F6BE6',blueL:'#DCE7FC',red:'#D93025',redL:'#FBE3E0',grn:'#1E8E4E',grnL:'#DDF3E4',mag:'#F0379A',magD:'#B81F71',blk:'#17171C',sea:'#BBDDE8',land:'#EFE3C6',coast:'#B9A67C'};
const ev=[],E=(t,type,o={})=>ev.push({t,type,...o});
const geo=await (await fetch('mascot/strait.json')).json();
const txt=(x,y,t,z,o={})=>{g.save();g.globalAlpha*=o.a??1;g.font=`${o.w||500} ${z}px ${o.m?'JBM':'Inter'}`;g.letterSpacing=(o.ls??(o.m?0:-.02*z))+'px';g.fillStyle=o.c||C.ink;g.textAlign=o.al||'left';g.fillText(t,x,y);const q=g.measureText(t).width;g.restore();return q};
const mw=(t,z,o={})=>{g.save();g.font=`${o.w||500} ${z}px ${o.m?'JBM':'Inter'}`;g.letterSpacing=(o.ls??(o.m?0:-.02*z))+'px';const q=g.measureText(t).width;g.restore();return q};
const rr=(x,y,W,H,r,f,st,lw=2)=>{g.beginPath();g.roundRect(x,y,W,H,r);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}};
const card=(x,y,W,H,r=16,f='#fff',sh=.12)=>{g.save();g.shadowColor=`rgba(25,25,40,${sh})`;g.shadowBlur=30;g.shadowOffsetY=8;rr(x,y,W,H,r,f);g.restore();rr(x,y,W,H,r,null,C.line)};
const tick=(x,y,z,c,k=1)=>{g.save();g.strokeStyle=c;g.lineWidth=z*.16;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-z*.35,y);g.lineTo(x-z*.35+z*.25*Math.min(1,k*3),y+z*.25*Math.min(1,k*3));if(k>.33)g.lineTo(lerp(x-z*.1,x+z*.4,(k-.33)/.67),lerp(y+z*.25,y-z*.3,(k-.33)/.67));g.stroke();g.restore()};
// ---- mascot: a pixel clapperboard, 10 x 12 cells
function bot(x,y,o={}){const p=o.p||8,sn=v=>Math.round(v/(p/2))*(p/2);x=sn(x);y=sn(y);const q=(cx,cy,W,H,c)=>{g.fillStyle=c;g.fillRect(x+(cx-5)*p,y+cy*p,W*p,H*p)};
 g.save();if(o.rot){g.translate(x,y);g.rotate(o.rot);g.translate(-x,-y)}
 const sq=o.sq||0,run=o.run,ph=run!=null?Math.floor(run)%2:-1,bob=ph==1?-.5:0;const b0=-2+sq+bob; // bottom of the body
 const top=b0-6+sq*.5;
 if(o.air){q(1.5,b0,2,1,C.magD);q(6.5,b0,2,1,C.magD)}else{q(1.5+(ph==0?-1:0),b0,2,-b0-(ph==1?.5:0),C.magD);q(6.5+(ph==0?1:0),b0,2,-b0-(ph==0?.5:0),C.magD)}
 q(0,top,10,b0-top,C.mag);q(0,b0-1,10,1,C.magD);
 const A=o.arm||'down';if(A=='up'){q(-1,top-1.5,1,3,C.mag);q(10,top-1.5,1,3,C.mag)}else if(A=='wave'){q(-1,top+2,1,2,C.mag);q(10,top-1.5+(o.wv||0),1,3,C.mag)}else{q(-1,top+2,1,2.5,C.mag);q(10,top+2,1,2.5,C.mag)}
 const ey=o.eye||'mid',dx={left:-1,right:1}[ey]||0,dy={down:1,up:-1}[ey]||0;
 for(const k of [2,6]){if(ey=='shut')q(k,top+2.5,2,1,C.blk);else if(ey=='happy'){q(k,top+2.5,.5,1,C.blk);q(k+.5,top+2,1,.5,C.blk);q(k+1.5,top+2.5,.5,1,C.blk)}else if(ey=='x'){q(k,top+1.5,.7,.7,C.blk);q(k+1.3,top+1.5,.7,.7,C.blk);q(k+.65,top+2.15,.7,.7,C.blk);q(k,top+2.8,.7,.7,C.blk);q(k+1.3,top+2.8,.7,.7,C.blk)}
  else{const W=ey=='wide'?2.5:2,H=ey=='wide'?3:2.5;q(k-(W-2)/2,top+1.2,W,H,'#fff');q(k+.5+dx*.5,top+1.7+dy*.5,1,1.5,C.blk)}}
 // slate: fixed bar, hinged bar (each column steps up)
 const cl=o.clap||0;for(let i=0;i<10;i++){const c=((i+1)>>1)%2?C.blk:'#fff',c2=((i+3)>>1)%2?C.blk:'#fff';q(i,top-1.5,1,1.5,c);q(i,top-3-Math.round(cl*i*2)/2,1,1.5,c2)}
 g.restore()}
const bang=(x,y,p,a)=>{if(a<=0)return;g.save();g.globalAlpha=Math.min(1,a);g.fillStyle=C.red;g.fillRect(x-p,y-7*p,2*p,4*p);g.fillRect(x-p,y-2*p,2*p,2*p);g.restore()};
const dust=(x,y,u)=>{if(u<=0||u>=1)return;g.fillStyle='#C9C4BA';for(const k of [-1,1])for(let i=0;i<3;i++){const z=8*(1-u);g.fillRect(x+k*(36+i*14+u*34)-z/2,y-4-i*7*u-z,z,z)}};
// ---- times
const Tsend=2.95,TB=6.2,TC=10.3,Tstop=s('m5')-.02,Tsrc=w('m5','source')-.15,Tmi=w('m5','nine',1)-.05,Twr=w('m6','wrong'),Tnum=w('m6','number'),Tok=w('m6','checked')+.05,TD=22.98,TE=25.4,T14=w('m8','fourteen')-.1,Tup=w('m8','up')-.25,T900=w('m8','nine')-.05,TF=30.62,cuts=[w('m9','cut',0),w('m9','cut',1),w('m9','cut',2)],Tvid=w('m9','and'),TG=34.1,Tnot=w('m10','not'),Tw=w('m10','watch'),Td=w('m10','decide'),TH=s('m11');
const X0=150,Y0=60,WW=1620,HH=920,MX=450,MY=116;
// ---- script lines
const L=['Two continents. One narrow strait.','At its narrowest, it is ','So why is there no bridge?','Look down: the water is up to 900 m deep.'],LY=[330,470,610,750],LX=560,LZ=42;
const bad='9 kilometers',good='14 kilometers',tail=' wide.';
const full=[L[0],L[1]+bad+tail,L[2],L[3]],tot=full.reduce((a,b)=>a+b.length,0);
const tw0=TC+.45,tw1=w('m4','sure')+.1;const typed=t=>tot*seg(t,tw0,tw1);
const lineAt=n=>{let i=0;while(i<3&&n>full[i].length){n-=full[i].length;i++}return[i,Math.min(n,full[i].length)]};
const xNum=()=>LX+mw(L[1],LZ);
// ---- mascot route: [t,x,y,mode to reach it,height]
const BX=640,BY=470,rows=[290,480,670],bars=[...Array(38)].map((_,i)=>{const u=i/37;return 60+170*Math.abs(Math.sin(i*.9+2*hash(i)))*(.45+.55*Math.sin(u*Math.PI))}),bx=i=>560+i*30,VY=590;
const xn=xNum();
const V=[[3.3,1521,560,'cut'],[3.95,1300,BY,'jump',190],[5.2,1300,BY],[6.05,1010,BY,'run'],[TB+.12,1010,BY],
 [TB+.15,470,rows[0],'cut'],[7.95,1240,rows[0],'run'],[8.35,1240,rows[0]],[8.85,1000,rows[1],'jump',110],[9.45,1290,rows[1],'run'],[9.8,1290,rows[1]],[10.2,1000,rows[2],'jump',110],[TC+.14,1090,rows[2],'run']];
{let li=-1;const N=70;for(let k=0;k<=N;k++){const t=lerp(tw0,tw1,k/N),[i,n]=lineAt(typed(t)),x=LX+mw(full[i].slice(0,Math.floor(n)),LZ)+50,y=LY[i]-LZ*.86;if(k==0)V.push([TC+.15,x,y,'cut'],[t,x,y]);else V.push([t,x,y,i!=li&&li>=0?'jump':'run',30]);li=i}}
const xE=V[V.length-1][1],yE=V[V.length-1][2],ny=LY[1]-LZ*.86;
V.push([Tstop+.02,xE,yE],[Tstop+.5,xn+490,ny,'jump',150],[Tnum+.15,xn+490,ny],[Tok-.02,xn+140,ny,'jump',150],[TD+.1,xn+140,ny]);
{const n=bars.length;V.push([TD+.13,bx(1),VY-bars[1],'cut'],[TD+.35,bx(1),VY-bars[1]]);const st=[5,9,13,17,21,25,29,33,36];st.forEach((b,i)=>{V.push([lerp(TD+.35,e('m7')-.05,(i+1)/st.length),bx(b),VY-bars[b],'jump',60])});V.push([TE+.12,bx(36),VY-bars[36]])}
// map
const PX=2050,K=.809,mx=o=>1110+(o+5.46)*PX*K,my=a=>520-(a-35.985)*PX;const pa=[mx(geo.a[0]),my(geo.a[1])],pb=[mx(geo.b[0]),my(geo.b[1])],pm=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2];
const pill=[pm[0]+34,pm[1]-42,214,84],CS=600,cl=[800,CS+70];
V.push([TE+.15,mx(-5.72),my(36.11)-34,'cut'],[T14-.25,mx(-5.72),my(36.11)-34],[T14+.45,pill[0]+107,pill[1],'jump',150],[Tup+.05,pill[0]+107,pill[1]],[Tup+.62,cl[0]-75,cl[1],'jump',120],[TF+.12,cl[0]-75,cl[1]]);
// edit
const TX=560,TYv=640,cw=350,cx=i=>TX+i*(cw+8)+cw/2;
V.push([TF+.15,cx(0),TYv,'cut'],[cuts[0]+.18,cx(0),TYv],[cuts[1]-.08,cx(1),TYv,'jump',80],[cuts[1]+.18,cx(1),TYv],[cuts[2]-.08,cx(2),TYv,'jump',80],[Tvid+.2,cx(2),TYv],[TG+.02,cx(2)+20,TYv]);
// publish
const DX=760,DY=150,DW=700,BTY=650,pubX=1300,dlgL=890,ibY=732;
V.push([TG+.55,pubX,BTY,'jump',170],[Tnot+.02,pubX,BTY],[Tnot+.45,pubX+20,BTY-190,'lift'],[Tnot+1.1,dlgL,DY-42,'lift'],[Tnot+1.35,dlgL,DY,'fall'],[TH+.7,dlgL,DY],[TH+1.15,dlgL,DY],[99,dlgL,DY]);
for(let i=1;i<V.length;i++){const k=V[i],a=V[i-1];if(k[3]=='jump'){E(a[0],'jump',{n:i%8});E(k[0],'land',{n:i%8})}if(k[3]=='fall')E(k[0],'land',{n:2});if(k[3]=='run'&&k[0]-a[0]>.3)for(let q=a[0];q<k[0]-.05;q+=.13)E(q,'step',{n:Math.round(q/.13)%2})}
for(let q=tw0;q<tw1;q+=.13)E(q,'step',{n:Math.round(q/.13)%2,g:.6});
function mpos(t){let i=0;while(i<V.length-1&&t>=V[i+1][0])i++;const a=V[i],b=V[i+1];if(!b)return{x:a[1],y:a[2]};const m=b[3];let sq=0;if(a[3]=='jump'||a[3]=='fall'){const d=t-a[0];sq=d<.5?1.2*Math.exp(-d*9)*Math.cos(d*22):0}
 if(!m||m=='cut')return{x:a[1],y:a[2],sq,st:t-a[0]};const u=seg(t,a[0],b[0]);
 if(m=='run')return{x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u),run:t*7.7,d:Math.sign(b[1]-a[1])};
 if(m=='jump')return{x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u)-b[4]*4*u*(1-u),air:1,sq:-.3*Math.sin(u*Math.PI),d:Math.sign(b[1]-a[1])};
 if(m=='fall')return{x:a[1],y:lerp(a[2],b[2],u*u),air:1};
 return{x:lerp(a[1],b[1],ss(u)),y:lerp(a[2],b[2],ss(u)),air:1,held:1}}
// ---- cursor
const inputLine='make it 10 minutes longer',it0=TH+.95,it1=w('m11','change')+.75;
const cur=track([[0,[1300,760]],[.35,[900,545]],[2.2,[900,560]],[2.85,[1524,542]],[3.2,[1526,546]],[4.2,[1660,700]],[TG,[1660,830]],[Tnot-.45,[1600,800]],[Tnot-.02,[pubX+38,BTY-62]],[Tnot+.45,[pubX+58,BTY-252]],[Tnot+1.1,[dlgL+38,DY-104]],[Tnot+1.35,[dlgL+62,DY-90]],[Tw-.05,[1130,BTY+42]],[Tw+.3,[1130,BTY+44]],[Td+.05,[pubX+30,BTY+46]],[TH+.15,[pubX+32,BTY+48]],[TH+.65,[1010,ibY+42]],[99,[1010,ibY+42]]]);
const clicks=[.4,Tsend,Tnot,Tw+.02,TH+.72];clicks.forEach(t=>E(t,'mclick'));
const cursor=(x,y,z)=>{g.save();g.translate(x,y);g.scale(z,z);g.beginPath();g.moveTo(0,0);g.lineTo(0,40);g.lineTo(9.5,31);g.lineTo(16,46);g.lineTo(23,43);g.lineTo(16.5,28.5);g.lineTo(29,28);g.closePath();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#111';g.fill();g.shadowColor='transparent';g.strokeStyle='#fff';g.lineWidth=3;g.lineJoin='round';g.stroke();g.restore()};
// ---- camera
const cam=track([[0,[1110,540,1.45]],[2.3,[1130,540,1.45]],[3.3,[1180,520,1.62]],[5.2,[1150,500,1.45]],[TB-.1,[1100,500,1.3]],[TB+.5,[1060,500,1.12]],[8.2,[1100,470,1.18]],[TC-.1,[1100,520,1.18]],[TC+.6,[1050,520,1.15]],[Tstop-.05,[1060,530,1.18]],[Tstop+.55,[1010,500,1.75]],[Twr+.3,[1010,490,1.85]],[Tok+.15,[1010,490,1.8]],[TD-.02,[1050,520,1.25]],[TD+.6,[1060,540,1.18]],[TE-.05,[1110,540,1.2]],[TE+.5,[1110,520,1.1]],[Tup,[1110,480,1.2]],[Tup+.9,[1090,640,1.3]],[TF-.05,[1090,660,1.35]],[TF+.4,[1100,560,1.12]],[Tvid,[1110,540,1.16]],[TG-.05,[1110,540,1.1]],[TG+.7,[1110,520,1.26]],[Tnot+.5,[1110,480,1.24]],[Tnot+1.4,[1110,470,1.24]],[TH,[1110,490,1.22]],[TH+1,[1110,496,1.2]],[41.4,[1110,490,1.2]],[dur,[1080,475,1.25]]]);
// ---- wallpaper
const wp=document.createElement('canvas');wp.width=1920;wp.height=1080;{const c=wp.getContext('2d');c.fillStyle='#1D5B57';c.fillRect(0,0,1920,1080);c.lineWidth=2;for(let i=0;i<34;i++){c.strokeStyle=i%5?'rgba(255,255,255,.09)':'rgba(255,255,255,.2)';c.beginPath();for(let a=0;a<=200;a++){const q=a/200*TAU,r=60+i*48+30*Math.sin(q*3+i*.16)+22*Math.sin(q*5-i*.21);const x=1500+Math.cos(q)*r*1.25,y=300+Math.sin(q)*r;a?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.stroke()}}
// ---- map picture, reused by the edit monitor
function mapPic(t,o={}){g.fillStyle=C.sea;g.fillRect(MX,MY,1320,864);for(const k of ['europe','africa']){g.beginPath();geo[k].forEach((q,i)=>i?g.lineTo(mx(q[0]),my(q[1])):g.moveTo(mx(q[0]),my(q[1])));if(k=='europe'){g.lineTo(mx(-8),my(38));g.lineTo(mx(-3),my(38))}else{g.lineTo(mx(-3),my(34));g.lineTo(mx(-7),my(34))}g.closePath();g.save();g.lineJoin='round';g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=22;g.stroke();g.fillStyle=C.land;g.fill();g.strokeStyle=C.coast;g.lineWidth=3;g.stroke();g.restore()}
 txt(mx(-5.72),my(36.11),'SPAIN',46,{w:700,c:'#8A7748',ls:10,al:'center'});txt(mx(-5.5),my(35.84),'MOROCCO',46,{w:700,c:'#8A7748',ls:10,al:'center'});txt(mx(-5.68),my(35.95),'Strait of Gibraltar',30,{w:500,c:'#4A8797',al:'center'});
 for(const [n,a,b,al] of [['Tarifa',-5.606,36.013,'left'],['Gibraltar',-5.349,36.141,'left'],['Ceuta',-5.31,35.889,'left']]){g.beginPath();g.arc(mx(a),my(b),7,0,TAU);g.fillStyle='#fff';g.fill();g.strokeStyle=C.ink;g.lineWidth=3;g.stroke();txt(mx(a)+(n=='Tarifa'?-14:16),my(b)+(n=='Tarifa'?-14:9),n,25,{w:600,al:n=='Tarifa'?'right':al})}
 const u=o.done?1:eio(seg(t,T14-.05,T14+.65));if(u>0){g.save();g.strokeStyle=C.red;g.lineWidth=7;g.setLineDash([16,12]);g.beginPath();g.moveTo(...pb);g.lineTo(lerp(pb[0],pa[0],u),lerp(pb[1],pa[1],u));g.stroke();g.restore();const k=o.done?1:eo(seg(t,T14,T14+.3));g.save();g.globalAlpha=k;card(...pill,20);txt(pill[0]+107,pill[1]+58,'14 km',48,{w:750,al:'center'});g.restore()}}
function section(t,H){// cross-section, drawn in the lower part of the pane; H = shift down
 g.save();g.translate(0,H);g.fillStyle='#E9F1F3';g.fillRect(MX,CS-20,1320,420);g.fillStyle='#fff';g.fillRect(MX,CS-24,1320,5);const y=cl[1]+34,bot=930;
 g.beginPath();g.moveTo(cl[0]-14,y);g.lineTo(1440,y);g.lineTo(1440,980);g.lineTo(cl[0]-14,980);g.closePath();const gr=g.createLinearGradient(0,y,0,960);gr.addColorStop(0,'#7FC0D2');gr.addColorStop(1,'#12405A');g.fillStyle=gr;g.fill();
 g.fillStyle='#CDB98A';g.beginPath();g.moveTo(MX,cl[1]);g.lineTo(cl[0],cl[1]);g.lineTo(cl[0]+6,y+20);g.bezierCurveTo(880,y+90,930,bot-10,1090,bot);g.bezierCurveTo(1190,bot+4,1260,bot-60,1330,y+110);g.lineTo(1420,y+14);g.lineTo(1430,cl[1]);g.lineTo(1770,cl[1]);g.lineTo(1770,980);g.lineTo(MX,980);g.closePath();g.fill();g.strokeStyle='#9E8957';g.lineWidth=4;g.stroke();
 txt(MX+60,cl[1]+60,'SPAIN',30,{w:700,c:'#6E5C30',ls:5});txt(1510,cl[1]+60,'MOROCCO',30,{w:700,c:'#6E5C30',ls:5});txt(1740,966,'not to scale',22,{c:'#6E5C30',al:'right'});
 const u=eio(seg(t,T900-.05,T900+.75)),yy=lerp(y,bot-4,u);if(t>T900-.05){g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(1090,y+4);g.lineTo(1090,yy);g.moveTo(1074,yy-16);g.lineTo(1090,yy);g.lineTo(1106,yy-16);g.stroke();txt(1118,lerp(y+44,850,u),Math.round(900*u)+' m',62,{w:750,c:'#fff'})}g.restore()}
const thumb=(x,y,W,H,k)=>{g.save();g.beginPath();g.roundRect(x,y,W,H,14);g.clip();const z=W/1320;if(k==1){g.fillStyle='#12303B';g.fillRect(x,y,W,H);txt(x+W/2,y+H*.62,'14 km',H*.36,{w:800,c:'#fff',al:'center'})}else{g.save();g.translate(x,y);g.scale(z,z);g.translate(-MX,k==2?-CS+190:-MY-40);if(k==2){g.fillStyle='#E9F1F3';g.fillRect(MX,0,1320,1100);section(1e3,0);g.fillStyle='#CDB98A';g.fillRect(MX,970,1320,400)}else mapPic(1e3,{done:1});g.restore()}g.restore()};
// ---- panes
const head=(a,b)=>{txt(500,186,a,38,{w:700});txt(1720,184,b,22,{m:1,c:C.mut,al:'right'})};
function empty(t){txt(1110,318,'What are we making?',54,{w:700,al:'center',ls:-1.5});card(BX,BY,940,140,24);const str='Why is there no bridge from Europe to Africa?',n=Math.floor(str.length*seg(t,.5,2.35)),x=BX+40+txt(BX+40,BY+82,str.slice(0,n),32);if(n==0)txt(BX+40,BY+82,'Describe a video',32,{c:'#B4B8BD'});if(t<Tsend&&(t*2%1<.6||t<2.35))rr(x+(n?4:-6),BY+52,3,42,1,C.ink);
 const pr=clicks.some(c=>c>2&&Math.abs(t-c)<.09);rr(1484+(pr?3:0),BY+33+(pr?3:0),74-(pr?6:0),74-(pr?6:0),18,t>3.25?'#fff':C.ink,t>3.25?'#C9C4BA':null,3);if(t<3.3)bot(1521,BY+96+(pr?1:0),{p:4.4,eye:t<3?'shut':'mid',clap:.2*seg(t,3,3.2)})}
const facts=[['Strait of Gibraltar','en.wikipedia.org/wiki/Strait_of_Gibraltar','Width at the narrowest point','8.9 miles (14.3 km)',w('m3','wide')],['Strait of Gibraltar','en.wikipedia.org/wiki/Strait_of_Gibraltar','Depth','300 to 900 m',w('m3','deep')],['Strait of Gibraltar Tunnel','en.wikipedia.org/wiki/Strait_of_Gibraltar_crossing','Joint study','agreed in 1979',99]];
function sources(t,m){head('Sources','3 pages');facts.forEach((f,i)=>{const y=rows[i];card(500,y,1220,140);const read=m.y>y-10&&m.y<y+10?clamp((m.x-500)/1220):(t>TB+1&&m.y>y+20)?1:0;if(read>0){g.save();g.beginPath();g.roundRect(500,y,1220,140,16);g.clip();g.fillStyle='rgba(47,107,230,.07)';g.fillRect(500,y,1220*read,140);g.restore()}
  txt(540,y+60,f[0],30,{w:650});txt(540,y+102,f[1],20,{m:1,c:C.mut});txt(1680,y+50,f[2],22,{c:C.mut,al:'right'});const q=eo(seg(t,f[4]-.05,f[4]+.25)),W=mw(f[3],32,{w:700});if(q>0)rr(1680-(W+20)*q+8,y+66,(W+20)*q,52,10,'#FFE88A');txt(1680,y+103,f[3],32,{w:700,al:'right'})})}
function script(t){head('Script','draft 1');const [ln,n]=lineAt(typed(t)),fix=t>=Tok;
 LY.forEach((y,i)=>{txt(510,y,i+1+'',24,{m:1,c:'#B4B8BD'});if(i>ln)return;const a=i<ln?1e3:Math.floor(n);if(i!=1){txt(LX,y,full[i].slice(0,a),LZ);return}
  const p=L[1].slice(0,a);txt(LX,y,p,LZ);if(a<=L[1].length)return;const nb=(fix?good:bad).slice(0,a-L[1].length),bw=mw(fix?good:bad,LZ,{w:700});
  if(t>Tstop){const q=eo(seg(t,Tstop,Tstop+.25));g.globalAlpha=q;rr(xn-8,y-44,bw+16,58,10,fix?C.grnL:C.redL);g.globalAlpha=1}
  txt(xn,y,nb,LZ,{w:t>Tstop?700:500,c:fix?C.grn:t>Tstop?C.red:C.ink});const rest=full[1].slice(L[1].length+bad.length,a);const wx=xn+(t>Tstop?bw:mw(bad,LZ))+(t>Tstop?4:0);if(rest)txt(wx,y,rest,LZ);
  const k=seg(t,Twr-.05,Twr+.3);if(k>0&&!fix){g.strokeStyle=C.red;g.lineWidth=5;g.beginPath();g.moveTo(xn-4,y-14);g.lineTo(xn-4+(bw+8)*k,y-14);g.stroke()}});
 if(t<tw1+.5&&t*2%1<.7){const x=LX+mw(full[ln].slice(0,Math.floor(n)),LZ);rr(x+3,LY[ln]-36,3,46,1,C.ink)}
 const q=eo(seg(t,Tsrc,Tsrc+.35))*(1-seg(t,Tok+.35,Tok+.6));if(q>0){g.save();g.globalAlpha=q;const x=xn-60,y=506+(1-q)*20;card(x,y,560,150,18,'#fff',.25);txt(x+32,y+50,'Source: Strait of Gibraltar, Wikipedia',21,{c:C.mut});const h=eo(seg(t,Tmi,Tmi+.3)),W=mw('8.9 miles',46,{w:750});rr(x+24,y+72,(W+16)*h,58,10,'#FFE88A');txt(x+32,y+116,'8.9 miles',46,{w:750});txt(x+32+W+22,y+116,'= 14.3 km',40,{c:C.mut});g.restore()}
 [[1,Tok+.1,()=>xn+mw(good,LZ,{w:700})+mw(tail,LZ)+46],[3,Tok+.35,()=>LX+mw(full[3],LZ)+46]].forEach(([i,a,x])=>{const k=eo(seg(t,a,a+.25));if(k>0){g.beginPath();g.arc(x(),LY[i]-14,21*k,0,TAU);g.fillStyle=C.grn;g.fill();tick(x(),LY[i]-14,26,'#fff',seg(t,a+.05,a+.3))}})}
function voice(t){head('Voice','narrator, English');card(500,300,1220,420,22);const u=seg(t,TD+.3,e('m7')),pi=u*38;bars.forEach((h,i)=>{const on=i<=pi;const hh=h;rr(bx(i)-10,VY-hh,20,hh,6,on?C.blue:'#D9DCE1')});g.strokeStyle='#C9CCD1';g.lineWidth=2;g.beginPath();g.moveTo(530,VY+1);g.lineTo(1690,VY+1);g.stroke();
 const wd=['At','its','narrowest,','it','is','14','kilometers','wide.'];let x=1110-mw(wd.join(' '),36,{w:600})/2;wd.forEach((q,i)=>{const on=u*8>i;x+=txt(x,VY+76,q+' ',36,{w:600,c:on?C.ink:'#B4B8BD'})})}
function edit(t){head('Edit','timeline');const n=cuts.filter(c=>t>=c-.02).length,pl=t>Tvid?Math.floor(seg(t,Tvid,TG-.1)*2.99):n-1;card(790,150,640,366,16,'#0F1418');if(n)thumb(798,158,624,350,pl);
 rr(500,590,1220,330,18,C.side,C.line);[['V',TYv],['A',TYv+110],['S',TYv+200]].forEach(([k,y])=>{txt(520,y+50,k,24,{m:1,c:C.mut});rr(TX,y,1100,k=='V'?90:70,8,'#E7E4DD')});
 for(let i=0;i<n;i++){const k=back(seg(t,cuts[i]-.02,cuts[i]+.2)),x=TX+i*(cw+8);rr(x,TYv+6*(1-k),cw,90,10,['#2F6BE6','#E08A1E','#1E8E4E'][i]);txt(x+20,TYv+56,['map.mp4','number.mp4','depth.mp4'][i],24,{m:1,c:'#fff',w:600});rr(x,TYv+110,cw,70,8,'#A9C4F5');for(let j=0;j<24;j++){const h=8+42*hash(i*40+j);rr(x+12+j*13.8,TYv+145-h/2,6,h,3,'#4C78CC')}rr(x+40,TYv+200,cw-80,70,8,'#D5D2CA');txt(x+cw/2,TYv+244,['Two continents.','14 km wide.','900 m deep.'][i],23,{al:'center'})}
 if(t>Tvid-.1){const x=TX+1066*seg(t,Tvid,TG-.1);rr(x-2,600,4,310,2,C.red);g.fillStyle=C.red;g.beginPath();g.moveTo(x-13,598);g.lineTo(x+13,598);g.lineTo(x,616);g.fill()}}
function publish(t){const k=eo(seg(t,TG+.05,TG+.4));g.fillStyle=`rgba(30,35,41,${.42*k})`;g.fillRect(MX,MY,1320,864);g.save();g.globalAlpha=k;g.translate(0,(1-k)*60);card(DX,DY,DW,BTY+84+24-DY,26,'#fff',.4);thumb(DX+40,DY+36,DW-80,330,2);
 const pt=seg(t,Tw,Tw+2.4),pw=t>Tw;if(pw){g.save();thumb(DX+40,DY+36,DW-80,330,Math.min(2,Math.floor(pt*3)));rr(DX+40,DY+356,DW-80,10,3,'rgba(255,255,255,.6)');rr(DX+40,DY+356,(DW-80)*pt,10,3,C.red);g.restore()}else{g.beginPath();g.arc(1110,DY+200,46,0,TAU);g.fillStyle='rgba(15,20,24,.78)';g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(1096,DY+176);g.lineTo(1134,DY+200);g.lineTo(1096,DY+224);g.fill()}
 txt(DX+40,DY+418,'Why Is There No Bridge from Europe to Africa?',27,{w:700});txt(DX+40,DY+460,'Only you can see this video',23,{c:C.mut});
 const sel=t>Tw&&t<Tw+.18?4:0;rr(1010+sel/2,BTY+sel/2,190-sel,84-sel,16,C.side,C.line,3);txt(1105,BTY+53,'Watch',30,{w:650,al:'center'});const hov=t>Td-.1&&t<TH+.3;rr(1220,BTY,200,84,16,C.blue);if(hov){g.strokeStyle=C.blueL;g.lineWidth=7;g.beginPath();g.roundRect(1213,BTY-7,214,98,21);g.stroke()}txt(1320,BTY+53,'Publish',30,{w:650,c:'#fff',al:'center'});
 g.restore();const q=eo(seg(t,TH+.1,TH+.45));if(q>0){g.save();g.globalAlpha=q;g.translate(0,(1-q)*40);card(DX,ibY+38,DW,80,20,'#fff',.4);const n=Math.floor(inputLine.length*seg(t,it0,it1)),x=n?DX+30+txt(DX+30,ibY+88,inputLine.slice(0,n),30):DX+30;if(!n)txt(DX+30,ibY+88,'Ask for a change',30,{c:'#B4B8BD'});if(t*2%1<.6||t<it1)rr(x+4,ibY+59,3,36,1,C.ink);g.restore()}}
const steps=['Idea','Sources','Script','Voice','Map','Edit','Publish'],TT=[0,TB,TC,TD,TE,TF,TG];
// ---- sounds
for(let q=.5;q<2.35;q+=.075)E(q+hash(q)*.02,'key');for(let q=tw0;q<tw1;q+=.062)E(q,'key',{g:.45});for(let q=it0;q<it1;q+=.072)E(q+hash(q)*.02,'key');
TT.slice(1).forEach(t=>E(t,'wipe'));E(3.3,'born');E(w('m3','wide'),'mark');E(w('m3','deep'),'mark',{n:2});E(Tstop,'stop');E(Tsrc,'notify');E(Tmi,'mark');E(Twr-.05,'strike');E(Tok,'stomp');E(Tok+.15,'good');E(T14,'line');E(T900,'depth',{d:.8});cuts.forEach((c,i)=>E(c,'snap',{n:i}));E(Tvid+.15,'good');E(Tnot+.05,'lift');E(Td,'mark');
const Tflop=it1+.55;E(it1+.15,'mark',{n:4});E(Tflop+.2,'flop');E(Tflop+.55,'snap');
function draw(t){let [cxx,cy,z]=cam(t);cxx=clamp(cxx,960/z,1920-960/z);cy=clamp(cy,540/z,1080-540/z);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.save();g.translate(960,540);g.scale(z,z);g.translate(-cxx,-cy);
 g.imageSmoothingQuality='high';g.drawImage(wp,0,0);g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=70;g.shadowOffsetY=26;rr(X0,Y0,WW,HH,20,C.pane);g.restore();
 g.save();g.beginPath();g.roundRect(X0,Y0,WW,HH,20);g.clip();g.fillStyle=C.pane;g.fillRect(X0,Y0,WW,HH);const m=mpos(t);
 let k=0;while(k<6&&t>=TT[k+1]+.13)k++;g.save();g.beginPath();g.rect(MX,MY,1320,864);g.clip();
 if(k==0)empty(t);else if(k==1)sources(t,m);else if(k==2)script(t);else if(k==3)voice(t);else if(k==4){mapPic(t);const h=(1-eio(seg(t,Tup,Tup+.55)))*430;if(h<430)section(t,h)}else if(k==5)edit(t);else{edit(TG);publish(t)}
 // pixel wipe
 for(let i=1;i<6;i++){const u=(t-TT[i]+.05)/.36;if(u>0&&u<1)for(let a=0;a<22;a++)for(let b=0;b<15;b++){const d=a/22*.5+hash(a*17+b*3.1)*.12;if(u>d&&u<d+.38){g.fillStyle=hash(a*7.7+b)<.12?C.mag:'#EFEDE7';g.fillRect(MX+a*60,MY+b*60,61,61)}}}
 g.restore();
 g.fillStyle=C.side;g.fillRect(X0,Y0,WW,56);g.fillRect(X0,Y0,300,HH);g.fillStyle=C.line;g.fillRect(X0,MY-2,WW,2);g.fillRect(MX-2,MY,2,HH);['#EC6A5E','#F4BF4F','#61C554'].forEach((c,i)=>{g.beginPath();g.arc(X0+34+i*30,Y0+28,9,0,TAU);g.fillStyle=c;g.fill()});txt(960,Y0+37,'Video desk',22,{w:600,al:'center',c:C.mut});
 steps.forEach((q,i)=>{const y=190+i*72,on=i==k,dn=i<k;if(on)rr(X0+18,y-40,264,60,12,'#fff',C.line);g.beginPath();g.arc(X0+52,y-10,14,0,TAU);g.lineWidth=3;if(dn){g.fillStyle=C.grn;g.fill();tick(X0+52,y-10,17,'#fff')}else{g.strokeStyle=on?C.blue:'#C4C2BB';g.stroke();if(on){g.beginPath();g.arc(X0+52,y-10,6,0,TAU);g.fillStyle=C.blue;g.fill()}}txt(X0+84,y,q,26,{w:on?650:500,c:on||dn?C.ink:C.mut})});
 // spotlight while the wrong number is on trial
 const sp=ss(seg(t,Tstop,Tstop+.3))*(1-ss(seg(t,Tok-.1,Tok+.25)));if(sp>0){g.fillStyle=`rgba(20,22,30,${.74*sp})`;const y0=346;g.beginPath();g.rect(0,0,1920,1080);g.roundRect(488,y0,1244,lerp(156,326,eo(seg(t,Tsrc,Tsrc+.35))),30);g.fill('evenodd')}
 g.restore();
 // mascot
 if(t>=3.3){let o={p:8,...m};const bl=(t*.37%1)<.035||(t*.23+.4)%1<.02;o.eye=m.d>0?'right':m.d<0?'left':'mid';const br=m.run==null&&!m.air?.12*Math.max(0,Math.sin(t*TAU*100/60/2)):0;o.sq=(o.sq||0)+br;
  if(t<3.95)o.p=lerp(4.4,8,seg(t,3.3,3.8));
  if(t>4&&t<5.2){o.arm='wave';o.wv=Math.floor(t*7)%2*.8;o.eye='happy'}
  if(t>tw1&&t<Tstop){o.arm='up';o.eye='happy';o.clap=.6*Math.abs(Math.sin((t-tw1)*9))}
  if(t>=Tstop&&t<Tstop+1.9){o.eye='wide';o.clap=.7}
  if(t>=Tstop+1.9&&t<Tnum)o.eye=t<Twr?'down':'left';if(t>Twr&&t<Twr+.6)o.eye='shut';
  if(t>=Tok&&t<TD)o.eye='happy';
  if(t>TE&&t<T14-.25)o.eye='down';if(t>Tup+.62&&t<TF){o.eye=t>T900?'wide':'right';if(t>T900){o.eye='wide';o.arm='up';o.clap=.8;m.x+=Math.round(Math.sin(t*38))*2;o.x=m.x}}
  if(k==5){const c=cuts.map(q=>t-q).filter(q=>q>-.3&&q<.25)[0];o.clap=c==null?0:c<0?ss((c+.3)/.18)*1:Math.max(0,1-c/.045);o.eye=c!=null&&c<0?'wide':'happy';if(t>Tvid){o.arm='up';o.eye='happy'}}
  if(t>TG+.55&&t<Tnot){o.eye='down';o.clap=.8*seg(t,TG+.6,TG+.8);o.sq+=.5*seg(t,TG+.7,Tnot)}
  if(m.held){o.eye='wide';o.arm='up';o.rot=.16*Math.sin((t-Tnot)*11);o.clap=.5}
  if(t>Tnot+1.35&&t<it0)o.eye=t<Tw?'left':t<TH?'right':'down';if(t>=it0)o.eye='down';if(t>it1+.1)o.eye='wide';
  if(bl&&o.eye=='mid')o.eye='shut';
  let X=m.x,Y=m.y;if(t>Tflop){const u=eo(0)+Math.pow(seg(t,Tflop,Tflop+.22),2);o.rot=-Math.PI/2*u;X+=30*u;o.sq=0;o.eye='x';o.clap=t<Tflop+.55?.6:0;o.arm=u>=1?'up':'down';Y-=48*u}
  if(k==6||t<TT[6])bot(X,Y,o);
  bang(xn+490,ny-128,6,seg(t,Tstop+.45,Tstop+.55)*(1-seg(t,Tstop+1.7,Tstop+1.9)));bang(dlgL+0,DY-118,6,seg(t,it1+.12,it1+.2)*(1-seg(t,Tflop-.1,Tflop)));
  const lj=V.filter(v=>(v[3]=='jump'||v[3]=='fall')&&v[0]<=t).pop();if(lj&&lj[0]<Tstop-3|| lj&&lj[0]>Tstop)dust(lj[1],lj[2],(t-lj[0])/.35);if(t>Tflop+.2)dust(dlgL-30,DY,(t-Tflop-.2)/.45)}
 // cursor
 const hide=t>5.4&&t<TG+.1||t>TH+1;if(!hide){const c=cur(t),p=clicks.some(q=>t>=q-.06&&t<q+.12);cursor(c[0],c[1],p?.86:1);for(const q of clicks){const u=seg(t,q,q+.4);if(u>0&&u<1){g.beginPath();g.arc(c[0],c[1],8+34*u,0,TAU);g.strokeStyle=`rgba(47,107,230,${.7*(1-u)})`;g.lineWidth=4;g.stroke()}}}
 g.restore();
 // caption pill (screen space)
 const c=sub(t);if(c){const W=mw(c.s,36,{w:600})+76;g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.shadowOffsetY=6;rr(960-W/2,968,W,72,36,'rgba(22,25,31,.92)');g.restore();txt(960,1017,c.s,36,{w:600,c:'#fff',al:'center'})}
}
return{draw,ev}}
