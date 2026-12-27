"""Downloaded files ($SRC, listed in media_sources.json) -> build/media: resized photos, clip frames, media.json with credits."""
import json,os,subprocess,sys
from PIL import Image,ImageOps
Image.MAX_IMAGE_PIXELS=None
B=os.environ['BUILD']+'/media';SRC=os.environ['SRC'];os.makedirs(B,exist_ok=True)
M={}
HERE=os.path.dirname(os.path.abspath(__file__));M=json.load(open(HERE+'/media_sources.json'))
USED=open(os.path.dirname(os.path.abspath(__file__))+'/web/scenes.js').read()
M={k:v for k,v in M.items() if f"'{k}'" in USED or v['ext']=='mp4'}
out={'photos':{},'clips':{}}
for f in sorted(os.listdir(B)):
    if f.startswith('sat_'):out['photos'][f[:-4]]={'f':f,'by':'Copernicus Sentinel-2','lic':'open data'}
CLIPS={'ccalv':('calving',[5.2,26])} # captions burnt into the lower third are cropped away
for k,m in M.items():
    by=m['by'].split('\n')[0].strip();lic=m['lic'].replace('Copyrighted free use','free use')
    if m['ext'].lower() in('webm','ogv','mp4'):
        for c,(src,(ss,d)) in CLIPS.items():
            if src!=k:continue
            o=f'{B}/{c}';os.makedirs(o,exist_ok=True)
            if not os.path.exists(o+'/0001.jpg'):subprocess.run(['ffmpeg','-y','-v','error','-ss',str(ss),'-t',str(d),'-i',f'{SRC}/{k}.{m["ext"]}','-vf','crop=iw:ih*.7:0:0,fps=30,hqdn3d=3,scale=1600:-2:flags=lanczos,unsharp=5:5:.5,noise=alls=5:allf=t','-q:v','4',o+'/%04d.jpg'],check=True)
            out['clips'][c]={'n':len(os.listdir(o)),'by':by,'lic':lic,'clip':1,'via':m.get('via','Flickr')}
        continue
    p=f'{B}/{k}.jpg'
    if not os.path.exists(p):
        im=ImageOps.exif_transpose(Image.open(f'{SRC}/{k}.{m["ext"]}')).convert('RGB');im.thumbnail((2300,2300));im.save(p,quality=92)
    out['photos'][k]={'f':k+'.jpg','by':by,'lic':lic,'via':m.get('via','Flickr')}
json.dump(out,open(os.environ['BUILD']+'/media.json','w'),indent=1);print(list(out['photos']),out['clips'])
