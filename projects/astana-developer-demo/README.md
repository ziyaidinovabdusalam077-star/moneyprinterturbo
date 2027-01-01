# Astana developer demo (36 s, 60 fps, 1080x1920 and 1920x1080)

Sales demo for property developers in Kazakhstan. One continuous camera move: satellite, Nur Alem, a fictional tower, road distances, the view floor by floor, finale. On-screen text in Kazakh (large) and Russian (small). No voice. Based on `../dubai-developer-demo`.

Files: `fetch.py` (Overture Maps 2026-12-16.0), `prep.py` (routes, buildings, roads, parks -> `city.json`), `sat.py` (Sentinel-2 tile 42UXB, median of 2026-07-09, 2026-07-12, 2026-06-02), `web/` (three.js scene and texts), `render.js` (stills, 60 fps segments), `music.py` (own synthesised score).

Build, in one work directory: run `fetch.py`, `prep.py`, `sat.py`, `music.py`; put `three.module.min.js` (three 0.170), the four Golos Text variable woff2 files (`@fontsource-variable/golos-text`: latin, latin-ext, cyrillic, cyrillic-ext), `city.json` and `sat.jpg` (4096 px wide) in `web/`; serve `web/` on port 8123; create `seg/`, `segw/`, `still/`, `stillw/`; `node render.js seg <from> <to>` (2160 frames); join with `music.wav`. `WIDE=1` renders 1920x1080.

## Facts and limits

- The tower is fictional. It stands at 71.4186, 51.1003, on open ground beside the Astana Ballet theatre, across the road from the Botanical Garden. Who owns the plot was not checked.
- Distances are driving routes computed on the open road network, fastest by estimated speed: Uly Dala LRT station 1.2 km, Mega Silk Way 1.8, Baiterek 4.1, Khan Shatyr 5.5, airport 10.2. They run to the nearest mapped road; for Baiterek and Khan Shatyr that is almost 90 m from the centre of the building. Not compared with a navigation app. Drive times are left out on purpose.
- The LRT opened in May 2026 (inform.kz, zakon.kz); Uly Dala is in the station list of Kursiv. Read as search results, not in full.
- Many buildings have no height in the data; those heights are guesses from the footprint. Trees are placed at random inside mapped parks. Cars, lamps and trains are decoration. The view is an approximation, not a survey.
- From the tower Abu Dhabi Plaza stands in front of Baiterek, so the view labels Abu Dhabi Plaza, not Baiterek.
- Nur Alem, Baiterek and Khan Shatyr are simplified own models.
- The Kazakh text was not checked by a native speaker.

## Sources

- Overture Maps: https://overturemaps.org, includes data © OpenStreetMap contributors, ODbL
- Sentinel-2 L2A on AWS: https://registry.opendata.aws/sentinel-2-l2a-cogs/ (contains modified Copernicus Sentinel data 2026)
- LRT: https://www.inform.kz/ru/perviy-lrt-astani-nachal-rabotu-chto-nuzhno-znat-passazhiram-48a8d6cf and https://kz.kursiv.media/en/2026-05-15/engk-nknk-astana-lrt-opening-date-announced/amp/
- Font Golos Text, SIL Open Font License
