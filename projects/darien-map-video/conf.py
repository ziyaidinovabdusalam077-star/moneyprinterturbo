"""Areas, outlines and satellite scenes for the Darien film."""
import numpy as np
REGION=(12,22,25,33)
DET=dict(gap=(10,-79.4,-75.9,6.6,9.9),ist=(8,-84,-73.5,4,11.6))
LIGHTS=(-120,-60,-6,33);BORDERS=(-170,-30,-57,72)
# the Pan-American Highway, simplified: Prudhoe Bay to Yaviza, Turbo to Ushuaia
NORTH=[(-148.5,70.2),(-149.6,68.5),(-150.2,67.2),(-148.9,65.9),(-147.7,64.8),(-145.7,64.0),(-142.9,63.3),(-141.0,62.6),(-138.5,61.0),(-135.1,60.7),(-131.0,60.1),(-128.7,60.0),(-125.8,59.4),(-122.7,58.8),(-120.8,56.2),(-120.2,55.8),(-118.8,55.2),(-113.5,53.5),(-114.07,51.05),(-112.8,49.7),(-111.3,47.5),(-108.5,45.8),(-107,44.8),(-104.8,41.1),(-105,39.7),(-104.8,38.8),(-104.6,37.2),(-105,35.7),(-103.0,34.0),(-100.4,31.5),(-98.5,29.42),(-99.5,27.5),(-100.3,25.67),(-99.14,23.74),(-99.2,21.5),(-98.75,20.1),(-99.13,19.43),(-98.2,19.05),(-96.72,17.06),(-95.2,16.4),(-93.1,16.75),(-92.1,15.0),(-90.5,14.63),(-89.2,13.7),(-87.7,13.4),(-87.2,13.3),(-86.25,12.13),(-85.6,11.2),(-85.4,10.6),(-84.08,9.93),(-83.7,9.37),(-83.0,8.6),(-82.43,8.43),(-81.0,8.1),(-80.35,8.5),(-79.52,8.99),(-79.1,9.17),(-78.5,8.95),(-78.0,8.52),(-77.69,8.16)]
SOUTH=[(-76.73,8.09),(-76.63,7.88),(-76.3,7.2),(-75.57,6.25),(-75.6,5.07),(-76.0,4.0),(-76.52,3.44),(-76.6,2.44),(-77.28,1.21),(-78.47,-0.2),(-78.65,-1.7),(-79.0,-2.9),(-79.9,-3.5),(-80.6,-5.2),(-79.84,-6.77),(-79.03,-8.11),(-77.6,-10.8),(-77.03,-12.05),(-75.7,-14.07),(-73.0,-16.4),(-71.5,-16.9),(-70.25,-18.0),(-70.3,-18.5),(-69.7,-20.3),(-69.9,-22.2),(-70.35,-23.7),(-70.33,-27.37),(-71.3,-29.9),(-70.8,-32.8),(-70.65,-33.45),(-70.0,-32.85),(-68.83,-32.9),(-66.3,-33.7),(-61.5,-34.3),(-58.5,-34.7),(-59.5,-36.8),(-62.2,-38.7),(-65.0,-40.8),(-65.3,-43.3),(-67.5,-45.9),(-68.0,-49.0),(-69.2,-51.6),(-68.9,-52.6),(-67.7,-53.8),(-68.3,-54.8)]
# the line once planned for the missing road: Yaviza, Palo de Letras, Los Katios, the swamp, Guapa
GAP=[(-77.69,8.16),(-77.6,8.02),(-77.5,7.9),(-77.38,7.77),(-77.35,7.68),(-77.2,7.68),(-77.08,7.72),(-76.95,7.66),(-76.8,7.62),(-76.65,7.65),(-76.6,7.8)]
# nuclear canal, "Route 17": Sasardi Point to San Miguel Bay (approximate)
CANAL=[(-77.78,8.99),(-77.83,8.9),(-77.93,8.78),(-78.02,8.62),(-78.08,8.45),(-78.15,8.3),(-78.35,8.22)]
SHIP=[(-3.1,56.0),(-1.6,57.4),(-2.5,59.2),(-8,58),(-14,48),(-17,34),(-28,24),(-46,18.5),(-60,18.8),(-65,18.0),(-72,13.5),(-77.0,9.6),(-77.62,8.87)]
HORN=[(-9,50),(-17,33),(-25,8),(-33,-10),(-45,-32),(-60,-50),(-66.5,-56.8),(-78,-52),(-84,-30),(-87,-10),(-84,2),(-80.5,6.5)]
CUT=[(-9,50),(-25,38),(-50,24),(-70,15),(-77.6,9.4)]
FERRY=[(-79.9,9.36),(-79.6,10.2),(-77.8,10.9),(-76.2,10.7),(-75.55,10.4)]
PCANAL=[(-79.92,9.38),(-79.92,9.27),(-79.85,9.18),(-79.68,9.12),(-79.6,9.02),(-79.53,8.9)]
CROSS=[(-79.1,9.17),(-78.5,8.95),(-78.0,8.52),(-77.69,8.16),(-77.5,7.9),(-77.35,7.68),(-77.08,7.72),(-76.95,7.4),(-76.9,6.8),(-76.85,6.2),(-76.66,5.69)]
def vectors(V,ns):
    from shapely.ops import unary_union
    from shapely import make_valid
    big=lambda g,t=.04,m=.3:ns.rings(g,t,m,.5)
    for k,n in dict(pan='Panama',cri='Costa Rica',nic='Nicaragua',hnd='Honduras',gtm='Guatemala',mex='Mexico',col='Colombia',slv='El Salvador',blz='Belize').items():V['polys'][k]=big(ns.country(n),.015,.03)
    us=ns.country('United States of America').intersection(ns.box(-126,24,-66,49.5));V['polys']['usa']=big(us);V['polys']['tex']=big(ns.state('Texas'))
    V['polys']['flo']=big(ns.state('Florida'))
    sam=unary_union([make_valid(ns.country(n)) for n in('Colombia','Venezuela','Ecuador','Peru','Brazil','Bolivia','Paraguay','Uruguay','Argentina','Chile','Guyana','Suriname')]+[ns.box(-55,2,-51.6,5.9).intersection(make_valid(ns.country('France')))])
    V['polys']['sam']=[r for r in big(sam,.1,3)]
    V['polys']['gbr']=big(ns.country('United Kingdom'),.02,.05)
    sc=[ns.shape(f['geometry']) for f in ns.features('ne_10m_admin_1_states_provinces') if f['properties'].get('geonunit')=='Scotland'];V['polys']['sco']=big(unary_union([make_valid(g) for g in sc]),.02,.05)
    V['lines'].update(north=NORTH,south=SOUTH,gap=GAP,canal=CANAL,ship=SHIP,horn=HORN,cut=CUT,ferry=FERRY,pcanal=PCANAL,cross=CROSS,atrato=[p for p in ns.river(('Atrato',),(-76.37,5.79))])
def masks(ns):
    la=np.broadcast_to(ns.lat[:,None],ns.land.shape);lo=np.broadcast_to(ns.lon[None,:],ns.land.shape);s=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
    p=np.array(GAP);d=np.full(ns.land.shape,9.,np.float32)
    for i in range(len(p)-1):
        for f in np.linspace(0,1,6):q=p[i]*(1-f)+p[i+1]*f;d=np.minimum(d,np.hypot(lo-q[0],la-q[1]))
    gap=(1-s(d,.28,.5))*ns.land
    sw=np.exp(-(((lo+76.95)/.27)**2+((la-7.75)/.42)**2))*ns.land  # Atrato swamp
    for_=np.clip((1-s(lo,-77.2,-77.0))*s(lo,-78.9,-78.5)*(1-s(la,9.2,9.5))*s(la,6.8,7.1),0,1)*ns.land
    return ns.blur(gap,1),ns.blur(np.clip(sw*1.6,0,1),1),ns.blur(for_,1.5)
MED=[('yav',-77.672,8.158,960,540,3000,.85,1.25,'2023,2024,2025',12),('atr',-76.93,7.95,3200,1800,3200,.85,1.25,'2023,2024,2025',12),('cal',-77.66,8.86,1280,720,3000,.85,1.2,'2023,2024,2025',12)]
