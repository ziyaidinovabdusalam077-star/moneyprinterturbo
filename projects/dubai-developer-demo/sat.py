import os,re,json,urllib.request,numpy as np,rasterio
from concurrent.futures import ThreadPoolExecutor as P
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_bounds
from PIL import Image
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
R='https://sentinel-cogs.s3.us-west-2.amazonaws.com/';ls=lambda p:re.findall(r'<Prefix>([^<]+/S2[^<]+)</Prefix>',urllib.request.urlopen(f'{R}?list-type=2&delimiter=/&prefix={p}').read().decode())
def cc(p):
    i=p.rstrip('/').split('/')[-1]
    try:d=json.load(urllib.request.urlopen(f'{R}{p}{i}.json',timeout=30))['properties'];return d['eo:cloud_cover'],d.get('sentinel:data_coverage',d.get('s2:nodata_pixel_percentage')),p,i
    except Exception as e:return 999,0,p,i
with P(16) as e:
    A=[x for l in e.map(ls,[f'sentinel-s2-l2a-cogs/40/R/{s}/2026/{m}/' for s in('CN','CP') for m in range(1,13)]) for x in l];C=list(e.map(cc,A))
D={}
for c,n,p,i in C:D.setdefault(i.split('_')[2],{}).setdefault(i.split('_')[1],(c,n,p,i))
ok=[(sum(v[0] for v in d.values()),k,d) for k,d in D.items() if len(d)==2];ok.sort(key=lambda x:x[0]);print([(round(a,2),k,[v[1] for v in d.values()]) for a,k,d in ok[:8]])
bb=(54.90,24.93,55.52,25.38)

W,H=6200,4990
m=lambda lo,la:rasterio.warp.transform('EPSG:4326','EPSG:3857',[lo],[la])
import rasterio.warp
from rasterio.enums import Resampling
(x0,),(y0,)=m(bb[0],bb[1]);(x1,),(y1,)=m(bb[2],bb[3]);H=round(W*(y1-y0)/(x1-x0));T=from_bounds(x0,y0,x1,y1,W,H)
def rd(a):
    (c,n,p,i),b=a
    with rasterio.open(f'/vsicurl/{R}{p}{b}.tif') as s,WarpedVRT(s,crs='EPSG:3857',transform=T,width=W,height=H,resampling=Resampling.bilinear,src_nodata=0,nodata=0) as v:return v.read(1).astype(np.float32)
days=['20260621','20260517','20261009'];J=[(D[d][s],b) for d in days for s in('40RCN','40RCP') for b in('B04','B03','B02')]
with P(9) as e:O=list(e.map(rd,J))
S=[]
for k in range(3):
    a=np.stack([np.where(O[k*6+i]>0,O[k*6+i],O[k*6+3+i]) for i in range(3)],-1);a[(a<=0).any(-1)]=np.nan
    lo=np.nanpercentile(a[...,2],1);print(days[k],lo);S.append(a-1000 if lo>1000 else a)
a=np.nan_to_num(np.nanmedian(np.stack(S),0));a=np.clip(a/4300,0,None);a=a*1.25/(1+.3125*a);l=a.mean(-1,keepdims=True);a=np.clip(l+(a-l)*1.15,0,1)**.9
im=Image.fromarray((a*255).astype(np.uint8));im.save('sat.jpg',quality=93);im.resize((1240,H//5)).save('sat_s.jpg');print(im.size,bb)
