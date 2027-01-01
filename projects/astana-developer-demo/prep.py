import pyarrow.parquet as pq,shapely,json,math,networkx as nx,numpy as np,collections
from shapely.geometry import Point,box,Polygon
from shapely.ops import substring,transform
S=(71.4186,51.1003);C=math.cos(math.radians(S[1]));RR=6378137
def pr(x,y):return (np.radians(np.asarray(x)-S[0])*RR*C,(np.arcsinh(np.tan(np.radians(y)))-math.asinh(math.tan(math.radians(S[1]))))*RR*C)
G=lambda b:transform(lambda x,y,z=None:pr(x,y),shapely.force_2d(shapely.from_wkb(b)))
R=[x for x in pq.read_table('road.parquet').to_pylist()]
SP=dict(motorway=100,trunk=80,primary=70,secondary=60,tertiary=45,unclassified=35,residential=30,living_street=20,service=15,unknown=20)
g=nx.DiGraph();seg={};roads=collections.defaultdict(list);rail=[]
for x in R:
    if x['subtype']=='rail' and x['class']=='light_rail':rail.append(G(x['geometry']));continue
    if x['subtype']!='road' or x['class'] not in SP:continue
    l=G(x['geometry']);c=x['class']
    if c not in('service','unknown'):roads[c].append(l)
    ar=x['access_restrictions'] or [];fw=bw=True
    for a in ar:
        w=a.get('when') or {};
        if a['access_type']!='denied':continue
        extra=[k for k in('during','mode','using','recognized','vehicle') if w.get(k)]
        if extra:continue
        h=w.get('heading')
        if h=='backward':bw=False
        elif h=='forward':fw=False
        elif not w or not any(w.values()):fw=bw=False
    v=SP[c]
    for q in x['speed_limits'] or []:
        m=q.get('max_speed')
        if m and m.get('value'):v=m['value']*(1.609 if m['unit']=='mph' else 1)
    v=min(v,100)*.7 if c!='motorway' else min(v,100)*.8  # below the limit: junctions, signals
    cs=sorted(x['connectors'],key=lambda q:q['at']);L=l.length
    for a,b in zip(cs,cs[1:]):
        d=(b['at']-a['at'])*L;s=(x['id'],a['at'],b['at']);t=d/(v/3.6)
        for u,w,ok,r in((a,b,fw,0),(b,a,bw,1)):
            if ok and (not g.has_edge(u['connector_id'],w['connector_id']) or g[u['connector_id']][w['connector_id']]['t']>t):g.add_edge(u['connector_id'],w['connector_id'],d=d,t=t,s=s,r=r,n=(x['names'] or {}).get('primary'),c=c)
    seg[x['id']]=l
    for a in cs:
        if a['connector_id'] in g:g.nodes[a['connector_id']]['p']=l.interpolate(a['at'],normalized=True)
big=max(nx.strongly_connected_components(g),key=len);print(len(g),len(big))
N=[n for n in big if 'p' in g.nodes[n]];XY=np.array([(g.nodes[n]['p'].x,g.nodes[n]['p'].y) for n in N])
def near(lo,la):
    p=pr(lo,la);d=np.hypot(XY[:,0]-p[0],XY[:,1]-p[1]);i=d.argmin();return N[i],d[i]
s,ds=near(71.4186,51.1008);print('start off',ds)
DE=dict(lrt=(71.4068,51.0999),mega=(71.4074,51.0901),bait=(71.4305,51.1283),khan=(71.4038,51.1325),air=(71.4612,51.0283))
out={}
for k,p in DE.items():
    e,de=near(*p);P=nx.shortest_path(g,s,e,weight='t');pts=[];d=t=0;names=[]
    for a,b in zip(P,P[1:]):
        q=g[a][b];l=substring(seg[q['s'][0]],q['s'][1],q['s'][2],normalized=True);c=list(l.coords);c=c[::-1] if q['r'] else c;pts+=c if not pts else c[1:];d+=q['d'];t+=q['t']
        if q['n'] and (not names or names[-1]!=q['n']):names.append(q['n'])
    out[k]=dict(km=round(d/1000,2),min=round(t/60,1),pts=[[round(a,1),round(b,1)] for a,b in shapely.LineString(pts).simplify(1).coords],to=[float(v) for v in pr(*p)]);print(k,'snap',round(de),out[k]['km'],'km',out[k]['min'],'min',names)
# geometry
def ring(r,t=.6):return [[round(a,1),round(b,1)] for a,b in list(r.simplify(t).coords)[:-1]]
LM={'c6acf85b-e692-4a5a-9e40-21b311f02485','e15b4cda-e9bf-4d2b-a2e4-234356dbbd11','aca73c68-19c1-4d09-a220-8218aaea28e3'}  # drawn as own models: Khan Shatyr, Baiterek, Nur Alem
parts=collections.defaultdict(list)
for x in pq.read_table('part.parquet').to_pylist():parts[x['building_id']].append(x)
B=[];site=Polygon([(-1,-1)]*3)
for x in pq.read_table('bld.parquet').to_pylist():
    if x['id'] in LM:continue
    p=parts.get(x['id']);f=lambda y,d:y['height'] or (y['num_floors']*3.6 if y['num_floors'] else d)
    a=G(x['geometry']);A=a.area;H=f(x,None) if (f(x,0) or 0)<330 else 311
    H=H or (7 if A<700 else 11 if A<4000 else 18)
    if a.distance(Point(0,0))<60:0 and print('near site',x['names'],round(a.area),H);
    for y in ([(G(q['geometry']),f(q,H),q['min_height'] or 0) for q in p] if p else [(a,H,0)]):
        for q in getattr(y[0],'geoms',[y[0]]):
            if q.geom_type=='Polygon' and q.area>12:B.append([round(y[1],1),round(y[2],1),ring(q.exterior,.4 if y[1]>60 else 1)])
print(len(B),'solids')
near_=box(-9000,-9000,30000,30000)
WAT=[]
for x in pq.read_table('water.parquet').to_pylist():
    if x['class'] in('swimming_pool','fountain'):continue
    a=G(x['geometry'])
    for q in getattr(a,'geoms',[a]):
        if q.geom_type=='Polygon' and q.area>3000:WAT.append([ring(q.exterior,1.5)]+[ring(r,1.5) for r in q.interiors if r.length>60])
RD={k:[[[round(a,1),round(b,1)] for a,b in l.simplify(2 if k in('residential','unclassified','living_street') else 1).coords] for l in v if (l.distance(Point(0,0))<(6000 if k in('residential','unclassified','living_street') else 26000))] for k,v in roads.items()}
import shapely.ops as so
m=so.linemerge([l for l in rail]);print('rail',[round(l.length) for l in getattr(m,'geoms',[m])])
RL=[[[round(a,1),round(b,1)] for a,b in l.simplify(1).coords] for l in rail]
bb=(71.04,50.93,71.82,51.30);a=pr(bb[0],bb[1]);b=pr(bb[2],bb[3])
rng=np.random.default_rng(3);V=box(-2600,-2600,2600,3600)
pk=[G(x['geometry']) for x in pq.read_table('use.parquet').to_pylist() if x['subtype'] in('park','horticulture')]+[G(x['geometry']) for x in pq.read_table('land.parquet').to_pylist() if x['subtype'] in('forest',)]
pk=[q.buffer(0) for q in pk if q.geom_type in('Polygon','MultiPolygon') and q.intersects(V)]
ob=[Polygon(b[2]).buffer(4) for b in B if len(b[2])>2 and max(abs(b[2][0][0]),abs(b[2][0][1]))<4200]+[Polygon(w[0]).buffer(4) for w in WAT]+[G(x['geometry']).buffer(3) for x in R if x['subtype']=='road' and G(x['geometry']).intersects(V)]
TT=shapely.STRtree(ob);tr=[]
for q in pk:
    q=q.intersection(V);n=min(5200,int(q.area/190));x0,y0,x1,y1=q.bounds;k=int(n*(x1-x0)*(y1-y0)/max(q.area,1));P=shapely.points(rng.uniform(x0,x1,k),rng.uniform(y0,y1,k));P=P[shapely.contains(q,P)]
    hit=set(TT.query(P,predicate='intersects')[0]);tr+=[[round(p.x,1),round(p.y,1),round(rng.uniform(5,11),1)] for i,p in enumerate(P) if i not in hit]
LMK=dict(khan=pr(71.40384,51.13250),bait=pr(71.43045,51.12829),alem=pr(71.41620,51.08924),adp=pr(71.4282,51.1224),garden=pr(71.4165,51.1062))
FW=[[[round(a,1),round(b,1)] for a,b in l.simplify(.7).coords] for x in R if x['subtype']=='road' and x['class'] in('footway','path','pedestrian','cycleway','service','living_street') for l in [G(x['geometry'])] if l.distance(Point(0,0))<2300]
GR=[ring(q.exterior,1) for p in pk for q in getattr(p,'geoms',[p]) if q.geom_type=='Polygon' and q.area>1500]
print(len(FW),'paths',len(GR),'parks')
json.dump(dict(foot=FW,green=GR,b=B,w=WAT,r=RD,rail=RL,routes=out,sat=[float(a[0]),float(a[1]),float(b[0]),float(b[1])],trees=tr,lm={k:[float(u) for u in v] for k,v in LMK.items()}),open('city.json','w'),separators=(',',':'))
import os;print(os.path.getsize('city.json')//1e6,'MB',{k:len(v) for k,v in RD.items()},len(WAT),len(RL),len(tr))
