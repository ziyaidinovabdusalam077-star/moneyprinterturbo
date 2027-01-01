# Shorts kit

Shared parts for paper-collage Shorts (1080x1920, HyperFrames). Examples: `bir-tawil-short`, `aral-anthrax-short`, `mongolia-moving-city-short`, `darien-cows-short`.

| File | Purpose |
| --- | --- |
| `kit.py` | Builds the page: `kit.py <short dir> <timing.json> <data dir> <hyperframes project dir>` |
| `base.html` | Styles, paper filter, animation helpers, map camera |
| `symbols.svg` | Reusable cut-outs (person, palm, ship, duck, ...) |

`LOOP=1` (also for `mapkit/audio.py`): the film ends exactly at `dur` of `timing.json` and the music runs on into the start. Example with a running hero: `mongolia-runaway-capital-short`.

Each Short has `script.json` (voice), `film.py` (map layers, scenes, sounds, music) and `scenes.js` (animation).

- Times come from the voice: `a('s3')` is the start of a segment, `w('s3','word')` a word (matches the start of a word; a third argument picks a later occurrence).
- Camera: `KEYS=[[time,lon,lat,pixels per degree,rotation],...]`. Labels: `pin`. Lines: `line`. Circles: `ring`.
- No 3D tilt on the map: Chrome draws it blurred. Scenes that leave upwards go to `y:-2100`, or their shadow stays visible.
- Headlines must fit on one line: up to about 10 characters at size 210.
- Order: voice, build, contact sheet, `hyperframes check`, sound (`mapkit/audio.py`), render, then check the MP4 (freezes, black frames, loudness).
