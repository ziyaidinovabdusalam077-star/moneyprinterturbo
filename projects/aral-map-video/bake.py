"""The Aral Sea and its two rivers. Elevation tiles + Natural Earth + JRC Global Surface Water -> relief textures and mask textures."""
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
def aral(g):
    c=g['coordinates'][0] if g['type']=='Polygon' else g['coordinates'][0][0]
    return 58<c[0][0]<62 and 44.3<c[0][1]<46.9
def polys(fn,filt=None):
    for f in json.load(open(f'{D}/{fn}.geojson'))['features']:
        if fn=='ne_10m_lakes' and f['geometry'] and aral(f['geometry']):continue # the shader draws the Aral Sea for each year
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
X0,X1,Y0,Y1=40,48,20,27
ll_=lambda z,x0,y0,W,Hh:((np.arange(W)/256+x0)/2**z*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/256+y0)/2**z)))))
LAND=lambda:list(polys('ne_10m_land'))
DET={'aral':(8,57,63,42.8,47.9)}
SN=[(-150,(206,176,124)),(0,(212,184,132)),(200,(216,186,130)),(500,(204,166,112)),(900,(184,142,98)),(1500,(166,126,92)),(2500,(178,146,116)),(4000,(210,196,180))]
def desert(im,h,land,lake,mpp,ex,lon,lat):
    """Steppe and desert colours for Central Asia and other dry belts."""
    s=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
    la=lat[:,None];lo=lon[None,:]
    A=np.maximum(s(la,33.5,37)*(1-s(la,46.5,50.5))*s(lo,50,54)*(1-s(lo,74,80)),s(la,13,17.5)*(1-s(la,31.6,35))*s(lo,-18,-15)*(1-s(lo,57,61)))
    A=np.broadcast_to(A,h.shape)*(land>.5)*(1-(lake if lake is not None else 0))
    c=ramp(h,SN);sh=np.clip(1+(shade(h,mpp,ex)-1)*1.05,.4,1.45)[...,None];c=c*sh+np.array([-6,-1,8],np.float32)*np.clip(1-sh,0,1)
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
elif which=='masks': # R mountains with snow, G desert, B irrigated valleys (distance to the rivers)
    from scipy.ndimage import distance_transform_edt as EDT
    q=2;W,Hh=(X1-X0)*128,(Y1-Y0)*128;m=M(6,X0,Y0,W,Hh,q);o=np.zeros((Hh,W,3),np.uint8);V=json.load(open(B+'/vec.json'))
    im=Image.new('L',(W,Hh),0);d=ImageDraw.Draw(im);f=lambda p:((p[0]+180)/360*8192-X0*128,(1-math.asinh(math.tan(math.radians(p[1])))/math.pi)/2*8192-Y0*128)
    for k in('amu','syr'):
        L=V[k];n=len(L);d.line([f(p) for p in L[n//4:]],fill=255,width=2)
    r=rng=np.random.default_rng(2);dist=EDT(np.asarray(im)<128);nz=gaussian_filter(r.standard_normal((Hh,W)),3)*8;o[...,2]=255*np.clip(1.4-(dist+nz*3)/12,0,1)
    Image.fromarray(o).save(B+'/mask_rgb.png')
elif which=='flood': # R: year when each point of the sea fell dry (1960..2021 -> 1..250, 255 still water), G: water that came back after 2005
    from scipy.ndimage import distance_transform_edt as EDT
    Z,a,b,c,d=DET['aral'];J=json.load(open(B+'/d_aral.json'));N=2**Z;x0,x1,y0,y1=[round(v*N) for v in J];W,Hh=(x1-x0)*256,(y1-y0)*256;lon,lat=ll_(Z,x0,y0,W,Hh)
    g=np.load(B+'/gsw.npz');X=((lon-57.5)*400).astype(int);Y=((47.5-lat)*400).astype(int);ok=np.ix_((Y>=0)&(Y<1800),(X>=0)&(X<2000));occ=np.zeros((Hh,W),np.float32);now=np.zeros_like(occ)
    q=g['occurrence'].astype(np.float32);q[q>100]=0;q=gaussian_filter(q,1.5);occ[ok]=q[np.ix_(Y[(Y>=0)&(Y<1800)],X[(X>=0)&(X<2000)])];s_=g['seasonality'].astype(np.float32);s_[s_>12]=0;now[ok]=(gaussian_filter((s_>5)*1.,1)>.5)[np.ix_(Y[(Y>=0)&(Y<1800)],X[(X>=0)&(X<2000)])]
    m=M(Z,x0,y0,W,Hh);S0=m.mask(polys('ne_10m_lakes_historic',lambda p:p.get('name')=='Aral Sea'),(0,))>.5
    ar=((156543/N*np.cos(np.radians(lat))/1000)**2)[:,None]*np.ones((1,W));A84=S0&(occ>=1.5);d0=EDT(S0);d1=EDT(~A84);sc=np.where(A84,100+occ,np.clip(d0/(d0+d1+1e-6),0,1)*100);sc[~S0]=-1
    lo=lon[None,:];la=lat[:,None];north=S0&(la>46.06+.0*lo)&(lo>59.75);wn=S0&(now>.5);sc=sc+np.where(wn,400,0)
    ix=np.flatnonzero(S0);od=ix[np.argsort(sc.ravel()[ix],kind='stable')];left=ar.ravel()[od][::-1].cumsum()[::-1]
    yr=np.interp(-left,-np.array([67500,60200,55700,51700,46000,39700,33800,28700,23200,17600,14200,11000,8500]),[1960,1971,1976,1980,1985,1989,1993,1998,2001,2004,2007,2010,2014.])
    dry=np.zeros(Hh*W,np.float32);dry[od]=yr;dry=dry.reshape(Hh,W);dry[wn]=2030;print('area 1960 %d, now %d km2'%((ar*S0).sum(),(ar*wn).sum()))
    # northern sea: narrower before the 2005 dam, fuller after it
    e=EDT(wn&north);back=wn&north&(e<5);dry[back]=1988+e[back]*3
    R=np.where(S0,np.clip((dry-1960)/61*249+1,1,250),0);R[dry>2025]=255;R=np.where(S0,gaussian_filter(R,.8),0)
    o=np.zeros((Hh,W,3),np.uint8);o[...,0]=R;o[...,1]=back*255;o[...,2]=gaussian_filter(S0*1.,1)*255;Image.fromarray(o).save(B+'/flood.png')
    for y in(1960,1985,2000,2014):print(y,int((ar*(S0&(dry>y))).sum()))
