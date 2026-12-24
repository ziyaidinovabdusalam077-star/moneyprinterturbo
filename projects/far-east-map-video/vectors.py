"""Natural Earth + GeoNames -> build/vec.json"""
import json,os,subprocess,random,math,numpy as np
from shapely.geometry import shape,Point,mapping,box
from shapely.ops import unary_union,linemerge
from shapely import affinity,make_valid
D=os.environ['DATA'];B=os.environ['BUILD'];random.seed(4);np.random.seed(4)
L=lambda f:json.load(open(f'{D}/{f}.geojson'))['features']
R={'Sakha':(1094065,995686),"Primor":(2256072,1845165),'Khabarovsk':(1610421,1292944),'Amur':(1050188,766912),'Maga':(391687,136085),'Sakhalin':(710242,466609),'Kamchatka':(471932,291705),'Chukchi':(163934,47490),'Yevrey':(214085,150453),'Buryat':(1038252,978588),'Chita':(1375340,1004125)}
def key(n):
    if n=='Sakhalin':return n
    if n.startswith('Maga'):return 'Maga'
    return next((k for k in R if n.startswith(k)),None)
def fix(g):# unwrap dateline
    return unary_union([affinity.translate(p,360) if p.centroid.x<0 else p for p in getattr(make_valid(g),'geoms',[make_valid(g)]) if p.geom_type in('Polygon','MultiPolygon')])
def rings(g,tol,mina=.02):
    g=g.simplify(tol);o=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>mina:
            o.append([[round(x,3),round(y,3)] for x,y in p.exterior.coords])
    return o
reg={};cn={};cnall={}
for f in L('ne_10m_admin_1_states_provinces'):
    p=f['properties'];n=p['name'] or ''
    if p['adm0_a3']=='RUS' and key(n):
        k=key(n);assert k not in reg or k,n;g=fix(shape(f['geometry']));reg[k]=g if k not in reg else reg[k].union(g)
    if p['adm0_a3']=='CHN' and n in('Heilongjiang','Jilin','Liaoning'):cn[n]=make_valid(shape(f['geometry']))
print(list(reg),list(cn))
V={}
fe=unary_union([g.buffer(.03) for g in reg.values()]).buffer(-.03);V['fe']=rings(fe,.04,.1);V['reg']={k:rings(g,.05,.08) for k,g in reg.items()}
ne=unary_union([g.buffer(.02) for g in cn.values()]).buffer(-.02);V['cn']=rings(ne,.03,.2)
V['pop']=R
V['regc']={k:[max(getattr(g,'geoms',[g]),key=lambda q:q.area).representative_point().x,max(getattr(g,'geoms',[g]),key=lambda q:q.area).representative_point().y] for k,g in reg.items()}
b=[]
for f in L('ne_10m_admin_0_boundary_lines_land'):
    p={k.lower():v for k,v in f['properties'].items()};c=p.get('fclass_ukr') or p.get('featurecla') or ''
    if 'nrecognized' in c or 'ease' in c+str(p.get('featurecla')):continue
    g=shape(f['geometry'])
    if g.bounds[2]<-30:continue
    g=g.simplify(.03)
    for l in getattr(g,'geoms',[g]):b.append([[round(x,2),round(y,2)] for x,y in l.coords])
V['borders']=b
rv={}
for f in L('ne_10m_rivers_lake_centerlines'):
    p={k.lower():v for k,v in f['properties'].items()};n=p.get('name_en') or p.get('name') or ''
    if n in('Amur','Lena','Ussuri','Aldan','Kolyma','Songhua','Argun','Shilka','Amur River','Lena River','Ussuri River') or n.startswith(('Amur','Lena','Ussuri','Heilong')):
        rv.setdefault(n,[]).append(shape(f['geometry']))
V['rivers']={}
for n,g in rv.items():
    l=[]
    for q in g:l+=list(getattr(q,'geoms',[q]))
    m=linemerge(l) if len(l)>1 else l[0];V['rivers'][n]=[[[round(x,3),round(y,3)] for x,y in q.simplify(.01).coords] for q in getattr(m,'geoms',[m])]
    print(n,len(V['rivers'][n]),m.bounds)
for f in L('ne_10m_admin_0_countries_ukr'):
    p=f['properties']
    if (p.get('ADM0_A3') or p.get('adm0_a3'))=='IND':V['india']=rings(max(shape(f['geometry']).geoms,key=lambda q:q.area),.08)
js="const c=require(process.argv[1]);console.log(JSON.stringify(c.filter(x=>x.population>3000).map(x=>[x.name,x.country,+x.loc.coordinates[0].toFixed(3),+x.loc.coordinates[1].toFixed(3),x.population])))"
C=json.loads(subprocess.run(['node','-e',js,D+'/atc-run'],capture_output=True,text=True,check=True).stdout);print(len(C))
V['lights']=[[c[2],c[3],round(math.sqrt(c[4]/1e5)*(1.9 if c[1]=='CN' else 1),2)] for c in C if c[4]>12000]
def scatter(poly,tot,cs,rural,sig):
    n=round(tot/20000);o=[];w=np.array([c[4] for c in cs],float);w=w**.92;w/=w.sum()
    while len(o)<n:
        c=cs[np.random.choice(len(cs),p=w)];s=(sig*2.6 if random.random()<rural else sig)*(1+math.log10(max(c[4],1e4)/1e4)*.35)
        x=c[2]+random.gauss(0,s)/math.cos(math.radians(c[3]));y=c[3]+random.gauss(0,s)
        if poly.contains(Point(x,y)):o.append([round(x,3),round(y,3)])
    return o
V['dfe']=[];
from shapely.prepared import prep
for k,g in reg.items():
    G=prep(g);cs=[[c[0],c[1],c[2]+(360 if c[2]<0 else 0),c[3],c[4]] for c in C if c[1]=='RU' and G.contains(Point(c[2]+(360 if c[2]<0 else 0),c[3]))]
    V['dfe']+=scatter(G,R[k][1]*7860278/7975762,cs,.25,.16)
V['dcn']=[]
for k,t in(('Heilongjiang',30.29e6),('Jilin',23.17e6),('Liaoning',41.55e6)):
    G=prep(cn[k]);cs=[c for c in C if c[1]=='CN' and G.contains(Point(c[2],c[3]))];print(k,len(cs));V['dcn']+=scatter(G,t,cs,.6,.2)
random.shuffle(V['dfe']);random.shuffle(V['dcn']);print(len(V['dfe']),len(V['dcn']),{k:len(json.dumps(v))//1000 for k,v in V.items()})
json.dump(V,open(B+'/vec.json','w'))
