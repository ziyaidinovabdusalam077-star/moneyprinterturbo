"""shapes.py <data dir> : country shapes for the film -> assets/shapes.json (lon/lat rings; 1878 borders are simplified: Bolivia had the coast down to 24 S, Peru down to the Loa)"""
import json,sys,os
from shapely.geometry import shape,box
from shapely.ops import unary_union as U
from shapely import make_valid
D=sys.argv[1];A=[f for f in json.load(open(D+'/ne_10m_admin_1_states_provinces.geojson'))['features'] if f['properties']['admin'] in('Chile','Bolivia','Peru')]
g=lambda f:make_valid(shape(f['geometry']));B=box(-82.5,-56.5,-57,0.5)
cl=[(f['properties']['name'],g(f)) for f in A if f['properties']['admin']=='Chile'];print([n for n,_ in cl])
ar=U([q for n,q in cl if 'Arica' in n]);ta=U([q for n,q in cl if n.startswith('Tarapac')]);an=U([q for n,q in cl if n.startswith('Antof')]);assert not ar.is_empty and not ta.is_empty
CL=U([q for _,q in cl]).intersection(B);N=box(-80,-24,-60,-10);co=an.intersection(N).buffer(.01)
bo=U([g(f) for f in A if f['properties']['admin']=='Bolivia']);pe=U([g(f) for f in A if f['properties']['admin']=='Peru']);tp=U([ar,ta]).buffer(.01)
old=CL.difference(U([co,tp]))
def out(q,tol,mina=.004):
    q=q.simplify(tol);r=[]
    for p in getattr(q,'geoms',[q]):
        if p.geom_type=='Polygon' and p.area>mina:r.append([[round(x,3),round(y,3)] for x,y in p.exterior.coords])
    return r
R=dict(chile=out(CL,.02),old=out(old,.02),coast=out(co,.01),tara=out(tp,.01),bolivia=out(bo,.02),peru=out(pe,.02))
json.dump(R,open(os.path.dirname(os.path.abspath(__file__))+'/assets/shapes.json','w'),separators=(',',':'));print({k:(len(v),sum(map(len,v))) for k,v in R.items()})
