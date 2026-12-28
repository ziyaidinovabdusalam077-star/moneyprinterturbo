"""Natural Earth + GeoNames -> build/vec.json (mainland Southeast Asia)"""
import json,os,subprocess,math
from shapely.geometry import shape,box
from shapely.ops import unary_union
from shapely import make_valid
D=os.environ['DATA'];B=os.environ['BUILD']
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
low=lambda f:{k.lower():v for k,v in f['properties'].items()}
def rings(g,tol,mina=.02):
    g=g.simplify(tol);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
V={};C0={f['properties']['ADMIN']:make_valid(shape(f['geometry'])) for f in L('ne_10m_admin_0_countries_ukr')}
for k,n in(('th','Thailand'),('mm','Myanmar'),('kh','Cambodia')):V[k]=rings(C0[n],.012,.01)
V['rivers']=[]
for f in L('ne_10m_rivers_lake_centerlines'):
    p=low(f);g=shape(f['geometry']) if f['geometry'] else None
    if g is None or not g.intersects(box(92,8,110,26)):continue
    g=g.intersection(box(92,8,110,28)).simplify(.008)
    for l in getattr(g,'geoms',[g]):
        if l.geom_type=='LineString':V['rivers'].append([[round(x,3),round(y,3)] for x,y in l.coords])
V['borders']=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    p=low(f)
    if 'nrecognized' in (p.get('fclass_ukr') or '') or 'ease' in str(p.get('featurecla')):continue
    g=shape(f['geometry']).simplify(.01)
    if not g.intersects(box(60,-12,145,56)):continue
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>1000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
C=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in C if c[4]>(9000 if 90<c[2]<118 and -2<c[3]<30 else 60000)]
print({k:(len(v),len(json.dumps(v))//1000) for k,v in V.items()});json.dump(V,open(B+'/vec.json','w'))
