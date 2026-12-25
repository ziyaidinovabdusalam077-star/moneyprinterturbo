"""Australia. Elevation tiles + Natural Earth -> relief textures and mask texture."""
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
X0,X1,Y0,Y1=100,121,64,83
from scipy.interpolate import RBFInterpolator
def rain(lon,lat):  # annual mean mm from GHCN stations, smoothed, on a coarse grid then upsampled
    S=np.array([[r[2],r[1],r[3]] for r in json.load(open(D+'/rain.json'))],float)
    f=RBFInterpolator(S[:,:2],np.log(S[:,2]),neighbors=40,smoothing=.6,kernel='linear')
    gx=np.linspace(111,156,361);gy=np.linspace(-45,-9,289);G=np.exp(f(np.stack(np.meshgrid(gx,gy),-1).reshape(-1,2)).reshape(289,361));G=gaussian_filter(G,1.6)
    from scipy.ndimage import map_coordinates
    yy,xx=np.meshgrid((np.clip(lat,-45,-9)+45)/36*288,(np.clip(lon,111,156)-111)/45*360,indexing='ij');return map_coordinates(G,[yy,xx],order=1,mode='nearest')
def redden(im,land,lon,lat,h): # dry interior goes red, wet edges go green (mainland only)
    q=4;r=rain(lon[::q],lat[::q]);r=np.asarray(Image.fromarray(r.astype(np.float32)).resize((len(lon),len(lat)),Image.BILINEAR))
    a=np.clip((np.log(r)-np.log(170))/(np.log(1100)-np.log(170)),0,1)[...,None]
    L=im.astype(np.float32).mean(-1,keepdims=True)/150
    dry=np.array([186,98,58],np.float32);mid=np.array([176,142,92],np.float32);wet=np.array([92,122,74],np.float32)
    t=np.where(a<.5,dry+(mid-dry)*a*2,mid+(wet-mid)*(a-.5)*2)*L
    aus=((lat[:,None]<-10.3)&(lon[None,:]>112)&(lon[None,:]<154.5))&~((lat[:,None]>-11)&(lon[None,:]<130))
    k=(land*aus)[...,None]*.88;return np.clip(im*(1-k)+t*k,0,255).astype(np.uint8)
ll_=lambda z,x0,y0,W,Hh:((np.arange(W)/256+x0)/2**z*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/256+y0)/2**z)))))
DET={'eyre':(9,133.5,142.5,-31,-26.5),'java':(8,104.5,115.5,-9.2,-5)}
if which in DET:
    Z,a,b,c,d=DET[which];N=2**Z;ty=lambda q:(1-math.asinh(math.tan(math.radians(q)))/math.pi)/2*N
    x0,x1,y0,y1=int((a+180)/360*N),int((b+180)/360*N)+1,int(ty(d)),int(ty(c))+1
    h=mosaic(Z,x0,x1,y0,y1);m=M(Z,x0,y0,h.shape[1],h.shape[0]);land=m.mask(polys('ne_10m_land'),(0,))
    im=render(h,land,156543/N*math.cos(math.radians((c+d)/2)),9 if which=='eyre' else 4);lon,lat=ll_(Z,x0,y0,h.shape[1],h.shape[0])
    if which=='eyre':im=redden(im,land,lon,lat,h)
    Image.fromarray(im).save(f'{B}/d_{which}.png');json.dump([x0/N,x1/N,y0/N,y1/N],open(f'{B}/d_{which}.json','w'));print(which,im.shape);sys.exit()
if which=='global':
    h=mosaic(5,0,32,0,32);m=M(5,0,0,8192,8192);land=m.mask(polys('ne_10m_land'),(0,));lake=m.mask(polys('ne_10m_lakes'),(0,));lon,lat=ll_(5,0,0,8192,8192)
    im=render(h,land,(4892*np.cos(np.radians(lat)))[:,None],14,lake)
    xs=slice(6500,7750);ys=slice(4200,5400);im[ys,xs]=redden(im[ys,xs],land[ys,xs],lon[xs],lat[ys],h)
    Image.fromarray(im).resize((4096,4096),Image.LANCZOS).save(B+'/global.png')
elif which=='region':
    h=mosaic(7,X0,X1,Y0,Y1);W,Hh=h.shape[1],h.shape[0];m=M(7,X0,Y0,W,Hh);lon,lat=ll_(7,X0,Y0,W,Hh)
    land=m.mask(polys('ne_10m_land'),(0,))
    lake=m.mask([p for f in json.load(open(D+'/ne_10m_lakes.geojson'))['features'] if 'Eyre' not in (f['properties']['name'] or '') and f['geometry'] for p in ([f['geometry']['coordinates']] if f['geometry']['type']=='Polygon' else f['geometry']['coordinates']) if not(-34<p[0][0][1]<-20 and 115<p[0][0][0]<143)],(0,))
    im=redden(render(h,land,(1223*np.cos(np.radians(lat)))[:,None],10,lake),land*(1-lake),lon,lat,h);Image.fromarray(im).save(B+'/region.png');print(im.shape)
else: # masks: R Australia, G rain (log scale), B ancient sea, A Java
    q=4;W,Hh=(X1-X0)*64,(Y1-Y0)*64;m=M(7,X0,Y0,W,Hh,q);lon,lat=(v[::q] for v in ll_(7,X0,Y0,W*q,Hh*q))
    land=m.mask(polys('ne_10m_land'),(0,));aus=m.mask([p for f in json.load(open(D+'/ne_10m_admin_0_countries_ukr.geojson'))['features'] if f['properties'].get('ADM0_A3',f['properties'].get('adm0_a3'))=='AUS' for p in (f['geometry']['coordinates'] if f['geometry']['type']=='MultiPolygon' else [f['geometry']['coordinates']])],(0,))
    r=rain(lon,lat);G=np.clip((np.log(r)-np.log(100))/(np.log(3000)-np.log(100)),0,1)
    cell=np.cos(np.radians(lat))[:,None]**2*np.ones((1,W))*aus;tot=cell.sum();print({k:round(float((cell*(r<k)).sum()/tot),3) for k in(200,250,300,350,500)})
    # generalised Aptian to Albian shoreline of the Eromanga Sea
    sea=[[[138.2,-11],[139.6,-9.6],[141.2,-9.6],[142.7,-11],[143.6,-15],[144.8,-19],[147,-22.5],[148.5,-26],[147.5,-29.5],[144,-31],[140.5,-31.4],[137.6,-31.2],[135,-31.6],[132.6,-30.6],[131,-28.6],[132.4,-26.4],[134.6,-24.4],[136.8,-22],[138.6,-20],[138.8,-17],[137,-14]]]
    s_=gaussian_filter(m.mask([[np.array(sea[0])]],(0,)),9)
    jv=m.mask([p for p in polys('ne_10m_land') if (lambda a:a[:,0].min()>104.5 and a[:,0].max()<115 and -9<a[:,1].min() and a[:,1].max()<-5 and a[:,0].max()-a[:,0].min()>7)(np.asarray(p[0],float)[:,:2])],(0,))
    o=(np.clip(np.stack([gaussian_filter(aus,.8),G,s_,gaussian_filter(jv,.8)],-1),0,1)*255).astype(np.uint8);print(o.shape,jv.sum())
    Image.fromarray(o[...,:3]).save(B+'/mask_rgb.png');Image.fromarray(o[...,3]).save(B+'/mask_a.png')
