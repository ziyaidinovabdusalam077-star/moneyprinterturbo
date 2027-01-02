"""mix.py <film> <build dir> : original score + foley from events.json, voice from the build dir -> mix.wav"""
import sys,json,os,numpy as np,soundfile as sf
sys.path.insert(0,os.environ['LIB']+'/core/audio')
import sfx
from sfx import lp,bp,hp,noise,compress
F,B=sys.argv[1:3];H=os.path.dirname(os.path.abspath(__file__));SR=48000;TAU=2*np.pi
assert sfx.SR==SR
T=json.load(open(f'{H}/{F}/timing.json'));EV=json.load(open(f'{B}/events.json'))['ev'];D=T['dur'];n=int(D*SR)+SR
mus=np.zeros((n,2));fx=np.zeros((n,2));rng=np.random.default_rng(3)
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=len(b):return
    x=x[:len(b)-i];b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
hz=lambda m:440*2**((m-69)/12)
def tone(m,kind='kal'):
    d={'kal':1.2,'mar':.8,'glo':1.8,'piz':.5,'bas':.5,'cel':1.6,'bsn':.34,'cla':.34,'pad':3.2}[kind];t=np.arange(int(d*SR))/SR;f=hz(m);s=lambda k,a,tau:a*np.sin(2*np.pi*f*k*t)*np.exp(-t/tau)
    if kind=='kal':x=s(1,1,.45)+s(2,.18,.2)+s(5.4,.22,.05)
    elif kind=='mar':x=s(1,1,.28)+s(4,.3,.07)+s(9.2,.1,.02)
    elif kind=='glo':x=s(1,1,.6)+s(2.76,.4,.25)+s(5.4,.2,.1)
    elif kind=='cel':x=s(1,1,.6)+s(3,.12,.2)+s(4,.18,.25)
    elif kind=='piz':x=sum(s(k,1/k**1.3,.16/k**.5) for k in range(1,7))
    elif kind=='bas':x=s(1,1,.2)+s(2,.5,.14)+s(3,.25,.08)
    elif kind in('bsn','cla'):
        ks=range(1,9) if kind=='bsn' else (1,3,5,7);x=sum(np.sin(2*np.pi*f*k*t)/k for k in ks)*np.minimum(1,t/.02)*np.clip((d-t)/.08,0,1);x=lp(x,1800);return x*.5
    else:x=sum(np.sin(2*np.pi*f*q*t)*a for q,a in((1,.6),(1.004,.5),(2,.15)))*np.minimum(1,t/.8)*np.clip((d-t)/1.2,0,1);return x
    x[:48]*=np.linspace(0,1,48);return x
def fade(x,a=.02,b=.05):
    i,j=int(a*SR),int(b*SR);x=x.copy();x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j);return x
def nz(d,lo,hi,a=.1,b=.3):return fade(bp(noise(d),lo,hi),min(a,d/3),min(b,d/3))
W=lambda i,x,k=0:[q[1] for q in T['seg'][i]['w'] if ''.join(c for c in q[0].lower() if c.isalnum()).startswith(x)][k]
s=lambda i:T['seg'][i]['t0']
CFG={'factory':lambda:dict(bpm=116,ch=[[48,55,60,64],[45,52,57,60],[41,53,57,60],[43,55,59,62]],stop=[(W('a3','rejected')-.08,s('a4')-.05)],lead='cla'),
 'panama':lambda:dict(bpm=104,ch=[[50,57,62,66],[47,54,62,66],[43,55,59,62],[45,57,61,64]],stop=[(s('p8')-.1,99)],lead='kal'),
 'surtsey':lambda:dict(bpm=96,ch=[[45,52,57,60],[41,53,57,60],[48,55,60,64],[43,55,59,62]],stop=[(0,s('s3')-.1),(s('s7')+.0,s('s7')+.1)],lead='mar'),
 'birthday':lambda:dict(bpm=112,ch=[[48,55,60,64],[43,55,59,62],[45,52,57,60],[41,53,57,60]],stop=[(W('b3','twentythree')-.05,s('b4')-.15),(W('b8','unless')-.1,99)],lead='piz'),
 'mascot':lambda:dict(bpm=100,ch=[[48,55,59,64],[45,52,55,60],[41,53,57,60],[43,50,57,59]],stop=[(s('m5')-.05,W('m6','checked')),(W('m10','not')-.05,W('m10','watch')-.1),(W('m11','change')+.6,99)],lead='pulse'),
 'flam':lambda:dict(bpm=18*240/D,ch=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],stop=[(W('f3','creepy')-.05,W('f3','creepy')+.75),(W('f4','two')+.1,W('f4','two')+.7),(W('f8','number')+.05,W('f8','oops')-.3),(W('f10','you')-.1,W('f10','can',1)+.25)],lead='piz'),
 'zoo':lambda:dict(bpm=18*240/D,ch=[[41,57,60,65],[38,57,60,65],[46,58,62,65],[48,55,58,64]],stop=[(W('z3','plot')-.1,W('z3','elephants')),(W('z4','no')-.1,W('z4','ending')+.45),(W('z5','dead')-.05,W('z6','still')-.1),(W('z7','first')-.35,W('z7','first'))],lead='piz'),
 'qr':lambda:dict(bpm=17*240/D,ch=[[48,55,60,64],[45,57,60,64],[41,57,60,65],[43,55,59,65]],stop=[(W('q1','works')-.3,W('q1','works')+.45),(W('q3','backup')-.15,W('q3','backup')+.4),(W('q8','lose')-.1,s('q9')-.05)],lead='piz'),
 'qrmake':lambda:dict(bpm=18*240/D,ch=[[43,55,59,62],[40,55,59,64],[48,55,60,64],[50,57,60,66]],stop=[(W('b1','scratch'),s('b2')-.1),(W('b8','blobs')-.05,W('b8','so')-.1),(W('b9','scan'),s('b10'))],lead='piz'),
 'recipe':lambda:dict(bpm=16*240/D,ch=[[41,57,60,64],[43,55,59,62],[45,57,60,64],[48,55,60,64]],stop=[(W('r3','gone')-.1,s('r4')-.1),(W('r5','glass')-.1,s('r6')-.1),(W('r6','small'),s('r8')-.1)],lead='piz'),
 'plugin':lambda:dict(bpm=17*240/D,ch=[[48,55,60,64],[43,55,59,62],[45,57,60,64],[41,57,60,65]],stop=[(W('p2','and'),s('p3')-.1),(W('p7','run')-.05,W('p7','so')-.1),(W('p8','gone')-.05,s('p9')-.05)],lead='piz'),
 'repo':lambda:dict(bpm=16*240/D,ch=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],stop=[(W('g2','button'),s('g3')-.05),(W('g7','breaks')-.05,s('g8')-.1),(W('g9','lot'),s('g10')-.05)],lead='piz'),
 'connect':lambda:dict(bpm=17*240/D,ch=[[43,55,59,62],[40,55,59,64],[48,55,60,64],[50,57,60,66]],stop=[(W('c1','and')-.05,W('c1','pizza')),(W('c6','and'),W('c6','oh')+.55),(W('c7','door'),s('c8')-.05)],lead='piz'),
 'three':lambda:dict(bpm=17*240/D,ch=[[41,57,60,64],[45,57,60,64],[46,58,62,65],[48,55,58,64]],stop=[(W('k2','but')-.05,s('k3')-.05),(W('k4','locked')-.05,W('k4','open')),(W('k7','add')-.05,W('k7','salt')+.15)],lead='piz'),
 'money':lambda:dict(bpm=30*240/D,ch=[[48,55,60,64],[45,57,60,64],[41,57,60,65],[43,55,59,65]],stop=[(W('m6','hundred')-.05,W('m6','same')+.5),(W('m8','oh')-.05,W('m8','double')+.15),(W('m10','is'),s('m11')-.1)],lead='piz'),
 'igra':lambda:dict(bpm=round(D*112/240)*240/D,ch=[[43,55,59,62],[40,55,59,64],[48,55,60,64],[50,57,60,66]],stop=[(W('i1','а')-.05,W('i1','работает')+.1),(W('i8','ай')-.05,s('i9')-.1)],lead='piz'),
 'start':lambda:dict(bpm=92,ch=[[48,55,60,64],[45,57,60,64],[41,57,60,65],[43,55,59,62]],stop=[(W('d2','you')-.1,W('d2','so')-.1),(W('d6','no')-.05,W('d6','goes')+.5),(W('d8','holes')-.1,s('d9')-.1)],lead='piz'),
 'pier':lambda:dict(bpm=118,ch=[[43,55,59,62],[40,52,55,59],[48,55,60,64],[50,54,57,62]],stop=[(W('p5','is')-.03,W('p5','gone')+.35),(W('p8','just')-.05,99)],lead='mar')}[F]()
bt=60/CFG['bpm'];sil=lambda t:any(a<=t<b for a,b in CFG['stop']);end=D-.02 if F in('flam','zoo','qr','qrmake','recipe','plugin','repo','connect','three','money','igra') else D-2.3
def pulse(m,d=.16,duty=.25,to=0):
    t=np.arange(int(d*SR))/SR;f=hz(m)*2**(to*t/d/12);x=np.where((np.cumsum(f)/SR)%1<duty,1.,-1.)*np.exp(-t/(d*.6));return fade(lp(x-x.mean(),6000),.002,.02)*.5
MEL=[76,None,79,83,None,81,79,None,72,None,76,79,None,76,72,None,69,None,72,77,None,76,72,None,74,None,71,74,79,None,78,None]
k=0;t=t00=0. if F in('flam','zoo','qr','qrmake','recipe','plugin','repo','connect','three','money','igra') else .1
while t<end:
    c=CFG['ch'][(k//8)%4]
    if F=='start':c=[m+[0,5,-2,3][(k//128)%4] for m in c] # long video: a new key every 16 bars
    q=k%8;e=min(1,.55+t/D*.6)
    if not sil(t):
        if F=='factory':
            if q%2==0:put(mus,tone(c[0]-(0 if q%4==0 else 5)+0,'bsn'),t,.5*e,-.2)
            else:put(mus,tone(c[2],'mar'),t,.32*e,.2);put(mus,tone(c[3],'mar'),t,.28*e,.3)
            if t>s('a2') and q in(0,3,4,6):put(mus,tone(c[1+(k*5)%3]+12,'cla'),t,.22*e,.25)
            if q%4==2:put(mus,sfx.clack(1.2),t,.12)
            if q%4==0:put(mus,sfx.thump(1),t,.25)
        elif F=='panama':
            put(mus,tone(c[[0,2,1,3,2,3,1,2][q]]+12,'kal'),t,.42*e*(1 if q%2==0 else .7),[-.3,.3][q%2])
            if q in(0,5):put(mus,tone(c[0],'bas'),t,.5*e)
            if q in(2,6):put(mus,sfx.clack(1.5),t,.1,.4)
            if t>s('p5') and q%4==0:put(mus,tone(c[3]+12,'glo'),t,.1,.2)
        elif F=='surtsey':
            if q==0:
                for m in c[1:]:put(mus,tone(m,'pad'),t,.16)
            if t>s('s4') or q%2==0:put(mus,tone(c[[0,1,2,3,2,1,3,2][q]]+12,'mar'),t,.32*e*(1 if q%2==0 else .6),[-.3,.3][q%2])
            if q==0:put(mus,tone(c[0],'bas'),t,.45)
        elif F=='pier':
            if q%2==0:put(mus,tone(c[0] if q%4==0 else c[0]+7,'bas'),t,.7*e)
            else:[put(mus,tone(m+12,'piz'),t,.2*e,.25) for m in c[1:]]
            if t>s('p2')-.2:put(mus,tone(c[[1,2,3,2,1,3,2,3][q]]+24,'mar'),t,.2*e*(1 if q%2==0 else .6),-.25)
            if q%4==2:put(mus,sfx.clack(1.3),t,.14,.2)
            if q%4==0:put(mus,sfx.thump(1,80),t,.22)
            put(mus,sfx.click(2.2),t,.05,-.3)
        elif F=='bright':
            if q in(0,3,6):put(mus,tone(c[0]-(12 if c[0]>44 else 0),'bas'),t,.8)
            if q%2==1:[put(mus,tone(m+(12 if i==0 else 0),'piz'),t,.2,.25) for i,m in enumerate(c[1:])]
            put(mus,tone(c[[1,3,2,3,1,2,3,2][q]]+24,'mar'),t,.17*(1 if q%2==0 else .6),-.3)
            z=[None,81,None,84,83,None,79,None,None,77,79,None,81,None,None,76][k%16]
            if z and t>5 and (k//16)%2:put(mus,tone(z,'cel'),t,.17,.2)
            if q%4==0:put(mus,sfx.thump(1,70),t,.34)
            if q%4==2:put(mus,sfx.clack(1.2),t,.17,.1)
            put(mus,sfx.click(2.3),t,.06*(1+q%2),-.3)
        elif F in('mascot','flam','zoo','qr','qrmake','recipe','plugin','repo','connect','three','money','igra','start'):
            if q in(0,3,6):[put(mus,tone(m+12,'cel'),t,.16 if q else .24,(i-1.5)/5) for i,m in enumerate(c[1:])]
            if q in(0,3,4,7):put(mus,tone(c[0]-12+(12 if q==7 else 0),'bas'),t,.75*e)
            if q in(2,6):put(mus,sfx.clack(1.4),t,.10,.2)
            put(mus,sfx.click(2.2),t,.05*(1+q%2),-.3)
            z=MEL[k%32]
            if z and t>s({'mascot':'m2','flam':'f2','zoo':'z2','qr':'q2','qrmake':'b2','recipe':'r2','plugin':'p2','repo':'g2','connect':'c2','three':'k2','money':'m2','igra':'i2','start':'a1'}[F]):put(mus,pulse(z),t,.13*e,.25)
        else:
            if q%2==0:put(mus,tone(c[0]+(0 if q%4==0 else 7),'piz'),t,.6*e,-.15)
            else:put(mus,tone(c[2+(q//2)%2],'piz'),t,.35*e,.2)
            if q in(3,7) and t>s('b5'):put(mus,tone(c[1+(k//4)%3]+24,'glo'),t,.1,.35)
            if q%4==2:put(mus,sfx.click(1.5),t,.08,.3)
    k+=1;t=t00+k*bt/2
if F=='surtsey':
    for i in range(4):put(mus,tone(33,'pad'),.0+i*2.7,.5);put(mus,tone(40,'pad'),1.2+i*2.7,.25)
c0=CFG['ch'][0];tend=D-2.1
if F in('factory','panama','surtsey'):
    for i,m in enumerate(c0):put(mus,tone(m+12,'cel'),tend+i*.09,.3);put(mus,tone(m,'pad'),tend,.12)
elif F=='pier':
    for i,m in enumerate((67,66,65,59)):put(mus,tone(m,'cla'),D-1.45+i*.22,.3)
    put(mus,tone(43,'bas'),D-.55,.5)
elif F in('flam','zoo','qr','qrmake','recipe','plugin','repo','connect','three','money','igra'):pass
elif F=='mascot':
    for i,m in enumerate((79,76,72,67)):put(mus,pulse(m,.2),D-1.75+i*.16,.16)
    put(mus,tone(48,'cel'),D-1.1,.35);put(mus,tone(64,'cel'),D-1.1,.2)
else:
    put(mus,tone(60,'piz'),D-1.5,.6);put(mus,tone(48,'piz'),D-1.2,.7)
PENT=[60,62,64,67,69,72,74,76,79,81,84,86]
if F=='surtsey':PENT=[57,60,62,64,67,69,72,74,76,79,81,84]
if F=='panama':PENT=[62,64,66,69,71,74,76,78,81,83,86,88]
def horn(lo):
    d=1.1;t=np.arange(int(d*SR))/SR;f=98 if lo else 131;return fade(lp(sum(np.sign(np.sin(2*np.pi*f*q*t))for q in(1,1.5)),700)*.4,.08,.35)
for x in EV:
    t,y,g,m,d=x['t'],x['type'],x.get('g',1) or 1,x.get('n',0) or 0,x.get('d',1);p=PENT[int(m)%len(PENT)];pan=((int(m)*37)%11-5)/12
    if y in('pop','icon'):put(fx,tone(p+12,'kal' if y=='pop' else 'glo'),t,.2*g,pan)
    elif y=='tile':put(fx,tone(p,'mar'),t,.42,pan);put(fx,nz(.35,300,2500,.01,.3),t,.10,pan)
    elif y=='drop':put(fx,tone(PENT[max(0,11-int(m)//2)%12],'cel'),t,.3,pan);put(fx,nz(.5,200,1800,.01,.4),t+.15,.16,pan)
    elif y=='station':put(fx,tone(p+12,'glo'),t,.26);put(fx,sfx.clack(.8),t,.22);put(fx,sfx.thump(1),t,.22)
    elif y=='clasp':put(fx,tone(PENT[5+int(m)],'cel'),t,.3);put(fx,sfx.clack(.6),t,.12)
    elif y=='match':
        for i,z in enumerate((72,76,79)):put(fx,tone(z,'glo'),t+i*.06,.24)
    elif y=='hit':put(fx,sfx.thump(1,60),t,.2 if x.get('soft') else .55)
    elif y in('sweep','air','whoosh'):put(fx,sfx.whoosh(.35),t-.08,.12 if y=='air' else .22)
    elif y=='fill':
        for i in range(24):put(fx,tone(60+i,'mar'),t+d*(i/24)**.9,.09+.004*i,(i%5-2)/5)
    elif y=='reject':put(fx,sfx.thump(1,55),t,.8);put(fx,sfx.clack(.5),t,.5);put(fx,tone(43,'bsn'),t+.02,.5);put(fx,tone(42,'bsn'),t+.3,.5)
    elif y=='thud':put(fx,sfx.thump(1),t,.45)
    elif y=='chute':put(fx,sfx.whoosh(.45),t,.25)
    elif y=='belt':
        for i in range(12):put(fx,sfx.click(.8),t+d*i/12,.14)
    elif y=='switch':put(fx,sfx.clack(1.1),t,.35);put(fx,tone(79,'glo'),t+.05,.15)
    elif y=='ok':
        for i,z in enumerate((67,72,76)):put(fx,tone(z+12,'glo'),t+i*.07,.2)
    elif y=='counter':
        for i in range(int(d*18)):put(fx,sfx.click(1.6),t+i/18,.13)
    elif y=='sign':put(fx,sfx.creak(1),t,.12);put(fx,sfx.thump(1),t+.18,.35)
    elif y=='gate':put(fx,sfx.creak(1),t-.1,.18);put(fx,sfx.thump(1,60),t+.35,.4)
    elif y=='coins':
        for i in range(int(d*12)):put(fx,tone(88+int(rng.integers(0,5)),'glo'),t+i/12,.08,rng.uniform(-.4,.4))
    elif y=='horn':put(fx,horn(x.get('lo')),t,.22*g,.15)
    elif y=='water':put(fx,nz(d+.4,250,2200,.3,.5),t,.16)
    elif y=='rise':
        for i in range(6):put(fx,tone(PENT[i+2],'cel'),t+i*d/6,.2)
    elif y=='pin':put(fx,sfx.click(1.2),t,.2);put(fx,tone(PENT[5],'glo'),t+.3,.12)
    elif y=='rain':
        put(fx,nz(d+.5,1500,8000,.3,.6),t,.09)
        for i in range(24):put(fx,sfx.click(2),t+rng.uniform(0,d),.05,rng.uniform(-.7,.7))
    elif y=='erupt':put(fx,nz(d,28,110,1.2,1.6),t,.55);put(fx,nz(d,150,600,1.2,1.6),t,.05)
    elif y=='boom':put(fx,sfx.thump(1,42),t,.8);put(fx,nz(1.4,40,300,.01,1.3),t,.5)
    elif y=='wind':put(fx,nz(d,300,1100,.6,.8),t,.09)
    elif y=='gulls':
        for i in range(9):
            q=np.arange(int(.28*SR))/SR;f=1500-1500*q+rng.uniform(-150,150);put(fx,fade(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*q/.28),.02,.05),t+rng.uniform(0,d),.035,rng.uniform(-.7,.7))
    elif y=='key':put(fx,sfx.click(rng.uniform(.75,1.1)),t,.2*g,rng.uniform(-.2,.2));put(fx,sfx.thump(1,150),t,.05*g)
    elif y=='mclick':put(fx,sfx.click(1.4),t,.4);put(fx,sfx.click(1.1),t+.08,.22)
    elif y=='step':put(fx,pulse(60+7*int(m),.035,.5),t,.10*g)
    elif y=='jump':put(fx,pulse(64+int(m),.16,.25,12),t,.16)
    elif y=='land':put(fx,pulse(48,.07,.5,-5),t,.2);put(fx,sfx.thump(1,110),t,.16)
    elif y=='born':[put(fx,pulse(z,.1),t+i*.07,.18) for i,z in enumerate((64,67,71,76,79,83))]
    elif y=='wipe':[put(fx,pulse(72+int(rng.integers(0,12)),.03,.5),t+i*.028,.07,rng.uniform(-.5,.5)) for i in range(10)];put(fx,sfx.whoosh(.35),t-.05,.14)
    elif y=='mark':put(fx,nz(.22,1500,6000,.05,.1),t,.14);put(fx,tone(PENT[5+int(m)],'glo'),t+.1,.14)
    elif y=='stop':put(fx,sfx.thump(1,50),t,.75);put(fx,pulse(45,.3,.5,-7),t,.3)
    elif y=='notify':put(fx,tone(79,'glo'),t,.22);put(fx,tone(84,'glo'),t+.1,.22)
    elif y=='strike':put(fx,nz(.3,900,4000,.05,.12),t,.22)
    elif y=='stomp':put(fx,sfx.thump(1,70),t,.6);put(fx,pulse(43,.12,.5,-7),t,.25)
    elif y=='good':[put(fx,tone(z,'glo'),t+i*.07,.2) for i,z in enumerate((72,76,79,84))]
    elif y=='line':[put(fx,sfx.click(1.6),t+i*.05,.16,-.2+i*.03) for i in range(13)]
    elif y=='depth':
        q=np.arange(int(d*SR))/SR;put(fx,fade(np.sin(TAU*np.cumsum(520*2**(-2.4*q/d))/SR),.03,.15),t,.13);put(fx,sfx.thump(1,45),t+d,.5)
    elif y=='snap':put(fx,sfx.clack(1),t,.7);put(fx,sfx.clack(.6),t+.004,.5);put(fx,sfx.thump(1,140),t,.25)
    elif y=='lift':put(fx,pulse(60,.5,.25,14),t,.14);put(fx,sfx.whoosh(.35),t,.12)
    elif y=='flop':put(fx,pulse(55,.18,.5,-14),t-.18,.2);put(fx,sfx.thump(1,85),t,.6);put(fx,sfx.clack(.6),t,.3)
    elif y in('foot','foot2'):put(fx,sfx.clack(1.7 if y=='foot' else 2.1),t,.14);put(fx,sfx.thump(1,130),t,.16)
    elif y=='slam':put(fx,sfx.whoosh(.3),t-.12,.14);put(fx,sfx.thump(1,60),t,.45)
    elif y=='clang':
        q=np.arange(int(.7*SR))/SR;f=rng.uniform(.94,1.06);z=sum(a*np.sin(TAU*h*f*q)*np.exp(-q/d) for h,a,d in((410,.5,.2),(977,.4,.13),(1630,.3,.09),(2710,.2,.05)));put(fx,z,t,.24*g,pan);put(fx,sfx.thump(1,55),t,.6*g);put(fx,nz(.3,500,4000,.01,.25),t,.12*g)
    elif y=='dive':put(fx,nz(.9,200,900,.1,.6),t,.2);[put(fx,tone(70+3*i,'mar'),t+.1+i*.09,.12) for i in range(5)]
    elif y=='pour':put(fx,nz(d,90,600,.15,.4),t,.35);[put(fx,sfx.thump(1,rng.uniform(70,110)),t+rng.uniform(0,d),.12) for _ in range(12)]
    elif y=='bonk':put(fx,sfx.clack(.7),t,.5);put(fx,tone(55,'mar'),t,.5);put(fx,tone(79,'glo'),t+.12,.15)
    elif y=='button':put(fx,sfx.click(.9),t,.5);put(fx,sfx.thump(1,120),t,.3)
    elif y=='pumps':
        q=np.arange(int(d*SR))/SR;z=np.sign(np.sin(TAU*np.cumsum(38+16*q/d)/SR))*.5;put(fx,fade(lp(z,420),.08,.12),t,.3);put(fx,nz(d,700,5000,.15,.25),t,.16,.4)
    elif y=='spurt':put(fx,pulse(58,.35,.5,16),t,.16,.4);put(fx,nz(.4,800,5000,.02,.3),t,.16,.4)
    elif y=='plop':put(fx,nz(.35,300,2500,.01,.3),t,.22,.4);put(fx,tone(74,'mar'),t,.2,.4)
    elif y=='block':put(fx,sfx.thump(1,75),t,.5*g);put(fx,tone(PENT[int(m)],'mar'),t,.35)
    elif y=='fillup':put(fx,nz(d+.3,200,1800,.2,.4),t,.22)
    elif y=='zip':put(fx,nz(.22,600+90*int(m),3000+200*int(m),.05,.12),t,.12,pan)
    elif y=='shimmer':[put(fx,tone(z,'glo'),t+i*.05,.12) for i,z in enumerate((74,79,83,86,91))]
    elif y=='unpop':put(fx,pulse(76,.14,.25,-14),t,.16)
    elif y=='gull':
        for i in range(2):
            q=np.arange(int(.26*SR))/SR;put(fx,fade(np.sin(TAU*np.cumsum(1500-1500*q)/SR)*np.sin(np.pi*q/.26),.02,.05),t-.35+i*.3,.09,.2)
    else:raise SystemExit('no sound for '+y)
if F=='surtsey':put(fx,nz(D+.5,120,700,1,1.5)*(1+.4*np.sin(np.arange(int(round((D+.5)*SR)))/SR*.9)),0,.05)
v,_=sf.read(B+'/voice.wav');v=compress(v);vv=np.zeros(n);vv[:len(v)]=v[:n]
act=np.abs(vv)>.02;env=np.convolve(np.maximum.reduceat(np.abs(vv),np.arange(0,n,480))>.03,np.ones(26)/26,'same');env=np.interp(np.arange(n),np.arange(len(env))*480,np.clip(env*1.6,0,1))[:,None]
rms=lambda x,m:np.sqrt((x[m]**2).mean());vv*=.12/rms(vv,act)
mm=np.abs(mus).max(1)>.004;mus*=.055/rms(mus.mean(1),mm)
ir=np.exp(-np.arange(int(.9*SR))/SR/.22)*rng.standard_normal(int(.9*SR))*.02;from scipy.signal import fftconvolve as fc
def rev(b):return b+np.stack([fc(b[:,1-c],np.roll(ir,c*311))[:n] for c in(0,1)],1)*.6
fx*=.5
mix=rev(mus)*(1-.5*env)+rev(fx)*(1-.35*env)+vv[:,None];
if F in('flam','zoo','qr','qrmake','recipe','plugin','repo','connect','three','money','igra'):# loop: what rings on after the end is laid over the start
    q=int(round(D*SR));tail=mix[q:].copy();mix=mix[:q];mix[:len(tail)]+=tail*np.linspace(1,0,len(tail))[:,None]
else:mix=mix[:int(D*SR)];mix[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]
mix=np.tanh(mix*1.1);sf.write(B+'/mix.wav',mix*.9/max(1e-6,np.abs(mix).max()),SR);print(F,'ok',round(D,2))
