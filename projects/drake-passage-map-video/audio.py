"""Original synthesised score + sound effects, mixed under the narration."""
import numpy as np,soundfile as sf,json,os,re
from scipy.signal import fftconvolve,butter,sosfilt
B=os.environ['BUILD'];SR=48000;TM=json.load(open(B+'/timing.json'));T=TM['seg'];N=int(TM['dur']*SR);rng=np.random.default_rng(3)
S=lambda k:T[k]['t0'];E=lambda k:T[k]['t1']
nm=lambda s:re.sub('[^a-z0-9-]','',s.lower())
def w(k,x,n=0):return [q[1] for q in T[k]['w'] if nm(q[0]).startswith(x)][n]
f=lambda m:440*2**((m-69)/12)
def lp(x,c,o=2):return sosfilt(butter(o,c,'low',fs=SR,output='sos'),x)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
bus=np.zeros((2,N+SR*8));wet=np.zeros_like(bus)
def put(b,x,t,g=1,pan=0):
    i=int(t*SR);n=min(len(x),b.shape[1]-i)
    if i<0 or n<=0:return
    b[0,i:i+n]+=x[:n]*g*np.sqrt((1-pan)/2);b[1,i:i+n]+=x[:n]*g*np.sqrt((1+pan)/2)
def pad(m,d,br):
    n=int((d+4)*SR);t=np.arange(n)/SR;o=[]
    for det in(-.07,.07):
        x=0;p0=rng.random()*6
        for h in range(1,9):x=x+np.sin(2*np.pi*f(m+det)*h*t+p0*h+.4*np.sin(t*.7+h))*(br**h)/h
        o.append(x)
    e=np.minimum(1,t/3)*np.clip((d+4-t)/4,0,1);e=e*e*(3-2*e);return o[0]*e,o[1]*e
def pluck(m,g=1,dec=1.6):
    t=np.arange(int(dec*3*SR))/SR;return g*np.exp(-t/dec*2)*(np.sin(2*np.pi*f(m)*t)+.35*np.sin(4*np.pi*f(m)*t)*np.exp(-t*3)+.12*np.sin(6.01*np.pi*f(m)*t)*np.exp(-t*6))*np.minimum(1,t/.006)
Dm=[38,50,57,62,65,69];Bb=[34,46,53,62,65,70];F_=[41,53,57,60,65,69];C_=[36,48,55,60,64,67];Gm=[31,43,55,58,62,67];Am=[33,45,52,60,64,69];D_=[38,50,57,62,66,69]
sec=[(0,S('a3')-.5,[Dm,Bb,Gm,Dm],.40,1),(S('a3')-.5,S('b0')-1,[Dm,Bb,F_,C_],.42,2),(S('b0')-1,S('c0')-1.3,[Gm,Dm,Bb,Am],.38,2),(S('c0')-1.3,S('d0')-1.3,[Bb,F_,Gm,Dm],.38,2),(S('d0')-1.3,S('e0')-1.3,[Dm,Bb,Gm,C_],.44,3),(S('e0')-1.3,S('f0')-1.3,[Dm,Am,Bb,C_],.40,2),(S('f0')-1.3,S('f5')-.3,[Dm,Gm,Dm,Am],.34,1),(S('f5')-.3,S('g1')-1.3,[Bb,Gm,Dm,C_],.42,2),(S('g1')-1.3,TM['dur'],[Bb,F_,C_,Dm],.42,2)]
BT=60/88
for a,b,ch,br,act in sec:
    t=a;i=0;L=BT*8*1.5
    while t<b-1:
        d=min(L,b-t);c=ch[i%4]
        for j,m in enumerate(c[1:]):
            l,r=pad(m,d,br);put(wet,l,t,.05,-.6+j*.12);put(wet,r,t,.05,.6-j*.12)
        tt=np.arange(int((d+1.5)*SR))/SR;sub=np.sin(2*np.pi*f(c[0]+(12 if c[0]<34 else 0))*tt)*np.minimum(1,tt/1.2)*np.clip((d+1.5-tt)/1.5,0,1);put(bus,sub,t,.13)
        q=0
        while q*BT/2<d:
            if act==3 or (act==2 and q%2==0) or (act==1 and q%8 in(0,3)):
                m=c[2+[0,2,1,3,2,1,3,2][q%8]%4]+12;put(wet,pluck(m,1 if q%8==0 else .6),t+q*BT/2,.045 if act==3 else .06,.5*np.sin(q*1.3))
            if act==3 and q%4==0:
                k=np.arange(int(.35*SR))/SR;put(bus,np.sin(2*np.pi*(48*k+14*(1-np.exp(-k*28))/2.8))*np.exp(-k*11),t+q*BT/2,.12)
            q+=1
        t+=d;i+=1
def whoosh(d,lo=250,hi=2600):
    n=int(d*SR);x=rng.standard_normal(n);p=np.arange(n)/n;o=np.zeros(n);K=6
    for k in range(K):
        c=lo*(hi/lo)**(k/(K-1));o+=bp(x,c*.75,c*1.35)*np.exp(-((p-(.25+.5*k/(K-1)))/.2)**2)
    return o*np.sin(np.pi*p)**1.5
def boom():
    t=np.arange(int(2.8*SR))/SR;return np.sin(2*np.pi*(38*t+26*(1-np.exp(-t*9))/9))*np.exp(-t*1.9)+lp(rng.standard_normal(len(t)),220)*np.exp(-t*7)*.8
def tick():
    t=np.arange(int(.12*SR))/SR;return np.sin(2*np.pi*1750*t)*np.exp(-t*60)
fx=lambda x,t,g,p=0:(put(bus,x,t,g*.7,p),put(wet,x,t,g*.5,p))
for a,b in(('b3','c0'),('c4','d0'),('d4','e0'),('e6','f0'),('f7','g1')):
    m=(E(a)+S(b))/2;fx(whoosh(1.5),m-1.55,.42,-.3);fx(boom(),m-.95,.30);fx(whoosh(1.4,2200,260),m+.3,.34,.3)
def stamp():
    t=np.arange(int(.9*SR))/SR;return np.sin(2*np.pi*(62*t+30*(1-np.exp(-t*30))/30*8))*np.exp(-t*9)*1.1+lp(rng.standard_normal(len(t)),1500)*np.exp(-t*34)*1.3
def crack():
    n=int(2.6*SR);t=np.arange(n)/SR;o=lp(rng.standard_normal(n),160)*np.exp(-t*1.4)*2.2
    for _ in range(26):
        i=int(rng.random()**2*1.7*SR);m=int(.09*SR);k=np.arange(m)/SR;o[i:i+m]+=bp(rng.standard_normal(m),500,5200)*np.exp(-k*rng.uniform(40,110))*rng.uniform(.4,1.6)
    return o
def bloop():
    t=np.arange(int(3.4*SR))/SR;u=t/3.4;fr=38+95*np.clip((u-.3)/.45,0,1)**2.2;ph=2*np.pi*np.cumsum(fr)/SR;return (np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph)+lp(rng.standard_normal(len(t)),200)*.5)*np.sin(np.pi*u)**1.6
v0=w('a1','vanished');fx(boom(),v0,.5);fx(whoosh(2.4,900,90),v0-.2,.4);fx(whoosh(2.2),S('a2')-.2,.34)
for q in(w('a3','ship'),w('a3','crew'),w('a3','sound')):fx(whoosh(1.2),q-.5,.34);fx(stamp(),q+.3,.2)
for q in(w('a4','fake'),w('a4','half'),w('a4','real')):fx(stamp(),q-.3,.34)
fx(whoosh(1.8),E('a4')-.2,.36);fx(boom(),E('a4')+.85,.55)
for q in(w('b1','never')+.45,w('e2','gave')+.4,w('e3','made')+.3,w('e3','disappeared')+.9,w('e6','guess')+.1,w('f2','fake')+.1,w('f4','almost')+.1,w('f6','apart')+.35,w('f7','smashed')+.5):fx(stamp(),q-.02,.5)
fx(boom(),w('f2','fake')+.1,.3);fx(boom(),w('f4','almost')+.1,.3);fx(boom(),w('f6','apart')+.35,.35)
fx(whoosh(1.6,120,900),S('c1')-.3,.4);fx(crack(),w('c2','tore')-.3,.34);fx(whoosh(1.8,900,140),w('c3','flow')-.8,.36);fx(whoosh(3.2,200,1200),w('d1','go'),.32)
fx(whoosh(1.6,120,900),w('d3','waves')-.9,.45);fx(whoosh(1.5,900,120),E('d3')-.2,.36);fx(whoosh(1.5,200,900),w('e4','threw')-.3,.4);fx(boom(),w('e4','threw')+.3,.3);fx(whoosh(1.5,200,900),w('e4','another')-.1,.36);fx(boom(),w('e5','down')+.4,.42)
for q in(S('f1')-.4,S('f3')-.6,S('f5')-.6,S('f7')-.5):fx(whoosh(1.7,120,900),q,.4)
fx(bloop(),w('f5','bloop')-2.6,.55);fx(bloop(),w('f5','animal')-.3,.28);fx(crack(),w('f6','cracking')-.4,.55);fx(boom(),w('f7','hit'),.55);fx(whoosh(1.6,1800,160),w('f7','hit')-.3,.5)
for q in(S('b0')+.1,S('b1')+.6,w('b1','strait')-.4,S('b3')+.2,w('b3','named')-.4,S('e1')+.2,S('e2')+.2,w('e2','turned')-.1,S('e3')+.1,S('e4')+.2,S('e5')+.2,S('e6')+.2,S('d4')-.1,S('g1')+.1,S('g2')+.2,w('g2','pieces')-.6,S('g4')+.3):fx(whoosh(1.7),q,.18)
for q in[w('a1','six'),w('a2','eight'),w('b1','fifteen'),w('b1','fifty'),w('b2','marigold'),w('b2','elizabeth'),w('b3','almost'),w('b3','rock'),w('c2','sixty'),w('c2','thirty'),w('c3','rivers'),w('d1','sixty'),w('d3','fifteen'),w('d4','wind'),w('d4','waves'),w('d4','current'),w('e1','two'),w('e1','wrecked'),w('e2','fought'),w('e2','one'),w('e3','dog'),w('e4','eleven'),w('e5','thirty-eight'),w('e5','never'),w('e6','eight'),w('e6','ten'),w('f2','german'),w('f2','record'),w('f2','found'),w('f2','identical'),w('f3','eighteen'),w('f3','nineteen'),w('f4','trace'),w('f7','killed'),w('g1','hundred'),w('g1','two'),w('g1','six'),w('g2','beach')]:fx(tick(),q-.05,.10)
for t0,n,L_ in((w('c3','hundred')-.2,140,1.9),(w('e1','almost')-.3,170,1.1),(S('e6')+.8,46,2.2)):
    for i in range(n):fx(tick(),t0+L_*i/n,.018+.02*rng.random(),rng.uniform(-.8,.8))
def noise(a,b,g,f0,f1,mod):
    n=int((b-a)*SR);t=np.arange(n)/SR
    for p in(-.8,.8):put(bus,bp(rng.standard_normal(n),f0,f1)*(mod(t+p) if mod else 1)*np.minimum(1,t/1.2)*np.clip((b-a-t)/1.2,0,1),a,g,p)
gust=lambda t:.55+.45*np.sin(t*.9)*np.sin(t*.37+1)
gust=lambda t:.55+.45*np.sin(t*.9)*np.sin(t*.37+1);swell=lambda t:.35+.65*np.sin(t*.55)**2
def storm(a,b,g):noise(a,b,g,180,720,gust);noise(a,b,g*.9,50,240,swell);noise(a,b,g*.32,1800,6500,None)
storm(0,S('a2')+1.6,.17);storm(w('b1','storm')-.8,S('b3')+.6,.11);storm(w('d2','squeeze')-1,w('d3','waves')-.2,.08);storm(w('d3','waves')-.8,E('d3')+.8,.20);storm(S('d4'),E('d4')+1,.09);storm(S('e1')+.3,w('e1','wrecked')+.6,.08);storm(S('e2')+.3,w('e2','turned')+.6,.11);storm(S('e4')+.5,w('e4','finally'),.12);storm(S('e5')+.4,E('e5')+.5,.08)
noise(S('f1')-.2,S('f3')-.2,.10,300,900,gust);noise(S('f3')-.4,S('f5')-.2,.09,140,480,swell);noise(S('f5')-.4,S('f7')-.2,.16,40,170,swell);storm(S('f7')-.3,E('f7')+1.3,.20);noise(w('g2','pieces'),S('g4')+1,.09,150,600,swell);storm(S('g4')+.6,TM['dur'],.09)
def creak(f0):
    n=int(1.1*SR);t=np.arange(n)/SR;fr=f0*(1+.25*np.sin(2*np.pi*t*.8));return sosfilt(butter(2,[200,1500],'band',fs=SR,output='sos'),np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR)))*np.sin(np.pi*t/1.1)**2*(.6+.4*rng.random(n))
for q in(2.0,5.2,S('f1')+1.6,S('f1')+6,S('f3')+1.4,S('f3')+5.5,S('f3')+10,S('f4')+2):fx(creak(rng.uniform(38,62)),q,.05,rng.uniform(-.5,.5))
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
