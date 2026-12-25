# Australia map video

Source for "Why Nobody Lives in the Middle of Australia" (1920x1080, 30 fps, about 5:11).

| File | Purpose |
| --- | --- |
| `SCRIPT.md`, `script.json` | Narration (edit `script.json`; animation cues follow the spoken words) |
| `tts.py` | Voice-over with edge-tts, word timings, `subtitles.srt` |
| `stations.py` | Mean annual rainfall per station (NOAA GHCN-Daily) |
| `tiles.py`, `bake.py`, `vectors.py` | Terrain tiles, relief textures, vector data |
| `web/` | WebGL globe, air circulation and dugout diagrams, scenes |
| `audio.py` | Synthesised score, sound effects, mix |
| `render.js` | Stills and video segments through headless Chromium |
| `build.sh` | Everything above, in order |

Run `./build.sh <work-dir>`. It needs Node with Playwright, ffmpeg, `uv` and network access.
If you change narration wording, check the `wd('segment','word')` cues in `web/scenes.js`: a missing word stops the render with `no cue`.
