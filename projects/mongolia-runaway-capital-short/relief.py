import math,io,sys,json,numpy as np,urllib.request,concurrent.futures as F
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import shape
Z=7;B=(84,33,129,55);n=2**Z;X=lambda lo:(lo+180)/360*n;Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
x0,x1,y0,y1=int(X(B[0])),int(X(B[2])),int(Y(B[3])),int(Y(B[1]))
def g(q):
    for k in range(4):
        try:return q,Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{q[0]}/{q[1]}.png',timeout=20).read())).convert('RGB')
        except Exception as e:er=e
    raise er
im=Image.new('RGB',((x1-x0+1)*256,(y1-y0+1)*256))
with F.ThreadPoolExecutor(8) as ex:
    for (x,y),t in ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):im.paste(t,((x-x0)*256,(y-y0)*256))
a=np.asarray(im).astype(float);h=a[...,0]*256+a[...,1]+a[...,2]/256-32768
W,H=im.size;gy,gx=np.gradient(h);k=1/260;sh=(-gx*.7-gy*.7)*k;sh=np.clip(sh/np.sqrt(1+(gx*k)**2+(gy*k)**2)*1.0,-1,1)
st=[(0,(120,140,84)),(600,(168,168,96)),(1000,(206,180,112)),(1500,(222,186,122)),(2200,(206,150,96)),(3000,(188,132,92)),(4000,(238,226,206))]
c=np.stack([np.interp(h,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)],-1)
c=np.clip(c*(1+sh[...,None]*.95),0,255)
M=[f for f in json.load(open(f'{S}/data/ne_10m_admin_0_countries_ukr.geojson'))['features'] if f['properties']['ADMIN']=='Mongolia'][0] if (S:=sys.argv[1]) else 0
m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
for p in getattr(shape(M['geometry']),'geoms',[shape(M['geometry'])]):d.polygon([((X(x)-x0)*256,(Y(y)-y0)*256) for x,y in p.exterior.coords],fill=255)
mk=np.asarray(m.filter(ImageFilter.GaussianBlur(1)))/255.;gl=np.asarray(m.filter(ImageFilter.GaussianBlur(26)))/255.
g=c.mean(-1,keepdims=True);dk=(c*.45+g*.55)*np.array([.34,.46,.5])+np.array([6,18,24])
dk=dk+(np.array([250,214,130])-dk)*np.clip(gl*1.1,0,1)[...,None]*.55
o=c*mk[...,None]+dk*(1-mk[...,None]);Image.fromarray(np.clip(o,0,255).astype('uint8')).save(f'{S}/mg2/relief.jpg',quality=90)
q=360/n/256
json.dump(dict(x=(x0/n*360-180)*10,w=W*q*10,y0=y0,h=H*q*10,top=-(180-y0/n*360)*10),open(f'{S}/mg2/relief.json','w'));print(W,H)
