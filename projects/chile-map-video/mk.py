"""Narration source -> script.json"""
import json,os
T='''a1|.45|This is the strangest shape on the map. It's more than four thousand kilometres long, and on average, less than two hundred kilometres wide. Put it on Europe, and it goes from the top of Norway, all the way to Africa.
a2|.45|In the north, there are places where it almost never rains. In the south, there's ice, falling into the sea. And there's no road that connects the two. If you want to drive to the end of Chile, you have to leave Chile.
a3|.45|It once fought a war over a desert where nothing grows. And its neighbour lost everything it had by the sea. But it still has a navy.
a4|.45|And here's the strangest part. When Europe lost one of its oldest grapes, everybody thought it was dead. And then, somebody found it. Here.
a5|3.0|So who draws a country like this? Why would anybody fight for a desert? And how can a dead grape explain the whole map?
b1|.45|Let's start with the wall. The Andes are the longest mountains on land. And here, dozens of them are higher than six thousand metres. The border runs along the top. If the rain falls on this side, it goes to the Pacific, and it's Chile. On the other side, it's Argentina.
b2|.45|Now look at the other side. Very close to the beach, the ocean floor drops into a trench, almost eight kilometres deep. So from the bottom of the sea, to the top of the mountains, it's nearly fifteen kilometres up. And Chile is the narrow step in the middle.
b3|.45|And the thing that built this step never stopped working. The ocean floor is pushing under the land, by about seven centimetres a year. It gets stuck. And then, it jumps.
b4|.45|On the twenty-second of May 1960, it jumped here. It was the strongest earthquake ever measured. Nine point five. The wave crossed the whole Pacific. Fifteen hours later, it killed people in Hawaii. And then, it reached Japan.
b5|2.9|In 2010, it happened again. And when it was over, the city of Concepcion was three metres further west. So this land is thin, and it's dangerous. Why would you fight to get more of it?
c1|.45|This is the Atacama. It's the driest desert on Earth, if you don't count the poles. In the town of Arica, there was once no rain for more than fourteen years.
c2|.45|In the 1870s, most of this desert didn't belong to Chile. It belonged to Bolivia, and Peru. And nobody really cared. Until somebody understood what was lying on the ground. A white salt, called nitrate. It can do two things. It makes plants grow. And it makes bombs explode.
c3|.45|Then Bolivia raised a tax, by ten cents, on a company from Chile. And in 1879, there was a war. Chile won. And Bolivia lost its whole coast. It has never forgotten. It still has a navy today. On a lake.
c4|.45|And Chile got rich. In the middle of nothing, there were towns, with a school, a theatre, and even a swimming pool. But then, chemists in Germany learned to make nitrate out of air. And the towns died, almost overnight.
c5|2.9|But the desert wasn't finished. Under it, there was copper. Chile digs up almost a quarter of all the copper in the world. And there's lithium, for your batteries. So the emptiest land on the map paid for everything. But what's at the other end?
d1|.45|In the south, the country falls apart. Into islands, and fjords, and a field of ice that's bigger than some countries.
d2|.45|There is a road here. Soldiers worked on it for years. It goes through forests, and over rivers, for more than twelve hundred kilometres. And then, it just ends. In front of it, there's only ice.
d3|.45|So if you want to go further, you have two choices. You take a ship. Or you drive into Argentina, go around the ice, and come back into your own country.
d4|.45|And they still didn't stop. They went to the end of the continent. And then, to Antarctica. For years, Chilean families lived there, in a small village. And everybody who stayed for long, even the children, first had to lose their appendix. Because the nearest big hospital was a thousand kilometres away.
d5|2.9|So, in the north, a desert. In the east, a wall. In the south, ice. And in the west, the biggest ocean on Earth. Do you see it now?
e1|.45|Chile isn't a strip of land. It's an island. It just doesn't have water on every side. And almost nothing can get in.
e2|.45|And now, the grape. In the 1860s, a tiny insect came to Europe, and started to eat the roots of the vines. It destroyed most of the vineyards in France. And one old grape, called Carmenere, never really came back.
e3|.45|But a few years before that, somebody had brought vines from France to Chile. And the insect never got over the wall. In 1994, a French expert was walking through a vineyard near Santiago. They told him it was Merlot. And he said: no, it isn't. It was the dead grape. It had been growing there for more than a hundred years, under the wrong name.
e4|2.9|So this island is also a safe. It keeps things alive. But look at where the people are. Most of them live in one valley, in the middle. And something is coming to that valley.
f1|.45|Since 2010, the middle of Chile has been getting much less rain. Scientists call it a megadrought. It's the longest one in many hundreds of years.
f2|.45|This lake is just an hour from the capital. People had boats here, and summer houses. And this is what was left of it. In only a few years, the lake was gone.
f3|.45|So the desert is moving south. And now Chile is learning to live with it. It takes salt out of the ocean, and pumps the water up into the mountains. And in some villages, people hang up nets, and catch the fog.
f4|.45|And the dry air has one gift. There are no clouds. So this is where the world comes, to look at the stars. Right now, on top of a mountain in the Atacama, they're building the biggest eye in history. Its mirror is thirty-nine metres wide.
f5|2.9|A desert that sells its emptiness. A wall that saves a grape. So is this shape really a problem?
g1|.45|Think about what fits into it. The driest desert. The biggest copper mines. Vineyards. Rainforest. Glaciers. And penguins. All in one country, and you never have to turn left or right.
g2|.45|Other countries grew wide. Chile couldn't. So every time it wanted more, there was only one way to go. Longer.
g3|.45|And even when the land was finished, it didn't stop. This is Easter Island. It's three and a half thousand kilometres out in the ocean. And it's Chile, too.
g4|.45|And that dangerous coast? With every giant earthquake, it jumps a few metres to the west. So for a moment, the thinnest country gets a little wider. And then, slowly, the ocean pushes it back.
g5|7.5|So nobody drew this country. The mountains did, and the sea. And tonight, somewhere between those two walls, somebody will open a bottle of wine. From a grape that was supposed to be dead.'''
V=dict(voice='en-US-AndrewMultilingualNeural',segments=[dict(id=a,gap=float(g),text=t) for a,g,t in (l.split('|') for l in T.split('\n'))])
json.dump(V,open(os.path.dirname(os.path.abspath(__file__))+'/script.json','w'),indent=1,ensure_ascii=False);print(sum(len(s['text'].split()) for s in V['segments']))
