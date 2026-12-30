import re,requests,time,io,sys
import pyarrow.parquet as pq,pyarrow as pa,pyarrow.compute as pc
from concurrent.futures import ThreadPoolExecutor as P
B='https://overturemaps-us-west-2.s3.amazonaws.com/';R='2026-12-16.0'
s=requests.Session();s.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=48,max_retries=4))
class F(io.RawIOBase):
    def __init__(f,k,n):f.k,f.n,f.p=k,n,0
    def readable(f):return True
    def seekable(f):return True
    def tell(f):return f.p
    def seek(f,o,w=0):f.p=[o,f.p+o,f.n+o][w];return f.p
    def read(f,n=-1):
        if n is None or n<0:n=f.n-f.p
        if n==0:return b''
        r=s.get(B+f.k,headers={'Range':f'bytes={f.p}-{min(f.n,f.p+n)-1}'},timeout=90);r.raise_for_status();f.p+=len(r.content);return r.content
def ls(th,ty):
    o=[];t=''
    while 1:
        x=s.get(B,params={'list-type':2,'prefix':f'release/{R}/theme={th}/type={ty}/',**({'continuation-token':t} if t else {})}).text
        o+=[(a,int(b)) for a,b in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>',x)]
        m=re.search(r'<NextContinuationToken>([^<]+)',x)
        if not m:return o
        t=m[1]
def q(name,th,ty,cols,b):
    t0=time.time();K=ls(th,ty)
    def meta(k):
        f=pq.ParquetFile(F(*k),pre_buffer=False);m=f.metadata;ix={m.row_group(0).column(i).path_in_schema:i for i in range(m.num_columns)};o=[]
        for g in range(m.num_row_groups):
            r=m.row_group(g);S=lambda c:r.column(ix['bbox.'+c]).statistics
            if S('xmin').min<b[1] and S('xmax').max>b[0] and S('ymin').min<b[3] and S('ymax').max>b[2]:o.append(g)
        return k,o
    with P(32) as e:M=[m for m in e.map(meta,K) if m[1]]
    def rd(a):
        k,g=a;f=pq.ParquetFile(F(*k),pre_buffer=True);T=f.read_row_group(g,columns=[c for c in cols if c in f.schema_arrow.names]+['bbox'])
        x=lambda c:pc.struct_field(T['bbox'],c)
        return T.filter(pc.and_(pc.and_(pc.less(x('xmin'),b[1]),pc.greater(x('xmax'),b[0])),pc.and_(pc.less(x('ymin'),b[3]),pc.greater(x('ymax'),b[2]))))
    J=[(k,g) for k,o in M for g in o]
    with P(8) as e:T=pa.concat_tables(list(e.map(rd,J)),promote_options='default')
    pq.write_table(T,name+'.parquet');print(name,len(K),'files',len(J),'groups',T.num_rows,'rows',round(time.time()-t0),'s',flush=True)
W=(55.08,55.45,24.98,25.33);N=(55.225,55.315,25.155,25.235)
A=dict(bld=('buildings','building',['id','names','height','num_floors','class','has_parts','geometry'],N),
part=('buildings','building_part',['building_id','height','min_height','num_floors','geometry'],N),
road=('transportation','segment',['id','subtype','class','names','connectors','access_restrictions','speed_limits','road_flags','geometry'],W),
water=('base','water',['subtype','class','names','geometry'],W),land=('base','land',['subtype','class','names','geometry'],W),
use=('base','land_use',['subtype','class','names','geometry'],N),place=('places','place',['names','categories','confidence','geometry'],N))
for k in sys.argv[1:] or A:q(k,*A[k])
