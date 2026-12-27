"""Narration source -> script.json"""
import json,os
T='''a1|.45|On a Friday evening in November 2023, the ground under a fishing town in Iceland began to open. By the next morning, almost four thousand people were gone.
a2|.45|And this wasn't an accident. The whole country is being pulled apart. One side is moving west, with America. The other side is moving east, with Europe. Two centimetres, every year.
a3|.45|So you'd think that people would run away. But they did something strange. They fought a volcano with water hoses. They drilled a hole, straight into magma. And one night, a volcano erupted out of a pipe.
a4|.45|And here's the strangest part. The same crack that destroys their houses is also the thing that keeps them warm.
a5|3.0|So why is Iceland splitting in half? Why does anybody live there? And what happens on the day when it finally breaks?
b1|.45|Let's take the water out of the Atlantic. Down there is the longest mountain chain on Earth. And along the top of it, there's a crack, where the floor of the ocean is being pulled apart.
b2|.45|Almost everywhere, this crack is under more than two kilometres of water. Nobody sees it. But in one place, it comes up, and walks across dry land. That place is Iceland.
b3|.45|You can even visit it. This valley is called Thingvellir, and it lies between America and Europe. The Vikings liked it, too. In the year 930, they started a parliament right here, inside the crack.
b4|.45|Since that first meeting, the two sides have moved apart by about twenty metres. That's two buses. In a thousand years. It doesn't sound dangerous at all.
b5|2.9|But there's a problem. The ground doesn't move a little every day. It holds on, for centuries. And then it lets go, all at once. So what does that look like?
c1|.45|This is Grindavik. For almost eight hundred years, the volcanoes around it were asleep. Then, in 2021, they woke up.
c2|.45|On the tenth of November 2023, the earthquakes didn't stop. Under the town, magma was pushing into the crack. Thousands of tons, every second. That's like three Niagara Falls, but made of melted rock.
c3|.45|In a few hours, it made a wall of magma, fifteen kilometres long, standing under the ground. Part of the town sank by about a metre. The streets broke open. And steam came out.
c4|.45|Then the lava came. Nine eruptions, in less than two years. One of them opened right at the edge of the town, and burned three houses.
c5|2.9|So people built walls. More than thirteen kilometres of them, sometimes working right next to the lava. But can you really stop a volcano? Fifty years before, somebody had tried something even crazier.
d1|.45|January 1973. The island of Heimaey. About five thousand people are asleep. Just before two in the morning, the ground opens, right behind the last houses.
d2|.45|But they were lucky. There had been a storm, so all the fishing boats were in the harbour. And in one night, the boats took almost everybody away.
d3|.45|Then the lava turned, and started moving to the harbour. And without the harbour, there was no reason to ever come back. So they took pumps, and hoses, and they sprayed the lava with sea water. For months. Six million tons of it.
d4|.45|And the lava stopped. The harbour was saved. It was even better than before, because now the new lava kept the waves out. Today, you can still see houses under the rock.
d5|2.9|But don't think that people always win here. Because once, this crack almost emptied the whole country.
e1|.45|In June 1783, a line of more than a hundred craters opened, about twenty-seven kilometres long. It's called Laki. And it didn't stop for eight months.
e2|.45|And the lava wasn't the worst part. It was the gas. It poisoned the grass. Around eighty percent of the sheep died. And then, the people. About one in five.
e3|.45|A strange, dry fog covered Europe. In England, people wrote that the sun was the colour of blood. And nobody knew why.
e4|2.9|There's even a story that everybody who was left should be moved to Denmark. But they stayed. So why would anybody stay on a crack like this? To find the answer, you have to go down.
f1|.45|In 1977, there was a well in the north of Iceland, more than a kilometre deep. It was made for hot steam. But one night, magma was moving under the ground, and it found the hole. And for twenty minutes, a volcano erupted out of a pipe.
f2|.45|Then, in 2009, engineers drilled again, nearby. They wanted to go four and a half kilometres down. But at two kilometres, the drill got stuck. It had hit magma.
f3|.45|And they didn't close the hole. They used it. The steam was four hundred and fifty degrees. For a while, it was the hottest well of its kind in the world.
f4|.45|And that's the answer. The crack is also a heater. Nine out of ten homes in Iceland are warmed by hot water from the ground. They grow tomatoes, next to the Arctic. And in the capital, some streets melt their own snow.
f5|2.9|So the thing that can kill them is also the thing that keeps them alive. But one question is still open. When does the country finally break?
g1|.45|Look at how old the rock is. In the far west, it's up to sixteen million years old. In the east, about thirteen million. But in the middle, along the crack, some of it is younger than you.
g2|.45|Because every time the crack opens, magma comes up, and fills it. So Iceland isn't breaking. Iceland is growing.
g3|.45|In 1963, the crew of a fishing boat saw smoke on the sea. They thought it was a ship on fire. It was a new island. It's called Surtsey. Now there are plants there, and birds, and seals. And almost no human is allowed to visit.
g4|.45|And Grindavik? In 2026, a few hundred people live there again. The magma under them is still rising. They know that it can happen again. And they came back anyway.
g5|7.5|So this isn't a country that's splitting in half. It's a country that isn't finished yet. Next year, it will be two centimetres wider. And somebody will be there, right on the line, making dinner.'''
V=dict(voice='en-US-AndrewMultilingualNeural',segments=[dict(id=a,gap=float(g),text=t) for a,g,t in (l.split('|') for l in T.split('\n'))])
json.dump(V,open(os.path.dirname(os.path.abspath(__file__))+'/script.json','w'),indent=1,ensure_ascii=False);print(sum(len(s['text'].split()) for s in V['segments']))
