"""satmap.py name lon0 lon1 lat0 lat1 height_px white gamma sat scene[,scene2...]: Sentinel-2 scene(s) (median of several) warped to Web Mercator
-> build/d_<name>.png/.json, usable as a detail map (add the name to DET in conf.py) so that the camera can fly down to the real ground."""
import sys,os,json,math,numpy as np,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_bounds
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageFilter
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
n=sys.argv[1];a,b,c,d,h,wh,gm,sa=map(float,sys.argv[2:10]);S=sys.argv[10].split(',');h=int(h);R=6378137
X=lambda v:math.radians(v)*R;Y=lambda v:math.asinh(math.tan(math.radians(v)))*R
w=round(h*(X(b)-X(a))/(Y(d)-Y(c)));T=from_bounds(X(a),Y(c),X(b),Y(d),w,h)
def rd(q):
    i,k=q;t,dt=i.split('_')[1:3];o=np.zeros((h,w),np.float32)
    with rasterio.open(f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{int(t[:2])}/{t[2]}/{t[3:]}/{dt[:4]}/{int(dt[4:6])}/{i}_L2A/{k}.tif") as s:
        reproject(rasterio.band(s,1),o,dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.cubic)
    return o
with ThreadPoolExecutor(9) as e:B=list(e.map(rd,[(i,k) for i in S for k in('B04','B03','B02')]))
A=[]
for j in range(len(S)):
    q=np.stack(B[3*j:3*j+3],-1);g=q[q[...,2]>0]
    if np.percentile(g[:,2],1)>1000:q=q-1000
    q[q[...,2]<=0]=np.nan if len(S)>1 else 0;A.append(q)
q=np.nan_to_num(np.nanmedian(np.stack(A),0)) if len(A)>1 else A[0]
q=np.clip(q/wh,0,None);q=q*1.25/(1+.3125*q);l=q.mean(-1,keepdims=True);q=np.clip(l+(q-l)*sa,0,1)**gm
os.makedirs(os.environ['BUILD'],exist_ok=True);Image.fromarray((q*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(2,60,2)).save(f"{os.environ['BUILD']}/d_{n}.png")
m=lambda v:(1-math.asinh(math.tan(math.radians(v)))/math.pi)/2
json.dump([(a+180)/360,(b+180)/360,m(d),m(c)],open(f"{os.environ['BUILD']}/d_{n}.json",'w'));print(n,w,h)
