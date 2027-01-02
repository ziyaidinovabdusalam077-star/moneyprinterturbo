"""map.py <work dir with h6.npy h7.npy NE1_HR_LC.tif> : satellite-like textures in web Mercator (Natural Earth land cover + Terrarium relief)"""
import sys,math,numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import map_coordinates,gaussian_filter,zoom
Image.MAX_IMAGE_PIXELS=None;W=sys.argv[1];A=sys.argv[2];Z=int(sys.argv[3])
src=np.memmap(W+'/ne.raw',dtype='u1',mode='r',shape=(10800,21600,3))
h=np.load(f'{W}/h{Z}.npy');x0,y0,x1,y1=map(int,open(f'{W}/h{Z}.txt').read().split());n=2**Z;H_,W_=h.shape
lon=(x0+(np.arange(W_)+.5)/256)/n*360-180;lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(y0+(np.arange(H_)+.5)/256)/n))))
px=(lon+180)*60-.5;py=(90-lat)*60-.5;a,b=int(py.min())-3,int(py.max())+4;c,d=int(px.min())-3,int(px.max())+4
s=np.asarray(src[a:b,c:d]).astype('f4');C=np.stack([map_coordinates(gaussian_filter(s[...,i],.8),np.meshgrid(py-a,px-c,indexing='ij'),order=1) for i in range(3)],-1)
res=156543/n*2*np.cos(np.radians(lat))[:,None]/2;hh=np.maximum(h,0)
def sh(q,k):
    gy,gx=np.gradient(q);gx=gx/res*k;gy=gy/res*k;return (-gx*.68-gy*.58+.5)/np.sqrt(1+gx*gx+gy*gy)/.5
S=.62*sh(hh,5)+.38*sh(gaussian_filter(hh,5),9);S=np.clip(S,.25,1.9)[...,None]
C/=255;g=C.mean(-1,keepdims=True);C=g+(C-g)*1.15;L=np.clip(C,0,1)**2.1*np.array([.74,.66,.52])*(.25+.78*S)
sn=np.clip((h-4700-np.abs(lat)[:,None]*-0)/700,0,1)*.55+np.clip((h-(5200-np.abs(lat)[:,None]*88))/500,0,1)*(np.abs(lat)[:,None]>32)*.7;sn=np.clip(sn,0,.85)[...,None];L=L*(1-sn)+sn*np.array([.86,.91,.95])*(.3+.66*S)
dp=np.clip(-gaussian_filter(h,1.2),0,7000);O=np.stack([np.interp(dp,[0,60,250,1500,4000,7000],v) for v in([.16,.10,.06,.035,.02,.012],[.44,.35,.24,.15,.10,.06],[.49,.42,.33,.24,.18,.12])],-1);O*=(.86+.14*np.clip(sh(np.minimum(h,0),3),.3,1.8))[...,None]
ld=Image.new('L',(W_,H_),0)
import json
from PIL import ImageDraw
X=lambda lo:((lo+180)/360*n-x0)*256
Y=lambda la:((1-math.asinh(math.tan(math.radians(max(-85,min(85,la)))))/math.pi)/2*n-y0)*256
dr=ImageDraw.Draw(ld)
def rings(f):
    t=f['geometry'];return t['coordinates'] if t['type']=='MultiPolygon' else [t['coordinates']]
for f in json.load(open(W+'/../data/ne_10m_land.geojson'))['features']:
    for p in rings(f):
        if min(q[0] for q in p[0])>-25 or max(q[0] for q in p[0])<-175:continue
        dr.polygon([(X(q[0]),Y(q[1])) for q in p[0]],fill=255)
for f in json.load(open(W+'/../data/ne_10m_lakes.geojson'))['features']:
    for p in rings(f):
        if min(q[0] for q in p[0])<-25:dr.polygon([(X(q[0]),Y(q[1])) for q in p[0]],fill=0)
m=np.asarray(ld.filter(ImageFilter.GaussianBlur(.7))).astype('f4')[...,None]/255
gl=np.asarray(ld.filter(ImageFilter.GaussianBlur(9))).astype('f4')[...,None]/255;O=O+np.array([.05,.17,.17])*gl
o=np.clip(L*m+O*(1-m),0,1)
Image.fromarray((o*255).astype('u1')).save(f'{A}/map{Z}.jpg',quality=90);json.dump([x0*256/n/256*360-180,x1/n*360-180,y0/n,y1/n,W_,H_],open(f'{A}/map{Z}.json','w'));print(Z,W_,H_)
