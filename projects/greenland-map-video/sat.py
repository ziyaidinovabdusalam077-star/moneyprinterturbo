"""Sentinel-2 scenes (AWS open data) -> build/media: Dickson Fjord before and after the 2023 landslide, Hvalsey, Brattahlid, Nuuk, Ilulissat Icefjord, Pituffik."""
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
J=[('before','S2B_26XNF_20230914_0',-26.95,72.81,160,-10,640,360,9500,.85,1.0),('after','S2A_26XNF_20230922_0',-26.95,72.81,160,-10,640,360,9500,.85,1.0),
('fjord','S2A_26XNF_20230922_0',-26.95,72.81,650,-420,1600,900,9500,.85,1.0),
('hvalsey','S2B_23VMH_20230811_0',-45.782,60.827,0,0,800,450,2600,.8,1.05),('brat','S2B_23VMH_20230811_0',-45.515,61.152,40,0,1120,630,2600,.8,1.0),
('nuuk','S2B_22WDS_20230806_0',-51.72,64.18,40,20,800,450,2600,.8,1.0),('ilu','S2B_22WDB_20240803_0',-51.0,69.18,-60,100,1760,990,9000,.8,1.0),
('pit','S2A_19XEE_20200723_2',-68.68,76.535,130,20,800,450,3600,.85,1.0)]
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
