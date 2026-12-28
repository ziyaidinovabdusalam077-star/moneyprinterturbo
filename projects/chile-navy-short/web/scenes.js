// Vertical short: Bolivia's navy without a sea. Map first; every spoken word is captioned
const RED=[1,.42,.2],GOLD=[1,.72,.25],near=(t,a,b)=>er(t,tm(a),tm(b)),AN=[-70.4,-23.65],SG=[-71.6,-33.05],LP=[-69.2,-15.9];
const GRN='#7fe0b0';
const bol=(k,fa=.45)=>outline(V.P.bol,k,GRN,{fill:'#3f9f6e',fa,w:5}),lit=(k,c=GRN,f='#3f9f6e',fa=.7)=>outline(V.P.lit,k,c,{fill:f,fa,w:6});
const flat=(p,a)=>{const q=pr(...p);return[q[0],q[1],a]};
function captions(t){const G=captions.g??=(()=>{const o=[];for(const k in T){let c=[];const w=T[k].w;w.forEach((x,i)=>{c.push(x);const n=w[i+1],L=c.map(y=>y[0]).join(' ').length;if(!n||n[1]-x[2]>.18||c.length>=3||L+(n?n[0].length:0)>15){o.push(c);c=[]}})}return o})();
  let i=G.findIndex((c,j)=>t<(G[j+1]?.[0][1]??1e9));if(t<G[0][0][1]-.12)return;const c=G[i];if(t>c[c.length-1][2]+.5)return;const s=c.map(x=>x[0].toUpperCase()),k=out(ramp(t,c[0][1]-.05,c[0][1]+.13)),o={s:104,w:800,st:'condensed'};font(o);const sp=26,wd_=s.map(x=>g.measureText(x).width),tot=wd_.reduce((a,b)=>a+b,0)+sp*(s.length-1),z=Math.min(1,900/tot);g.save();g.translate(540,1440);g.scale(z*(.86+.14*k),z*(.86+.14*k));let x=-tot/2;c.forEach((w,j)=>{const on=t>=w[1]-.03&&t<(c[j+1]?.[1]??1e9)-.03;txt(s[j],x,0,{...o,c:on?'#ffd34d':'#fff',halo:'rgba(4,18,26,.96)',hw:22});x+=wd_[j]+sp});g.restore()}
// Chile before 1879 ended near 24 S; the coast north of Bolivia's belonged to Peru
function setup(){
  const chl=V.P.chl0.map(R=>R.filter(v=>ll(v)[1]<-24.1)).filter(R=>R.length>3),peru=a=>area('PERU',-69.75,-20.3,a,56);
  const coast=[AN,[-73,-26],[-73.6,-30],SG];
  film({loop:1,cards:[],
  shots:[
  I('a1',(t,q)=>lakeNavy(t,{z:lerp(1.95,1.75,ramp(t,q.a,q.b)),p:.5}),{note:0,z:1}),
  M('a1.but-.12',[['a1.but-.12',-14,-62,12000,0,0],['a1.sea',-17.6,-67.6,5900,0,0],['a1$',-18.2,-67.9,5200,6,0]],{tr:'iris',scrim:0,fn:(t,a)=>{bol(a,.6);const k=near(t,'a1.no-.2','a1.sea+.2');if(k>0)for(const b of[[-77.5,-17.6],[-77,-20],[-76.5,-22.4]]){const e=[-70.4,b[1]-.3];path_(gc(e,b,30,0),k,a,'#8fdcf0',9);cross_(...flat(e,1).slice(0,2),26,k*2-1)}area('BOLIVIA',-64.5,-16.8,a,78)}}),
  M('a2',[['a2',-19,-66.5,3000,8,0],['a2.coast',-22,-68.6,1750,20,6],['a2$',-23.2,-69.3,1050,46,20]],{scrim:0,bord:0,fn:(t,a)=>{const k=near(t,'a2.bolivia','a2.coast');bol(a,.4);lit(a*k,'#d9ffe8','#58d694',.75-.35*near(t,'a2.but','a2.desert'));area('BOLIVIA',-66.2,-20.4,a*(1-near(t,'a2.but','a2.nobody')),70);const h=pr(-70.2,-22.9);peru(a*(1-near(t,'a2.right','a2.but')));if(t>tm('a2.right')-.1&&t<tm('a2.but'))ring(h,t,'#fff',150,3)}}),
  M('a3',[['a3',-23.3,-69.4,980,46,20],['a3.white',-23.4,-69.5,620,54,-10]],{scrim:0,bord:0,fn:(t,a)=>{lit(a*.6,'#d9ffe8','#58d694',.18);const r=rng(8);for(let i=0;i<120;i++){const k=out(ramp(t,tm('a3.understood')+i*.012,tm('a3.understood')+i*.012+.35));if(k<=0)continue;const p=pr(-69.95+r()*1.3,-24+r()*2.2);if(!p[2])continue;const s=(5+r()*11)*k*(.7+.3*Math.sin(t*5+i));fillP([[p[0]-s,p[1]],[p[0],p[1]-s*1.5],[p[0]+s,p[1]],[p[0],p[1]+s*1.5]],'#fff')}}}),
  I('a3.white-.15',(t,q)=>saltTwo(t,{open:er(t,tm('a3.it')-.15,tm('a3.it')+.25),grow:near(t,'a3.makes','a3.grow+.5'),boom:ramp(t,tm('a3.bombs')-.3,tm('a3.explode')+.8)}),{note:0,z:1.03}),
  M('a4',[['a4',-26.5,-70,2700,10,0],['a4.up',-24.2,-69.6,1300,30,-8],['a4$',-23.8,-69.4,1150,34,-12]],{scrim:0,bord:0,fn:(t,a)=>{outline(chl,a,C.red,{fill:C.red,fa:.35,w:5});bol(a,.4);lit(a,'#d9ffe8','#58d694',.5);path_(poly([...coast].reverse(),16),near(t,'a4','a4.digging'),a,'#ffd34d',10);peru(a);city('Antofagasta',...AN,a*near(t,'a4.digging-.2','a4.digging+.2'),{s:50,pulse:t,side:'r'});area('CHILE',-70.4,-28.4,a*(1-near(t,'a4.so','a4.raised')),70,'#ffb19c');
    const c=ramp(t,tm('a4.ten')-.25,tm('a4.ten')+.35);if(c>0){dimAll(.35*c);const n=out(c);coin(540,lerp(-200,860,n),lerp(120,240,n),Math.abs(Math.cos((1-n)*9))*.97+.03)}}}),
  M('a5',[['a5',-27.5,-70,3100,6,0],['a5.chile',-24,-69.6,2100,12,0],['a5$',-19.5,-67,2500,8,0]],{scrim:0,bord:.3,u:t=>({uDim:.12}),fn:(t,a)=>{const k=near(t,'a5.war-.1','a5.won'),f=t>tm('a5.won')-.05;outline(chl,a,C.red,{fill:C.red,fa:.45,w:5});bol(a,.5);lit(a,f?C.red:'#d9ffe8',f?C.red:'#58d694',.75);
    for(const[p,b]of[[[-73.6,-31],[-70.9,-24.2]],[[-70.6,-29.5],[-69.4,-24.4]],[[-74.8,-28.5],[-70.8,-22.9]]]){const w=path_(gc(p,b,30,.02),k,a*(1-near(t,'a5.and.1','a5.lost')),'#ffd34d',14);if(k>.05)fillP([[w[0]+30*Math.cos(w[2]),w[1]+30*Math.sin(w[2])],[w[0]+24*Math.cos(w[2]+2.3),w[1]+24*Math.sin(w[2]+2.3)],[w[0]+24*Math.cos(w[2]-2.3),w[1]+24*Math.sin(w[2]-2.3)]],'#ffd34d')}
    peru(a*(1-near(t,'a5.there','a5.war')));const e=win(t,tm('a5.won')-.1,tm('a5.won')+.6,.12,.45);if(e>0)outline(V.P.lit,e*a,'#fff',{fill:'#fff',fa:.8});if(t>tm('a5.war')&&t<tm('a5.won')+.8)for(let i=0;i<3;i++){const p=pr(-69.3+i*.5,-23.7+i*.7),z=(t*1.7+i*.33)%1;glowAt(p[0],p[1],150*z+20,(1-z)*a)}
    area('BOLIVIA',-66.1,-19.2,a*near(t,'a5.lost-.4','a5.lost'),74)}}),
  M('a6',[['a6',-19.5,-67.4,3300,8,0],['a6.sea',-20.6,-68,2700,14,6],['a6.it.2',-19.8,-68.2,2400,16,8],['a7',-15.95,-69.25,420,46,26]],{scrim:0,bord:.3,fn:(t,a)=>{bol(a*(1-.7*near(t,'a6.it.2-.4','a6.it.2+.4')),.35);const k=1-near(t,'a6.sea-.1','a6.sea+.5');outline(V.P.lit,a*k,'#8fdcf0',{fill:'#8fdcf0',fa:.35+.25*Math.sin(t*5),w:6,dash:[20,14]});}}),
  I('a7-.18',(t,q)=>lakeNavy(t,{z:lerp(1.02,1.95,Math.pow(er(t,tm('a7$')+.05,DUR),1.4)),p:.5}),{note:0,z:1,tr:'iris'}),
  ],
  texts:[
  X_('a1','a1.but-.15','A NAVY?',{al:'center',y:400,z:230,fx:'none',c:'#ffd34d'}),X_('a1.no-.05','a1$+.15','NO SEA',{al:'center',y:400,z:250,c:'#8fdcf0'}),
  X_('a2.in','a2.but-.1','1870s: A COAST',{al:'center',y:380,z:170,c:'#8fe6b8'}),X_('a2.nobody','a2$+.1','“JUST A DESERT”',{al:'center',y:380,z:160}),
  X_('a3.nitrate-.1','a3.it','NITRATE',{al:'center',y:420,z:240}),X_('a3.grow-.1','a3$+.2','IT FEEDS',{al:'center',y:230,z:150,c:'#fff'}),X_('a3.explode-.1','a3$+.2','IT EXPLODES',{al:'center',y:1130,z:150,c:C.red}),
  X_('a4.ten-.1','a4$+.15','+ 10 CENTS',{al:'center',y:400,z:220,c:'#ffd34d'}),X_('a5.war-.1','a5.and.1-.1','1879: WAR',{al:'center',y:390,z:230,c:C.red}),X_('a5.lost','a5$+.2','NO MORE COAST',{al:'center',y:390,z:180,c:C.red}),
  X_('a6.march-.1','a6.and','23 MARCH',{al:'center',y:320,z:150}),X_('a6.day-.1','a6.and','DAY OF THE SEA',{al:'center',y:500,z:170,c:'#8fdcf0'}),X_('a7','a7$+.2','ON A LAKE',{al:'center',y:400,z:230,c:'#8fdcf0'}),
  ],
  end:t=>{g.fillStyle=lin(0,1180,0,1560,[0,'rgba(4,18,26,0)'],[1,'rgba(4,18,26,.28)']);g.fillRect(0,1180,W,740);captions(t)},
  fx:[['horn','a1+.05',.2],['river','a1',.1,'a1.but'],['wind','a2',.12,'a3.white'],['ping2','a3.understood',.3],['blast','a3.explode-.1',.55],['engine','a4',.1,'a4.so'],['clank','a4.ten',.4],['clank','a4.cents',.3],['boom','a5.war-.1',.5],['blast','a5.won-.1',.35],['wind','a6',.12,'a6.and'],['bell','a6.march',.22],['river','a7-.2',.16,'a7$+.4'],['horn','a7.lake-.1',.22]],
  music:[['a1','wonder',3],['a2','travel',3],['a3','tense',3],['a5','dark',3],['a6','sad',2],['a7','wonder',3]],
  })}
