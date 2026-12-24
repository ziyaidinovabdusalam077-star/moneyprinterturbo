// Permafrost cross-section, drawn in world coordinates (3300 px wide)
let gnd;
function initDiagram(){const r=rng(8);gnd=document.createElement('canvas');gnd.width=3800;gnd.height=640;const x=gnd.getContext('2d');
  const q=x.createLinearGradient(0,0,0,640);q.addColorStop(0,'#7fb4c6');q.addColorStop(.35,'#4b8399');q.addColorStop(1,'#1c4355');x.fillStyle=q;x.fillRect(0,0,3800,640);
  for(let i=0;i<30;i++){const y0=i*22+r()*10;x.strokeStyle=`rgba(${r()<.5?'220,245,250':'12,45,60'},${.05+r()*.09})`;x.lineWidth=2+r()*7;x.beginPath();for(let k=0;k<=3800;k+=50)x.lineTo(k,y0+Math.sin(k*.004+i)*10+r()*5);x.stroke()}
  for(let i=0;i<2600;i++){const a=r()*3800,b=r()*640,s=1+r()*5;x.fillStyle=r()<.55?`rgba(225,246,250,${.1+r()*.3})`:`rgba(38,30,24,${.15+r()*.3})`;x.beginPath();x.ellipse(a,b,s*1.5,s*.8,r()*3,0,7);x.fill()}
  for(let i=0;i<13;i++){const a=150+i*285+r()*110,w=26+r()*34,d=190+r()*230;const q=x.createLinearGradient(a-w,0,a+w,0);q.addColorStop(0,'rgba(190,232,243,.95)');q.addColorStop(.5,'rgba(240,252,255,.98)');q.addColorStop(1,'rgba(150,205,222,.95)');x.fillStyle=q;x.beginPath();x.moveTo(a-w,0);x.lineTo(a+w,0);for(let k=1;k<=7;k++)x.lineTo(a+w*(1-k/7)+(r()-.5)*8,d*k/7);for(let k=6;k>0;k--)x.lineTo(a-w*(1-k/7)+(r()-.5)*8,d*k/7);x.closePath();x.fill()}}
const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t)))})`;
const TREES=(()=>{const r=rng(3),o=[];for(let i=0;i<90;i++)o.push([r()*3400,70+r()*80,r()]);return o})();
function diagram(t,q){ // q: cues; k = coverage 0..1
  const k=q.k;if(k<=0)return;g.save();
  if(k<1){const y=H*1.12*(1-k)-60*(1-k),r=rng(5);g.beginPath();g.moveTo(-10,H+10);for(let x=0;x<=W+80;x+=64)g.lineTo(x,y+(r()-.5)*150*Math.sin(Math.PI*k)+Math.sin(x*.004)*40*Math.sin(Math.PI*k));g.lineTo(W+90,H+10);g.closePath();g.clip()}
  const s=q.summer,cx=q.pan*1700,G=540,A=120;
  let sk=g.createLinearGradient(0,0,0,G);sk.addColorStop(0,mix([24,58,78],[92,158,176],s));sk.addColorStop(1,mix([150,186,198],[240,222,184],s));g.fillStyle=sk;g.fillRect(0,0,W,H);
  g.fillStyle=mix([104,142,158],[126,152,140],s);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20){const X=x+cx*.25;g.lineTo(x,G-120-Math.sin(X*.0031)*55-Math.sin(X*.0083+1)*30-Math.abs(Math.sin(X*.017))*16)}g.lineTo(W,H);g.fill();
  g.fillStyle=mix([68,106,122],[82,112,92],s);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20){const X=x+cx*.5;g.lineTo(x,G-52-Math.sin(X*.0042+2)*30-Math.sin(X*.011)*13)}g.lineTo(W,H);g.fill();
  for(const[x,h,c]of TREES){const X=x-cx*.55;if(X<-40||X>W+40)continue;g.fillStyle=mix([48,78,90],[56+c*24,86+c*18,58],s);for(let j=0;j<4;j++){const w=h*.2*(1-j*.2),y=G-14-h*(.12+j*.2);g.beginPath();g.moveTo(X-w,y);g.lineTo(X+w,y);g.lineTo(X,y-h*.34);g.fill()}g.fillRect(X-2,G-30,4,30)}
  g.translate(-cx,0);
  g.drawImage(gnd,0,G+A-10);
  // active layer
  const al=g.createLinearGradient(0,G,0,G+A);al.addColorStop(0,mix([206,222,226],[92,98,58],s));al.addColorStop(.25,mix([150,176,186],[98,78,54],s));al.addColorStop(1,mix([110,150,166],[70,58,46],s));g.fillStyle=al;g.beginPath();g.moveTo(-10,G);for(let x=0;x<=3800;x+=25)g.lineTo(x,G+Math.sin(x*.013)*5);for(let x=3800;x>=0;x-=25)g.lineTo(x,G+A+Math.sin(x*.009)*9);g.fill();
  g.strokeStyle='rgba(235,252,255,.75)';g.lineWidth=4;g.beginPath();for(let x=0;x<=3800;x+=25)g.lineTo(x,G+A+Math.sin(x*.009)*9);g.stroke();
  const r=rng(21);
  if(s>0){ // water sinking to the ice and stopping
    for(let i=0;i<165;i++){const x=r()*3750,v=.25+r()*.3,f=(t*v+r())%1,y=G+12+Math.min(f*1.5,1)*(A-24);g.globalAlpha=s*(f>.85?(1-f)/.15:.85);g.fillStyle='#9fe0f2';g.beginPath();g.arc(x,y,4,0,7);g.moveTo(x-3.6,y-1);g.lineTo(x,y-11);g.lineTo(x+3.6,y-1);g.fill()}
    g.globalAlpha=1;const w=q.swamp;if(w>0)for(let i=0;i<13;i++){const x=90+i*260+r()*90,l=(60+r()*70)*w;if(x>1080&&x<1640||x>2150)continue;const wq=g.createLinearGradient(0,G-6,0,G+22);wq.addColorStop(0,'#a9dbe2');wq.addColorStop(1,'#3b7888');g.fillStyle=wq;g.beginPath();g.ellipse(x,G+3,l,15*w,0,0,7);g.fill();g.strokeStyle='#5d7040';g.lineWidth=3;for(let j=0;j<7;j++){const X=x-l+r()*2*l,hh=(18+r()*26)*w;g.beginPath();g.moveTo(X,G+3);g.quadraticCurveTo(X+2,G-hh*.6,X+Math.sin(t*1.5+j)*3+5,G-hh);g.stroke()}}
  }
  // cabin that melts its own ground
  const hx=1360,m=q.melt;
  if(q.house>0){
    if(m>0){g.save();g.beginPath();g.ellipse(hx,G+A-14,250*Math.sqrt(m),250*m,0,0,Math.PI);g.closePath();const mg=g.createRadialGradient(hx,G+A,10,hx,G+A,260);mg.addColorStop(0,'#5a4030');mg.addColorStop(1,'#6b5340');g.fillStyle=mg;g.fill();g.strokeStyle='rgba(255,140,80,.9)';g.lineWidth=4;g.stroke();g.restore();
      for(let j=0;j<4;j++){const f=(t*.45+j/4)%1;g.strokeStyle=`rgba(255,110,60,${(1-f)*.75*Math.min(1,m*3)})`;g.lineWidth=5;g.beginPath();g.ellipse(hx,G+18,90+f*170,20+f*(120+170*m),0,.15*Math.PI,.85*Math.PI);g.stroke()}}
    const e=out(q.house);g.save();g.translate(hx-40*0,G+4+m*46+(1-e)*70);g.globalAlpha=clamp(q.house*2);g.rotate(m*.125);
    g.fillStyle='#7d4f33';g.fillRect(-135,-140,270,146);g.strokeStyle='#5d3823';g.lineWidth=3;for(let y=-120;y<0;y+=20){g.beginPath();g.moveTo(-135,y);g.lineTo(135,y);g.stroke()}
    g.fillStyle='#3a4e58';g.beginPath();g.moveTo(-165,-136);g.lineTo(0,-232);g.lineTo(165,-136);g.fill();g.fillStyle='#e9f3f5';g.globalAlpha*=1-s*.9;g.beginPath();g.moveTo(-165,-136);g.lineTo(0,-232);g.lineTo(165,-136);g.lineTo(150,-138);g.lineTo(0,-214);g.lineTo(-150,-138);g.fill();g.globalAlpha=clamp(q.house*2);
    g.fillStyle='#55402f';g.fillRect(70,-242,30,62);for(const x of[-92,30]){g.fillStyle='#e8dcc2';g.fillRect(x-6,-106,72,62);g.fillStyle='#ffc861';g.fillRect(x,-100,60,50);g.fillStyle='#e8dcc2';g.fillRect(x+27,-100,6,50)}
    if(m>.45){g.strokeStyle='#1c120c';g.lineWidth=4*ramp(m,.45,1);g.beginPath();g.moveTo(-20,6);g.lineTo(-8,-30);g.lineTo(-26,-62);g.lineTo(-6,-98);g.lineTo(-18,-140);g.stroke()}
    for(let j=0;j<6;j++){const f=(t*.22+j/6)%1;g.fillStyle=`rgba(235,240,240,${.32*(1-f)})`;g.beginPath();g.arc(85+f*60+Math.sin(j+t)*6,-250-f*150,10+f*32,0,7);g.fill()}g.restore()}
  // apartment block on piles
  const bx=2140,bw=640,lift=88,p=q.piles;
  if(p>0){for(let i=0;i<9;i++){const X=bx+30+i*72,f=out(ramp(p,i*.05,.55+i*.05)),y1=G-lift+(f)*(lift+330),y0=lerp(-420,G-lift,f);g.fillStyle='#b9b2a2';g.fillRect(X,y0,20,y1-y0);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(X+13,y0,7,y1-y0)}
    const b=q.block;if(b>0){const y=G-lift-(1-out(b))*520;g.save();g.globalAlpha=clamp(b*2.5);g.fillStyle='#8e8778';g.fillRect(bx-12,y-18,bw+24,20);g.fillStyle='#d8c7a3';g.fillRect(bx,y-358,bw,342);g.fillStyle='rgba(60,40,30,.16)';for(let j=1;j<5;j++)g.fillRect(bx,y-18-j*68,bw,3);for(let i=1;i<8;i++)g.fillRect(bx+i*80,y-358,3,342);
      const rr=rng(12);for(let j=0;j<5;j++)for(let i=0;i<8;i++){g.fillStyle=rr()<.55?'#ffcf6e':'#40616f';g.fillRect(bx+20+i*80,y-340+j*68,42,38);g.fillStyle='#efe6d2';g.fillRect(bx+40+i*80,y-340+j*68,3,38)}
      g.fillStyle='#5b5a55';g.fillRect(bx-10,y-370,bw+20,14);g.restore()}
    const c=q.air;if(c>0)for(let j=0;j<3;j++)for(let i=0;i<4;i++){const f=(t*.4+i/4+j*.13)%1,X=bx-190+f*(bw+330),y=G-20-j*24;g.strokeStyle='#d6f5ff';g.globalAlpha=c*Math.sin(Math.PI*f);g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(X-70,y);g.lineTo(X,y);g.moveTo(X-14,y-9);g.lineTo(X,y);g.lineTo(X-14,y+9);g.stroke()}g.globalAlpha=1;
    // pipe on stilts and road
    const z=q.pipe;if(z>0){g.save();g.globalAlpha=clamp(z*2);for(let i=0;i<5;i++){g.fillStyle='#8a8478';g.fillRect(2830+i*110,G-70,10,74)}const L=out(z)*560;g.strokeStyle='#e6e0d0';g.lineWidth=26;g.lineCap='butt';g.lineJoin='miter';g.beginPath();g.moveTo(2780,G-70);g.lineTo(2780+Math.min(L,560),G-70);g.stroke();g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=8;g.beginPath();g.moveTo(2780,G-62);g.lineTo(2780+L,G-62);g.stroke();g.restore()}
    const w=q.road;if(w>0){g.save();g.globalAlpha=clamp(w*2);const L=out(w)*560;g.fillStyle='#9b8f7c';g.beginPath();g.moveTo(2790,G+8);g.lineTo(2820,G-26);g.lineTo(2790+L,G-26);g.lineTo(2790+L,G+8);g.fill();g.fillStyle='#3a3f42';g.fillRect(2820,G-36,Math.max(0,L-30),13);g.restore()}}
  g.translate(cx,0);
  const lb=q.labels;if(lb>0){g.globalAlpha=lb;txt('Active layer',110,G+58,{s:40,w:700,halo:'rgba(30,24,18,.6)',st:'semi-condensed'});txt(s>.5?'thaws every summer':'frozen in winter',110,G+94,{s:27,w:500,halo:'rgba(30,24,18,.6)',st:'semi-condensed'});txt('Permafrost',110,G+A+150,{s:58,w:800,halo:'rgba(10,50,66,.6)',st:'semi-condensed'});txt('frozen all year round',110,G+A+190,{s:30,w:500,halo:'rgba(10,50,66,.6)',st:'semi-condensed'})}
  g.restore()}
