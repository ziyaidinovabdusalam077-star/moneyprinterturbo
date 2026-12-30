# mapkit

Shared engine for the map videos (1920x1080, 30 fps). A film lives in `projects/<name>-map-video/` and holds only its own content:

| File | Purpose |
| --- | --- |
| `mk.py` → `script.json` | Narration, one segment per line: `id|pause after|text` |
| `conf.py` | Map areas, outlines, masks, satellite scenes (`SAT`: one scene, `MED`: cloud-free composite of many) |
| `media_sources.json` | Openly licensed photos and clips, with authors and licences |
| `web/illus.js`, `web/scenes.js` | Illustrations and the shot list; times refer to spoken words (`'c4.lava.1-.2'`) |

Engine: `web/` (WebGL globe, layouts, shot list), `render.js` (stills, segments, event list), `tts.py` (voice), `audio.py` (score, effects, mix), `tiles.py`, `bake.py`, `vectors.py` (maps), `sat.py`, `satmed.py` (Sentinel-2), `dl_media.py`, `media.py` (photos), `doc.py` (writes `SCRIPT.md` with chapters and credits).

Run `PROJ=../iceland-map-video ./build.sh <work-dir>`. It needs Node with Playwright, ffmpeg, `uv` and network access. `node render.js cues` prints `CUE …` for every word that is no longer in the narration.

## Editorial rules (from channel feedback)

The Iceland, Indonesia, Chile and Mongolia films had too little map: only 16-26 % of the shots. For every next film:

- The animated map and globe are the backbone: at least half of the shots and of the running time. Check the share before rendering.
- Every chapter opens on the map, and returns to it for each place, distance, border, route or number that has a location.
- Maps must move and explain: globe fly-ins, long camera flights between places, borders that draw themselves, growing routes and arrows, spreading areas, size comparisons, labels, data on the terrain. No slow drift over an empty map.
- Photos and clips stay (25-35 per film), but as inserts of 2-4 seconds between map scenes or as frames on top of the map. Use flat illustrations only for what a map cannot show.
- Length may go beyond 7-8 minutes when the story needs it. Do not cut map scenes to save time.

## Big words and numbers

`projects/darien-map-video/web/illus.js` has `slam` (words that hit the screen one after another) and `odo` (rolling digits); its `scenes.js` wraps them as `SL(...)` and `N_(...)` in the `texts` list. The voice sometimes joins a year to the word before it ("in1976"), so check every cue before rendering.

## Vertical Shorts

`VERT=1` renders 1080x1920; `LEAD=.12 RATE=+4%` gives a tight voice. `film({loop:1,...})` drops the final fade so the end can meet the start. Example: `projects/chile-navy-short/` (reuses the baked maps of the Chile film; captions are drawn word by word in `scenes.js`). Keep text between y 300 and 1470, YouTube covers the rest.

## 3D character on the map

`web/hero.js` draws a rigged 3D character (three.js, toon shading, ink outline, cast shadow) over the map. Get the files once with `DATA=<work-dir>/data ./hero.sh Rogue` (also `Knight`, `Mage`, `Barbarian`, `Rogue_Hooded`; CC0, Kay Lousberg / KayKit, 75 animations each). Example: `projects/hero-test/`.

- In `scenes.js`: `window.HERO_USE=['Rogue'];`, then `HERO.draw(x,y,height,{clips:[[clip,time,weight]],yaw,tilt,lift,sq,point:{x,y,w,arm}})` in a shot's `fn`. Take `x,y` from `pr(lon,lat)` so that the feet stay on the place. `Object.keys(HERO.act)` lists the clips.
- `HERO.phase('Running_A',px,height)` gives the clip time for a distance in pixels, so the feet do not slide.
- `point` aims the arm at a screen position. A target close to the body looks like a hanging arm: choose one at least two body heights away.
- Several characters: `window.HERO_USE={G:{model:'Rogue',hue:[80,190,3],hat:'mountie',tache:'#7a3b1c',pack:false},J:{...}}`, then `HERO.cast.G.draw(...)`. `hue` recolours part of the clothes, `hat` is `mountie` or `horns`. `draw` returns the screen positions of both hands and the head, for props and speech bubbles; `mouth:0..1` opens the mouth. Example: `projects/hans-island-map-video/web/illus.js` (`hero`, `bubble`, `flags`, `bottle`, `talk`).
- Dialogue: a segment in `script.json` may have its own `voice` and `rate` (see `mk.py` of the same film).
- Films without `HERO_USE` load nothing extra.
- The map stays the main thing: the character shows, walks or points for 2-4 seconds at a time.

## Fly down to a small place

`satmap.py` warps a Sentinel-2 scene to a detail map. Put it in `DET` in `conf.py` with zoom 0 (made by `satmap.py`, not by `bake.py`) and set `NEST=True`: the engine then blends from the smallest map that is close enough to the next larger one, from the globe down to a rock 1.3 km wide. `SEA_GAP=True` fills sea without depth data (visible as steps on the sea floor).
