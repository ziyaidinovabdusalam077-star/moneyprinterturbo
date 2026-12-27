const mixc=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],clamp(t))))})`;
const TX=(s,x,y,a,o={})=>{if(a>0)txt(s,x,y,{s:38,w:700,st:'semi-condensed',halo:HALO,a,...o})};
const note=(s,a)=>TX(s,W-60,H-34,a,{s:24,w:500,al:'right',c:'#cfe0e2'});
const fillP=(p,c)=>{g.fillStyle=c;pathOf(p,1);g.fill()};
const ln=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';pathOf(p);g.stroke()};
function dune(y,amp,ph,c,f=.0042){const p=[[-160,H+160]];for(let x=-160;x<=W+160;x+=24)p.push([x,y-amp*(.6*Math.sin(x*f+ph)+.4*Math.sin(x*f*2.3+ph*1.7))]);p.push([W+160,H+160]);fillP(p,c)}
const skyDay=(n=0)=>{g.fillStyle=lin(0,-60,0,720,[0,mixc([52,124,160],[8,16,38],n)],[.7,mixc([190,214,210],[36,44,72],n)],[1,mixc([246,222,176],[92,70,80],n)]);g.fillRect(-200,-200,W+400,H+400)};
function water(y,t,c0='#2f9fb0',c1='#0b4257',amp=6,al=1,x0=-200,x1=W+200){g.save();g.globalAlpha*=al;g.fillStyle=lin(0,y,0,Math.max(y+60,H),[0,c0],[1,c1]);g.beginPath();g.moveTo(x0,H+200);for(let x=x0;x<=x1;x+=20)g.lineTo(x,y+amp*Math.sin(x*.014+t*2)+amp*.5*Math.sin(x*.031-t*2.7));g.lineTo(x1,H+200);g.fill();g.restore()}
// ---------- fishing ship, keel at (x,y), 620 px long at s=1. rust 0..1
function ship(x,y,s,rust=0,rot=0,a=1){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(rot);g.scale(s,s);
  const hull=[[-330,-150],[-300,-20],[-250,0],[235,0],[290,-60],[318,-120],[200,-104],[60,-96],[-120,-100],[-230,-122]],c=(a_,b)=>mixc(a_,b,rust);
  ln([[118,-190],[118,-372]],c([230,226,214],[96,62,44]),9);ln([[118,-360],[290,-150]],c([200,206,204],[92,60,42]),4);ln([[118,-360],[-60,-200]],c([200,206,204],[92,60,42]),4);ln([[-160,-110],[-160,-280],[-300,-160]],c([230,226,214],[96,62,44]),7);
  rr(20,-196,200,104,6,c([244,240,228],[158,112,82]));rr(44,-262,140,72,6,c([234,228,214],[146,98,70]));rr(34,-274,160,14,4,c([206,70,46],[112,58,36]));for(let i=0;i<3;i++)rr(58+i*42,-246,28,32,3,rust>.6?'#1c1410':'#12303c');for(let i=0;i<4;i++)rr(38+i*46,-168,24,28,12,rust>.6?'#1c1410':'#12303c');
  g.save();pathOf(hull,1);g.clip();g.fillStyle=lin(0,-150,0,0,[0,c([232,236,232],[164,104,70])],[.52,c([214,222,220],[142,84,54])],[.53,c([176,50,36],[104,54,36])],[1,c([122,34,28],[70,38,28])]);g.fillRect(-340,-160,680,170);if(rust>0){const r=rng(3);for(let i=0;i<70;i++){g.globalAlpha=a*rust*.55;g.fillStyle=i%2?'#5b2f1d':'#a8693f';const X=-330+r()*650,Y=-150+r()*60;g.fillRect(X,Y,3+r()*10,20+r()*90)}g.globalAlpha=a}g.restore();
  g.fillStyle=rust>.5?'#2a1a12':'#12303c';for(let i=0;i<4;i++){g.beginPath();g.arc(-210+i*50,-82,9,0,7);g.fill()}ln([[-330,-150],[-120,-100],[60,-96],[200,-104],[318,-120]],c([250,246,234],[120,78,54]),7);g.restore()}
function river(v,t,al,o={}){if(al<=0)return;const w_=(o.w||8),c=o.c||'#58c8e6';strokeV(v,{a:o.m??1,c,w:w_,al,case:'rgba(4,30,42,.6)'});if(o.flow)for(let i=0;i<8;i++){const f=(t*.06+i/8)%1;if(f<(o.m??1))strokeV(v,{a0:f,a:Math.min(1,f+.03),c:'#e8fbff',w:w_*.5,al:al*.9})}}
const PUFF=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(244,232,206,.9)');q.addColorStop(.5,'rgba(236,220,188,.35)');q.addColorStop(1,'rgba(230,212,178,0)');x.fillStyle=q;x.fillRect(0,0,128,128);return c})();
const lab_=(s,p,a,o)=>{if(a>0){const q=pr(...p);TX(s,q[0],q[1],a,o)}};
const RI=(s,x,y,t,a,b,o={})=>rise(s,x,y,t,a,b,{w:800,halo:HALO,hw:9,...o});
const lab=(s,x,y,a,o={})=>{if(a>0)txt(s,x,y,{s:38,w:700,st:'semi-condensed',halo:HALO,a,...o})};
function path_(vs,m,al,c=C.red,w=7,o={}){strokeV(vs,{a:m,al,c,w,case:'rgba(5,24,33,.7)',...o});const p=pv(tipOf(vs,m)),a=pv(tipOf(vs,Math.max(0,m-.01))),b=pv(tipOf(vs,Math.min(1,m+.01)));return[p[0],p[1],Math.atan2(b[1]-a[1],b[0]-a[0]),p[2]]}
function ring(p,t,c=C.red,r=90,n=3){if(r<6)return;for(let i=0;i<n;i++){const f=(t*.55+i/n)%1;g.save();g.globalAlpha*=(1-f);g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.arc(p[0],p[1],8+f*r,0,7);g.stroke();g.restore()}}
const dimAll=a=>{if(a>0){g.fillStyle=`rgba(4,18,26,${a})`;g.fillRect(0,0,W,H)}};
function qmark(t,a,b,x=W/2,y=H/2+150,s=460,c=C.och){const i=out(ramp(t,a,a+.5)),q=er(t,b-.35,b);if(i<=0||q>=1)return;g.save();g.translate(x,y);g.scale(.6+.4*i,.6+.4*i);txt('?',0,0,{s,w:800,al:'center',c,a:i*(1-q),halo:HALO,hw:16});g.restore()}
const LS=(t,e,y=1035,s=SAT,a0=0)=>rise(s,72,y,t,a0,e,{s:26,w:500,st:'semi-condensed',halo:HALO});
function credits(){const m={};for(const o of[...Object.values(MD.photos),...Object.values(MD.clips)])if(!/Sentinel/.test(o.by))(m[o.via]??={})[o.by]=o.lic;return Object.entries(m).map(([v,q])=>Object.entries(q).map(([a,b])=>`${a} (${b})`).join(', ')+', via '+v).join('; ')}
const SAT='Satellite photo: Copernicus Sentinel-2',GR='#7fe0b0',SUB='#cfe0e2',BL='#8fdcf0';
// carry an outline to another place on the globe, keeping its size
function moveShape(R,lo0,la0,lo1,la1){const a=frame(lo0,la0),b=frame(lo1,la1);return R.map(r=>r.map(v=>add(add(mul(b.e,dot(v,a.e)),mul(b.n,dot(v,a.n))),mul(b.u,dot(v,a.u)))))}
function outline(R,al,c,o={}){if(al<=0)return;if(o.fill)fillV(R,o.fill,al*(o.fa??.5));R.forEach(r=>strokeV(r,{c,w:o.w||5,al,case:HALO,...o}))}
const smoke=(x,y,t,n,sz,c,al=1,dx=.3)=>{g.save();for(let i=0;i<n;i++){const f=(t*.12+i/n)%1,X=x+Math.sin(i*7+f*4)*sz*.5+dx*f*sz*6,Y=y-f*sz*6;g.globalAlpha=al*(1-f)*Math.min(1,f*6)*.5;g.fillStyle=c;g.beginPath();g.arc(X,Y,sz*(.35+f*1.5),0,7);g.fill()}g.restore()};
const scene=(k,z,cy,f)=>{if(k<=0)return;g.save();g.globalAlpha=k;g.translate(W/2,cy);g.scale(z,z);g.translate(-W/2,-cy);f();g.restore()};
// horizontal bars with labels: rows [label,value,text,colour,start]
function bars(t,rows,x,y,w,max,b,o={}){rows.forEach(([l,v,s,c,a],i)=>{const Y=y+i*(o.dy||150),k=out(ramp(t,a,a+1))*(1-er(t,b-.4,b));if(k<=0)return;rr(x,Y,w,o.h||54,8,`rgba(244,236,219,${.13*k})`);rr(x,Y,Math.max(8,w*v/max*k),o.h||54,8,c);RI(l,x,Y-18,t,a,b,{s:o.s||48,w:700});RI(s,x+Math.max(8,w*v/max)+24,Y+46,t,a+.3,b,{s:58,c})})}
const count=(t,a,d,n)=>thin(n*out(ramp(t,a,a+d)));
function people(t,x,y,cols,n,a,d,on,c1,c0='rgba(244,236,219,.25)',s=62){for(let i=0;i<n;i++){const k=out(ramp(t,a+i*d,a+i*d+.3));man(x+(i%cols)*s*.95,y+(i/cols|0)*s*1.35+(1-k)*20,s,i<on?c1:c0,k)}}

function fishy(x,y,s,c,ph,d=1,a=1){g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(s*d,s);g.fillStyle=c;g.beginPath();g.ellipse(0,0,46,17,0,0,7);g.fill();const w=10*Math.sin(ph);fillP([[-38,0],[-76,-20+w],[-66,w],[-76,20+w]],c);fillP([[4,-14],[-16,-32],[-22,-12]],c);g.fillStyle='#08222c';g.beginPath();g.arc(28,-4,3.6,0,7);g.fill();g.restore()}
function camel(x,y,s,t){g.save();g.translate(x,y);g.scale(s,s);const c='#6d4b30';for(const[a,p]of[[-52,0],[-34,2],[40,1],[58,3]])ln([[a,-56],[a+10*Math.sin(t*3+p),-26],[a+16*Math.sin(t*3+p),4]],c,11);fillP([[-78,-60],[-60,-94],[-40,-96],[-28,-134],[-12,-98],[10,-96],[24,-134],[42,-96],[62,-90],[76,-60],[40,-46],[-50,-46]],c);g.strokeStyle=c;g.lineWidth=17;g.beginPath();g.moveTo(62,-72);g.quadraticCurveTo(104,-56,112,-118);g.stroke();fillP([[100,-128],[122,-136],[152,-122],[148,-112],[112,-108]],c);g.restore()}
