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

## Look of the long films (owner's request, 2026-12-30)

The reference for the map is `projects/far-east-map-video` (the first film): the owner wants long films to be of high quality and to look more like a cartoon.

- A real round globe with a glowing edge and warm sand-coloured relief on dark teal sea. Start and end chapters on it; no flat, dark green map as the main look.
- The country of the film is cut out in a bright outline while the rest goes dark. Lines, rivers, routes, dots and bars draw themselves on the terrain, with large clean numbers beside them.
- Explain what a map cannot show with drawn animated scenes in the same palette (like the house on permafrost), and put small drawn characters and objects on the map.
- Photos and clips are short inserts, never the main look.
- Before the full render, compare a contact sheet with the Far East film.

## Big words and numbers

`projects/darien-map-video/web/illus.js` has `slam` (words that hit the screen one after another) and `odo` (rolling digits); its `scenes.js` wraps them as `SL(...)` and `N_(...)` in the `texts` list. The voice sometimes joins a year to the word before it ("in1976"), so check every cue before rendering.

## Vertical Shorts

`VERT=1` renders 1080x1920; `LEAD=.12 RATE=+4%` gives a tight voice. `film({loop:1,...})` drops the final fade so the end can meet the start. Example: `projects/chile-navy-short/` (reuses the baked maps of the Chile film; captions are drawn word by word in `scenes.js`). Keep text between y 300 and 1470, YouTube covers the rest.
