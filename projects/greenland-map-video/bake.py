"""Greenland and the North Atlantic. Elevation tiles + Natural Earth -> relief textures and mask texture."""
import numpy as np,math,os,json,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,distance_transform_edt
from concurrent.futures import ThreadPoolExecutor
Image.MAX_IMAGE_PIXELS=None
D=os.environ['DATA'];TL=os.environ['TILES'];B=os.environ['BUILD'];os.makedirs(B,exist_ok=True)
def dec(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(np.float32);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def mosaic(z,x0,x1,y0,y1):
    H=np.zeros(((y1-y0)*256,(x1-x0)*256),np.float32)
    def f(t):
        x,y=t;H[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=dec(f'{TL}/{z}_{x%(2**z)}_{y}.png')
    with ThreadPoolExecutor(4) as e:list(e.map(f,[(x,y) for x in range(x0,x1) for y in range(y0,y1)]))
    return H
LD=[(-9000,(9,27,40)),(-5000,(12,37,51)),(-2500,(17,50,64)),(-800,(25,68,80)),(-180,(38,92,101)),(-1,(62,122,125))]
LL=[(0,(84,112,86)),(120,(104,126,90)),(400,(128,138,98)),(900,(152,146,108)),(1600,(172,160,126)),(2600,(196,184,156)),(4200,(228,222,210)),(6500,(250,250,250))]
def ramp(h,R):
    x=[r[0] for r in R];return np.stack([np.interp(h,x,[r[1][c] for r in R]) for c in range(3)],-1).astype(np.float32)
def shade(h,mpp,ex):
    s=0
    for sig,w in((.7,.5),(3,.3),(9,.2)):
        g=gaussian_filter(h,sig);gy,gx=np.gradient(g);k=ex*(1+sig*.35)/mpp
        nx,ny=-gx*k,-gy*k;n=1/np.sqrt(nx*nx+ny*ny+1)
        s=s+w*((nx*-.55+ny*-.55+.63)*n)
    return s/.63
def render(h,land,mpp,ex,lake=None,lat=None):
    up=ramp(np.maximum(h,0),LL)
    c=np.where(land[...,None]>.5,up,ramp(np.minimum(h,-1),LD))
    if lake is not None:c=c*(1-lake[...,None])+np.array([44,98,108],np.float32)*lake[...,None]
    s=shade(h,mpp,ex);amt=np.where(land>.5,1.,.45)
    if lake is not None:amt=amt*(1-lake)
    f=np.clip(1+(s-1)*amt,.28,1.55)[...,None]
    # cool shadows
    c=c*f;c+=np.array([-4,1,9],np.float32)*np.clip(1-f,0,1)
    d=gaussian_filter(land.astype(np.float32),5)
    c+=(np.where(land>.5,0,d)*38)[...,None]*np.array([.7,1,1],np.float32)
    return np.clip(c,0,255).astype(np.uint8)
def polys(fn,filt=None):
    for f in json.load(open(f'{D}/{fn}.geojson'))['features']:
        if filt and not filt(f['properties']):continue
        g=f['geometry']
        if g is None:continue
        for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):yield p
class M: # mercator raster frame
    def __init__(s,z,x0,y0,w,h,ds=1):s.n=2**z*256/ds;s.ox=x0*256/ds;s.oy=y0*256/ds;s.w=w;s.h=h
    def xy(s,lon,lat,sh=0):
        la=np.radians(np.clip(lat,-85,85));return (lon+sh+180)/360*s.n-s.ox,(1-np.arcsinh(np.tan(la))/math.pi)/2*s.n-s.oy
    def mask(s,ps,shifts=(0,360)):
        im=Image.new('L',(s.w,s.h));d=ImageDraw.Draw(im)
        for p in ps:
            for sh in shifts:
                for i,r in enumerate(p):
                    r=np.asarray(r,float)[:,:2];x,y=s.xy(r[:,0],r[:,1],sh)
                    if x.max()<0 or x.min()>s.w or y.max()<0 or y.min()>s.h or len(x)<3:continue
                    d.polygon(list(zip(x.tolist(),y.tolist())),fill=0 if i else 255)
        return np.asarray(im).astype(np.float32)/255
which=sys.argv[1]
X0,X1,Y0,Y1=16,36,1,22
ll_=lambda z,x0,y0,W,Hh:((np.arange(W)/256+x0)/2**z*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/256+y0)/2**z)))))
LAND=lambda:list(polys('ne_10m_land'))
DET={'east':(9,-49.5,-43,59.6,61.9),'nuuk':(9,-53.5,-49.5,63.3,65.4),'dick':(9,-30,-21,71,73.9),'cent':(8,-73,-58,75.2,78.3)}
if which in DET:
    Z,a,b,c,d=DET[which];N=2**Z;ty=lambda q:(1-math.asinh(math.tan(math.radians(q)))/math.pi)/2*N
    x0,x1,y0,y1=int((a+180)/360*N),int((b+180)/360*N)+1,int(ty(d)),int(ty(c))+1
    h=mosaic(Z,x0,x1,y0,y1);m=M(Z,x0,y0,h.shape[1],h.shape[0]);land=m.mask(LAND(),(0,));lk=m.mask(polys('ne_10m_lakes'),(0,));lat=ll_(Z,x0,y0,h.shape[1],h.shape[0])[1]
    q=1-land;sb=8;h=np.where(land>.5,h,np.minimum(-1,gaussian_filter(np.minimum(h,0)*q,sb)/np.maximum(gaussian_filter(q,sb),.02)))
    im=render(h,land,156543/N*math.cos(math.radians((c+d)/2)),5,lk,lat)
    Image.fromarray(im).save(f'{B}/d_{which}.png');json.dump([x0/N,x1/N,y0/N,y1/N],open(f'{B}/d_{which}.json','w'));print(which,im.shape)
elif which=='global':
    h=mosaic(5,0,32,0,32);m=M(5,0,0,8192,8192);land=m.mask(LAND(),(0,));lake=m.mask(polys('ne_10m_lakes'),(0,));lat=ll_(5,0,0,8192,8192)[1]
    im=render(h,land,(4892*np.cos(np.radians(lat)))[:,None],14,lake,lat);Image.fromarray(im).resize((4096,4096),Image.LANCZOS).save(B+'/global.png')
elif which=='region':
    h=mosaic(6,X0,X1,Y0,Y1);W,Hh=h.shape[1],h.shape[0];m=M(6,X0,Y0,W,Hh);lat=ll_(6,X0,Y0,W,Hh)[1]
    im=render(h,m.mask(LAND(),(0,)),(2446*np.cos(np.radians(lat)))[:,None],11,m.mask(polys('ne_10m_lakes'),(0,)),lat);Image.fromarray(im).save(B+'/region.png');print(im.shape)
else: # mask: R Greenland, G Greenland under ice, B free of ice (Natural Earth)
    q=2;W,Hh=(X1-X0)*128,(Y1-Y0)*128;m=M(6,X0,Y0,W,Hh,q);o=np.zeros((Hh,W,3),np.uint8)
    gl=m.mask(polys('ne_10m_admin_0_countries_ukr',lambda p:p['ADMIN']=='Greenland'),(0,));ic=m.mask(polys('ne_10m_glaciated_areas'),(0,));al=ic*(1-gl)
    ic=ic*gl
    for i,a in enumerate((gl,np.maximum(ic,al),gl*(1-ic))):o[...,i]=np.clip(gaussian_filter(a,.8),0,1)*255
    la=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/128+Y0)/64))));w=np.cos(np.radians(la))[:,None]**2
    print('ice share of Greenland %.3f'%((ic*w).sum()/(gl*w).sum()));Image.fromarray(o).save(B+'/mask_rgb.png')
    t=distance_transform_edt(ic)[::2,::2]*np.sqrt(w[::2]);t=np.sqrt(np.clip(gaussian_filter(t,9)/t.max(),0,1))*np.clip(distance_transform_edt(ic[::2,::2])/3,0,1)
    Image.fromarray((np.clip(gaussian_filter(t,1),0,1)*255).astype(np.uint8)).save(B+'/ice.png')
