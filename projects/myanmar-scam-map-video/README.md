# Scam compounds map video

Source for "The City That Buys People" (1920x1080, 30 fps, about 8:18).

| File | Purpose |
| --- | --- |
| `SCRIPT.md`, `script.json` | Narration (edit `script.json`; animation cues follow the spoken words) |
| `tts.py` | Voice-over with edge-tts, word timings, `subtitles.srt` |
| `tiles.py`, `bake.py`, `vectors.py` | Terrain tiles, relief textures, vector data |
| `sat.py` | Sentinel-2 basemaps (Mae Sot, Binh Di) and dated satellite crops |
| `media_sources.json`, `dl_media.py`, `media.py` | Openly licensed photos and clips, with authors and licences |
| `web/` | WebGL globe, map scenes, illustrations, photo and clip layouts |
| `audio.py` | Synthesised score, sound effects, mix |
| `render.js` | Stills and video segments through headless Chromium |
| `build.sh` | Everything above, in order |

Run `./build.sh <work-dir>`. It needs Node with Playwright, ffmpeg, `uv` and network access.
If you change narration wording, check the `wd('segment','word')` cues in `web/scenes.js`: a missing word stops the render with `no cue`.
