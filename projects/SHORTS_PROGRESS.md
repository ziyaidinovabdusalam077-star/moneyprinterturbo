# Shorts for the latest films: where the work stopped (2026-12-29)

The owner asked for Shorts for the latest films, then paused the work. **Do not continue until the owner says so.** Delete this file when all four are delivered.

Cuba and Chile/Bolivia already have Shorts. Four are left, all in the style of `SHORTS_STYLE.md`, built with the shared kit in `shortkit/` (`kit.py`, `base.html`, `symbols.svg`).

| Short | Film | State |
|---|---|---|
| `bir-tawil-short` | Egypt | Scenes, sound and frames checked. Left: render (stopped at the owner's request), final check, `YOUTUBE.md`, `README.md` |
| `aral-anthrax-short` | Aral Sea | First version of all scenes. Left: the fixes below, render, texts |
| `mongolia-moving-city-short` | Mongolia | Script and voice only |
| `darien-cows-short` | Darién | Script and voice only |

## Fixes for the Aral Short
- The first headline covers the officer's cap: move it up or make it smaller.
- Part 6: the mouse and "Come in!" do not show. `w('s6','in')` finds "in 2001"; use `w('s6','in',1)` in `film.py` and `scenes.js`.
- The rivers are cut off before the sea (river names in Natural Earth), and the edge of the map area shows in part 5: use a bigger `BOX`.
- Part 3: the table is empty for 3 s before the jars fall. Show something sooner.

## Scene ideas
- **Mongolia** (green steppe, orange door): a camel carries the city; 28x counter; tents pop up in 1639; a ger is taken apart; the caravan leaves; map with 28 dots (approximate) and a confused postman; Ulaanbaatar 1778, almost half the people; the new city, with parliament on a camel; end: loud neighbour, the camel takes the whole city.
- **Darién** (jungle green, asphalt): the road ends at a cow; map line from Alaska; the gap of about 100 km; a Land Rover overtaken by a tortoise; court and "four legs"; the cow; the gap as a brick wall, 0 outbreaks since 1954; end: the cow in sunglasses. Road points are in `darien-map-video/conf.py`.

## Facts checked again
- Bir Tawil 2,060 km2, Hala'ib about 20,580 km2: https://en.wikipedia.org/wiki/Bir_Tawil and https://en.wikipedia.org/wiki/Halaib_Triangle . The 2014 flag from Virginia is in the Egypt film; add a source link.
- Anthrax buried in 1988 (100-200 t), joined to land in 2001, cleaned in 2002: https://www.armscontrol.org/act/2001-11/press-releases/us-clean-soviet-era-germ-warfare-site-uzbekistan
- Mongolia: sources give 25 to 29 moves (28 is the usual number): https://en.wikipedia.org/wiki/History_of_Ulaanbaatar . "A few camels" and the new city: see the Mongolia film.

## How to build
`script.json` -> `mapkit/tts.py` (`VERT=1 LEAD=.12 RATE=+4%`) -> `shortkit/kit.py <short> <timing.json> <data dir> <hyperframes project>` -> `mapkit/audio.py` -> loudnorm to -14 LUFS as `assets/sound.wav` -> `hyperframes check`, snapshots, render. The data dir holds the Natural Earth files and `aral_gsw.npz` (output of `aral-map-video/water.py`).
