"""Natural Earth + GeoNames -> build/vec.json; ice sheet thickness texture -> build/ice.png (schematic)"""
import json,os,subprocess,math,numpy as np
from shapely.geometry import shape,box,Point,Polygon,LineString
from shapely.ops import unary_union
from shapely import make_valid,transform,segmentize
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,gaussian_filter
from shapes import SHIELD,LOW,ICE
D=os.environ['DATA'];B=os.environ['BUILD']
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
low=lambda f:{k.lower():v for k,v in f['properties'].items()}
def rings(g,tol,mina=.02):
    g=segmentize(g.simplify(tol),.8);return [[[round(x,3),round(y,3)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>mina]
p0,l0=math.radians(58),math.radians(-95);R=6371
def laea(c):
    x,y=np.radians(c[:,0]),np.radians(c[:,1]);k=np.sqrt(2/(1+math.sin(p0)*np.sin(y)+math.cos(p0)*np.cos(y)*np.cos(x-l0)))*R
    return np.c_[k*np.cos(y)*np.sin(x-l0),k*(math.cos(p0)*np.sin(y)-math.sin(p0)*np.cos(y)*np.cos(x-l0))]
def inv(c):
    x,y=c[:,0],c[:,1];r=np.hypot(x,y)+1e-9;q=2*np.arcsin(r/2/R)
    return np.degrees(np.c_[l0+np.arctan2(x*np.sin(q),r*math.cos(p0)*np.cos(q)-y*math.sin(p0)*np.sin(q)),np.arcsin(np.cos(q)*math.sin(p0)+y*np.sin(q)*math.cos(p0)/r)])
V={};C0={f['properties']['ADMIN']:make_valid(shape(f['geometry'])) for f in L('ne_10m_admin_0_countries_ukr') if f['properties']['ADMIN']=='Canada'}
ca=C0['Canada'];V['ca']=rings(ca,.03,.15)
V['borders']=[];bl=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    p=low(f);s={p.get('adm0_left'),p.get('adm0_right')};g=shape(f['geometry'])
    if s=={'Canada','United States of America'} and g.bounds[0]>-130 and g.bounds[1]<52:bl.append(g)
    if 'nrecognized' in (p.get('fclass_ukr') or '') or 'ease' in str(p.get('featurecla')) or not g.intersects(box(-175,5,40,75)):continue
    for l in getattr(segmentize(g.simplify(.02),1),'geoms',[segmentize(g.simplify(.02),1)]):V['borders'].append([[round(x,2),round(y,2)] for x,y in l.coords])
ub=unary_union([transform(segmentize(b,.3),laea) for b in bl]);cap=transform(segmentize(ca,.3),laea);band=make_valid(cap).intersection(ub.buffer(100))
V['line']=[[[round(x,3),round(y,3)] for x,y in l.coords] for b in bl for l in getattr(segmentize(b.simplify(.02),.8),'geoms',[segmentize(b.simplify(.02),.8)])]
V['band']=rings(transform(band,inv),.02,.01);print('100 km band: %.3f of Canada'%(band.area/cap.area))
sh=unary_union([Polygon(q).buffer(0) for q in SHIELD]).difference(Polygon(LOW));V['shield']=rings(sh.intersection(ca),.04,.4);V['ice']=[ICE]
V['states']={};E=[]
for f in L('ne_10m_admin_1_states_provinces'):
    p=low(f);n=p.get('name')
    if p.get('admin')=='United States of America' and n in('Iowa','Minnesota'):V['states'][n]=rings(shape(f['geometry']),.02)
    if p.get('geonunit')=='England':E.append(make_valid(shape(f['geometry'])))
V['england']=rings(unary_union(E).buffer(.01).buffer(-.01),.02,.05);print('england parts',len(E),len(V['england']))
V['rail']=[]
for f in L('ne_10m_railroads'):
    g=f['geometry']
    for c in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
        if tuple(np.round(c[-1],2)) in((-94.27,56.47),) or tuple(np.round(c[0],2))==(-94.14,58.76) or tuple(np.round(c[0],2))==(-101.14,53.91):V['rail'].append([[round(x,3),round(y,3)] for x,y in LineString(c).simplify(.005).coords]);print('rail',c[0],c[-1])
V['rivers']=[]
for f in L('ne_10m_rivers_lake_centerlines'):
    if not f['geometry']:continue
    g=shape(f['geometry']);n=low(f).get('name') or ''
    if n in('Nelson','Churchill') and g.intersects(box(-101,53,-91,60)):
        for l in getattr(g,'geoms',[g]):V['rivers'].append([[round(x,3),round(y,3)] for x,y in l.simplify(.01).coords])
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>400).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
C=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout)
P=[c for c in C if c[1]=='CA'];pt=laea(np.array([c[2:4] for c in P],float));d=[ub.distance(Point(*q)) for q in pt]
tot=sum(c[4] for c in P);print('places',len(P),'share of listed people within 100 km %.2f'%(sum(c[4] for c,k in zip(P,d) if k<=100)/tot))
V['towns']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2),int(k<=100)] for c,k in zip(P,d)]
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5),2)] for c in C if c[1]!='CA' and c[4]>(15000 if -130<c[2]<-60 and c[3]>28 else 60000)]
V['nun']=[[c[0],c[2],c[3]] for c in P if c[3]>60 and c[2]>-141]
json.dump(V,open(B+'/vec.json','w'));print({k:(len(v),len(json.dumps(v))//1000) for k,v in V.items()});print([n[0] for n in V['nun']])
W,H=18*64,24*64;m=Image.new('L',(W,H));xy=lambda lo,la:((lo+180)/360*64*64-6*64,(1-math.asinh(math.tan(math.radians(min(la,84.9))))/math.pi)/2*64*64-64)
ImageDraw.Draw(m).polygon([xy(*q) for q in ICE],fill=255);a=np.pad(np.asarray(m)>0,40);t=distance_transform_edt(a)[40:-40,40:-40]
t=np.sqrt(np.clip(gaussian_filter(t,14)/t.max(),0,1))*np.clip(t/3,0,1);Image.fromarray((gaussian_filter(t,1.5)*255).astype(np.uint8)).save(B+'/ice.png')
