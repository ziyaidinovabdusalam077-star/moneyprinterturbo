# Egypt map video

Source for "Why Is 95% of Egypt Empty?" (1920x1080, 30 fps, about 7:47).

| File | Purpose |
| --- | --- |
| `SCRIPT.md`, `script.json` | Narration (edit `script.json`; animation cues follow the spoken words) |
| `tts.py` | Voice-over with edge-tts, word timings, `subtitles.srt` |
| `tiles.py`, `bake.py`, `vectors.py` | Terrain tiles, relief textures, field and flood masks, vector data |
| `landcover.py` | Share of green and built-up land from ESA WorldCover |
| `sat.py` | Sentinel-2 crops (Nile valley, Aswan, the Ethiopian dam and the new capital before and after, and others) |
| `media_sources.json`, `dl_media.py`, `media.py` | Openly licensed photos, with authors and licences |
| `web/` | WebGL globe, map scenes, illustrations, photo and clip layouts |
| `audio.py` | Synthesised score, sound effects, mix |
| `render.js` | Stills and video segments through headless Chromium |
| `build.sh` | Everything above, in order |

Run `./build.sh <work-dir>`. It needs Node with Playwright, ffmpeg, `uv` and network access.
If you change narration wording, check the `w('segment','word')` cues in `web/scenes.js` and `audio.py`: a missing word stops the render with `no cue`.
