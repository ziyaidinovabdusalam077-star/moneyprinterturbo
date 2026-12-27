"""Natural Earth + GeoNames -> build/vec.json"""
import json,os,subprocess,math
from shapely.geometry import shape,box
from shapely.ops import unary_union
from shapely import make_valid,segmentize
D=os.environ['DATA'];B=os.environ['BUILD']
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
def rings(g,tol,mina=.02,seg=.8):
    g=segmentize(g.simplify(tol),seg);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
V={};C=L('ne_10m_admin_0_countries_ukr');N=lambda *n:unary_union([make_valid(shape(f['geometry'])) for f in C if f['properties']['ADMIN'] in n])
V['gl']=rings(N('Greenland'),.03,.12);V['de']=rings(N('Germany'),.03,.1);V['tx']=[]
V['africa']=rings(unary_union([make_valid(shape(f['geometry'])).buffer(.02) for f in C if f['properties']['CONTINENT']=='Africa']),.12,1)
for f in L('ne_10m_admin_1_states_provinces'):
    if f['properties'].get('name')=='Texas':V['tx']=rings(shape(f['geometry']),.03,.1)
V['borders']=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    g=shape(f['geometry'])
    if not g.intersects(box(-175,5,60,85)):continue
    g=segmentize(g.simplify(.03),1)
    for l in getattr(g,'geoms',[g]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>200).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
P=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
V['towns']=[[c[0],c[2],c[3],c[4]] for c in P if c[1]=='GL']
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in P if c[1]!='GL' and c[4]>(15000 if c[3]>47 and -130<c[2]<30 else 60000)]
json.dump(V,open(B+'/vec.json','w'));print({k:(len(v),len(json.dumps(v))//1000) for k,v in V.items()});print(V['towns'])
