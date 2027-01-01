"""kit.py <short dir> <timing.json> <data dir> <hyperframes project dir>: builds index.html and events.json for one Short.

A Short is a folder with script.json, film.py (python: SVG symbols, scenes, map layers, sounds) and scenes.js (the moves).
Times come from the spoken words: "[[w('s1','sea')]]" in the html, w('s1','sea') in scenes.js. See README.md.
"""
import json,math,sys,os,re
P,TJ,DATA,O=sys.argv[1:5];K=os.path.dirname(os.path.abspath(__file__))
T=json.load(open(TJ));SEG=T['seg'];txt={s['id']:s['text'] for s in json.load(open(P+'/script.json'))['segments']}
# the voice may return "In 1899" as one word: split it by length
for s_ in SEG.values():
    n=[]
    for x,b,e in s_['w']:
        p=x.split();L=len(x);c=0
        for q in p:n.append([q,round(b+(e-b)*c/L,3),round(b+(e-b)*(c+len(q))/L,3)]);c+=len(q)+1
    s_['w']=n
nz=lambda w:re.sub(r'[^a-z0-9-]','',w.lower());DUR=round(T['dur'],4) if os.environ.get('LOOP') else round(T['dur']+.6,2)  # LOOP=1: the film ends where timing.json ends and starts again
def w(s,x,n=0):
    h=[a for a in SEG[s]['w'] if nz(a[0]).startswith(x)];assert len(h)>n,(s,x,[a[0] for a in SEG[s]['w']]);return h[n][1]
a=lambda s:SEG[s]['t0']
z=lambda s:SEG[s]['t1']
# --- map helpers: Mercator, 10 units per degree
mx=lambda lo:lo*10
my=lambda la:-math.degrees(math.log(math.tan(math.pi/4+math.radians(la)/2)))*10
def feats(n):return json.load(open(f'{DATA}/{n}.geojson'))['features']
def geo(g,tol=.05,mina=0,box=None):
    """shapely shape (lon/lat) -> svg path; tol in degrees"""
    from shapely.geometry import box as B
    from shapely import make_valid
    if box:g=make_valid(g).intersection(B(*box))
    g=g.simplify(tol);o=[];d=3 if tol<.02 else 2
    flat=lambda q:[y for x in q.geoms for y in flat(x)] if hasattr(q,'geoms') else [q]
    for p in flat(g):
        if p.geom_type!='Polygon' or p.area<mina:continue
        for r in [p.exterior,*p.interiors]:o.append('M'+'L'.join(f'{mx(x):.{d}f} {my(y):.{d}f}' for x,y in r.coords)+'Z')
    return ''.join(o)
def layer(d,fill,stroke='#8d7d57',sw=2.5,id='',extra=''):
    return f'<path {f"id={chr(34)}{id}{chr(34)} " if id else ""}d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" fill-rule="evenodd" vector-effect="non-scaling-stroke" {extra}/>'
def shade(d,dx=7,dy=10):return f'<g class="shade" data-o="{dx},{dy}" fill="#7d6b45" opacity=".5"><path d="{d}" fill-rule="evenodd"/></g>'
# --- html helpers
trk=[20]
def nt():trk[0]+=1;return trk[0]
def scene(id,t0,t1,bg,body,zi=6):
    """full-screen scene: #id is the clip, #id_ is what you move"""
    return f'<div id="{id}" class="clip full" style="z-index:{zi}" data-start="[[{t0}]]" data-duration="[[({t1})-({t0})]]" data-track-index="{nt()}"><div id="{id}_" style="position:absolute;inset:0;background:{bg};box-shadow:0 0 0 60px {bg}">{body}</div></div>\n'
def cut(id,sym,x,y,wd,ht,cls='',st=''):
    return f'<svg class="cut {cls}"{f" id={chr(34)}{id}{chr(34)}" if id else ""} width="{wd}" height="{ht}" style="left:{x}px;top:{y}px;{st}"><use href="#{sym}"/></svg>'
def bg(inner):return f'<svg width="1080" height="1920" style="position:absolute;left:0;top:0">{inner}</svg>'
def head(id,t0,t1,lines,size=200,top=300):
    """lines: [(text,colour class: '' ink, r red, p paper, y yellow)]"""
    r=[-2,1.2,-1];h='<br>'.join(f'<span class="slab {c}" style="rotate:{r[i%3]}deg;margin-top:{0 if i==0 else 8}px">{x}</span>' for i,(x,c) in enumerate(lines))
    return f'<div id="{id}" class="clip head" style="top:{top}px;font-size:{size}px" data-start="[[{t0}]]" data-duration="[[({t1})-({t0})]]" data-track-index="{nt()}">{h}</div>\n'
def world(t0,t1,layers,pins,sea='#e6d9b8',rings=0,extra=''):
    """the paper map. pins: {id:(text,background colour)}; rings: hand-drawn circles #ring0.. ; positions in scenes.js"""
    R=''.join(f'<svg class="pin" id="ring{i}" width="460" height="330" viewBox="0 0 460 330"><path id="ringp{i}" pathLength="100" d="M60 190C40 70 190 12 300 30 440 52 452 200 330 268 200 330 40 300 44 170 48 80 180 20 330 40" fill="none" stroke="#d3321d" stroke-width="15" stroke-linecap="round" stroke-dasharray="100 100" stroke-dashoffset="100"/></svg>' for i in range(rings))
    q=f'data-start="[[{t0}]]" data-duration="[[({t1})-({t0})]]"'
    return f'<div id="mapbox" class="clip full" {q} data-track-index="{nt()}"><svg id="ms" width="1480" height="2520" viewBox="0 0 1480 2520" style="position:absolute;left:-200px;top:-300px;background:{sea}"><defs><pattern id="hred" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#d3321d"/><rect width="3" height="9" fill="#e4614a"/></pattern></defs><g id="w">{layers}</g></svg></div>\n<div id="pins" class="clip full" style="z-index:3" {q} data-track-index="{nt()}" data-layout-ignore>{"".join(f"<div class={chr(34)}pin{chr(34)} id={chr(34)}{k}{chr(34)}><b style={chr(34)}background:{c};color:{chr(35)+"1b2730" if c in ("#fbf5e6","#eaa92b") else chr(35)+"fbf5e6"}{chr(34)}>{t}</b></div>" for k,(t,c) in pins.items())}{R}{extra}</div>\n'
fx=lambda n,t,g,b=None:dict(n=n,t=round(max(0,t),3),g=g,p=0,b=round(b,3) if b else None)
# --- captions: 2-4 words per paper strip
def captions(KEY):
    caps=[];wid=0;C=''
    for s in SEG:
        tok=txt[s].split();ws=SEG[s]['w'];cur=[]
        # the voice may count "fourth-largest" or "hundred" differently: join until both lists agree
        assert len(tok)==len(ws),(s,len(tok),len(ws),[x[0] for x in ws])
        for i,(t,q) in enumerate(zip(tok,ws)):
            cur.append((t,q[1],q[2]));n=ws[i+1][1] if i+1<len(ws) else 9e9
            if re.search(r'[.,:?!]$',t) or len(' '.join(c[0] for c in cur))>=15 or n-q[2]>.25:caps.append(cur);cur=[]
        if cur:caps.append(cur)
    for i,c in enumerate(caps):
        t0=max(.1,c[0][1]);b=min(c[-1][2]+.25,caps[i+1][0][1] if i+1<len(caps) else DUR-.05);r=[-1.2,.9,-.6,1.3][i%4]
        C+=f'<div id="c{i}" class="clip cap" data-start="{t0:.3f}" data-duration="{b-t0:.3f}" data-track-index="8" data-track-kind="captions"><div class="tape" style="rotate:{r}deg">'
        for t,x,y in c:C+=f'<span id="w{wid}" class="w{" k" if nz(t) in KEY else ""}" data-t="{x:.3f}">{t}</span> ';wid+=1
        C+='</div></div>\n'
    return C
def sym():
    """symbols shared by all Shorts: file symbols.svg"""
    return open(K+'/symbols.svg').read()
def man(id,coat,dark,mid,belt,boots,hat='',tie='',skin=None):
    m=re.search(r'<symbol id="man".*?</symbol>',sym(),re.S)[0].replace('id="man"',f'id="{id}"')
    for x,y in(('#5d6843',coat),('#434c2f',dark),('#505a39',mid),('#6b4423',belt),('#23211d',boots),('#8a7350',tie or mid)):m=m.replace(x,y)
    if skin:m=m.replace('#e6b48c',skin)
    i=m.index('<path d="M88 176V84');return m[:i]+hat+'</symbol>'
if __name__=='__main__':
    ns=dict(globals());exec(compile(open(P+'/film.py').read(),P+'/film.py','exec'),ns)
    html=open(K+'/base.html').read()
    S=lambda m:'"'+str(round(eval(m[1],dict(ns)),3))+'"'
    words={s:[[nz(x[0]),x[1]] for x in SEG[s]['w']] for s in SEG}
    for k,v in dict(TITLE=ns['TITLE'],DUR=DUR,SYM=ns['SYM'],BODY=ns['BODY'],CAPS=captions(set(ns['KEY'].split())),JS=open(P+'/scenes.js').read(),T=json.dumps(dict(dur=DUR,w=words,a={s:a(s) for s in SEG},z={s:z(s) for s in SEG},data=ns.get('JSDATA',{})))).items():html=html.replace('{{'+k+'}}',str(v))
    html=re.sub(r'"\[\[(.+?)\]\]"',S,html);open(O+'/index.html','w').write(html)
    json.dump(dict(shots=[],texts=[],cards=[],end=DUR,fx=ns['FX'],music=ns['MUSIC']),open(O+'/events.json','w'))
    print('dur',DUR,'html',len(html)//1024,'KB')
