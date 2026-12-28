# A navy without a sea (YouTube Short, HyperFrames)

1080x1920, 30 fps, 44 s. Drawn and animated entirely in HTML, SVG and GSAP, rendered with HyperFrames. Only the voice timing (`mapkit/tts.py`) and the score and sound effects (`mapkit/audio.py`) come from our own tools.

    python ../mapkit/tts.py                                   # voice.wav + timing.json (environment as in the other projects, VERT=1)
    python gen.py <timing.json> <ne_50m_admin_0_countries.geojson> <hyperframes project dir>   # index.html + events.json
    python ../mapkit/audio.py                                 # mix.wav -> assets/sound.wav at -14 LUFS
    npx hyperframes check && npx hyperframes render --output raw.mp4 --fps 30 --quality high

`template.html` holds the scenes; `[[expr]]` is a time taken from the spoken words, so a new voice moves everything with it.

`gen.py` also reads `ne_10m_lakes.geojson` from the folder of the countries file. Do not tilt the map in 3D: Chrome then draws it at low resolution when the camera zooms in. This Short replaces `../chile-navy-short/`.
