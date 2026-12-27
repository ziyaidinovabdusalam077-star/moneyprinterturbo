"""Areas, outlines and satellite scenes for the Indonesia film."""
import json,os,numpy as np
REGION=(47,58,29,35)
DET=dict(java=(8,104.4,115.6,-9.6,-4.6),jkt=(11,106.4,107.25,-6.6,-5.7),ikn=(10,116.1,117.4,-1.8,-.2),krak=(11,105.1,105.9,-6.5,-5.7))
LIGHTS=(94,142,-12,8);BORDERS=(90,155,-20,25)
# active volcanoes of Java and its neighbours (Smithsonian GVP), lon lat
VOLC=[(105.423,-6.102),(106.042,-6.27),(106.65,-6.75),(106.73,-6.72),(106.98,-6.78),(107.6,-6.77),(107.4,-7.16),(107.65,-7.32),(107.73,-7.32),(107.84,-7.14),(108.058,-7.25),(108.4,-6.892),(109.208,-7.242),(109.92,-7.2),(109.992,-7.3),(110.07,-7.384),(110.442,-7.54),(110.43,-7.45),(110.33,-7.18),(111.192,-7.625),(111.758,-7.808),(112.308,-7.93),(112.575,-7.725),(112.92,-8.108),(112.95,-7.942),(113.342,-7.979),(113.57,-7.97),(113.8,-8.125),(114.042,-8.058),(114.242,-8.058),(114.37,-7.85),(110.88,-6.62),
(115.375,-8.242),(115.508,-8.343),(116.47,-8.42),(118.0,-8.25),(119.07,-8.2),(121.7,-8.77),(104.5,-5.35),(105.63,-5.78),(104.27,-5.12),(103.13,-4.02),(102.62,-3.52),(101.264,-1.697),(100.473,-.381),(99.98,.3),(98.83,2.58),(98.508,3.17)]
def vectors(V,ns):
    V['polys']['java']=[r for r in ns.rings(ns.country('Indonesia'),.02,.02,.2) if 105<np.mean([p[0] for p in r])<115 and -9<np.mean([p[1] for p in r])<-6 and len(r)>60][:1]
    V['polys']['idn']=ns.rings(ns.country('Indonesia'),.05,.05,.3)
    V['polys']['kal']=[r for r in V['polys']['idn'] if 108<np.mean([p[0] for p in r])<119 and -4<np.mean([p[1] for p in r])<4 and len(r)>120][:1]
    eng=[]
    for f in ns.features('ne_10m_admin_1_states_provinces'):
        if f['properties'].get('geonunit')=='England':eng.append(f['geometry'])
    from shapely.geometry import shape,mapping
    from shapely.ops import unary_union
    u=unary_union([shape(g).buffer(.004) for g in eng]).simplify(.02);gs=list(u.geoms) if u.geom_type!='Polygon' else [u];b=max(gs,key=lambda q:q.area)
    V['polys']['eng']=[[[round(x,3),round(y,3)] for x,y in b.exterior.coords]]
    V['pts']['volc']=VOLC
    V['lines']['wall']=[(106.02,-5.93),(106.4,-6.0),(106.75,-6.05),(107.0,-5.88),(107.5,-6.14),(108.1,-6.2),(108.5,-6.55),(108.75,-6.75),(109.3,-6.82),(110.0,-6.85),(110.42,-6.9)]
def masks(ns):
    return ns.blur(ns.poly('java'),.6),ns.blur(ns.poly('idn')*(1-ns.poly('java')),.6),ns.blur(ns.poly('kal'),.6)
SAT=[('jak','S2A_48MXU_20260619_0',106.80,-6.125,0,0,1600,900,3400,.85,1.15),('jakall','S2B_48MXU_20250826_0',106.75,-6.16,0,0,3200,1800,3400,.85,1.15),('krak','S2B_48MWU_20250826_0',105.42,-6.10,0,0,1280,720,3000,.85,1.2),
('bromo','S2B_49MGM_20240812_0',112.95,-7.94,0,0,1600,900,3400,.85,1.2),('merapi','S2A_49MDM_20240721_0',110.44,-7.54,0,0,2560,1440,3200,.85,1.2),
('forest','S2A_50NLG_20240219_0',115.8,1.0,0,0,1600,900,3000,.85,1.2),('palm','S2B_49MFT_20220528_0',112.3,-2.3,0,0,1600,900,3000,.85,1.2)]
# composites: name lon lat w h white gamma sat years scenes
MED=[('iknA',116.70,-.965,1280,720,2600,.85,1.2,'2019,2020,2021',18),('iknB',116.70,-.965,1280,720,2600,.85,1.2,'2026',18)]
