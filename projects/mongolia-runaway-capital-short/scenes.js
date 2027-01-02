// --- puppets: a body with eyes, running legs and arms. ph: step phase, am: 0 standing .. 1 running
const INK='#1b2730',ik=(x0,y0,x1,y1,a,b,s)=>{const d=Math.min(a+b-.01,Math.hypot(x1-x0,y1-y0)),q=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)),g=Math.atan2(y1-y0,x1-x0)-s*q;return[x0+a*Math.cos(g),y0+a*Math.sin(g)]};
const leg=(hx,hy,L,p,am,w_)=>{const fx=hx+am*L*.62*Math.sin(p)+10,fy=hy+L-am*L*.42*Math.max(0,Math.cos(p)),k=ik(hx,hy,fx,fy,L*.53,L*.53,1),r=am*(Math.cos(p)>0?32*Math.cos(p):0);return`<path d="M${hx} ${hy}L${k[0]} ${k[1]}L${fx} ${fy}" fill="none" stroke="${INK}" stroke-width="${w_}" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${fx} ${fy}) rotate(${r})"><path d="M-20 -14H14C36 -12 48 2 48 14H-20Z" fill="#6b3f1d"/></g>`};
const arm=(x,y,a,b,L,w_)=>{const ex=x+L*Math.cos(a),ey=y+L*Math.sin(a),hx=ex+L*Math.cos(b),hy=ey+L*Math.sin(b);return[`<path d="M${x} ${y}L${ex} ${ey}L${hx} ${hy}" fill="none" stroke="${INK}" stroke-width="${w_}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx}" cy="${hy}" r="${w_*.95}" fill="#fbf5e6" stroke="${INK}" stroke-width="5"/>`,hx,hy]};
const eye=(x,y,r,lx,ly,op,p=.42)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${Math.max(3,r*op)}" fill="#fff" stroke="${INK}" stroke-width="7"/>`+(op>.25?`<circle cx="${x+lx*r*.45}" cy="${y+ly*r*.45*op}" r="${r*p*Math.min(1,op)}" fill="${INK}"/>`:'');
// the city: a ger whose door is its mouth. o:{ph,am,lx,ly,op(en eyes),mo(uth),up(arms in panic),bag}
function ger(e,o){const{ph=0,am=0,lx=.6,ly=0,op=1,mo=.6,up=0,bag=1,sq=0}=o,b=-16*am*Math.abs(Math.sin(ph)),t=am*5,H=345;
  const a1=arm(92,268+b,.5*Math.PI+.7-up*2.1+am*.5*Math.sin(ph),.5*Math.PI-.2-up*1.6+am*.6*Math.sin(ph),52,15),a2=arm(478,268+b,.5*Math.PI-.75-up*1.5-am*.3*Math.sin(ph),.5*Math.PI-1.1-up*1.5-am*.5*Math.sin(ph),52,15);
  e.innerHTML=`<g transform="translate(45 20)">${leg(190,H,150,ph+Math.PI,am,20)}${bag?`<g transform="translate(${a1[1]-58} ${a1[2]-4}) rotate(${8*Math.sin(ph)*am} 58 0)"><use href="#case" width="120" height="92"/></g>`:''}${a1[0]}
  <g transform="translate(0 ${b}) rotate(${t} 285 300) translate(285 350) scale(${1+sq} ${1-sq}) translate(-250 -350)"><use href="#gwall" width="500" height="370"/>${mo<.15?`<use href="#gdoor" width="500" height="370"/>`:`<path d="M204 ${262-14*mo}H296V346H204Z" fill="#8c3412"/><path d="M212 ${270-14*mo}H288V340H212Z" fill="#3a120a"/><path d="M222 340V${326-8*mo}Q250 ${306-10*mo} 278 ${326-8*mo}V340Z" fill="#d3321d"/>`}<use href="#groof" width="500" height="370"/>${eye(186,196,43,lx,ly,op)}${eye(314,196,43,lx,ly,op)}<path d="M146 ${142-10*mo}L214 ${130-22*mo}M354 ${142-10*mo}L286 ${130-22*mo}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/></g>
  ${leg(370,H,150,ph,am,20)}${a2[0]}</g>`}
// the visitor who is always late
function tour(e,o){const{ph=0,am=0,wave=0,mo=1}=o,b=-14*am*Math.abs(Math.sin(ph)),a1=arm(112,212+b,2.2+am*.5*Math.sin(ph),1.2+am*.7*Math.sin(ph),44,15),a2=arm(204,222+b,-.1-wave*.15+am*.15*Math.sin(ph*1.3),-.75-wave*.35+am*.25*Math.sin(ph*1.3),54,15);
  e.innerHTML=`${leg(122,338,112,ph+Math.PI,am,18)}${a1[0]}<g transform="translate(0 ${b}) rotate(${am*7} 150 340)"><rect x="52" y="184" width="70" height="128" rx="24" fill="#2f7f86"/><path d="M98 190Q150 168 202 190L212 350H90Z" fill="#d3321d"/><path d="M100 196L192 320" stroke="#6b3f1d" stroke-width="9"/><rect x="150" y="268" width="66" height="46" rx="7" fill="#1b2730"/><circle cx="183" cy="291" r="15" fill="#8fcbd3"/><circle cx="156" cy="112" r="62" fill="#e6b48c"/>${eye(146,104,18,.7,0,1)}${eye(188,104,18,.7,0,1)}<ellipse cx="174" cy="145" rx="17" ry="${4+14*mo}" fill="#6b1d12"/><path d="M76 76Q156 40 240 84L232 96Q150 66 76 92Z" fill="#c9a563"/><path d="M104 72C108 6 204 8 210 72Q156 52 104 72Z" fill="#e6c77f"/><path d="M104 66Q156 46 210 66V76Q156 56 104 78Z" fill="#d3321d"/></g>${leg(176,338,112,ph,am,18)}${a2[0]}`}
const cleg=(hx,hy,L,p,c,w_)=>{const fx=hx+L*.5*Math.sin(p),fy=hy+L-L*.3*Math.max(0,Math.cos(p)),k=ik(hx,hy,fx,fy,L*.53,L*.53,hx>300?1:-1);return`<path d="M${hx} ${hy}L${k[0]} ${k[1]}L${fx} ${fy}" fill="none" stroke="${c}" stroke-width="${w_}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${fx-22} ${fy+14}Q${fx-18} ${fy-16} ${fx+4} ${fy-16}T${fx+30} ${fy+14}Z" fill="#4d2c17"/>`};
const camel=(e,p)=>{e.innerHTML=cleg(226,320,188,p+2.4,'#8a5a2c',32)+cleg(524,310,196,p+.7,'#8a5a2c',32)+`<use href="#camelb" width="760" height="540"/>`+cleg(146,322,188,p,'#b57a42',34)+cleg(452,322,188,p+3.6,'#b57a42',34)};
function gov(e,o){const{ph=0,am=1}=o,b=-16*am*Math.abs(Math.sin(ph)),a1=arm(66,236+b,2.3+.5*Math.sin(ph),1.6+.6*Math.sin(ph),50,14),a2=arm(500,236+b,.6-.4*Math.sin(ph),-.3-.5*Math.sin(ph),50,14);
  e.innerHTML=`<g transform="translate(50 0)">${leg(200,366,140,ph+Math.PI,am,20)}${a1[0]}<g transform="translate(0 ${b}) rotate(${am*4} 280 320)"><use href="#gov" width="560" height="380"/>${eye(228,206,40,.7,0,1)}${eye(332,206,40,.7,0,1)}<path d="M236 266H324V320H236Z" fill="#3a120a"/></g>${leg(360,366,140,ph,am,20)}${a2[0]}</g>`}
const G=(id,x,y,s,r,o=1)=>{const e=$('#'+id);e.style.transformOrigin='0 0';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r||0}deg) scale(${s})`;e.style.opacity=o;return e},
  feet=(id,x,y,s,r,o=1,W_=680,H_=512)=>G(id,x-W_/2*s,y-H_*s,s,r,o),sg=(a,b,t)=>{const u=ra(t,a,b);return u*u*(3-2*u)};
const scroll=(k,d)=>[[1,.05],[2,.18],[3,.5],[4,1]].forEach(([n,m])=>{const e=$(`#run${k} .hl${n}`);if(e)e.style.transform=`translateX(${-(((d*m)%1080)+1080)%1080}px)`});
// 1 and 8: the chase. u = seconds from the seam, so the last frame runs into the first one
const V=1500,hu=w('s8','hurry')+.1-D,t28=w('s1','twenty'),PH=u=>u*15;
function chase(k,u){
  const go=k==1?1:ra(u,hu,hu+.22),q=Math.max(u,hu),am=k==1?1:go,run=Math.max(u,hu),ex=k==1?sg(A.s2-.75,A.s2+.1,u):0,up=k==1?1-.0*u:sg(hu-.1,hu+.1,u);
  scroll(k,V*run);const ph=PH(run),j=k==2?-90*Math.sin(Math.PI*ra(u,hu-.2,hu+.06)):0;
  ger($('#ger'+k),{ph,am,lx:k==2&&u<hu-.15?-.1:-.75+.0*ex,ly:.1,mo:k==2&&u<hu-.15?.1:1,up:.8*up,op:1});
  feet('ger'+k,650+1100*ex+10*Math.sin(u*2*Math.PI/1.6),1085+j,.98,0);
  const tx=k==2?-420+(118+420)*sg(A.s8-D-.05,hu-.35,u):0,walk=k==2&&u<hu?1:0;
  tour($('#tour'+k),{ph:walk?u*11:ph,am:walk?.55*(1-ra(u,hu-.45,hu-.3))+0:am,wave:k==2&&u<hu-.1?.2:1+.5*Math.sin(u*2*Math.PI/.4),mo:k==2&&u<hu-.1?.1:1});
  G('tour'+k,(k==2?tx:118)+1000*ex,640-(walk?10*Math.abs(Math.sin(u*11)):0),.95,0);
  $$('.dust'+k).forEach((e,i)=>{const z=((run*2.2+i/5)%1+1)%1;e.style.transform=`translate(${470-420*z+900*ex}px,${1060-46*z}px) scale(${.5+1.1*z})`;e.style.opacity=am*(1-z)*.95});
}
TICK.push(t=>{if(t<A.s2+.3)chase(1,t);if(t>A.s8-.3)chase(2,t-D)});
tl.to('#h1 .slab',{y:-620,rotation:-12,duration:.18,ease:'power3.in'},t28-.3);slam('#h1b',t28);tl.to('#h1b .slab',{scale:1.07,duration:.16,yoyo:true,repeat:5,ease:'sine.inOut'},t28+.15);off('#hk_',A.s2-.25,{y:-2100});
side('#en_',A.s8-.2);tl.fromTo('#h8 .slab',{scale:1.9,opacity:0},{scale:1,opacity:1,duration:.2,ease:'power4.in'},w('s8','hurry')+.1);
// 2: the map
const L=T.data.st,s0=A.s2-.05,st=i=>s0+i*.072,wr=w('s2','running'),wf=w('s2','from'),UB=L[27],ar=w('s5','army'),rl=w('s5','really'),F0=[107.9,48.7],F1=[113.9,43.3],sp=w('s6','stopped'),gv=w('s7','government'),we=w('s7','well'),nc=w('s7','new');
KEYS=[[A.s2-.35,104.5,46.6,52,0],[w('s2','same'),105.6,47.3,112,0],[w('s2','imagine')+.5,105.6,47.3,118,0],[wr,105.9,47.4,122,0],[wf+.25,106.9,48.25,250,0],[A.s3+.1,106.9,48.25,265,0],
 [A.s5-.3,105,47.6,80,0],[w('s5','1688')+.2,106.4,48.6,135,0],[rl-.25,106.6,48.7,150,0],[w('s5','all'),110.6,46,128,-4],[w('s5','china')+.1,112.2,44.9,118,-4],[A.s6-.1,111.8,45.2,110,-3],[sp,106.9,48.0,190,0],[w('s6','right')+.1,106.9,48.0,230,0],[A.s7-.05,106.9,48,250,0],[we,106.9,48.25,290,0],[nc-.1,105,47.75,140,0],[A.s8,104.9,47.75,150,0]];
line('#rt',L,s0,st(27)+.05);L.forEach((p,i)=>pin('#d'+i,p[0],p[1],-32,-32,st(i),A.s3+.2,0));
line('#fl',[F0,[109.6,48.2],[111,46.9],[112,45.4],[112.9,44.2],F1],rl,w('s5','china')+.05);
pin('#pub',UB[0],UB[1],-175,60,w('s6','ulaan'),A.s8+1);ring(0,UB[0],UB[1],1,w('s6','right'),w('s6','ulaan')+.1);pin('#pch',F1[0],F1[1],-150,-370,w('s5','china')-.05,A.s6-.05);
const NC=[102.85,47.2],NL=[[106.9,47.92],[105.9,47.95],[104.6,47.7],[103.5,47.4],NC],poly=(P,u)=>{const d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const q=cl(u)*d[d.length-1];let i=1;while(i<P.length-1&&d[i]<q)i++;const k=(q-d[i-1])/(d[i]-d[i-1]);return[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k]};
line('#nw',NL,w('s7','building'),w('s7','city'));pin('#pnc',NC[0],NC[1],-20,34,w('s7','city'),A.s8+1);
const FL=[F0,[109.6,48.2],[111,46.9],[112,45.4],[112.9,44.2],F1],zz=(id,t,a,b,x,y)=>{const u=ra(t,a,b);put($('#'+id),x+40*u,y-130*u,.8+.6*u,8*Math.sin(u*9),t>a&&t<b?1-sg(.7,1,u):0)};
TICK.push(t=>{
  if(t<A.s2-.4||t>A.s8+.4)return;const e=$('#gm');let p,x,y,s,o={},r=0,v=1;
  if(t<A.s3+.3){ // hops from dot to dot
    const f=(t-s0)/.072,i=cl(Math.floor(f),0,26),u=cl(f-i);p=at(L[i][0]+(L[i+1][0]-L[i][0])*u,L[i][1]+(L[i+1][1]-L[i][1])*u);const rest=f>27,k=sg(wr-.1,wf+.2,t);
    x=p[0];y=p[1]-(rest?0:34*Math.sin(Math.PI*u));s=.3+.62*k;o={ph:t*22,am:rest?0:1,up:rest?sg(wr,wr+.2,t)*.9:.5,mo:.4+.6*k,lx:rest?Math.sin(t*7):.6,bag:1};
  }else if(t<A.s6-.12){ // 1688: an army comes
    const u=ra(t,rl,w('s5','china')+.05),go=u>0&&u<1;p=at(...poly(FL,u));x=p[0];y=p[1];s=.5-.06*u;const sc=ra(t,ar,ar+.2);o={ph:t*24,am:go?1:0,up:sc,mo:.2+.8*sc,lx:go?-.8:-.9*sc+.3,ly:0};y-=!go&&sc>0&&u==0?34*Math.abs(Math.sin((t-ar)*9))*sc:0;
  }else{ // 1778: it lands, falls asleep, peeks
    const a=sp-.28,u=ra(t,a,sp+.05),k=ra(t,sp+.05,sp+.35),sl=sg(A.s7-.2,A.s7+.2,t)*(1-ra(t,we-.02,we+.08)),z=sg(A.s7-.4,A.s7+.3,t)-sg(nc-.5,nc,t);p=at(...UB);x=p[0];y=p[1]-900*(1-u*u);s=.52+.34*Math.max(0,z);v=t>a?1:0;
    const po=sg(we,we+.12,t);o={am:0,ph:0,sq:.22*Math.sin(Math.PI*k)*(1-k)*2+.03*sl*Math.sin(t*5),op:sl>.05?Math.max(.06,1-sl):1+.15*po*(1-ra(t,we+.3,we+.6)),mo:sl>.3?.05:.25+.5*po*(1-ra(t,nc,nc+.4)),lx:po?-1:.2,up:0,bag:1};
  }
  ger(e,o);feet('gm',x,y,s,r,v);
  const qx=at(...UB);zz('q0',t,wf-.25,wf+.65,540,300);zz('q1',t,wf-.1,wf+.75,210,420);zz('q2',t,wf+.05,wf+.85,790,430);
  const zx=at(...UB);zz('z2',t,A.s7+.05,A.s7+.85,zx[0]+120,zx[1]-420);zz('z0',t,A.s7+.35,we+.03,zx[0]+140,zx[1]-430);zz('z1',t,A.s7+.6,we+.03,zx[0]+90,zx[1]-400);
  $('#rt').style.opacity=t<A.s3+.3?1:0;if(t>A.s6-.15)$('#fl').style.opacity=0;
  // postman
  const pi=w('s2','imagine'),q=ra(t,pi-.1,pi+.2),q2=ra(t,wr-.35,wr-.05);put($('#ps'),110,500+1500*(1-ez(q))+1700*q2*q2,1,4*Math.sin(t*9),q>0&&q2<1?1:0);const l=ra(t,w('s2','postman')-.2,w('s2','postman'));put($('#lt'),480,800-900*(1-l*l)+1700*q2*q2,1,-8+4*Math.sin(t*13),l>0&&q2<1?1:0);
  // riders
  const ru=ra(t,ar-.35,rl),rv=sg(rl+.15,w('s5','china')+.1,t);for(let i=0;i<6;i++){const d=$('#rd'+i),c=poly(FL,rv*.72),lx=100.2+(i%3)*1.15+.5*Math.floor(i/3)+ (F0[0]-2.5-102.2)*ez(ru)+(c[0]-F0[0]),la=49.15-.62*(i%3===1?1:0)-1.0*Math.floor(i/3)+.25*(i%3)+(c[1]-F0[1]),q=at(lx,la);put(d,q[0]-105,q[1]-170-22*Math.abs(Math.sin(t*13+i*1.3)),.95,5*Math.sin(t*13+i*1.3),t>ar-.35&&t<A.s6-.1?1-ra(t,A.s6-.35,A.s6-.15):0)}
  // the new city, and the government on its way
  const n=at(...NC),cu=ra(t,nc,nc+.35),cs=cu<1?cu*(1+.4*Math.sin(Math.PI*cu)):1;put($('#crn'),n[0]-120,n[1]-255+140*(1-cs),cs,2*Math.sin(t*2.4),t>nc&&t<A.s8+.4?1:0);
  const gu=ra(t,gv-.05,A.s8+.45),gp=at(...poly(NL,.06+.72*gu));if(t>gv-.1){gov($('#gvm'),{ph:-t*20});const ee=$('#gvm'),s_=.44*ra(t,gv-.1,gv+.08);ee.style.transformOrigin='0 0';ee.style.transform=`translate(${gp[0]+330*s_}px,${gp[1]-515*s_}px) scale(${-s_},${s_})`;ee.style.opacity=1}else $('#gvm').style.opacity=0;
});
slam('#h2',w('s2','same'));out('#h2',w('s2','imagine')-.3);slam('#h5',w('s5','1688'));out('#h5',rl-.35);slam('#h6',w('s6','1778'));out('#h6',w('s6','right')-.3);
$$('.pp').forEach((e,i)=>{tl.fromTo(e,{y:-800},{y:0,duration:.25,ease:'power3.in'},w('s6','almost')-.1+i*.035);if(i<5)tl.to(e,{y:-46,duration:.14,ease:'back.out(3)'},w('s6','half')+.15+i*.08);else tl.set(e,{filter:'url(#cut) grayscale(1) brightness(.62)'},w('s6','half')+.2+i*.03)});tl.to('.pp',{y:-800,duration:.25,ease:'power3.in',stagger:.015},A.s7-.42);
// 3: tents, and how one of them packs
up('#mo_',A.s3-.25);slam('#h3',w('s3','1639'));out('#h3',w('s3','one')-.32);drop('#tp',w('s3','monastery'),{y:-1300,s0:1,r0:-6,d:.32});
$$('.gg').forEach((e,i)=>tl.fromTo(e,{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.4,ease:'back.out(2)'},w('s3','made')-.05+i*.13));drop('#mk1',w('s3','made')+.05,{y:-1200,s0:1});drop('#mk2',w('s3','made')+.2,{y:-1200,s0:1});
['#mk1','#mk2'].forEach((e,i)=>tl.to(e,{y:-34,duration:.14,yoyo:true,repeat:3,ease:'sine.inOut'},w('s3','tents')+.1+i*.07));
side('#pk_',w('s3','one')-.2);const pk=w('s3','packs'),hr_=w('s3','hour');tl.fromTo('#cso',{y:900},{y:0,duration:.3,ease:'back.out(1.4)'},pk-.38).set('#csc',{opacity:0},0);
[['#pr',0,0,360],['#pw',.28,0,330],['#pd',.52,0,320]].forEach(([e,d,x,y])=>tl.to(e,{y:-120,rotation:d?8:-10,duration:.14,ease:'power2.out'},pk-.1+d).to(e,{x,y,scale:.18,rotation:160,duration:.28,ease:'power3.in'},pk+.04+d).set(e,{opacity:0},pk+.32+d));
tl.to('#cso',{scaleY:.9,duration:.07,yoyo:true,repeat:5,transformOrigin:'50% 100%'},pk+.32);tl.set('#cso',{opacity:0},hr_-.02).set('#csc',{opacity:1},hr_-.02).fromTo('#csc',{scaleY:.6,scaleX:1.2,transformOrigin:'50% 100%'},{scaleY:1,scaleX:1,duration:.4,ease:'back.out(3)',immediateRender:false},hr_-.02);slam('#h3b',hr_);tl.to('#csc',{y:-70,rotation:5,duration:.15,yoyo:true,repeat:1,ease:'power2.out'},hr_+.42);
// 4: everybody out
up('#go_',A.s4-.2);const wh=w('s4','whole'),jl=w('s4','just'),su=w('s4','supplies'),C=['temples','monks','markets'].map(x=>w('s4',x));slam('#h4',su);out('#h4',wh-.3);tl.fromTo(['#sk0','#sk1'],{scaleY:1.5,transformOrigin:'50% 100%'},{scaleY:1,duration:.5,ease:'power2.in'},su-.1);
TICK.push(t=>{if(t<A.s4-.3||t>A.s5+.35)return;const g=sg(jl-.05,C[0]-.1,t),ru=Math.max(0,t-jl+.05);scroll(5,900*ru);['#sk0','#sk1'].forEach((e,i)=>$(e).style.left=[90,740][i]-900*ru+'px');
  ger($('#gs'),{ph:t*17,am:ra(t,jl-.05,jl+.1),lx:t<w('s4','ran')?.1:t<wh?(Math.sin(t*8)>0?.8:-.8):.8,ly:t<w('s4','ran')?.9:0,mo:t<wh?.15:.9,up:t<wh?0:.7});feet('gs',520+1300*g,1120-(t>wh&&t<jl?50*Math.sin(Math.PI*ra(t,wh,jl-.05)):0),.95,0);
  C.forEach((c,i)=>{const n=i<2?C[i+1]:A.s5+.1,a=sg(c-.42,c+.02,t),b=i<2?sg(n-.34,n+.05,t):0,e=$('#cv'+i);e.style.transform=`translate(${-1150+1150*a+40*ra(t,c,n)+1250*b}px,${-26*Math.abs(Math.sin(t*12+i))}px) rotate(${1.5*Math.sin(t*12+i)}deg)`;camel($('#cm'+i),t*16+i);$('#cw'+i).style.transform=`rotate(${5*Math.sin(t*12+i+1)}deg)`})});
off('#go_',A.s5-.25,{y:-2100});
TICK.push(t=>{if(t>A.s3-.4&&t<A.s4+.3){scroll(3,60*t);scroll(4,60*t)}});
