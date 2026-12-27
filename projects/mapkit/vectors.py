"""Natural Earth + GeoNames + $PROJ/conf.py -> build/vec.json"""
import json,os,sys,subprocess,math,types
from shapely.geometry import shape,box,LineString
from shapely import make_valid,segmentize
sys.path.insert(0,os.environ['PROJ']);import conf
D=os.environ['DATA'];B=os.environ['BUILD'];os.makedirs(B,exist_ok=True)
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
def rings(g,tol=.01,mina=.02,seg=.5):
    g=segmentize(make_valid(g).simplify(tol),seg);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for q in getattr(g,'geoms',[g]) for p in getattr(q,'geoms',[q]) if p.geom_type=='Polygon' and p.area>mina]
_c={}
def country(n):
    if 'c' not in _c:_c['c']={f['properties']['ADMIN']:shape(f['geometry']) for f in L('ne_10m_admin_0_countries_ukr')}
    return _c['c'][n]
def state(n,c=None):
    if 's' not in _c:_c['s']=[(f['properties'].get('name'),f['properties'].get('admin'),f['geometry']) for f in L('ne_10m_admin_1_states_provinces')]
    from shapely.ops import unary_union
    return unary_union([make_valid(shape(g)) for a,b,g in _c['s'] if a==n and (c is None or b==c) and g])
def river(names,p,end=None,gap=1):
    if 'r' not in _c:_c['r']=L('ne_10m_rivers_lake_centerlines')
    g=[list(l.coords) for f in _c['r'] if f['geometry'] and f['properties'].get('name') in names for l in (shape(f['geometry']).geoms if f['geometry']['type']=='MultiLineString' else [shape(f['geometry'])])];o=[p]
    while g:
        d=[min((math.dist(p,l[0]),0),(math.dist(p,l[-1]),1)) for l in g];i=min(range(len(g)),key=lambda k:d[k][0])
        if d[i][0]>gap:break
        l=g.pop(i);l=l[::-1] if d[i][1] else l;o+=l;p=o[-1]
    if end:o.append(end)
    return [[round(x,3),round(y,3)] for x,y in LineString(o[1:]).simplify(.01).coords]
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>15000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
P=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V=dict(polys={},lines={},pts={},borders=[],lights=[])
bb=conf.LIGHTS
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in P if c[4]>150000 or bb[0]<c[2]<bb[1] and bb[2]<c[3]<bb[3]]
bx=box(*conf.BORDERS)
for f in L('ne_10m_admin_0_boundary_lines_land'):
    g=shape(f['geometry'])
    if not g.intersects(bx):continue
    g=segmentize(g.simplify(.03),1)
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
conf.vectors(V,types.SimpleNamespace(rings=rings,country=country,state=state,river=river,features=L,cities=P,shape=shape,box=box,LineString=LineString))
json.dump(V,open(B+'/vec.json','w'));print({k:{a:len(b) for a,b in V[k].items()} if isinstance(V[k],dict) else len(V[k]) for k in V},len(json.dumps(V))//1000,'KB')
