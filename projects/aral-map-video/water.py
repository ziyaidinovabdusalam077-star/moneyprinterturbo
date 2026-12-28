"""JRC Global Surface Water 1984-2021 (public bucket) -> build/gsw.npz: how often each place was under water, and water in 2021."""
import rasterio,numpy as np,os
from rasterio.windows import from_bounds,Window
from concurrent.futures import ThreadPoolExecutor
# 57.5-62.5E, 43-47.5N at 0.0025 deg
def f(a):
    k,t,x0,x1=a
    with rasterio.open(f'/vsicurl/https://storage.googleapis.com/global-surface-water/downloads2021/{k}/{k}_{t}_50Nv1_4_2021.tif') as s:
        w=from_bounds(x0,43,x1,47.5,s.transform);return k,t,s.read(1,window=w,out_shape=(1800,int((x1-x0)*400)))
J=[(k,t,a,b) for k in('occurrence','seasonality') for t,a,b in(('50E',57.5,60),('60E',60,62.5))]
with ThreadPoolExecutor(4) as e:R={(k,t):v for k,t,v in e.map(f,J)}
o={k:np.hstack([R[k,'50E'],R[k,'60E']]) for k in('occurrence','seasonality')}
np.savez_compressed(os.environ['BUILD']+'/gsw.npz',**o)
