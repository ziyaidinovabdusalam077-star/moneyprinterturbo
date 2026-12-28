"""Sentinel-2 true colour (AWS open data, tile 47QMU): basemap around Mae Sot plus dated crops of two compounds."""
import rasterio,numpy as np,os,json,math
from rasterio.warp import reproject,Resampling,transform
from rasterio.windows import Window
from rasterio.transform import from_bounds
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
B=os.environ['BUILD'];os.makedirs(B+'/media',exist_ok=True)
U=lambda d:f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{d[4:6]}/{d[6]}/{d[7:9]}/{d[10:14]}/{int(d[14:16])}/{d}_L2A/TCI.tif"
def grade(a,g=1.0):
    a=a.astype(np.float32)/255;l=a.mean(-1,keepdims=True);a=l+(a-l)*.82;a=np.clip(a*1.15*g,0,1)**.9;return (np.clip(a*np.array([.97,1.0,1.02]),0,1)*255).astype(np.uint8)
def base(src='S2A_47QMU_20250118_0',lo0=98.33,lo1=98.80,la0=16.50,la1=16.98,name='sat'):
    R=6378137;mx=lambda l:math.radians(l)*R;my=lambda l:math.asinh(math.tan(math.radians(l)))*R
    W=4096;H=round(W*(my(la1)-my(la0))/(mx(lo1)-mx(lo0)));o=np.zeros((3,H,W),np.uint8)
    with rasterio.open(U(src)) as s:
        x,y=transform('EPSG:4326',s.crs,[lo0,lo1,lo0,lo1],[la0,la0,la1,la1]);r0,c0=s.index(min(x),max(y));r1,c1=s.index(max(x),min(y));w=Window(c0,r0,c1-c0,r1-r0)
        reproject(s.read(window=w),o,src_transform=s.window_transform(w),src_crs=s.crs,dst_transform=from_bounds(mx(lo0),my(la0),mx(lo1),my(la1),W,H),dst_crs='EPSG:3857',resampling=Resampling.cubic)
    Image.fromarray(grade(np.moveaxis(o,0,2),.95)).save(B+f'/{name}.jpg',quality=93)
    n=2*math.pi*R;json.dump([.5+mx(lo0)/n,.5+mx(lo1)/n,.5-my(la1)/n,.5-my(la0)/n],open(B+f'/{name}.json','w'))
def crop(a):
    n,lo,la,w,h,d=a
    with rasterio.open(U(d)) as s:
        x,y=transform('EPSG:4326',s.crs,[lo],[la]);r,c=s.index(x[0],y[0]);A=np.moveaxis(s.read(window=Window(c-w//2,r-h//2,w,h)),0,2).astype(np.float32)
    if '2021' in d:  # haze: stretch
        p=np.percentile(A,1,(0,1));q=np.percentile(A,99,(0,1));A=np.clip((A-p*.85)/(q-p*.85),0,1)*200
    A/=255;A=A*1.32/(1+.5*A)*255  # soft shoulder keeps roof detail
    im=Image.fromarray(grade(A,.93)).resize((2240,1260),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,90,2));im.save(f'{B}/media/{n}_{d[10:14]}{"b" if d[14:16]=="12" else ""}.jpg',quality=92)
J=[('kk',98.5520,16.6265,448,252,d) for d in('S2A_47QMU_20190209_0','S2A_47QMU_20210228_1','S2B_47QMU_20230114_0','S2A_47QMU_20250118_0','S2C_47QMU_20261209_0')]+[('sk',98.5246,16.8208,640,360,d) for d in('S2A_47QMU_20190209_0','S2B_47QMU_20230114_0','S2A_47QMU_20250118_0')]
with ThreadPoolExecutor(6) as e:b=e.submit(base);b2=e.submit(base,'S2B_48PWT_20240229_0',105.0,105.42,10.78,11.20,'satb');list(e.map(crop,J));b.result();b2.result()
