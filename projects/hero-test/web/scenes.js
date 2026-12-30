// Test: a 3D character on the flat map. Bearing 90 lays Chile on its side: north is left, Argentina is up.
window.HERO_USE=['Rogue'];
function setup(){
  const PATH=[[-18.6,-69.9],[-23,-69.2],[-30,-70.7],[-36,-71.9],[-42,-72.4],[-46,-72.4],[-50,-72.7],[-53,-71.4]],spine=poly(PATH.map(p=>[p[1],p[0]]),20);
  const chl=V.P.chl,near=(t,a,b)=>er(t,tm(a),tm(b)),R0=tm('a2')-.1,R1=tm('a3')-.15,LAND_=tm('a1.chile'),PT=tm('a3.border')-.35,CH=tm('a3$')+.25;
  const go=t=>{const x=ramp(t,R0,R1),e=.12,v=1/(1-e);return x<e?v*x*x/2/e:x>1-e?1-v*(1-x)*(1-x)/2/e:v*(x-e/2)}; // short start and stop, steady run between them
  const PX=1500; // length of the run on screen, px
  function hero(t){const f=clamp(go(t)),h=lerp(330,430,er(t,R1,R1+1.4)),v=tipOf(spine,Math.max(.0001,f)),p=pv(v);
    const fall=ramp(t,LAND_-.45,LAND_),lift=(1-fall*fall)*900,sq=t<LAND_?1.06:1-.16*Math.sin(Math.PI*clamp((t-LAND_)/.22))*(1-ramp(t,LAND_,LAND_+.25)*.3);
    if(t<LAND_-.45)return;
    const run=er(t,R0-.12,R0+.12)*(1-er(t,R1-.12,R1+.14)),jump=t<LAND_?1:1-ramp(t,LAND_+.2,LAND_+.45),cheer=er(t,CH,CH+.25),pt=er(t,PT,PT+.4)*(1-er(t,CH-.1,CH+.15)),idle=Math.max(0,1-run-jump-cheer);
    const yaw=lerp(lerp(8,68,er(t,R0-.2,R0+.1)),lerp(-38,0,er(t,CH-.1,CH+.3)),er(t,R1-.05,R1+.35));
    const tip=pv(tipOf(V.L.bord,.27)); // the place he points at
    if(t>LAND_&&t<LAND_+.6){const e=(t-LAND_)/.6;g.save();g.globalAlpha=1-e;g.strokeStyle=C.paper;g.lineWidth=7*(1-e)+1;g.beginPath();g.ellipse(p[0],p[1],40+190*out(e),(40+190*out(e))*.42,0,0,7);g.stroke();g.restore()}
    HERO.draw(p[0],p[1],h,{yaw,tilt:16,lift,sq,clips:[[t<LAND_?'Jump_Idle':'Jump_Land',t<LAND_?t:t-LAND_,jump],['Running_A',HERO.phase('Running_A',f*PX,330),run],['Idle',t,idle],['Cheer',t-CH,cheer]],point:{x:tip[0],y:tip[1],w:pt,arm:'r'}})}
  film({loop:1,cards:[],
  shots:[M(0,[[0,-34,-68,9000,0,0],[1.75,-33.5,-69.5,5500,24,90,0,60],['a2',-33.5,-69.5,5400,26,90,0,60],['a3',-34.5,-69.5,5100,28,90,0,60],['a3.its',-40.5,-68.6,3700,32,90,0,70],['a3$',-41,-68.4,3450,34,90,0,70],[DUR,-41,-68.4,3330,34,90,0,70]],{scrim:0,bord:.35,fn:(t,a)=>{
    const k=near(t,.3,1.4);fillV(chl,C.red,k*.42);for(const r of chl)if(r.length>260)strokeV(r,{c:C.red,w:3.5,al:k,case:'rgba(5,24,33,.6)',cw:4});
    strokeV(spine,{a:clamp(go(t)),c:C.paper,w:7,dash:[4,17],al:(t>R0?1:0)*(1-.55*near(t,'a3','a3.border')),case:'rgba(5,24,33,.55)'});
    const b=er(t,PT,tm('a3.argentina')+.5);if(b>0){const s=er(t,tm('a3.top')-.2,tm('a3.top')+.3);strokeV(V.L.bord,{a:b,c:C.och,w:8+4*s,case:'rgba(5,24,33,.8)',glow:C.och,blur:24+22*s});if(b>=1)strokeV(V.L.fuego,{a:near(t,'a3.it','a3.it+.5'),c:C.och,w:8+4*s,case:'rgba(5,24,33,.8)',glow:C.och})}
    area('ARGENTINA',-64.4,-36.5,near(t,'a3.argentina-.15','a3.argentina+.3'),92);
    area('CHILE',-76.4,-37.5,near(t,'a3.its','a3.border'),84,'#ffb19c');
    area('THE ANDES',-68.2,-33,near(t,'a3.andes-.2','a3.andes+.2'),60,C.och);
    hero(t)}})],
  texts:[X_('a1.chile-.05','a2-.1','CHILE',{al:'center',x:W/2,y:250,z:200}),
   {a:'a2.more-.1',b:'a3.its-.1',s:'',fn:(t,w,x)=>{const n=Math.round(4000*clamp(go(t)*1.03))
     ;RI(`${thin(n)}${n>=4000?'+':''} KM`,W/2,230,t,x.t0,x.t1,{s:180,al:'center'})}}],
  fx:[['whoosh',.1,.3],['stamp','a1.chile',.5],['boom','a1.chile',.3],['rise','a3.border-.4',.25],['ping','a3.top',.3]],
  music:[[0,'travel',3]]});
}
