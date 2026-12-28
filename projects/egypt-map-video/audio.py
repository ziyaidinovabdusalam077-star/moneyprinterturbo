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
CARD=[(E(a)+S(b))/2 for a,b in(('b5','c1'),('c5','d1'),('d5','e1'),('e6','f1'),('f4','g1'))];C1,C2,C3,C4,C5=CARD
Eb=[39,51,55,58,63,67]
sec=[(0,S('a3')-.4,[Dm,Bb,F_,C_],.42,3),(S('a3')-.4,S('a5')-.3,[Dm,Eb,Gm,Am],.38,2),(S('a5')-.3,S('b1')-.3,[Dm,Eb,Gm,Dm],.40,2),(S('b1')-.3,S('b3')-.3,[F_,C_,Dm,Bb],.40,3),(S('b3')-.3,S('b5')-.3,[Dm,Eb,Dm,Gm],.42,2),(S('b5')-.3,C1,[Bb,F_,Gm,C_],.42,3),
(C1,S('c3')-.3,[F_,C_,Dm,Bb],.44,3),(S('c3')-.3,S('c4')-.3,[Dm,Eb,Gm,Dm],.36,1),(S('c4')-.3,C2,[Gm,Bb,Dm,Dm],.38,2),
(C2,S('d2')-.3,[Dm,Bb,F_,C_],.42,3),(S('d2')-.3,S('d4')-.3,[Bb,F_,Gm,D_],.40,2),(S('d4')-.3,C3,[Dm,Eb,Dm,Gm],.36,1),
(C3,S('e2')-.3,[Dm,Eb,Dm,Gm],.38,2),(S('e2')-.3,S('e4')-.3,[F_,C_,Dm,Bb],.42,3),(S('e4')-.3,S('e6')-.3,[Gm,Bb,Dm,Am],.38,2),(S('e6')-.3,C4,[Dm,Gm,Bb,Am],.40,3),
(C4,S('f3')-.3,[F_,C_,Dm,Bb],.44,3),(S('f3')-.3,C5,[Dm,Eb,Gm,Dm],.38,2),(C5,S('g2')-.3,[Bb,F_,C_,D_],.44,3),(S('g2')-.3,S('g3')-.3,[Gm,Bb,Dm,Am],.38,2),(S('g3')-.3,S('g4')-.3,[Bb,F_,C_,Dm],.44,3),(S('g4')-.3,TM['dur'],[Bb,F_,C_,Dm],.40,1)]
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
fx(whoosh(2.4),.2,.3);fx(boom(),w('a1','glowing')-.2,.35);fx(stamp(),w('a1','ninety-seven')-.25,.45);fx(ping(76,83),w('a1','squeezed'),.10)
fx(whoosh(1.4),S('a2')-.5,.3);fx(stamp(),w('a2','france')+.2,.4,-.3);fx(stamp(),w('a2','germany')+.15,.4,.3);wind(S('a3')-.3,S('a4'),.13)
fx(boom(),w('a3','whales')-.4,.5);fx(crack(),w('a3','legs')-.4,.35);fx(stamp(),w('a3','legs')-.4,.5)
fx(whoosh(2,200,1400),w('a4','flood')-1.4,.3);river(w('a4','flood')-.6,w('a4','with'),.16)
for i in range(54):fx(tick(),w('a4','two')-.3+i*.022,.05,rng.uniform(-.6,.6))
fx(stamp(),w('a4','two')-.3,.6);fx(blast(),w('a4','nuclear')-.15,.55)
fx(whoosh(1.6),S('a5')-.4,.3)
for c in('egypt','sudan','nobody'):fx(stamp(),w('a5',c)-.1,.45)
for i in range(3):fx(whoosh(.8),S('a6')-.15+i*.22,.22)
fx(stamp(),w('a6','same')-.05,.6);fx(whoosh(2.2,200,1500),w('a6','far')-.5,.35);fx(crack(),w('a6','built')-.3,.4);fx(boom(),w('a6','wall')-.2,.55);fx(boom(),E('a6')+.6,.55)
# B one line
fx(whoosh(1.2),S('b2')-.5,.26);wind(S('b2')-.2,w('b2','cairo'),.12);fx(whoosh(1.1),w('b2','cairo')-.8,.24)
for i in range(12):fx(ping(88,88),w('b2','cairo')+.1+i*(w('b2','year')-w('b2','cairo')-.1)/12,.035,-.4)
noise(w('b2','london')+.1,w('b2','weeks')+.3,.16,1200,6000);fx(stamp(),w('b2','weeks')+.1,.35)
river(S('b3')-.2,w('b3','every'),.12);river(w('b3','every')-.2,w('b3','left')+.5,.24);fx(boom(),w('b3','left')-.1,.35);fx(stamp(),w('b3','black',1)-.2,.42);fx(whoosh(1),w('b3','red')-.6,.3);fx(stamp(),w('b3','red')+.1,.42);fx(bell(),w('b3','dead')-.4,.12)
fx(whoosh(1.3),S('b4')-.4,.28);fx(ping(84,91),w('b4','no')-.2,.10);fx(whoosh(1.1),w('b4','you',1)-.7,.26);wind(w('b4','you',1)-.2,S('b5'),.10)
fx(stamp(),w('b5','hundred')-.25,.5);fx(whoosh(1),w('b5','so')-.6,.24);fx(powerdown(),w('b5','run')-.2,.25);fx(whoosh(1.6),w('b5','first')-.9,.3);fx(stamp(),w('b5','completely')-.2,.75)
# C nuclear sea
fx(stamp(),w('c1','size')+.1,.38);fx(boom(),w('c1','hundred')-.3,.5);fx(whoosh(1.4,300,1800),w('c1','mediterranean')-.6,.26);river(w('c1','mediterranean')-.3,S('c2'),.10)
engine(w('c2','cut')-.4,w('c2','let')+.1,.16);river(w('c2','let')-.2,w('c2','there'),.24)
for i in range(4):fx(clank(),w('c2','electricity')-.4+i*.3,.10,-.4+i*.3)
fx(stamp(),w('c2','too')-.15,.7);fx(powerdown(),w('c2','there')-.2,.3)
for i in range(30):fx(clank(),S('c3')+.15+i*.074,.045,-.7+i*.03);fx(tick(),S('c3')+.15+i*.074,.05,-.7+i*.03)
fx(stamp(),S('c3')-.05,.5);fx(boom(),w('c3','one')-.1,.4);fx(blast(),w('c3','around')-.3,.8)
for i in range(100):fx(tick(),w('c3','around')-.1+i*.008,.035,rng.uniform(.1,.9))
fx(boom(),w('c3','hiroshima')-.2,.6);wind(w('c3','hiroshima'),w('c4','because'),.13)
fx(stamp(),w('c4','no')-.05,.85);fx(whoosh(1.1),w('c4','sea',1)-.8,.26);fx(stamp(),w('c4','in2023')-.3,.45)
river(w('c5','already')-.7,w('c5','something')+1,.2);fx(boom(),w('c5','lying')-.3,.45);fx(whoosh(1.4,1800,200),w('c5','something'),.26)
# D whales
fx(whoosh(1.2),w('d1','more')-.7,.28);fx(stamp(),w('d1','more')-.1,.45);wind(w('d1','more')-.3,w('d1','almost'),.12);fx(stamp(),w('d1','two')-.15,.42)
river(S('d2')-.2,w('d2','because'),.12);humm(S('d2'),w('d2','look'),.08);fx(whoosh(1.4),w('d2','biggest')-.5,.24);fx(ping(76,83),w('d2','two')-.2,.16);fx(ping(79,86),w('d2','feet')-.2,.14)
for i in range(3):fx(stamp(),w('d2','because')-.1+i*.55,.35,-.5+i*.5)
fx(whoosh(2,2400,200),S('d3')-.1,.36);wind(S('d3')+.6,S('d4'),.13);fx(stamp(),w('d3','wrong')-.1,.85);fx(boom(),w('d3','painted')-.4,.4)
fx(stamp(),w('d4','in1933')-.1,.42);fx(whoosh(1.6),w('d4','cave')-.7,.28);fx(boom(),w('d4','thousands')-.4,.35)
for i in range(10):fx(ping(69+[0,3,5,7,10][i%5],76),w('d4','thousands')-.2+i*(w('d4','seem')-w('d4','thousands'))/10,.05,rng.uniform(-.6,.6))
river(w('d4','swimming')-.5,w('d5','spirits')-.2,.12);fx(bell(),w('d5','who')-.2,.12);fx(whoosh(1.4),w('d5','well')-.7,.28);fx(boom(),w('d5','trouble')-.3,.6)
# E dam
river(S('e1')-.6,w('e1','too',1)-.2,.13);river(w('e1','too')-.3,w('e1','too',1),.22);fx(powerdown(),w('e1','too',1)-.3,.3);wind(w('e1','too',1),w('e1','so'),.14);fx(stamp(),w('e1','in1960')-.2,.5);engine(w('e1','in1960')-.3,S('e2'),.13);fx(boom(),w('e1','this')-.3,.5)
fx(stamp(),S('e2')+.05,.42)
for i in range(4):fx(clank(),w('e2','lights')-.75+i*.25,.12,-.3+i*.3)
river(w('e2','behind')-.2,S('e3')+.1,.2);fx(stamp(),w('e2','five')-.2,.45)
fx(stamp(),S('e3')+.15,.42);fx(whoosh(1.1),w('e3','temple')-.8,.26);river(w('e3','going')-.3,S('e4'),.12)
engine(w('e3','so')-.3,S('e4')-.1,.10)
for i in range(16):fx(clank(),w('e3','cut')+i*(E('e3')-w('e3','cut'))/16,.08,rng.uniform(-.6,.6))
fx(stamp(),w('e3','thousand')-.4,.4);fx(ping(84,91),w('e3','sixty-five')-.3,.14)
fx(boom(),w('e4','mud')-.2,.45);river(w('e4','mud')-.2,S('e5')+.1,.15);fx(whoosh(1.2),w('e4','coast')-.9,.28);fx(crack(),w('e4','washing')-.1,.35)
fx(clank(),w('e5','lock')-.1,.3);fx(stamp(),w('e5','lock')-.08,.4);fx(whoosh(1.8),w('e5','and')-.4,.28);fx(stamp(),w('e5','september')-.25,.42);fx(boom(),w('e5','bigger')-.2,.55)
fx(whoosh(1.7,2200,250),S('e6')+1.7,.42);river(S('e6')+1.8,w('e6','ethiopia',1),.13);fx(boom(),S('e6')+2.6,.4);noise(w('e6','ethiopia',1)-.2,w('e6','theyve'),.13,300,3000);fx(ping(84,91),w('e6','ethiopia',1)-.1,.1);fx(ping(79,86),w('e6','egypt',1)-.1,.1);fx(stamp(),w('e6','no')-.05,.75);fx(boom(),w('e6','you',1)-.1,.4)
# F new land
fx(whoosh(1.6,2200,250),w('f1','desert')+1.0,.4);engine(w('f1','desert'),w('f1','plan'),.10);fx(whoosh(1.6,200,2200),w('f1','tallest')-.8,.34);fx(stamp(),w('f1','tallest')+.2,.42)
for i in range(60):fx(tick(),w('f1','plan')+i*.024,.03,rng.uniform(-.7,.7))
fx(powerdown(),w('f1','so')-.2,.3);wind(w('f1','so')-.2,S('f2')+.1,.14)
fx(whoosh(1.6,2200,250),w('f2','nine')+.6,.4);fx(stamp(),w('f2','nine')-.1,.42)
for i in range(4):fx(clank(),w('f2','under')-.4+i*.3,.12,-.5+i*.3)
river(w('f2','under')-.2,E('f2'),.12);fx(powerdown(),w('f2','when')-.1,.38);fx(boom(),w('f2','gone',1)-.1,.4)
fx(stamp(),w('f3','called')+.1,.42);fx(whoosh(1,300,1800),w('f3','in1899')-.3,.26);fx(whoosh(1,300,1800),w('f3','in1902')-.3,.26);fx(ping(76,83),w('f3','egypt')-.1,.1);fx(ping(79,86),w('f3','sudan')-.1,.1);fx(boom(),w('f3','triangle')-.2,.38);fx(stamp(),w('f3','give',1)-.1,.42);fx(powerdown(),w('f3','so',1)-.1,.25)
wind(S('f4')-.2,w('f4','and',1),.16);fx(stamp(),w('f4','planted')-.1,.6);fx(ping(88,95),w('f4','princess')-.2,.14);fx(whoosh(1.5),w('f4','because')-.2,.24);fx(boom(),w('f4','found')-.2,.4)
# G answer
river(w('g1','sahara')-.3,E('g1'),.12);fx(whoosh(2.2,200,1800),w('g1','moved')-.4,.36);fx(ping(81,88),w('g1','lakes')-.2,.12)
for i in range(60):fx(tick(),w('g1','people')-.3+i*.03,.035,rng.uniform(-.8,.8))
fx(boom(),w('g1','twist')-.1,.55);fx(stamp(),w('g1','almost')-.1,.45)
fx(powerdown(),S('g2')-.1,.32);wind(S('g2'),S('g3')+.1,.16)
for i in range(70):fx(click(),w('g2','people')+i*(E('g2')-w('g2','people'))/70,.03,rng.uniform(-.7,.7))
river(w('g2','only')-.4,S('g3')+.6,.12)
for c in('kings','writing','pyramids'):fx(stamp(),w('g3',c)-.15,.5)
fx(boom(),w('g3','made')-.4,.6);wind(S('g4')-.2,w('g4','and'),.10);fx(whoosh(2),w('g4','it')-.4,.24);fx(boom(),w('g4','and')-.1,.35);fx(bell(),w('g4','what')-.2,.15);river(w('g4','what')-.2,E('g4')+.1,.10);fx(powerdown(),E('g4')+.1,.3);fx(boom(),E('g4')+1,.5)
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
