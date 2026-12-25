"""Download elevation tiles into $TILES (Terrarium format, AWS Open Data)."""
import requests,os,math,time,concurrent.futures as cf
D=os.environ['TILES'];os.makedirs(D,exist_ok=True);s=requests.Session();s.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=32))
def g(t):
    z,x,y=t;p=f'{D}/{z}_{x}_{y}.png'
    if os.path.exists(p):return
    for i in range(5):
        try:
            r=s.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30)
            if r.ok:open(p,'wb').write(r.content);return
        except Exception:time.sleep(1)
    print('fail',t)
T=[(5,x,y) for x in range(32) for y in range(32)]+[(8,x,y) for x in range(192,212) for y in range(106,128)]
Y=lambda q,n:(1-math.asinh(math.tan(math.radians(q)))/math.pi)/2*n
for z,a,b,c,d in((10,97.4,101.4,13.2,17.9),(10,104.0,107.0,10.0,12.4)):
    n=2**z;T+=[(z,x,y) for x in range(int((a+180)/360*n),int((b+180)/360*n)+1) for y in range(int(Y(d,n)),int(Y(c,n))+1)]
print(len(T))
with cf.ThreadPoolExecutor(32) as e:list(e.map(g,T))
