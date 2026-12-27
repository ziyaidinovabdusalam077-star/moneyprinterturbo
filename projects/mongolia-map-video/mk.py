"""Narration source -> script.json"""
import json,os
T='''a1|.45|This is the emptiest country on Earth. It's almost three times the size of France, and it has fewer people than Berlin. You can drive all day, and meet more horses than humans.
a2|.45|But every winter, almost half of these people breathe the same smoke. Because in the emptiest country in the world, everybody is moving to the same place.
a3|.45|And that place is strange. It's a capital city that used to travel. It has changed its address twenty-eight times.
a4|.45|Eight hundred years ago, people from this empty land built the largest land empire in history. And the thing that helped them wasn't a weapon. It was grass.
a5|3.0|So why is this country so empty? What's chasing the people out of it? And why does the capital want to move again?
b1|.45|Let's start with the sea. Or better, without it. The nearest coast is hundreds of kilometres away, behind mountains. So the clouds lose their rain on the way, and almost nothing is left for Mongolia.
b2|.45|And in winter, the coldest, heaviest air on the planet sits right here. It can be minus forty. In summer, it can be plus thirty-five. In the same place.
b3|.45|So you can't really grow food here. Only about one percent of the land is good for fields. The rest is grass. And people can't eat grass. But animals can.
b4|.45|That's the whole trick of this country. Sheep, goats, cows, camels, and horses turn grass into milk, meat, and warm clothes. Today, there are fifty-eight million of them. For three and a half million people.
b5|2.9|But the grass is thin. If you stay, it's gone in a few weeks. So the house has to move too. It's called a ger. A family can take it down in about an hour. So how did people who never stay anywhere take over half the world?
c1|.45|In 1206, a man called Temujin brought the tribes together. You know him as Genghis Khan. And for a long time, nobody understood how he did it so fast.
c2|.45|Then scientists looked at some very old trees. In a dry year, a tree makes a thin ring. In a wet year, a thick one. And they found fifteen thick rings, one after another. From 1211, to 1225.
c3|.45|It was the wettest time in a thousand years. And more rain means more grass. More grass means more horses. And every soldier could take four or five of them. When one got tired, he changed to the next one.
c4|.45|So they built an empire from Korea to Hungary. And in the middle of the grass, they built a capital, Karakorum. There was a silver tree in front of the palace. And out of its branches came wine, and milk, and honey beer.
c5|2.9|And today? One stone turtle, and a monastery that was built from the pieces. The empire got so big, that the capital left for China. The people here went back to the grass. And for centuries, that worked. Until the winter started to win.
d1|.45|In Mongolian, there's a word for a winter that kills. Dzud. First, the summer is dry, so the animals are thin. Then the snow comes, it melts a little, and it freezes again. Now the grass is under ice. And they can't reach it.
d2|.45|In the winter of 2024, about eight million animals died. For a family, that's not just sad. That's the house, the bank, and the job. All gone, in one night.
d3|.45|This used to happen about once in ten years. Now there have been about six in ten years. But the weather isn't the only reason. The other one is probably in your closet.
d4|.45|Cashmere. It's the soft hair of a goat. After 1990, herders could sell it to the whole world. So they kept more goats. And more. There are about four times as many now as there were then.
d5|2.9|But a goat doesn't eat like a sheep. It often pulls the plant out, with the root. So your warm sweater leaves a bit of desert behind. And when the animals are dead, and the grass is gone, where do you go?
e1|.45|You take your house, and you go to the city. This is Ulaanbaatar, the coldest capital in the world. And it began as a tent.
e2|.45|In 1639, it was a monastery made of gers. When the grass was gone, the whole city packed up, and left. Temples, monks, markets, everything. It did that twenty-eight times. And in 1778, it stopped here.
e3|.45|And now, the herders do the same. Every citizen can get a small piece of land for free. So they put up a ger, and a fence. Around the city, there's a second city. More than half of the people live there. Many without a water pipe. And almost all of them, with a stove.
e4|2.9|When it's minus thirty, you burn what you have. Coal, wood, sometimes even tyres. And the city lies in a valley, so the cold air closes it like a lid. On bad days, it's one of the most dirty places to breathe on Earth.
f1|.45|So what do you do with a city like this? In 2019, they stopped people from burning raw coal. It helped. But it's still smoke, and more people are still coming.
f2|.45|So now, there's a bigger idea. A new city, for up to half a million people. It was started in 2025. And do you remember the stone turtle? It's going to be right there.
f3|.45|The old capital of Genghis Khan. The plan is that one day, the government could move back, after more than seven hundred years.
f4|.45|But it would cost about thirty billion dollars. That's more than the whole country makes in a year. And so far, there are mostly trees, wells, and parking lots.
f5|2.9|So maybe it will never happen. But there's one more thing. What if the answer isn't a city at all?
g1|.45|About a quarter of the people are still herders. But they've got solar panels now, and a phone. They check the weather, and they know where the grass is, before they move.
g2|.45|And something came back. This is the takhi, the last real wild horse. In the 1960s, it died out in nature. Only a few were left, in zoos in Europe. In 1992, they brought some of them home. Today, there are hundreds.
g3|.45|Because this land was never really empty. Look again. It was full of people who knew when to leave.
g4|.45|We look at this map, and we ask: why is nobody here? But a Mongolian herder would look at our cities, and ask: why does nobody ever move?
g5|7.5|So maybe that's what this country can teach us. A place isn't empty, when nobody stays. And a home isn't where your house is. Sometimes, it's where the grass is. Until it's gone.'''
V=dict(voice='en-US-AndrewMultilingualNeural',segments=[dict(id=a,gap=float(g),text=t) for a,g,t in (l.split('|') for l in T.split('\n'))])
json.dump(V,open(os.path.dirname(os.path.abspath(__file__))+'/script.json','w'),indent=1,ensure_ascii=False);print(sum(len(s['text'].split()) for s in V['segments']))
