import requests,os,concurrent.futures as cf,sys,time
s=requests.Session();s.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=32))
def g(t):
    z,x,y=t;p=f'ptiles/{z}_{x}_{y}.png'
    if os.path.exists(p):return
    for i in range(5):
        try:
            r=s.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30)
            if r.ok: open(p,'wb').write(r.content);return
        except Exception: time.sleep(1)
    print('fail',t)
os.makedirs('ptiles',exist_ok=True)
T=[(5,x,y) for x in range(32) for y in range(32)]
# region z7: lon 95..195 (wraps), lat 30..75
import math
yy=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*128
x0=int((95+180)/360*128);x1=x0+36
T+=[(7,x%128,y) for x in range(x0,x1) for y in range(int(yy(74)),int(yy(30))+1)]
for a,b,c,d in ((126,133.2,60.4,63.4),(123.5,131.5,48.3,52.2),(129,135,42,45)):
    f=lambda q:yy(q)*4
    T+=[(9,x,y) for x in range(int((a+180)/360*512),int((b+180)/360*512)+1) for y in range(int(f(d)),int(f(c))+1)]
T+=[(8,x,y) for x in range(int(181.5/360*256),int(194.5/360*256)+1) for y in range(int(yy(48.2)*2),int(yy(40)*2)+1)]
print(len(T))
with cf.ThreadPoolExecutor(32) as e:list(e.map(g,T))
