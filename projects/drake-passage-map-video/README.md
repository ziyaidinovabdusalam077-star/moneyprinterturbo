# Drake Passage map video

Source for "The Drake Passage: What Is Really Down There" (1920x1080, 30 fps, about 6:35).

| File | Purpose |
| --- | --- |
| `SCRIPT.md`, `script.json` | Narration (edit `script.json`; animation cues follow the spoken words) |
| `tts.py` | Voice-over with edge-tts, word timings, `subtitles.srt` |
| `tiles.py`, `bake.py`, `vectors.py` | Terrain tiles, relief textures, vector data |
| `web/` | WebGL globe, illustrated legend scenes, wave and plate diagrams, map scenes |
| `audio.py` | Synthesised score, sound effects, mix |
| `render.js` | Stills and video segments through headless Chromium |
| `build.sh` | Everything above, in order |

Run `./build.sh <work-dir>`. It needs Node with Playwright, ffmpeg, `uv` and network access.
If you change narration wording, check the `wd('segment','word')` cues in `web/scenes.js`: a missing word stops the render with `no cue`.
