# desk/fit.py <film>: makes dur in timing.json a whole number of frames just after the voice, prints every word with its time
import json,re,math,sys,os
p=os.path.dirname(os.path.abspath(__file__))+'/../'+sys.argv[1]+'/timing.json';s=open(p).read();T=json.loads(s);k=list(T['seg'])[-1]
d=math.ceil((T['seg'][k]['t1']+.12)*30)/30;open(p,'w').write(re.sub(r'"dur": [\d.]+','"dur": %.15f'%d,s,count=1));print('dur',d)
for k,v in T['seg'].items():print(k,v['t0'],v['t1'],' '.join(f'{a}@{b:.2f}' for a,b,c in v['w']))
