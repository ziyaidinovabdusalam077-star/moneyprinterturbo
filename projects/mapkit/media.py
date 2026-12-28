"""Files listed in $PROJ/media_sources.json (downloaded to $SRC) -> build/media: resized photos, clip frames, media.json with credits.
A clip entry has "clip": [start s, duration s] and optional "vf" (extra ffmpeg filter, e.g. a crop)."""
import json,os,subprocess
from PIL import Image,ImageOps,ImageFilter
from concurrent.futures import ThreadPoolExecutor
Image.MAX_IMAGE_PIXELS=None
P=os.environ['PROJ'];B=os.environ['BUILD']+'/media';SRC=os.environ['SRC'];os.makedirs(B,exist_ok=True)
M=json.load(open(P+'/media_sources.json'));USED=open(P+'/web/scenes.js').read() if os.path.exists(P+'/web/scenes.js') else None
if USED:M={k:v for k,v in M.items() if f"'{k}'" in USED}
out={'photos':{},'clips':{}}
for f in sorted(os.listdir(B)):
    if f.startswith('sat_'):out['photos'][f[:-4]]={'f':f,'by':'Copernicus Sentinel-2','lic':'open data'}
def one(kv):
    k,m=kv;c=dict(by=m['by'].split('\n')[0].strip(),lic=m['lic'],via=m.get('via','Flickr'));s=f'{SRC}/{k}.{m["ext"]}'
    if 'clip' in m:
        o=f'{B}/{k}';os.makedirs(o,exist_ok=True)
        if not os.path.exists(o+'/0001.jpg'):subprocess.run(['ffmpeg','-y','-v','error','-ss',str(m['clip'][0]),'-t',str(m['clip'][1]),'-i',s,'-vf',(m['vf']+',' if m.get('vf') else '')+'fps=30,hqdn3d=2,scale=1600:-2:flags=lanczos,unsharp=5:5:.5,noise=alls=4:allf=t','-q:v','4',o+'/%04d.jpg'],check=True)
        return 'clips',k,{'n':len(os.listdir(o)),'clip':1,**c}
    p=f'{B}/{k}.jpg'
    if not os.path.exists(p):
        im=ImageOps.exif_transpose(Image.open(s)).convert('RGB')
        if m.get('crop'):w,h=im.size;a=m['crop'];im=im.crop((int(a[0]*w),int(a[1]*h),int(a[2]*w),int(a[3]*h)))
        im.thumbnail((2300,2300))
        if im.width<1500:im=im.resize((1920,round(im.height*1920/im.width)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,50,2))
        im.save(p,quality=92)
    return 'photos',k,{'f':k+'.jpg',**c}
with ThreadPoolExecutor(4) as e:
    for a,k,v in e.map(one,M.items()):out[a][k]=v
json.dump(out,open(os.environ['BUILD']+'/media.json','w'),indent=1);print(len(out['photos']),'photos',{k:v['n'] for k,v in out['clips'].items()})
