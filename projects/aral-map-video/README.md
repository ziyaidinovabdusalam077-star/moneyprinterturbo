# Aral Sea map video

Source for "The Sea That Disappeared" (1920x1080, 30 fps, about 7:19).

| File | Purpose |
| --- | --- |
| `SCRIPT.md`, `script.json` | Narration (edit `script.json`; animation cues follow the spoken words) |
| `tts.py` | Voice-over with edge-tts, word timings, `subtitles.srt` |
| `tiles.py`, `bake.py`, `vectors.py` | Terrain tiles, relief textures, field and shoreline masks, vector data |
| `water.py` | Water history from JRC Global Surface Water, used for the shoreline of each year |
| `sat.py` | Sentinel-2 crops (Moynaq, the salt flats, the old island base, the Kokaral dam, cotton fields, the Qosh Tepa canal before and after) |
| `media_sources.json`, `dl_media.py`, `media.py` | Openly licensed photos, with authors and licences |
| `web/` | WebGL globe, map scenes, illustrations, photo and clip layouts |
| `audio.py` | Synthesised score, sound effects, mix |
| `render.js` | Stills and video segments through headless Chromium |
| `build.sh` | Everything above, in order |

Run `./build.sh <work-dir>`. It needs Node with Playwright, ffmpeg, `uv` and network access.
If you change narration wording, check the `w('segment','word')` cues in `web/scenes.js` and `audio.py`: a missing word stops the render with `no cue`.
