"""ESA WorldCover 2021 (AWS open data) -> build/veg.npz: share of fields/towns and of built-up land, 0.0033 degrees, 24-36E 21-33N."""
import rasterio,numpy as np,os
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
K=900;V=np.zeros((4*K,4*K),np.uint8);U=np.zeros_like(V)
def f(t):
    i,j=t;la=30-3*j;lo=24+3*i;u=f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N{la:02d}E{lo:03d}_Map.tif'
    try:
        with rasterio.open(u) as s:a=s.read(1,out_shape=(K*2,K*2))
    except rasterio.errors.RasterioIOError:return t,'no tile'
    m=lambda q:(q.reshape(K,2,K,2).mean((1,3))*255).astype(np.uint8);V[j*K:j*K+K,i*K:i*K+K]=m(np.isin(a,(10,20,30,40,50,90)));U[j*K:j*K+K,i*K:i*K+K]=m(a==50);return t,'ok'
if __name__=='__main__':
    with ThreadPoolExecutor(8) as e:
        for r in e.map(f,[(i,j) for i in range(4) for j in range(4)]):print(*r,end=' ')
    np.savez_compressed(os.environ['BUILD']+'/veg.npz',veg=V,built=U);print((V>80).mean(),(U>80).mean())
