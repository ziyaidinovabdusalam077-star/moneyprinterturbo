const d=T.data;
// 1: the end of the road
tl.fromTo('#hk_',{scale:1.12},{scale:1,duration:1.6,ease:'expo.out'},0);tl.to('#cw1',{rotation:1.5,duration:.4,yoyo:true,repeat:11,ease:'sine.inOut'},.2);
tl.to('#h1 .slab',{y:-460,rotation:-12,duration:.18,ease:'power3.in'},w('s1','just')-.3);tl.to('#st1',{rotation:9,transformOrigin:'50% 100%',duration:.09,yoyo:true,repeat:5},w('s1','stops'));slam('#h1b',w('s1','stops'));hop('#cw1',w('s1','here'),26);off('#hk_',A.s2-.3,{y:-2100});
// 2-3: from Alaska to the hole
KEYS=[[A.s2-.35,-140,58,14,4],[w('s2','alaska')+.2,-138,60,21,2],[w('s2','twelve'),-96,22,24,-2],[w('s2','kilom')+.3,-80,9.5,90,0],[w('s2','jungle')+.2,-77.4,7.9,330,0],[w('s3','missing')+.3,-77.2,7.7,390,0],[w('s3','other'),-77.0,7.6,330,0],[w('s3','road')+.3,-76.2,6.6,150,0],[w('s6','in')-.2,-62,-12,13,0],[w('s6','disease'),-62,-9,15,0],[w('s6','no')-.1,-77.5,8,115,0],[A.s7-.1,-77.5,8.1,125,0],[w('s7','worked')+.2,-78.5,9,95,0],[w('s7','not'),-88,18,30,0],[A.s8,-89,19,29,0]];
const g0=w('s2','drive'),g1=w('s2','kilom')+.45;line('#north',d.north,g0,g1);line('#gap',d.gap,w('s3','hundred')-.1,w('s3','missing')+.2);line('#south',d.south,w('s3','road')-.1,w('s3','on',1)+1.2);
pin('#pal',-150,66,40,-150,w('s2','alaska'),w('s2','panama'));pin('#ppa',-78.6,9.0,-190,-160,w('s2','panama'),w('s2','jungle')-.3);pin('#pco',-76.2,7.0,-40,40,w('s3','colombia'),A.s4);pin('#pgp',-77.2,7.72,-180,150,w('s3','missing'),w('s3','other'));ring(0,-77.2,7.75,1.15,w('s2','jungle')+.05,w('s3','other')-.1);
pin('#psa',-60,-10,-150,-250,w('s6','disease'),w('s6','ruin')-.15);
TICK.push(t=>{
  const n=d.north,u=ra(t,g0,g1);let D=[0];for(let i=1;i<n.length;i++)D.push(D[i-1]+Math.hypot(X(n[i][0])-X(n[i-1][0]),Y(n[i][1])-Y(n[i-1][1])));const L=u*D[D.length-1];let i=1;while(i<n.length-1&&D[i]<L)i++;const f=(L-D[i-1])/(D[i]-D[i-1]),p=at(n[i-1][0]+(n[i][0]-n[i-1][0])*f,n[i-1][1]+(n[i][1]-n[i-1][1])*f);
  put($('#mc'),p[0]-85,p[1]-110-5*Math.abs(Math.sin(t*20)),1,0,t>g0-.1&&t<A.s4?1:0);
  $('#sam').setAttribute('fill',t>w('s6','disease')-.1&&t<A.s8+1?'url(#hred)':'#efe0b5');
  const b=ra(t,w('s7','became')-.1,w('s7','wall')+.1),c=at(-77.4,7.85);put($('#wal'),c[0]-140,c[1]-130-600*(1-b)*(1-b),t<w('s7','not')-.4?1:1-.45*ra(t,w('s7','not')-.4,w('s7','not')),-4,b>0?1:0);
  const k=ra(t,w('s6','and'),w('s6','no')),q=at(-75.2,6.0),z=ra(t,w('s7','worked'),w('s7','worked')+.3);put($('#wc'),q[0]-60+500*(1-k),q[1]-60-8*Math.abs(Math.sin(t*9)),1,0,t>w('s6','and')&&z<1?1:0);
});
slam('#h2',w('s2','twelve'));out('#h2',w('s2','jungle')-.42);slam('#h3',w('s3','hundred'));out('#h3',w('s3','colombia')-.52);
// 4: false trails
up('#jg_',A.s4-.2);tl.fromTo('#pk',{y:900},{y:0,duration:.35,ease:'back.out(1.3)'},w('s4','mountains')-.2);slam('#h4',w('s4','mountains'));tl.set('#h4 .slab',{opacity:0},w('s4','swamp')-.12);
tl.fromTo('#swp',{y:900},{y:0,duration:.4,ease:'back.out(1.1)'},w('s4','swamp')-.2);slam('#h4b',w('s4','swamp'));tl.set('#h4b .slab',{opacity:0},w('s4','1960')-.17);slam('#h4c',w('s4','1960'));tl.set('#h4c .slab',{opacity:0},w('s4','two')-.12);slam('#h4d',w('s4','two'));
tl.fromTo('#cr4',{x:-800},{x:0,duration:.8,ease:'power2.out'},w('s4','land')-.3);tl.to('#cr4',{x:60,duration:A.s5-w('s4','rover')-.4,ease:'none'},w('s4','rover')+.2);tl.to('#cr4',{y:-9,rotation:-2,duration:.11,yoyo:true,repeat:23},w('s4','land'));
tl.fromTo('#tt',{x:-400},{x:1150,duration:A.s5-w('s4','through')+.1,ease:'none'},w('s4','through'));
// 5: the court
side('#ct_',A.s5-.2);slam('#h5',w('s5','no'));out('#h5',w('s5','money')-.36);[0,1,2].forEach(i=>drop('#bg'+i,w('s5','money')+i*.14,{y:-1300,s0:1,r:(i-1)*6}));slam('#h5b',w('s5','ready'));out('#h5b',w('s5','court')-.34);
tl.fromTo('#gv',{y:-1300,rotation:-60},{y:0,rotation:0,duration:.3,ease:'power4.in',transformOrigin:'90% 90%'},w('s5','court')-.28);tl.to('#gv',{rotation:-40,duration:.12,yoyo:true,repeat:3},w('s5','court')+.05);
tl.to('#gv',{y:-1400,duration:.2},w('s5','stop')-.25);drop('#st5',w('s5','stop'),{y:-1400,s0:1.1,r0:20,r:-5});tl.to('#ct_',{y:12,duration:.05,yoyo:true,repeat:5},w('s5','stop'));
// 5-6: four legs behind a curtain
side('#lg_',w('s5','reasons')-.2);hop('#cwb',w('s5','four'),20);slam('#h5c',w('s5','four'));out('#h5c',A.s6-.32);tl.to('#cur',{y:-1000,duration:.3,ease:'power3.in'},w('s6','cows')-.3);slam('#h6',w('s6','cows'));hop('#cwb',w('s6','cows')+.05,40);
tl.set(['#ct_','#jg_'],{opacity:0},w('s5','reasons')+.3);off('#lg_',w('s6','in')-.1,{y:-2100});
slam('#h6b',w('s6','ruin'));out('#h6b',w('s6','and')-.3);slam('#h6c',w('s6','no'));out('#h6c',A.s7-.2);
// 7
slam('#h7',w('s7','1954'));out('#h7',w('s7','one')-.38);slam('#h7b',w('s7','one'));
// 8: blame the cow
up('#en_',A.s8-.2);tl.fromTo('#dv',{x:-400},{x:0,duration:.4,ease:'back.out(1.3)'},w('s8','your'));tl.to('#dv',{rotation:7,duration:.18,yoyo:true,repeat:3,transformOrigin:'50% 100%'},w('s8','blame'));
tl.to(['#cw2','#cw3'],{rotation:1.5,duration:.4,yoyo:true,repeat:9,ease:'sine.inOut'},A.s8+.2);tl.set('#cw3',{opacity:0},0);tl.set('#cw3',{opacity:1},w('s8','cows')-.02);tl.set('#cw2',{opacity:0},w('s8','cows')-.02);slam('#h8',w('s8','cows'));hop('#cw3',w('s8','cows'),30);
