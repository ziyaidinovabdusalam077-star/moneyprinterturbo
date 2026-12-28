"""Areas, outlines and satellite scenes for the Iceland film."""
import json,os,numpy as np
REGION=(27,30,15,18)
DET=dict(ice=(8,-25.2,-13,63,66.9),thing=(11,-21.5,-20.7,64.08,64.42),laki=(10,-19.2,-17.4,63.55,64.4))
LIGHTS=(-26,-12,62,67);BORDERS=(-26,49,20,72)
RIFT=[(-24.6,63.25),(-23.4,63.62),(-22.75,63.82),(-22.4,63.88),(-21.9,63.92),(-21.35,64.02),(-21.0,64.0),(-20.2,63.98),(-19.6,63.95),(-18.9,64.05),(-18.2,64.25),(-17.6,64.55),(-17.0,64.95),(-16.7,65.35),(-16.8,65.8),(-16.9,66.2),(-17.6,66.45),(-18.6,66.8),(-18.8,67.4)]
def vectors(V,ns):
    V['polys']['ice']=ns.rings(ns.country('Iceland'),.004,.005,.2);V['lines']['rift']=RIFT;V['lines']['west']=[(-21.1,64.0),(-20.9,64.3),(-20.4,64.65),(-19.9,64.85)]
    pb=json.load(open(os.environ['DATA']+'/PB2002_boundaries.json'))['features'];k=0
    for f in pb:
        n=f['properties'].get('Name','')
        if n in('EU-NA','NA-EU','NA-AF','AF-NA','AF-SA','SA-AF','EU/NA','AF\\NA','SA/AF','AF/SA') or set(n.replace('/','-').replace('\\','-').split('-')) in({'EU','NA'},{'AF','NA'},{'AF','SA'}):V['lines'][f'mar{k}']=[[round(x,3),round(y,3)] for x,y in f['geometry']['coordinates']];k+=1
    ne={f['properties']['NAME']:0 for f in ns.features('ne_10m_glaciated_areas') if f['properties'].get('NAME')} if False else 0
def masks(ns):
    R=np.array(RIFT);lo,la=np.meshgrid(ns.lon,ns.lat);d=np.full(lo.shape,1e9,np.float32);c=np.cos(np.radians(64.8))
    for (a,b),(e,f) in zip(RIFT,RIFT[1:]):
        x,y=(lo-a)*c,la-b;u,v=(e-a)*c,f-b;t=np.clip((x*u+y*v)/(u*u+v*v),0,1);d=np.minimum(d,np.hypot(x-t*u,y-t*v)*111)
    ys=np.interp(la,R[7:,1],R[7:,0]);w=(lo<ys)&((la>63.96)|(lo<-22.9))
    w=np.where(lo<-19.6,la>np.interp(lo,R[:9,0],R[:9,1]),lo<ys).astype(np.float32);ic=ns.poly('ice')
    return ns.blur(ic*w,.6),ns.blur(ic*(1-w),.6),ic*np.exp(-(d/42)**2)
G=(63.843,-22.42)
SAT=[('gA','S2B_27VVL_20230718_0',-22.42,63.862,0,0,960,540,3600,.9,1.15),('gB','S2B_27VVL_20250918_1',-22.42,63.862,0,0,960,540,3600,.9,1.15),
('hot','S2B_27VVL_20240426_0',-22.42,63.862,0,0,960,540,9000,.8,1.2,'swir'),
('hei','S2B_27VWL_20230718_0',-20.27,63.435,0,0,800,450,3600,.9,1.15),('surt','S2B_27VWL_20230718_0',-20.605,63.303,0,0,480,270,3600,.9,1.15),
('thing','S2B_27WVM_20230718_0',-21.13,64.24,0,0,1600,900,3600,.9,1.15),('laki','S2A_27WXM_20250820_1',-18.23,64.07,0,0,2560,1440,3600,.9,1.15),
('kraf','S2A_28WDT_20250820_1',-16.77,65.71,0,0,1600,900,3800,.9,1.15),('rvk','S2B_27WVM_20230718_0',-21.9,64.135,0,0,1280,720,4200,.9,1.1),('jok','S2A_28WDS_20240714_0',-16.25,64.07,0,0,2560,1440,8000,.85,1.1)]
