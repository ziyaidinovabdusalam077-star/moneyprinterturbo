// Shot list for the Chile film. Times refer to spoken words (see mapkit/web/engine.js)
const RED=[1,.42,.2],GOLD=[1,.72,.25],GRN=[.35,.85,.5],ICE=[.55,.85,1];
const SG=[-70.65,-33.45],near=(t,a,b)=>er(t,tm(a),tm(b)),sk=(t,q)=>ramp(t,q.a,q.b);
function rings(t,c,k,n=5,max=60,al=1){for(let i=0;i<n;i++){const d=(k*1.3-i*.075)*max;if(d<=.6)continue;const R=[];for(let j=0;j<=120;j++){const th=j/120*2*Math.PI,a=d*Math.PI/180,l=c[1]*Math.PI/180,la=Math.asin(Math.sin(l)*Math.cos(a)+Math.cos(l)*Math.sin(a)*Math.cos(th)),lo=c[0]*Math.PI/180+Math.atan2(Math.sin(th)*Math.sin(a)*Math.cos(l),Math.cos(a)-Math.sin(l)*Math.sin(la));R.push([lo*180/Math.PI,la*180/Math.PI])}strokeV(poly(R,2),{c:i?C.och:C.red,w:i?4:9,al:al*(1-i*.15),case:HALO})}}
function wallTag(t,s,lo,la,k,o={}){if(k<=0)return;const p=pr(lo,la);if(p[2]<0)return;TX(s,p[0]+(o.dx||0),p[1]+(1-out(k))*24,k,{s:o.s||62,w:800,al:o.al||'center',c:o.c||C.paper})}
function setup(){
  const CU=o=>(t,q)=>cut(t,typeof o=='function'?o(t,q):o);
  const chile=(al,c=C.red)=>outline(V.P.chl0,al,c,{fill:c,fa:.35,w:5});
  film({cards:[],texts:[],end:()=>{},shots:[
  M('a1',[['a1',-36,-70,7200,0,0],['a1.wide',-36,-70,6000,0,0],['a1.put',-36,-70,6200,0,0],['a1.put+1.7',50,12,6800,0,0],['a1$',50,12,6300,0,0]],{u:t=>({uA:[...RED,.95*(1-near(t,'a1.put','a1.put+.5'))]}),scrim:0,fn:(t,a)=>{const k=near(t,'a1.put+.5','a1.put+1.2');if(k>0)outline(moveShape(V.P.chl0,-71,-37,12,51.5),k*a,C.red,{fill:C.red,fa:.75,w:4})}})]});
}
