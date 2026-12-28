// Shot list engine. A project calls film({shots,texts,cards,credits}) with times written as 'seg.word.n+0.3'
const FILM={};
// 'a1' start of segment, 'a1$' its end, 'a1.word' or 'a1.word.2' a spoken word, 'C1' chapter card; optional +/- seconds
function tm(x){if(typeof x=='number')return x;const m=/^([A-Za-z]\d+)(\$)?(?:\.([a-z0-9'-]*?[a-z0-9])(?:\.(\d+))?)?([+-][\d.]+)?$/.exec(x);if(!m)throw Error('bad time '+x);const o=+(m[5]||0);
  if(x[0]=='C'&&FILM.ct?.[m[1]]!=null)return FILM.ct[m[1]]+o;if(m[2])return Z(m[1])+o;if(m[3]){try{return wd(m[1],m[3],+(m[4]||0))+o}catch(e){console.error('CUE',x);return S(m[1])+1+o}}return S(m[1])+o}
const M=(at,keys,o={})=>({k:'map',at,keys,...o});
const P=(at,key,cap,o={})=>({k:'pic',at,key,cap,...o});
const I=(at,fn,o={})=>({k:'ill',at,fn,...o});
const GRID=(at,keys,o={})=>({k:'grid',at,keys,...o});
const PAIR=(at,keys,labs,sw,o={})=>({k:'pair',at,keys,labs,sw,...o});
const X_=(a,b,s,o={})=>({a,b,s,...o});
function film(f){Object.assign(FILM,f);FILM.ct={};f.cards.forEach((c,i)=>FILM.ct['C'+(i+1)]=(Z(c.after)+S(c.before))/2);
  f.cards.forEach((c,i)=>CARDS.push({t:FILM.ct['C'+(i+1)],s:c.s,d:c.d||['left','down','right','up'][i%4]}));
  const sh=f.shots;sh.forEach(q=>q.a=tm(q.at));sh.sort((x,y)=>x.a-y.a);const D=['l','up','r','down','iris','push'];
  sh.forEach((q,i)=>{q.b=sh[i+1]?.a??DUR;q.i=i;const cut=CARDS.some(c=>Math.abs(c.t-q.a)<.05);q.tr=cut||!i?'cut':q.tr||(q.k=='map'&&sh[i-1].k=='map'?'fade':D[i%D.length]);q.dt=q.tr=='cut'?0:q.tr=='push'?.6:q.tr=='fade'?.6:.8;if(!cut&&i)q.a-=q.dt*.45;
    if(q.keys&&q.k=='map')q.keys=q.keys.map(k=>[tm(k[0]),...k.slice(1)]).map((k,j)=>j?k:[Math.min(k[0],q.a),...k.slice(1)]);if(q.sw!=null)q.sw=tm(q.sw);
    for(const k of q.k=='grid'?q.keys.map(z=>z[0]):q.k=='pic'?[q.key]:q.k=='pair'?q.keys:[]){if(!PH[k]&&!MD.clips[k])throw Error('no media '+k);if(MD.clips[k])USE.push([k,q.a,(sh[i+1]?.a??DUR)+1,q.f0||1])}});
  sh.forEach((q,i)=>q.b=sh[i+1]?.a??DUR);
  f.texts.forEach(x=>{x.t0=tm(x.a);x.t1=tm(x.b)});f.texts.sort((x,y)=>x.t0-y.t0)}
const CARDS=[];
function boot(){T=TM.seg;DUR=TM.dur;setup()}
const med=k=>PH[k]||CLIP[k];
function credit(m,x,y,a,al='left',s=23){TX(`${m.clip?'Video':'Photo'}: ${m.by} / ${m.lic}`,x,y,a,{s,w:500,al,c:'#b9cdd2'})}
function picture(q,t){const m=med(q.key);if(!m)return;const f=ramp(t,q.a,q.b+.8),still=!m.clip,z=still?lerp(q.z0??1.03,q.z1??1.15,q.zo?1-f:f):lerp(1.02,1.06,f);
  g.fillStyle='#071c26';g.fillRect(0,0,W,H);const iw=m.i.naturalWidth,ih=m.i.naturalHeight,port=iw/ih<1.05&&!q.fill,small=m.clip&&!q.fill;
  if(small){g.save();g.filter='blur(26px) brightness(.42)';cover(m.i,-60,-60,W+120,H+120,1.05);g.restore();const w=1480,h=Math.min(w*ih/iw,832),x=(W-w)/2+(q.dx||0),y=(H-h)/2-40;g.save();g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=70;g.fillStyle=C.paper;g.fillRect(x-12,y-12,w+24,h+24);g.shadowBlur=0;cover(m.i,x,y,w,h,lerp(1,1.05,f),.5,q.y0??.5);g.restore()}else
  if(port){g.save();g.filter='blur(26px) brightness(.45)';cover(m.i,-60,-60,W+120,H+120,1.05);g.restore();const h=H-150,w=h*iw/ih*1.0,x=q.side=='l'?150:q.side=='c'?(W-w)/2:W-w-190,y=48;g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=60;g.fillStyle=C.paper;g.translate(x+w/2,y+h/2);g.rotate(.012);g.fillRect(-w/2-14,-h/2-14,w+28,h+28);g.shadowBlur=0;g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();cover(m.i,-w/2,-h/2,w,h,lerp(1.02,1.1,f));g.restore()}
  else{cover(m.i,0,0,W,H,z,lerp(q.x0??.5,q.x1??q.x0??.5,f),lerp(q.y0??.5,q.y1??q.y0??.5,f));g.save();g.globalCompositeOperation='multiply';g.fillStyle=q.tint||(/Sentinel/.test(m.by)?'rgb(248,248,248)':'rgb(226,234,236)');g.fillRect(0,0,W,H);g.restore()}
  g.fillStyle=lin(0,0,0,380,[0,`rgba(4,18,26,${q.top??.55})`],[1,'rgba(4,18,26,0)']);g.fillRect(0,0,W,380);g.fillStyle=lin(0,H-300,0,H,[0,'rgba(4,18,26,0)'],[1,'rgba(4,18,26,.86)']);g.fillRect(0,H-300,W,300);
  const a=er(t,q.a+.4,q.a+.8);if(q.cap)TX(q.cap,72,H-84,a,{s:40});if(/Sentinel/.test(m.by))TX(SAT,72,H-42,a,{s:23,w:500,c:'#b9cdd2'});else credit(m,72,H-42,a)}
function grid(q,t){g.fillStyle=lin(0,0,W,H,[0,'#0d3444'],[1,'#071c26']);g.fillRect(0,0,W,H);g.save();g.globalAlpha=.25;const n=q.keys.length,L=q.lay||(n==2?[[90,150,840,640,-.02],[990,210,840,640,.02]]:n==3?[[60,190,600,520,-.025],[660,120,600,520,.012],[1260,220,600,520,.03]]:[[130,60,780,400,-.015],[1010,80,780,400,.015],[110,560,780,400,.012],[1000,570,780,400,-.012]]);g.restore();
  q.keys.forEach(([k,cap,at],i)=>{const a=at?tm(at):q.a+.15+i*.35;print_(t,a,q.b+2,k,...L[i],{cap})})}
function pairShot(q,t){const f=ramp(t,q.a,q.b+.6),A=PH[q.keys[0]],B=PH[q.keys[1]],e=er(t,q.sw,q.sw+1.6),x=W*(1-e),d=i=>cover(i,0,0,W,H,lerp(1,1.07,f));d(A.i);if(e>0){g.save();g.beginPath();g.rect(x,0,W-x,H);g.clip();d(B.i);g.restore();if(e<1){g.fillStyle=C.red;g.fillRect(x-5,0,10,H)}}
  g.fillStyle=lin(0,H-330,0,H,[0,'rgba(4,18,26,0)'],[1,'rgba(4,18,26,.86)']);g.fillRect(0,H-330,W,330);RI(q.labs[0],72,960,t,q.a+.35,q.sw+.3,{s:120});RI(q.labs[1],72,960,t,q.sw+.5,q.b+.4,{s:120,c:C.och});if(/Sentinel/.test(A.by))TX(SAT,72,1035,1,{s:23,w:500,c:'#b9cdd2'});else credit(A,72,1035,1)}
function drawShot(q,t){g.save();g.globalAlpha=1;
  if(q.k=='map'){camKeys(q.keys,t);globe(t,typeof q.u=='function'?q.u(t):q.u);if(q.bord!==0)borders(q.bord??.45,1.4);if(q.under)q.under(t,q);if(q.scrim!==0)scrim(q.scrim??.9,q.side||'l',q.sw_||900);if(q.fn)q.fn(t,win(t,q.a+.2,q.b+.5,.5,.3),q)}
  else if(q.k=='pic'){picture(q,t);if(q.fn)q.fn(t,win(t,q.a+.2,q.b+.5,.5,.3),q)}else if(q.k=='grid')grid(q,t);else if(q.k=='pair')pairShot(q,t);
  else{const f=ramp(t,q.a,q.b+.6);scene(1,lerp(1,q.z??1.06,f),H/2,()=>q.fn(t,q));if(q.note!==0)note(q.note||'Illustration, not to scale',er(t,q.a+.4,q.a+.8))}g.restore()}
function render(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const sh=FILM.shots;let i=0;while(i+1<sh.length&&t>=sh[i+1].a)i++;const q=sh[i],p=sh[i-1],e=q.dt?ramp(t,q.a,q.a+q.dt):1;
  if(e<1&&p){const k=ez(e);if(q.tr=='push'){g.save();g.translate(-W*k,0);g.beginPath();g.rect(0,0,W,H);g.clip();drawShot(p,t);g.restore();g.save();g.translate(W*(1-k),0);g.beginPath();g.rect(0,0,W,H);g.clip();drawShot(q,t);g.restore();const b=Math.sin(k*Math.PI);g.fillStyle=C.red;g.globalAlpha=b;g.fillRect(W*(1-k)-6,0,12,H);g.globalAlpha=1}
    else{drawShot(p,t);if(q.tr=='fade'){LAY.getContext('2d').drawImage(cv,0,0);drawShot(q,t);g.save();g.globalAlpha=1-k;g.drawImage(LAY,0,0);g.restore()}
      else{g.save();if(q.tr=='iris'){const c=q.at_?pr(...q.at_):[W/2,H/2],R=k*IR;g.beginPath();g.arc(c[0],c[1],R,0,7);g.clip()}else wipeIn(e,q.tr);drawShot(q,t);g.restore();if(q.tr=='iris'){g.strokeStyle=C.red;g.lineWidth=14*(1-k);g.beginPath();g.arc(W/2,H/2,k*IR,0,7);g.stroke()}}}}
  else drawShot(q,t);
  for(const x of FILM.texts){if(t<x.t0-.1||t>x.t1+.6)continue;if(x.fn){x.fn(t,win(t,x.t0,x.t1,.4,.4),x);continue}if(x.st){stamp(x.s,x.x??W/2,x.y??330,t,x.t0,x.t1,x.c||C.red,x.z||150,x.rot??-.05);continue}
    const o={s:x.z||140,c:x.c||C.paper,al:x.al||'left',w:x.w||800};font({s:o.s,w:o.w,st:'condensed'});const w_=g.measureText(x.s).width,mx=x.mx||W-190;if(w_>mx)o.s*=mx/w_;RI(x.s,x.x??(o.al=='center'?W/2:96),x.y??(x.r?210+x.r*135:210),t,x.t0,x.t1,o)}
  for(const k of CARDS)card(t,k);if(FILM.end)FILM.end(t);const d=er(t,DUR-1,DUR-.05);if(d>0&&!FILM.loop){g.fillStyle=`rgba(0,0,0,${d})`;g.fillRect(0,0,W,H)}}
const IR=Math.hypot(W,H)/2+140,LAY=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c})();
// closing credits over a dimmed frame
function endCredits(t,a,L){if(t<a)return;dimAll(.78*er(t,a,a+.8));let y=170;for(const x of L){for(const l of wrap(x,1560,{s:30,w:600,st:'semi-condensed'})){rise(l,180,y,t,a+.3+(y-170)*.0006,DUR-.1,{s:30,w:600,st:'semi-condensed'});y+=40}y+=30}}
// everything the sound track needs to know
function events(){return{shots:FILM.shots.map(q=>({t:q.a,k:q.k,tr:q.tr,amb:q.amb||null,b:q.b})),texts:FILM.texts.filter(x=>x.s).map(x=>({t:x.t0,st:x.st?1:0,c:x.c||'',z:x.z||140,fx:x.fx||null})),cards:CARDS.map(c=>c.t),end:DUR,fx:(FILM.fx||[]).map(([n,a,g=.3,b,p=0])=>({n,t:tm(a),g,b:b==null?null:typeof b=='number'?b:tm(b),p})),music:FILM.music.map(([a,m,act])=>[tm(a),m,act])}}
window.grab=async(t,q=.95)=>{await prep(t);render(t);return new Promise(r=>cv.toBlob(b=>r(b),'image/jpeg',q))};
window.ready=init();
