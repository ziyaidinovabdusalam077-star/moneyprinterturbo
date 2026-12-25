"""Natural Earth + GeoNames -> build/vec.json (Australia)"""
import json,os,subprocess,random,math,numpy as np
from shapely.geometry import shape,Point
from shapely.ops import unary_union,linemerge
from shapely.prepared import prep
from shapely import make_valid
D=os.environ['DATA'];B=os.environ['BUILD'];random.seed(4);np.random.seed(4)
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
low=lambda f:{k.lower():v for k,v in f['properties'].items()}
def rings(g,tol,mina=.02):
    g=g.simplify(tol);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
V={}
au=make_valid(next(shape(f['geometry']) for f in L('ne_10m_admin_0_countries_ukr') if low(f)['adm0_a3']=='AUS'))
V['au']=sorted(rings(au,.03,.12),key=len,reverse=True)
us=unary_union([make_valid(shape(f['geometry'])).buffer(.02) for f in L('ne_10m_admin_1_states_provinces') if low(f)['adm0_a3']=='USA' and low(f)['name'] not in('Alaska','Hawaii')]).buffer(-.02)
V['us']=rings(us,.1,3)
java=next(p for f in L('ne_10m_land') for p in getattr(shape(f['geometry']),'geoms',[shape(f['geometry'])]) if p.contains(Point(110,-7.3)));V['java']=rings(java,.02)
V['borders']=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    p=low(f)
    if 'nrecognized' in (p.get('fclass_ukr') or '') or 'ease' in str(p.get('featurecla')):continue
    g=shape(f['geometry'])
    if g.bounds[0]<60 or g.bounds[2]>160:continue
    g=g.simplify(.03)
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
rv={}
for fn in('ne_10m_rivers_australia','ne_10m_rivers_lake_centerlines'):
    for f in L(fn):
        n=low(f).get('name') or ''
        if f['geometry'] and n in('Strzelecki','Thomson','Paroo','Warburton','Georgina','Diamantina','Cooper','Barcoo','Murray','Warrego','Murrumbidgee','Darling','Lachlan','Eyre','Barwon','Bulloo'):
            g=shape(f['geometry'])
            if 130<g.centroid.x<152 and g.centroid.y<-18:rv.setdefault(n,[]).append(g)
V['rivers']={}
for n,g in rv.items():
    l=[q for x in g for q in getattr(x,'geoms',[x])];m=linemerge(l) if len(l)>1 else l[0]
    V['rivers'][n]=[[[round(x,3),round(y,3)] for x,y in q.simplify(.01).coords] for q in getattr(m,'geoms',[m])];print(n,[(tuple(q[0]),tuple(q[-1])) for q in V['rivers'][n]][:3])
V['eyre']=[r for f in L('ne_10m_lakes') if (low(f)['name'] or '').startswith('Lake Eyre') for r in rings(shape(f['geometry']),.005,.0)]
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>1000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
C=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5)*(1.9 if c[1]=='CN' else 1),2)] for c in C if c[4]>12000 or (c[1]=='AU' and c[4]>1500)]
CAP={'Sydney':(151.05,-33.85,5638830,.2),'Melbourne':(145.05,-37.83,5440000,.2),'Brisbane':(153.02,-27.5,2830000,.2),'Perth':(115.88,-31.97,2450000,.2),'Adelaide':(138.62,-34.92,1490000,.13)}
G=prep(au);o=[]
def scat(n,cs,sig,poly):
    w=np.array([c[4] for c in cs],float)**.92;w/=w.sum();r=[]
    while len(r)<n:
        c=cs[np.random.choice(len(cs),p=w)];x=c[2]+random.gauss(0,sig);y=c[3]+random.gauss(0,sig)
        if poly.contains(Point(x,y)):r.append([round(x,3),round(y,3)])
    return r
for k,(x,y,p,s) in CAP.items():o+=scat(round(p/5e4),[[k,'AU',x,y,1]],s,G)
rest=[c for c in C if c[1]=='AU' and all(math.hypot(c[2]-v[0],c[3]-v[1])>.6 for v in CAP.values())]
o+=scat(round((27.61e6-sum(v[2] for v in CAP.values()))/5e4),rest,.16,G);V['dau']=o
J=prep(java);cs=[c for c in C if c[1]=='ID' and J.contains(Point(c[2],c[3]))];V['djv']=scat(round(156.9e6/5e4),cs,.17,J)
random.shuffle(V['dau']);random.shuffle(V['djv'])
print(len(V['dau']),len(V['djv']),len(cs),{k:len(json.dumps(v))//1000 for k,v in V.items()});json.dump(V,open(B+'/vec.json','w'))
