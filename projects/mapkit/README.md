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
