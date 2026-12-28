"""gen.py <timing.json> <countries.geojson> <out dir>: writes index.html (HyperFrames composition) and events.json (for mapkit/audio.py)"""
import json,math,sys,os,re
T=json.load(open(sys.argv[1]));G=json.load(open(sys.argv[2]))['features'];O=sys.argv[3];SEG=T['seg'];H=os.path.dirname(os.path.abspath(__file__))
txt={s['id']:s['text'] for s in json.load(open(H+'/script.json'))['segments']}
nz=lambda w:re.sub(r'[^a-z0-9-]','',w.lower())
def W(s,w,n=0,e=0):
    h=[x for x in SEG[s]['w'] if nz(x[0]).startswith(w)];assert len(h)>n,(s,w);return round(h[n][1+e],3)
A=lambda s:SEG[s]['t0']
Z=lambda s:SEG[s]['t1']
DUR=round(T['dur']+.6,2)
# --- map: Mercator, 10 units per degree
mx=lambda lo:(lo+115)*10
my=lambda la:1460-math.degrees(math.log(math.tan(math.pi/4+math.radians(la)/2)))*10
def path(rings):
    o=[]
    for r in rings:
        p=[];last=None;far=sum(c[0] for c in r)/len(r)<-140
        for lo,la in r:
            if far:lo+=360
            la=max(-58,min(82.5,la));q=(round(mx(lo),1),round(my(la),1))
            if last is None or abs(q[0]-last[0])+abs(q[1]-last[1])>.7:p.append(q);last=q
        if len(p)>3:o.append('M'+'L'.join(f'{a} {b}' for a,b in p)+'Z')
    return ''.join(o)
land=[];chl=[];bol=[]
for f in G:
    q=f['geometry'];ps=q['coordinates'] if q['type']=='MultiPolygon' else [q['coordinates']];a=f['properties']['ADM0_A3']
    d=path([p[0] for p in ps if max(c[1] for c in p[0])>-56 and min(c[0] for c in p[0])>-120 and max(c[0] for c in p[0])<0])
    (chl if a=='CHL' else bol if a=='BOL' else land).append(d)
# the coast Bolivia had before 1879: approximate, from the Loa river to 24 S
LITORAL=[(-70.4,-21.43),(-69.6,-21.6),(-69.0,-21.75),(-68.55,-21.6),(-68.2,-21.4),(-67.5,-22.0),(-66.9,-22.83),(-66.9,-24.3),(-70.9,-24.05),(-70.9,-23)]
LK=json.load(open(os.path.dirname(sys.argv[2])+'/ne_10m_lakes.geojson'))['features']
lake=''.join(path([p[0] for p in (f['geometry']['coordinates'] if f['geometry']['type']=='MultiPolygon' else [f['geometry']['coordinates']])]) for f in LK if 'Titicaca' in str(f['properties'].get('name')))
pj=lambda P:'M'+'L'.join(f'{mx(a):.2f} {my(b):.2f}' for a,b in P)+'Z'
from shapely.geometry import Polygon,shape
from shapely.ops import unary_union
cg=shape([f for f in G if f['properties']['ADM0_A3']=='CHL'][0]['geometry']).buffer(0).intersection(Polygon(LITORAL).buffer(0))
lit=''.join(pj(p.exterior.coords) for p in getattr(cg,'geoms',[cg]))
MAP=dict(LAND=''.join(land),CHL=''.join(chl),BOL=''.join(bol),LIT=lit,LAKE=lake,SY0=my(-21),SY1=my(-24.5))
assert lake
grid=''.join(f'<path d="M{mx(l)} -200V1700"/>' for l in range(-120,200,10))+''.join(f'<path d="M-300 {my(l):.1f}H3400"/>' for l in range(-10,85,10))
# --- captions: 2-4 words per paper strip
caps=[];wid=0
for s in SEG:
    tok=txt[s].split();ws=SEG[s]['w'];tk=[]
    if len(tok)!=len(ws):print('token mismatch',s,len(tok),len(ws))
    cur=[]
    for i,(t,w) in enumerate(zip(tok,ws)):
        cur.append((t,w[1],w[2]))
        n=ws[i+1][1] if i+1<len(ws) else 9e9
        if re.search(r'[.,:?!]$',t) or len(' '.join(c[0] for c in cur))>=15 or n-w[2]>.25:caps.append(cur);cur=[]
    if cur:caps.append(cur)
KEY=set('sea navy five thousand zero marines andes coast here desert nitrate white salt bombs explode chile tax ten cents war lost whole lake four never beach'.split())
CAP=''
for i,c in enumerate(caps):
    a=c[0][1];b=min(c[-1][2]+.25,caps[i+1][0][1] if i+1<len(caps) else DUR-.05);r=[-1.2,.9,-.6,1.3][i%4]
    CAP+=f'<div id="c{i}" class="clip cap" data-start="{max(.1,a):.3f}" data-duration="{b-max(.1,a):.3f}" data-track-index="8" data-track-kind="captions"><div class="tape" style="rotate:{r}deg">'
    for t,x,y in c:CAP+=f'<span id="w{wid}" class="w{" k" if nz(t) in KEY else ""}" data-t="{x:.3f}">{t}</span> ';wid+=1
    CAP+='</div></div>\n'
t=dict(A={s:A(s) for s in SEG},Z={s:Z(s) for s in SEG},dur=DUR,
 sea=W('s1','sea'),five=W('s1','five'),zero=W('s1','zero'),ships=W('s2','ships'),white=W('s2','white'),marines=W('s2','marines'),betw=W('s2','between'),ocean=W('s2','ocean'),andes=W('s2','andes'),
 had=W('s3','had'),coast=W('s3','coast'),right=W('s3','right'),few=W('s3','few'),cared=W('s3','cared'),desert=W('s3','desert'),some=W('s4','somebody'),looked=W('s4','looked'),ground=W('s4','ground'),whites=W('s4','white'),nit=W('s4','nitrate'),makes=W('s4','makes'),plants=W('s4','plants'),bombs=W('s4','bombs'),expl=W('s4','explode'),
 comp=W('s5','company'),chile=W('s5','chile'),was=W('s5','was'),digg=W('s5','digging'),up2=W('s5','up'),asked=W('s5','asked'),ten=W('s5','ten'),became=W('s6','became'),chile2=W('s6','chile'),won=W('s6','won'),lost=W('s6','lost'),whole=W('s6','whole'),
 up=W('s7','up'),lake=W('s7','lake'),almost=W('s7','almost'),km=W('s7','kilom'),ten2=W('s8','ten'),one=W('s8','one'),need=W('s8','need'),beach=W('s8','beach'))
html=open(H+'/template.html').read()
for k,v in dict(DUR=DUR,CAPS=CAP,GRID=grid,TIMES=json.dumps(t),**MAP).items():html=html.replace('{{'+k+'}}',str(v))
D=t
def S(m):return round(eval(m.group(1),{},dict(D,DUR=DUR,**D['A'],**{k+'e':v for k,v in D['Z'].items()})),3).__str__().join('""')
html=re.sub(r'"\[\[(.+?)\]\]"',S,html);open(O+'/index.html','w').write(html)
fx=lambda n,t,g,b=None:dict(n=n,t=round(max(0,t),3),g=g,p=0,b=round(b,3) if b else None)
E=[fx('stamp',.02,.4),fx('wind',.05,.16,A('s2')),fx('stamp',D['five'],.5),fx('stamp',D['zero'],.5),fx('horn',D['zero']+.1,.22),fx('whoosh',A('s2')-.25,.3),fx('stamp',D['ships']+.14,.4),fx('stamp',D['white']+.08,.4),fx('stamp',D['marines'],.45),fx('whoosh',D['betw']-.1,.3),fx('gulls',D['betw'],.2,D['andes']),fx('boom',D['andes'],.55),
 fx('whoosh',A('s3')-.2,.35),fx('ping',D['coast'],.35),fx('river',D['coast']-.2,.2,D['few']),fx('stamp',D['coast'],.4),fx('wind',D['few'],.3,D['ground']),fx('stamp',D['desert'],.35),fx('whoosh',D['ground']+.1,.4),fx('ping2',D['whites'],.35),fx('stamp',D['nit'],.45),fx('rise',D['plants']-.1,.25),fx('blast',D['expl'],.6),
 fx('stamp',D['comp']+.12,.3),fx('stamp',D['comp']+.34,.3),fx('stamp',D['chile']+.12,.35),fx('stamp',D['digg']+.12,.3),fx('typing',D['asked']-.4,.2,D['asked']+.4),fx('clank',D['ten'],.5),fx('bell',D['ten']+.05,.25),
 fx('whoosh',A('s6')-.25,.35),fx('boom',D['became']+.28,.5),fx('rumble',D['became'],.2,D['lost']),fx('whoosh',D['lost']-.3,.35),fx('stamp',D['whole']+.1,.6),fx('gong',D['whole']+.15,.35),
 fx('ping',D['up'],.35),fx('river',D['lake']-.2,.3,A('s8')),fx('horn',D['lake'],.3),fx('rise',D['almost'],.3),fx('whoosh',A('s8')-.2,.35),fx('clank',D['ten2'],.45),fx('stamp',D['one']-.2,.45),fx('stamp',D['need'],.5),fx('gulls',D['need'],.2,DUR),fx('ping2',D['beach']+.1,.3)]
json.dump(dict(shots=[],texts=[],cards=[],end=DUR,fx=E,music=[[.02,'wonder',2],[A('s3'),'travel',2],[A('s4'),'tense',2],[A('s5'),'tense',3],[A('s6'),'dark',3],[A('s7'),'sad',2],[A('s8'),'warm',2]]),open(O+'/events.json','w'))
print('dur',DUR,'caps',len(caps),'html',len(html)//1024,'KB')
