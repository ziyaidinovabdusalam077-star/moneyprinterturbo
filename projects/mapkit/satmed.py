"""satmed.py name lon lat w h white gamma sat year,year [n]: cloud-free Sentinel-2 composite (median of clear pixels) -> build/media/sat_<name>.jpg"""
import sys,os,re,urllib.request,json,numpy as np,rasterio,mgrs
from concurrent.futures import ThreadPoolExecutor as P
from rasterio.warp import transform
from rasterio.windows import Window
from scipy.ndimage import binary_dilation
from PIL import Image,ImageFilter
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
n,lo,la,w,h,wh,gm,sa,Y=sys.argv[1:10];lo,la,wh,gm,sa=map(float,(lo,la,wh,gm,sa));w,h=int(w),int(h);N=int(sys.argv[10]) if len(sys.argv)>10 else 14
t=mgrs.MGRS().toMGRS(la,lo,MGRSPrecision=0);z,ba,sq=int(t[:-3]),t[-3],t[-2:];R='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
def ls(p):
    x=urllib.request.urlopen(f'{R}?list-type=2&delimiter=/&prefix={p}',timeout=30).read().decode();return re.findall(r'<Prefix>([^<]+/S2[^<]+)</Prefix>',x)
def cc(p):
    try:i=p.rstrip('/').split('/')[-1];return json.load(urllib.request.urlopen(f'{R}{p}{i}.json',timeout=30))['properties']['eo:cloud_cover'],p+'@'+i
    except Exception:return 999,p
def rd(a):
    p,i=a.split('@')
    try:
        def b(k):
            with rasterio.open(f'/vsicurl/{R}{p}{k}.tif') as s:
                q=round(s.res[0]/10);x,y=transform('EPSG:4326',s.crs,[lo],[la]);r,c=s.index(x[0],y[0]);d=s.read(1,window=Window(c-w//2//q,r-h//2//q,w//q,h//q),boundless=True,fill_value=0)
                return np.asarray(Image.fromarray(d).resize((w,h),Image.NEAREST)) if q>1 else d
        sc=b('SCL');bad=binary_dilation(np.isin(sc,(0,1,3,8,9,10)),iterations=9)
        if bad.mean()>.8:return None
        o=np.stack([b(k) for k in('B04','B03','B02')],-1).astype(np.float32);g=o[~bad]
        if np.percentile(g[:,2],1)>1000:o-=1000
        o[bad]=np.nan;return o
    except Exception as e:return None
with P(12) as e:
    S=sorted(x for l in e.map(ls,[f'sentinel-s2-l2a-cogs/{z}/{ba}/{sq}/{y}/{m}/' for y in Y.split(',') for m in range(1,13)]) for x in e.map(cc,l));S=[x for x in S if x[0]>.05][:N]
    A=[x for x in e.map(rd,[s[1] for s in S]) if x is not None]
print(n,len(A),'scenes',S[0],S[-1][0]);a=np.nanmedian(np.stack(A),0);print('holes',np.isnan(a).mean());a=np.nan_to_num(a,nan=np.nanmedian(a))
a=np.clip(a/wh,0,None);a=a*1.25/(1+.3125*a);l=a.mean(-1,keepdims=True);a=np.clip(l+(a-l)*sa,0,1)**gm
Image.fromarray((a*255).astype(np.uint8)).resize((2240,1260),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,60,2)).save(f"{os.environ['BUILD']}/media/sat_{n}.jpg",quality=92)
