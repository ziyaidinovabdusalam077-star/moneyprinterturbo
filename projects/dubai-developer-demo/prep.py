import pyarrow.parquet as pq,shapely,json,math,networkx as nx,numpy as np,collections
from shapely.geometry import Point,box,Polygon
from shapely.ops import substring,transform
S=(55.2699,25.1856);C=math.cos(math.radians(S[1]));RR=6378137
def pr(x,y):return (np.radians(np.asarray(x)-S[0])*RR*C,(np.arcsinh(np.tan(np.radians(y)))-math.asinh(math.tan(math.radians(S[1]))))*RR*C)
G=lambda b:transform(lambda x,y,z=None:pr(x,y),shapely.force_2d(shapely.from_wkb(b)))
R=[x for x in pq.read_table('road.parquet').to_pylist()]
SP=dict(motorway=100,trunk=80,primary=70,secondary=60,tertiary=45,unclassified=35,residential=30,living_street=20,service=15,unknown=20)
g=nx.DiGraph();seg={};roads=collections.defaultdict(list);rail=[]
for x in R:
    if x['subtype']=='rail' and x['class'] in('subway',):rail.append(G(x['geometry']));continue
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
s,ds=near(55.2689,25.1862);print('start off',ds)
for f in pq.read_table('land.parquet').to_pylist():
    if f['class']=='beach' and f['names']:
        c=shapely.from_wkb(f['geometry']).centroid
        if 55.18<c.x<55.29:print('beach',f['names']['primary'],round(c.x,4),round(c.y,4))
DE=dict(mall=(55.2785,25.1960),difc=(55.2812,25.2125),beach=(55.2492,25.2155),dxb=(55.3600,25.2452),metro=(55.2606,25.1908))
out={}
for k,p in DE.items():
    e,de=near(*p);P=nx.shortest_path(g,s,e,weight='t');pts=[];d=t=0;names=[]
    for a,b in zip(P,P[1:]):
        q=g[a][b];l=substring(seg[q['s'][0]],q['s'][1],q['s'][2],normalized=True);c=list(l.coords);c=c[::-1] if q['r'] else c;pts+=c if not pts else c[1:];d+=q['d'];t+=q['t']
        if q['n'] and (not names or names[-1]!=q['n']):names.append(q['n'])
    out[k]=dict(km=round(d/1000,2),min=round(t/60,1),pts=[[round(a,1),round(b,1)] for a,b in shapely.LineString(pts).simplify(1).coords],to=[float(v) for v in pr(*p)]);print(k,'snap',round(de),out[k]['km'],'km',out[k]['min'],'min',names)
# geometry
def ring(r,t=.6):return [[round(a,1),round(b,1)] for a,b in list(r.simplify(t).coords)[:-1]]
parts=collections.defaultdict(list)
for x in pq.read_table('part.parquet').to_pylist():parts[x['building_id']].append(x)
B=[];site=Polygon([(-1,-1)]*3)
for x in pq.read_table('bld.parquet').to_pylist():
    p=parts.get(x['id']);f=lambda y,d:y['height'] or (y['num_floors']*3.6 if y['num_floors'] else d)
    a=G(x['geometry']);A=a.area;H=f(x,None) or (7 if A<700 else 11 if A<4000 else 18)
    if a.distance(Point(0,0))<60:0 and print('near site',x['names'],round(a.area),H);
    for y in ([(G(q['geometry']),f(q,H),q['min_height'] or 0) for q in p] if p else [(a,H,0)]):
        for q in getattr(y[0],'geoms',[y[0]]):
            if q.geom_type=='Polygon' and q.area>12:B.append([round(y[1],1),round(y[2],1),ring(q.exterior,.4 if y[1]>60 else 1)])
bk=[p for k,v in parts.items() for p in v if (p['height'] or 0)>600];print('burj parts',len(bk),max(p['height'] or 0 for p in bk) if bk else None,len(B),'solids')
near_=box(-9000,-9000,30000,30000)
WAT=[]
for x in pq.read_table('water.parquet').to_pylist():
    if x['subtype'] in('human_made','stream','ocean') :
        if x['class']!='reflecting_pool':continue
    a=G(x['geometry'])
    for q in getattr(a,'geoms',[a]):
        if q.geom_type=='Polygon' and q.area>3000:WAT.append([ring(q.exterior,1.5)]+[ring(r,1.5) for r in q.interiors if r.length>60])
RD={k:[[[round(a,1),round(b,1)] for a,b in l.simplify(2 if k in('residential','unclassified','living_street') else 1).coords] for l in v if (l.distance(Point(0,0))<(6000 if k in('residential','unclassified','living_street') else 26000))] for k,v in roads.items()}
RL=[[[round(a,1),round(b,1)] for a,b in l.simplify(1).coords] for l in rail]
bb=(54.90,24.93,55.52,25.38);a=pr(bb[0],bb[1]);b=pr(bb[2],bb[3])
tr=[[round(p.x),round(p.y)] for x in pq.read_table('land.parquet',columns=['subtype','geometry']).to_pylist() if x['subtype']=='tree' for p in [G(x['geometry'])] if p.geom_type=='Point' and p.distance(Point(0,0))<3500]
json.dump(dict(b=B,w=WAT,r=RD,rail=RL,routes=out,sat=[float(a[0]),float(a[1]),float(b[0]),float(b[1])],trees=tr,burj=[float(v) for v in pr(55.27415,25.19720)],metro=[float(v) for v in pr(55.2604,25.1911)]),open('city.json','w'),separators=(',',':'))
import os;print(os.path.getsize('city.json')//1e6,'MB',{k:len(v) for k,v in RD.items()},len(WAT),len(RL),len(tr))
