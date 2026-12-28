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
USSR='RUS UKR BLR KAZ LTU LVA EST MDA GEO ARM AZE UZB TKM KGZ TJK'.split();land=[];red=[];cub=[];usa=[]
for f in G:
    g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']];a=f['properties']['ADM0_A3']
    r=[p[0] for p in ps if max(c[1] for c in p[0])>-56]
    d=path(r)
    (red if a in USSR else cub if a=='CUB' else usa if a=='USA' else land).append(d)
SOV=[(37.8,44.6),(34,43.3),(30.5,42.0),(29.1,41.2),(26.6,40.35),(25.2,38.2),(23.3,36.1),(19,35.6),(14,36.3),(11.2,37.4),(5,37.6),(-2,36.4),(-5.6,35.95),(-9.5,36),(-25,34.5),(-45,30.5),(-62,27.6),(-74,26),(-79,25.4),(-79.9,24.2),(-81.4,23.5),(-82.36,23.17)]
def smooth(p):
    d=f'M{mx(p[0][0]):.1f} {my(p[0][1]):.1f}'
    for i in range(len(p)-1):
        a,b,c,e=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)];q=lambda u:(mx(u[0]),my(u[1]));a,b,c,e=map(q,(a,b,c,e))
        d+=f'C{b[0]+(c[0]-a[0])/6:.1f} {b[1]+(c[1]-a[1])/6:.1f} {c[0]-(e[0]-b[0])/6:.1f} {c[1]-(e[1]-b[1])/6:.1f} {c[0]:.1f} {c[1]:.1f}'
    return d
def circle(lo,la,km):
    o=[]
    for i in range(121):
        th=i/120*2*math.pi;d=km/6371;l=math.radians(la);a=math.asin(math.sin(l)*math.cos(d)+math.cos(l)*math.sin(d)*math.cos(th));b=math.radians(lo)+math.atan2(math.sin(th)*math.sin(d)*math.cos(l),math.cos(d)-math.sin(l)*math.sin(a));o.append(f'{mx(math.degrees(b)):.1f} {my(math.degrees(a)):.1f}')
    return 'M'+'L'.join(o)+'Z'
MAP=dict(land=''.join(land),red=''.join(red),cub=''.join(cub),usa=''.join(usa),sov=smooth(SOV),rng=circle(-81.6,22.75,2000))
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
KEY=set('skis cuba nineteen sixty-two secret anadyr frozen north arctic other way truth sealed envelopes ten thousand forty-three nuclear missiles washington spy photos thirteen war'.split())
CAP=''
for i,c in enumerate(caps):
    a=c[0][1];b=min(c[-1][2]+.25,caps[i+1][0][1] if i+1<len(caps) else DUR-.05);r=[-1.2,.9,-.6,1.3][i%4]
    CAP+=f'<div id="c{i}" class="clip cap" data-start="{max(.1,a):.3f}" data-duration="{b-max(.1,a):.3f}" data-track-index="8" data-track-kind="captions"><div class="tape" style="rotate:{r}deg">'
    for t,x,y in c:CAP+=f'<span id="w{wid}" class="w{" k" if nz(t) in KEY else ""}" data-t="{x:.3f}">{t}</span> ';wid+=1
    CAP+='</div></div>\n'
t=dict(A={s:A(s) for s in SEG},Z={s:Z(s) for s in SEG},dur=DUR,
 six=W('s1','nineteen'),did=W('s1','soviet'),skis=W('s2','skis'),boots=W('s2','felt'),coats=W('s2','winter'),secret=W('s2','secret'),op=W('s2','operation'),ana2=W('s2','anadyr'),
 river=W('s3','frozen'),arctic=W('s3','arctic'),north=W('s3','north'),ships=W('s4','ships'),other=W('s4','other'),capt=W('s4','captains'),truth=W('s4','truth'),sealed=W('s4','sealed'),cuba=W('s4','cuba'),
 count=W('s5','counted'),ten=W('s5','ten'),real=W('s5','real'),forty=W('s5','forty'),nuc=W('s6','nuclear'),reach=W('s6','reach'),wash=W('s6','washington'),spy=W('s7','spy'),photos=W('s7','photos'),thirteen=W('s7','thirteen'),world=W('s7','world'),war=W('s7','war'),
 some=W('s8','if'),gives=W('s8','gives'),ask=W('s8','ask'),going=W('s8','going'))
html=open(H+'/template.html').read()
for k,v in dict(DUR=DUR,CAPS=CAP,GRID=grid,TIMES=json.dumps(t),LAND=MAP['land'],USSR=MAP['red'],CUB=MAP['cub'],USA=MAP['usa'],SOV=MAP['sov'],RNG=MAP['rng']).items():html=html.replace('{{'+k+'}}',str(v))
D=t
def S(m):return round(eval(m.group(1),{},dict(D,DUR=DUR,**D['A'],**{k+'e':v for k,v in D['Z'].items()})),3).__str__().join('""')
html=re.sub(r'"\[\[(.+?)\]\]"',S,html);open(O+'/index.html','w').write(html)
fx=lambda n,t,g,b=None:dict(n=n,t=round(max(0,t),3),g=g,p=0,b=round(b,3) if b else None)
E=[fx('gulls',.05,.16,D['six']),fx('stamp',.02,.4),fx('stamp',D['six'],.5),fx('whoosh',D['did']-.1,.3),fx('stamp',D['skis'],.45),fx('stamp',D['boots'],.4),fx('stamp',D['coats'],.4),fx('boom',D['secret'],.4),fx('stamp',D['secret'],.5),fx('typing',D['op'],.2,D['ana2']+.6),
 fx('whoosh',A('s3')-.25,.4),fx('wind',A('s3'),.26,D['ships']),fx('ping',D['river'],.3),fx('stamp',D['north'],.35),fx('whoosh',D['ships']-.15,.45),fx('horn',D['other'],.35),fx('river',D['ships'],.26,D['cuba']),fx('gulls',D['capt'],.12,D['sealed']),fx('whoosh',D['sealed']-.75,.3),fx('crack',D['sealed'],.45),fx('boom',D['cuba'],.6),
 fx('typing',D['count']-.1,.16,D['ten']+.5),fx('rumble',D['real'],.2,D['nuc']),fx('stamp',D['forty'],.55),fx('boom',D['nuc'],.5),fx('rise',D['reach']-.3,.35),fx('ping',D['wash'],.35),fx('engine',D['spy']-.6,.26,D['photos']),fx('click',D['photos'],.6),fx('click',D['photos']+.28,.5),fx('typing',D['thirteen'],.16,D['thirteen']+1.3),fx('gong',D['war']-.1,.45),fx('whoosh',A('s8')-.2,.35),fx('gulls',A('s8'),.14,DUR),fx('stamp',D['gives'],.35),fx('bell',D['going'],.2)]
json.dump(dict(shots=[],texts=[],cards=[],end=DUR,fx=E,music=[[.02,'tense',2],[A('s3'),'cold',2],[D['ships'],'tense',3],[A('s5'),'dark',3],[A('s7'),'tense',3],[A('s8'),'warm',2]]),open(O+'/events.json','w'))
print('dur',DUR,'caps',len(caps),'html',len(html)//1024,'KB')
