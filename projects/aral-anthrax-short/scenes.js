// 1: the drum on its island
tl.fromTo('#hk_',{scale:1.1},{scale:1,duration:1.5,ease:'expo.out'},0);tl.fromTo('#wv1',{x:0},{x:90,duration:A.s2+.1,ease:'none'},0);
tl.fromTo('#drum1',{y:-60,rotation:-7},{y:0,rotation:0,duration:.35,ease:'bounce.out'},0);hop('#off1',w('s1','island'),36);
tl.to('#h1 .slab',{y:-460,rotation:-12,duration:.18,stagger:.04,ease:'power3.in'},w('s1','soviet')-.35);
tl.to('#drum1',{rotation:5,duration:.09,yoyo:true,repeat:7,ease:'none'},w('s1','anthrax')-.05);slam('#h1b',w('s1','anthrax'));
off('#hk_',A.s2-.3,{y:-2100});
// 2 and 5-6: the map
KEYS=[[A.s2-.35,64,43,24,0],[w('s2','aral')+.2,60,45.1,120,0],[w('s2','earth'),60,45.1,150,0],[w('s2','lonely'),59.4,45.2,330,0],[A.s3,59.3,45.2,360,0],[A.s5-.3,63.5,42.6,62,0],[w('s5','fields'),62.8,43,66,0],[w('s5','sea')+.1,59.9,45,150,0],[A.s6-.1,59.8,45,165,0],[w('s6','touched'),59.3,45,330,0],[A.s7,59.3,45,350,0]];
pin('#pse',60,45.1,-120,-300,w('s2','aral'),w('s2','middle')-.1);pin('#pis',59.25,45.2,-100,200,w('s2','island'),A.s3);ring(0,59.24,45.18,1.05,w('s2','one'),A.s3+.1);
pin('#pye',60,46.9,-60,-190,A.s5+.1,w('s5','smaller')-.1);pin('#pye2',60,46.9,-60,-190,w('s5','island'),A.s6+.05);ring(1,59.25,44.85,1.2,w('s6','touched')-.1,w('s6','now'));
slam('#h2',w('s2','fourth'));out('#h2',w('s2','middle')-.32);
const F=[[62.0,42.3],[63.0,41.2],[64.6,39.9],[66.2,39.6],[68.6,40.6],[66.6,43.6],[64.9,44.7],[69.6,41.4],[60.6,42.1]],sea=[0,1,2,3,4].map(i=>$('#sea'+i)),isl=$('#isl');
TICK.push(t=>{
  const a=w('s5','sea')-.1,b=w('s5','smaller')+.35,c=w('s5','bigger')+.1;
  // each step down the shore: 1960, then what the satellites saw
  const lv=t<A.s5?0:t<a+.25?0:t<b?1:t<c?1.5:t<w('s6','touched')-.1?1.9:2.5;sea.forEach((e,i)=>e.style.opacity=(lv>=2?i===2:lv>=1?i===1:i===0)?1:0);
  isl.setAttribute('fill',t>w('s2','island')-.15&&t<A.s6+9?'#d3321d':'#e9c987');
  F.forEach((f,i)=>{const s=w('s5','cotton')-.05+i*.07,p=at(f[0],f[1]),k=ra(t,s,s+.22);put($('#ct'+i),p[0]-60,p[1]-110,k<1?1.25*Math.sin(k*1.9):1.18,(i%3-1)*8,k>0&&t<w('s5','so')+.3?1:0)});
});
slam('#h5',w('s5','bigger'));out('#h5',A.s6-.12);
// 3: three jars
up('#lab_',A.s3-.2);slam('#h3',w('s3','rebirth'));out('#h3',w('s3','anthrax')-.42);
[['anthrax','a'],['plague','b'],['smallpox','c']].forEach(([x,k],i)=>{const t=w('s3',x);drop('#jr'+i,w('s3','tested')+i*.22,{y:-1100,r0:16,s0:1,d:.3});tl.fromTo('#gm'+i,{scale:0,rotation:-90},{scale:1,rotation:(i-1)*12,duration:.45,ease:'back.out(2)'},t+.02);tl.to('#gm'+i,{y:-40,duration:.45,yoyo:true,repeat:3,ease:'sine.inOut'},t+.5);slam('#h3'+k,t)});
tl.set('#h3a .slab',{opacity:0},w('s3','plague')-.12);tl.set('#h3b .slab',{opacity:0},w('s3','smallpox')-.12);
// 4: the pit
side('#pit_',A.s4-.2);slam('#h4',w('s4','1988'));out('#h4',w('s4','hundred')-.34);
$$('.dr').forEach((e,i)=>tl.fromTo(e,{y:-1300,rotation:(rnd(i)-.5)*90},{y:0,rotation:(rnd(i+5)-.5)*22,duration:.34,ease:'power3.in'},w('s4','buried')-.2+i*.14));hop('#off3',w('s4','buried')+.3);
slam('#h4b',w('s4','hundred'));out('#h4b',w('s4','wall')-.32);tl.fromTo('#wl',{y:1100},{y:0,duration:.8,ease:'power3.out'},w('s4','wall')-.1);slam('#h4c',w('s4','water'));
off('#pit_',A.s5-.3,{y:-2100});out('#h4c',A.s5-.3);tl.to('#lab_',{x:-900,duration:.4,ease:'power3.in'},A.s4-.2);
// 6: the mouse
up('#wk_',w('s6','now')-.2);const mi=w('s6','in',1),mo=w('s6','out');
tl.fromTo('#ms1',{x:-520},{x:330,duration:mi-w('s6','now')+.25,ease:'none'},w('s6','now')-.05);tl.fromTo('#ms1',{y:0},{y:-14,duration:.09,yoyo:true,repeat:11},w('s6','now'));slam('#h6',mi);
tl.set('#ms1',{scaleX:-1},w('s6','and',1));tl.to('#ms1',{x:-560,duration:.75,ease:'power1.in'},mo-.3);out('#h6',w('s6','and',1)-.25);slam('#h6b',mo);
// 7: the race
side('#us_',A.s7-.2);slam('#h7',w('s7','2002'));out('#h7',w('s7','destroyed')-.34);
const ru=w('s7','american');[0,1].forEach(i=>{tl.fromTo('#hz'+i,{x:-600},{x:i?60:0,duration:w('s7','there')-ru+.2,ease:'power1.out'},ru-.1+i*.15);tl.fromTo('#hz'+i,{y:0},{y:-30,duration:.12,yoyo:true,repeat:9,ease:'sine.inOut'},ru-.1+i*.15)});
[0,1,2].forEach(i=>{const t=w('s7','destroyed')+i*.16;tl.fromTo('#x'+i,{scale:2.4,opacity:0},{scale:1,opacity:1,duration:.14,ease:'power4.in'},t);tl.to('#de'+i,{rotation:(i-1)*7,duration:.12,transformOrigin:'50% 100%'},t+.12)});
slam('#h7b',w('s7','destroyed'));out('#h7b',w('s7','people')-.36);slam('#h7c',w('s7','people'));hop('#hz0',w('s7','faster'),50);hop('#hz1',w('s7','faster')+.1,50);
// 8: the same island, no lake
up('#en_',A.s8-.2);tl.fromTo('#ms2',{y:-900,rotation:-40},{y:0,rotation:0,duration:.35,ease:'power3.in'},w('s8','secret')-.2);
slam('#h8',w('s8','don'));tl.fromTo('#fsh',{x:-600},{x:0,rotation:-9,duration:.5,ease:'back.out(1.2)'},w('s8','hide')-.1);tl.to('#off2',{rotation:6,transformOrigin:'50% 100%',duration:.2,yoyo:true,repeat:1,repeatDelay:.5},w('s8','behind'));hop('#ms2',w('s8','lake'),30);
