"""Sentinel-2 scenes (AWS open data) -> build/media: Port Nelson bridge, Diavik in summer and winter, Churchill, Grise Fiord, Winnipeg in winter."""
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
J=[('nelson','S2A_15VWD_20240908_0',-92.60,57.03,4,-138,224,126,1500,.95,.62),('nelsonw','S2A_15VWD_20240908_0',-92.60,57.03,60,-60,1280,720,1500,.95,.62),
('diavik','S2B_12WWS_20240809_0',-110.27,64.497,0,60,1120,630,2600,.75,1.0),('diavikw','S2B_12WWS_20210325_0',-110.27,64.497,0,60,1120,630,14500,1.25,1.3),
('churchill','S2A_15VVF_20220811_0',-94.17,58.76,40,-60,1120,630,2200,.8,1.05),('grise','S2B_17XME_20230731_0',-82.9,76.417,0,-60,640,360,3600,.85,1.05),('grisew','S2B_17XME_20230731_0',-82.9,76.417,0,40,1120,630,3600,.85,1.05),
('winnipegw','S2B_14UPA_20200106_1',-97.14,49.89,0,-60,1120,630,7200,.95,1.3)]
def f(j):
    n,i,lo,la,dx,dy,w,h,wh,gm,sa=j
    for k in('S2A','S2B'):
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
