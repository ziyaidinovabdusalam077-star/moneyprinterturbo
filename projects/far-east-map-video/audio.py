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
sec=[(0,S('b0')-1,[Dm,Bb,F_,C_],.42,2),(S('b0')-1,S('c0')-1.3,[Dm,Gm,Bb,Am],.34,1),(S('c0')-1.3,S('d0')-1.3,[Gm,Dm,Bb,C_],.38,2),(S('d0')-1.3,S('e0')-1.3,[Dm,F_,C_,Bb],.44,3),(S('e0')-1.3,S('f0')-1.3,[Gm,Bb,Dm,Am],.36,1),(S('f0')-1.3,S('g1')-1.3,[Dm,Bb,F_,C_],.46,3),(S('g1')-1.3,TM['dur'],[Bb,F_,C_,Dm],.42,2)]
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
for a,b in(('b6','c0'),('c4','d0'),('d4','e0'),('e4','f0'),('f6','g1')):
    m=(E(a)+S(b))/2;fx(whoosh(1.5),m-1.55,.42,-.3);fx(boom(),m-.95,.30);fx(whoosh(1.4,2200,260),m+.3,.34,.3)
fx(boom(),E('a5')+.75,.5);fx(whoosh(2.4),S('a2')+.2,.3);fx(whoosh(1.8),E('a5')-.2,.3)
fx(whoosh(3.6,200,1500),w('b1','follow'),.32);fx(whoosh(2.2,1500,250),E('b1')-2.6,.22);fx(whoosh(2.6),S('b2')+1.1,.24)
fx(whoosh(1.7,120,900),S('c2')-.3,.42);fx(whoosh(1.5,900,120),E('c3')-.3,.36);fx(boom(),w('e3','collapsed')-.05,.4)
for q in(w('d2','magadan')-1.6,S('d4')+.1,w('e1','vladivostok')-.8,S('f2')+.1,S('f3')+.1,S('f4')+.2,S('f5')+.2,S('f6')+.3,S('e2')+.8):fx(whoosh(1.7),q,.17)
for i in range(9):fx(boom()[:int(.3*SR)],S('c3')+1.6+i*.13,.10)
for q in[w('a3','almost'),w('a3','seventh'),w('a4','less'),w('a4','new'),w('b2','nine'),w('b2','twelve'),w('d1','six'),w('d1','london'),w('d1','nine'),w('e2','higher'),w('e2','longer'),w('e2','earlier'),w('e4','quarter'),w('e4','magadan'),w('e4','chukotka'),w('g2','cold'),w('g2','frozen'),w('g2','distance'),w('g1','hundred'),w('g1','two')]:fx(tick(),q-.05,.09)
# dots flooding in
t0=S('f3')+1
for i in range(150):fx(tick(),t0+4.2*i/150,.018+.02*rng.random(),rng.uniform(-.8,.8))
# winter wind
a,b=w('b4','pours')-1,S('c0')-1.6;n=int((b-a)*SR);t=np.arange(n)/SR
for p in(-.8,.8):
    x=rng.standard_normal(n);g=.5+.5*np.sin(t*.9+p*2)*np.sin(t*.37+1);y=bp(x,280,620)*g+bp(x,700,1100)*(1-g)*.5;put(bus,y*np.minimum(1,t/2)*np.clip((b-a-t)/2,0,1),a,.10,p)
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
