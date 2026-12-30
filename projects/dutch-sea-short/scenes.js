// 1: a man fishes land out of the sea; the sea pulls it back
const sway=(s,t0,n)=>tl.to(s,{rotation:1.6,transformOrigin:'60% 10%',duration:.6,yoyo:true,repeat:n,ease:'sine.inOut'},t0);
tl.fromTo('#lft1',{y:150},{y:110,duration:w('s1','pulled')-.1,ease:'none'},0);tl.to('#lft1',{y:-20,duration:.5,ease:'back.out(1.4)'},w('s1','pulled')-.1);tl.to('#mn1',{rotation:-7,transformOrigin:'50% 100%',duration:.25,yoyo:true,repeat:1},w('s1','pulled')-.1);
tl.to('#h1 .slab',{y:-460,rotation:-12,duration:.18,ease:'power3.in'},w('s1','sea')-.3);
tl.fromTo('#ar1',{y:1300},{y:0,duration:.35,ease:'back.out(1.3)'},w('s1','still')-.3);tl.to('#lft1',{y:70,duration:.16,yoyo:true,repeat:3,ease:'power2.inOut'},w('s1','wants'));tl.to('#ar1',{y:80,duration:.16,yoyo:true,repeat:3,ease:'power2.inOut'},w('s1','wants'));
slam('#h1b',w('s1','sea',1));off('#hk_',A.s2-.3,{y:-2100});
// 2-3: one basin, built piece by piece
up('#bs_',A.s2-.2);drop('#dy',w('s2','wall'),{y:-1200,s0:1,r0:-6});tl.to('#bs_',{y:10,duration:.05,yoyo:true,repeat:3},w('s2','wall'));slam('#h2',w('s2','dike'));tl.to('#h2 .slab',{y:-520,duration:.18,ease:'power3.in'},w('s2','very')-.3);
drop('#dk1',w('s2','bathtub'),{y:-900,s0:1});slam('#h2b',w('s2','bathtub'));tl.to('#h2b .slab',{y:-520,duration:.18,ease:'power3.in'},A.s3-.15);
drop('#ml0',w('s3','windmill'),{y:-1100,s0:1,r0:6});tl.fromTo('#stp',{y:220},{y:0,duration:.3,ease:'back.out(1.3)'},w('s3','you',1)-.1);[1,2,3].forEach(i=>drop('#ml'+i,w('s3','four')+(i-1)*.16,{y:-1300,s0:1,r0:6}));
slam('#h3',w('s3','lift'));out('#h3',w('s3','four')-.32);tl.to('#ml0',{x:7,duration:.05,yoyo:true,repeat:9},w('s3','lift'));slam('#h3b',w('s3','stairs')-.25);
tl.to('#dk1',{x:500,rotation:20,duration:.5,ease:'power2.in'},w('s3','row'));
const q0=w('s3','scoops'),q1=w('s3','but')-.1,q2=w('s3','each'),q3=w('s3','stairs')+.3,PTS=[[1010,1120],[930,1010],[860,1060],[780,950],[710,1000],[630,890],[560,940],[440,770],[300,890]];
TICK.push(t=>{
  // water level inside the wall
  const lv=900+60*ra(t,q0,q1)+190*ra(t,q2-.3,q3);$('#bw').setAttribute('y',lv);$('#bwt').setAttribute('d',`M440 ${lv}H1080`);const dk=$('#dk1');dk.style.top=(770+(lv-900)+6*Math.sin(t*5))+'px';
  // sails turn when there is work
  for(let i=0;i<4;i++){const a=i?w('s3','row'):q0,m=i?0:(t>q1&&t<w('s3','row')?1:0),u=Math.max(0,Math.min(t,i?99:q1)-a)+(i?0:Math.max(0,t-w('s3','row')));$('#sa'+i).style.transform=`rotate(${20+i*13+u*130}deg)`}
  // drops climb the stairs
  for(let i=0;i<8;i++){const e=$('#dr'+i),solo=t<q2-.3,on=(t>q0&&t<q1)||(t>q2-.3&&t<w('s3','one',2)),k0=solo?6:0,n=8-k0,p=(((t*(solo?1.1:.55)+i/8)%1)*n),j=Math.floor(p),f=p-j,a=PTS[k0+j],b=PTS[k0+j+1];e.setAttribute('cx',a[0]+(b[0]-a[0])*f);e.setAttribute('cy',a[1]+(b[1]-a[1])*f-34*Math.sin(f*Math.PI));e.style.opacity=on?1:0}
});
side('#mz_',w('s3','one',2)-.2);tl.fromTo('.m43',{opacity:0},{opacity:1,duration:.01,stagger:.021},w('s3','lake')-.15);slam('#h3c',w('s3','forty'));tl.set('#bs_',{opacity:0},w('s3','one',2)+.25);
// 4: mud, boot, plane, reeds
up('#md_',A.s4-.2);tl.set('#mz_',{opacity:0},A.s4+.25);slam('#h4',w('s4','soup'));out('#h4',w('s4','one')-.32);
tl.fromTo('#mm',{x:620},{x:0,duration:w('s4','step')-w('s4','soup')+.1,ease:'none'},w('s4','soup')-.15);tl.to('#mm',{y:170,duration:.5,ease:'power2.in'},w('s4','step')+.05);tl.to('#mm',{y:-60,rotation:14,duration:.18,ease:'power2.out'},w('s4','boot')-.1);tl.to('#mm',{x:720,y:-20,rotation:-8,duration:.8,ease:'power1.in'},w('s4','boot')+.15);
tl.fromTo('#bt',{opacity:0},{opacity:1,duration:.01},w('s4','boot')-.1);tl.fromTo('#bt',{y:50,rotation:18},{y:0,rotation:12,duration:.2,immediateRender:false},w('s4','boot')-.1);tl.to('#bt',{y:170,duration:.9,ease:'power1.in'},w('s4','sowed'));
slam('#h4a',w('s4','boot'));tl.to('#h4a .slab',{y:-520,duration:.18,ease:'power3.in'},w('s4','from')-.36);
const p0=w('s4','from')-.45,p1=w('s4','roots')+.1;tl.fromTo('#pl',{x:-560},{x:1200,duration:p1-p0,ease:'none'},p0);tl.to('#pl',{y:-24,duration:.4,yoyo:true,repeat:3,ease:'sine.inOut'},p0);
const RX=[330,440,560,680,800,900,1000],px=t=>-560+1760*ra(t,p0,p1);
RX.forEach((x,i)=>{const t=p0+(p1-p0)*((x+380)/1760);tl.fromTo('#re'+i,{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.7,ease:'back.out(1.5)'},t+.35)});
tl.to('.rts',{strokeDashoffset:0,duration:.6,stagger:.05,ease:'power2.out'},w('s4','roots')-.1);
tl.fromTo('#dry',{opacity:0},{opacity:1,duration:.7},w('s4','drink'));tl.fromTo('#grn',{opacity:0},{opacity:1,duration:.3},w('s4','reed',1));slam('#h4b',w('s4','reed',1));out('#h4b',A.s5-.15);
TICK.push(t=>{for(let i=0;i<14;i++){const e=$('#sd'+i),x=300+i*52,a=p0+(p1-p0)*((x+380)/1760),u=ra(t,a,a+.45);e.setAttribute('cx',x);e.setAttribute('cy',650+290*u*u);e.style.opacity=u>0&&u<1?1:0}
  for(let i=0;i<5;i++){const e=$('#pw'+i),on=t>w('s5','pump')&&t<Z.s5,u=(t*1.3+i/5)%1;e.setAttribute('cx',425-320*u);e.setAttribute('cy',(775+(+gsap.getProperty('#grd','y')||0))*(1-u)+835*u-190*Math.sin(u*Math.PI));e.style.opacity=on?1:0}});
// 5: the land sinks
tl.to('.rts',{opacity:0,duration:.2},A.s5);tl.to('.reeds',{scaleY:0,duration:.25,stagger:.03},A.s5-.1);
drop('#hs',w('s5','ground')+.1,{y:-1100,s0:1});drop('#cw',w('s5','ground')+.3,{y:-1100,s0:1});tl.to('.crk',{strokeDashoffset:0,duration:.4,stagger:.05},w('s5','shrinks')-.1);
tl.fromTo('#lvl',{scaleX:0,transformOrigin:'0% 50%'},{scaleX:1,duration:.35,ease:'power3.out'},w('s5','new')-.1);
tl.to('#grd',{y:75,duration:.5,ease:'power2.in'},w('s5','sinks')-.2);slam('#h5',w('s5','sinks'));out('#h5',w('s5','pump')-.32);
drop('#pu',w('s5','pump'),{y:-900,s0:1});tl.to('#pu',{x:4,duration:.05,yoyo:true,repeat:59},w('s5','pump')+.25);
tl.to('#grd',{y:165,duration:.7,ease:'power2.in'},w('s5','sinks',1)-.2);slam('#h5b',w('s5','trap'));tl.to('#cw',{rotation:-8,duration:.15,yoyo:true,repeat:3},w('s5','trap'));
off('#md_',A.s6-.3,{y:-2100});
// 6-7: the bay on the map
KEYS=[[A.s6-.35,5.0,52.6,260,3],[w('s6','1916')-.1,5.15,53.0,470,0],[w('s6','so')+.1,5.2,52.98,520,0],[w('s6','thirty')-.1,5.22,52.95,900,-3],[w('s6','big')-.1,5.25,52.9,760,0],[w('s7','made'),5.45,52.6,620,0],[w('s7','four')-.1,5.5,52.63,620,2],[A.s8,5.5,52.6,680,2]];
const FL=[[[4.7,53.45],[5.05,53.15],[5.3,52.85],[5.35,52.65]],[[5.2,53.5],[5.25,53.1],[5.55,52.85],[5.75,52.7]],[[4.5,53.3],[4.95,53.05],[5.15,52.75],[5.1,52.5]]],DK=[[4.98,52.93],[5.05,52.95],[5.2,53.02],[5.33,53.07],[5.42,53.09]];
FL.forEach((p,i)=>line('#fl'+i,p,w('s6','1916')+.3+i*.12,w('s6','broke')+.35+i*.12));line('#dkb',DK,w('s6','shut')-.1,w('s6','whole'));line('#dkl',DK,w('s6','shut')-.1,w('s6','whole'));
pin('#pba',5.3,52.72,-150,40,A.s6+.3,w('s6','thirty')-.3);pin('#pam',4.9,52.37,-250,10,A.s6+.2,w('s6','1916')-.2);pin('#p32',5.22,53.02,-60,60,w('s6','thirty')+.4,A.s7);pin('#pfl',5.55,52.5,-130,108,w('s7','province'),A.s8+1);
slam('#h6',w('s6','1916'));out('#h6',w('s6','so')-.32);slam('#h6b',w('s6','thirty'));tl.to('#h6b .slab',{y:-520,duration:.18,ease:'power3.in'},w('s6','big')-.36);slam('#h6c',w('s6','big'));out('#h6c',A.s7-.2);slam('#h7',w('s7','four'));tl.to('#h7 .slab',{y:-520,duration:.18,ease:'power3.in'},w('s7','on')-.32);slam('#h7b',w('s7','bottom'));
const HP=[[5.2,52.38],[5.35,52.44],[5.5,52.52],[5.66,52.47],[5.75,52.56],[5.7,52.7],[5.85,52.74]];
TICK.push(t=>{
  const k=ra(t,w('s6','so'),w('s6','so')+.25);for(let i=0;i<3;i++)if(k>0)$('#fl'+i).style.opacity=1-k;
  $('#bay').setAttribute('fill',t>w('s6','door',1)-.02?'#8fd0d3':'#2f7f86');$('#flv').style.opacity=ra(t,w('s7','made'),w('s7','province')+.1);
  HP.forEach((p,i)=>{const a=w('s7','four')+i*.13,u=ra(t,a-.2,a),c=at(...p);put($('#ho'+i),c[0]-38,c[1]-80-500*(1-u*u),1,0,u>0?1:0)});
  const v=ra(t,w('s7','on')-.1,A.s8+.2);put($('#fi'),-260+820*v,800+14*Math.sin(t*8),1,6*Math.sin(t*8),v>0?1:0);
});
// 8: the switch
up('#en_',A.s8-.2);sway('#lft2',A.s8+.1,9);tl.fromTo('#sw',{y:-1500},{y:0,duration:.35,ease:'power4.in'},w('s8','pumps')-.35);tl.fromTo('#lv',{y:-1500},{y:0,duration:.35,ease:'power4.in'},w('s8','pumps')-.35);
tl.fromTo('#ar2',{y:1300,x:-60},{y:230,x:-60,duration:.6,ease:'power2.out'},w('s8','anything'));tl.to('#ar2',{y:-10,x:-300,rotation:-26,duration:.55,ease:'power2.inOut'},w('s8','just')-.1);
slam('#h8',w('s8','off'));tl.to('#ar2',{x:-285,duration:.06,yoyo:true,repeat:15},w('s8','off'));tl.to('#mn2',{rotation:-10,transformOrigin:'50% 100%',duration:.12,yoyo:true,repeat:5},w('s8','off'));
