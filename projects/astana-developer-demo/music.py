import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;N=36*SR;rng=np.random.default_rng(5);B=.6;ST=[12,13.8,15.6,17.4,19.5];dry=np.zeros((2,N+SR*6));wet=np.zeros_like(dry)
f=lambda m:440*2**((m-69)/12);flt=lambda x,c,k='low':sosfilt(butter(2,c,k,fs=SR,output='sos'),x)
def put(b,x,t,g=1,p=0):
    i=int(t*SR);n=min(len(x),b.shape[1]-i);b[0,i:i+n]+=x[:n]*g*np.sqrt((1-p)/2);b[1,i:i+n]+=x[:n]*g*np.sqrt((1+p)/2)
T=lambda d:np.arange(int(d*SR))/SR
def pad(m,d,c):
    t=T(d+1.2);e=np.minimum(1,t/.5)*np.clip((d+1.2-t)/1.2,0,1);return[flt(sum(2*((f(m+q)*t+rng.random())%1)-1 for q in(-.09,0+s,.08)),c)*e for s in(.02,-.03)]
def pluck(m,d=1.1):t=T(d);x=sum(np.sin(2*np.pi*f(m)*h*t)*np.exp(-t*(4+3*h))/h for h in range(1,6));return x*np.minimum(1,t/.003)
def kick():t=T(.45);return np.sin(2*np.pi*(46*t+90*(1-np.exp(-t*32))/32))*np.exp(-t*8)
def hat():t=T(.08);return flt(rng.standard_normal(len(t)),7000,'high')*np.exp(-t*65)
def clap():t=T(.3);return flt(rng.standard_normal(len(t)),[900,4500],'band')*np.exp(-t*20)
def boom():t=T(2.8);return np.sin(2*np.pi*(36*t+34*(1-np.exp(-t*8))/8))*np.exp(-t*1.7)+flt(rng.standard_normal(len(t)),260)*np.exp(-t*6)
def rise(d):
    t=T(d);p=t/d;x=rng.standard_normal(len(t));return sum(flt(x,[c,c*1.6],'band')*np.exp(-((p-q)/.22)**2) for c,q in((400,.2),(900,.5),(2000,.78),(4500,1)))*p**2
CH=[(38,[62,65,69,72]),(34,[62,65,70,74]),(41,[60,65,69,72]),(36,[60,64,67,74])]
for b in range(15):
    t=b*4*B;r,c=CH[b%4]
    if t>=36:break
    d=min(4*B,36-t);cut=500 if t<4.6 else 1100 if t<21.6 else 800 if t<31 else 1700
    for j,m in enumerate(c):
        l,q=pad(m,d,cut);put(wet,l,t,.035,-.6+j*.3);put(wet,q,t,.035,.6-j*.3)
    s=T(d);bs=np.sin(2*np.pi*f(r)*s)+.3*np.sin(4*np.pi*f(r)*s);put(dry,bs*np.minimum(1,s/.02)*np.clip((d-s)/.1,0,1),t,.13 if t>=4.7 else .07)
    for q in range(8):
        a=t+q*B/2
        if a>=35:break
        if a<4.3 and q%2:continue
        put(wet,pluck(c[[0,2,1,3,2,3,1,2][q]]+12),a,.1 if 22.8<=a<31.2 else .075,.6*np.sin(q*2.1))
for k in range(60):
    a=k*B
    if 9.6<=a<21.6 or 31.2<=a<34.8:
        put(dry,kick(),a,.34);put(dry,hat(),a+B/2,.05,.3)
        if k%2:put(wet,clap(),a,.07)
    elif 24<=a<31.2 and k%2==0:put(dry,kick(),a,.2)
for t,d in((4.2,2.2),(23.4,1.8),(31.2,2.2)):put(wet,rise(d),t-d,.2);put(dry,boom(),t,.36)
put(dry,boom(),9.6,.25);put(dry,boom(),34.8,.25)
for i in range(18):put(wet,pluck(62+[0,3,7,10,12,15][i%6]+12*(i//6),.5),7.2+i*2.4/18,.07,rng.uniform(-.6,.6))  # floors stacking up
for i in range(5):put(wet,rise(.9),ST[i]-.1,.1,-.4+.2*i);[put(wet,pluck(m,1.4),ST[i]+1.15,.13) for m in(81+i*0,86)]
k=T(2.6);ir=np.stack([flt(rng.standard_normal(len(k)),5000)*np.exp(-k*2.6) for _ in'lr']);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
m=np.stack([dry[c]+.75*wet[c]+.6*fftconvolve(wet[c],ir[c])[:dry.shape[1]] for c in(0,1)])[:,:N]
t=np.arange(N)/SR;m*=np.minimum(1,t/.05)*np.clip((36-t)/1.5,0,1);m=np.tanh(m/abs(m).max()*1.7)*.85;sf.write('music.wav',m.T,SR)
