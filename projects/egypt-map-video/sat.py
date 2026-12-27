"""Sentinel-2 scenes (AWS open data) -> build/media: edge of the Nile valley, Wadi al-Hitan, Qattara, Gilf Kebir, Aswan, Abu Simbel, Rosetta, and before/after pairs of the Ethiopian dam, the new capital and the desert farms."""
import rasterio,numpy as np,os
from rasterio.warp import transform
from rasterio.windows import Window
from rasterio.enums import Resampling
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
B=os.environ['BUILD']+'/media';os.makedirs(B,exist_ok=True)
def U(i,b):t,d=i.split('_')[1:3];return f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{int(t[:2])}/{t[2]}/{t[3:]}/{d[:4]}/{int(d[4:6])}/{i}_L2A/{b}.tif"
# name, scene, lon, lat, dx, dy (pixels), width, height, reflectance at white, gamma, saturation
J=[('luxor','S2B_36RVP_20240219_0',32.595,25.700,0,0,960,540,7000,.95,1.15),('edge','S2B_36RVP_20240219_0',32.572,25.700,0,0,480,270,6500,.95,1.15),
('hitan','S2A_36RTT_20240311_0',30.04,29.27,0,0,640,360,9000,1.1,1.1),('qatt','S2A_35RNP_20240304_0',27.55,30.15,0,0,2240,1260,8500,1.1,1.1),('gilf','S2A_35QLG_20240324_0',25.234,23.594,150,-60,960,540,8500,1.1,1.1),
('aswan','S2A_36QVM_20240325_0',32.877,23.97,0,0,900,506,6500,.95,1.1),('abu','S2A_36QUK_20240325_0',31.625,22.337,0,0,480,270,6500,.95,1.1),('rosetta','S2B_36RTV_20240515_0',30.38,31.45,0,0,1280,720,4500,.9,1.1),
('gerdA','S2B_36PYT_20180214_1',35.11,11.20,100,40,1600,900,4000,.9,1.05),('gerdB','S2A_36PYT_20250103_0',35.11,11.20,100,40,1600,900,4000,.9,1.05),
('capA','S2B_36RUU_20180623_1',31.76,30.01,0,-120,1280,720,8000,1.1,1.05),('capB','S2B_36RUU_20250606_1',31.76,30.01,0,-120,1280,720,8000,1.1,1.05),
('farmA','S2A_36RTU_20170308_0',30.2,30.05,0,0,2240,1260,7500,1.0,1.1),('farmB','S2C_36RTU_20250316_0',30.2,30.05,0,0,2240,1260,7500,1.0,1.1),('tawil','S2A_36QWK_20240325_0',33.75,21.90,0,0,1760,990,7500,1.05,1.05)]
def f(j):
    n,i,lo,la,dx,dy,w,h,wh,gm,sa=j
    for k in('S2A','S2B','S2C'):
        o=[]
        try:
            for b in('B04','B03','B02'):
                with rasterio.open(U(k+i[3:],b)) as s:
                    if b=='B04':
                        x,y=transform('EPSG:4326',s.crs,[lo],[la]);r,c=s.index(x[0],y[0])
                    o.append(s.read(1,window=Window(c+dx-w//2,r+dy-h//2,w,h)).astype(np.float32))
            break
        except rasterio.errors.RasterioIOError:continue
    else:return n,'failed'
    a=np.stack(o,-1)
    if a[a>0].min()>1000 or np.percentile(a,1)>1000 and wh<5000:a=a-1000
    a=np.clip(a/wh,0,None);a=a*1.25/(1+.25*a*1.25+0*a);l=a.mean(-1,keepdims=True);a=np.clip(l+(a-l)*sa,0,1)**gm
    im=Image.fromarray((a*255).astype(np.uint8)).resize((2240,1260),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,60,2));im.save(f'{B}/sat_{n}.jpg',quality=92);return n,[int(np.percentile(q,50)) for q in o]
if __name__=='__main__':
    with ThreadPoolExecutor(8) as e:
        for r in e.map(f,J):print(*r)
