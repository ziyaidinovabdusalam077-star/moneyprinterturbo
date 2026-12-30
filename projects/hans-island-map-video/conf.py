"""Areas and outlines for the Hans Island film."""
import json,os
REGION=(8,36,0,22)
# nares: relief; isl and rock: the real ground (Sentinel-2, 8 July 2020), made by satmap.py
DET=dict(nares=(8,-80,-50,78,83.2),isl=(0,-67.2,-65.7,80.74,80.91),rock=(0,-66.62,-66.30,80.808,80.845))
NEST=True
SCENE='S2B_19XEK_20200708_7'
SATMAP=dict(isl=(2200,8200,.8,1.2),rock=(1640,7000,.82,1.25))
LIGHTS=(-140,20,50,84);BORDERS=(-142,30,45,84)
# treaty of 1973: the line stops at point 122 and starts again at point 123
P122=(-66.4833,80.82);P123=(-66.4383,80.83)
# land border of 2022 (T1-T3 in the treaty)
T3=[(-66.45067,80.82144),(-66.46453,80.82586),(-66.45667,80.83183)]
def vectors(V,ns):
    big=lambda n,t,a:ns.rings(ns.country(n),t,a,1)
    V['polys']['can']=[r for r in big('Canada',.05,.15) if max(p[1] for p in r)>50]
    V['polys']['grl']=big('Greenland',.04,.1);V['polys']['dnk']=big('Denmark',.02,.01)
    best=None
    for f in json.load(open(os.environ['DATA']+'/ne_10m_admin_0_boundary_lines_maritime_indicator.geojson'))['features']:
        g=ns.shape(f['geometry']);b=g.bounds
        if -76<b[0]<-73 and 77<b[1]<78 and b[3]>82:best=list(max(getattr(g,'geoms',[g]),key=lambda l:l.length).coords)
    best.sort(key=lambda p:p[1]);s=[p for p in best if p[1]<80.80];n=[p for p in best if p[1]>80.85]
    # Baffin Bay and Davis Strait: approximate middle line, for the animation only
    so=[(-57.5,61.5),(-58.3,64),(-58.2,66.2),(-58.8,68),(-60.8,69.8),(-64.5,72),(-68,73.8),(-72.6,75.4),(-74.3,76.6)]
    V['lines']['south']=[[round(x,3),round(y,3)] for x,y in so+s+[P122]];V['lines']['north']=[[round(x,3),round(y,3)] for x,y in [P123]+n]
    V['lines']['land']=[list(p) for p in T3]
def masks(ns):
    return ns.blur(ns.poly('can'),.6),ns.blur(ns.poly('grl'),.6),ns.blur(ns.poly('dnk'),.6)
SEA_GAP=True # the depth tiles are empty on the Canadian side of Nares Strait
