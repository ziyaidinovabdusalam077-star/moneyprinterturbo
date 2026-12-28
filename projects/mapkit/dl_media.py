"""Photos and clips listed in $PROJ/media_sources.json (open licences, credited on screen) -> $SRC"""
import json,os,time,urllib.request
SRC=os.environ['SRC'];os.makedirs(SRC,exist_ok=True)
for k,m in json.load(open(os.environ['PROJ']+'/media_sources.json')).items():
    p=f'{SRC}/{k}.{m["ext"]}'
    if os.path.exists(p):continue
    for u in[m['url'],m.get('alt')]:
        if not u:continue
        try:open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'MapDocResearch/1.0'}),timeout=60).read());break
        except Exception as e:print(k,e)
    time.sleep(.3)
