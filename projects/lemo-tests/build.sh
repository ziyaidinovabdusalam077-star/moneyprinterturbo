#!/bin/sh
# build.sh <factory|panama|surtsey|birthday|mascot> <build dir>; needs LIB (lemo-opuscar), ffmpeg 7+, and voice.wav in the build dir (../mapkit/tts.py, LEAD=.35 RATE=+4%)
set -e
P=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB; F=$1; B=$2; cd "$LIB"
FPS=24; [ "$F" = birthday ] && FPS=60; [ "$F" = mascot ] && FPS=30
node core/render/events.mjs "$P" --q "film=$F" --out "$B/events.json"
.venv/bin/python "$P/mix.py" "$F" "$B"
node core/render/video.mjs "$P" --q "film=$F" --fps $FPS --workers 3 --out "$B/video.mp4"
sh core/render/mux.sh "$B/video.mp4" "$B/mix.wav" "$B/$F.mp4" $FPS 0
