#!/bin/sh
# build.sh <build dir> ; needs LIB (lemo-opuscar), ffmpeg 7+, voice.wav from ../mapkit/tts.py (LEAD=.12 RATE=+4%) and assets/ from map.py, shapes.py
set -e
P=$(cd "$(dirname "$0")" && pwd); export LIB=${LIB:-$HOME/lemo-opuscar}; B=$1; cd "$LIB"
node core/render/events.mjs "$P" --size 1080x1920 --out "$B/events.json"
.venv/bin/python "$P/../lemo-tests/mix.py" ../chile-noodle-short "$B"
node core/render/video.mjs "$P" --fps 30 --workers 3 --size 1080x1920 --out "$B/video.mp4"
ffmpeg -y -v error -i "$B/video.mp4" -i "$B/mix.wav" -filter:a loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart "$B/final.mp4"
