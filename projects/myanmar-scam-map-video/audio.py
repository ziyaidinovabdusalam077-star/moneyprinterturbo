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
CARD=[(E(a)+S(b))/2 for a,b in(('b4','c1'),('c6','d1'),('d5','e1'),('e5','f1'),('f6','g1'))];C1,C2,C3,C4,C5=CARD
Eb=[39,51,55,58,63,67]
sec=[(0,S('a3')-.4,[Dm,Dm,Bb,Gm],.40,3),(S('a3')-.4,S('a5')-.3,[Gm,Eb,Dm,Dm],.36,1),(S('a5')-.3,S('b0')-.6,[Dm,Bb,Gm,Dm],.44,3),(S('b0')-.6,S('b4')-.3,[Bb,F_,Gm,Dm],.34,2),(S('b4')-.3,C1,[Dm,Bb,Gm,C_],.40,3),
(C1,S('c3')-.3,[Dm,Dm,Bb,Gm],.38,3),(S('c3')-.3,S('c4')-.3,[Gm,Eb,Dm,Dm],.32,1),(S('c4')-.3,S('c6')-.3,[Dm,Bb,Gm,C_],.38,2),(S('c6')-.3,C2,[Bb,Gm,Dm,Dm],.32,1),
(C2,S('d3')-.3,[Dm,Eb,Dm,Gm],.38,2),(S('d3')-.3,C3,[Dm,Eb,Gm,Dm],.32,1),(C3,S('e4')-.3,[Gm,Dm,Bb,Am],.40,2),(S('e4')-.3,S('e5')-.3,[Bb,F_,C_,Dm],.42,2),(S('e5')-.3,C4,[Dm,Bb,Gm,Dm],.32,1),
(C4,S('f3')-.3,[Dm,Bb,Gm,C_],.42,3),(S('f3')-.3,S('f5')-.3,[Bb,F_,Gm,Dm],.40,2),(S('f5')-.3,C5,[Dm,Eb,Gm,Dm],.36,1),(C5,S('gx')-.3,[Bb,F_,C_,Dm],.42,2),(S('gx')-.3,S('g3')-.3,[Gm,Eb,Dm,Dm],.32,1),(S('g3')-.3,TM['dur'],[Bb,F_,C_,Dm],.42,2)]
BT=60/76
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
for m in CARD:fx(whoosh(1.5),m-1.55,.42,-.3);fx(boom(),m-.95,.32);fx(whoosh(1.4,2200,260),m+.3,.34,.3)
def stamp():
    t=np.arange(int(.9*SR))/SR;return np.sin(2*np.pi*(62*t+30*(1-np.exp(-t*30))/30*8))*np.exp(-t*9)*1.1+lp(rng.standard_normal(len(t)),1500)*np.exp(-t*34)*1.3
def ping(a=88,b=95):
    t=np.arange(int(.7*SR))/SR;q=np.maximum(t-.09,0);return np.sin(2*np.pi*f(a)*t)*np.exp(-t*16)+(t>.09)*np.sin(2*np.pi*f(b)*q)*np.exp(-q*11)
def key():
    n=int(.05*SR);t=np.arange(n)/SR;c=rng.uniform(1400,3400);return bp(rng.standard_normal(n),c*.6,c*1.5)*np.exp(-t*rng.uniform(90,170))+.6*np.sin(2*np.pi*rng.uniform(160,240)*t)*np.exp(-t*110)
def typing(a,b,g,rate=17):
    t=a
    while t<b:
        e=min(1,(t-a)/.8,(b-t)/.8);put(bus,key(),t,g*e*rng.uniform(.4,1.1),rng.uniform(-.9,.9));t+=rng.exponential(1/rate)
def noise(a,b,g,f0,f1,mod=None):
    n=int((b-a)*SR);t=np.arange(n)/SR
    for p in(-.8,.8):put(bus,bp(rng.standard_normal(n),f0,f1)*(mod(t+p) if mod else 1)*np.minimum(1,t/1.0)*np.clip((b-a-t)/1.0,0,1),a,g,p)
def engine(a,b,g):noise(a,b,g,45,150,lambda t:.75+.25*np.sin(t*1.7));noise(a,b,g*.35,400,1400,lambda t:.6+.4*np.sin(t*.8))
river=lambda a,b,g:(noise(a,b,g,350,1300,lambda t:.6+.4*np.sin(t*1.9)*np.sin(t*.73)),noise(a,b,g*.4,1800,4500,lambda t:.5+.5*np.sin(t*2.7)))
def flat():  # line goes dead
    t=np.arange(int(1.4*SR))/SR;return np.sin(2*np.pi*440*t)*np.minimum(1,t/.01)*np.clip((1.4-t)/.05,0,1)
def powerdown():
    t=np.arange(int(1.8*SR))/SR;fr=50+230*np.exp(-t*2.6);return (np.sin(2*np.pi*np.cumsum(fr)/SR)+.4*np.sin(4*np.pi*np.cumsum(fr)/SR))*np.exp(-t*1.4)
def blast():
    t=np.arange(int(2.4*SR))/SR;return lp(rng.standard_normal(len(t)),300)*np.exp(-t*2.6)*2.6+np.sin(2*np.pi*42*t)*np.exp(-t*3)
# A hook
engine(3.2,w('a1','phone')+.2,.10);d0=w('a1','phone')+.3;fx(flat(),d0,.05);fx(boom(),d0+.25,.5);fx(whoosh(2.2,900,90),d0-.1,.36)
fx(whoosh(1.8),w('a2','different')-.7,.34)
for i in range(3):fx(stamp(),w('a2','three')-.3+.42*i,.62)
typing(S('a3')+.2,S('a4')+.2,.10);fx(boom(),w('a3','pretend')-.1,.3)
for q in(w('a4','one')+.2,w('a4','2021')-.25,w('a4','2023')-.25,w('a4','2025')-.25):fx(stamp(),q,.34);fx(whoosh(1.0),q-.5,.24)
fx(whoosh(2.2),S('a5')-.4,.36);fx(whoosh(1.8),E('a5')-.6,.36);fx(boom(),E('a5')+.5,.6)
# B recruitment
for q in(w('b1','message')-.2,w('b1','film')-.2,w('b1','film')+.6,w('b1','name')-.2,w('b1','name')+2.6):fx(ping(),q,.10)
fx(stamp(),w('b1','nothing')-.1,.55);fx(stamp(),w('b2','gets')-.05,.45);fx(whoosh(1.6,120,900),w('b2','grabs')-.9,.34)
for c in('translator','programmer','customer'):fx(whoosh(1.0),w('b3',c)-.6,.28)
for c in('china','india','kenya','ethiopia','philippines','brazil'):fx(whoosh(1.4,300,1800),w('b4',c)-.4,.22)
fx(boom(),w('b4','door')-.1,.34)
# C road and river
engine(C1+.5,S('c2')+.8,.12);engine(w('c2','pickup')-.3,E('c2')+.3,.13);river(S('c3')+.2,w('c3','armed')+.3,.10);fx(boom(),w('c3','myanmar')-.15,.65);fx(stamp(),w('c3','armed')-.2,.36)
river(w('c4','middle')-.3,S('c5')+.2,.09);fx(stamp(),w('c4','stops')-.35,.55)
for c in('north','east','casino'):fx(whoosh(1.4,300,1800),w('c5',c)-.5,.26)
river(w('c6','jumped')-.6,C2,.13);fx(whoosh(1.5,900,120),w('c6','jumped')-.4,.36);fx(boom(),w('c6','boy')+.7,.4)
# D inside
for c in('passport','phone','script','new'):fx(whoosh(.9),w('d1',c)-.6,.28)
typing(w('d1','phone'),w('d3','nineteen')-.8,.075);
for q in(w('d2','hello')-.2,w('d2','answers')-.3,w('d2','weeks')-.2,w('d2','day')-.6,w('d2','day')+.3,w('d2','investment')-.7,w('d2','looks')-.1,w('d2','gone')-.2,w('d2','gone')+.5):fx(ping(),q,.09)
fx(stamp(),w('d2','fake')-.05,.5);fx(powerdown(),w('d2','gone')-.35,.18);fx(stamp(),w('d3','nine',1)-.5,.4)
for c in('food','solitary','beaten'):fx(boom(),w('dx',c)-.25,.3)
fx(boom(),w('d4','electric')-.3,.42);noise(S('dx')-.2,S('d5'),.05,40,170,lambda t:.6+.4*np.sin(t*.9));fx(whoosh(1.4,200,1400),w('d5','hundred')-.6,.34);fx(boom(),w('d5','not')-.15,.45)
# E price
for q in(w('e1','twelve')-.3,w('e2','sixteen')-.3,w('e2','eighteen')-.35):fx(whoosh(.9),q-.4,.3);fx(stamp(),q+.25,.5)
fx(ping(),w('e3','telegram')-1,.10);fx(ping(),w('e3','telegram')-.5,.10);fx(whoosh(1.8,200,1800),w('e4','got')-.6,.3)
for i in range(200):fx(tick(),w('e4','rescue')-.4+i*.008,.018,rng.uniform(-.8,.8))
river(w('e5','sold')-.2,w('e5','boats')+.2,.10);typing(w('e5','boats')-.2,C4,.10);fx(stamp(),w('e5','trick')-.2,.36)
# F city
fx(stamp(),w('f1','fifteen')-.2,.36);fx(stamp(),w('f1','notorious')-.05,.55);fx(whoosh(1.8,300,1800),S('f2')-.2,.36)
fx(powerdown(),w('f3','electricity')-.2,.42);noise(w('f3','generators')-.2,S('f4')+.1,.07,60,210,lambda t:.8+.2*np.sin(t*50));fx(boom(),w('f3','seven')-.4,.3)
fx(whoosh(1.8,200,1200),w('f4','fifteen')-.6,.34)
for i in range(9):fx(blast(),w('f4','buildings')+.3+.22*i,.15+.13*rng.random(),rng.uniform(-.5,.5))
fx(stamp(),w('f5','fourteen')-.2,.4);engine(w('f5','moved')-.6,E('f5')+.3,.10);fx(boom(),w('f6','wang')-.3,.55)
# G home
for i in range(24):fx(ping(rng.integers(86,98),rng.integers(90,102)),w('g1','viral')-.1+2.4*rng.random()**.7,.035,rng.uniform(-.8,.8))
fx(boom(),w('g1','let')-.3,.36);fx(whoosh(1.6),S('g2')-.3,.3);fx(whoosh(2.4,200,1200),w('g2','list')-.7,.32)
for i in range(110):fx(tick(),w('g2','list')-.2+i*.07,.02,rng.uniform(-.5,.5))
for c in('disbelief','stigma','punishment'):fx(boom(),w('gx',c)-.25,.28)
fx(stamp(),w('g3','seventeen')-.2,.36);engine(S('g4'),S('g5'),.07)
for c in('good','ticket','driver','town'):fx(stamp(),w('g4',c)-.35,.3)
fx(ping(),w('g5','message')-.6,.12);typing(w('g5','remember')-.4,E('g5')+1.2,.08);fx(boom(),E('g5')+.9,.35)
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
