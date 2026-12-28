let T,DUR,TR=[],R_={};
const S=k=>T[k].t0,Z=k=>T[k].t1;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9-]/g,'');
function wd(seg,w,n=0){let c=0;for(const x of T[seg].w)if(norm(x[0]).startsWith(w)&&c++==n)return x[1];throw Error('no cue '+seg+' '+w)}
// camera tracks: [time,lat,lon,range,pitch,bearing,ox,oy]; PCHIP in time
function pchip(ks,t,f){const n=ks.length;if(t<=ks[0][0])return f(ks[0]);if(t>=ks[n-1][0])return f(ks[n-1]);let i=0;while(t>ks[i+1][0])i++;
  const h=j=>ks[j+1][0]-ks[j][0],d=j=>(f(ks[j+1])-f(ks[j]))/h(j),m=j=>{if(j<=0||j>=n-1)return 0;const a=d(j-1),b=d(j);if(a*b<=0)return 0;const w1=2*h(j)+h(j-1),w2=h(j)+2*h(j-1);return(w1+w2)/(w1/a+w2/b)};
  const H0=h(i),s=(t-ks[i][0])/H0,a=f(ks[i]),b=f(ks[i+1]);return a*(1+2*s)*(1-s)**2+m(i)*H0*s*(1-s)**2+b*s*s*(3-2*s)+m(i+1)*H0*s*s*(s-1)}
function camAt(t){let tr=TR[0];for(const k of TR)if(t>=k.from)tr=k;const q=(i,l)=>{const f=l?k=>Math.log(k[i]):k=>k[i]||0;const v=pchip(tr.k,t,f);return l?Math.exp(v):v};
  setCam({lat:q(1),lon:q(2),range:q(3,1),pitch:q(4),brg:q(5)+Math.sin(t*.13)*.6,ox:q(6),oy:q(7)})}
const CARDS=[];let WIND,OUT,FLOW,SEAF;
function initScenes(){T=TM.seg;DUR=TM.dur;const mid=(a,b)=>(Z(a)+S(b))/2;
  const cc=mid('b6','c0'),cd=mid('c4','d0'),ce=mid('d4','e0'),cf=mid('e4','f0'),cg=mid('f6','g1');
  CARDS.push({t:cc,n:'2',s:'The ground',d:'up'},{t:cd,n:'3',s:'The distance',d:'right'},{t:ce,n:'4',s:'The people who left',d:'left'},{t:cf,n:'5',s:'Across the river',d:'down'},{t:cg,n:'6',s:'Is it still possible?',d:'up'});
  R_={cc,cd,ce,cf,cg};
  const s=S,z=Z,w=wd;
  TR=[{from:-9,k:[[0,28,118,7600,12,0],[z('a1'),33,124,7000,20,0],[s('a3')+.6,56,136,7600,16,0],[w('a3','if'),60,139,8200,12,0,330],[z('a3'),60,140,8100,12,0,360],[w('a4','twice'),59,142,8900,10,0,400],[z('a4'),59,142,8900,12,0,400],[s('a5')+2.4,49,132,6600,38,0,0,60],[z('a5')+1,46,131,5900,42,0],[z('a5')+3.6,46,132,5200,42,4],
      [s('b1')+1.2,43.2,132,620,38,-14],[w('b1','follow')-.2,43.1,131.6,560,40,-20],[w('b1','all',0)+.6,44,95,5200,30,-30],[w('b1','europe'),45,28,4200,34,-34],[z('b1')-.9,43.6,7.6,900,36,-10],[s('b2')+1.1,43.6,7.4,840,36,-8],[s('b2')+3.6,44,72,15500,0,0,0,-60],[z('b2'),44.3,73,15200,0,0,0,-60],
      [s('b4'),47,112,8200,18,0],[w('b4','air',1),47,118,7600,28,0],[z('b4'),49,128,6600,34,0],[s('b5')+1.2,53,147,3700,32,0],[z('b5'),54.5,148.5,3400,34,4],[w('b6','yakutsk')+.4,61.8,131,1500,42,-8],[w('b6','in',1),62,131.5,1350,42,-4],[w('b6','oymyakon')+.5,63.3,142,1000,48,14],[z('b6')+2,63.4,142.8,820,50,22]]},
   {from:cc,k:[[cc,58,128,5200,30,0],[s('c1'),60,131,6400,18,0],[z('c1'),62,135,6900,14,0],[s('c2')+1,62,133,6000,20,0],[s('c4')-1,58,140,4200,45,-25],[s('c4')+.6,58,139,3900,46,-22],[w('c4','what'),55,137,3700,42,-10],[w('c4','amur')+.5,48.5,132.5,2300,38,-4],[z('c4')+2,47.6,133,1900,40,2]]},
   {from:cd,k:[[cd,60,60,8600,20,0],[s('d1'),60,72,8300,14,0],[w('d1','that'),58,84,7900,12,0,0,-40],[z('d1'),57,88,7700,14,0,0,-40],[s('d2')+1.6,55,140,4600,32,0],[w('d2','magadan')+.6,60.2,151.5,1300,42,-22],[w('d2','two'),62.3,146,1500,42,-24],[w('d2','yakutsk')+.2,62.2,132,900,44,-20],[z('d2'),62.05,130.2,380,42,-12],[s('d3')+2,62.03,129.85,250,40,-8,0,-90],[z('d3')-.4,62.03,129.9,225,40,4,0,-90],[s('d4')+1.7,57,160.5,2500,34,0],[z('d4'),57,160.5,2700,30,8],[z('d4')+2,57,160,3000,28,10]]},
   {from:ce,k:[[ce,60,128,5600,30,0],[s('e1'),60,132,4600,34,-6],[w('e1','pacific')+.5,59.5,140,2700,40,0],[w('e1','vladivostok')+.4,46,134,2200,38,0],[z('e1'),44,132.5,1700,40,4],[s('e2')+2.4,54,146,4400,30,0],[w('e2','kolyma'),62,150,1700,44,-14],[w('e2','later'),62.4,150.5,1500,46,-6],[z('e2'),61,143,4600,30,0],[s('e3')+2,57,130,7400,18,0],[z('e3'),57,118,8000,16,0],[s('e4')+1.6,56.5,140,7700,16,0,290],[z('e4'),56.5,141,7300,16,0,290],[z('e4')+2,56.5,142,7000,16,0,290]]},
   {from:cf,k:[[cf,50.7,128,900,30,20],[s('f0')+1,50.5,127.8,620,44,16],[z('f0'),50.35,127.6,380,48,10],[z('f1'),50.25,127.55,300,48,-8],[s('f2')+1.8,55.5,139,7800,14,0,310],[z('f2'),55.5,139,7500,14,0,310],[s('f3')+1.6,46.5,128,3900,24,0,240],[z('f3'),46,128,3700,24,0,240],[s('f4')+1.8,45.3,125.2,1900,40,0],[z('f4'),45,125.4,1750,40,8],[s('f5')+2,41.3,122.5,3000,30,0,230],[z('f5'),41.6,122.8,2800,30,0,230],[s('f6')+1.8,56,95,8200,14,0],[z('f6')+2,56,97,7900,14,0]]},
   {from:cg,k:[[cg,52,133,4600,34,-8],[s('g1')+2,53,136,6600,24,-3,310],[z('g1'),55.5,139,7500,16,0,310],[s('g2')+2,57,140,8300,12,0,0,-70],[z('g2'),57,141,8000,12,0,0,-70],[z('g3'),52,136,7200,22,0],[DUR,48,133,8000,26,0]]}];
  // routes
  R_.par=[];for(let i=0;i<=260;i++)R_.par.push(v3(lerp(131.9,7.3,i/260),43.12));
  R_.air=gc([37.6,55.75],[131.9,43.1],90,.035);R_.lnny=gc([-.1,51.5],[-74,40.7],60);
  R_.rail=poly([[37.6,55.75],[44,56.3],[49.7,58.6],[56.2,58],[60.6,56.8],[65.5,57.1],[73.4,55],[82.9,55],[92.9,56],[98,55.9],[104.3,52.3],[106,51.7],[107.6,51.8],[113.5,52],[119.8,53.7],[124,54],[128.5,51],[132.9,48.8],[135.1,48.5],[133.8,45.8],[131.9,43.1]],10);
  R_.kol=poly([[150.8,59.57],[150.9,60.1],[151.8,60.83],[151.7,62.27],[150.75,62.34],[149.62,62.53],[148.15,62.78],[147.05,63.07],[145.13,64.18],[143.2,64.57],[140.93,63.39],[138,62.9],[135.6,62.65],[132.43,62],[129.95,61.96]],10);
  R_.cos=poly([[84,58.4],[92.2,58.45],[101,57.5],[105.7,56.8],[113,59.5],[120.4,60.4],[129.7,62.03],[134,60.2],[138,59.9],[140.8,59.2]],12);
  R_.ship=poly([[132.9,42.7],[137,43.9],[141.6,45.7],[145.5,49],[149,54],[150.7,59.3]],12);
  R_.lena=V.rivers.Lena.map(l=>l.map(p=>v3(...p)));R_.amur=V.rivers.Amur.map(l=>l.map(p=>v3(...p)));R_.uss=V.rivers.Ussuri.map(l=>l.map(p=>v3(...p)));
  R_.ussB=poly([[134.31,45.57],[133.6,46.2],[134.1,47.1],[134.75,48.0],[135.07,48.45]],10);
  // India silhouettes re-laid on the sphere at true size
  const i0=frame(79,22.5);R_.ind=(lon,lat,rot)=>{const f=frame(lon,lat),c=Math.cos(rot),s_=Math.sin(rot);return V.india.map(r=>r.map(p=>{const v=v3(...p),a=dot(v,i0.e),b=dot(v,i0.n),q=dot(v,i0.u);return add(add(mul(f.e,a*c-b*s_),mul(f.n,a*s_+b*c)),mul(f.u,q))}))};
  // wind paths out of the Siberian High
  const r=rng(11);WIND=[];for(let i=0;i<420;i++){let a=r()*6.283;if(r()<.55)a=lerp(-2,.7,r());const q=2+r()*9;let lo=101+Math.cos(a)*q*1.6,la=50+Math.sin(a)*q;const pth=[];for(let k=0;k<70;k++){pth.push(v3(lo,la));const X=(lo-101)/1.6,Y=la-50,d=Math.hypot(X,Y)+.01;let vx=X/d*.62+Y/d*.55,vy=Y/d*.62-X/d*.55;const e=ramp(lo,122,150);vx=lerp(vx,.9,e*.7);vy=lerp(vy,-.42+ramp(la,48,36)*.3,e*.75);lo+=vx*.62*1.5;la+=vy*.62;if(la<14||la>76)break}WIND.push({p:pth,o:r()*9,v:.8+r()*.5})}
  const dst=[[37.6,55.7],[30.3,59.9],[39,45],[82.9,55],[60.6,56.8],[49.1,55.8]];OUT=[];for(let i=0;i<230;i++){const a=V.dfe[Math.floor(r()*V.dfe.length)],b=dst[Math.floor(r()*r()*dst.length)];OUT.push({p:gc(a,[b[0]+(r()-.5)*3,b[1]+(r()-.5)*2],50,.02+r()*.03),o:r()})}
  FLOW=[];const src=[[117,36.7],[118.8,37],[120.3,36.6],[115.5,38],[116.8,39.2]],to=[[126.6,45.8],[125.3,43.9],[123.4,41.8],[124,47.3],[129.6,44.6],[130.3,46.8],[126.5,48.5]];for(let i=0;i<420;i++){const a=src[Math.floor(r()*5)],b=to[Math.floor(r()*7)],sea_=a[0]>117.5&&r()<.6,j=()=>(r()-.5)*1.1;FLOW.push({p:poly(sea_?[a,[121+j()*.4,37.7],[121.8+j()*.3,39.2],[122.8+j(),41+j()],[b[0]+j()*2,b[1]+j()]]:[a,[119.2+j()*.3,39.9],[121+j()*.4,41],[123+j(),42+j()],[b[0]+j()*2,b[1]+j()]],10),o:r()})}
  const cities=[[131.9,43.1],[135.1,48.5]];R_.r=r;initDiagram()}
// ---------- HUD
function stat(t,a,b,x,y,big,lab,o={}){const s=o.s||150;rise(big,x,y,t,a,b,{s,w:800,c:o.c||C.paper,st:'condensed',ls:-1});rise(lab,x,y+(o.ls||52),t,a+.18,b,{s:o.ts||36,w:500,c:'#cfe0e2',st:'semi-condensed'})}
function bar(t,a,b,x,y,w,c,lab,val,o={}){const k=out(ramp(t,a,a+1.1))*(1-er(t,b-.4,b));if(k<=0)return;g.save();g.fillStyle='rgba(244,236,219,.14)';g.fillRect(x,y,o.full||w,20);g.fillStyle=c;g.fillRect(x,y,w*k,20);g.restore();rise(lab,x,y-16,t,a,b,{s:32,w:600,st:'semi-condensed'});rise(val,x+(o.full||w)+22,y+21,t,a+.3,b,{s:36,w:800,st:'semi-condensed',c})}
function dots(vs,n,c,r,t,t0,dt,edge){for(let i=0;i<n;i++){const p=pv(vs[i]);if(!p[2]||p[0]<-9||p[0]>W+9||p[1]<-9||p[1]>H+9)continue;const age=t-(t0+i/vs.length*dt);if(age<0)continue;const q=r*(1+1.6*Math.exp(-age*7));g.moveTo(p[0]+q,p[1]);g.arc(p[0],p[1],q,0,6.3)}}
function dotLayer(vs,c,r,t,t0,dt,a=1,keep=1){if(t<t0||a<=0)return;g.save();g.globalAlpha=a;g.beginPath();dots(vs,Math.floor(vs.length*keep),c,r+1.5,t,t0,dt);g.fillStyle='rgba(7,32,43,.7)';g.fill();g.beginPath();dots(vs,Math.floor(vs.length*keep),c,r,t,t0,dt);g.fillStyle=c;g.fill();g.restore()}
function feOutline(a,al=1,c=C.red){if(al<=0||a<=0)return;V.feV.forEach((r,i)=>strokeV(r,{a:a,al,c,w:3.5,glow:i<2?'rgba(255,90,54,.9)':0,blur:16}))}
function card(t,k){const a=t-k.t+1.45,L=2.9;if(a<0||a>L)return;const N=9,hz=k.d=='left'||k.d=='right';g.save();
  for(let i=0;i<N;i++){const j=(k.d=='right'||k.d=='down')?i:N-1-i,d=j*.045,i1=ez(ramp(a,d,d+.62)),o1=ez(ramp(a,L-.98+d,L-.36+d));if(i1<=0||o1>=1)continue;const c=i%2?'#0a2a37':'#0c303e';
    for(const[off,cc]of[[0,C.red],[.045,c]]){const p=clamp(i1*(1+off)-off),q=clamp(o1*(1+off)-(off?0:off));g.fillStyle=cc;
      if(hz){const h=H/N,x0=W*q,x1=W*p;k.d=='right'?g.fillRect(x0,i*h,x1-x0,h+1):g.fillRect(W-x1,i*h,x1-x0,h+1)}
      else{const w=W/N,y0=H*q,y1=H*p;k.d=='down'?g.fillRect(i*w,y0,w+1,y1-y0):g.fillRect(i*w,H-y1,w+1,y1-y0)}}}
  g.restore();
  rise(k.s,150,H/2+62,a,.5,L-.62,{s:176,w:800,st:'condensed',ls:-2});
  const u_=ez(ramp(a,.55,1.2))*(1-ez(ramp(a,L-.95,L-.6)));if(u_>0){g.fillStyle=C.red;g.fillRect(154,H/2+118,330*u_,9)}}
function thermo(t,a,b,x,y,val,min){const k=win(t,a,b,.5,.4);if(k<=0)return;const h=560,f=clamp((val+75)/95);g.save();g.globalAlpha=k;g.fillStyle='rgba(5,24,33,.72)';g.beginPath();g.roundRect(x-34,y-34,250,h+110,16);g.fill();g.fillStyle='rgba(244,236,219,.16)';g.beginPath();g.roundRect(x,y,26,h,13);g.fill();g.beginPath();g.arc(x+13,y+h+20,26,0,7);g.fillStyle=C.red;g.fill();const c=val<-5?C.ice:C.red;g.fillStyle=c;g.beginPath();g.arc(x+13,y+h+20,21,0,7);g.fill();g.fillRect(x+6,y+h*(1-f),14,h*f+6);
  for(let d=20;d>=-70;d-=10){const yy=y+h*(1-(d+75)/95);g.fillStyle=C.paper;g.globalAlpha=k*(d%20?.4:.85);g.fillRect(x+40,yy-1,d%20?12:22,2);if(d%20==0)txt((d>0?'+':d<0?'−':'')+Math.abs(d)+'°',x+74,yy+9,{s:26,w:500,st:'semi-condensed'})}g.restore()}
const deg=v=>(v<0?'−':'+')+Math.abs(v).toFixed(Math.abs(v)>=60?1:0)+'°C';
// ---------- main
function render(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const s=S,z=Z,w=wd;camAt(t);const X={};const {cc,cd,ce,cf,cg}=R_;
  // shader state
  const day=er(t,s('a3')-.4,s('a3')+1.4),n5=win(t,s('a5')+.4,s('b0')-1.0,1.6,1.2);
  X.uNight=t<s('a5')?1-day:n5*.93;if(t>s('g3')-1)X.uNight=er(t,s('g3')+.4,z('g3')+.8);
  X.uFE=win(t,s('a3')+.6,s('a5')+1.6,1.2,1.2)*.95+win(t,cc,s('c2')+1,.2,.5)*.55+win(t,w('c4','what')-.4,cd,1,.1)*.35+win(t,s('e3')-1,cf,1,.1)*.9+win(t,s('f2')+.3,s('f4')+.6,1.4,1.2)*.9+win(t,cg,DUR+2,.1,.1)*.7;
  X.uCN=win(t,s('f3'),s('f4')+1.4,1.2,1);
  X.uSnow=win(t,s('b3')+2.5,cc,5,.1)+win(t,cd,ce,.1,.1)*.7*(t>s('d2')?er(t,s('d2'),s('d2')+1):0)+win(t,s('f1')+2.4,s('f2')+1,2.5,1)+win(t,w('g2','cold'),s('g3')+1.5,1,1.2);X.uSnowLat=t<cc?lerp(62,44,er(t,s('b3')+2.5,z('b4'))):t<cf?56:t<cg?44:47;
  X.uIce=er(t,s('b5')-.2,z('b5')-.6)*(t<cc?1.1:0)+(t>w('g2','cold')?er(t,w('g2','cold'),w('g2','cold')+1.6)*1.05*(1-er(t,s('g3'),s('g3')+1.5)):0);
  const pm=win(t,s('c1')+.6,s('c2')+1,.4,.3);X.uPerm=pm||win(t,w('g2','frozen'),s('g3')+1,.8,1)*.75;X.uPermLat=pm?lerp(76,44,er(t,s('c1')+.8,w('c1','frozen')+2.4)):40;
  X.uDim=win(t,z('a5')+.2,s('b0')+.1,.9,.7)*.45+er(t,DUR-1.3,DUR-.1);
  const bA=t<s('a3')?0:(1-X.uNight)*.9;
  globe(t,X);
  borders(bA*(t<s('b0')?.7:1),cam.range<2500?2.6:1.5);
  // --- A opening
  if(t<s('b0')){
    const nl=X.uNight;lights(nl*1.0);
    const f0=win(t,w('a1','china'),s('a2')+.6,.5,.6),f1=win(t,w('a1','korea'),s('a2')+.6,.5,.6),f2=win(t,w('a1','japan'),s('a2')+.6,.5,.6);
    area('CHINA',111,33.2,f0,74);area('KOREA',127.6,36.6,f1,38);area('JAPAN',139.6,37.6,f2,50);
    scrim(win(t,w('a1','more')-.3,s('a2')+.7,.7,.6)*.9,'l',980);stat(t,w('a1','more'),s('a2')+.5,110,880,'1.5 billion+','people live on this edge of Asia',{s:150});
    const oa=er(t,s('a3')+.2,s('a3')+2.4);feOutline(oa,(1-er(t,s('a5')+1,s('a5')+2.2)));
    area('RUSSIAN FAR EAST',138,65.4,win(t,w('a3','russian'),w('a4','spread')-.3,.8,.5),52);
    const hs=win(t,w('a3','it')-.3,s('a5')+.7,.8,.8);scrim(hs,'l',900);
    stat(t,w('a3','almost'),s('a4')-.1,110,470,'6.95 million','square kilometres');
    stat(t,w('a3','seventh'),s('a4')-.1,110,740,'7th largest','if it were a country, just behind Australia');
    const pk=s('a4')+.3,pe=s('a5')+.4;stat(t,pk,pe,110,400,'7.9 million','people in the whole region');
    bar(t,w('a4','less'),pe,110,580,480*7.86/8.48,C.red,'Russian Far East','7.9 M',{full:480});bar(t,w('a4','new'),pe,110,690,480,C.och,'New York City','8.5 M',{full:480});
    const i1=win(t,w('a4','more'),pe,.8,.5);if(i1>0){const k=out(ramp(t,w('a4','more'),w('a4','more')+1.2)),k2=out(ramp(t,w('a4','twice'),w('a4','twice')+1.2));
      const A=R_.ind(lerp(92,114,k),lerp(30,59.5,k),-.35*k),B=R_.ind(lerp(100,159,k2),lerp(28,64.5,k2),.35*k2);fillV(A,C.och,.6*i1);A.forEach(r=>strokeV(r,{c:C.paper,w:2.5,al:i1}));if(k2>0){fillV(B,C.och,.6*i1*Math.min(1,k2*2));B.forEach(r=>strokeV(r,{c:C.paper,w:2.5,al:i1*Math.min(1,k2*2)}))}
      area('INDIA',114,59.5,i1*ramp(k,.7,1),42);area('INDIA',158,64.5,i1*ramp(k2,.7,1),42)}
    rise('≈ 1 person per km²',110,850,t,w('a4','spread'),pe,{s:58,w:800,c:C.paper});
    area('crowded',121,36,win(t,w('a5','crowded'),z('a5')+.4,.5,.5),52,C.och);area('empty',130,60,win(t,w('a5','empty')-.1,z('a5')+.7,.4,.5),52,C.ice);
    const ta=z('a5')+.75,tb=s('b0')+.15;rise('Why nobody lives here',W/2,H/2+20,t,ta,tb,{s:196,w:800,al:'center',st:'condensed',ls:-3});const uu=ez(ramp(t,ta+.35,ta+1.1))*(1-er(t,tb-.5,tb-.1));g.fillStyle=C.red;g.fillRect(W/2-230*uu,H/2+66,460*uu,9);rise('The Russian Far East',W/2,H/2+146,t,ta+.4,tb,{s:58,w:500,al:'center',st:'semi-condensed',c:'#d7e6e8'})}
  // --- B cold
  if(t>=s('b0')&&t<cc){
    scrim(win(t,s('b0')-.1,s('b1')+.6,.4,.6)*.9,'l',1100);rise('The cold',110,H/2+60,t,s('b0')+.1,s('b1')+.4,{s:176,w:800,ls:-2});{const q=ez(ramp(t,s('b0')+.3,s('b0')+1))*(1-er(t,s('b1')-.2,s('b1')+.2));g.fillStyle=C.red;g.fillRect(114,H/2+112,330*q,9)}
    const pa=ramp(t,w('b1','follow'),z('b1')-1.2),pe=win(t,s('b1'),s('b3')+1.6,.3,.8);
    if(pa>0)strokeV(R_.par,{a:t<s('b2')?clamp((131.9-cam.lon)/124.6+.002):1,c:C.red,w:5,al:pe,case:'rgba(5,24,33,.6)'});
    txtAt('43° N',100,43.12,win(t,w('b1','all'),s('b2')+.3,.5,.4),-22);
    const both=win(t,s('b2')+2,s('b3')+1.2,.6,.6);
    const vT=w('b2','twelve'),nT=w('b2','nine');
    city('Vladivostok',131.9,43.12,ramp(t,s('b1')+.7,s('b1')+1.2)*pe,{pulse:t<s('b2')?t:null,s:t<s('b2')?46:40,side:t<s('b2')+1?'r':'t'});
    city('Nice',7.27,43.7,ramp(t,z('b1')-2.1,z('b1')-1.6)*pe,{pulse:t<s('b2')?t:null,s:t<s('b2')+1.5?46:40,side:'t'});
    // temperatures
    const p1=pr(7.27,43.7),p2=pr(131.9,43.12),be=s('b3')+1;
    if(t>nT-.9&&t<be&&p1[2])rise(deg(Math.round(lerp(0,9,out(ramp(t,nT-.6,nT+.4))))),p1[0],p1[1]+112,t,nT-.6,be,{s:92,w:800,al:'center',c:'#ffb15a',halo:HALO,hw:10});
    if(t>vT-.9&&t<be&&p2[2])rise(deg(Math.round(lerp(0,-12,out(ramp(t,vT-.6,vT+.4))))),p2[0],p2[1]+112,t,vT-.6,be,{s:92,w:800,al:'center',c:C.ice,halo:HALO,hw:10});
    rise('Average January temperature',W/2,970,t,s('b2')+2.6,be,{s:38,w:500,al:'center',st:'semi-condensed',halo:HALO});
    // high pressure
    const hi=win(t,s('b4')+1,s('b5')+.3,1,.8);if(hi>0){for(let j=0;j<5;j++){const gr=((t*.16+j/5)%1),R=3+gr*17,ring=[];for(let k=0;k<=72;k++){const a=k/72*6.2832;ring.push(v3(101+Math.cos(a)*R*1.55,50+Math.sin(a)*R*(1+.08*Math.sin(3*a))))}strokeV(ring,{c:C.ice,w:3,al:hi*(1-gr)*Math.min(1,gr*6)*.85})}
      const wa=win(t,w('b4','pours')-.4,s('b5')+.6,1,.8);if(wa>0)for(const q of WIND){const n=q.p.length-1,m=((t*13*q.v+q.o*20)%(n+14)),a=clamp(m/n),a0=clamp((m-13)/n);if(a>a0)strokeV(q.p,{a,a0,c:'#e4f7fc',w:2.8,al:wa*.8*Math.min(1,m/6)})}
      area('SIBERIAN HIGH',101,51,win(t,w('b4','siberian'),s('b5')+.2,.6,.5),62,C.ice);const p=pr(101,46);txt('cold, heavy air',p[0],p[1],{s:34,w:500,al:'center',a:win(t,w('b4','siberian')+.3,s('b5')+.2,.6,.5),halo:HALO,st:'semi-condensed'});
      sea('Pacific Ocean',156,36,win(t,s('b4')+2,s('b5'),1,.6),46)}
    sea('Sea of Okhotsk',149,53.6,win(t,s('b5')+.5,s('b6')+.6,.8,.6),58);
    const y=w('b6','yakutsk'),o=w('b6','oymyakon'),e=cc+.2;
    if(t>s('b6')){city('Yakutsk',129.73,62.03,ramp(t,y,y+.5),{s:44,sub:'January average: about −37°C',ss:30,sc:C.ice,side:'l'});city('Oymyakon',142.79,63.46,ramp(t,o,o+.5),{s:44,sub:'1933: −67.7°C',ss:t>w('b6','sixty-seven')?34:.1,sc:C.ice,side:'l',c:C.ice});
      let v=-5;v=lerp(v,-37,er(t,w('b6','minus')-.6,w('b6','minus')+.7));v=lerp(v,-67.7,er(t,w('b6','fell'),w('b6','point')+.6));thermo(t,y,e,1590,190,v)}
  }
  // --- C ground
  if(t>=cc&&t<cd){
    feOutline(1,win(t,cc,s('c2')+.9,.1,.3)*.6);
    const lg=win(t,w('c1','permafrost')-.2,s('c2')+.9,.6,.4);area('PERMAFROST',122,64,lg,84,'#e6f8fd');rise('Generalised extent',110,980,t,w('c1','permafrost'),s('c2')+.8,{s:28,w:500,st:'semi-condensed',halo:HALO});
    const lab=(n,lo,la,a,q=34)=>area(n,lo,la,win(t,a,w('c4','what')+1.6,.5,.6),q,C.paper,{f:'Spectral',it:1,w:500,st:'normal'});
    lab('Verkhoyansk Range',129,66,s('c4')+.5);lab('Chersky Range',145,65.6,s('c4')+.8);lab('Stanovoy Range',127,55.9,s('c4')+1.1);lab('Dzhugdzhur',136.5,58,s('c4')+1.4);lab('Sikhote-Alin',137.6,47.2,s('c4')+1.7);
    const ra=er(t,w('c4','amur')-.3,w('c4','amur')+1.8);if(ra>0){R_.amur.forEach(l=>strokeV(l,{c:'#7fd8ea',w:6,a:ra,case:'rgba(5,40,55,.5)'}));strokeV(R_.uss[0],{c:'#7fd8ea',w:5,a:er(t,w('c4','ussuri')-.2,w('c4','ussuri')+1),case:'rgba(5,40,55,.5)'});strokeV(R_.ussB,{c:'#7fd8ea',w:5,a:er(t,w('c4','ussuri'),w('c4','ussuri')+1.2),case:'rgba(5,40,55,.5)'})}
    const da=w('c4','and',1);dotLayer(V.feD,C.red,5.5,t,da,1.8);rise('1 dot = 20,000 people',110,980,t,da+.3,cd+.3,{s:36,w:600,st:'semi-condensed',halo:HALO});
    sea('Amur',127.2,53.2,win(t,w('c4','amur'),cd,.6,.2),40);sea('Ussuri',136.2,46.4,win(t,w('c4','ussuri'),cd,.6,.2),34);
    city('Khabarovsk',135.08,48.48,ramp(t,da+.6,da+1.1),{side:'r',s:32});city('Vladivostok',131.9,43.12,ramp(t,da+.8,da+1.3),{side:'l',s:32});
    const k=ez(ramp(t,s('c2')-.1,s('c2')+1.1))*(1-ez(ramp(t,z('c3')-.1,z('c3')+1)));
    const h=w('c2','warm');diagram(t,{k,summer:er(t,w('c2','thaws')-.4,w('c2','thaws')+1.4)*(1-er(t,w('c3','cold')-.6,w('c3','cold')+1)),swamp:er(t,w('c2','surface')-.4,w('c2','swamp')+.6),house:ramp(t,h-.4,h+.4),melt:er(t,w('c2','slowly')-.4,s('c3')+1),pan:er(t,s('c3')-.2,s('c3')+2)*.985-.0,piles:ramp(t,s('c3')+.9,s('c3')+3.4),block:ramp(t,w('c3','piles')-.5,w('c3','piles')+.7),air:win(t,w('c3','cold')-.2,z('c3')+1,.5,.5),pipe:ramp(t,w('c3','pipe')-.3,w('c3','pipe')+.6),road:ramp(t,w('c3','road')-.4,w('c3','road')+.6),labels:er(t,s('c2')+1,s('c2')+1.6)*(1-er(t,s('c3')-.3,s('c3')+.3))})}
  // --- D distance
  if(t>=cd&&t<ce){
    const e1=s('d2')+1.4,fl=win(t,cd,e1,.1,.8),va=er(t,s('d1'),w('d1','vladivostok')+1.2),ta=er(t,w('d1','train')-.3,w('d1','nine')+1.6);
    if(fl>0){strokeV(R_.rail,{a:ta,c:C.och,w:6,al:fl,case:'rgba(5,24,33,.55)'});strokeV(R_.air,{a:va,c:C.red,w:6,al:fl,glow:'rgba(255,90,54,.7)'});
      if(va>0&&va<1){const p=pv(tipOf(R_.air,va));g.fillStyle=C.paper;g.beginPath();g.arc(p[0],p[1],9,0,7);g.fill()}
      city('Moscow',37.62,55.75,ramp(t,s('d1')-.1,s('d1')+.4)*fl,{s:42,side:'b'});city('Vladivostok',131.9,43.12,ramp(va,.93,1)*fl,{s:42,side:'b'});
      scrim(win(t,w('d1','six')-.3,e1,.6,.6),'b',430);
      const f=470,X=110;bar(t,w('d1','six'),e1,X,860,f*6420/9289,C.red,'Moscow to Vladivostok by air','6,400 km',{full:f});bar(t,w('d1','london'),e1,1010,860,f*5570/9289,'#9fc6cf','London to New York','5,600 km',{full:f});bar(t,w('d1','nine'),e1,X,970,f,C.och,'Trans-Siberian Railway','9,289 km, about a week',{full:f})}
    const m=w('d2','magadan'),ka=ramp(t,w('d2','its')+.2,w('d2','yakutsk')+.3),re=win(t,m-.4,s('d4')+.6,.4,.5);
    if(re>0){strokeV(R_.kol,{a:ez(ka)*.4+ka*.6,c:C.red,w:6,al:re,case:'rgba(5,24,33,.6)'});const near=ramp(cam.range,700,300);
      city('Magadan',150.8,59.57,ramp(t,m,m+.4)*re,{s:44,side:'b',sub:'no railway',ss:30,sc:C.och});
      if(ka>0&&ka<1){const p=pv(tipOf(R_.kol,ez(ka)*.4+ka*.6));g.fillStyle=C.paper;g.beginPath();g.arc(p[0],p[1],9,0,7);g.fill();txt(thin(2030*(ez(ka)*.4+ka*.6))+' km',p[0]+24,p[1]-22,{s:44,w:800,halo:HALO})}
      const lw=clamp(3.2*cam.pxkm,3,30);R_.lena.forEach(l=>strokeV(l,{c:'#5fb4c6',w:lw,al:re,case:'rgba(8,50,66,.55)',cw:lw*.25}));
      const mo=calMonth(t),f=mo==null?0:1;if(near>0){
        const a=pr(129.95,61.96),b=pr(129.78,62.03);sea('Lena',129.95,62.42,near*re,46);
        city('Yakutsk',129.71,62.035,near*re,{s:44,side:'l',c:C.paper});city('road ends',129.96,61.955,near*re,{s:34,side:'r'});
        if(f){const M=calMode(mo),col={ferry:C.och,ice:C.ice,cut:C.red}[M];g.save();g.globalAlpha=re;g.strokeStyle=col;g.lineWidth=7;g.lineCap='round';if(M!='ice')g.setLineDash([4,16]);if(M!='cut'){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);const k=.5-.5*Math.cos(t*2.2),x=lerp(a[0],b[0],k),y=lerp(a[1],b[1],k);g.fillStyle=C.ink;g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,13,0,7);g.fill()}else{const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;g.setLineDash([]);for(const[c,l]of[[C.ink,20],[C.red,11]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x-26,y-26);g.lineTo(x+26,y+26);g.moveTo(x+26,y-26);g.lineTo(x-26,y+26);g.stroke()}}g.restore()}}
      calendar(t,win(t,s('d3')+1,s('d4')+.4,.6,.5))}
    const k0=s('d4');if(t>k0){const a=win(t,k0+.8,ce+.2,.6,.2);area('KAMCHATKA',160.4,55.4,a,60);city('Petropavlovsk-Kamchatsky',158.65,53.02,a,{s:34,side:'b'});scrim(win(t,w('d4','no')-.2,ce+.2,.6,.2),'l',800);
      rise('0 roads out',110,470,t,w('d4','no'),ce+.4,{s:104,w:800});rise('0 railways',110,600,t,w('d4','no',1),ce+.4,{s:104,w:800});
      const f=gc([158.4,53.2],[135.1,48.5],50,.05),q=poly([[158.5,52.6],[157,50.2],[152,48.4],[144,45.8],[140,44.6],[132.6,42.7]],10);strokeV(f,{a:er(t,w('d4','fly')-.3,w('d4','fly')+1),c:C.red,w:5,glow:'rgba(255,90,54,.7)'});strokeV(q,{a:er(t,w('d4','sail')-.4,w('d4','sail')+1.4),c:C.ice,w:5,dash:[4,14]});
      }}
  // --- E people
  if(t>=ce&&t<cf){
    const fe=s('e2')+1.4,p=ramp(t,s('e1')+.6,w('e1','sixteen')+.8),a=win(t,ce,fe,.1,.7);
    if(a>0){strokeV(R_.cos,{a:ez(p),c:C.och,w:5,al:a,dash:[14,12],case:null});if(p>0&&p<1){const q=pv(tipOf(R_.cos,ez(p)));g.fillStyle=C.paper;g.beginPath();g.arc(q[0],q[1],9,0,7);g.fill()}
      city('Yakutsk, 1632',129.73,62.03,ramp(ez(p),.6,.68)*a,{s:34,side:'t',c:C.och});city('Pacific coast, 1639',140.8,59.2,ramp(p,.95,1)*a,{s:42,side:'r',c:C.och});const vv=w('e1','vladivostok');city('Vladivostok, 1860',131.9,43.12,ramp(t,vv,vv+.5)*a,{s:44,pulse:t,side:'r'});sea('Sea of Okhotsk',150,55.6,a*win(t,w('e1','reached'),vv,.6,.6),46)}
    const k=w('e2','prisoners'),ko=w('e2','kolyma'),la=w('e2','later'),ke=win(t,k-.3,z('e2')+.3,.5,.6);
    if(ke>0){strokeV(R_.ship,{a:er(t,k-.2,w('e2','gold')+.8),c:C.red,w:5,al:ke});strokeV(R_.kol,{a:er(t,ko-.8,ko+1.2)*.55,c:C.red,w:5,al:ke,case:'rgba(5,24,33,.6)'});city('Magadan',150.8,59.57,ramp(t,ko-1.2,ko-.7)*ke,{s:42,side:'b'});area('KOLYMA',153.8,63.4,win(t,ko-.1,z('e2'),.5,.6),64);
      const r=rng(77);for(let i=0;i<34;i++){const q=tipOf(R_.kol,.1+r()*.42),l=ll(q),A=clamp((t-ko-.3-i*.05)*3)*ke;const pt=pr(l[0]+(r()-.5)*5,l[1]+(r()-.5)*2);if(A>0){g.save();g.globalAlpha=A;g.fillStyle=C.ink;g.fillRect(pt[0]-9,pt[1]-9,18,18);g.fillStyle=C.red;g.fillRect(pt[0]-6,pt[1]-6,12,12);g.restore()}}
      rise('Labour camps of the Dalstroy system, 1930s to 1950s (schematic)',110,980,t,ko+.4,la+.2,{s:32,w:500,st:'semi-condensed',halo:HALO});
      scrim(win(t,la-.2,z('e2')+.5,.6,.5),'l',820);['Higher wages','Longer holidays','Earlier pensions'].forEach((x,i)=>rise(x,110,430+i*130,t,w('e2',['higher','longer','earlier'][i])-.1,z('e2')+.5,{s:96,w:800,c:[C.paper,C.paper,C.paper][i]}))}
    const m=w('e3','nineteen');if(t>s('e3')-.8){const l=ez(ramp(t,w('e3','subsidies'),z('e4')));dotLayer(V.feD,C.red,4.2,t,s('e3')-.6,.8,win(t,s('e3')-.6,s('e4')+1.6,.4,.8),1-l*.0-.24*ez(ramp(t,w('e3','people')-1.5,s('e4')+.6)));
      rise('1991',110,300,t,m,s('e4')+.1,{s:230,w:800,halo:HALO,hw:10});
      const oa=w('e3','dried')-.4;for(const q of OUT){const f=ramp(t,oa+q.o*3.6,oa+q.o*3.6+2);if(f>0&&f<1){const e=ez(f);strokeV(q.p,{a:e,a0:Math.max(0,e-.16),c:C.och,w:2.4,al:.8});const p_=pv(tipOf(q.p,e));g.fillStyle=C.red;g.beginPath();g.arc(p_[0],p_[1],4.4,0,7);g.fill()}}
      const c=ramp(t,s('e4')+.7,s('e4')+1.6);if(c>0){for(const n in V.reg){const[a_,b_]=V.pop[n],d=1-b_/a_;const v=clamp((d-.03)/.68),col=mix([240,206,140],[196,30,24],Math.pow(v,.75));fillV(V.reg[n],col,.80*ez(c));V.reg[n].forEach(r=>strokeV(r,{c:'rgba(7,32,43,.8)',w:2,al:c}))}
        const pos={Maga:[153.2,62.4],Chukchi:[172.5,66.9],Sakha:[126,65.5],Kamchatka:[161.5,58.6],Khabarovsk:[136.4,54],Amur:[127.8,53.2],Primor:[134.9,44.2],Sakhalin:[145.4,49.8],Buryat:[108.5,53.3],Chita:[117,52.6]};
        const big={Maga:w('e4','magadan'),Chukchi:w('e4','chukotka')};Object.keys(pos).forEach((n,i)=>{const[a_,b_]=V.pop[n],L_=pos[n],bg=big[n],a0=bg||s('e4')+1.8+i*.12,k=out(ramp(t,a0,a0+.6));if(k<=0)return;const p=pr(...L_);const v='−'+Math.round((1-b_/a_)*100)+'%';txt(v,p[0],p[1],{s:bg?64:38,w:800,al:'center',a:k,halo:HALO,hw:8});if(bg)txt(n=='Maga'?'Magadan':'Chukotka',p[0],p[1]-58,{s:32,w:600,al:'center',a:k,halo:HALO,st:'semi-condensed'})});
        scrim(c,'l',720);stat(t,w('e4','quarter')-.3,cf+.5,110,500,'−24%','population of the Far East');rise('10.4 million in 1989',110,680,t,w('e4','quarter')+.3,cf+.5,{s:44,w:600,st:'semi-condensed'});rise('7.9 million in 2025',110,740,t,w('e4','quarter')+.5,cf+.5,{s:44,w:600,st:'semi-condensed',c:C.och});rise('Regions: census 1989 to census 2021',110,980,t,s('e4')+1.8,cf+.5,{s:28,w:500,st:'semi-condensed',c:'#cfe0e2'})}}}
  // --- F river
  if(t>=cf&&t<cg){
    const ne=win(t,cf,s('f2')+.9,.1,.8),lw=clamp(1.6*cam.pxkm,3,16);if(t<s('f4'))R_.amur.forEach(l=>strokeV(l,{c:'#6fd0e4',w:lw+1.5,al:Math.max(ne,.55),glow:ne>.1?'rgba(110,210,235,.8)':0,case:'rgba(5,40,55,.5)'}));
    sea('Amur',127.05,50.62,win(t,w('f1','amur')-.1,s('f2')+.3,.5,.5),62);area('RUSSIA',128.15,50.62,win(t,w('f1','russia')-.1,s('f2')+.3,.5,.5),84);area('CHINA',127.0,49.95,win(t,w('f1','china')-.1,s('f2')+.3,.5,.5),84);
    const ne2=win(t,s('f0')+2,s('f2')+.4,.5,.5);city('Blagoveshchensk',127.54,50.28,ne2,{s:34,side:'r'});city('Heihe',127.48,50.24,ne2,{s:34,side:'l',c:C.och});
    const d1=s('f2')+1.2,d2=s('f3')+1,fe=win(t,d1-.5,s('f4')+1.2,.5,.9);
    if(t>d1-.6&&t<s('f4')+2){feOutline(1,fe*.7);V.cnV.forEach(r=>strokeV(r,{a:er(t,s('f3')+.2,s('f3')+2),c:C.och,w:3.5,al:fe}));
      const rad=clamp(4.4*5000/cam.range*.75,2.6,4.6);dotLayer(V.cnD,C.och,rad*.62,t,d2,4.2,fe);dotLayer(V.feD,C.red,rad,t,d1,1.8,fe);
      scrim(fe,'l',830);const e=s('f4')+.5,f1=out(ramp(t,d1,d1+2)),f2=ez(ramp(t,d2,d2+4.2));
      if(t>d1){rise((7.9*f1).toFixed(1)+' million',110,400,t,d1,e,{s:120,w:800,c:'#ff7e5f'});rise('Russian Far East, 6.95 million km²',110,452,t,d1+.2,e,{s:34,w:500,st:'semi-condensed'})}
      if(t>d2){rise(Math.round(95*f2)+' million',110,650,t,d2,e,{s:lerp(120,176,f2),w:800,c:C.och});rise('Northeast China, 0.79 million km²',110,702,t,d2+.2,e,{s:34,w:500,st:'semi-condensed'});rise('12 times as many people',110,840,t,w('f3','twelve'),e,{s:60,w:800})}
      rise('1 dot = 20,000 people (placement schematic)',110,980,t,s('f2')+.4,e,{s:30,w:500,st:'semi-condensed',c:'#cfe0e2'})}
    const pl=win(t,w('f4','manchurian')-1.2,s('f5')+.7,.8,.7);if(pl>0){const ring=poly([[125,41.6],[122.4,41.4],[121.6,43.2],[122,45],[122.8,47],[124.6,48.6],[126.6,48.3],[127.6,46.8],[126.4,45.4],[125.8,43.6],[125,41.6]],10);fillV([ring],'#9ccf4a',.34*pl);strokeV(ring,{c:'#c9ee7f',w:4,al:pl,dash:[16,12],doff:-t*18});area('MANCHURIAN PLAIN',124.1,44.1,pl,44);city('Harbin',126.63,45.75,pl,{s:32,side:'r'});city('Shenyang',123.43,41.8,pl,{s:32,side:'r'})}
    const fA=win(t,s('f5')+.8,s('f6')+.9,.7,.7);if(fA>0){const q=w('f5','door'),wl=1-er(t,q-.4,q+.7);
      const wall=poly([[119.8,40.15],[121.2,41.6],[122.6,42.2],[124.0,42.55],[124.3,41.7],[124.2,40.9],[124.1,40.2]],14);strokeV(wall,{c:C.paper,w:9*wl+.01,al:fA*wl,case:'rgba(5,24,33,.7)'});
      V.cnV.forEach(r=>strokeV(r,{c:C.och,w:3,al:fA*.8}));area('Willow Palisade, closed to settlers',122.1,42.75,fA*wl,30,C.paper,{w:600,ls:0});area('MANCHURIA',126.6,46.6,fA,70);area('SHANDONG',118.3,36,fA,36);area('HEBEI',115.4,38.8,fA,36);
      const go=q+.2;if(t>go)for(const f of FLOW){const u_=(t-go)*.2-f.o*1.0;if(u_<=0)continue;const m_=u_%1;if(t-go-(m_/.2)<0)continue;const e=m_;strokeV(f.p,{a:e,a0:Math.max(0,e-.1),c:'rgba(242,189,78,.75)',w:2.6,al:fA});const p=pv(tipOf(f.p,e));g.save();g.globalAlpha=fA*Math.min(1,(1-e)*8);g.fillStyle='#ffe2a0';g.beginPath();g.arc(p[0],p[1],4.2,0,7);g.fill();g.restore()}
      scrim(win(t,w('f5','about')-.3,s('f6')+.9,.6,.6),'l',820);stat(t,w('f5','twenty-five')-.6,s('f6')+.7,110,520,'25 million','journeys north in about fifty years');rise('Most went home. Over 8 million stayed.',110,660,t,w('f5','many')+.2,s('f6')+.7,{s:42,w:600,st:'semi-condensed',c:C.och})}
    if(t>s('f6')){const a=win(t,s('f6')+.8,cg+.3,.6,.1);const e=er(t,w('f6','its')-.3,z('f6')+.3);strokeV(R_.air,{a:e,c:C.red,w:6,al:a,glow:'rgba(255,90,54,.7)'});city('Moscow',37.62,55.75,a,{s:42,side:'b'});area('RUSSIAN FAR EAST',131,63,a,52);rise('6,400 km',W/2,930,t,w('f6','other')-.2,cg+.4,{s:110,w:800,al:'center',halo:HALO,hw:10})}}
  // --- G now
  if(t>=cg){
    feOutline(1,win(t,cg,z('g3'),.1,1.2)*.8);const e=s('g2')+.6;const g3=t>s('g3')-1;
    scrim(win(t,s('g1')+.4,e+.2,.6,.6),'l',880);const h=w('g1','twenty');stat(t,h,w('g1','there')-.2,110,330,'1 free hectare','per person, since 2016',{s:120});stat(t,w('g1','hundred')-.5,w('g1','there')-.2,110,560,'160,000+','people have taken one',{s:120});
    const ch=win(t,w('g1','there'),e,.4,.5);stat(t,w('g1','two')-.1,e,110,300,'2%','mortgages',{s:130});
    if(ch>0){const x=130,y=890,wd_=560,hh=330,P_=[[1989,10.36],[2002,8.83],[2010,8.37],[2021,7.98],[2025,7.86]],px=v=>x+(v-1989)/36*wd_,py=v=>y-v/11*hh,k=er(t,w('g1','still',1)-1.2,z('g1')+.2);g.save();g.globalAlpha=ch;txt('Population, millions',x,y-hh-72,{s:32,w:600,st:'semi-condensed'});g.strokeStyle='rgba(244,236,219,.35)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+wd_,y);g.stroke();for(const v of[1989,2002,2010,2025])txt(v,px(v),y+40,{s:26,w:500,al:'center',st:'semi-condensed',c:'#cfe0e2'});
      g.save();g.beginPath();g.rect(x-20,0,wd_*k+22,H);g.clip();g.beginPath();P_.forEach((p,i)=>g.lineTo(px(p[0]),py(p[1])));g.strokeStyle=C.red;g.lineWidth=7;g.lineJoin='round';g.stroke();g.lineTo(px(2025),y);g.lineTo(px(1989),y);const q=g.createLinearGradient(0,y-hh,0,y);q.addColorStop(0,'rgba(255,90,54,.45)');q.addColorStop(1,'rgba(255,90,54,.03)');g.fillStyle=q;g.fill();g.restore();if(k>.02)txt('10.4',px(1989),py(10.36)-18,{s:38,w:800,al:'left'});if(k>.98){g.fillStyle=C.paper;g.beginPath();g.arc(px(2025),py(7.86),9,0,7);g.fill();txt('7.9',px(2025)+18,py(7.86)+13,{s:44,w:800})}g.restore()}
    // three costs stack up
    const st=win(t,s('g2')+2,s('g3')+.7,.6,.7);lab3('Cold',101,0);lab3('Frozen ground',0,1);lab3('Distance',0,2);
    function lab3(n,_,i){const a=w('g2',['cold','frozen','distance'][i])-.1;const all=win(t,w('g2','three')-.3,w('g2','three')+1.6,.3,.6);rise(n,[330,960,1590][i],930,t,a,s('g3')+.6,{s:92,w:800,al:'center',halo:HALO,hw:10,c:[C.ice,'#8fd0ea',C.och][i]});const u_=out(ramp(t,a+.2,a+.8))*(1-er(t,s('g3')+.1,s('g3')+.5));g.fillStyle=C.red;const hw=230*u_+(all*90);if(u_>0)g.fillRect([330,960,1590][i]-hw,965,hw*2,8)}
    const da=w('g2','distance')-.1;strokeV(R_.rail,{a:er(t,da,da+1.4),c:C.och,w:5,al:win(t,da,s('g3')+.8,.3,.6)});strokeV(R_.kol,{a:er(t,da+.4,da+1.6),c:C.och,w:5,al:win(t,da,s('g3')+.8,.3,.6)});
    const md=w('g2','millions');dotLayer(V.feD,C.red,4.4,t,md-.3,1.2,win(t,md-.4,s('g3')+1.4,.3,1.2));
    if(g3){const q=ez(ramp(t,w('g3','map')-.4,DUR-3)),R=rng(9);const nl=X.uNight;lights(nl,l=>{const L_=l.id??(l.id=((l.v[0]*9173.7)%1+1)%1),p=ll(l.v),fe=(p[0]>105||p[0]<-169)&&p[1]>42.3&&inFE(p[0]<0?p[0]+360:p[0],p[1],l);return fe?(L_<q*.8?.0:1.25):.8});
      scrim(er(t,z('g3')+.6,z('g3')+1.4)*.9,'b',330);rise('Sources: Rosstat censuses 1989 to 2021 and 2025 estimate; National Bureau of Statistics of China 2024; Gottschang & Lary (migration)',W/2,985,t,z('g3')+.9,DUR-.2,{s:25,w:500,al:'center',st:'semi-condensed',c:'#b9cdd2'});rise('Maps: Natural Earth, GeoNames, Mapzen Terrain Tiles on AWS (SRTM, GMTED2010, ETOPO1). Permafrost, sea ice, wind and dots are schematic.',W/2,1022,t,z('g3')+1,DUR-.2,{s:25,w:500,al:'center',st:'semi-condensed',c:'#b9cdd2'})}}
  for(const k of CARDS)card(t,k);
  if(t<.8){g.fillStyle=`rgba(0,0,0,${1-ez(t/.8)})`;g.fillRect(0,0,W,H)}
}
function inFE(x,y,l){if(l.fe!==undefined)return l.fe;let c=false;for(const r of V.fe)for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[p,q]=r[j];if((b>y)!=(q>y)&&x<(p-a)*(y-b)/(q-b)+a)c=!c}return l.fe=c}
function txtAt(s,lo,la,a,dy=0){if(a<=0)return;const p=pr(lo,la);if(p[2])txt(s,p[0],p[1]+dy,{s:50,w:800,al:'center',a,halo:HALO,c:'#ff8a6b'})}
function calMonth(t){const a=wd('d3','in',0),b=wd('d3','in',1),c=wd('d3','and',0),d=wd('d3','breaking');if(t<a-.2)return null;if(t<b)return lerp(6.2,8.8,ramp(t,a,b-.3));if(t<c-.1)return lerp(8.8,14.2,er(t,b-.3,b+.5))+ramp(t,b+.5,c)*1.0;if(t<d-.2)return lerp(15.2,22.7,er(t,c-.1,c+1.1));return lerp(22.7,28.55,er(t,d-.2,d+.8))}
function calMode(m){m%=12;return m>=4.7&&m<9.9?'ferry':(m<3.5||m>=11.6)?'ice':'cut'}
function calendar(t,a){if(a<=0)return;scrim(a,'b',360);const x=230,w=1460,y=930,h=44,m=calMonth(t);g.save();g.globalAlpha=a;for(const[b,e,c]of[[0,3.5,C.ice],[3.5,4.7,C.red],[4.7,9.9,C.och],[9.9,11.6,C.red],[11.6,12,C.ice]]){g.fillStyle=c;g.fillRect(x+b/12*w,y,(e-b)/12*w-4,h)}
  'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').forEach((n,i)=>txt(n,x+(i+.5)/12*w,y+h+40,{s:28,w:500,al:'center',st:'semi-condensed',c:'#d5e3e5'}));
  for(const[b,n]of[[1.75,'Ice road'],[4.1,'Cut off'],[7.3,'Ferry'],[10.75,'Cut off']])txt(n,x+b/12*w,y+33,{s:32,w:800,al:'center',c:C.ink,st:'semi-condensed'});
  if(m!=null){const X=x+(m%12)/12*w;g.fillStyle=C.paper;g.beginPath();g.moveTo(X-17,y-30);g.lineTo(X+17,y-30);g.lineTo(X,y-6);g.fill();g.fillRect(X-2.5,y-8,5,h+14)}g.restore()}
window.grab=async(t,q=.95)=>{render(t);return new Promise(r=>cv.toBlob(b=>r(b),'image/jpeg',q))};
window.ready=init();
