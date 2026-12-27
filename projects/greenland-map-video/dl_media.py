"""Photos and clips listed in media_sources.json (open licences, credited on screen) -> $SRC"""
import json,os,shutil,time,urllib.request
H=os.path.dirname(os.path.abspath(__file__));SRC=os.environ['SRC'];os.makedirs(SRC,exist_ok=True)
for k,m in json.load(open(H+'/media_sources.json')).items():
    p=f'{SRC}/{k}.{m["ext"]}'
    if not os.path.exists(p):
        b=urllib.request.urlopen(urllib.request.Request(m['url'],headers={'User-Agent':'MapDocResearch/1.0'}),timeout=60).read();open(p,'wb').write(b);time.sleep(1)
shutil.copy(H+'/media_sources.json',SRC+'/meta.json')
