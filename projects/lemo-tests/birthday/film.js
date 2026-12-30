import {clamp,lerp,seg,ss,eio,eo,back,spring,hash,TAU} from '/core/lib.js';
export default ({g,w,s,e,dur,sub})=>{
const INK='#24242C',PAPER='#F3F0EA',MUTE='#9C978C',TINT='#D8D2C5',RED='#EB4A2A',ev=[];
// paper grain, drawn once
const pc=document.createElement('canvas');pc.width=1920;pc.height=1080;{const c=pc.getContext('2d');c.fillStyle=PAPER;c.fillRect(0,0,1920,1080);const d=c.getImageData(0,0,1920,1080);for(let i=0;i<d.data.length;i+=4){const n=(hash(i*.0137)-.5)*5;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}c.putImageData(d,0,0)}
// one even-hose person. o:{h,rot,lw,col,head,L:[x,y],R:[x,y],lean,sc,dip}; hands in units of h, y up
function man(x,y,o={}){const h=o.h||300,sc=o.sc??1;if(sc<=.01)return;const lw=o.lw||8*clamp(Math.sqrt(h/380),.3,1.05);
 g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(h*sc,-h*sc);g.lineWidth=lw/h;g.lineCap=g.lineJoin='round';g.strokeStyle=o.col||INK;
 const dip=o.dip||0,ln=o.lean||0,hip=[ln*.25,.43-dip],nk=[ln*.8,.76-dip],q=(a,c,b)=>{g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...c,...b);g.stroke()};
 for(const k of [-1,1]){const ft=[k*.085+(o.step?k*o.step:0),o.lift&&k==o.lift[0]?o.lift[1]:0];q(hip,[(hip[0]+ft[0])/2+k*(.02+dip*.6),(hip[1]+ft[1])/2+.03],ft)}
 q(hip,[ln*.4,.6-dip],nk);const sh=[nk[0],nk[1]-.045];
 for(const [k,H] of [[-1,o.L],[1,o.R]]){const t=H||[k*.13,.4-dip];const mx=(sh[0]+t[0])/2,my=(sh[1]+t[1])/2,dx=t[0]-sh[0],dy=t[1]-sh[1],d=Math.hypot(dx,dy)||1,b=Math.max(0,.36-d)*.9;q(sh,[mx+k*b*Math.abs(dy)/d,my-b*Math.abs(dx)/d],t)}
 g.beginPath();g.arc(nk[0]+ln*.12+(o.tilt||0)*.05,nk[1]+.1,.098,0,TAU);g.fillStyle=o.red?RED:PAPER;g.fill();if(o.red)g.strokeStyle=RED;g.stroke();g.restore()}
const txt=(x,y,t,z,o={})=>{g.save();g.globalAlpha=o.a??1;g.font=`${o.w||600} ${z}px Jost`;g.letterSpacing=(o.ls??-2)+'px';g.fillStyle=o.c||INK;g.textAlign=o.al||'left';g.fillText(t,x,y);g.restore()};
const inn=(t,a,b=1e9)=>{const i=eo(seg(t,a,a+.4)),q=1-seg(t,b-.25,b);return{a:Math.min(i,q),dy:(1-i)*22}};
const big=(t,a,b,x,y,str,z,o={})=>{const q=inn(t,a,b);if(q.a>0)txt(x,y+q.dy,str,z,{...o,a:q.a})};
const pop=(t,a)=>t<a?0:spring(t-a,9,.45);
const T2=s('b2')-.15,T183=w('b2','hundred'),T3=s('b3'),T23=w('b3','twentythree'),T4=s('b4')-.2,Tp=w('b4','pairs'),T5=s('b5')-.25,Ta=w('b5','two'),Tb=w('b5','three'),Tc=w('b5','five'),T6=s('b6')-.2,T253=w('b6','fiftythree'),Tm=w('b6','match'),T7=s('b7')-.2,T97=w('b7','ninetyseven'),T8=s('b8')-.15,Tu=w('b8','unless')-.1;
// opening row
const row=[...Array(9)].map((_,i)=>({x:980+((i%2?1:-1)*Math.ceil(i/2))*100,t:.25+i*.36*(1-i*.028)}));row.forEach((r,i)=>ev.push({t:r.t,type:'pop',n:i}));
// the 183
const crowd=[...Array(183)].map((_,i)=>{const c=i%23,r=i/23|0;return{x:700+c*49+(r%2)*20,y:250+r*92,t:T183+.05+hash(i+3)*1.0,k:0,i}});
const order=crowd.map(c=>c.i).sort((a,b)=>hash(a*3.3)-hash(b*3.3));const keep=new Set(order.slice(0,23));const pairR=[...keep].slice(4,6);
[0,.12,.24,.36,.48,.6,.72,.84,.96].forEach((d,i)=>ev.push({t:T183+.05+d,type:'pop',n:i%7,g:.5}));ev.push({t:T3+.35,type:'sweep'},{t:T23,type:'hit'},{t:T23+.75,type:'match'});
// rings
function ring(t,n,cx,cy,Rr,h,t0,lines,o={}){const P=[...Array(n)].map((_,i)=>-Math.PI/2+(i+.0)/n*TAU+(o.spin||0));let k=0;const m=n*(n-1)/2,mat=o.match||[];
 const pt=i=>[cx+Math.cos(P[i])*Rr,cy+Math.sin(P[i])*Rr];g.lineCap='round';
 for(let d=1;d<=n>>1;d++)for(let i=0;i<n;i++){const j=(i+d)%n;if(d*2===n&&i>=n/2)continue;const a=clamp((lines*m-k)/(o.soft||1));k++;if(a<=0)continue;const A=pt(i),B=pt(j);g.beginPath();g.moveTo(...A);g.lineTo(lerp(A[0],B[0],a),lerp(A[1],B[1],a));g.lineWidth=o.lw||3;g.strokeStyle=n>30?'#C9C3B6':n>8?'#ABA598':INK;g.stroke()}
 const red=new Set();for(const [a,b,tt] of mat){const u=eo(seg(t,tt,tt+.45));if(u<=0)continue;const A=pt(a),B=pt(b);g.beginPath();g.moveTo(...A);g.lineTo(lerp(A[0],B[0],u),lerp(A[1],B[1],u));g.lineWidth=(o.lw||3)+5;g.strokeStyle=RED;g.stroke();red.add(a);if(u>.95)red.add(b)}
 for(let i=0;i<n;i++){const q=pt(i),ph=t*2.2+i*1.7,up=red.has(i)?.25:0;man(q[0],q[1],{h,rot:P[i]+Math.PI/2,sc:pop(t,t0+i*(o.st??.03)),red:red.has(i),L:[-.16-.05*up,.42+.02*Math.sin(ph)+up*1.6],R:[.16+.05*up,.42+.02*Math.cos(ph)+up*1.6],lean:.02*Math.sin(ph*.7)})}}
const small=[[2,Ta],[3,Tb],[5,Tc]];small.forEach(([n,a],i)=>ev.push({t:a,type:'pop',n:i*2},{t:a+.45,type:'clasp',n:i}));
for(let i=0;i<14;i++)ev.push({t:T6+.15+i*.05,type:'pop',n:i%8,g:.5});ev.push({t:w('b6','make'),type:'fill',d:T253+.9-w('b6','make')},{t:Tm-.55,type:'match'});
for(let i=0;i<10;i++)ev.push({t:T7+.1+i*.05,type:'pop',n:i%8,g:.4});[0,.35,.7].forEach(d=>ev.push({t:T97+d,type:'match'}));
for(let i=0;i<7;i++)ev.push({t:T8+.1+i*.09,type:'pop',n:i});ev.push({t:Tu,type:'sweep'},{t:Tu+2.0,type:'hit',soft:1});
ev.push({t:Tp-.2,type:'clasp',n:3},{t:Tp,type:'match'});
const cut=[T2,T4,T5,T6,T7,T8];cut.forEach(t=>ev.push({t,type:'air'}));
const gl=(y,a=1)=>{g.fillStyle=TINT;g.globalAlpha=a;g.fillRect(124,y,1672,4);g.globalAlpha=1};
const M23=[[3,14,Tm-.55]],M50=[[4,21,T97],[12,40,T97+.35],[30,47,T97+.7]];
function draw(t){g.drawImage(pc,0,0);
 if(t<T2){gl(840);big(t,.1,T2,124,250,'How many people',96);big(t,.45,T2,124,350,'before two of them',96,{c:INK});big(t,w('b1','share')-.3,T2,124,450,'share a birthday?',96);
  for(const [i,r] of row.entries()){const ph=t*2+i,look=seg(t,2.6+i*.05,3)*Math.sin(ph*.8);const hop=pop(t,r.t);man(r.x+i%2*0,840,{h:270,sc:hop,lean:.03*Math.sin(ph)+look*.05,L:[-.15,.42+.02*Math.sin(ph)],R:i==4&&t>2.2?[.1,lerp(.4,.9,eo(seg(t,2.2,2.5)))]:[.15,.42+.02*Math.cos(ph)],tilt:look})}}
 else if(t<T4){const gone=seg(t,T3+.35,T3+1.1);
  big(t,T183-.1,T3+.3,124,520,'183?',210);big(t,T183+.5,T3+.3,130,600,'half of 365 days',44,{c:MUTE,w:500,ls:0});
  big(t,T23-.05,T4,124,520,'23',300);big(t,T23+.6,T4,134,600,'chance of a shared birthday: 50.7%',34,{c:MUTE,w:500,ls:0});
  for(const c of crowd){const k=keep.has(c.i),q=eio(seg(t,T3+.95,T23+.25)),sc=pop(t,c.t)*(k?1:1-ss(seg(t,T3+.35+hash(c.i)*.5,T3+.6+hash(c.i)*.5)));if(sc<=0)continue;
   const idx=[...keep].indexOf(c.i),tx=790+(idx%8)*135+((idx/8|0)==2?67:0),ty=400+(idx/8|0)*215,x=k?lerp(c.x,tx,q):c.x,y=k?lerp(c.y,ty,q):c.y,h=k?lerp(78,185,q):78,rd=pairR.includes(c.i)&&t>T23+.75,j=rd?.12*Math.abs(Math.sin((t-T23-.75)*7))*Math.max(0,1-(t-T23-.75)/1.6):0,up=rd?eo(seg(t,T23+.75,T23+1)):0;
   man(x,y-j*h,{h,sc,red:rd,lw:lerp(2.6,5.5,k?q:0),L:[-.15-.05*up,lerp(.42,.95,up)],R:[.15+.05*up,lerp(.42,.95,up)]})}}
 else if(t<T5){gl(860);const u=eio(seg(t,Tp-.75,Tp-.2)),lx=1010,rx=1390,h=430,dip=.012*Math.sin(clamp(seg(t,Tp-.2,Tp+.1))*Math.PI);
  big(t,s('b4')+.6,T5,124,330,'Not people.',110,{c:t>w('b4','counting',1)-.2?MUTE:INK});big(t,Tp-.35,T5,124,450,'Pairs.',110);
  const cx=(lx+rx)/2,cy=860-.5*h-6*Math.sin(seg(t,Tp-.2,Tp+.4)*9)*(1-seg(t,Tp-.2,Tp+.4));
  const rr=t>Tp;const hx=(cx-lx)/h;for(const [x,k] of [[lx,1],[rx,-1]]){const H=[k*lerp(.14,hx,u),lerp(.42,(860-cy)/h,u)],O=[-k*.15,.42+.015*Math.sin(t*2+k)];man(x,860,{h,red:rr,dip,lean:.05*k*u,L:k>0?O:H,R:k>0?H:O})}
  if(rr){const q=eo(seg(t,Tp,Tp+.5));g.lineWidth=9;g.strokeStyle=RED;g.lineCap='round';g.beginPath();const sx=lx+.04*h,sy=860-.715*h;g.save();g.beginPath();g.rect(cx-240*q,0,480*q,1080);g.clip();for(const k of [1,-1]){const a=k>0?lx+.04*h:rx-.04*h;g.beginPath();g.moveTo(a,sy);g.quadraticCurveTo((a+cx)/2,(sy+cy)/2+9,cx,cy);g.stroke()}g.restore()}}
 else if(t<T6){const X=[430,960,1490];small.forEach(([n,a],i)=>{ring(t,n,X[i],n==5?395:n==3?430:440,n==2?95:112,180,a-.15,ss(seg(t,a+.3,a+.85)),{lw:5,st:.07,spin:n==2?Math.PI/2:0});big(t,a,T6,X[i],850,n+' people',44,{al:'center',c:MUTE,w:500,ls:0});big(t,a+.4,T6,X[i],780,[1,3,10][i]+(i?' pairs':' pair'),76,{al:'center'})})}
 else if(t<T8){const f=t>=T7,a=f?T7:T6,m0=w('b6','make'),L=f?ss(seg(t,T7+.3,T97)):ss(seg(t,m0,T253+.9)),z=f?1:lerp(1.05,1,eo(seg(t,T6,T6+1.5)));
  g.save();g.translate(1310,500);g.scale(z,z);g.translate(-1310,-500);ring(t,f?50:23,1310,490,f?300:285,f?135:150,a+.1,L,{lw:f?1.1:2,st:f?.012:.03,match:f?M50:M23,soft:f?14:5,spin:(t-a)*.02});g.restore();
  if(!f){big(t,T6+.2,T7,130,330,'23 people',56,{c:MUTE,w:500,ls:0});if(t>m0)txt(124,500,Math.round(253*L)+'',210);big(t,m0+.2,T7,130,590,'pairs',76)}
  else{big(t,T7+.2,T8,130,330,'50 people',56,{c:MUTE,w:500,ls:0});big(t,T97-.1,T8,124,500,'97%',210);big(t,T97+.4,T8,130,590,'chance of a match',56,{w:500,ls:0})}}
 else{gl(860);const lv=seg(t,Tu,Tu+.8);big(t,T8+.2,Tu+.1,124,260,'Bet on it.',110);
  for(let i=0;i<9;i++){const c=i==3||i==5,x=560+i*150,go=c?0:ss(seg(t,Tu+.05*Math.abs(i-4),Tu+.5+.05*Math.abs(i-4))),sgn=i<4?-1:1,dn=(1-seg(t,Tu,Tu+.4)),b=(t-T8)*7.3,ph=i*1.1,xx=c?lerp(x,i==3?1060:1420,eio(seg(t,Tu+.5,Tu+1.2))):x+sgn*go*1400;if(!c&&go>=1)continue;
   const sh=c?seg(t,Tu+1.9,Tu+2.15)*(1-seg(t,Tu+2.6,Tu+2.9)):0;
   man(xx,860-dn*Math.abs(Math.sin(b*.5+ph))*22,{h:c?lerp(300,360,eio(lv)):300,sc:pop(t,T8+.1+i*.06),lean:dn*.08*Math.sin(b+ph)+(c?(i==3?1:-1)*.05*seg(t,Tu+1.4,Tu+1.7):0)+go*sgn*.1,L:[-.17-sh*.06-.1*dn*eo(seg(t,T8+.3,T8+.6)),lerp(.42+sh*.2,.93+.05*Math.sin(b+ph),dn*eo(seg(t,T8+.3,T8+.6)))],R:[.17+sh*.06+.1*dn*eo(seg(t,T8+.3,T8+.6)),lerp(.42+sh*.2,.93-.05*Math.sin(b+ph),dn*eo(seg(t,T8+.3,T8+.6)))],step:go>0?.06*Math.sin(t*22):0})}
  big(t,Tu+1.0,1e9,124,330,'2 people',56,{c:MUTE,w:500,ls:0});big(t,Tu+1.3,1e9,118,500,'0.27%',190);}
 const c=sub(t);if(c){g.fillStyle=RED;g.fillRect(124,952,4,48);txt(146,988,c.s,36,{w:500,ls:0})}
}
return{draw,ev}}
