"""Elevation tiles + Natural Earth -> relief textures and mask texture."""
import numpy as np,math,os,json,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,zoom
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
LL=[(0,(112,121,98)),(120,(136,139,108)),(400,(164,157,121)),(900,(184,168,132)),(1600,(196,180,150)),(2600,(216,206,186)),(4200,(238,234,226)),(6500,(250,250,250))]
def ramp(h,R):
    x=[r[0] for r in R];return np.stack([np.interp(h,x,[r[1][c] for r in R]) for c in range(3)],-1).astype(np.float32)
def shade(h,mpp,ex):
    s=0
    for sig,w in((.7,.5),(3,.3),(9,.2)):
        g=gaussian_filter(h,sig);gy,gx=np.gradient(g);k=ex*(1+sig*.35)/mpp
        nx,ny=-gx*k,-gy*k;n=1/np.sqrt(nx*nx+ny*ny+1)
        s=s+w*((nx*-.55+ny*-.55+.63)*n)
    return s/.63
def render(h,land,mpp,ex,lake=None):
    c=np.where(land[...,None]>.5,ramp(np.maximum(h,0),LL),ramp(np.minimum(h,-1),LD))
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
DET={'nice':(1.5,14.5,40,48.2),'yakutsk':(126,133.2,60.4,63.4),'amur':(123.5,131.5,48.3,52.2),'vlad':(129,135,42,45)}
if which in DET:
    a,b,c,d=DET[which];Z=8 if which=='nice' else 9;N=2**Z;ty=lambda q:(1-math.asinh(math.tan(math.radians(q)))/math.pi)/2*N
    x0,x1,y0,y1=int((a+180)/360*N),int((b+180)/360*N)+1,int(ty(d)),int(ty(c))+1
    h=mosaic(Z,x0,x1,y0,y1);m=M(Z,x0,y0,h.shape[1],h.shape[0]);land=m.mask(polys('ne_10m_land'),(0,));land=np.maximum(land,(h>2)*1.);lake=m.mask(polys('ne_10m_lakes'),(0,))
    im=render(h,land,(306 if Z==9 else 612)*math.cos(math.radians((c+d)/2)),4,lake);Image.fromarray(im).save(f'{B}/d_{which}.png')
    json.dump([x0/N,x1/N,y0/N,y1/N],open(f'{B}/d_{which}.json','w'));print(which,im.shape);sys.exit()
if which=='global':
    h=mosaic(5,0,32,0,32);m=M(5,0,0,8192,8192)
    land=m.mask(polys('ne_10m_land'),(0,));lake=m.mask(polys('ne_10m_lakes'),(0,))
    lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*np.arange(8192)/8192))));mpp=(4892*np.cos(np.radians(lat)))[:,None]
    im=render(h,land,mpp,14,lake)
    Image.fromarray(im).resize((4096,4096),Image.LANCZOS).save(B+'/global.png')
else:
    X0,X1,Y0,Y1=97,133,24,53
    h=mosaic(7,X0,X1,Y0,Y1)
    # source tiles have a bathymetry hole near 171E 59N: refill from the coarse level
    bx0,bx1,by0,by1=6990,7140,3335,3570;c=mosaic(5,24,34,6,14)
    fx=(np.arange(bx0,bx1)+X0*256)/4-24*256;fy=(np.arange(by0,by1)+Y0*256)/4-6*256
    from scipy.ndimage import map_coordinates
    f5=map_coordinates(c,np.meshgrid(fy,fx,indexing='ij'),order=1);b=h[by0:by1,bx0:bx1];b[:]=np.where((b<0)|(f5<-50),np.minimum(f5,-1),b)
    W,Hh=h.shape[1],h.shape[0];m=M(7,X0,Y0,W,Hh)
    lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/256+Y0)/128))));lon=(np.arange(W)/256+X0)/128*360-180
    if which=='region':
        land=m.mask(polys('ne_10m_land'));lake=m.mask(polys('ne_10m_lakes'))
        im=render(h,land,(1223*np.cos(np.radians(lat)))[:,None],7,lake)
        Image.fromarray(im).resize((8192,round(Hh*8192/W)),Image.LANCZOS).save(B+'/region.png')
    else: # masks at 1/4 res : R far east, G permafrost, B sea ice, A NE china
        q=4;w,hh=W//q,Hh//q;m=M(7,X0,Y0,w,hh,q);e=h[::q,::q][:hh,:w];la=lat[::q];lo=lon[::q]
        FE=['Sakha','Primor','Khabarovsk','Amur','Magadan','Sakhalin','Kamchatka','Chukchi','Yevrey','Buryat','Zabaykal','Chita']
        f=[];
        def isfe(p):
            ok=p['adm0_a3']=='RUS' and any(k in ((p['name_en'] or '')+(p['name'] or '')+(p['gn_name'] or '')) for k in FE)
            if ok:f.append(p['name'])
            return ok
        R=m.mask(polys('ne_10m_admin_1_states_provinces',isfe));print(f)
        A=m.mask(polys('ne_10m_admin_1_states_provinces',lambda p:p['adm0_a3']=='CHN' and p['name'] in('Heilongjiang','Jilin','Liaoning')))
        land=m.mask(polys('ne_10m_land'))
        # generalised permafrost: southern limit by longitude, colder with altitude
        lim=np.interp(lo,[90,100,108,115,122,130,137,142,150,158,165,172,190],[50,50.5,51.5,51.5,52.5,53.5,55.5,57.5,60,60.5,60.5,61.5,62])[None,:]
        x=la[:,None]+np.maximum(gaussian_filter(e,6),0)/1000*4.2-lim
        G=(np.clip(x/7+.25,0,1)*land)
        # generalised February sea ice
        g=lambda a,o,sa,so:np.exp(-(((la[:,None]-a)/sa)**2+((lo[None,:]-o)/so)**2))
        ice=np.clip((la[:,None]-np.interp(lo,[135,141,144,147,152,156,160,163,170,180,190],[45,44.3,44.6,46.5,50.5,52.5,57,58,60.5,61,61.5])[None,:])/2.2,0,1)
        ice*=np.clip(np.maximum((la[:,None]-65),(lo[None,:]-136)),0,1);ice*=np.where(lo[None,:]<141.8,np.clip((la[:,None]-47.5)/2.5,0,1),1)
        ice*=1-gaussian_filter(land,1.2)
        o=np.stack([gaussian_filter(R,1),G,ice,gaussian_filter(A,1)],-1)
        np.save(B+'/masks.npy',o.astype(np.float16))
        c=(np.clip(o,0,1)*255).astype(np.uint8)
        Image.fromarray(c[...,:3]).save(B+'/mask_rgb.png');Image.fromarray(c[...,3]).save(B+'/mask_a.png')
