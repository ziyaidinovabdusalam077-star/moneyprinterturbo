// The vertical "screen recording" kit: one app window, a pixel mascot that stands on real edges, a cursor, one camera. 1080x1920.
import {clamp,lerp,seg,ss,eio,eo,back,hash,track,TAU} from '/core/lib.js';
export const C={ink:'#1E2329',mut:'#7B828B',line:'#E3E2DD',pane:'#FBFAF7',side:'#F1EFEA',blue:'#2F6BE6',blueL:'#DCE7FC',red:'#D93025',redL:'#FBE3E0',grn:'#1E8E4E',grnL:'#DDF3E4',mag:'#F0379A',magD:'#B81F71',blk:'#17171C',yel:'#FFE88A'};
export const WX=50,WY=190,WW=980,WH=1450,PY=340; // window, top of the pane
export function kit(g,sub,hero='clap'){
const txt=(x,y,t,z,o={})=>{g.save();g.globalAlpha*=o.a??1;g.font=`${o.w||500} ${z}px ${o.m?'JBM':'Inter'}`;g.letterSpacing=(o.ls??(o.m?0:-.02*z))+'px';g.fillStyle=o.c||C.ink;g.textAlign=o.al||'left';g.fillText(t,x,y);const q=g.measureText(t).width;g.restore();return q};
const mw=(t,z,o={})=>{g.save();g.font=`${o.w||500} ${z}px ${o.m?'JBM':'Inter'}`;g.letterSpacing=(o.ls??(o.m?0:-.02*z))+'px';const q=g.measureText(t).width;g.restore();return q};
const rr=(x,y,W,H,r,f,st,lw=2)=>{g.beginPath();g.roundRect(x,y,W,H,r);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}};
const card=(x,y,W,H,r=20,f='#fff',sh=.12)=>{g.save();g.shadowColor=`rgba(25,25,40,${Math.min(.5,sh*1.7)})`;g.shadowBlur=36;g.shadowOffsetY=13;rr(x,y,W,H,r,f);g.restore();rr(x,y,W,H,r,null,C.line)};
const tick=(x,y,z,c,k=1)=>{g.save();g.strokeStyle=c;g.lineWidth=z*.16;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-z*.35,y);g.lineTo(x-z*.35+z*.25*Math.min(1,k*3),y+z*.25*Math.min(1,k*3));if(k>.33)g.lineTo(lerp(x-z*.1,x+z*.4,(k-.33)/.67),lerp(y+z*.25,y-z*.3,(k-.33)/.67));g.stroke();g.restore()};
const cross=(x,y,z,c,k=1)=>{if(k<=0)return;g.save();g.strokeStyle=c;g.lineWidth=z*.2;g.lineCap='round';const r=z*.32,a=clamp(k*2),b=clamp(k*2-1);g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x-r+2*r*a,y-r+2*r*a);if(b>0){g.moveTo(x+r,y-r);g.lineTo(x+r-2*r*b,y-r+2*r*b)}g.stroke();g.restore()};
function bot(x,y,o={}){if((o.hero||hero)=='clawd')return clawd(x,y,o);const p=o.p||9,sn=v=>Math.round(v/(p/2))*(p/2);if(!o.free){x=sn(x);y=sn(y)}const M=o.c1||C.mag,D=o.c2||C.magD,q=(cx,cy,W,H,c)=>{g.fillStyle=c;g.fillRect(x+(cx-5)*p,y+cy*p,W*p+.3,H*p+.3)};
 g.save();if(o.rot){g.translate(x,y);g.rotate(o.rot);g.translate(-x,-y)}
 const sq=o.sq||0,ph=o.run!=null?Math.floor(o.run)%2:-1,b0=-2+sq+(ph==1?-.5:0),top=b0-6+sq*.5;
 if(o.air){q(1.5,b0,2,1,D);q(6.5,b0,2,1,D)}else{q(1.5+(ph==0?-1:0),b0,2,-b0-(ph==1?.5:0),D);q(6.5+(ph==0?1:0),b0,2,-b0-(ph==0?.5:0),D)}
 q(0,top,10,b0-top,M);q(0,b0-1,10,1,D);
 const A=o.arm||'down';if(A=='up'){q(-1,top-1.5,1,3,M);q(10,top-1.5,1,3,M)}else if(A=='wave'){q(-1,top+2,1,2,M);q(10,top-1.5+(o.wv||0),1,3,M)}else{q(-1,top+2,1,2.5,M);q(10,top+2,1,2.5,M)}
 const ey=o.eye||'mid',dx={left:-1,right:1}[ey]||0,dy={down:1,up:-1}[ey]||0;
 for(const k of [2,6]){if(ey=='shut')q(k,top+2.5,2,1,C.blk);else if(ey=='happy'){q(k,top+2.5,.5,1,C.blk);q(k+.5,top+2,1,.5,C.blk);q(k+1.5,top+2.5,.5,1,C.blk)}else if(ey=='x'){for(const [a,b] of [[0,1.5],[1.3,1.5],[.65,2.15],[0,2.8],[1.3,2.8]])q(k+a,top+b,.7,.7,C.blk)}
  else{const W=ey=='wide'?2.5:2,H=ey=='wide'?3:2.5;q(k-(W-2)/2,top+1.2,W,H,'#fff');q(k+.5+dx*.5,top+1.7+dy*.5,1,1.5,C.blk)}}
 const cl=o.clap||0;for(let i=0;i<10;i++){q(i,top-1.5,1,1.5,((i+1)>>1)%2?C.blk:'#fff');q(i,top-3-Math.round(cl*i*2)/2,1,1.5,((i+3)>>1)%2?C.blk:'#fff')}g.restore()}
// Clawd, the Claude Code mascot: same proportions as the block characters of the terminal logo (16 x 10 cells, eyes 1 x 2)
function clawd(x,y,o={}){const u=(o.p||9)*1.12,sn=v=>Math.round(v/(u/2))*(u/2);if(!o.free){x=sn(x);y=sn(y)}const M=o.c1||'#D97757',q=(cx,cy,W,H,c=M)=>{g.fillStyle=c;g.fillRect(x+cx*u-.2,y+cy*u-.2,W*u+.4,H*u+.4)};g.save();if(o.rot){g.translate(x,y);g.rotate(o.rot);g.translate(-x,-y)}
 const sq=o.sq||0,ph=o.run!=null?Math.floor(o.run)%2:-1,b=-2+sq*.7+(ph==1?-.5:0),h=8-sq*.5,top=b-h;
 [-5,-3,2,4].forEach((k,i)=>{const up=o.air||(ph>=0&&i%2==ph);q(k+(o.air?(i<2?.5:-.5):0),b-.1,1,up?1.1:-b+.1)});
 q(-6,top,12,h);const A=o.arm||'down',a=(k,yy)=>q(k<0?-8:6,yy,2,2);if(A=='up'){a(-1,top);a(1,top)}else if(A=='wave'){a(-1,top+4);a(1,top+(o.wv||0))}else{a(-1,top+4);a(1,top+4)}
 const ey=o.eye||'mid',dx={left:-1,right:1}[ey]||0,dy={down:.8,up:-.8}[ey]||0,K='#17171C';for(const k of [-4,3]){const e=top+2;if(ey=='shut')q(k-.25,e+1,1.5,.6,K);else if(ey=='happy'){q(k-.5,e+.7,.7,.7,K);q(k+.15,e,.7,.8,K);q(k+.8,e+.7,.7,.7,K)}else if(ey=='x'){for(const [m,n] of [[-.4,0],[1,0],[.3,.7],[-.4,1.4],[1,1.4]])q(k+m,e+n,.7,.7,K)}else if(ey=='wide')q(k-.25,e-.4,1.5,2.8,K);else q(k+dx,e+dy,1,2,K)}
 g.restore()}
const shade=(x,y,w,a)=>{if(a<=0)return;g.save();g.translate(x,y+3);g.scale(1,.16);const q=g.createRadialGradient(0,0,0,0,0,w);q.addColorStop(0,`rgba(40,25,30,${a})`);q.addColorStop(.55,`rgba(40,25,30,${a*.55})`);q.addColorStop(1,'rgba(40,25,30,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,w,0,TAU);g.fill();g.restore()}; // soft shadow under a figure
const bang=(x,y,p,a)=>{if(a<=0)return;g.save();g.globalAlpha=Math.min(1,a);g.fillStyle=C.red;g.fillRect(x-p,y-7*p,2*p,4*p);g.fillRect(x-p,y-2*p,2*p,2*p);g.restore()};
const dust=(x,y,u)=>{if(u<=0||u>=1)return;g.fillStyle='#C9C4BA';for(const k of [-1,1])for(let i=0;i<3;i++){const z=9*(1-u);g.fillRect(x+k*(40+i*15+u*36)-z/2,y-4-i*7*u-z,z,z)}};
const cursor=(x,y,z)=>{g.save();g.translate(x,y);g.scale(z*1.5,z*1.5);g.beginPath();g.moveTo(0,0);g.lineTo(0,40);g.lineTo(9.5,31);g.lineTo(16,46);g.lineTo(23,43);g.lineTo(16.5,28.5);g.lineTo(29,28);g.closePath();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#111';g.fill();g.shadowColor='transparent';g.strokeStyle='#fff';g.lineWidth=3;g.lineJoin='round';g.stroke();g.restore()};
const head=(a,b)=>{txt(100,PY+82,a,50,{w:700,ls:-1.4});if(b)txt(980,PY+78,b,27,{m:1,c:C.mut,al:'right'})};
const pop=(x,y,k,fn)=>{if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);fn();g.restore()};
// one desk = one film. d: {name,tabs:[..],TT:[start of each tab],V,cam,cur,clicks,ev,pane(k,t,m),out(t,m),act(t,m,o),spot(t),wall:[bg,line]}
function desk(d){const E=(t,type,o={})=>d.ev.push({t,type,...o}),V=d.V;
 for(let i=1;i<V.length;i++){const k=V[i],a=V[i-1];if(k[3]=='jump'){E(a[0],'jump',{n:i%8});E(k[0],'land',{n:i%8})}if(k[3]=='fall')E(k[0],'land',{n:2});if(k[3]=='run'&&k[0]-a[0]>.25)for(let q=a[0];q<k[0]-.05;q+=.13)E(q,'step',{n:Math.round(q/.13)%2,g:.8})}
 d.clicks.forEach(t=>E(t,'mclick'));d.TT.slice(1).forEach(t=>E(t,'wipe'));
 const wp=document.createElement('canvas');wp.width=1000;wp.height=2600;{const c=wp.getContext('2d');c.scale(.5,.5);c.fillStyle=d.wall[0];c.fillRect(0,0,2000,5200);c.lineWidth=2.5;for(let i=0;i<70;i++){c.strokeStyle=i%5?'rgba(255,255,255,.09)':'rgba(255,255,255,.2)';c.beginPath();for(let a=0;a<=240;a++){const q=a/240*TAU,r=60+i*56+34*Math.sin(q*3+i*.16)+24*Math.sin(q*5-i*.21),x=1350+Math.cos(q)*r*.9,y=3500+Math.sin(q)*r*1.15;a?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.stroke()}}
 function mpos(t){let i=0;while(i<V.length-1&&t>=V[i+1][0])i++;const a=V[i],b=V[i+1];if(!b)return{x:a[1],y:a[2]};const m=b[3];let sq=0;if(a[3]=='jump'||a[3]=='fall'){const q=t-a[0];sq=q<.5?1.2*Math.exp(-q*9)*Math.cos(q*22):0}
  if(!m||m=='cut')return{x:a[1],y:a[2],sq};const u=seg(t,a[0],b[0]),dd=Math.sign(b[1]-a[1]);
  if(m=='run')return{x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u),run:t*7.7,d:dd};
  if(m=='run2'||m=='run3'||m=='glide')return{x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u)};
  if(m=='jump')return{x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u)-b[4]*4*u*(1-u),air:1,sq:-.3*Math.sin(u*Math.PI),d:dd};
  if(m=='fall')return{x:lerp(a[1],b[1],u),y:lerp(a[2],b[2],u*u),air:1};
  return{x:lerp(a[1],b[1],ss(u)),y:lerp(a[2],b[2],ss(u)),air:1,held:1}}
 const camT=track(d.cam),curT=track(d.cur);
 return function draw(t){let [cx,cy,z]=camT(t);if(d.camf)[cx,cy,z]=d.camf(t,[cx,cy,z]);
  g.setTransform(1,0,0,1,d.ox||0,0);g.globalAlpha=1;g.save();g.translate(540,860);g.scale(z,z);g.translate(-cx,-cy);g.imageSmoothingQuality='high';g.drawImage(wp,-460,-3000,2000,5200);if(d.ox)for(const x of [3080,-920]){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(wp,-460,-3000,2000,5200);g.restore()} // d.ox: a wide canvas, the film is its middle 1080 px
  
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=80;g.shadowOffsetY=30;rr(WX,WY,WW,WH,30,C.pane);g.restore();
  g.save();g.beginPath();g.roundRect(WX,WY,WW,WH,30);g.clip();const m=mpos(t);let k=0;while(k<d.TT.length-1&&t>=d.TT[k+1]+.13)k++;const tab=d.at?d.at[k]:k;
  g.save();g.beginPath();g.rect(WX,PY,WW,WH-PY+WY);g.clip();d.pane(k,t,m);
  for(let i=1;i<d.TT.length;i++){const u=(t-d.TT[i]+.05)/.36;if(u>0&&u<1)for(let a=0;a<14;a++)for(let b=0;b<19;b++){const q=b/19*.5+hash(a*17+b*3.1)*.12;if(u>q&&u<q+.38){g.fillStyle=hash(a*7.7+b)<.12?(d.speck||C.mag):'#EFEDE7';g.fillRect(WX+a*70,PY+b*70,71,71)}}}
  g.restore();
  g.fillStyle=C.side;g.fillRect(WX,WY,WW,PY-WY);g.fillStyle=C.line;g.fillRect(WX,PY-2,WW,2);['#EC6A5E','#F4BF4F','#61C554'].forEach((c,i)=>{g.beginPath();g.arc(WX+42+i*36,WY+36,11,0,TAU);g.fillStyle=c;g.fill()});txt(540,WY+46,d.name,29,{w:600,al:'center',c:C.mut});
  const n=d.tabs.length,tw=(WW-40)/n;d.tabs.forEach((q,i)=>{const x=WX+20+i*tw,on=i==tab,dn=i<tab;if(on)rr(x+3,WY+72,tw-6,66,14,'#fff',C.line);txt(x+tw/2,WY+115,q,28,{w:on?700:500,c:on?C.ink:dn?C.grn:C.mut,al:'center',ls:-.8})});
  const sp=d.spot&&d.spot(t);if(sp&&sp[0]>0){g.fillStyle=`rgba(20,22,30,${.74*sp[0]})`;g.beginPath();g.rect(WX,WY,WW,WH);g.roundRect(...sp.slice(1),30);g.fill('evenodd')}
  g.restore();
  if(d.out)d.out(t,m);
  {const o={p:9,...m};o.eye=m.d>0?'right':m.d<0?'left':'mid';o.sq=(o.sq||0)+(m.run==null&&!m.air?.12*Math.max(0,Math.sin(t*5)):0);d.act(t,m,o);if(((t*.37+9)%1<.035)&&o.eye=='mid')o.eye='shut';if(!o.hide){if(d.shade!==0)shade(o.x??m.x,o.y??(m.air&&!o.free?m.y+40:m.y),(o.p||9)*(m.air?8:11),m.air?.16:.38);bot(o.x??m.x,o.y??m.y,o);const lj=V.filter(v=>(v[3]=='jump'||v[3]=='fall')&&v[0]<=t).pop();if(lj&&!o.nodust)dust(lj[1],lj[2],(t-lj[0])/.35)}if(o.bang)bang((o.x??m.x),(o.y??m.y)-128,7,o.bang)}
  if(d.top)d.top(t,m);
  if(!d.hide(t)){const c=curT(t),p=d.clicks.some(q=>t>=q-.06&&t<q+.12);cursor(c[0],c[1],p?.86:1);for(const q of d.clicks){const u=seg(t,q,q+.4);if(u>0&&u<1){g.beginPath();g.arc(c[0],c[1],10+44*u,0,TAU);g.strokeStyle=`rgba(47,107,230,${.7*(1-u)})`;g.lineWidth=5;g.stroke()}}}
  g.restore();
  const c=sub(t);if(c&&!(d.nocap&&d.nocap(t))){let L=[c.s];if(mw(c.s,50,{w:650})>860){const q=c.s.split(' ');let b=1,best=1e9;for(let i=1;i<q.length;i++){const v=Math.max(mw(q.slice(0,i).join(' '),50,{w:650}),mw(q.slice(i).join(' '),50,{w:650}));if(v<best){best=v;b=i}}L=[q.slice(0,b).join(' '),q.slice(b).join(' ')]}
   const W=Math.max(...L.map(q=>mw(q,50,{w:650})))+84,H=30+L.length*66,y=1490-H/2;g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=7;rr(540-W/2,y,W,H,L.length>1?44:H/2,'rgba(22,25,31,.94)');g.restore();L.forEach((q,i)=>txt(540,y+64+i*64,q,50,{w:650,c:'#fff',al:'center'}))}}}
return{txt,mw,rr,card,tick,cross,bot,shade,bang,dust,cursor,head,pop,desk}}
