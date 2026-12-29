"""upload.py <video.mp4> <YOUTUBE.md> [thumbnail.jpg]: send one video to YouTube through Upload-Post, always PRIVATE.

The owner publishes it in YouTube Studio. The API key is added by the network proxy (environment secret for
api.upload-post.com); outside that environment set UPLOAD_POST_KEY. Never commit a key.
"""
import json,os,re,sys,uuid,requests
A='https://api.upload-post.com/api/';video,md=sys.argv[1:3];thumb=sys.argv[3] if len(sys.argv)>3 else None;when=os.environ.get('WHEN')  # WHEN=2026-12-29T08:20:00Z: Upload-Post sends it to YouTube then
s=open(md).read()
def sec(name):
    m=re.search(rf'^## {name}[^\n]*\n(.*?)(?=^## |\Z)',s,re.M|re.S);return m[1].strip() if m else ''
m=re.search(r'\*\*Title:\*\*\s*(.+)',s)
title=(m[1] if m else sec('Titles?').splitlines()[0]);title=re.sub(r'^\s*(\d+\.|-)\s*|\*\*|\s*\(recommended\)','',title).strip()
# lines with an unfilled [link ...] placeholder must not reach viewers
desc='\n'.join(l for l in sec('Description').splitlines() if '[link' not in l);desc=re.sub(r'\n{3,}','\n\n',desc)
tags=[t.strip() for t in sec('Tags').replace('\n',' ').split(',') if t.strip()]
assert title and desc and tags and len(title)<=100 and len(desc.encode())<=5000 and not re.search('[<>]',title+desc),(title,len(desc.encode()))
rid=str(uuid.uuid4());data=[('user',os.environ.get('UPLOAD_POST_USER','default')),('platform[]','youtube'),('request_id',rid),('title',title),('youtube_title',title),('youtube_description',desc),('privacyStatus','private'),('selfDeclaredMadeForKids','false'),('async_upload','true')]+[('tags[]',t) for t in tags]
if when:data+=[('scheduled_date',when)]
print(json.dumps(dict(title=title,tags=len(tags),description=desc),ensure_ascii=False,indent=1))
if '--dry' in os.environ.get('MODE',''):sys.exit()
f={'video':(os.path.basename(video),open(video,'rb'),'video/mp4')}
if thumb:f['thumbnail']=(os.path.basename(thumb),open(thumb,'rb'),'image/jpeg')
print('request_id',rid,flush=True)  # if the answer is lost, look this id up before sending again
h={'Idempotency-Key':rid};k=os.environ.get('UPLOAD_POST_KEY')
if k:h['Authorization']='Apikey '+k
r=requests.post(A+'upload',data=data,files=f,headers=h,timeout=1800,allow_redirects=False);print(r.status_code,r.text[:1500])
