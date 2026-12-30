import {Iso,PAL,tri,mix,hex,pin,inset,haloText,clamp,lerp,seg,ss,eo,eio,back,hash,C30,TAU} from './engine.js';
export default ({g,w,s,e,dur,sub})=>{
const iso=new Iso(g),ev=[],BG='#EFE9DC',INK=PAL.ink;
const CONC=tri('#C9C1B1'),SEA=tri('#2F7FA8'),LAKE=tri('#3FA7B8'),LAND=tri('#6FA05A'),LAND2=tri('#5C8C4C'),ROCK=tri('#A98A66'),GATE=tri('#7A4B8C'),SOIL=tri('#8A6A4C'),RED=tri('#D8472F'),WHITE=tri('#F4EFE4'),DK=tri('#39414F');
const tStairs=w('p1','stairs'),t2=s('p2')-.25,t3=s('p3'),tClose=w('p3','closes'),tRun=w('p3','water')-.1,tUp=w('p3','floats')-.2,t4=s('p4'),tg=w('p4','gravity'),t5=s('p5'),tAcr=w('p5','across'),tDn=w('p5','then'),t6=s('p6'),t200=w('p6','hundred')-.3,tPool=w('p6','eighty')-.35,t7=s('p7'),tPl=t200+.5,tRain=w('p7','only')-.35,t8=s('p8')-.1,tWait=w('p8','wait')-.1;
// world runs along -y (up-right). step H, chamber length D, half width HW
const H=2.6,D=11,HW=3.2,Y0=30; // chamber i: y from Y0-D*(i+1) to Y0-D*i ; sea y>Y0
const LY1=Y0-3*D,LY0=LY1-26; // lake
// levels of water in chamber i (up side) over time; lake level 3H
const lakeDrop=t=>1.5*ss(seg(t,t8-.2,tWait+1.2))*1;
const filling=(t)=>[[tRun,tUp+1.6],[t5-.05,t5+.75],[t5+1.05,t5+1.75]];
const lv=(i,t)=>{const f=filling(t)[i];return (i+ss(seg(t,f[0],f[1])))*H};
// ship y along the path
const cy=i=>Y0-D*(i+.5);const LX=(LY0+LY1)/2;
const shipY=t=>{const K=[[0,Y0+16],[t2-.2,Y0+11],[t3,Y0+9],[t3+1.7,cy(0)],[t4+1.7,cy(0)],[t5-.1,cy(1)+0],[t5+.75,cy(1)],[t5+1.1,cy(2)],[t5+1.75,cy(2)],[tAcr+1.1,LX],[tDn,LY0+4],[tDn+.55,LY0-D*.5],[tDn+1.0,LY0-D*1.5],[tDn+1.5,LY0-D*2.5],[t6+.2,LY0-D*3-9]];
 for(let i=0;i<K.length-1;i++)if(t<K[i+1][0])return lerp(K[i][1],K[i+1][1],t<K[0][0]?0:ss(seg(t,K[i][0],K[i+1][0])));return K.at(-1)[1]};
const shipZ=t=>{const y=shipY(t);if(y>Y0-2)return 0;if(y>LY1){const i=clamp(Math.floor((Y0-y)/D),0,2);const z=lv(i,t);return i&&(Y0-D*i-y)<2?Math.max(lv(i-1,t),0)+0*z||z:z}if(y>LY0)return 3*H;const q=(LY0-y)/D;return Math.max(0,3*H-H*ss(seg(q,.15,.9))-H*ss(seg(q,1.15,1.9))-H*ss(seg(q,2.15,2.9)))};
ev.push({t:.4,type:'horn'},{t:tClose,type:'gate'},{t:tRun,type:'water',d:tUp+1.6-tRun},{t:tUp+.6,type:'rise',d:1},{t:tg,type:'icon',n:4},{t:t5,type:'water',d:.8},{t:t5+1.05,type:'water',d:.8},{t:t5,type:'icon',n:0},{t:t5+.75,type:'icon',n:2},{t:t5+1.6,type:'icon',n:4},{t:tDn,type:'icon',n:4},{t:tDn+.5,type:'icon',n:2},{t:tDn+1,type:'icon',n:0},{t:tRain,type:'rain',d:1.9},{t:tWait,type:'horn',lo:1},{t:tWait+1,type:'horn',lo:1,g:.6},{t:t6-.2,type:'air'},{t:t7-.25,type:'air'},{t:t2+.2,type:'pin'},{t:t200,type:'water',d:1.6});
for(let i=0;i<80;i+=2)ev.push({t:tPl+i*.021,type:'icon',n:i%8,g:.45});
// trees
const trees=[...Array(70)].map((_,i)=>({a:hash(i),b:hash(i+50),c:hash(i+99)}));
const tree=(x,y,z,k)=>{iso.cyl(x,y,z,.12*k,.5*k,SOIL,{n:6});iso.cone(x,y,z+.4*k,.62*k,1.5*k,LAND2,{n:7})};
const B=(x,y,z,a,b,c,t3,o)=>iso.boxNow(x,y,z,a,b,c,t3,o);
function ship(y,z,o={}){iso.push(o.x||0,y,z,0,o.s||1);const n=[[-1.5,4.2],[1.5,4.2],[1.5,-3.2],[.75,-4.6],[0,-5],[-.75,-4.6],[-1.5,-3.2]];
 iso.prismNow(n,-.55,.55,tri('#8E2C22'),{});iso.prismNow(n,0,.95,RED,{});const cl=['#E9BE5C','#3C7FB1','#F4EFE4','#5E8C4A','#D9A53A','#B35A3A'];
 for(let j=0;j<5;j++)for(const x of [-1.25,-.4,.45]){const yy=-3.1+j*1.12,h=1+((j*3+Math.round(x*2))&1)*.45;B(x,yy,.95,.78,1,h,tri(cl[(j*2+Math.round(x+2))%6]))}
 B(-1.2,2.7,.95,2.4,1.1,2.1,WHITE);B(-1.35,2.6,3.05,2.7,1.2,.3,DK);B(-.35,3.2,3.3,.7,.6,.8,tri('#D9A53A'));iso.pop()}
// scene, painted far -> near along y. o: {t, lake, down}
function scene(t){const lk=3*H-lakeDrop(t),sy=shipY(t),sz=shipZ(t)-(sy<LY1&&sy>LY0?lakeDrop(t):0);let done=false;const put=y=>{if(!done&&sy-1>=y-1e9&&y<=sy+4.4&&0){}};
 const segs=[];const add=(near,fn)=>segs.push([near,fn]);
 const base=-3;
 // far sea + down locks
 add(LY0-3*D,()=>{B(-13,LY0-3*D-30,base,26,30,-base,SEA);waves(t,-13,13,LY0-3*D-30,LY0-3*D,0)});
 for(let i=2;i>=0;i--){const y1=LY0-D*i,y0=y1-D,q=(LY0-sy)/D;const z=(3-i)*H-H*ss(seg(q,i+.15,i+.9))*(t>t6+3?0:1);add(y1,()=>chamber(y0,y1,z,(3-i)*H,t,false,i))}
 add(LY1,()=>{lake(t,lk)});
 for(let i=2;i>=0;i--){const y1=Y0-D*i,y0=y1-D;add(y1,()=>chamber(y0,y1,lv(i,t),(i+1)*H,t,true,i))}
 add(Y0+34,()=>{B(-13,Y0,base,26,34,-base,SEA);waves(t,-13,13,Y0,Y0+34,0);
  for(const x of [-13,HW+.8])for(let k=0;k<1;k++)B(x,Y0-0,-0,13-HW-.8,3.5,.5,LAND)});
 for(const [near,fn] of segs){fn();if(!done&&sy+3.4<=near+.01){ship(sy,sz);if(Math.abs(shipY(t+.1)-shipY(t-.1))>.25&&(sy>Y0||sy<LY1-3))wake(t,sy,sz);done=true}}
 if(!done){ship(sy,sz)}
}
const waves=(t,x0,x1,y0,y1,z)=>{for(let i=0;i<26;i++){const x=lerp(x0+1,x1-3,hash(i*3.1)),y=lerp(y0+1,y1-1,((hash(i*7.7)+t*.012)%1)),l=1+hash(i)*1.4;if(Math.abs(x)<2.4)continue;iso.line3([[x,y,z],[x+l,y,z]],'#BFE0EA',2,{now:1,a:.7})}};
const wake=(t,y,z)=>{const y2=y+4.6;for(const k of [-1,1])for(let j=0;j<3;j++)iso.line3([[k*(1.6+j*.5),y2+j*1.1,z+.02],[k*(1.9+j*.5),y2+j*1.1+.9,z+.02]],'#EAF6F8',3,{now:1,a:.8-.2*j})};
function chamber(y0,y1,z,top,t,up,i){const L=y1-y0,wl=top+.7;
 // hill behind (-x), stepped
 for(let k=0;k<3;k++)B(-13,y0,-3,13-HW-.8-k*0,L,3+top*.6+.4+(2-k)*0,LAND);
 const th=top*.6+.4;for(let k=0;k<5;k++){const q=trees[(i*7+k+(up?0:30))%70];const x=-12+q.a*7,y=y0+1+q.b*(L-2);iso.push(0,0,0);treeNow(x,y,th,1.2+q.c*.7);iso.pop()}
 // far wall
 B(-HW-.8,y0,-3,.8,L,3+wl,CONC);
 // floor + water (section face visible on +x)
 B(-HW,y0,-3,2*HW,L,3+Math.max(0,top-2*H)+0,CONC);
 B(-HW,y0,Math.max(0,top-2*H),2*HW,L,z-Math.max(0,top-2*H)+.001,LAKE);
 // upper gate at y0 (far end), painted above water: two leaves
 // near sill gate at y1 is drawn after so it stands in front
 const gt=up?gateUp(i,t):gateDn(i,t);if(gt>0){const gw=HW*gt;B(-HW,y1-.45,Math.max(-1,top-2*H),gw,.45,wl-Math.max(-1,top-2*H)+.1,GATE);B(HW-gw,y1-.45,Math.max(-1,top-2*H),gw,.45,wl-Math.max(-1,top-2*H)+.1,GATE)}
 // cut wall: low near curb with hatch colour
 B(HW,y0,-3,.5,L,3+Math.max(0,top-2*H)+.25,CONC)}
const treeNow=(x,y,z,k)=>{B(x-.12*k,y-.12*k,z,.24*k,.24*k,.5*k,SOIL);iso.coneNow(x,y,z+.45*k,.7*k,1.7*k,LAND2,{n:7})};
const gateUp=(i,t)=>{const closed=1,sy=shipY(t);const y1=Y0-D*i;const c=[[t3+.5,tClose-.05],[t4+1.75,t5-.1],[t5+.78,t5+1.1]][i]; // open window
 return i==0?1-ss(seg(t,0,.1))+ss(seg(t,tClose-.25,tClose+.35))*1:1-ss(seg(t,c[0]-.05,c[0]+.2))*(1-ss(seg(t,c[1]-.05,c[1]+.25)))};
const gateDn=(i,t)=>{const y1=LY0-D*i,d=Math.abs(shipY(t)-y1);return ss(seg(d,5,8))};
function lake(t,lk){const x0=-13,wd=26;
 B(x0,LY0,-3,wd,26,3+3*H-1.8,SOIL);B(-10.5,LY0,3*H-1.8,21,26,lk-(3*H-1.8),LAKE);
 // banks
 B(x0,LY0,3*H-1.8,2.6,26,2.6,LAND);if(1){}
 waves(t,-10,10,LY0,LY1,lk);
 for(let k=0;k<9;k++){const q=trees[40+k];treeNow(-12.6+q.a*1.6,LY0+2+k*2.7,3*H+.8,1.2+q.c*.8)}
 // dam lip each side of the locks
 for(const y of [LY0,LY1-.8])for(const [a,b] of [[-13,13-HW-.8],[HW+.5,13-HW-.5]])B(a,y,-3,b,.8,3+3*H+.7,CONC);
 // island
 iso.push(0,0,0);B(5.6,LX-3,lk,2.8,4,.5,LAND);treeNow(6.6,LX-1.5,lk+.5,1.3);treeNow(7.6,LX-.2,lk+.5,1);iso.pop();
 }
// camera keys t,[x,y,z,k]
const CAM=[[0,[0,Y0+13,1,42]],[1.7,[0,Y0+6,3,33]],[t2-.15,[0,Y0-10,3,20]],[t2+.5,[0,LX+10,4,18.5]],[t3-.1,[0,LX+14,4,19]],[t3+1.4,[0,cy(0)+2,1.6,50]],[t4+1.4,[0,cy(0)-1,2.6,54]],[t5-.1,[0,cy(1),4,40]],[t5+1.7,[0,cy(2),6.5,36]],[tAcr+.7,[0,LX,7,24]],[tDn+.1,[0,LY0-8,5,24]],[t6-.2,[0,LY0-22,3,24]],[t6+.8,[12,LY0-30,2,21]],[tPool-.5,[12,LY0-31,2,20]],[t7-.6,[12,LY0-31,2,20]],[t7+.6,[0,LX+4,6,23]],[tRain+.6,[0,LX+3,6,24]],[t8,[0,LX+4,6,24]],[tWait+1,[0,Y0-6,4,16.5]],[dur,[0,Y0-5,4,16]]];
const camv=(t,k)=>{if(t<=0)return CAM[0][1][k];for(let i=0;i<CAM.length-1;i++){const [a,A]=CAM[i],[b,Bv]=CAM[i+1];if(t<b){const u=ss(seg(t,a,b));return k==3?Math.exp(lerp(Math.log(A[3]),Math.log(Bv[3]),u)):lerp(A[k],Bv[k],u)}}return CAM.at(-1)[1][k]};
const fade=(t,a,b)=>1-seg(t,b-.25,b);
function arrow(x,y,dir,a,c='#2F7FA8'){if(a<=0)return;g.save();g.globalAlpha=a;g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';for(const [lw,cc] of [[18,'#FBF4E6'],[9,c]]){g.lineWidth=lw;g.strokeStyle=cc;g.beginPath();g.moveTo(x,y-dir*34);g.lineTo(x,y+dir*34);g.moveTo(x-20,y+dir*14);g.lineTo(x,y+dir*34);g.lineTo(x+20,y+dir*14);g.stroke()}g.restore()}
function draw(t){g.setTransform(1,0,0,1,0,0);g.fillStyle=BG;g.fillRect(0,0,1920,1080);
 iso.cam={x:camv(t,0),y:camv(t,1),z:camv(t,2),k:camv(t,3)};
 // lattice
 g.fillStyle='#D9D0BE';{const k=iso.cam.k*3,ox=iso.P(0,0,-3);for(let i=-40;i<40;i++)for(let j=-40;j<40;j++){const x=ox[0]+(i-j)*C30*k,y=ox[1]+(i+j)*.5*k;if(x>0&&x<1920&&y>0&&y<1080)g.fillRect(x-1.5,y-1.5,3,3)}}
 scene(t);
 // queue of waiting ships
 if(t>t8){for(let i=0;i<3;i++){const u=eo(seg(t,t8+.2+i*.35,t8+1.5+i*.35));if(u>0)ship(Y0+7+i*11.5+(1-u)*30,0,{x:0})}}
 // rain
 if(t>tRain-.1&&t<t8+.5){const A=seg(t,tRain-.1,tRain+.2)*(1-seg(t,t8-.2,t8+.3));const c0=iso.P(0,LX,3*H+13);g.save();g.globalAlpha=A;for(let i=0;i<90;i++){const x=c0[0]+(hash(i)-.5)*760,y0=c0[1]+20+((hash(i*2.2)+t*1.7)%1)*430;g.strokeStyle='#3C7FB1';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x,y0);g.lineTo(x-7,y0+28);g.stroke()}
  for(const [dx,dy,r,c] of [[-240,20,90,2],[230,24,96,2],[-110,-20,130,1],[90,-34,146,1],[0,20,120,0],[-190,30,80,0],[190,34,84,0]]){g.fillStyle=['#C9D3DB','#AEBBC6','#8D9CAA'][c];g.beginPath();g.ellipse(c0[0]+dx,c0[1]+dy,r*(.6+.4*back(seg(t,tRain-.1,tRain+.3))),r*.62,0,0,TAU);g.fill()}g.restore()}
 // labels
 const P=(x,y,z)=>iso.P(x,y,z);
 if(t<t2+.2)title(t,.25,t2+.15,'THE WATER STAIRS','PANAMA CANAL');
 if(t>t2+.1&&t<t3+.3){pin(iso,-6,LX,3*H,{title:'GATUN LAKE',num:'26',unit:'METERS UP',ns:84,ts:34,dir:-1,up:200,len:70,a:seg(t,t2+.15,t2+1),fade:fade(t,0,t3+.3)});pin(iso,9,Y0+12,0,{title:'OCEAN',num:'0',unit:'METERS',ns:84,ts:34,dir:1,up:-120,len:60,a:seg(t,t2+.5,t2+1.3),fade:fade(t,0,t3+.3)})}
 if(t>tRun-.1&&t<t4+.3){const f=fade(t,0,t4+.2);const a=P(0,cy(1)+0,lv(1,t)+H);arrow(P(HW+1.5,cy(0)-3,0)[0]+40,P(HW+1.5,cy(0)-3,lv(0,t))[1]+30,-1,seg(t,tUp-.1,tUp+.2)*f,'#D8472F');
  pin(iso,-HW,cy(0)-2,H+.7,{title:'WATER FROM THE LAKE',ts:36,dir:-1,up:190,len:60,a:seg(t,tRun,tRun+.7),fade:f});
  pipeFlow(t,f)}
 if(t>t4-.05&&t<t5+.1){const f=fade(t,0,t5+.1);center(t,t4,f,['NO PUMPS',t>tg-.1?'JUST GRAVITY':''],1230,735)}
 if(t>t5-.1&&t<t6){for(const [i,tt] of [[0,t5+.0],[1,t5+.75],[2,t5+1.6]])step(P(-HW-.8,cy(i),(i+1)*H+.7),i+1,t,tt,fade(t,0,tAcr+.9));for(const [i,tt] of [[0,tDn+.2],[1,tDn+.7],[2,tDn+1.2]])step(P(-HW-.8,LY0-D*(i+.5),(3-i)*H+.7),3-i,t,tt,fade(t,0,t6-.05))}
 if(t>t6&&t<t7){const f=fade(t,0,t7-.05),u=eo(seg(t,t200,t200+1.4));
  g.save();g.globalAlpha=f*seg(t,t200-.1,t200+.2);card(1010,90,800,790);haloText(g,Math.round(200*u)+'',1060,235,{font:'400 150px Jost',halo:false,color:'#1F6A92'});g.font='400 150px Jost';haloText(g,'MILLION LITERS',1345,175,{font:'600 40px Jost',track:3,halo:false});haloText(g,'fresh water, per trip',1345,230,{font:'400 38px Jost',halo:false});
  for(let i=0;i<80;i++){const q=back(seg(t,tPl+i*.021,tPl+i*.021+.25));if(q<=0)continue;const c=i%10,r=i/10|0;pool(1098+c*70,335+r*58,q)}
  if(t>tPool)haloText(g,'= 80 OLYMPIC POOLS',1060,840,{font:'600 44px Jost',track:3,halo:false});g.restore();}
 if(t>tWait-.1)pin(iso,10.5,LX+4,3*H-lakeDrop(t),{title:'LESS WATER',num:'FEWER TRIPS',ns:56,ts:34,dir:-1,up:-330,len:60,a:seg(t,tWait,tWait+.8)});
 const c=sub(t);if(c){g.font='500 42px Jost';const wd=g.measureText(c.s).width+130,x=960-wd/2,y=946;g.fillStyle='#FBF4E6';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.roundRect(x,y,wd,78,8);g.fill();g.stroke();cube(x+44,y+42,17);g.fillStyle=INK;g.textAlign='left';g.fillText(c.s,x+88,y+54)}
}
const cube=(x,y,r)=>{const f=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(x+q[0]*r,y+q[1]*r):g.moveTo(x+q[0]*r,y+q[1]*r));g.fill()};f([[0,-1],[.87,-.5],[0,0],[-.87,-.5]],LAKE[0]);f([[-.87,-.5],[0,0],[0,1],[-.87,.5]],LAKE[1]);f([[.87,-.5],[0,0],[0,1],[.87,.5]],LAKE[2])};
const pool=(x,y,q)=>{g.save();g.translate(x,y);g.scale(q,q);const p=(a,b,z)=>[(a-b)*C30,(a+b)*.5-z];const f=(l,c)=>{g.fillStyle=c;g.beginPath();l.forEach((v,i)=>{const s=p(...v);i?g.lineTo(...s):g.moveTo(...s)});g.closePath();g.fill()};const X=42,Y=22;f([[0,Y,0],[X,Y,0],[X,Y,9],[0,Y,9]],CONC[1]);f([[X,0,0],[X,Y,0],[X,Y,9],[X,0,9]],CONC[2]);f([[0,0,9],[X,0,9],[X,Y,9],[0,Y,9]],CONC[0]);f([[3,3,9],[X-3,3,9],[X-3,Y-3,9],[3,Y-3,9]],LAKE[1]);for(const k of [8,14]){g.strokeStyle='#D7F0F2';g.lineWidth=1.5;g.beginPath();g.moveTo(...p(4,k,9));g.lineTo(...p(X-4,k,9));g.stroke()}g.restore()};
const card=(x,y,a,b)=>{g.fillStyle='rgba(46,37,34,.13)';g.beginPath();g.roundRect(x+10,y+12,a,b,10);g.fill();g.fillStyle='#FBF4E6';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.roundRect(x,y,a,b,10);g.fill();g.stroke()};
const title=(t,a,b,h,k)=>{const q=eo(seg(t,a,a+.6)),f=1-seg(t,b-.3,b);g.save();g.globalAlpha=f;g.beginPath();g.rect(100,60,1200*q,260);g.clip();haloText(g,k,110,120,{font:'500 40px Jost',track:8});haloText(g,h,104,222,{font:'600 104px Jost',track:5,hw:12});g.restore()};
const center=(t,a,f,l,x,y)=>{l.forEach((q,i)=>{if(!q)return;const u=i?eo(seg(t,tg-.1,tg+.3)):eo(seg(t,a,a+.4));g.save();g.globalAlpha=f*u;haloText(g,q,x,y+i*92+(1-u)*24,{font:'600 78px Jost',track:4,hw:12,color:i?'#1F6A92':INK});g.restore()})};
const step=(p,n,t,a,f)=>{const q=back(seg(t,a,a+.35),2.4);if(q<=0)return;g.save();g.globalAlpha=f;g.translate(p[0]-6,p[1]-54);g.scale(q,q);g.fillStyle='#FBF4E6';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(0,0,38,0,TAU);g.fill();g.stroke();g.fillStyle=INK;g.font='600 48px Jost';g.textAlign='center';g.fillText(n,0,17);g.restore()};
function pipeFlow(t,f){const a=f*seg(t,tRun,tRun+.2)*(1-seg(t,tUp+1.6,tUp+1.9));if(a<=0)return;for(let i=0;i<10;i++){const u=(i/10+t*.9)%1;const p=iso.P(HW+.02,lerp(cy(1)+2,cy(0)-3,u),lerp(H+1,.2,ss(u))-.0);g.globalAlpha=a*Math.sin(u*Math.PI);g.fillStyle='#EAF6F8';g.beginPath();g.arc(p[0],p[1],9,0,TAU);g.fill()}g.globalAlpha=1}
return{draw,ev}}
