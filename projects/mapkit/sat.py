"""Sentinel-2 scenes (AWS open data) -> build/media/sat_<name>.jpg. Scene list SAT in $PROJ/conf.py:
(name, scene id, lon, lat, dx, dy (pixels of 10 m), width, height, reflectance at white, gamma, saturation[, 'swir'])"""
import rasterio,numpy as np,os,sys
from rasterio.warp import transform
from rasterio.windows import Window
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
sys.path.insert(0,os.environ['PROJ']);import conf
B=os.environ['BUILD']+'/media';os.makedirs(B,exist_ok=True)
def U(i,b):t,d=i.split('_')[1:3];return f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{int(t[:2])}/{t[2]}/{t[3:]}/{d[:4]}/{int(d[4:6])}/{i}_L2A/{b}.tif"
def f(j):
    n,i,lo,la,dx,dy,w,h,wh,gm,sa=j[:11];sw=len(j)>11 and j[11]=='swir'
    if os.path.exists(f'{B}/sat_{n}.jpg') and n not in sys.argv[1:]:return n,'kept'
    for k in('S2A','S2B','S2C'):
        o=[]
        try:
            for b in(('B12','B11','B04') if sw else('B04','B03','B02')):
                with rasterio.open(U(k+i[3:],b)) as s:
                    q=round(s.res[0]/10);x,y=transform('EPSG:4326',s.crs,[lo],[la]);r,c=s.index(x[0],y[0])
                    a=s.read(1,window=Window(c+(dx-w//2)//q,r+(dy-h//2)//q,w//q,h//q),boundless=True,fill_value=0).astype(np.float32);o.append(np.asarray(Image.fromarray(a).resize((w,h),Image.BICUBIC)) if q>1 else a)
            break
        except rasterio.errors.RasterioIOError:continue
    else:return n,'failed'
    a=np.stack(o,-1)
    if not sw and np.percentile(a,2)>1000:a=a-1000
    a=np.clip(a/wh,0,None);a=a*1.25/(1+.3125*a);l=a.mean(-1,keepdims=True);a=np.clip(l+(a-l)*sa,0,1)**gm
    Image.fromarray((a*255).astype(np.uint8)).resize((2240,1260),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,60,2)).save(f'{B}/sat_{n}.jpg',quality=92);return n,[int(np.percentile(q,50)) for q in o]
if __name__=='__main__':
    with ThreadPoolExecutor(8) as e:
        for r in e.map(f,conf.SAT):print(*r)
