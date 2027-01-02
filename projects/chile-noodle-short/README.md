# Short: why Chile is a noodle

Map Short with talking flags. The owner sent a viral Short about Chile as the reference (pace, one dark satellite map, flags with eyes, loop); text, drawings, map, music and jokes here are our own.

- `tiles.py <zoom> "(lon0,lat0,lon1,lat1)"`, `map.py`, `shapes.py`: make `assets/` (textures from Natural Earth NE1_HR_LC as raw RGB and Terrarium tiles saved as h6.npy/h7.npy; borders from Natural Earth).
- `film.js`: camera `shots`, who owns what (`terr`), scenes, sounds. All times come from the spoken words: `w('s7','desert')`.
- `sprites.js`: objects (`ART`) and `flag()`, a puppet with mood, mouth, arms, hats. Reuse both for other border stories.
- `script.json`: `cast` gives the flags their own voices (`mapkit/tts.py`).
- Loop: Chile is turned rigidly on the globe (`fly`), lands on the USA at the last frame = frame 0. `timing.json` `dur` is set by hand to whole frames; music has 27 bars (`lemo-tests/mix.py`).
- `build.sh <build dir>` renders everything.
