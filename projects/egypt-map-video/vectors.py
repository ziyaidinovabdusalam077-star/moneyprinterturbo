"""Natural Earth + GeoNames + WorldCover -> build/vec.json"""
import json,os,subprocess,math,numpy as np
from shapely.geometry import shape,box,Polygon,LineString
from shapely.ops import unary_union,linemerge
from shapely import make_valid,segmentize
D=os.environ['DATA'];B=os.environ['BUILD']
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
def rings(g,tol,mina=.02,seg=.8):
    g=segmentize(g.simplify(tol),seg);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
V={};C=L('ne_10m_admin_0_countries_ukr');N=lambda *n:unary_union([make_valid(shape(f['geometry'])) for f in C if f['properties']['ADMIN'] in n])
eg=N('Egypt');V['eg']=rings(eg,.02,.12,.5);V['fr']=rings(N('France').intersection(box(-6,42.2,8.3,52)),.03,1);V['de']=rings(N('Germany'),.03,.3)
V['nj']=[r for f in L('ne_10m_admin_1_states_provinces') if f['properties'].get('name')=='New Jersey' for r in rings(shape(f['geometry']),.01,.1,.2)]
V['taw']=rings(N('Bir Tawil'),.005,.01,.1)
# Halaib triangle: 22nd parallel, the coast, and the 1902 line (simplified)
V['hal']=rings(Polygon([(34.09,22),(34.15,22.2),(34.7,22.3),(35.05,22.72),(35.2,22.8),(35.45,22.96),(35.62,23.14),(37.5,23.14),(37.5,22)]).intersection(eg),.005,.05,.1)
V['nas']=[r for f in L('ne_10m_lakes') if f['geometry'] and shape(f['geometry']).intersects(box(31.5,22.3,33,24)) for r in rings(shape(f['geometry']),.004,.05,.1)]
R=L('ne_10m_rivers_lake_centerlines')
def river(names,rev):
    g=[l for f in R if f['geometry'] and f['properties'].get('name') in names for l in (shape(f['geometry']).geoms if f['geometry']['type']=='MultiLineString' else [shape(f['geometry'])])]
    # greedy chain from the first point given
    p=rev;o=[p];g=[list(l.coords) for l in g]
    while g:
        d=[min((math.dist(p,l[0]),0),(math.dist(p,l[-1]),1)) for l in g];i=min(range(len(g)),key=lambda k:d[k][0])
        if d[i][0]>1.2:break
        l=g.pop(i);l=l[::-1] if d[i][1] else l;o+=l;p=o[-1]
    return [[round(x,3),round(y,3)] for x,y in LineString(o[1:]).simplify(.01).coords]
V['white']=river(('El Bahr el Abyad','Bahr el Jebel','Albert Nile','Victoria Nile'),(32.49,15.6))[::-1]
V['blue']=river(('Abay','El Bahr el Azraq'),(37.3,12))
V['nile']=river(('Nile',),(32.5,15.6))
V['ros']=river(('Rosetta Branch',),(31.1,30.1));V['dam']=river(('Damietta Branch',),(31.1,30.1))
V['borders']=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    g=shape(f['geometry'])
    if not g.intersects(box(-25,-15,75,60)):continue
    g=segmentize(g.simplify(.03),1)
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>15000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
P=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in P if c[1]!='EG' and (-25<c[2]<75 and -20<c[3]<60 and c[4]>40000 or c[4]>150000)]
# Egypt at night: built-up land seen by satellite, thinned to a 0.04 degree grid
U=np.load(B+'/veg.npz')['built'].astype(float)/255;k=12;n=U.shape[0]//k;U=U.reshape(n,k,n,k).mean((1,3));r=np.random.default_rng(4);V['glow']=[]
from shapely.prepared import prep
E=prep(eg.buffer(.05))
from shapely.geometry import Point
for j,i in zip(*np.where(U>.012)):
    x=24+(i+r.random())*12/n;y=33-(j+r.random())*12/n
    if E.contains(Point(x,y)):V['glow'].append([round(x,3),round(y,3),round(float(U[j,i])**.6*2.6,2)])
json.dump(V,open(B+'/vec.json','w'));print({k:(len(v),len(json.dumps(v))//1000) for k,v in V.items()})
for k in('white','blue','nile','ros','dam'):print(k,V[k][0],V[k][-1])
