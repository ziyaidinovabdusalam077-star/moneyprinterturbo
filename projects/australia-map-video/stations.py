import requests,io,csv,json,collections,concurrent.futures as cf
inv=[l for l in open('data/ghcnd-inventory.txt') if l.startswith('AS')]
best={}
for l in inv:
    p=l.split()
    if p[3]!='PRCP' or int(p[4])>1986 or int(p[5])<2016:continue
    la,lo=float(p[1]),float(p[2]);
    if not(112<lo<154.5 and -44<la<-10):continue
    k=(round(la/1.1),round(lo/1.1));best.setdefault(k,[]).append((int(p[5])-int(p[4]),p[0],la,lo))
S=[x for v in best.values() for x in sorted(v)[-2:]]
S+=[(0,l.split()[0],float(l.split()[1]),float(l.split()[2])) for l in inv if l.split()[0] in('ASN00014015','ASN00031011','ASN00066062','ASN00086071','ASN00009034','ASN00040223','ASN00015590','ASN00016007','ASN00017043')]
print(len(S))
ses=requests.Session();ses.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=24))
def g(s):
    for _ in range(3):
        try:
            r=ses.get(f'https://noaa-ghcn-pds.s3.amazonaws.com/csv/by_station/{s[1]}.csv',timeout=60);break
        except Exception:pass
    else:return None
    a=collections.defaultdict(lambda:[0,0]);
    for l in r.text.splitlines()[1:]:
        c=l.split(',')
        if c[2]=='PRCP' and '1986'<=c[1][:4]<='2020' and not c[5]:x=a[c[1][:4]];x[0]+=int(c[3])/10;x[1]+=1
    y=[v[0]*365/v[1] for v in a.values() if v[1]>=340]
    return [s[1],s[2],s[3],sum(y)/len(y),len(y)] if len(y)>=10 else None
with cf.ThreadPoolExecutor(20) as e:R=[r for r in e.map(g,S) if r]
json.dump(R,open('data/rain.json','w'));print(len(R));R.sort(key=lambda r:r[3]);print(R[:4],R[-4:])
