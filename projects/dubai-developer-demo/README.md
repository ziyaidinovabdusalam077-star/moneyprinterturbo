# Dubai developer demo (30 s, 1080x1920 and 1920x1080)

Sales demo for property developers: satellite dive, 3D Business Bay, a fictional tower, driving distances, the view floor by floor. No voice, so there is no voice licence to clear.

Files: `fetch.py` (Overture Maps 2026-12-16.0 for the area), `prep.py` (routes, buildings, roads -> `city.json`), `sat.py` (Sentinel-2 median of 2026-06-21, 2026-05-17, 2026-10-09), `web/` (three.js scene and texts), `render.js` (stills, segments), `music.py` (own synthesised score).

Build, in one work directory: run `fetch.py`, `prep.py`, `sat.py`, `music.py`; put `three.module.min.js` (three 0.170), `Archivo.ttf`, `city.json` and `sat.jpg` (resized to 4096x3285) in `web/`; serve `web/` on port 8123; `node render.js seg <from> <to>`; join the segments with `music.wav`. `WIDE=1` renders the 1920x1080 version (own camera path and text layout) into `segw/`; create `seg/`, `segw/`, `still/`, `stillw/` first.

## Facts and limits

- The tower is fictional. It stands on a real peninsula of the canal in Business Bay (55.2699, 25.1856) that has no building in the map data. Who owns the plot was not checked.
- Distances are driving routes computed on the open road network, one-way streets included, fastest by estimated speed: Business Bay Metro 1.2 km, Dubai Mall 2.0, DIFC 5.2, Jumeirah public beach 6.3, DXB Terminal 3 16.5. They start at the nearest mapped road, not at a real entrance. Not compared with a navigation app.
- Drive times are left out on purpose: traffic cannot be taken from this data.
- Most buildings have no height in the data; those heights are guesses from the footprint. The view is therefore an approximation, not a survey.

## Sources

- Overture Maps (buildings, transportation, base): https://overturemaps.org, includes data © OpenStreetMap contributors, ODbL
- Sentinel-2 L2A on AWS: https://registry.opendata.aws/sentinel-2-l2a-cogs/ (contains modified Copernicus Sentinel data 2026)
- Font Archivo, SIL Open Font License
