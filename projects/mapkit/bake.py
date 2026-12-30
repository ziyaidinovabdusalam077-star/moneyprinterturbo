"""bake.py [global|region|masks|<detail name>]: elevation tiles + Natural Earth -> relief and mask textures. Areas come from $PROJ/conf.py."""
import numpy as np,math,os,json,sys
sys.path.insert(0,os.environ['PROJ']);import conf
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
def tropic(up,h,lon,lat):
    a=np.clip((25-np.abs(lat[:,None]))/7,0,1)*np.ones((1,len(lon)));g=ramp(np.maximum(h,0),[(0,(74,116,66)),(300,(64,106,58)),(900,(84,118,68)),(1900,(120,130,88)),(3500,(150,142,118)),(5000,(236,240,240))])
    return up*(1-a[...,None])+g*a[...,None]
def render(h,land,mpp,ex,lake=None,lat=None,ice=None,lon=None):
    up=tropic(ramp(np.maximum(h,0),LL),h,lon,lat)
    if ice is not None:up=up*(1-ice[...,None]*.94)+np.array([238,246,250],np.float32)*ice[...,None]*.94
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
X0,X1,Y0,Y1=conf.REGION
ll_=lambda z,x0,y0,W,Hh:((np.arange(W)/256+x0)/2**z*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/256+y0)/2**z)))))
LAND=lambda:list(polys('ne_10m_land'))
DET=conf.DET
ICE=lambda m:gaussian_filter(m.mask(polys('ne_10m_glaciated_areas'),(0,)),.7)
SN=[(-150,(206,176,124)),(0,(212,184,132)),(200,(216,186,130)),(500,(204,166,112)),(900,(184,142,98)),(1500,(166,126,92)),(2500,(178,146,116)),(4000,(210,196,180))]
def desert(im,h,land,lake,mpp,ex,lon,lat,ice=None):
    """Desert colours for the dry belts."""
    s=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
    la=lat[:,None];lo=lon[None,:]
    B_=lambda a,b,c,d,lo0,lo1,q=4:s(la,a,b)*(1-s(la,c,d))*s(lo,lo0,lo0+q)*(1-s(lo,lo1-q,lo1))
    A=B_(13,17.5,31.6,35,-18,60)
    for b in[(33.5,37,46.5,50.5,50,80),(36,39.5,44.5,47.5,76,113),(20,25,29,33,60,76),(26,31,36,41,-118,-103),(-32,-29,-21,-18,115,143),(-30,-26,-20,-16,13,26)]:A=np.maximum(A,B_(*b))
    # Atacama and the coast of Peru: a narrow strip west of the Andes
    wc=np.interp(lat,[-30,-27,-22,-18,-14,-6],[-71.6,-71,-70.3,-70.6,-76.3,-81])[:,None];A=np.maximum(A,s(la,-31.5,-27.5)*(1-s(la,-8,-5))*s(lo,wc-1,wc-.6)*(1-s(lo,wc+2.6,wc+4.6)))
    A=np.maximum(A,s(la,-52,-49)*(1-s(la,-41,-37))*s(lo,-71.6,-70)*(1-s(lo,-65,-62))*.75)
    A=np.broadcast_to(A,h.shape)*(land>.5)*(1-(lake if lake is not None else 0))
    c=ramp(h,SN);sh=np.clip(1+(shade(h,mpp,ex)-1)*1.05,.4,1.45)[...,None];c=c*sh+np.array([-6,-1,8],np.float32)*np.clip(1-sh,0,1)
    A=A*(1-(ice if ice is not None else 0));A=A[...,None];return np.clip(im*(1-A)+c*A,0,255).astype(np.uint8)
def full(z,x0,x1,y0,y1,ex,ed,smooth=0):
    h=mosaic(z,x0,x1,y0,y1);W,Hh=h.shape[1],h.shape[0];m=M(z,x0,y0,W,Hh);land=m.mask(LAND(),(0,));lk=m.mask(polys('ne_10m_lakes'),(0,));ice=ICE(m);lon,lat=ll_(z,x0,y0,W,Hh);mpp=(156543/2**z*np.cos(np.radians(lat)))[:,None]
    if getattr(conf,'SEA_GAP',0): # sea without depth data (0 m) takes the depth of its neighbours
        ok=(land<.5)&(h<-4);i=distance_transform_edt(~ok,return_distances=False,return_indices=True);f=h[i[0],i[1]];k=gaussian_filter((~ok&(land<.5)).astype(np.float32),14);h=np.where(land>.5,h,h*0+f*(1-np.clip(k*2,0,1))+gaussian_filter(f,45)*np.clip(k*2,0,1))
    if smooth:q=1-land;h=np.where(land>.5,h,np.minimum(-1,gaussian_filter(np.minimum(h,0)*q,smooth)/np.maximum(gaussian_filter(q,smooth),.02)))
    im=render(h,land,mpp,ex,lk,lat,ice,lon);return desert(im,h,land,lk,mpp,ed,lon,lat,ice)
if which in DET:
    Z,a,b,c,d=DET[which];N=2**Z;ty=lambda q:(1-math.asinh(math.tan(math.radians(q)))/math.pi)/2*N
    x0,x1,y0,y1=int((a+180)/360*N),int((b+180)/360*N)+1,int(ty(d)),int(ty(c))+1;im=full(Z,x0,x1,y0,y1,*{7:(8,6),8:(5,4),9:(3.6,3),10:(2.6,2.2),11:(2,1.8),12:(1.6,1.5)}[Z],8)
    Image.fromarray(im).save(f'{B}/d_{which}.png');json.dump([x0/N,x1/N,y0/N,y1/N],open(f'{B}/d_{which}.json','w'));print(which,im.shape)
elif which=='global':
    Image.fromarray(full(5,0,32,0,32,14,10)).resize((4096,4096),Image.LANCZOS).save(B+'/global.png')
elif which=='region':
    im=full(6,X0,X1,Y0,Y1,11,8);Image.fromarray(im).save(B+'/region.png');print(im.shape)
elif which=='masks':
    q=2;W,Hh=(X1-X0)*128,(Y1-Y0)*128;m=M(6,X0,Y0,W,Hh,q);lon=(np.arange(W)/128+X0)/64*360-180;lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(np.arange(Hh)/128+Y0)/64))))
    o=np.zeros((Hh,W,3),np.float32);land=m.mask(LAND(),(0,));V=json.load(open(B+'/vec.json'));import types
    for i,a in enumerate(conf.masks(types.SimpleNamespace(m=m,lon=lon,lat=lat,land=land,V=V,blur=gaussian_filter,poly=lambda k:m.mask([[r] for r in V['polys'][k]],(0,))))):o[...,i]=np.clip(a,0,1)
    Image.fromarray((o*255).astype(np.uint8)).save(B+'/mask_rgb.png');print('masks',o.shape,o.reshape(-1,3).mean(0))
    json.dump({'region':[X0,Y0,X1-X0,Y1-Y0],'det':{k:v[1:] for k,v in DET.items()},'nest':getattr(conf,'NEST',False)},open(B+'/conf.json','w'))
