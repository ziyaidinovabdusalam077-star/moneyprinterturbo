"""Map areas for the hero test clip (Chile)."""
from shapely.ops import linemerge
from shapely.geometry import shape
REGION=(18,21,34,45)
DET=dict(all=(7,-78,-60,-56.4,-17))
LIGHTS=(-80,-60,-57,-15);BORDERS=(-85,-50,-57,-8)
def vectors(V,ns):
    V['polys']['chl']=[r for r in ns.rings(ns.country('Chile'),.01,.02,.15) if r[0][0]>-78]
    P=[]
    for f in ns.features('ne_10m_admin_0_boundary_lines_land'):
        p={k.upper():v for k,v in f['properties'].items()}
        if {p.get('ADM0_LEFT'),p.get('ADM0_RIGHT')}=={'Chile','Argentina'}:g=shape(f['geometry']);P+=getattr(g,'geoms',[g])
    m=linemerge(P);m=sorted(getattr(m,'geoms',[m]),key=lambda l:-l.length);print('border parts',[(round(l.length,1),l.bounds) for l in m])
    ns_=lambda l:(lambda c:c if c[0][1]>c[-1][1] else c[::-1])(list(l.simplify(.02).coords))
    r=lambda c:[[round(x,3),round(y,3)] for x,y in c]
    V['lines']['bord']=r(ns_(m[0])+ns_(m[1])[1:])  # mainland, north to south
    V['lines']['fuego']=r(ns_(m[3]))
def masks(ns):
    c=ns.poly('chl');return ns.blur(c,.6),c*0,c*0
