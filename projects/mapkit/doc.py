"""doc.py "Title" -> $PROJ/SCRIPT.md and README.md; prints chapters and credits for the description"""
import json,os,sys,re
P=os.environ['PROJ'];B=os.environ['BUILD'];T=sys.argv[1]
s=json.load(open(P+'/script.json'))['segments'];e=json.load(open(B+'/events.json'));tm=json.load(open(B+'/timing.json'));m=json.load(open(P+'/media_sources.json'));js=open(P+'/web/scenes.js').read()
C=re.findall(r"after:'(\w+)',before:'(\w+)',s:'([^']+)'",js);mm=lambda t:f'{int(t)//60}:{int(t)%60:02d}';dur=tm['dur']
one='b1' not in {c[1] for c in C};ch=[(0,'Hook')]+([(tm['seg']['b1']['t0'],'Chapter one')] if one else [])+[(t,c[2].capitalize()) for t,c in zip(e['cards'],C)]
cr=[(k,v) for k,v in m.items() if f"'{k}'" in js];n=sum('clip' in v for k,v in cr)
o=[f'# {T}\n',f'1920x1080, 30 fps, {mm(dur)}. Voice: en-US-AndrewMultilingualNeural (synthetic).\n'];b={c[1]:c[2].capitalize() for c in C};b['a1']='Hook';b.setdefault('b1','Chapter one')
for x in s:
    if x['id'] in b:o.append('## '+b[x['id']]+'\n')
    o.append((f"**{x['who']}:** " if x.get('who','N')!='N' else '')+x['text']+'\n')
L=[f"{v['title'].strip()[:60]} — {v['by']}, {v['lic']}, {v['page']}" for k,v in cr]
o+=['## Chapters\n']+[f'- {mm(t)} {c}' for t,c in ch]+['\n## Photos and clips\n']+['- '+l for l in L];open(P+'/SCRIPT.md','w').write('\n'.join(o)+'\n')
open(P+'/README.md','w').write(f"# {T}\n\nMap video, {mm(dur)}, {len(cr)-n} photos and {n} clips. Content only: the engine is in `../mapkit`.\n\nBuild: `PROJ=$PWD ../mapkit/build.sh <work-dir>`.\n\n`SCRIPT.md` has the narration, chapters and media credits. Edit the narration in `mk.py`, then run it to refresh `script.json`.\n")
print('\n'.join(f'{mm(t)} {c}' for t,c in ch));print(len(cr)-n,'photos',n,'clips');by={}
for k,v in cr:by.setdefault((v['via'],v['by'],v['lic']),[]).append(k)
print('; '.join(f'{a} ({l}, {via})' for via,a,l in by))
