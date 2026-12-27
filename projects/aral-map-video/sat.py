"""Sentinel-2 scenes (AWS open data) -> build/media: Moynaq, the salt desert, the former island, Kokaral dam, North Aral, cotton fields, Qosh Tepa canal before and after."""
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
J=[('moy','S2A_40TFP_20240907_0',59.03,43.775,0,0,1280,720,4600,.95,1.15),('salt','S2B_40TFR_20240614_0',59.30,45.16,-5200,-3000,5760,3240,6500,1.05,1.2),('isl','S2B_40TFR_20240614_0',59.30,45.16,0,0,960,540,5000,1.0,1.2),
('dam','S2A_41TLM_20240530_0',60.78,46.10,300,-200,1920,1080,4300,.9,1.15),('north','S2A_41TLM_20240530_0',60.78,46.10,1200,-4400,7680,4320,4300,.9,1.15),
('cot','S2A_41TKF_20240706_0',60.55,41.45,0,0,640,360,4200,.9,1.2),('cotedge','S2A_41TKF_20240706_0',60.55,41.45,-1100,1500,2880,1620,5400,.95,1.15),
('qoshA','S2B_42SUG_20210708_1',67.2,37.05,2400,-900,7040,3960,4700,.95,1.1),('qoshB','S2B_42SUG_20250717_0',67.2,37.05,2400,-900,7040,3960,4700,.95,1.1)]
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
