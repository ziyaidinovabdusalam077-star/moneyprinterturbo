# Video desk: vertical screen-recording Shorts

The owner chose this style on 30 December 2026. Read `projects/SHORTS_STYLE.md` ("Loop", "Third type") first. Examples to copy from: `../flam/` (how AI makes a video) and `../zoo/` (the first YouTube video taken apart).

**A new film**
1. Folder `projects/lemo-tests/<film>/` with `script.json` (same format as `flam/script.json`: segments with `text` and `gap`). 40-45 s of voice.
2. `sh desk/run.sh setup` once per session, then `sh desk/run.sh voice <film>`.
3. `film.js`: import `kit, C, PY, WX, WY, WW` from `../desk/desk.js` and call `desk({...})`. Take every time from the voice with `w('segment','word')`, never by hand.
   - `tabs`, `TT` (when each pane starts), `at` (which tab is lit), `pane(k,t,m)` draws the content.
   - `V`: route of the mascot, `[time, x, y, how, height]` with `cut`, `run`, `jump`, `fall`. It stands on real edges.
   - `cam`, `cur`: camera and cursor keys. `spot`: the dark spotlight. `out`: things that leave the window. `act`: face and arms of the mascot.
4. Add the film to the vertical list in `index.html` and a line to `CFG` and to the `F in ('flam','zoo')` lists in `mix.py`. For the loop: bpm = bars * 240 / duration.
5. `stills` (look at every scene), `audio`, `render`.
6. Facts with links go to `../FACTS.md`, texts to `<film>/YOUTUBE.md`.

**Hero**: `kit(g,sub,'clawd')` gives Clawd, the orange Claude Code mascot (first used in `../qr/`; the owner asked for it there). Without the third argument it is the pink clapperboard. Clawd is 16 cells wide: about 160 px at `p:9`.

**Layout**: window x 50-1030, pane y 340-1640, content above y 1400 because the caption sits at y 1490 (the owner asked for lower captions on 2 January 2027; lower still and YouTube's own title covers them). Zoom above 1.15 cuts text at the sides.
