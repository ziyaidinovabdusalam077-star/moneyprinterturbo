// Two full-screen explainers: circulation over Java and Australia, and a Coober Pedy dugout
const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],clamp(t))))})`;
const lin=(x0,y0,x1,y1,...st)=>{const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([p,c])=>q.addColorStop(p,c));return q};
const HL='rgba(6,26,36,.55)';
let LOOP;const PT=[];
function initDiagram(){const p=[];for(let i=0;i<=40;i++)p.push([340+Math.sin(i*.16)*14,800-i*12.5]);for(let i=1;i<=16;i++){const a=i/16*Math.PI/2;p.push([340+90*(1-Math.cos(a)),300-90*Math.sin(a)])}for(let i=1;i<=50;i++)p.push([430+i*20,210+Math.sin(i*.13)*10]);for(let i=1;i<=16;i++){const a=i/16*Math.PI/2;p.push([1430+90*Math.sin(a),210+90*(1-Math.cos(a))])}for(let i=1;i<=38;i++)p.push([1520+Math.sin(i*.16)*14,300+i*13]);LOOP=p;const r=rng(5);for(let i=0;i<260;i++)PT.push([r(),(r()-.5)*2,r()])}
const at=f=>{const m=clamp(f)*(LOOP.length-1),i=Math.min(LOOP.length-2,Math.floor(m)),k=m-i;return[lerp(LOOP[i][0],LOOP[i+1][0],k),lerp(LOOP[i][1],LOOP[i+1][1],k)]};
function cloud(x,y,s,a,c='255,255,255'){if(a<=0)return;g.fillStyle=`rgba(${c},${a})`;g.beginPath();for(const[dx,dy,r]of[[-70,8,42],[-30,-20,55],[25,-28,62],[72,2,46],[0,14,58]]){g.moveTo(x+dx*s+r*s,y+dy*s);g.arc(x+dx*s,y+dy*s,r*s,0,7)}g.fill()}
function skyDiagram(t,q){const k=q.k;if(k<=0)return;g.save();
  if(k<1){const y=(H+260)*k-130;g.beginPath();g.moveTo(-10,-10);g.lineTo(-10,y);for(let i=0;i<=12;i++){const x=i*170;g.arc(x,y+Math.sin(i*2.1)*34,118,Math.PI,0,true)}g.lineTo(W+200,-10);g.closePath();g.clip()}
  g.fillStyle=lin(0,0,0,860,[0,'#0d3a52'],[.55,'#4f97a8'],[1,'#e9d9ae']);g.fillRect(0,0,W,H);
  const sg=g.createRadialGradient(1000,120,10,1000,120,300);sg.addColorStop(0,'rgba(255,240,190,1)');sg.addColorStop(.16,'rgba(255,226,150,.95)');sg.addColorStop(.2,'rgba(255,220,140,.3)');sg.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=sg;g.fillRect(600,0,800,480);
  // sea
  g.fillStyle=lin(0,850,0,H,[0,'#2f8292'],[1,'#0b3143']);g.fillRect(0,850,W,H);g.strokeStyle='rgba(210,240,245,.35)';g.lineWidth=3;for(let j=0;j<4;j++){g.beginPath();for(let x=0;x<=W;x+=16)g.lineTo(x,868+j*34+Math.sin(x*.02+t*1.4+j*2)*4);g.stroke()}
  // Java: volcanoes, forest
  g.fillStyle='#5d6f5c';for(const[x,h,w]of[[250,250,190],[450,190,150]]){g.fillStyle=lin(x-w,0,x+w,0,[0,'#7c8f6a'],[.5,'#5e7354'],[1,'#3c5243']);g.beginPath();g.moveTo(x-w,880);g.quadraticCurveTo(x-w*.35,880-h*.5,x-24,880-h);g.lineTo(x+24,880-h);g.quadraticCurveTo(x+w*.35,880-h*.5,x+w,880);g.fill();for(let i=0;i<5;i++){const f=(t*.16+i/5)%1;g.fillStyle=`rgba(240,236,226,${.34*(1-f)})`;g.beginPath();g.arc(x+f*46,880-h-10-f*80,10+f*24,0,7);g.fill()}}
  g.fillStyle='#3f6b41';g.beginPath();g.moveTo(40,900);for(let i=0;i<=40;i++){const x=60+i*14.5;g.lineTo(x,852-Math.abs(Math.sin(i*1.7))*24)}g.lineTo(660,900);g.quadraticCurveTo(350,960,40,900);g.fill();
  // Australia: flat red ground
  g.fillStyle=lin(0,800,0,H,[0,'#c9683c'],[.3,'#a54a2b'],[1,'#5f2618']);g.beginPath();g.moveTo(1120,900);g.lineTo(1170,846);for(let x=1170;x<=W+20;x+=30)g.lineTo(x,838+Math.sin(x*.012)*6);g.lineTo(W+20,H);g.lineTo(1080,H);g.fill();
  g.fillStyle='#b4552f';g.beginPath();g.moveTo(1590,858);g.quadraticCurveTo(1622,772,1662,766);g.lineTo(1790,766);g.quadraticCurveTo(1838,776,1870,858);g.fill();const r=rng(4);for(let i=0;i<34;i++){const x=1190+r()*700,y=850+r()*90;g.strokeStyle='#d9a860';g.lineWidth=3;for(let j=-2;j<3;j++){g.beginPath();g.moveTo(x,y);g.lineTo(x+j*6,y-14+Math.abs(j)*3);g.stroke()}}
  // dry heat over the desert
  if(q.dry>0){g.save();g.translate(1520,840);g.scale(1,.8);const hg=g.createRadialGradient(0,0,20,0,0,640);hg.addColorStop(0,`rgba(255,130,50,${.55*q.dry})`);hg.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=hg;g.fillRect(-640,-640,1280,640);g.restore()}
  // moving air
  const R=q.flow;for(const[o,off,z]of PT){const f=(o+t*.085)%1;if(f>R)continue;const p=at(f),p2=at(f-.02),dx=p[0]-p2[0],dy=p[1]-p2[1],l=Math.hypot(dx,dy)+.01,nx=-dy/l,ny=dx/l,w=off*46;const d=ramp(f,.34,.62);g.strokeStyle=mix([214,246,255],[255,176,92],d);g.globalAlpha=.85*Math.min(1,f*14,(1-f)*14,(R-f)*22+.05);g.lineWidth=3+z*2.4;g.lineCap='round';g.beginPath();g.moveTo(p2[0]+nx*w,p2[1]+ny*w);g.lineTo(p[0]+nx*w,p[1]+ny*w);g.stroke()}g.globalAlpha=1;
  // storm over Java
  const c=q.cloud;if(c>0){const u=out(c);if(q.rain>0){g.strokeStyle='#bfeaf6';g.lineWidth=4;for(let i=0;i<110;i++){const x=150+PT[i][0]*430,f=(t*1.5+PT[i][2])%1;g.globalAlpha=q.rain*.8*Math.sin(Math.PI*f);g.beginPath();g.moveTo(x-f*20,400+f*430);g.lineTo(x-f*20-5,428+f*430);g.stroke()}g.globalAlpha=1}
    cloud(230,350,1.25*u,.96*u,'214,224,228');cloud(480,340,1.2*u,.96*u,'206,218,224');cloud(350,290,1.7*u,.98*u);cloud(560,370,.8*u,.9*u)}
  const T_=(s,x,y,a,b,o={})=>rise(s,x,y,t,a,b,{s:46,w:700,halo:HL,hw:9,al:'center',st:'semi-condensed',...o}),e=q.end;
  T_('JAVA',350,985,q.t0,e,{s:64,w:800});T_('AUSTRALIA',1520,985,q.t0+.2,e,{s:64,w:800});
  T_('Hot, wet air rises',350,104,q.a,e);T_('It rains',760,500,q.b,e,{c:'#d8f4fb'});T_('Dry air drifts south',930,300,q.c,e,{c:'#ffd9a8'});T_('and sinks',1700,440,q.d,e,{c:'#ffc58a',al:'center'});T_('No clouds, no rain',1520,700,q.e,e,{s:58,w:800});
  g.restore()}
// ---------------------------------------------------------------- dugout
let rock;
function initRock(){const r=rng(8);rock=document.createElement('canvas');rock.width=W;rock.height=1900;const x=rock.getContext('2d'),q=x.createLinearGradient(0,0,0,1900);q.addColorStop(0,'#d98a5a');q.addColorStop(.3,'#c9744c');q.addColorStop(.62,'#a4583f');q.addColorStop(1,'#5b3036');x.fillStyle=q;x.fillRect(0,0,W,1900);
  for(let i=0;i<70;i++){const y=i*28+r()*16;x.strokeStyle=r()<.5?`rgba(255,226,190,${.05+r()*.12})`:`rgba(80,28,18,${.05+r()*.12})`;x.lineWidth=2+r()*12;x.beginPath();for(let k=0;k<=W;k+=60)x.lineTo(k,y+Math.sin(k*.003+i*.7)*13);x.stroke()}
  for(let i=0;i<2200;i++){x.fillStyle=r()<.5?`rgba(255,232,205,${r()*.22})`:`rgba(70,24,16,${r()*.25})`;x.beginPath();x.ellipse(r()*W,r()*1900,1+r()*4,1+r()*2.4,r()*3,0,7);x.fill()}}
const opal=(h,l=62)=>`hsl(${h%360} 78% ${l}%)`;
function room(x,y,w,h){g.save();g.beginPath();g.roundRect(x-10,y-12,w+20,h+18,[70,70,10,10]);g.fillStyle='rgba(60,20,14,.5)';g.fill();g.beginPath();g.roundRect(x,y,w,h,[62,62,6,6]);const q=g.createRadialGradient(x+w/2,y+h*.25,10,x+w/2,y+h*.4,w*.7);q.addColorStop(0,'#ffe2a6');q.addColorStop(.55,'#e9a868');q.addColorStop(1,'#a85f3d');g.fillStyle=q;g.fill();g.clip();g.strokeStyle='rgba(120,60,34,.22)';g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.arc(x+w*.5,y-h*.4,h*.55+i*30,.1,3);g.stroke()}g.fillStyle='#7d4630';g.fillRect(x,y+h-16,w,16);g.restore()}
function lamp(x,y){g.strokeStyle='#5b3526';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+44);g.stroke();const q=g.createRadialGradient(x,y+54,4,x,y+54,120);q.addColorStop(0,'rgba(255,246,206,.95)');q.addColorStop(.12,'rgba(255,232,160,.6)');q.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=q;g.fillRect(x-120,y-66,240,240);g.fillStyle='#4a3a38';g.beginPath();g.moveTo(x-20,y+52);g.lineTo(x+20,y+52);g.lineTo(x+9,y+36);g.lineTo(x-9,y+36);g.fill()}
function dugout(t,q){const k=q.k;if(k<=0)return;g.save();
  if(k<1){const y=H*1.12*(1-k)-60*(1-k),r=rng(5);g.beginPath();g.moveTo(-10,H+10);for(let x=0;x<=W+80;x+=64)g.lineTo(x,y+(r()-.5)*120*Math.sin(Math.PI*k));g.lineTo(W+90,H+10);g.closePath();g.clip()}
  const G=430;g.translate(0,-q.pan*760);
  g.fillStyle=lin(0,0,0,G,[0,'#f0a04c'],[.6,'#ffd68c'],[1,'#fff0c4']);g.fillRect(0,-20,W,G+30);
  const sx=1560,sy=130,sg=g.createRadialGradient(sx,sy,20,sx,sy,420);sg.addColorStop(0,'#fffdf0');sg.addColorStop(.15,'#fff6cc');sg.addColorStop(.19,'rgba(255,240,170,.5)');sg.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=sg;g.fillRect(1100,-20,860,G+20);
  g.fillStyle='#cf8450';g.beginPath();g.moveTo(0,G);for(const[x,h]of[[0,70],[130,96],[260,40],[420,40],[520,86],[620,30],[900,24],[1060,90],[1180,36],[1500,30],[1640,74],[1760,30],[1920,50]])g.lineTo(x,G-h);g.lineTo(W,G);g.fill();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;for(let j=0;j<5;j++){g.beginPath();for(let x=0;x<=W;x+=14)g.lineTo(x,G-26-j*24+Math.sin(x*.03+t*3+j)*5);g.globalAlpha=.5-j*.09;g.stroke()}g.globalAlpha=1;
  g.drawImage(rock,0,G-6);
  // mullock heaps
  for(const[x,s]of[[180,1],[1120,.8],[1790,1.1]]){g.fillStyle='#ead0a8';g.beginPath();g.moveTo(x-90*s,G+2);g.lineTo(x,G-78*s);g.lineTo(x+90*s,G+2);g.fill();g.fillStyle='rgba(120,70,40,.22)';g.beginPath();g.moveTo(x,G-78*s);g.lineTo(x+90*s,G+2);g.lineTo(x+16*s,G+2);g.fill()}
  // shaft, ladder, vents
  g.fillStyle='#8c4a32';g.fillRect(845,G-6,84,330);g.fillStyle='#6d3625';g.fillRect(845,G-6,14,330);g.strokeStyle='#e8c690';g.lineWidth=6;g.beginPath();g.moveTo(872,G);g.lineTo(872,G+322);g.moveTo(906,G);g.lineTo(906,G+322);for(let y=G+16;y<G+320;y+=30){g.moveTo(872,y);g.lineTo(906,y)}g.stroke();
  for(const x of[420,1400]){g.strokeStyle='#d9d2c4';g.lineWidth=16;g.beginPath();g.moveTo(x,G+180);g.lineTo(x,G-60);g.stroke();g.fillStyle='#b9b2a4';g.fillRect(x-17,G-72,34,16)}
  g.fillStyle='#b06a45';g.fillRect(700,G+330,520,74); // corridor
  room(170,G+150,560,254);room(1180,G+150,580,254);lamp(450,G+150);lamp(1470,G+150);
  // bedroom
  g.fillStyle='#6a3b2a';g.fillRect(215,G+350,300,18);g.fillStyle='#f4ecdb';g.beginPath();g.roundRect(222,G+318,286,36,10);g.fill();g.fillStyle='#ff5a36';g.beginPath();g.roundRect(318,G+312,192,44,10);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(232,G+300,76,28,12);g.fill();g.fillStyle='#6a3b2a';g.fillRect(208,G+270,14,118);
  g.fillStyle='#f4ecdb';g.fillRect(580,G+214,84,62);g.fillStyle='#4b8399';g.fillRect(588,G+222,68,46);g.fillStyle='#d98a5a';g.beginPath();g.moveTo(588,G+268);g.lineTo(616,G+240);g.lineTo(656,G+268);g.fill();
  // living room with a person
  g.fillStyle='#6a3b2a';for(let i=0;i<3;i++)g.fillRect(1560,G+232+i*46,150,8);const rr=rng(6);for(let i=0;i<3;i++)for(let x=1566;x<1700;x+=14){const h=20+rr()*14;g.fillStyle=['#ff5a36','#f2bd4e','#4b8399','#f4ecdb','#7a9a5b'][Math.floor(rr()*5)];g.fillRect(x,G+232+i*46-h,11,h)}
  g.fillStyle='#3b5b68';g.beginPath();g.roundRect(1240,G+318,190,56,14);g.fill();g.beginPath();g.roundRect(1228,G+272,34,102,12);g.fill();
  g.fillStyle='#2b2f3a';g.beginPath();g.roundRect(1288,G+318,96,24,10);g.fill();g.fillRect(1366,G+326,20,54);g.fillStyle='#f2bd4e';g.beginPath();g.roundRect(1284,G+258,48,72,18);g.fill();g.fillStyle='#8a5a3c';g.beginPath();g.arc(1310,G+240,21,0,7);g.fill();g.fillStyle='#2b2020';g.beginPath();g.arc(1308,G+233,21,Math.PI*.95,Math.PI*2.05);g.fill();g.fillStyle='#f4ecdb';g.save();g.translate(1350,G+292);g.rotate(-.25);g.fillRect(0,0,42,28);g.restore();
  // opal seam and fossil
  const y0=G+760,o=q.opal;for(let i=0;i<150;i++){const a=rng(i+50),x=a()*W,y=y0+Math.sin(x*.004)*34+(a()-.5)*66,s=10+a()*26,h=a()*360+t*40+x*.12;a();g.save();g.translate(x,y);g.rotate(a()*3);g.globalAlpha=clamp(o*1.6-a()*.6);g.fillStyle=opal(h,58+14*Math.sin(t*2+i));g.beginPath();g.moveTo(-s,0);g.lineTo(-s*.2,-s*.55);g.lineTo(s,-s*.15);g.lineTo(s*.3,s*.5);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(-s*.2,-s*.55);g.lineTo(s,-s*.15);g.lineTo(0,0);g.fill();g.restore()}
  if(q.fossil>0){g.save();g.globalAlpha=q.fossil;g.translate(960,G+1010);reptileBones(t);g.restore()}
  g.restore();
  const e=q.end,p=q.pan;if(p<.6){g.globalAlpha=1-ramp(p,.05,.5);rise(Math.round(lerp(30,48,out(ramp(t,q.hot,q.hot+1.2))))+'°C',110,250,t,q.hot,e,{s:150,w:800,halo:'rgba(120,40,10,.55)',hw:12});rise('on the surface',112,302,t,q.hot+.2,e,{s:38,w:600,st:'semi-condensed',halo:'rgba(120,40,10,.55)'});rise('23°C',960,960,t,q.cool,e,{s:150,w:800,al:'center',halo:HL,hw:12,c:C.ice});rise('underground, all year',960,1016,t,q.cool+.2,e,{s:40,w:600,al:'center',st:'semi-condensed',halo:HL});g.globalAlpha=1}
  if(p>.5){rise('Opal',110,250,t,q.op,e,{s:130,w:800,halo:HL,hw:12});rise('formed in the bed of the ancient sea',112,304,t,q.op+.2,e,{s:40,w:600,st:'semi-condensed',halo:HL})}
}
function reptileBones(t){g.strokeStyle='#f3e6cc';g.fillStyle='#f3e6cc';g.lineCap='round';g.lineWidth=9;const sp=x=>Math.sin(x*.006)*26-(x<-180?(-180-x)*.32:0);
  g.beginPath();for(let x=-430;x<=430;x+=10)g.lineTo(x,sp(x));g.stroke();for(let x=-420;x<=430;x+=22){g.beginPath();g.ellipse(x,sp(x),8,12,0,0,7);g.fill()}
  g.lineWidth=6;for(let x=-150;x<=170;x+=26){const h=80*Math.cos(x/190);g.beginPath();g.moveTo(x,sp(x));g.quadraticCurveTo(x-22,sp(x)+h*.6,x+4,sp(x)+h);g.stroke()}
  for(const[x,d]of[[-140,1],[150,1]]){g.lineWidth=13;for(let j=0;j<4;j++){g.beginPath();g.moveTo(x+j*9,sp(x)+62);g.quadraticCurveTo(x+40+j*14,sp(x)+110,x+90+j*18,sp(x)+146-j*12);g.stroke()}}
  g.beginPath();g.moveTo(-430,sp(-430)-26);g.quadraticCurveTo(-520,sp(-430)-22,-566,sp(-430)+10);g.quadraticCurveTo(-500,sp(-430)+28,-430,sp(-430)+20);g.fill();g.fillStyle='#7a4038';g.beginPath();g.arc(-462,sp(-430)-6,8,0,7);g.fill()}
// ---------------------------------------------------------------- small map sprites
function boat(x,y,s,a=1,rock_=0){if(a<=0)return;g.save();g.translate(x,y);g.rotate(rock_);g.scale(s,s);g.globalAlpha*=a;g.lineJoin='round';const hull=()=>{g.beginPath();g.moveTo(-46,-4);g.quadraticCurveTo(-34,22,-14,24);g.lineTo(20,24);g.quadraticCurveTo(42,20,52,-8);g.quadraticCurveTo(0,8,-46,-4);g.closePath()};
  g.strokeStyle=C.ink;g.lineWidth=12;hull();g.stroke();g.beginPath();g.moveTo(0,4);g.lineTo(0,-78);g.stroke();g.beginPath();g.moveTo(4,-76);g.lineTo(44,-16);g.lineTo(4,-12);g.closePath();g.stroke();g.beginPath();g.moveTo(-4,-66);g.lineTo(-34,-16);g.lineTo(-4,-12);g.closePath();g.stroke();
  g.fillStyle='#a8623c';hull();g.fill();g.fillStyle='#7d4630';g.fillRect(-40,4,86,5);g.strokeStyle='#5b3526';g.lineWidth=5;g.beginPath();g.moveTo(0,4);g.lineTo(0,-78);g.stroke();g.fillStyle=C.paper;g.beginPath();g.moveTo(4,-76);g.quadraticCurveTo(34,-44,44,-16);g.lineTo(4,-12);g.fill();g.fillStyle='#e3d6bd';g.beginPath();g.moveTo(-4,-66);g.quadraticCurveTo(-28,-40,-34,-16);g.lineTo(-4,-12);g.fill();g.restore()}
function plesio(x,y,s,d,t,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(s*d,s);g.globalAlpha*=a;g.fillStyle='#07303c';const w=Math.sin(t*2)*5;g.beginPath();g.moveTo(-70,2);g.quadraticCurveTo(-30,-26,20,-16);g.quadraticCurveTo(58,-14,84,-38+w);g.quadraticCurveTo(96,-50+w,114,-44+w);g.quadraticCurveTo(118,-36+w,100,-34+w);g.quadraticCurveTo(74,-2,34,12);g.quadraticCurveTo(-20,24,-70,2);g.fill();for(const[X,k]of[[18,1],[-32,-1]]){g.beginPath();g.moveTo(X,6);g.quadraticCurveTo(X-14,30+w*k*2,X-40,38+w*k*3);g.quadraticCurveTo(X-24,16,X-18,4);g.fill()}g.restore()}
