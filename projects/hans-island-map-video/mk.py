"""Narration source -> script.json. Lines: id|pause after|speaker (N narrator, G Gordon, J Jens)|text"""
import json,os
T='''a1|.35|N|You can start a war with a bottle of whisky. Canada and Denmark did, over this rock. Nobody lives here. No trees, no houses, no shop. And they fought about it for forty-nine years.
a2|.12|G|This is Canada.
a3|.12|J|This is Denmark.
a4|.05|G|Canada!
a5|.4|J|Denmark!
a6|.4|N|It was maybe the friendliest war in history. Nobody was hurt, and everybody got a drink.
a7|.45|N|So who started it? And why did it take them half a century to find the answer, when the answer was lying on the rock the whole time?
a8|2.9|N|By the way, these two are Gordon, and Jens. I made them up. Everything else in this story is real.
b1|.4|N|Here's the place. This is Greenland, part of the Kingdom of Denmark. This is Ellesmere Island, part of Canada. And between them, there's a strait, only about thirty-five kilometres wide.
b2|.4|N|In 1973, they sat down to draw a line through the water. They were good at it. A hundred and twenty-seven points, one after the other, all the way north. And then, after point one hundred and twenty-two, there was something in the way.
b3|.15|G|Oh, that's my island.
b4|.4|J|That's funny. It is my island.
b5|.4|N|So what do two serious governments do? They stopped the line on one side of the rock. And they started it again on the other side. Done. Let's have lunch.
b6|2.9|N|They left a hole in the border. And the thing about a hole is, sooner or later, somebody falls into it.
c1|.35|N|In 1983, a historian met a man on the ice, in the north of Canada. The man had a hat. And on the hat, it said: Hans Island, Northwest Territories. In other words, Canada.
c2|.15|G|It's just a hat.
c3|.4|J|It is never just a hat.
c4|.35|N|The historian wrote about it. A newspaper in Copenhagen picked up the story. And in 1984, Denmark sent its most dangerous weapon. A minister. In a helicopter.
c5|.3|N|He planted a flag. He left a bottle. And a note.
c6|.4|J|Welcome to the Danish island.
c7|.35|N|The same year, Canadian soldiers came. With their own flag, and a bottle of Canadian whisky. So who was first? The sources still don't agree.
c8|.1|G|You started it.
c9|2.9|J|No. You started it.
d1|.3|N|And so the war began. And it had rules. You land on the rock. You take down the other flag. You put up your own. And you leave a bottle for the next guy.
d2|.12|G|Nice flag.
d3|.12|J|Thank you.
d4|.12|G|I'm taking it down.
d5|.4|J|Of course.
d6|.35|N|In 1988, a Danish ship brought a flagpole. In 1995, a new flag. In 1997, the ship had to turn around, because of the ice. And in 2002, the Danes came to check on their flags. One was gone. The other one was in pieces. Maybe it was Canada. But it was probably the wind.
d7|2.9|N|And in 2003, the Danish navy left this. It's a real photo. A bottle of cognac. And canned pork. Other borders have landmines. This one had lunch.
e1|.3|N|And then, in 2005, it got serious. Canada's defence minister stepped onto the rock himself. He didn't tell Denmark. So Denmark fired back. With a letter.
e2|.12|J|I am writing a complaint.
e3|.12|G|How bad is it?
e4|.4|J|I did not write: kind regards.
e5|.3|N|And then the war reached the internet. Somebody bought an ad on Google. It said:
e6|.35|J|Does Hans sound Canadian? Danish name. Danish island.
e7|.3|N|A man in Toronto saw it, and bought his own ad. And the foreign ministry in Canada? It promised that, as a sign of good will, its cafeteria would still sell Danish pastries.
e8|.4|G|We are not monsters.
e9|.45|N|Denmark already had a ship on the way. But its foreign minister said the crew would not tear down the Canadian flag. Because that would be, and this is a real quote, somewhat childish. After twenty-one years.
e10|.4|N|But wait. Does Hans sound Canadian? The island is named after Hans Hendrik. He guided expeditions through this ice, in the nineteenth century. He wasn't like Gordon, and he wasn't like Jens. He was an Inuk, from Greenland. And his real name was Suersaq.
e11|2.9|N|The Inuit knew this place long before there was a minister with a helicopter. And they had their own name for it. Tartupaluk. It means: shaped like a kidney. Which, after all that whisky, sounds about right.
f1|.35|N|By 2012, the two countries had agreed on almost the whole border. Everything, except one thing.
f2|.35|G|The rock.
f4|.4|N|And then, in 2022, they finally found the answer. And it was lying on the rock. Look at it from above. Do you see the line? It's a crack, from north to south. Nature had already drawn a border.
f5|.4|N|So they used it. About sixty percent for Greenland and Denmark. About forty for Canada. The new border is one thousand two hundred and eighty metres long. You can walk it in about fifteen minutes. And nobody will check your passport.
f6|.35|N|In June, they signed. And then the ministers did what their soldiers had done for years. They exchanged bottles. One last time.
f7|.25|G|So, we have a border with Europe now. Can we enter Eurovision?
f8|2.9|N|And that's not even my joke. That one is from Canada's foreign minister.
g1|.4|N|It's easy to laugh about this. But in that same year, 2022, another country in Europe tried to move a border with tanks. So look at this one again. No dead. No walls. And the two countries are still friends.
g2|.4|N|And if your country has a border that's even sillier, tell me in the comments.
g3|.15|J|So. This side is mine.
g4|.15|G|And this side is mine.
g5|.6|J|Your bottle is on my side.
g6|1.6|G|You started it.'''
VO=dict(N=None,G='en-CA-LiamNeural',J='da-DK-JeppeNeural');RT=dict(G='+4%',J='+0%')
seg=[]
for l in T.split('\n'):
    a,g,v,t=l.split('|');s=dict(id=a,gap=float(g),text=t)
    if VO[v]:s.update(voice=VO[v],rate=RT[v],who=v)
    seg.append(s)
json.dump(dict(voice='en-US-AndrewMultilingualNeural',segments=seg),open(os.path.dirname(os.path.abspath(__file__))+'/script.json','w'),indent=1,ensure_ascii=False);print(sum(len(s['text'].split()) for s in seg),'words')
