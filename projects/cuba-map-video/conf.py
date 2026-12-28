"""Areas, outlines and satellite scenes for the Cuba film."""
import numpy as np
REGION=(12,22,25,33)
DET=dict(cub=(8,-86.5,-73,18.6,27.6),hav=(10,-83.6,-80.0,21.6,25.3))
LIGHTS=(-120,-60,-6,33);BORDERS=(-170,-30,180,75)
# shipping lines, simplified
SOV=[(37.8,44.6),(34,43.3),(30.5,42.0),(29.1,41.2),(28.2,40.75),(26.6,40.35),(25.8,39.8),(25.2,38.2),(23.3,36.1),(19,35.6),(14,36.3),(11.2,37.4),(5,37.6),(-2,36.4),(-5.6,35.95),(-9.5,36),(-25,34.5),(-45,30.5),(-62,27.6),(-74,26),(-79,25.4),(-79.9,24.2),(-81.4,23.5),(-82.36,23.17)]
FAKE=[(37.8,44.6),(34,43.3),(30.5,42.0),(29.1,41.2),(28.2,40.75),(26.6,40.35),(25.8,39.8),(25.2,38.2),(23.3,36.1),(19,35.6),(14,36.3),(11.2,37.4),(5,37.6),(-2,36.4),(-5.6,35.95),(-9.5,36.2),(-10.5,40),(-10.2,44),(-7,48.5),(-12,55),(-6,60.5),(3,65),(14,70),(26,72.3),(45,71),(58,71.5),(70,74.5),(95,77),(105,78.2),(130,75),(160,71.5),(172,70),(176,67.5),(177.5,64.7)]
VENZ=[(-68,11.9),(-69.2,13),(-72.6,16),(-75.1,18.2),(-74.1,20.0),(-75,21.4),(-78,22.9),(-80.5,23.6),(-82.36,23.17)]
MEXO=[(-94.4,18.3),(-92,20.5),(-88,22.6),(-85,23.2),(-82.36,23.17)]
MAINE=[(-81.8,24.4),(-82.1,23.8),(-82.36,23.17)]
RAFT=[(-82.3,23.17),(-82.0,23.6),(-81.6,24.1),(-81.1,24.5),(-80.7,24.9)]
RAFT2=[(-81.2,23.2),(-81.0,23.8),(-80.6,24.5),(-80.3,25.1)]
RAFT3=[(-82.9,23.05),(-82.8,23.6),(-82.4,24.1),(-81.9,24.5)]
BRIG=[(-83.4,14.0),(-83.2,16.5),(-83.0,19.0),(-82.0,21.0),(-81.3,21.9),(-81.17,22.07)]
B26=[(-83.4,14.0),(-83.0,18),(-82.5,23.0)]
def circle(lo,la,km,n=120):
    a=np.radians(np.linspace(0,360,n));d=km/6371;p=np.radians(la);y=np.arcsin(np.sin(p)*np.cos(d)+np.cos(p)*np.sin(d)*np.cos(a));x=np.radians(lo)+np.arctan2(np.sin(a)*np.sin(d)*np.cos(p),np.cos(d)-np.sin(p)*np.sin(y));return [(round(float(u),3),round(float(v),3)) for u,v in zip(np.degrees(x),np.degrees(y))]
def vectors(V,ns):
    from shapely.ops import unary_union
    from shapely import make_valid
    big=lambda g,t=.04,m=.3:ns.rings(g,t,m,.5)
    V['polys']['cub']=big(ns.country('Cuba'),.006,.004)
    for k,n in dict(ven='Venezuela',mex='Mexico',tur='Turkey',nic='Nicaragua').items():V['polys'][k]=big(ns.country(n),.03,.05)
    us=ns.country('United States of America');V['polys']['usa']=big(us.intersection(ns.box(-126,24,-66,49.5)));V['polys']['flo']=big(ns.state('Florida','United States of America'),.015,.01)
    V['polys']['rus']=big(ns.country('Russia'),.15,3)
    V['polys']['sun']=big(unary_union([make_valid(ns.country(n)).buffer(.02) for n in('Russia','Ukraine','Belarus','Moldova','Estonia','Latvia','Lithuania','Georgia','Armenia','Azerbaijan','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan')]),.15,3)
    V['lines'].update(sov=SOV,fake=FAKE,venz=VENZ,mexo=MEXO,maine=MAINE,raft=RAFT,raft2=RAFT2,raft3=RAFT3,brig=BRIG,b26=B26,r1=circle(-81.6,22.75,2000),r2=circle(-81.6,22.75,4000),quar=circle(-75.6,21.0,930))
    # lights of Cuba, brightest first
    c=sorted([q for q in ns.cities if q[1]=='CU'],key=lambda q:-q[4]);V['pts']['cuba']=[[q[2],q[3],round((q[4]/1e5)**.5,2)] for q in c]
def masks(ns):
    z=np.zeros(ns.land.shape,np.float32);return z,z,z
MED=[('hav',-82.335,23.133,1280,720,2500,.85,1.25,'2023,2024,2025',12),('hvw',-82.33,23.09,3200,1800,2600,.85,1.25,'2023,2024,2025',12),('gtm',-75.15,19.95,2400,1350,2600,.85,1.25,'2023,2024,2025',12)]
