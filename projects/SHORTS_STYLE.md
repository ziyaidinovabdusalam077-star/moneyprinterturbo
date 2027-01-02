# How our Shorts look and sound

Reference: `projects/cuba-skis-short/` ("They Packed Skis for Cuba in 1962"). The owner reported that viewers like its voice, text and picture, and wants every Short to be like this. Start a new Short from its `template.html` and `gen.py`; watch the reference before you begin.

Keep the style, change the content: a new object, new scenes, a new palette accent and a new kind of ending each time. Shorts that look like copies of one template bore viewers and can cost monetization.

## Loop: every Short, both types

The owner's rule: the end of a Short must join its beginning, so that it plays round without a visible seam.

- Words: the last line leads straight into the first line, as if the voice never stopped.
- Picture: the last frame matches the first one (same place, camera, hero pose, light), or the last movement continues in the first frame.
- Sound: no fade-out and no final chord; the music runs on into the start.
- Check before sending: play the last 2 seconds and the first 2 seconds back to back.

## Story

- One strange true fact with one object the viewer can picture (skis for Cuba). One story, no side facts.
- 40-50 s, about 110 words, 8 short parts. Plain English, sentences of 3-12 words, some of only one word ("Skis. Felt boots.").
- First line: an everyday truth, then a fact that breaks it ("You never pack skis for Cuba. But in 1962, Soviet soldiers did."). Score several with `hookscore.py`.
- Order: odd fact, evidence, false trail, turn, one shocking number, the danger, the peak, a last line with a wink.
- Always end on a joke (the owner singled it out as a strength): dry, short, advice to the viewer built on the object from the first line ("So if somebody ever gives you skis, ask where you're going."). The joke is about the absurd situation, never about victims. Write 3-5 and keep the best.
- The last line leads back into the first one, and the last picture matches the first (loop).
- Check every fact against sources.

## Voice

- `en-US-AndrewMultilingualNeural`, `RATE=+4%`, `LEAD=.12`, about 150 words a minute, gaps between parts 0.16-0.35 s. Speech starts at once.

## Text on screen

- Captions: 2-4 words on a cream paper strip, slightly tilted, bottom edge above y 1248. Words are grey, turn dark when spoken; key words turn red and jump a little.
- Headlines: 1-3 huge words in League Gothic capitals on a red or dark strip, slammed in on the spoken word, only at turns. In the first seconds they use other words than the voice ("SKIS? FOR CUBA?").
- Headlines must not cover a face. Text stays within x 120-888, y 288-1248.

## Picture

- Paper cut-out collage: thick cream edge, soft shadow, paper grain, halftone dots, dark corners. Drawn in SVG, no photos.
- Cream #efe4cc, ink #1b2730, red #d3321d, mustard #eaa92b, sea #2f7f86, olive #5d6843.
- Frame 0 is already complete: hero, object, headline. No black frame, no intro.
- Something new every 1-2 s, always on the word that names it. Things drop, get stamped, slide, open; almost no fades. Only short pauses under 1 s.
- A paper map with a moving camera carries the middle: route, ships, circled places, range.
- Numbers become things to count (one little soldier = 1,000), a wrong number is crossed out.
- Real people are not drawn as portraits.

## Sound and finish

- Synthesised music that changes mood with the story, a sound effect on each hit. -14 LUFS.
- 1080x1920, 30 fps, built with HyperFrames: `check`, look at snapshots, then render.
- Package: title up to 40 characters plus #shorts with a year, name or number; description, tags, cover prompt.

## Building

New Shorts use the shared kit in `projects/shortkit/` (read its README). Thumbnail prompts: vary the place and style of the text, see `CLAUDE.md`.

## Second type: 3D construction Shorts (test, December 2026)

The owner's reference is the "Легенда" / «Легенды» channel (https://youtube.com/channel/UC6nkz7V4KVvnQYznKkrHTYA). Take its level of picture and pace. Do not copy its dummy hero, logo or plots.

- 30-40 s at most, vertical. A 3D hero walks through a 3D world and shows how something is built. Same voice, a joke at the end.
- The owner rejected: low-poly faceted shapes ("cheap"), a flat 2D hero, toy colours, torn paper captions.
- Wanted: smooth shapes, dark turquoise water with lace foam, rusty corrugated steel, black hoses, metal grating, yellow railings, machines and small workers for scale, calm colours.
- Hero: our own worker, red helmet, orange vest (`projects/lemo-tests/pier/hero3d.js`).
- Captions: one word at a time, white rounded bold letters with a dark outline, key words yellow. Short headlines in the same letters.
- Example: `projects/lemo-tests/pier/` (three.js, rendered with the lemo-opuscar library).

## Third type: screen-recording Shorts (December 2026)

Topics without maps: how something digital works, or a viral video taken apart. Examples: `projects/lemo-tests/flam/` (how AI makes a video) and `projects/lemo-tests/zoo/` (the first YouTube video). Shared kit: `projects/lemo-tests/desk/desk.js`.

- The owner compared two versions and chose the calm screen recording (like the test film `mascot`). Rejected: a new coloured background for every scene, big stamps, one-word captions.
- One app window ("Video desk") for the whole film: paper-white panes, Inter font, tabs that turn green, pixel wipe between tabs, a dark pill with the whole phrase as caption.
- The pink pixel clapperboard is the hero. It stands only on real edges and does the work itself: jumps on cards, flattens boring lines, runs along the progress bar.
- 40-45 s, something changes every 2-3 s: a jump, a click, a camera move, a new tab.
- Once per film something breaks out of the window (a neck, a trunk) and the camera follows it.
- The hook is a contradiction in the first sentence. Exact loop: the cursor clicks replay and the picture is frame 0 again, the last sentence runs into the first, the music has a whole number of bars.
- Never show other people's footage or faces: redraw the scene.

### How-to series (from 31 December 2026)

The owner wants these Shorts to teach: making videos with AI, services, GitHub repositories, plugins, connectors. The viewer must be able to repeat it.

- One skill per Short, numbered steps, one tab per step. Show the real command or prompt; the full text to copy goes into the description with everything the viewer needs to install.
- Check commands in the official docs on the day. Say which plan or programs are needed.
- One funny running example carries the lesson (the cat and the glass in `projects/lemo-tests/recipe/`).
- Hero: Clawd, the Claude Code mascot; the pink clapperboard is a guest. Credit line in the description: fan-made, not affiliated.

### 3D room + laptop (from 2 January 2027)

The owner asked for a Short where he tells the lesson himself: a blocky 3D figure of him (own design, no Roblox logo or model) at a table, Clawd in 3D on the table, a decorated room, the camera moves and flies into the laptop, the lesson runs on the screen in the usual style, the camera comes back and the end is the first frame. 60-90 s. See `projects/lemo-tests/money/`: `room.js` is the room (pose of the figures, camera and lights come from `film.js`), `desk({ox})` draws the same film on a wide canvas for the laptop.
- The owner disliked the hero snapping his head round. Head, body, eyes and arms go through `mean()` in `money/film.js` (a soft average over time), head turns stay under about 45 degrees per second.
