"""Original synthesised score + sound effects, mixed under the narration. Everything is driven by build/events.json (render.js cues)."""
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
Eb=[39,51,55,58,63,67];Ab=[32,44,51,60,63,68];G_=[43,55,59,62,67,71];Em=[40,52,55,59,64,67]
EV=json.load(open(B+'/events.json'));CARD=EV['cards']
SET=dict(wonder=[Dm,Bb,F_,C_],dark=[Dm,Eb,Gm,Dm],sad=[Gm,Bb,Dm,Am],hope=[Bb,F_,C_,D_],travel=[F_,C_,Dm,Bb],tense=[Dm,Eb,Dm,Gm],warm=[Bb,F_,C_,F_],cold=[Am,Em,F_,C_])
mu=sorted([tuple(m) for m in EV['music']]);sec=[(max(0,t-.3) if t not in CARD else t,(mu[k+1][0]-(.3 if mu[k+1][0] not in CARD else 0)) if k+1<len(mu) else TM['dur'],SET[c],{1:.38,2:.4,3:.43}[act],act) for k,(t,c,act) in enumerate(mu)]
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
def hiss(a,b,g):noise(a,b,g,1500,6500,lambda t:.7+.3*np.sin(t*5.1)*np.sin(t*1.3))
def rumble(a,b,g):noise(a,b,g,28,95,lambda t:.7+.3*np.sin(t*2.3)*np.sin(t*.9));noise(a,b,g*.25,90,260,lambda t:.5+.5*np.sin(t*7.1)*np.sin(t*1.7))
def fire(a,b,g):
    noise(a,b,g*.8,90,480,lambda t:.7+.3*np.sin(t*3.1));t=a
    while t<b:fx(crackle(),t,g*rng.uniform(.5,1.6),rng.uniform(-.7,.7));t+=rng.exponential(.11)
def crackle():
    n=int(.04*SR);t=np.arange(n)/SR;return bp(rng.standard_normal(n),1800,7000)*np.exp(-t*160)
def rain(a,b,g):noise(a,b,g,1200,8000);noise(a,b,g*.5,300,900)
def city(a,b,g):
    noise(a,b,g,90,420,lambda t:.7+.3*np.sin(t*.9));t=a+.6
    while t<b-.6:
        n=int(rng.uniform(.12,.4)*SR);q=np.arange(n)/SR;put(wet,(np.sin(2*np.pi*392*q)+.8*np.sin(2*np.pi*494*q))*np.minimum(1,q/.01)*np.clip((n/SR-q)/.03,0,1),t,g*.16,rng.uniform(-.8,.8));t+=rng.uniform(.8,2.4)
def birds(a,b,g):
    t=a
    while t<b:
        c=rng.uniform(2300,4200);p=rng.uniform(-.9,.9)
        for k in range(rng.integers(2,6)):n=int(.09*SR);q=np.arange(n)/SR;put(wet,np.sin(2*np.pi*(c*q+rng.uniform(-3000,5000)*q*q))*np.sin(np.pi*q/.09)**2,t+k*.13,g*.35,p)
        t+=rng.exponential(.7)
def hooves(a,b,g):
    t=a
    while t<b:
        for o in(0,.11,.22):n=int(.09*SR);q=np.arange(n)/SR;put(bus,(np.sin(2*np.pi*(95*q+20*q*q))+.4*bp(rng.standard_normal(n),300,1200))*np.exp(-q*48),t+o,g*rng.uniform(.6,1),rng.uniform(-.3,.3))
        t+=.44
def gong():
    t=np.arange(int(5*SR))/SR;return sum(np.sin(2*np.pi*98*q*t+.6*np.sin(5*t)*np.exp(-t))*np.exp(-t*(.6+i*.35))/(1+i*.6) for i,q in enumerate((1,1.48,2.02,2.74,3.41)))
def horn():
    t=np.arange(int(2.2*SR))/SR;return sum(np.sin(2*np.pi*110*h*t)/h for h in range(1,6))*np.minimum(1,t/.15)*np.clip((2.2-t)/.5,0,1)*.5
swoosh=lambda:whoosh(1.0,300,2000)
rise_=lambda:whoosh(1.8,220,2600)
fall_=lambda:whoosh(1.8,2400,220)
ONE=dict(boom=boom,stamp=stamp,ping=ping,ping2=lambda:ping(76,83),whoosh=swoosh,rise=rise_,fall=fall_,crack=crack,clank=clank,bell=bell,powerdown=powerdown,click=click,blast=blast,gong=gong,horn=horn,flat=flat)
LONG=dict(wind=wind,river=river,engine=engine,gulls=gulls,train=train,humm=humm,typing=typing,hiss=hiss,rumble=rumble,fire=fire,rain=rain,city=city,birds=birds,hooves=hooves)
near=lambda t:any(abs(t-c)<1.6 for c in CARD)
for i,q in enumerate(EV['shots']):
    if q['tr'] in('cut',) or near(q['t']):continue
    g=.10 if q['tr']=='fade' else .2;fx(whoosh(1.0,300,1900) if i%2 else whoosh(1.0,1900,320),max(0,q['t']-.2),g,-.3+.6*(i%2))
last=-9
for x in EV['texts']:
    if x['t']-last<.25:continue
    last=x['t']
    if x['fx']=='none':continue
    if x['st']:fx(stamp(),x['t'],.5)
    elif x['c'].lower()=='#ff5a36':fx(stamp(),x['t'],.36)
    elif x['z']>=140:fx(boom() if x['z']>=200 else stamp(),x['t'],.28)
    else:fx(ping(*[(76,83),(79,86),(81,88),(84,91)][int(rng.integers(4))]),x['t'],.085,rng.uniform(-.4,.4))
for e in EV['fx']:
    if e['n'] in LONG:LONG[e['n']](e['t'],e['b'],e['g'])
    else:fx(ONE[e['n']](),e['t'],e['g'],e['p'])
k=np.arange(int(3.2*SR))/SR;ir=[lp(rng.standard_normal(len(k)),5200)*np.exp(-k*2.1)*np.minimum(1,k/.012) for _ in'lr'];ir=[x/np.sqrt((x**2).sum()) for x in ir]
mus=np.stack([lp(bus[c],9000)+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:bus.shape[1]] for c in(0,1)])
LOOP=os.environ.get('LOOP')  # a Short that starts again: no fades, the ringing tail continues at the start
if LOOP:k=min(N,mus.shape[1]-N);mus[:,:k]+=mus[:,N:N+k]
mus=mus[:,:N]
v,_=sf.read(B+'/voice.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=.13/np.sqrt(np.mean(v[abs(v)>.01]**2))
env=np.abs(v);h=int(.05*SR);ev=np.repeat(np.maximum.reduceat(env,np.arange(0,N,h)),h)[:N];ev=(ev>.02).astype(float);ks=int(.5*SR);cs=np.cumsum(np.pad(ev,(ks,ks)));duck=1-.52*np.clip((cs[2*ks:]-cs[:-2*ks])[:N]/(2*ks)*1.6,0,1)
mus*=.095/np.sqrt(np.mean(mus**2));t=np.arange(N)/SR;fade=np.minimum(1,t/1.5)*np.clip((TM['dur']-t)/2.5,0,1)
fade=1 if LOOP else fade
mix=mus*duck*fade+v+0;mix=np.tanh(mix*1.1)/1.1
sf.write(B+'/mix.wav',mix.T,SR,subtype='PCM_24')
i=v**2>1e-4;print('voice rms',20*np.log10(np.sqrt(np.mean(v[i]**2))),'music under voice',20*np.log10(np.sqrt(np.mean((mus*duck)[:,i]**2))),'peak',abs(mix).max())
