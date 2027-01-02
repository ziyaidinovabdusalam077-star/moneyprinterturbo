"""script.json -> build/voice.wav, build/timing.json, .srt. Other speakers: "who" in a segment, "cast":{"<who>":{"voice","rate","pitch"}}"""
import edge_tts,asyncio,os,json,subprocess,re,sys
import numpy as np, soundfile as sf
H=os.environ['PROJ'];B=os.environ['BUILD'];os.makedirs(B+'/tts',exist_ok=True)
D=json.load(open(H+'/script.json'));SR=48000;LEAD=float(os.environ.get('LEAD',1.2));RATE=os.environ.get('RATE','-3%')
async def one(s,sem):
    f=f"{B}/tts/{s['id']}";c=D.get('cast',{}).get(s.get('who'),{});vo=c.get('voice',D['voice']);rt=c.get('rate',RATE);pi=c.get('pitch','+0Hz');key=vo+s['text']+(rt+pi if c else '')
    if os.path.exists(f+'.json') and json.load(open(f+'.json'))['key']==key:return
    async with sem:
        for k in range(10):
            try:
                a=b'';w=[]
                async for x in edge_tts.Communicate(s['text'],vo,rate=rt,pitch=pi,boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')).stream():
                    if x['type']=='audio':a+=x['data']
                    else:w.append([x['text'],x['offset']/1e7,(x['offset']+x['duration'])/1e7])
                open(f+'.mp3','wb').write(a);json.dump({'key':key,'w':w},open(f+'.json','w'));return
            except Exception as e: print("retry",s["id"]);await asyncio.sleep(1.5*(k+1))
        raise SystemExit('tts failed '+s['id'])
async def go():
    sem=asyncio.Semaphore(2);await asyncio.gather(*[one(s,sem) for s in D['segments']])
asyncio.run(go())
t=LEAD;out=[];T={};srt=[]
def ts(x):return '%02d:%02d:%02d,%03d'%(x//3600,x//60%60,x%60,round(x%1*1000)%1000)
for s in D['segments']:
    f=f"{B}/tts/{s['id']}";subprocess.run(['ffmpeg','-y','-v','error','-i',f+'.mp3','-ar',str(SR),'-ac','1',f+'.wav'],check=True)
    a,_=sf.read(f+'.wav');nz=np.where(abs(a)>0.004)[0];i0=max(0,nz[0]-int(.03*SR));i1=min(len(a),nz[-1]+int(.12*SR));a=a[i0:i1]
    w=[[x[0],round(t+x[1]-i0/SR,3),round(t+x[2]-i0/SR,3)] for x in json.load(open(f+'.json'))['w']]
    d=len(a)/SR;T[s['id']]={'t0':round(t,3),'t1':round(t+d,3),'w':w};out.append((t,a))
    # subtitles: map original tokens (with punctuation) onto word timings by char proportion
    tok=s['text'].split();n=sum(map(len,tok));cum=0;pos=[]
    for k in tok:pos.append(cum/n);cum+=len(k)
    ws=[(x[1]-t)/d for x in w];wc=np.cumsum([0]+[len(x[0]) for x in w]);wc=wc/wc[-1]
    st=np.interp(pos,wc[:-1],ws) if len(ws)>1 else [0]*len(tok)
    line=[];ls=None
    for i,k in enumerate(tok):
        if ls is None:ls=t+st[i]*d
        line.append(k);L=len(' '.join(line))
        if i==len(tok)-1 or L>62 or (L>24 and k[-1] in '.,:?') or (k[-1] in '.?' and L>12):
            e=t+d if i==len(tok)-1 else t+st[i+1]*d
            srt.append((ls,e,' '.join(line)));line=[];ls=None
    t+=d+s['gap']
A=np.zeros(int(t*SR)+SR)
for q,a in out:i=int(q*SR);A[i:i+len(a)]+=a
A=A[:int(t*SR)]
sf.write(B+'/voice.wav',A,SR);json.dump({'dur':t,'seg':T},open(B+'/timing.json','w'),indent=0)
open(H+'/subtitles.srt','w').write('\n'.join(f"{i+1}\n{ts(a)} --> {ts(b)}\n{x}\n" for i,(a,b,x) in enumerate(srt)))
for k,v in T.items():print(k,v['t0'],v['t1'])
print('dur',t)
