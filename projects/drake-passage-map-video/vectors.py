"""Natural Earth + GeoNames -> build/vec.json (Drake Passage)"""
import json,os,subprocess,math
from shapely.geometry import shape,box
from shapely.ops import unary_union
from shapely import make_valid
D=os.environ['DATA'];B=os.environ['BUILD']
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
low=lambda f:{k.lower():v for k,v in f['properties'].items()}
def rings(g,tol,mina=.02):
    g=g.simplify(tol);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
V={};land=[make_valid(shape(f['geometry'])) for f in L('ne_10m_land')];sh=[make_valid(shape(f['geometry'])) for f in L('ne_10m_antarctic_ice_shelves_polys')]
clip=lambda g,b:unary_union([x.intersection(b) for x in g if x.intersects(b)])
V['sa']=rings(clip(land,box(-82,-56.6,-34,-12)),.04,.03)
V['ant']=rings(clip(land+sh,box(-180,-89.9,180,-60)),.05,.05)
V['liv']=rings(clip(land,box(-61.3,-62.9,-59.7,-62.4)),.002,.0005)
V['borders']=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    p=low(f)
    if 'nrecognized' in (p.get('fclass_ukr') or '') or 'ease' in str(p.get('featurecla')):continue
    g=shape(f['geometry']).simplify(.02)
    if g.centroid.y>-8 or g.centroid.x>-30:continue
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>1000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
C=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in C if c[3]<5 and (c[4]>12000 or (c[3]<-40 and c[4]>1500))]
V['profile']=json.load(open(B+'/profile.json'))
print({k:(len(v),len(json.dumps(v))//1000) for k,v in V.items()});json.dump(V,open(B+'/vec.json','w'))
