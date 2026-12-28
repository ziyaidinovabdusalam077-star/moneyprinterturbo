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
CARD=[(E(a)+S(b))/2 for a,b in(('b5','c1'),('c7','d1'),('d7','e1'),('e6','f1'))];C1,C2,C3,C4=CARD
Eb=[39,51,55,58,63,67]
sec=[(0,S('a3')-.4,[Dm,Bb,F_,C_],.42,3),(S('a3')-.4,S('a5')-.3,[Dm,Gm,Bb,Am],.38,2),(S('a5')-.3,S('b1')-.3,[Dm,Eb,Gm,Dm],.40,2),(S('b1')-.3,S('b4')-.3,[F_,C_,Dm,Bb],.40,3),(S('b4')-.3,C1,[Bb,F_,Gm,C_],.42,3),
(C1,S('c3')-.3,[F_,C_,Dm,Bb],.44,3),(S('c3')-.3,S('c5')-.3,[Gm,Bb,Dm,Dm],.34,1),(S('c5')-.3,S('c7')-.3,[Dm,Eb,Gm,Dm],.38,2),(S('c7')-.3,C2,[Bb,F_,Gm,Dm],.36,1),
(C2,S('d3')-.3,[Dm,Bb,F_,C_],.42,3),(S('d3')-.3,S('d5')-.3,[Dm,Eb,Dm,Gm],.38,3),(S('d5')-.3,S('d7')-.3,[Gm,Bb,Dm,Am],.36,2),(S('d7')-.3,C3,[Bb,F_,C_,D_],.44,2),
(C3,S('e3')-.3,[Dm,Eb,Dm,Gm],.36,2),(S('e3')-.3,S('e5')-.3,[Dm,Bb,Gm,Am],.40,3),(S('e5')-.3,C4,[Dm,Gm,Bb,Am],.38,2),
(C4,S('g1')-.3,[F_,C_,Dm,Bb],.44,3),(S('g1')-.3,S('g3')-.3,[Dm,Bb,F_,C_],.42,3),(S('g3')-.3,TM['dur'],[Bb,F_,C_,Dm],.42,1)]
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
def wind(a,b,g):noise(a,b,g,180,620,lambda t:.55+.45*np.sin(t*.8)*np.sin(t*.37+1));noise(a,b,g*.3,900,2200,lambda t:.4+.6*np.clip(np.sin(t*.6),0,1))
def clank():
    t=np.arange(int(.8*SR))/SR;return sum(np.sin(2*np.pi*q*t)*np.exp(-t*(6+i*4))/(i+1) for i,q in enumerate((420,1130,1870,2650)))
def click():
    n=int(.09*SR);t=np.arange(n)/SR;return bp(rng.standard_normal(n),900,3200)*np.exp(-t*70)+np.roll(np.sin(2*np.pi*310*t)*np.exp(-t*90),int(.03*SR))
def train(a,b,g):
    noise(a,b,g*.6,60,260);t=a
    while t<b:
        for o in(0,.12,.42,.54):p=rng.uniform(-.4,.4);put(bus,clank(),t+o,g*.27,p);put(bus,click(),t+o,g*.9,p)
        t+=1.15
def crack():
    t=np.arange(int(1.2*SR))/SR;return bp(rng.standard_normal(len(t)),300,2600)*np.exp(-t*13)*1.6+np.sin(2*np.pi*(70*t+40*(1-np.exp(-t*20))/20))*np.exp(-t*5)
def hop(cs,seg,o=-.5,g=.26):
    for c in cs:fx(whoosh(1.1,300,1800),w(seg,c)+o,g)
def bell():
    t=np.arange(int(4*SR))/SR;return sum(np.sin(2*np.pi*392*q*t)*np.exp(-t*(.9+i*.7))*g for i,(q,g) in enumerate(((.5,.6),(1,1),(1.19,.5),(1.5,.35),(2,.4),(2.76,.2))))
def humm(a,b,g):  # low beating tone for the seiche
    n=int((b-a)*SR);t=np.arange(n)/SR;x=(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*82.4*t)+.25*np.sin(2*np.pi*110.3*t))*(.55+.45*np.sin(2.4*(t+a)))
    put(bus,x*np.minimum(1,t/.8)*np.clip((b-a-t)/.8,0,1),a,g)
# A hook
fx(whoosh(2.2),w('a1','greenland')-1.2,.3);fx(boom(),w('a1','greenland')+.3,.4)
for i in range(3):fx(stamp(),w('a1','texas')-.25+i*.22,.32)
for i in range(60):fx(tick(),w('a1','everyone')-.2+1.8*rng.random(),.04,rng.uniform(-.9,.9))
for i in range(3):fx(whoosh(1.5,300,1700),S('a2')+i*.6,.24)
fx(stamp(),w('a2','gave')-.2,.45);fx(powerdown(),w('a2','disappeared')-.3,.32)
wind(S('a3')-.2,S('a4')+.1,.12);fx(bell(),w('a3','wedding')-.4,.13);fx(powerdown(),w('a3','silence')-.7,.35);fx(boom(),w('a3','silence')-.1,.4)
fx(crack(),S('a4')-.2,.45)
for c in('chapel','cinema'):fx(clank(),w('a4',c)-.15,.12)
fx(ping(76,83),w('a4','nuclear')-.15,.2);fx(boom(),w('a4','nuclear')-.1,.4)
fx(blast(),w('a5','whole')-.4,.5);humm(w('a5','whole')-.2,S('a6'),.16);fx(stamp(),w('a5','nine')-.2,.45)
for i in range(3):fx(whoosh(.8),S('a6')-.2+i*.18,.22)
fx(stamp(),w('a6','one')-.05,.7);fx(crack(),w('a6','moving')-.1,.4);fx(boom(),E('a6')+.6,.6)
# B empty
fx(whoosh(1.4),S('b2')-.4,.3);fx(whoosh(1.7,2400,200),w('b2','real')-.4,.4);fx(stamp(),w('b2','fourteen')-.3,.55)
fx(stamp(),w('b3','fifty')-.2,.4)
for i in range(40):fx(tick(),w('b3','four')-.3+i*.03,.03,rng.uniform(-.7,.7))
fx(whoosh(1.4,120,900),w('b3','some')-.3,.3);fx(crack(),w('b3','heavy')-.1,.45);fx(boom(),w('b3','pushed')-.1,.5)
fx(whoosh(1.2),w('b4','germany')-.8,.26);fx(stamp(),w('b4','not')-.2,.65)
for c in('boat','plane','dog'):fx(whoosh(.8),w('b4',c)-.6,.26)
fx(whoosh(1.6),w('b5','nuuk')-.6,.3);wind(w('b5','rest')-.4,C1,.13)
# C Vikings
fx(stamp(),S('c1')-.1,.4);fx(crack(),w('c1','killing')-.2,.3);fx(clank(),w('c1','called')-.2,.25);fx(stamp(),w('c1','called')-.2,.4);river(w('c1','twenty')-.6,S('c2')+.1,.12);fx(blast(),w('c1','fourteen')-.4,.32)
for c in('farms','churches','two'):fx(whoosh(1),w('c2',c)-.7,.24)
fx(boom(),w('c2','walrus')-1.5,.4);fx(stamp(),w('c2','walrus')-.1,.4);river(w('c2','europe')-1.1,S('c3')-.1,.09)
fx(bell(),S('c3')+.3,.15);fx(bell(),S('c3')+1.9,.12);fx(clank(),w('c3','last')-.2,.16);fx(powerdown(),w('c3','last')-.4,.28);wind(w('c3','guests'),S('c4')+.2,.12)
river(S('c4'),w('c4','found')-.2,.10);wind(w('c4','found')-.4,w('c4','inuit')-.4,.13);fx(whoosh(1.1),w('c4','inuit')-1,.3)
for c in('battle','mass'):fx(stamp(),w('c5',c)+.3,.42)
fx(stamp(),w('c5','no',2)-.1,.5);fx(whoosh(1),w('c5','switched')-.6,.25);fx(ping(),w('c5','eighty')-.8,.12)
fx(crack(),w('c6','grows')-.3,.45);fx(crack(),w('c6','pushes'),.3);river(w('c6','grows')-.4,S('c7')+.2,.13);fx(boom(),w('c6','three')-.3,.55);fx(boom(),w('c6','sent')-.3,.4)
fx(stamp(),S('c7')+.05,.4);fx(stamp(),w('c7','ivory')-.3,.4);fx(stamp(),w('c7','ships')-.3,.4);wind(w('c7','so')-.2,C2-1,.12);fx(clank(),w('c7','door')-.05,.2);fx(boom(),w('c7','door')-.02,.4)
# D camp
engine(w('d1','cut')-.6,w('d1','camp'),.13);fx(whoosh(1.4,200,1200),w('d1','cut')-.7,.3)
for i in range(5):fx(clank(),w('d1','cut')+.1+i*.18,.10,-.6+i*.3)
for c in('showers','library','chapel','small'):fx(ping(84,91),w('d1',c)-.15,.09)
fx(stamp(),w('d2','science')-.05,.6);fx(powerdown(),w('d2','why')-.3,.28);fx(boom(),w('d2','why')-.2,.4)
fx(stamp(),S('d3')+.3,.75);fx(whoosh(2.2,200,1500),w('d3','four')-.5,.3)
for i in range(45):fx(tick(),w('d3','four')-.2+i*.04,.04,rng.uniform(-.8,.8))
fx(stamp(),w('d3','six')-.3,.5);fx(whoosh(1.6),w('d3','moscow')-1,.3);fx(boom(),w('d3','nobody')-.1,.45)
q0=w('d4','ice',1)-.2;q1=w('d4','crushing')+.6
for q in np.arange(q0,q1,.62):fx(crack(),q+rng.uniform(-.1,.1),.16+.22*(q-q0)/(q1-q0),rng.uniform(-.7,.7))
fx(blast(),w('d4','crushing')-.1,.45);fx(stamp(),w('d4','in1967')-.4,.7)
for i in range(13):fx(clank(),w('d5','left')-.2+i*.14,.07,rng.uniform(-.8,.8))
wind(w('d5','snow')-.6,w('d5','in2016'),.13);river(w('d5','end')-.3,S('d6')+.1,.12);fx(boom(),w('d5','end')-.2,.4)
engine(w('d6','drilled')-.4,w('d6','pulled')+.2,.17);fx(clank(),w('d6','pulled')-.1,.2);fx(clank(),w('d6','freezer')-.4,.2)
for i in range(51):fx(tick(),w('d6','nobody')+.2+i*(E('d6')-w('d6','nobody'))/51,.05)
fx(ping(91,98),w('d7','twigs')-.2,.16);fx(ping(93,100),w('d7','leaves')-.2,.16);river(w('d7','four')-.2,w('d7','so'),.10);fx(whoosh(2,2400,200),w('d7','so')-.2,.32);fx(boom(),w('d7','in2023')-.3,.5)
# E hum
fx(ping(100,100),S('e1')+.2,.05);fx(blast(),w('e1','earthquake')-.4,.4)
noise(w('e1','normal')+.1,w('e1','this')-.3,.16,60,900,lambda t:np.exp(-t*1.1)*(1+.5*np.sin(t*60)));fx(crack(),w('e1','normal')+.15,.5)
humm(w('e1','this')-.2,S('e2')+.1,.22);fx(stamp(),w('e1','nine',1) if sum(nm(q[0]).startswith('nine') for q in T['e1']['w'])>1 else w('e1','nine'),.5)
humm(S('e2'),w('e2','uso'),.08);fx(stamp(),w('e2','uso')-.2,.75)
for i in range(68):fx(tick(),w('e2','sixty')-.3+i*.015,.03,rng.uniform(-.8,.8))
fx(whoosh(1.8),S('e3')-.2,.3);fx(whoosh(1.6,2200,250),w('e3','this',1)-.2,.45);fx(boom(),w('e3','this',1)+1,.45)
q=w('e4','hit')-.05
for i in range(12):fx(crack(),w('e4','fallen')-.8+i*(q-w('e4','fallen')+.8)/12,.12+.03*i,rng.uniform(-.5,.5))
fx(blast(),q,.85);fx(boom(),q,.7);river(q,q+5,.30);fx(stamp(),w('e4','two')-.3,.4)
river(S('e5')-.2,S('e6')+.1,.13);humm(w('e5','ran')-.4,S('e6'),.17);fx(stamp(),w('e5','ninety')-.4,.42)
fx(crack(),w('e6','holding')-.3,.2);fx(crack(),w('e6','year')+.4,.35);river(w('e6','year')-.4,w('e6','until'),.13);fx(blast(),w('e6','couldnt')+.1,.55);wind(w('e6','nobody')-.3,C4-1,.10);fx(stamp(),w('e6','nobody')-.1,.42)
# F everybody
for i in range(10):fx(clank(),w('f1','million')-.2+i*.07,.10,rng.uniform(-.5,.5))
fx(stamp(),w('f1','no')-.1,.75);fx(stamp(),w('f1','eighty-five')-.2,.45)
for i in range(50):fx(tick(),w('f1','poll')-.3+i*.024,.03,rng.uniform(-.7,.7))
fx(whoosh(3,250,1500),w('f2','way')-1.2,.4);fx(whoosh(1.2),w('f2','base')-1.2,.3);engine(w('f2','base')-.9,w('f2','rock')-.5,.08)
for c in('phones','cars','fighter'):fx(ping(84,91),w('f2',c)-.2,.10)
fx(stamp(),S('f3'),.4);fx(ping(88,95),w('f3','more')-.2,.16);fx(stamp(),w('f3','it')+.1,.6)
# G answer
for c in('sent','crushed','let'):fx(stamp(),w('g1',c)-.45,.55);fx(crack(),w('g1',c)-.45,.22)
fx(blast(),w('g1','melting')-.2,.35);river(w('g1','melting')-.7,S('g2')+.2,.16);wind(S('g2')-.1,S('g3'),.09)
wind(S('g3')-.3,TM['dur']-3,.14);fx(bell(),w('g3','wedding')-.3,.12);humm(w('g3','hum')-.3,E('g3')+1.6,.17);fx(boom(),w('g3','know')-.4,.5)
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
