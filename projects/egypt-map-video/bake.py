"""Egypt and the Nile basin. Elevation tiles + Natural Earth + ESA WorldCover -> relief textures and mask textures."""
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
which=sys.argv[1] if len(sys.argv)>1 and __name__=='__main__' else ''
X0,X1,Y0,Y1=28,42,22,33
ll_=lambda z,x0,y0,W,Hh:((np.arange(W)/256+x0)/2**z*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/256+y0)/2**z)))))
LAND=lambda:list(polys('ne_10m_land'))
DET={'qatt':(8,25.5,31.2,28.4,31.4),'delta':(8,29.2,33.3,28.8,31.9),'lux':(9,31.2,33.8,24.9,26.7),'nubia':(8,30.3,34.2,21.4,24.9),'tawil':(8,32.4,37.4,20.8,23.6),'gilf':(8,23.8,27.2,22.4,24.7),'gerd':(9,33.9,36.2,10.2,12.1)}
SN=[(-150,(206,176,124)),(0,(212,184,132)),(200,(216,186,130)),(500,(204,166,112)),(900,(184,142,98)),(1500,(166,126,92)),(2500,(178,146,116)),(4000,(210,196,180))]
_V=None
def veg(lon,lat): # share of green or built land (WorldCover) sampled on a lon/lat grid; 0 outside Egypt
    global _V
    if _V is None:_V=np.load(B+'/veg.npz')['veg'].astype(np.float32)/255;_V[:,int(10.35*_V.shape[1]/12):]=0
    k=_V.shape[0]/12;x=((lon-24)*k).astype(int);y=((33-lat)*k).astype(int);ok=(x>=0)&(x<_V.shape[1])[...] if 0 else (x>=0)&(x<_V.shape[1]);oy=(y>=0)&(y<_V.shape[0])
    o=np.zeros((len(lat),len(lon)),np.float32);o[np.ix_(oy,ok)]=_V[np.ix_(y[oy],x[ok])];return o
def desert(im,h,land,lake,mpp,ex,lon,lat):
    """Sand colours where it hardly rains, field green where satellites see fields."""
    s=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
    la=lat[:,None];lo=lon[None,:];A=s(la,13,17.5)*(1-s(la,31.6+3*(lo<12),34.5+1.5*(lo<12)))*s(lo,-18,-15)*(1-s(lo,57,61));A=A*(1-.75*s(la,33,34)*(lo>34)) ;A=np.broadcast_to(A,h.shape)*(land>.5)*(1-(lake if lake is not None else 0))
    c=ramp(h,SN);sh=np.clip(1+(shade(h,mpp,ex)-1)*1.05,.4,1.45)[...,None];c=c*sh+np.array([-6,-1,8],np.float32)*np.clip(1-sh,0,1)
    v=veg(lon,lat)*(land>.5);v=np.clip(gaussian_filter(v,.6)*1.25,0,1)[...,None];g=np.array([74,112,58],np.float32)*(.82+.28*sh);c=c*(1-v)+g*v
    A=A[...,None];return np.clip(im*(1-A)+c*A,0,255).astype(np.uint8)
if which in DET:
    Z,a,b,c,d=DET[which];N=2**Z;ty=lambda q:(1-math.asinh(math.tan(math.radians(q)))/math.pi)/2*N
    x0,x1,y0,y1=int((a+180)/360*N),int((b+180)/360*N)+1,int(ty(d)),int(ty(c))+1
    h=mosaic(Z,x0,x1,y0,y1);m=M(Z,x0,y0,h.shape[1],h.shape[0]);land=m.mask(LAND(),(0,));lk=m.mask(polys('ne_10m_lakes'),(0,));lat=ll_(Z,x0,y0,h.shape[1],h.shape[0])[1]
    q=1-land;sb=8;h=np.where(land>.5,h,np.minimum(-1,gaussian_filter(np.minimum(h,0)*q,sb)/np.maximum(gaussian_filter(q,sb),.02)))
    im=render(h,land,156543/N*math.cos(math.radians((c+d)/2)),5,lk,lat)
    im=desert(im,h,land,lk,156543/N*math.cos(math.radians((c+d)/2)),4,ll_(Z,x0,y0,h.shape[1],h.shape[0])[0],lat);Image.fromarray(im).save(f'{B}/d_{which}.png');json.dump([x0/N,x1/N,y0/N,y1/N],open(f'{B}/d_{which}.json','w'));print(which,im.shape)
elif which=='global':
    h=mosaic(5,0,32,0,32);m=M(5,0,0,8192,8192);land=m.mask(LAND(),(0,));lake=m.mask(polys('ne_10m_lakes'),(0,));lat=ll_(5,0,0,8192,8192)[1]
    im=render(h,land,(4892*np.cos(np.radians(lat)))[:,None],14,lake,lat);im=desert(im,h,land,lake,(4892*np.cos(np.radians(lat)))[:,None],10,ll_(5,0,0,8192,8192)[0],lat);Image.fromarray(im).resize((4096,4096),Image.LANCZOS).save(B+'/global.png')
elif which=='region':
    h=mosaic(6,X0,X1,Y0,Y1);W,Hh=h.shape[1],h.shape[0];m=M(6,X0,Y0,W,Hh);lat=ll_(6,X0,Y0,W,Hh)[1]
    im=render(h,m.mask(LAND(),(0,)),(2446*np.cos(np.radians(lat)))[:,None],11,m.mask(polys('ne_10m_lakes'),(0,)),lat);im=desert(im,h,m.mask(LAND(),(0,)),m.mask(polys('ne_10m_lakes'),(0,)),(2446*np.cos(np.radians(lat)))[:,None],8,ll_(6,X0,Y0,W,Hh)[0],lat);Image.fromarray(im).save(B+'/region.png');print(im.shape)
elif which=='masks': # R Egypt, G fields and towns, B the Sahara (for the green period)
    q=2;W,Hh=(X1-X0)*128,(Y1-Y0)*128;m=M(6,X0,Y0,W,Hh,q);o=np.zeros((Hh,W,3),np.uint8);lon=(np.arange(W)/128+X0)/64*360-180;lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/128+Y0)/64))))
    eg=m.mask(polys('ne_10m_admin_0_countries_ukr',lambda p:p['ADMIN']=='Egypt'),(0,));af=m.mask(polys('ne_10m_admin_0_countries_ukr',lambda p:p['CONTINENT']=='Africa'),(0,))
    s=lambda v,a,b:np.clip((v-a)/(b-a),0,1);sa=af*(s(lat,13,17)*(1-s(lat,32,35)))[:,None]
    v=np.clip(gaussian_filter(veg(lon,lat),.6)*1.3,0,1)
    for i,a in enumerate((eg,v,sa)):o[...,i]=np.clip(gaussian_filter(a,.7),0,1)*255
    Image.fromarray(o).save(B+'/mask_rgb.png');w=np.cos(np.radians(lat))[:,None]**2;print('green share of Egypt %.3f'%((v*eg*w).sum()/(eg*w).sum()))
elif which=='flood': # level at which each point of the Qattara Depression goes under water, 0..1
    from scipy.ndimage import label
    Z,a,b,c,d=DET['qatt'];J=json.load(open(B+'/d_qatt.json'));N=2**Z;x0,x1,y0,y1=[round(v*N) for v in J];h=mosaic(Z,x0,x1,y0,y1);h=gaussian_filter(h,1);lon,lat=ll_(Z,x0,y0,h.shape[1],h.shape[0])
    L,n=label(h<-50);L=L==L[abs(lat-29.65).argmin(),abs(lon-27.0).argmin()];w=(156543/N*np.cos(np.radians(lat))/1000)[:,None]**2;ar=(L*w).sum()
    v=np.where(L,np.clip((h+134)/84,0.01,1),0);Image.fromarray((v*250).astype(np.uint8)).save(B+'/flood.png');print('lake at -50 m: %d km2, min %.0f m'%(ar,h[L].min()),'below 0:',int(((h<0)*w*(lat[:,None]<30.9)).sum()))
