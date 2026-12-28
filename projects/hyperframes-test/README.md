# HyperFrames test (15.6 s, Chile)

Our map engine draws the globe (`plate/scenes.js`, a text-free version of the first shot of `../chile-map-video`); [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0) draws titles, digits, chart, 3D tilt and captions on top in `index.html`.

1. `export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_NO_UPDATE_CHECK=1`
2. `export HYPERFRAMES_BROWSER_PATH=<chrome-headless-shell>` (plain Chromium works but took 67 s instead of 44 s)
3. `npm run setup`, put `assets/map.mp4` (rendered plate, short GOP) and `assets/sound.wav` (first 15.4 s of the film mix) in place
4. `npm run check && npm run render`

Media are not stored in git. The catalog's `number-wheel` component is pasted into `index.html`.
