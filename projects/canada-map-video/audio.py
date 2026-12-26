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
CARD=[(E(a)+S(b))/2 for a,b in(('b5','c1'),('c6','d1'),('d6','e1'),('e6','f1'),('f4','g1'))];C1,C2,C3,C4,C5=CARD
Eb=[39,51,55,58,63,67]
sec=[(0,S('a3')-.4,[Dm,Bb,F_,C_],.40,2),(S('a3')-.4,S('a4')-.3,[Dm,Gm,Bb,Am],.42,3),(S('a4')-.3,S('b1')-.3,[Bb,C_,Dm,Dm],.40,1),(S('b1')-.3,S('b4')-.3,[F_,C_,Dm,Bb],.40,3),(S('b4')-.3,C1,[Bb,F_,Gm,C_],.42,3),
(C1,S('c3')-.3,[Dm,Dm,Bb,Gm],.38,2),(S('c3')-.3,S('c5')-.3,[Dm,Eb,Gm,Dm],.36,1),(S('c5')-.3,C2,[Bb,F_,C_,Dm],.44,3),
(C2,S('d3')-.3,[F_,C_,Dm,Bb],.42,3),(S('d3')-.3,S('d5')-.3,[Dm,Bb,Gm,Am],.38,2),(S('d5')-.3,S('d6')-.3,[Gm,Eb,Dm,Dm],.36,1),(S('d6')-.3,C3,[Bb,F_,Gm,Dm],.42,2),
(C3,S('e3')-.3,[Dm,Eb,Dm,Gm],.38,3),(S('e3')-.3,S('e5')-.3,[Bb,F_,Gm,Dm],.38,2),(S('e5')-.3,C4,[Gm,Bb,Dm,Dm],.32,1),
(C4,S('f3')-.3,[F_,C_,Dm,Bb],.44,3),(S('f3')-.3,C5,[Dm,Bb,Gm,Am],.40,2),(C5,S('g3')-.3,[Dm,Bb,F_,C_],.42,3),(S('g3')-.3,TM['dur'],[Bb,F_,C_,Dm],.42,1)]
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
# A hook
fx(whoosh(2),w('a1','line')-.7,.24);q=w('a1','switch')+.2
for i in range(70):fx(click(),q+1.9*rng.random(),.05,rng.uniform(-.9,.9))
fx(powerdown(),q+.3,.40);fx(boom(),q+1.5,.4);fx(stamp(),w('a1','two')-.2,.4);fx(whoosh(2),S('a2')-.3,.3)
fx(stamp(),w('a2','six')-.25,.5);fx(boom(),w('a2','rest')-.2,.4)
fx(whoosh(1.2),w('a3','bridge')-.9,.34);fx(clank(),w('a3','seventeen')-.2,.12);fx(whoosh(1.2),w('a3','town')-1,.34);wind(w('a3','town')-.4,w('a3','nineteen')-.2,.09);fx(click(),w('a3','unlocked')-.15,.35);fx(click(),w('a3','unlocked'),.3)
fx(whoosh(2.4,2400,150),w('a3','piece')-2.2,.5);fx(blast(),w('a3','piece')-.2,.4);fx(stamp(),w('a3','radioactive')-.05,.5)
for i in range(3):fx(whoosh(.8),S('a4')-.2+i*.16,.22)
fx(stamp(),w('a4','robbery')-.05,.75);fx(boom(),E('a4')+.75,.6)
# B cold
wind(S('b1'),w('b2','further')-.6,.13)
for c in('minus','eight'):fx(stamp(),w('b2',c)-.15,.42)
hop(('london','california'),'b2');fx(whoosh(1.8,300,1500),w('b3','thin')-.6,.26);fx(stamp(),w('b3','don')-.45,.45)
hop(('live','thousand'),'b4');fx(boom(),w('b4','stop')-.25,.55);fx(whoosh(2,1500,120),w('b5','lying')-.7,.4);fx(boom(),w('b5','flat')+.2,.45)
# C ice
fx(stamp(),w('c1','half')-.35,.45);fx(whoosh(1),w('c1','parts')-.6,.26)
for i in range(5):fx(tick(),w('c2','five')-.1+i*.09,.10)
fx(boom(),w('c3','steals')-.6,.45);wind(S('c4')-.2,E('c5')-3,.13)
for q,g in((S('c4')+.7,.34),(S('c4')+1.9,.26),(w('c4','covered'),.34),(w('c4','scraped')-.2,.42),(w('c4','bone')-.2,.36),(S('c5')+.5,.28)):fx(crack(),q,g,rng.uniform(-.5,.5))
fx(whoosh(1.6,120,900),w('c4','places')-.7,.3);hop(('minnesota','iowa'),'c5');fx(stamp(),w('c5','used')-.1,.7)
for i in range(60):fx(tick(),w('c6','trail')-.4+i*.025,.02,rng.uniform(-.8,.8))
fx(whoosh(1.6),w('c6','first')-.6,.34)
# D bridge
hop(('hudson',),'d1');fx(whoosh(1.8),w('d1','railway')-.8,.24);river(w('d2','silt')-.6,S('d3')+.1,.08);fx(clank(),w('d2','island')-.2,.12);fx(clank(),w('d2','steel')-.2,.2);fx(clank(),w('d2','steel')+.25,.16)
river(S('d3')-.2,w('d3','aground')-.1,.09);fx(stamp(),w('d3','aground')-.15,.6);fx(stamp(),w('d3','eighteen')-.7,.45);fx(whoosh(1.4),w('d3','sent')-.6,.28);wind(w('d3','bridge')-.4,S('d4'),.10);fx(boom(),w('d3','trains')-.2,.36)
fx(whoosh(1.4),w('d4','churchill')-.5,.3);train(w('d4','track')-1.3,S('d5')-.2,.12)
fx(crack(),S('d5'),.4);fx(boom(),w('d5','half')-.3,.3);fx(crack(),w('d5','build')+1.4,.22)
for i in range(20):fx(crack(),w('d5','tore')-.2+i*.07,.07,rng.uniform(-.6,.6))
fx(stamp(),w('d5','twenty')-.1,.5);fx(stamp(),w('d5','half',1)-.4,.42)
wind(S('d6')-.2,w('d6','town'),.10);fx(boom(),w('d6','polar')-.5,.45);fx(click(),w('d6','unlocked')-.2,.4);fx(click(),w('d6','unlocked')-.05,.3)
for i in range(28):fx(clank(),w('d6','town')+.15+i*.035,.022,rng.uniform(-.7,.7))
fx(stamp(),w('d6','twenty-eight')-.2,.5)
# E satellite, people
q=w('e1','broke')-.1;noise(S('e1')-.3,q+.1,.10,300,1600,lambda t:.3+.09*t)
for i in range(14):fx(ping(100,100),S('e1')+i*.62,.028) if S('e1')+i*.62<q else None
fx(blast(),q,.6);fx(boom(),q,.5);fx(whoosh(1.6),w('e2','area')-.7,.26);fx(whoosh(1.2),w('e2','england')-1,.3)
for i in range(46):fx(tick(),w('e2','tenth')-.6+rng.random()*4.5,.05,rng.uniform(-.7,.7))
fx(boom(),w('e2','right')-.1,.35);fx(stamp(),S('e3')+.02,.8);wind(S('e3')+1,S('e4'),.07);fx(whoosh(1.2),S('e4')+2.7,.26)
fx(boom(),w('e4','nineteen')-.2,.5);wind(S('e5')-.2,C4,.09);fx(whoosh(2.4,200,1200),w('e5','two')-.8,.3);fx(stamp(),w('e5','broken')-.05,.7);fx(boom(),w('e6','flagpoles')-.5,.45);fx(whoosh(1.4),w('e6','twenty')-.6,.3)
for i in range(72):fx(tick(),w('e6','forty-four')-1.1+i*.016,.02,rng.uniform(-.6,.6))
# F diamonds
fx(whoosh(1.2),w('f1','grains')-.8,.3);fx(whoosh(2.2),w('f2','followed')-.4,.3);t0=w('f2','followed')
for i in range(int((w('f2','found')-t0)/.33)):fx(crack(),t0+i*.33,.045)
fx(ping(91,98),w('f2','diamonds')-.1,.22);fx(boom(),w('f2','diamonds')-.1,.45)
fx(stamp(),w('f3','hundred')-.3,.4);fx(boom(),w('f3','permanent')-.5,.36);wind(w('f3','every')-.3,w('f3','mostly'),.12);engine(w('f3','mostly')-.4,w('f3','melts'),.12);fx(crack(),w('f3','melts')-.2,.5);river(w('f3','melts'),S('f4')+.2,.10)
fx(boom(),S('f4')+.1,.36);fx(stamp(),w('f4','city')-.4,.55)
# G answer
for c in('took','breaks','only'):fx(stamp(),w('g1',c)-.55,.5);fx(crack(),w('g1',c)-.55,.2)
fx(whoosh(2,200,1500),w('g2','warming')-.6,.34);fx(stamp(),w('g2','three')-.3,.4);fx(crack(),w('g2','thaws')-.3,.5);river(w('g2','thaws')-.5,S('g3'),.10);fx(boom(),w('g2','harder')-.3,.45)
fx(whoosh(2.2),S('g3')-.5,.3);wind(S('g4')-.2,TM['dur']-3,.13);fx(clank(),S('g4')+.8,.08);fx(click(),w('g4','unlocked')-.1,.5);fx(click(),w('g4','unlocked')+.06,.4);fx(clank(),w('g4','unlocked')+.55,.05);fx(boom(),w('g4','just')-.15,.4)
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
