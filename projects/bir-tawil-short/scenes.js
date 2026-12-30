const L=T.data;
// 1: two gentlemen and a piece of land nobody takes
tl.fromTo('#hk_',{scale:1.1},{scale:1,duration:1.5,ease:'expo.out'},0);
tl.fromTo('#sign1',{rotation:-10,transformOrigin:'50% 100%'},{rotation:0,duration:.9,ease:'elastic.out(1,.4)'},0);
tl.to('#m1',{x:60,duration:.4,ease:'back.out(1.5)'},w('s1','fight')-.05).to('#m2',{x:-50,duration:.4,ease:'back.out(1.5)'},w('s1','fight')+.1);
tl.to('#plot1',{rotation:3,duration:.1,yoyo:true,repeat:9},w('s1','fight'));
hop('#plot1',w('s1','this')+.05,40);tl.to('#h1 .slab',{y:-420,rotation:-12,duration:.18,ease:'power3.in'},w('s1','nobody')-.3);slam('#h1b',w('s1','nobody'));
tl.to('#m1',{x:-420,rotation:-10,duration:.5,ease:'power3.in'},w('s1','nobody')).to('#m2',{x:460,rotation:10,duration:.5,ease:'power3.in'},w('s1','nobody')+.06);
off('#hk_',A.s2-.3,{y:-2100});
// 2-5: the map
KEYS=[[A.s2-.35,33,24,14,0],[w('s2','tawil')+.3,33.75,21.75,330,0],[w('s2','no')+.4,33.75,21.8,360,0],[A.s3-.1,33.75,21.9,330,0],[w('s3','ruler')+.1,34.3,22.05,150,0],[A.s4,34.3,22.05,156,0],[w('s4','with'),34.4,22.2,185,0],[A.s5,34.6,22.3,175,0],[w('s5','sudan',0),34.4,22.2,130,0],[w('s5','triangle')+.1,35.2,22.45,215,0],[w('s5','and',0)+.3,35.6,22.6,260,0],[A.s6+.3,35.7,22.6,270,0]];
pin('#peg',32.6,23.3,-90,-40,w('s5','egypt'),w('s5','triangle')-.3);pin('#psu',33.2,21.0,-90,-40,w('s5','sudan'),w('s5','triangle')-.3,3);
pin('#pbt',33.75,21.83,-150,235,w('s2','bir'),A.s3-.1);ring(0,33.75,21.83,1.5,w('s2','called')+.35,A.s3-.15);
pin('#p99',35.6,22,-60,24,w('s3','1899'),A.s5-.2);pin('#p02',34.6,22.32,-250,-120,w('s4','another'),A.s5-.2,-3);pin('#pha',35.5,22.35,-300,150,w('s5','this')-.05,w('s5','ten')-.2);
line('#l99',L.l99,w('s3','drew')-.1,w('s3','straight')+.3);line('#l02',L.l02,w('s4','another')-.05,w('s4','wiggle')+.35);
slam('#h2',w('s2','two'));out('#h2',w('s2','no')-.35);tl.fromTo('#stm_',{scale:2.2,rotation:-20,opacity:0},{scale:1,rotation:-7,opacity:1,duration:.16,ease:'power4.in'},w('s2','no'));
const e=s=>$(s),halp=e('#halp'),btp=e('#btp');
TICK.push(t=>{
  const q=ra(t,w('s3','ruler')-.25,w('s3','ruler')),o=ra(t,A.s4-.2,A.s4+.1),p=at(34.3,22);put(e('#rul'),p[0]-550,p[1]+2-900*(1-ez(q))-1300*o,1,-6*(1-q),q>0&&o<1?1:0);
  const u=ra(t,w('s3','drew')-.1,w('s3','straight')+.3),d=at(31.35+5.55*u,22);let px=d[0],py=d[1],pv=ra(t,w('s3','drew')-.25,w('s3','drew')-.1)*(1-ra(t,A.s4-.25,A.s4-.1));
  if(t>A.s4){const v=ra(t,w('s4','another')-.05,w('s4','wiggle')+.35),n=L.l02;let tot=0,ds=[0];for(let i=1;i<n.length;i++){tot+=Math.hypot(X(n[i][0])-X(n[i-1][0]),Y(n[i][1])-Y(n[i-1][1]));ds.push(tot)}let i=1;while(i<n.length-1&&ds[i]<v*tot)i++;const f=(v*tot-ds[i-1])/(ds[i]-ds[i-1]),g=at(n[i-1][0]+(n[i][0]-n[i-1][0])*f,n[i-1][1]+(n[i][1]-n[i-1][1])*f);px=g[0];py=g[1];pv=ra(t,w('s4','another')-.2,w('s4','another')-.05)*(1-ra(t,A.s5-.3,A.s5-.15))}
  const pe=e('#pen');pe.style.transformOrigin='50% 100%';put(pe,px-48,py-368,1,24+3*Math.sin(t*40),pv);
  halp.setAttribute('fill',t>w('s5','triangle')-.05?'url(#hred)':'#e8b765');
  const b=ra(t,w('s5','beach')-.25,w('s5','beach')),c=at(36.35,22.32);put(e('#plm'),c[0]-190,c[1]-300-900*(1-b*b),1,-4,b>0?1:0);const k=ra(t,w('s5','beach')-.1,w('s5','beach')+.35),c2=at(36.1,22.2);put(e('#bal'),c2[0]-160,c2[1]-40-500*(1-k)*(1-k)-90*Math.abs(Math.sin(k*7))*(1-k),1,300*k,k>0?1:0);
});
slam('#h5',w('s5','ten'));out('#h5',w('s5','and')-.27);slam('#h5b',w('s5','beach'));
// 6: the deal
side('#dl_',A.s6-.2);tl.fromTo('#pap',{y:-1300,rotation:-12},{y:0,rotation:-2,duration:.4,ease:'power4.out'},A.s6);
const dr=(s,t)=>tl.fromTo(s,{scale:2.4,opacity:0},{scale:1,opacity:1,duration:.15,ease:'power4.in'},t);dr('#ck1',w('s6','triangle')-.05);dr('#ck2',w('s6','give')-.05);
tl.fromTo('#hnd1',{y:900},{y:0,duration:.35,ease:'back.out(1.4)'},w('s6','trap')-.05);tl.to('#hnd1',{x:700,rotation:12,duration:.4,ease:'power3.in'},w('s6','nobody')-.1);
tl.fromTo('#nob',{scale:2.4,rotation:-24,opacity:0},{scale:1,rotation:-8,opacity:1,duration:.16,ease:'power4.in'},w('s6','nobody'));
// 7: the flag
up('#fl_',A.s7-.2);slam('#h7',w('s7','2014'));out('#h7',w('s7','he')-.32);
tl.fromTo('#tr',{x:-700},{x:0,duration:w('s7','flag')-w('s7','man'),ease:'none'},w('s7','man')-.15);tl.fromTo('#tr',{y:0},{y:-24,duration:.13,yoyo:true,repeat:7,ease:'sine.inOut'},w('s7','man')-.15);
tl.fromTo('#flg',{y:-1300,rotation:14},{y:0,rotation:2,duration:.3,ease:'power4.in',transformOrigin:'10% 100%'},w('s7','flag')-.25).to('#flg',{rotation:-3,duration:.8,ease:'elastic.out(1,.3)'},w('s7','flag')+.05);
drop('#crn',w('s7','princess'),{y:-900,r:-8,r0:40});slam('#h7b',w('s7','princess'));
// 8: back to the free land
up('#en_',A.s8-.2);tl.fromTo('#no_',{scale:2.2,rotation:-18,opacity:0},{scale:1,rotation:-6,opacity:1,duration:.16,ease:'power4.in'},w('s8','no')+.02);tl.to('#no_',{x:-1200,duration:.25,ease:'power3.in'},w('s8','so')-.2);
tl.fromTo('#cr2',{y:-900},{y:0,duration:.35,ease:'power4.in'},w('s8','kingdom')-.3).to('#cr2',{y:-24,rotation:5,duration:.7,yoyo:true,repeat:1,ease:'sine.inOut'},w('s8','kingdom')+.1);
tl.to('#cr2',{x:330,y:250,rotation:16,duration:.35,ease:'power3.in'},w('s8','just')-.4);
slam('#h8',w('s8','just'));tl.fromTo('#bot',{y:-1400,rotation:-30},{y:0,rotation:4,duration:.32,ease:'power4.in'},w('s8','water')-.3);tl.to('#en_',{y:12,duration:.05,yoyo:true,repeat:3},w('s8','water')+.03);hop('#tr2',w('s8','water')+.05,40);
