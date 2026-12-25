"""Downloaded files ($SRC with meta.json) -> build/media: resized photos, clip frames, media.json with credits."""
import json,os,subprocess,sys
from PIL import Image,ImageOps
Image.MAX_IMAGE_PIXELS=None
B=os.environ['BUILD']+'/media';SRC=os.environ['SRC'];os.makedirs(B,exist_ok=True)
M={}
for n in('meta.json','flickr.json'):
    if os.path.exists(f'{SRC}/{n}'):M.update(json.load(open(f'{SRC}/{n}')))
USED=open(os.path.dirname(os.path.abspath(__file__))+'/web/scenes.js').read()
M={k:v for k,v in M.items() if f"'{k}'" in USED or k in('vid2','fnight','fhigh')}
out={'photos':{},'clips':{}}
for f in sorted(os.listdir(B)):
    if f[:3] in('kk_','sk_') and f.endswith('.jpg'):out['photos'][f[:-4]]={'f':f,'by':'Copernicus Sentinel-2','lic':'open data'}
CLIPS={'cnight':('fnight',[35.6,7]),'chigh':('fhigh',[3,20]),'vid1':('vid1',json.loads(os.environ.get('V1','[270,7]'))),'vid3':('vid2',json.loads(os.environ.get('V3','[30,14]')))}
NAME={'vid1':'AlwaysJay','vid2':'AlwaysJay','ya1':'city Yatai'}
for k,m in M.items():
    by=NAME.get(k,m['by']).split('\n')[0].strip();lic=m['lic'].replace('Copyrighted free use','free use')
    if m['ext'].lower() in('webm','ogv','mp4'):
        for c,(src,(ss,d)) in CLIPS.items():
            if src!=k:continue
            o=f'{B}/{c}';os.makedirs(o,exist_ok=True)
            if not os.path.exists(o+'/0001.jpg'):subprocess.run(['ffmpeg','-y','-v','error','-ss',str(ss),'-t',str(d),'-i',f'{SRC}/{k}.{m["ext"]}','-vf','fps=30,hqdn3d=3,scale=1600:-2:flags=lanczos,unsharp=5:5:.5,noise=alls=5:allf=t','-q:v','4',o+'/%04d.jpg'],check=True)
            out['clips'][c]={'n':len(os.listdir(o)),'by':by,'lic':lic,'clip':1,'via':m.get('via','Wikimedia Commons')}
        continue
    p=f'{B}/{k}.jpg'
    if not os.path.exists(p):
        im=ImageOps.exif_transpose(Image.open(f'{SRC}/{k}.{m["ext"]}')).convert('RGB');im.thumbnail((2300,2300));im.save(p,quality=92)
    out['photos'][k]={'f':k+'.jpg','by':by,'lic':lic,'via':m.get('via','Wikimedia Commons')}
json.dump(out,open(os.environ['BUILD']+'/media.json','w'),indent=1);print(list(out['photos']),out['clips'])
