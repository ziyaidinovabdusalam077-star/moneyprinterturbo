const L=T.data.st,walk=(s,t,d,n=4)=>tl.fromTo(s,{y:0},{y:-16,duration:d/n/2,yoyo:true,repeat:n*2-1,ease:'sine.inOut'},t);
// 1: a camel with a city on its back
tl.fromTo('#hk_',{scale:1.1},{scale:1,duration:1.5,ease:'expo.out'},0);walk('#cr1',.2,4.6,9);tl.fromTo('#cr1',{x:-40},{x:40,duration:3.8,ease:'none'},0);
tl.to('#cgA1',{rotation:5,duration:.35,yoyo:true,repeat:9,ease:'sine.inOut'},.2).to('#cgB1',{rotation:-4,duration:.4,yoyo:true,repeat:9,ease:'sine.inOut'},.1);
tl.to('#h1 .slab',{y:-460,rotation:-12,duration:.18,ease:'power3.in'},w('s1','twenty')-.3);slam('#h1b',w('s1','twenty'));tl.to('#cr1',{x:1300,duration:.7,ease:'power2.in'},A.s2-.6);
// 2: a monastery of tents
up('#mo_',A.s2-.2);slam('#h2',w('s2','1639'));out('#h2',w('s2','tent',1)-.34);drop('#tp',w('s2','monastery'),{y:-1300,s0:1,r0:-6,d:.36});drop('#mk',w('s2','began')+.1,{y:-1200,s0:1});
$$('.gg').forEach((e,i)=>tl.fromTo(e,{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.45,ease:'back.out(2)'},w('s2','tents')-.05+i*.15));
slam('#h2b',w('s2','ger'));tl.to('#g4',{scale:1.25,y:-90,duration:.3,ease:'back.out(2)'},w('s2','this'));
// 3: taking one apart
side('#dn_',A.s3-.2);slam('#h3',w('s3','hour'));out('#h3',w('s3','camel')-.36);tl.set('#ld',{x:-1200},0);
const fly=(s,t,x,y,r)=>tl.to(s,{x,y,rotation:r,duration:.45,ease:'power3.in'},t);hop('#hd',w('s3','roof'));fly('#pr',w('s3','roof'),300,-1500,60);hop('#hd',w('s3','walls'));fly('#pw',w('s3','walls'),-1100,100,-20);hop('#hd',w('s3','door'));fly('#pd',w('s3','door'),900,-1000,140);
tl.to('#ld',{x:0,duration:.6,ease:'power2.out'},w('s3','camel')-.35);walk('#ld',w('s3','camel')-.35,.6,2);drop('#pk',w('s3','does'),{y:-1000,s0:1});slam('#h3b',w('s3','camel')+.1);
tl.to('#ld',{x:1300,duration:.8,ease:'power2.in'},A.s4-.7);
// 4: the whole city leaves
up('#go_',A.s4-.2);$$('.grs').forEach((e,i)=>tl.to(e,{scaleY:0,transformOrigin:'50% 100%',duration:.25,ease:'power2.in'},w('s4','grass')-.1+i*.07));slam('#h4',w('s4','gone'));out('#h4',w('s4','they',1)-.3);
const a4=w('s4','they'),t1=w('s4','temples'),t2=w('s4','monks'),t3=w('s4','markets');
tl.fromTo('#cv',{x:1150},{x:0,duration:t1-a4,ease:'power3.out'},a4).to('#cv',{x:-820,duration:t2-t1-.3,ease:'power2.inOut'},t1+.3).to('#cv',{x:-1640,duration:t3-t2-.3,ease:'power2.inOut'},t2+.3).to('#cv',{x:-1700,duration:.6,ease:'none'},t3+.1);
[0,1,2].forEach(i=>{walk('#cv'+i,a4,t3-a4+.6,8);tl.to('#cw'+i,{rotation:i%2?4:-4,duration:.3,yoyo:true,repeat:14,ease:'sine.inOut'},a4)});
[['a',t1],['b',t2],['c',t3]].forEach(([k,t])=>slam('#h4'+k,t));tl.set('#h4a .slab',{opacity:0},t2-.12);tl.set('#h4b .slab',{opacity:0},t3-.12);off('#go_',A.s5-.3,{y:-2100});tl.set('#h4c .slab',{opacity:0},A.s5-.15);
// 5-7: the map
KEYS=[[A.s5-.35,103,46.5,30,0],[w('s5','map')+.2,104,47.3,105,0],[w('s5','same'),104.2,47.3,118,0],[A.s6-.2,104.4,47.3,122,0],[w('s6','right')+.1,106.8,47.75,260,0],[A.s7-.1,106.85,47.8,280,0],[w('s7','new')-.2,104.9,48,150,0],[A.s8,104.8,48,160,0]];
const s0=w('s5','look')+.1,st=i=>s0+i*.1;line('#rt',L,s0,st(27)+.05);
L.forEach((p,i)=>pin('#d'+i,p[0],p[1],-32,-32,st(i),i===27?1e9:w('s6','today'),0));
pin('#pub',106.9,47.92,-170,185,w('s6','ulaan'),A.s8+1);ring(0,106.9,47.92,1,w('s6','right'),w('s7','now'));
line('#nw',[[106.9,47.92],[105.9,47.95],[104.6,47.7],[103.5,47.4],[102.85,47.2]],w('s7','building'),w('s7','city'));pin('#pnc',102.8,47.2,-20,60,w('s7','city'),A.s8+1);
TICK.push(t=>{
  const p=ra(t,w('s5','imagine')-.1,w('s5','imagine')+.25),q=ra(t,A.s6-.1,A.s6+.15);put($('#ps'),560,560+1400*(1-ez(p))+1400*q,1,4*Math.sin(t*9),p>0&&q<1?1:0);
  const l=ra(t,w('s5','postman')-.2,w('s5','postman'));put($('#lt'),190,700-900*(1-l*l)+1400*q,1,-8+3*Math.sin(t*12),l>0&&q<1?1:0);
  const g=w('s7','government'),k=ra(t,g-.1,A.s8+.1),o=t>g-.1?1:0,c=at(106.6-3.2*k,47.93-.45*k),b=10*Math.abs(Math.sin(t*9)),f=$('#cmg');
  f.style.transform=`translate(${c[0]-165}px,${c[1]-150-b}px) scaleX(-1)`;f.style.opacity=o;put($('#gv'),c[0]-125,c[1]-272-b,1,3*Math.sin(t*9),o);
});
slam('#h5',w('s5','every'));out('#h5',w('s5','imagine')-.34);slam('#h6',w('s6','1778'));out('#h6',w('s6','right')-.34);
$$('.pp').forEach((e,i)=>{tl.fromTo(e,{y:-700},{y:0,duration:.25,ease:'power3.in'},w('s6','almost')-.1+i*.04);if(i<5)tl.to(e,{y:-46,duration:.14,ease:'back.out(3)'},w('s6','half')+.25+i*.1);else tl.to(e,{opacity:.35,duration:.2},w('s6','half')+.3)});
slam('#h7',w('s7','half'));out('#h7',w('s7','and')-.3);slam('#h7b',w('s7','government'));
// 8: loud neighbours
up('#en_',A.s8-.2);tl.set('#cr2',{x:-1300},0);const ld=w('s8','loud'),j=w('s8','just');
tl.to('#nb',{rotation:2,duration:.08,yoyo:true,repeat:23,ease:'none'},w('s8','neigh')-.1);tl.to('#bx',{y:-26,duration:.13,yoyo:true,repeat:13,ease:'sine.inOut'},w('s8','neigh')-.1);
[0,1,2].forEach(i=>{pop('#nt'+i,w('s8','neigh')+i*.18,(i-1)*14);tl.to('#nt'+i,{y:-70,duration:.4,yoyo:true,repeat:3,ease:'sine.inOut'},w('s8','neigh')+.5+i*.18);tl.to('#nt'+i,{opacity:0,duration:.1},j-.2)});
tl.to('#hs',{x:-700,duration:.35,ease:'power3.in'},j-.45);tl.to(['#nb','#bx'],{x:800,duration:.4,ease:'power3.in'},j-.5);
tl.to('#cr2',{x:0,duration:.8,ease:'power2.out'},j-.35);walk('#cr2',j-.35,2.2,5);tl.to('#cr2',{x:-40,duration:.5},D-.5);slam('#h8',j);
