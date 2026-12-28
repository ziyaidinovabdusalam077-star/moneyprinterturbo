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
CARD=[(E(a)+S(b))/2 for a,b in(('b4','c1'),('c5','d1'),('d5','e1'),('e5','f1'),('f6','g1'))];C1,C2,C3,C4,C5=CARD
Eb=[39,51,55,58,63,67]
sec=[(0,S('a2')-.3,[Dm,Bb,F_,C_],.38,1),(S('a2')-.3,S('a3')-.3,[Dm,Bb,F_,C_],.42,3),(S('a3')-.3,S('a5')-.3,[Dm,Eb,Gm,Dm],.38,2),(S('a5')-.3,S('b1')-.3,[Bb,F_,Gm,Dm],.42,3),(S('b1')-.3,S('b3')-.3,[F_,C_,Dm,Bb],.42,3),(S('b3')-.3,S('b4')-.3,[Bb,F_,C_,F_],.44,3),(S('b4')-.3,C1,[Dm,Eb,Gm,Dm],.38,2),
(C1,S('c3')-.3,[F_,C_,Dm,Bb],.42,3),(S('c3')-.3,S('c4')-.3,[Gm,Bb,Dm,Am],.40,2),(S('c4')-.3,S('c5')-.3,[Dm,Bb,Gm,Dm],.40,2),(S('c5')-.3,C2,[Dm,Eb,Dm,Gm],.36,1),
(C2,S('d3')-.3,[Dm,Eb,Dm,Gm],.36,1),(S('d3')-.3,S('d5')-.3,[Dm,Eb,Gm,Dm],.38,2),(S('d5')-.3,C3,[Gm,Bb,F_,Dm],.42,3),
(C3,S('e3')-.3,[Dm,Gm,Eb,Dm],.38,2),(S('e3')-.3,S('e5')-.3,[Gm,Bb,Dm,Am],.40,2),(S('e5')-.3,C4,[Dm,Bb,F_,C_],.40,2),
(C4,S('f2')-.3,[Bb,F_,C_,D_],.42,2),(S('f2')-.3,S('f4')-.3,[Dm,Gm,Bb,Am],.40,3),(S('f4')-.3,S('f6')-.3,[Bb,F_,C_,D_],.46,3),(S('f6')-.3,C5,[Gm,Bb,Dm,Dm],.38,1),
(C5,S('g3')-.3,[F_,C_,Dm,Bb],.44,3),(S('g3')-.3,S('g4')-.3,[Dm,Eb,Gm,Am],.40,2),(S('g4')-.3,S('g5')-.3,[Gm,Bb,Dm,Am],.38,1),(S('g5')-.3,TM['dur'],[Bb,F_,C_,D_],.44,2)]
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
def gulls(a,b,g):
    t=a
    while t<b:
        n=int(.32*SR);q=np.arange(n)/SR;fr=1500+700*np.sin(np.pi*q/.32);x=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*q/.32)**2
        for k in range(rng.integers(2,5)):put(wet,x,t+k*.36,g,rng.uniform(-.8,.8))
        t+=rng.uniform(1.6,3)
# A hook
wind(0,S('a2')+.3,.16);fx(boom(),1.0,.3);fx(clank(),1.3,.12);fx(clank(),2.6,.07,.4);fx(whoosh(1.4),w('a1','nearest')-.7,.28);fx(stamp(),w('a1','hundred')-.3,.45);fx(boom(),w('a1','but')-.1,.4)
river(S('a2')-.3,w('a2','then'),.2);gulls(S('a2')+.1,w('a2','west'),.05);fx(boom(),S('a2')+.1,.45);fx(stamp(),w('a2','fourth')-.1,.35);fx(ping(76,83),w('a2','west')-.2,.12);fx(powerdown(),w('a2','almost')-.2,.4);fx(stamp(),w('a2','disappeared')-.4,.5)
fx(whoosh(2,2000,250),S('a3')-.2,.3);fx(boom(),w('a3','army')-.2,.45);fx(stamp(),w('a3','hundred')-.4,.55)
for i in range(8):fx(clank(),w('a3','army')+.4+i*.17,.08,-.5+i*.12)
river(S('a4')-.2,S('a5')+.2,.14);fx(bell(),S('a4'),.16);fx(bell(),w('a4','so')-.1,.12);fx(whoosh(1.4,250,1800),S('a5')-.4,.28);fx(ping(84,91),w('a5','corner')-.2,.14);river(w('a5','sea')-.2,S('a6'),.14)
fx(stamp(),w('a6','killed')-.15,.7);fx(ping(81,88),w('a6','only')-.1,.12);fx(boom(),E('a6')+.35,.6)
# B alive
fx(whoosh(1.8,250,1700),S('b1')-.4,.28);wind(w('b1','desert')-.3,S('b2'),.11);fx(stamp(),w('b1','no')+.0,.3)
for c in('amu','syr'):fx(ping(76,83),w('b2',c)-.1,.12)
river(S('b2'),S('b3')+.2,.14);wind(w('b2','high')-.4,w('b2','the',3),.14);noise(w('b2','sun')-.2,S('b3'),.05,2500,7000);fx(ping(84,91),w('b2','stayed')-.1,.14)
river(S('b3')-.2,S('b4'),.16);gulls(S('b3')+.2,w('b3','moynaq'),.05);fx(stamp(),w('b3','thousand')-.1,.45);engine(w('b3','cannery')-.6,w('b3','moynaq')-.4,.12);fx(bell(),w('b3','ports')-.2,.10)
fx(stamp(),w('b4','mistake')-.15,.65);fx(boom(),w('b4','useless')-.4,.5);fx(powerdown(),w('b4','dangerous')-.4,.3)
# C cotton
fx(stamp(),w('c1','cotton')-.1,.45);fx(ping(88,95),w('c1','white')-.1,.14);fx(whoosh(1.1),w('c1','cotton',1)-.6,.24);fx(ping(81,88),w('c1','has')-.1,.12);fx(stamp(),w('c1','doesnt')-.1,.45)
engine(w('c2','dug')-.3,w('c2','lot')-.3,.13)
for i in range(14):fx(click(),w('c2','dug')+i*.21,.12,rng.uniform(-.7,.7))
fx(whoosh(1.6,250,1800),w('c2','one')-.1,.3);fx(stamp(),w('c2','thirteen')-.1,.42);river(w('c2','lot')-.5,S('c3')+.1,.16);fx(powerdown(),w('c2','disappeared')-.1,.28)
fx(stamp(),S('c3')+.1,.35);fx(whoosh(1.2),w('c3','desert')-.7,.24);river(w('c3','but'),w('c3','until'),.14);fx(powerdown(),w('c3','thinner')-.1,.3);fx(boom(),w('c3','almost')-.2,.45);wind(w('c3','almost')-.2,S('c4'),.13)
for c in('1960','1985','2000','in2014'):fx(stamp(),w('c4',c)-.1,.42)
fx(whoosh(1.7,2200,250),w('c4','1985')-1,.28);fx(crack(),w('c4','splits')-.1,.4);fx(whoosh(1.5,2200,250),w('c4','2000')-.9,.28);fx(whoosh(1.9,2200,200),w('c4','in2014')-.3,.34);wind(w('c4','eastern')-.6,S('c5')+.2,.16)
fx(stamp(),w('c5','accident')-.2,.8);fx(whoosh(.8),w('c5','in1968')-.4,.28);typing(w('c5','it',2)-.2,w('c5','inevitable')+.2,.18);fx(boom(),w('c5','inevitable')-.1,.5);fx(stamp(),w('c5','so',1)-.05,.55);fx(boom(),w('c5','whats')-.1,.4)
# D island
river(S('d1')-.8,S('d2'),.14);fx(bell(),w('d1','rebirth')-.3,.14);fx(boom(),w('d1','secret')-.2,.45)
wind(S('d2')-.2,w('d2','anthrax'),.12)
for c in('anthrax','plague','smallpox'):fx(stamp(),w('d2',c)-.15,.5)
noise(w('d2','out')-.2,S('d3')+.1,.13,300,1800);humm(w('d2','anthrax'),S('d3'),.10)
fx(stamp(),w('d3','in1988')-.1,.42);fx(boom(),w('d3','more')-.2,.5);engine(w('d3','they')-.2,w('d3','and',1),.13)
for i in range(16):fx(clank(),w('d3','they')+.4+i*.16,.08,rng.uniform(-.5,.5))
fx(stamp(),w('d3','buried')-.1,.5);river(w('d3','perfect')-.3,S('d4')+.2,.17)
fx(whoosh(2.6,2200,200),S('d4')-.1,.36);fx(crack(),w('d4','touched')-.1,.45);fx(boom(),w('d4','now')-.1,.4);wind(w('d4','now'),S('d5'),.14)
for i in range(12):fx(click(),w('d4','anybody')+i*.28,.10,-.6+i*.1)
fx(stamp(),w('d5','in2002')-.1,.42);engine(S('d5'),w('d5','it')-.1,.11);fx(crack(),w('d5','opened')-.1,.4);fx(powerdown(),w('d5','destroyed')-.1,.28);fx(ping(79,86),w('d5','people')-.1,.16);wind(w('d5','but')-.2,E('d5')+.6,.2);fx(boom(),w('d5','air')-.2,.45)
# E desert
wind(S('e1')-.4,S('e2'),.15);fx(boom(),w('e1','aralkum')-.2,.4);fx(whoosh(1.1),w('e1','its')-.8,.24);fx(stamp(),w('e1','fertilizer')-.1,.38);fx(stamp(),w('e1','pesticides')-.1,.42)
wind(S('e2')-.2,S('e3')+.1,.24);fx(whoosh(2.4,200,1500),S('e2')-.2,.36);fx(stamp(),w('e2','hundreds')-.1,.4);fx(whoosh(1.2),w('e2','this')-.7,.24);fx(ping(84,91),w('e2','space')-.2,.12)
fx(ping(72,79),w('e3','heater')-.1,.12);fx(ping(84,91),w('e3','cooler')-.1,.12);fx(powerdown(),w('e3','take')-.1,.34);wind(w('e3','take'),S('e4'),.15);fx(stamp(),w('e3','colder')-.1,.42,-.4);fx(stamp(),w('e3','hotter')-.1,.42,.4)
engine(w('e4','they')-.2,w('e4','so'),.14);river(w('e4','they'),w('e4','so'),.10);fx(boom(),w('e4','left')-.2,.5);fx(clank(),w('e4','left')+.1,.16);wind(w('e4','so')-.2,S('e5'),.13)
fx(stamp(),w('e5','in2001')-.1,.42);fx(bell(),w('e5','remember')-.1,.16);fx(stamp(),w('e5','its')+.1,.36);fx(ping(76,83),w('e5','graves')-.1,.10);fx(ping(79,86),w('e5','workshops')-.1,.10);fx(ping(81,88),w('e5','town')-.1,.10);fx(boom(),w('e5','how')-.1,.4);fx(boom(),w('e5','died')-.2,.6)
# F wall
fx(whoosh(2,2200,250),w('f1','turned')-.4,.32);fx(powerdown(),w('f1','fell')-.4,.28)
for i in range(10):fx(click(),w('f1','built')+i*.13,.12,rng.uniform(-.6,.6))
river(w('f1','then')-.2,S('f2')+.1,.2);fx(boom(),w('f1','and',2)-.1,.5);gulls(w('f1','and',2),S('f2'),.04)
fx(stamp(),w('f2','die')-.1,.36);fx(ping(81,88),w('f2','come')-.1,.14);river(w('f2','river')-.2,w('f2','so',2),.13)
for i in range(12):fx(click(),w('f2','built')-.2+i*.16,.14,rng.uniform(-.6,.6))
fx(crack(),w('f3','washed')-.15,.5);river(w('f3','washed')-.2,w('f3','built'),.3);fx(stamp(),w('f3','washed')-.1,.6);fx(stamp(),w('f3','so')-.05,.35);fx(crack(),w('f3','washed',1)-.15,.55);river(w('f3','washed',1)-.2,S('f4')+.4,.32);fx(stamp(),w('f3','washed',1),.75)
fx(stamp(),w('f4','in2005')-.1,.45);engine(w('f4','with')-.2,w('f4','twelve')-.2,.15)
for i in range(6):fx(clank(),w('f4','with')+i*.38,.13,rng.uniform(-.5,.5))
fx(stamp(),w('f4','twelve')-.3,.5);river(w('f4','but')-.1,S('f5')+.3,.2);fx(whoosh(2,250,2000),w('f4','coming')-1,.34);fx(ping(84,91),w('f4','up')-.1,.18)
fx(ping(79,86),S('f5')+.1,.12);river(S('f5'),w('f5','and'),.15);gulls(w('f5','the',1),w('f5','today'),.05);fx(ping(81,88),w('f5','dozen')-.1,.14);fx(stamp(),w('f5','thousand')-.1,.4);fx(ping(84,91),w('f5','alive')-.2,.14)
fx(clank(),w('f6','by'),.24);fx(stamp(),w('f6','by')+.05,.5);wind(w('f6','by'),E('f6')+.6,.14);fx(bell(),w('f6','so')-.1,.12)
# G other side
wind(S('g1')-.3,w('g1','roots'),.12)
for i in range(7):fx(ping(72+[0,3,5,7,10,12,15][i],79),w('g1','theyre')-.1+i*.32,.06,-.6+i*.2)
fx(whoosh(1.4,250,1500),w('g1','roots')-.6,.24)
t=w('g2','thousands')-.2
while t<S('g3')-.2:
    k=np.arange(int(.35*SR))/SR;put(bus,np.sin(2*np.pi*(50*k+14*(1-np.exp(-k*28))/2.8))*np.exp(-k*10),t,.34);put(bus,bp(rng.standard_normal(int(.06*SR)),5000,11000)*np.exp(-np.arange(int(.06*SR))/SR*60),t+.244,.16);put(wet,pluck(62+[0,3,7,10][int(rng.integers(4))],1,.5),t+.122,.07,rng.uniform(-.6,.6));t+=60/123
engine(w('g3','afghanistan')-.2,w('g3','it'),.14);fx(boom(),w('g3','afghanistan')-.2,.45);fx(whoosh(1.6,2200,250),w('g3','almost')+.4,.36);fx(stamp(),w('g3','fifth')-.2,.5)
wind(S('g4')-.2,w('g4','so'),.08);fx(powerdown(),w('g4','so')-.1,.3);fx(stamp(),w('g4','little')-.1,.36);fx(stamp(),w('g4','little',1)-.1,.5)
fx(boom(),w('g5','spent')-.2,.55);river(w('g5','and')-.1,w('g5','the'),.14);fx(ping(81,88),w('g5','back')-.1,.16);wind(w('g5','the')-.2,w('g5','maybe'),.14);river(w('g5','maybe')-.3,E('g5')+1.6,.24);gulls(w('g5','maybe')+.3,E('g5')+1.6,.05);fx(boom(),E('g5')+.6,.5)
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
