"""Natural Earth + GeoNames -> build/vec.json"""
import json,os,subprocess,math
from shapely.geometry import shape,box,LineString
from shapely import make_valid,segmentize
D=os.environ['DATA'];B=os.environ['BUILD']
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
def rings(g,tol,mina=.02,seg=.8):
    g=segmentize(g.simplify(tol),seg);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
V={}
V['sea']=[r for f in L('ne_10m_lakes_historic') if f['properties'].get('name')=='Aral Sea' for r in rings(shape(f['geometry']),.01,.02,.2)]
V['wv']=[r for f in L('ne_10m_admin_1_states_provinces') if f['properties'].get('name')=='West Virginia' for r in rings(shape(f['geometry']),.01,.1,.2)]
V['uz']=[r for f in L('ne_10m_admin_0_countries_ukr') if f['properties']['ADMIN']=='Uzbekistan' for r in rings(make_valid(shape(f['geometry'])),.02,.5,.5)]
R=L('ne_10m_rivers_lake_centerlines')
def river(names,p,end=None):
    g=[l for f in R if f['geometry'] and f['properties'].get('name') in names for l in (shape(f['geometry']).geoms if f['geometry']['type']=='MultiLineString' else [shape(f['geometry'])])]
    o=[p];g=[list(l.coords) for l in g]
    while g:
        d=[min((math.dist(p,l[0]),0),(math.dist(p,l[-1]),1)) for l in g];i=min(range(len(g)),key=lambda k:d[k][0])
        if d[i][0]>1:break
        l=g.pop(i);l=l[::-1] if d[i][1] else l;o+=l;p=o[-1]
    if end:o.append(end)
    return [[round(x,3),round(y,3)] for x,y in LineString(o[1:]).simplify(.01).coords]

V['borders']=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    g=shape(f['geometry'])
    if not g.intersects(box(-10,10,120,70)) or g.within(box(61.5,44.8,65.5,47)):continue # Baikonur lease
    g=segmentize(g.simplify(.03),1)
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>15000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
P=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in P if (45<c[2]<85 and 30<c[3]<56 and c[4]>15000 or c[4]>150000)]
V['amu']=river(('Amu  Darya','Panj','Pamir'),(73.7,37.46))
V['syr']=river(('Syr  Darya','Naryn'),(78,41.9))
i=next(k for k,p in enumerate(V['amu']) if p[1]>43.6 and p[0]<61);V['amu']=V['amu'][:i]+[[59.25,43.75]]
json.dump(V,open(B+'/vec.json','w'));print({k:(len(v),len(json.dumps(v))//1000) for k,v in V.items()});print(V['amu'][0],V['amu'][-1],V['syr'][0],V['syr'][-1])
