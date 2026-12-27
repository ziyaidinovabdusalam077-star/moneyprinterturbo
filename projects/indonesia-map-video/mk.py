"""Narration source -> script.json"""
import json,os
T='''a1|.45|There's a city with forty-two million people. It's the biggest city on Earth. And it's sinking into the ground.
a2|.45|In some places, the land has dropped by four metres. So people built a wall against the ocean. And now, behind that wall, there are streets that are lower than the water.
a3|.45|So the country had an idea. Leave. They cut a hole in the jungle, on another island, and started to build a new capital, from zero. With a palace that looks like a giant eagle.
a4|.45|And here's the strangest part. The sea isn't the reason why this city is sinking. The reason is that people are thirsty.
a5|3.0|So how can thirst drown a city? Why was that other island almost empty? And can you really leave forty-two million people behind?
b1|.45|This is Jakarta, in Indonesia. Thirteen rivers run through it. And it rains here almost half of the year. So water should be the last thing that's missing.
b2|.45|But the rivers are so dirty that you can't drink from them. And for decades, millions of people had no water pipe at home. So they drilled. Houses, hotels, factories, shopping malls. Everybody had a well.
b3|.45|Now imagine a wet sponge, with a city on top of it. You take the water out, and the sponge gets flat. That's what's happening under Jakarta.
b4|.45|Everybody talks about the rising ocean. And it is rising, by about four millimetres every year. But the city is going down by three and a half centimetres. That's almost nine times faster.
b5|2.9|Today, around forty percent of Jakarta is lower than the sea. But this country has seventeen thousand islands. So why is everybody here?
c1|.45|Indonesia is much bigger than it looks. Put it on a map of the United States, and it's wider than the whole country. But more than half of its people live on one island. Java.
c2|.45|Java is about as big as England. And a hundred and fifty-eight million people live there. That's more than in Russia, the biggest country in the world.
c3|.45|And the reason is this line. Volcanoes. Java has more than forty of them. When one erupts, the ash destroys everything. But then the rain comes, and slowly, that ash becomes some of the best soil on the planet.
c4|.45|You can grow rice here two, or even three times a year. So people live right under the volcanoes. And sometimes, they pay for it. In 1883, Krakatoa exploded so loudly that people heard it almost five thousand kilometres away. More than thirty-six thousand people died. And then, others came back.
c5|2.9|But right next to Java, there's an island that's five times bigger. And it's almost empty. So what's wrong with it?
d1|.45|This is Borneo. Three countries share it, but most of it belongs to Indonesia. That part is four times bigger than Java. And it has about nine times fewer people.
d2|.45|And the reason is something that you can't see here. There are no active volcanoes. So there's no fresh ash. The soil is old, and the rain has been washing it for millions of years.
d3|.45|So how can a giant jungle grow on bad soil? It eats itself. Every leaf that falls goes straight back into the trees. But if you cut the trees down, the food is gone, too.
d4|.45|For decades, the government paid people to leave Java, and gave them land on other islands. Millions of them went. And Java is still full.
d5|2.9|But a capital doesn't need good soil. It needs safe ground. And Borneo has no active volcanoes, few big earthquakes, and it's right in the middle of the country. So in 2019, the president said: we're moving. And then it got complicated.
e1|.45|This is the place before. Mostly trees, planted for wood. And this is the same place today. They call it Nusantara. It's an old word for all of these islands. And one day, almost two million people should live here.
e2|.45|They started with the palace. Its wings are a hundred and seventy-seven metres wide. And in 2024, the country celebrated its Independence Day right here, in the middle of the forest.
e3|.45|Then a new president came, and the money got smaller. The officials who were supposed to move, waited. And in 2026, the highest court said it clearly. For now, the capital is still Jakarta.
e4|2.9|The new date is 2028. But even if every official moves, more than forty million people will stay behind. So who's going to save them?
f1|.45|The first idea is another wall. A giant one, along the north coast of Java, about five hundred kilometres long. But there's a problem. If the ground behind the wall keeps going down, then no wall is ever high enough.
f2|.45|But there was another city like this. It was also on the sea. It also took water out of the ground. And parts of it sank by more than four metres. And then, it stopped. You know this city. It's Tokyo.
f3|.45|And Tokyo didn't move. It did something simple. It closed the wells, and brought water from the rivers, through pipes. And after a few years, the ground almost stopped moving.
f4|.45|So Jakarta doesn't have to run away. It needs pipes. And they're coming. By the end of 2025, around eighty percent of the city was covered. The plan is to reach everybody.
f5|2.9|But there's one thing that nobody can fix. When a sponge like this gets flat, it stays flat. What has already sunk will never come back up. So what happens to a city that its own government wants to leave?
g1|.45|Well, it has happened before. Right here. Four hundred years ago, the Dutch built a city on this coast, with canals, like a small Amsterdam. But the canals were full of disease. So many people died that they called it a graveyard.
g2|.45|So around the year 1800, the government packed up, and moved inland. And the old city was finished. Except, it wasn't. It became the biggest city on Earth.
g3|.45|And when Brazil moved its capital away from Rio, Rio just kept growing. Because people don't follow a palace. They follow work, and family, and food.
g4|.45|So maybe, there will be two cities. One in the forest, where the decisions are made. And one behind a wall, where everybody lives.
g5|7.5|You can move a capital. But you can't move a city. And tonight, somewhere in Jakarta, somebody will turn on a pump, and fill a glass with water. And the ground will go down, a little more.'''
V=dict(voice='en-US-AndrewMultilingualNeural',segments=[dict(id=a,gap=float(g),text=t) for a,g,t in (l.split('|') for l in T.split('\n'))])
json.dump(V,open(os.path.dirname(os.path.abspath(__file__))+'/script.json','w'),indent=1,ensure_ascii=False);print(sum(len(s['text'].split()) for s in V['segments']))
