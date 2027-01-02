import math,io,numpy as np,urllib.request as U,concurrent.futures as F,sys
from PIL import Image
def run(Z,B):
    n=2**Z;X=lambda lo:int((lo+180)/360*n);Y=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    x0,x1,y0,y1=X(B[0]),X(B[2]),Y(B[3]),Y(B[1])
    def g(q):
        for k in range(5):
            try:return q,Image.open(io.BytesIO(U.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{q[0]}/{q[1]}.png',timeout=15).read())).convert('RGB')
            except Exception as e:er=e
        raise er
    im=Image.new('RGB',((x1-x0+1)*256,(y1-y0+1)*256))
    with F.ThreadPoolExecutor(24) as ex:
        for (x,y),t in ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):im.paste(t,((x-x0)*256,(y-y0)*256))
    a=np.asarray(im).astype(np.float32);h=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    np.save(f'h{Z}.npy',h.astype(np.float32));open(f'h{Z}.txt','w').write(f'{x0} {y0} {x1+1} {y1+1}');print(Z,h.shape,h.min(),h.max())
run(int(sys.argv[1]),eval(sys.argv[2]))
