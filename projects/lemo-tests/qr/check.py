# Proof for the film: which bites a level H code survives. Needs: segno zxing-cpp opencv-python-headless pillow numpy
import segno,numpy as np,cv2,json
import zxingcpp
from PIL import Image
MSG='NICE TRY. STILL HERE'
N=25
def cwmap():
    f=np.zeros((N,N),bool);f[:9,:9]=f[:9,-8:]=f[-8:,:9]=1;f[6,:]=f[:,6]=1;f[16:21,16:21]=1
    o=[];c=N-1;up=True
    while c>0:
        if c==6:c-=1
        for r in (range(N-1,-1,-1) if up else range(N)):
            for q in(c,c-1):
                if not f[r,q]:o.append((r,q))
        up=not up;c-=2
    m=-np.ones((N,N),int)
    for i,(r,q) in enumerate(o):
        if i//8<44:m[r,q]=i//8
    return m,f
M,F=cwmap()
def img(a,z=12,q=4):
    b=np.pad(1-a,q,constant_values=1);return (np.kron(b,np.ones((z,z)))*255).astype('uint8')
def rd(a):
    i=img(a);z=[d.text for d in zxingcpp.read_barcodes(i)];c=cv2.QRCodeDetector().detectAndDecode(i)[0]
    try:ar=cv2.QRCodeDetectorAruco().detectAndDecode(i)[0]
    except Exception as e:ar='err'
    return z,c,ar
if __name__=='__main__':
    for mask in range(8):
        a=np.array([list(r) for r in segno.make(MSG,version=2,error='h',mask=mask,boost_error=False,micro=False).matrix])
        e=a.copy();e[(M>=0)&(M<14)]=0
        e15=a.copy();e15[(M>=0)&(M<16)]=0
        k=a.copy();k[:7,:7]=0
        print(mask,a.shape,rd(a),'eaten',rd(e),'16',rd(e15),'corner',rd(k),'black of eaten',int(a[(M>=0)&(M<14)].sum()))
    for r in M:print(' '.join('%2d'%v if v>=0 else ' .' for v in r))
