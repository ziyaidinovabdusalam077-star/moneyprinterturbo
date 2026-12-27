// Timing cues, camera path, HUD blocks
let T,DUR,TR=[],R_={};
const S=k=>T[k].t0,Z=k=>T[k].t1;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9-]/g,'');
function wd(seg,w,n=0){let c=0;for(const x of T[seg].w)if(norm(x[0]).startsWith(w)&&c++==n)return x[1];throw Error('no cue '+seg+' '+w)}
// camera tracks: [time,lat,lon,range,pitch,bearing,ox,oy]; PCHIP in time
function pchip(ks,t,f){const n=ks.length;if(t<=ks[0][0])return f(ks[0]);if(t>=ks[n-1][0])return f(ks[n-1]);let i=0;while(t>ks[i+1][0])i++;
  const h=j=>ks[j+1][0]-ks[j][0],d=j=>(f(ks[j+1])-f(ks[j]))/h(j),m=j=>{if(j<=0||j>=n-1)return 0;const a=d(j-1),b=d(j);if(a*b<=0)return 0;const w1=2*h(j)+h(j-1),w2=h(j)+2*h(j-1);return(w1+w2)/(w1/a+w2/b)};
  const H0=h(i),s=(t-ks[i][0])/H0,a=f(ks[i]),b=f(ks[i+1]);return a*(1+2*s)*(1-s)**2+m(i)*H0*s*(1-s)**2+b*s*s*(3-2*s)+m(i+1)*H0*s*s*(s-1)}
function camKeys(ks,t){const q=(i,l)=>{const f=l?k=>Math.log(k[i]):k=>k[i]||0;const v=pchip(ks,t,f);return l?Math.exp(v):v};
  setCam({lat:q(1),lon:q(2),range:q(3,1),pitch:q(4),brg:q(5)+Math.sin(t*.13)*.6,ox:q(6),oy:q(7)})}
// ---------- HUD
function stat(t,a,b,x,y,big,lab,o={}){const s=o.s||150;rise(big,x,y,t,a,b,{s,w:800,c:o.c||C.paper,st:'condensed',ls:-1});rise(lab,x,y+(o.ls||52),t,a+.18,b,{s:o.ts||36,w:500,c:'#cfe0e2',st:'semi-condensed'})}
function bar(t,a,b,x,y,w,c,lab,val,o={}){const k=out(ramp(t,a,a+1.1))*(1-er(t,b-.4,b));if(k<=0)return;g.save();g.fillStyle='rgba(244,236,219,.14)';g.fillRect(x,y,o.full||w,20);g.fillStyle=c;g.fillRect(x,y,w*k,20);g.restore();rise(lab,x,y-16,t,a,b,{s:32,w:600,st:'semi-condensed'});rise(val,x+(o.full||w)+22,y+21,t,a+.3,b,{s:36,w:800,st:'semi-condensed',c})}
function dots(vs,n,c,r,t,t0,dt,edge){for(let i=0;i<n;i++){const p=pv(vs[i]);if(!p[2]||p[0]<-9||p[0]>W+9||p[1]<-9||p[1]>H+9)continue;const age=t-(t0+i/vs.length*dt);if(age<0)continue;const q=r*(1+1.6*Math.exp(-age*7));g.moveTo(p[0]+q,p[1]);g.arc(p[0],p[1],q,0,6.3)}}
function dotLayer(vs,c,r,t,t0,dt,a=1,keep=1){if(t<t0||a<=0)return;g.save();g.globalAlpha=a;g.beginPath();dots(vs,Math.floor(vs.length*keep),c,r+1.5,t,t0,dt);g.fillStyle='rgba(7,32,43,.7)';g.fill();g.beginPath();dots(vs,Math.floor(vs.length*keep),c,r,t,t0,dt);g.fillStyle=c;g.fill();g.restore()}
function card(t,k){const a=t-k.t+1.45,L=2.9;if(a<0||a>L)return;const N=9,hz=k.d=='left'||k.d=='right';g.save();
  for(let i=0;i<N;i++){const j=(k.d=='right'||k.d=='down')?i:N-1-i,d=j*.045,i1=ez(ramp(a,d,d+.62)),o1=ez(ramp(a,L-.98+d,L-.36+d));if(i1<=0||o1>=1)continue;const c=i%2?'#0a2a37':'#0c303e';
    for(const[off,cc]of[[0,C.red],[.045,c]]){const p=clamp(i1*(1+off)-off),q=clamp(o1*(1+off)-(off?0:off));g.fillStyle=cc;
      if(hz){const h=H/N,x0=W*q,x1=W*p;k.d=='right'?g.fillRect(x0,i*h,x1-x0,h+1):g.fillRect(W-x1,i*h,x1-x0,h+1)}
      else{const w=W/N,y0=H*q,y1=H*p;k.d=='down'?g.fillRect(i*w,y0,w+1,y1-y0):g.fillRect(i*w,H-y1,w+1,y1-y0)}}}
  g.restore();
  font({s:176,w:800,st:'condensed',ls:-2});const cs=Math.min(176,176*1620/g.measureText(k.s).width);rise(k.s,150,H/2+62,a,.5,L-.62,{s:cs,w:800,st:'condensed',ls:-2});
  const u_=ez(ramp(a,.55,1.2))*(1-ez(ramp(a,L-.95,L-.6)));if(u_>0){g.fillStyle=C.red;g.fillRect(154,H/2+118,330*u_,9)}}
