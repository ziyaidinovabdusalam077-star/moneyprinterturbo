# Builds the film's code step by step (raw bits, 8 masks, scores), proves it against segno and two scanners, writes data.json
# Needs: segno zxing-cpp opencv-python-headless numpy
import segno,numpy as np,cv2,zxingcpp,json,os
MSG='SEND PIZZA';N=21
fn=np.zeros((N,N),bool);fn[:9,:9]=fn[:9,-8:]=fn[-8:,:9]=1;fn[6,:]=fn[:,6]=1
order=[];c=N-1;up=True
while c>0:
    if c==6:c-=1
    for r in(range(N-1,-1,-1) if up else range(N)):
        for q in(c,c-1):
            if not fn[r,q]:order.append((r,q))
    up=not up;c-=2
assert len(order)==208
mk=[lambda r,c:(r+c)%2==0,lambda r,c:r%2==0,lambda r,c:c%3==0,lambda r,c:(r+c)%3==0,lambda r,c:(r//2+c//3)%2==0,lambda r,c:(r*c)%2+(r*c)%3==0,lambda r,c:((r*c)%2+(r*c)%3)%2==0,lambda r,c:((r+c)%2+(r*c)%3)%2==0]
def score(a):
    s=0
    for m in(a,a.T):
        for row in m:
            t=''.join(map(str,row));i=0
            while i<N:
                j=i
                while j<N and t[j]==t[i]:j+=1
                if j-i>=5:s+=j-i-2
                i=j
            for i in range(N-10):s+=40*(t[i:i+11] in('10111010000','00001011101'))
    s+=3*sum(len({a[r,c],a[r+1,c],a[r,c+1],a[r+1,c+1]})==1 for r in range(N-1) for c in range(N-1))
    p=100*a.sum()/N/N;return int(s+10*int(abs(p-50)/5))
def rd(a):
    i=(np.kron(np.pad(1-a,4,constant_values=1),np.ones((12,12)))*255).astype('uint8');return[b.text for b in zxingcpp.read_barcodes(i)],cv2.QRCodeDetector().detectAndDecode(i)[0]
A=[np.array([list(r) for r in segno.make(MSG,version=1,error='q',mode='byte',mask=k,boost_error=False).matrix]).astype(int) for k in range(8)]
raw=[''.join(str(int(a[r,c])^int(mk[k](r,c))) for r,c in order) for k,a in enumerate(A)]
assert len(set(raw))==1;raw=raw[0]
want='0100'+format(len(MSG),'08b')+''.join(format(ord(x),'08b') for x in MSG)+'0000'
assert raw.startswith(want),(raw,want)
S=[score(a) for a in A];best=int(np.argmin(S))
print('scores',S,'best',best,'segno picks',segno.make(MSG,version=1,error='q',mode='byte',boost_error=False).mask,'black share',A[best].mean())
for k in range(8):print(k,rd(A[k]))
json.dump(dict(msg=MSG,raw=raw,order=[list(map(int,o)) for o in order],best=best,scores=S,masks=[[''.join(map(str,r)) for r in a.tolist()] for a in A]),open(os.path.dirname(os.path.abspath(__file__))+'/data.json','w'))
