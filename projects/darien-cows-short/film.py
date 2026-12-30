TITLE='The road and the cows'
KEY='road longest stops here alaska panama jungle hundred missing colombia mountains swamp land rover two metres no money court stop four legs cows disease farms north wall worked 1954 one blame'
import runpy
from shapely.geometry import shape,box as Bx
from shapely.ops import unary_union
from shapely import make_valid
cf={};exec(''.join(l for l in open(P+'/../darien-map-video/conf.py') if l.startswith(('NORTH=','SOUTH=','GAP='))),cf)
BOX=(-175,-57,-30,75);C=[f for f in feats('ne_50m_admin_0_countries') if f['geometry']]
SAM={'Colombia','Venezuela','Ecuador','Peru','Brazil','Bolivia','Paraguay','Uruguay','Argentina','Chile','Guyana','Suriname'}
fr=Bx(-55,2,-51.6,5.9)
C10=[f for f in feats('ne_10m_admin_0_countries_ukr') if f['geometry']]
near=Bx(-86,3,-70,13)
def G(names=None,skip=()):
    o=''
    for f in C:
        n=f['properties']['ADMIN']
        if (names and n not in names) or n in skip or n=='Greenland' and 0:continue
        if n in('Panama','Colombia','Costa Rica'):n10=[x for x in C10 if x['properties']['ADMIN']==n][0];o+=geo(shape(n10['geometry']),.01,.002,BOX)
        elif shape(f['geometry']).intersects(Bx(*BOX)):o+=geo(shape(f['geometry']),.04,.05,BOX)
    return o
nor=G(None,SAM|{'France','Panama'});pa=G({'Panama'});sa=G(SAM)+geo(make_valid(shape([f for f in C if f['properties']['ADMIN']=='France'][0]['geometry'])),.04,.05,(-55,2,-51,6))
LAYERS=shade(nor+pa+sa)+layer(nor,'#cfd8a0')+layer(pa,'#cfd8a0')+layer(sa,'#efe0b5','#8d7d57',2.5,'sam')+f'<path id="north" fill="none" stroke="#1b2730" stroke-width="15" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path id="south" fill="none" stroke="#1b2730" stroke-width="15" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path id="gap" fill="none" stroke="#d3321d" stroke-width="13" stroke-dasharray="20 18" vector-effect="non-scaling-stroke"/>'
JSDATA=dict(north=cf['NORTH'],south=cf['SOUTH'],gap=cf['GAP'])
judge='<path d="M98 132C84 50 218 50 204 132 198 104 180 96 151 96S104 104 98 132Z" fill="#c5ced1"/><g fill="none" stroke="#1b2730" stroke-width="6"><circle cx="131" cy="143" r="17"/><circle cx="171" cy="143" r="17"/><path d="M148 143H154"/></g>'
hat='<path d="M56 106H246V122H56Z" fill="#8a5a2c"/><path d="M98 108C100 46 202 46 204 108Z" fill="#a86f3a"/>'
COWB='<path d="M130 330L122 560H170L186 350ZM230 340L236 560H284L286 350ZM500 340L496 560H544L562 350ZM590 320L606 560H654L640 300Z" fill="#fbf5e6"/><g fill="#1b2730"><path d="M120 536H172V566H118ZM234 536H286V566H234ZM494 536H546V566H494ZM604 536H656V566H606Z"/></g>'
COW=COWB+'<path d="M90 160C80 120 120 110 180 112H590C660 112 676 160 670 230 670 320 650 372 590 372H190C120 372 90 300 90 160Z" fill="#fbf5e6"/><g fill="#1b2730"><path d="M240 112C250 190 330 220 380 170 400 140 390 120 384 112ZM470 372C450 300 520 260 570 290 600 310 600 350 590 372ZM110 250C160 230 200 270 190 330 180 366 150 360 130 340 110 310 106 280 110 250Z"/></g><path d="M440 372C440 420 540 420 540 372Z" fill="#e58f8f"/><path d="M672 150C710 170 716 260 700 330" stroke="#fbf5e6" stroke-width="13" fill="none"/><path d="M690 320L716 326 706 380 684 370Z" fill="#1b2730"/>'
HEAD='<path d="M10 90C-14 60 -10 50 20 50L70 76ZM250 76L300 50C330 50 334 60 310 90L260 110Z" fill="#1b2730"/><path d="M78 40C60 20 60 0 74 -14 80 10 96 24 116 30ZM242 40C260 20 260 0 246 -14 240 10 224 24 204 30Z" fill="#dcc398"/><path d="M66 60C80 10 240 10 254 60L240 200H80Z" fill="#fbf5e6"/><path d="M66 60C74 34 110 22 140 22 150 90 120 140 76 150Z" fill="#1b2730"/><ellipse cx="160" cy="214" rx="96" ry="56" fill="#e9a3a3"/><ellipse cx="126" cy="208" rx="13" ry="17" fill="#8c4a4a"/><ellipse cx="194" cy="208" rx="13" ry="17" fill="#8c4a4a"/><path d="M126 244Q160 258 194 244" stroke="#8c4a4a" stroke-width="7" fill="none"/>'
EYES='<circle cx="112" cy="104" r="17" fill="#fff"/><circle cx="206" cy="104" r="17" fill="#fff"/><circle cx="114" cy="107" r="9" fill="#1b2730"/><circle cx="204" cy="107" r="9" fill="#1b2730"/>'
leaf=lambda x,y,s,r,c:f'<g transform="translate({x} {y}) rotate({r}) scale({s})"><path d="M0 0C-70 -80 -60 -210 0 -300 60 -210 70 -80 0 0Z" fill="{c}"/><path d="M0 0V-270M0 -70L-34 -110M0 -70L34 -110M0 -140L-34 -180M0 -140L34 -180" stroke="#1d4a30" stroke-width="7" fill="none"/></g>'
import random
random.seed(4)
def jungle(y,n=14,s=1.0,cs=('#2d7a4c','#3f9a63','#23603b')):return ''.join(leaf(int(-20+i*1120/n),y+random.randint(-20,40),s*(.8+random.random()*.5),random.randint(-34,34),cs[i%3]) for i in range(n+1))
SYM=sym()+man('judge','#1b2730','#0f171d','#26333c','#1b2730','#1b2730',judge,'#fbf5e6')+man('drv','#c98a4b','#8a5a2c','#b0753c','#6b4423','#6b4423',hat,'#d3321d')+f'''
<symbol id="cow" viewBox="0 0 960 600">{COW}<g transform="translate(610 20) scale(1.05)">{HEAD}{EYES}</g></symbol>
<symbol id="cowc" viewBox="0 0 960 600">{COW}<g transform="translate(610 20) scale(1.05)">{HEAD}<path d="M70 82H250V96H70Z" fill="#1b2730"/><path d="M74 84H150V116Q112 146 78 116ZM170 84H246V116Q210 146 170 116Z" fill="#1b2730"/><path d="M90 96L110 96 98 112Z" fill="#7d8b94"/></g></symbol>
<symbol id="legs" viewBox="0 0 960 600">{COWB}</symbol>
<symbol id="car" viewBox="0 0 700 400"><path d="M60 120C70 60 90 40 120 40H440L540 150H640C670 150 680 170 680 200V300H30V160C30 130 40 120 60 120Z" fill="#5d8a7a"/><path d="M110 70H260V150H96ZM282 70H424L494 150H282Z" fill="#cfe6e4"/><path d="M30 226H680V246H30Z" fill="#3f6458"/><circle cx="170" cy="310" r="74" fill="#1b2730"/><circle cx="170" cy="310" r="32" fill="#c5ced1"/><circle cx="530" cy="310" r="74" fill="#1b2730"/><circle cx="530" cy="310" r="32" fill="#c5ced1"/><circle cx="654" cy="196" r="18" fill="#eaa92b"/><path d="M130 6H420V36H130Z" fill="#7b5230"/><path d="M30 270C90 250 90 300 40 300ZM640 262C600 280 640 310 680 300V260Z" fill="#8a5130"/></symbol>
<symbol id="tort" viewBox="0 0 420 240"><path d="M320 130C350 60 410 70 414 110 416 150 380 160 340 176Z" fill="#8fae5d"/><circle cx="388" cy="104" r="8" fill="#1b2730"/><path d="M70 170H130V226H76ZM250 170H310V226H256ZM50 176L10 196 54 200Z" fill="#8fae5d"/><path d="M40 180C40 20 330 0 344 180Z" fill="#8a5a2c"/><path d="M120 180L150 70 240 66 270 180M150 70L84 104M240 66L310 104" stroke="#5d3b1f" stroke-width="9" fill="none"/></symbol>
<symbol id="stop" viewBox="0 0 320 620"><rect x="146" y="300" width="28" height="320" fill="#7d8b94"/><path d="M98 0H222L320 98V222L222 320H98L0 222V98Z" fill="#fbf5e6"/><path d="M104 14H216L306 104V216L216 306H104L14 216V104Z" fill="#d3321d"/><text x="160" y="212" text-anchor="middle" font-family="League Gothic" font-size="150" fill="#fbf5e6">STOP</text></symbol>
<symbol id="bag" viewBox="0 0 300 340"><path d="M96 60C20 130 0 320 50 334H250C300 320 280 130 204 60Z" fill="#8fae5d"/><path d="M80 10L110 40 150 6 190 40 220 10 206 70H94Z" fill="#8fae5d"/><path d="M90 58H210V80H90Z" fill="#6b4423"/><text x="150" y="272" text-anchor="middle" font-family="League Gothic" font-size="190" fill="#fbf5e6">$</text></symbol>
<symbol id="gav" viewBox="0 0 500 400"><path d="M200 150L470 320 446 358 176 188Z" fill="#8a5a2c"/><path d="M40 120L170 -20 270 70 140 210Z" fill="#a86f3a"/><path d="M20 118L56 84 160 184 126 220ZM150 -20L184 -54 290 48 256 82Z" fill="#6b4423"/></symbol>
<symbol id="peak" viewBox="0 0 700 600"><path d="M0 600L220 120 330 300 460 20 700 600Z" fill="#3f7a5a"/><path d="M460 20L700 600H480Z" fill="#000" opacity=".14"/><path d="M220 120L280 222 220 260 180 208ZM460 20L526 176 460 220 410 140Z" fill="#a9c06f"/></symbol>'''
rd=lambda y1,w1,y2,w2,cx=540:f'<path d="M{cx-w1} {y1}H{cx+w1}L{cx+w2} {y2}H{cx-w2}Z" fill="#3a4a55"/><path d="M{cx-w1} {y1}L{cx-w2} {y2}M{cx+w1} {y1}L{cx+w2} {y2}" stroke="#fbf5e6" stroke-width="9"/><path d="M{cx} {y1+10}V{y2}" stroke="#eaa92b" stroke-width="16" stroke-dasharray="70 60"/>'
JB='<circle cx="250" cy="600" r="170" fill="#fbf0cf"/><circle cx="250" cy="600" r="170" fill="url(#dots)" opacity=".35"/>'
def hookbg():
    random.seed(4);return bg(JB+jungle(940,12,1.5,('#23603b','#2d7a4c','#1d4a30'))+jungle(1080,15,1.1)+'<path d="M0 1050H1080V1920H0Z" fill="#8fae5d"/>'+rd(1050,190,1920,560))
wallb=''.join(f'<g transform="translate({(i%4)*64-128+(32 if (i//4)%2 else 0)} {(i//4)*34})"><rect width="60" height="30" fill="{["#c9503a","#b8432f","#d3603f"][i%3]}"/></g>' for i in range(24))
BODY=(scene('hk','0',"a('s2')+.15",'#9fd3c0',hookbg()+cut('st1','stop',700,640,260,504)+cut('cw1','cow',110,820,680,425),2)
+head('h1','0',"w('s1','just')-.1",[('Road trip!','')],210)+head('h1b',"w('s1','stops')-.1","a('s2')+.1",[('Dead end','r')],220)
+world("a('s2')-.35","a('s4')+.3",LAYERS,dict(pal=('ALASKA','#1b2730'),ppa=('PANAMA','#1b2730'),pco=('COLOMBIA','#1b2730'),pgp=('ROAD: GONE','#d3321d'),psa=('SICK COWS','#d3321d')),'#6fb0b3',1,cut('mc','car',0,0,170,97)+f'<svg class="pin" id="wal" width="300" height="230" viewBox="-140 -10 300 230"><g filter="url(#cut)">{wallb}</g></svg>'+cut('wc','cow',0,0,250,156)).replace('data-duration="[[(a(\'s4\')+.3)-(a(\'s2\')-.35)]]"','data-duration="[[(a(\'s8\')+.3)-(a(\'s2\')-.35)]]"')
+head('h2',"w('s2','twelve')-.1","w('s2','jungle')-.2",[('12,000 km','')],210)+head('h3',"w('s3','hundred')-.1","w('s3','colombia')-.3",[('100 km short','r')],190)
+scene('jg',"a('s4')-.2","a('s5')+.3",'#9fd3c0',bg(JB)+cut('pk','peak',40,470,700,600)+bg(jungle(1060,14,1.0)+'<path d="M0 1050C300 1010 700 1090 1080 1040V1920H0Z" fill="#6f7d3a"/>')+f'<div id="swp">{bg("<path d=%sM0 1090C200 1060 420 1130 640 1090S960 1070 1080 1100V1920H0Z%s fill=%s#4d6b4a%s/><g fill=%s#8fae5d%s><ellipse cx=%s200%s cy=%s1290%s rx=%s90%s ry=%s22%s/><ellipse cx=%s860%s cy=%s1250%s rx=%s110%s ry=%s26%s/><ellipse cx=%s560%s cy=%s1420%s rx=%s130%s ry=%s30%s/></g>".replace("%s",chr(34)))}</div>'+cut('cr4','car',120,840,560,320)+cut('tt','tort',0,1000,300,171),5)
+head('h4',"w('s4','mountains')-.1","w('s4','swamp')-.1",[('Mountains?','')],210)+head('h4b',"w('s4','swamp')-.1","w('s4','1960')-.15",[('Swamp?','')],220)+head('h4c',"w('s4','1960')-.1","w('s4','two')-.1",[('1960','')],230)+head('h4d',"w('s4','two')-.05","a('s5')+.05",[('200 m / hour','r')],190)
+scene('ct',"a('s5')-.2","a('s6')+.3",'#7b3b3b',bg(''.join(f'<rect x="{x}" width="68" height="1920" fill="#6c3232"/>' for x in range(0,1080,136))+'<path d="M0 1130H1080V1920H0Z" fill="#6b4423"/><path d="M0 1130H1080V1166H0Z" fill="#8a5a2c"/>')+cut('jd','judge',620,590,290,619)+''.join(cut(f'bg{i}','bag',x,y,230,261) for i,(x,y) in enumerate(((110,890),(330,900),(220,690))))+cut('gv','gav',330,740,360,288)+cut('st5','stop',150,560,290,562),6)
+head('h5',"w('s5','no')-.1","w('s5','money')-.1",[('Nope.','r')],240)+head('h5b',"w('s5','money')-.1","w('s5','court')-.1",[('$$$: ready','')],210)
+scene('lg',"w('s5','reasons')-.2","a('s6')+.3+w('s6','in')-a('s6')",'#eaa92b',bg('<path d="M0 1130C300 1100 700 1160 1080 1120V1920H0Z" fill="#8fae5d"/><path d="M0 1400C300 1360 700 1440 1080 1380V1920H0Z" fill="#6f9145"/>')+cut('cwb','cow',40,560,920,575)+'<div id="cur" style="position:absolute;left:-60px;top:-1000px;width:1200px;height:1880px;background:#b4371f"><svg width="1200" height="1900">'+''.join(f'<rect x="{x}" width="50" height="1880" fill="#9a2c18"/>' for x in range(0,1200,100))+'<path d="M0 1850H1200V1880H0Z" fill="#eaa92b"/></svg></div>',7)
+head('h5c',"w('s5','four')-.1","a('s6')-.05",[('4 legs?!','')],220)+head('h6',"w('s6','cows')-.1","w('s6','in')+.1",[('Moo.','r')],260)
+head('h6b',"w('s6','ruin')-.1","w('s6','and')-.05",[('Bye, farm','')],210)+head('h6c',"w('s6','no')-.1","a('s7')+.05",[('No road!','')],220)
+head('h7',"w('s7','1954')-.1","w('s7','one')-.15",[('Since 1954','')],200)+head('h7b',"w('s7','one')-.15","a('s8')+.05",[('Outbreaks: 0','r')],190)
+scene('en',"a('s8')-.2","DUR",'#9fd3c0',hookbg()+cut('st2','stop',700,640,260,504)+cut('cw2','cow',110,820,680,425)+cut('cw3','cowc',110,820,680,425)+cut('dv','drv',-10,930,230,490),9)
+head('h8',"w('s8','blame',1)-.1","DUR",[('Ask her','r')],230))
FX=[fx('stamp',.02,.4),fx('engine',.05,.2,w('s1','stops')),fx('horn',w('s1','stops'),.35),fx('stamp',w('s1','stops'),.55),fx('birds',.1,.2,a('s2')),
 fx('whoosh',a('s2')-.25,.35),fx('engine',w('s2','alaska'),.22,w('s2','kilom')),fx('ping',w('s2','alaska'),.3),fx('ping',w('s2','panama'),.3),fx('stamp',w('s2','twelve'),.45),fx('birds',w('s2','jungle')-.2,.3,a('s4')),fx('powerdown',w('s2','jungle')-.1,.3),
 fx('stamp',w('s3','hundred'),.45),fx('ping2',w('s3','missing'),.35),fx('rise',w('s3','road'),.25),fx('ping',w('s3','colombia'),.3),
 fx('whoosh',a('s4')-.2,.35),fx('stamp',w('s4','mountains'),.4),fx('stamp',w('s4','swamp'),.4),fx('river',w('s4','swamp'),.25,w('s4','1960')),fx('stamp',w('s4','1960'),.4),fx('engine',w('s4','land'),.3,a('s5')),fx('stamp',w('s4','two'),.45),
 fx('whoosh',a('s5')-.2,.35),fx('stamp',w('s5','no'),.55),*[fx('clank',w('s5','money')+i*.14,.3) for i in range(3)],fx('crack',w('s5','court'),.5),fx('stamp',w('s5','stop'),.55),fx('whoosh',w('s5','reasons')-.2,.35),fx('ping2',w('s5','four'),.35),
 fx('horn',w('s6','cows'),.4),fx('stamp',w('s6','cows'),.5),fx('whoosh',w('s6','in')+.1,.3),fx('fall',w('s6','ruin'),.3),fx('stamp',w('s6','ruin'),.4),fx('stamp',w('s6','no'),.5),
 *[fx('clank',w('s7','became')+i*.12,.25) for i in range(5)],fx('stamp',w('s7','1954'),.4),fx('boom',w('s7','one'),.4),fx('bell',w('s7','one')+.05,.25),
 fx('whoosh',a('s8')-.2,.35),fx('birds',a('s8'),.2,DUR),fx('horn',w('s8','blame',1),.4),fx('stamp',w('s8','cows'),.55)]
MUSIC=[[.02,'wonder',2],[a('s2'),'travel',2],[a('s3'),'travel',3],[a('s4'),'tense',2],[a('s5'),'tense',3],[a('s6'),'wonder',2],[a('s7'),'hope',2],[a('s8'),'warm',2]]
