#!/usr/bin/env bash
# Usage: ./build.sh <work-dir>
set -euo pipefail
P=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; cd "$1"; W=$PWD
export BUILD=$W/build DATA=$W/data TILES=$W/ptiles; mkdir -p "$BUILD" "$DATA/fonts"
[ -d venv ] || { uv venv -q venv; uv pip install -q -p venv edge-tts numpy pillow scipy shapely requests soundfile; }
NE=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
for f in ne_10m_admin_1_states_provinces ne_10m_admin_0_countries_ukr ne_10m_lakes ne_10m_rivers_lake_centerlines ne_10m_rivers_australia ne_10m_land ne_10m_admin_0_boundary_lines_land; do
  [ -s "$DATA/$f.geojson" ] || curl -fsSL -o "$DATA/$f.geojson" "$NE/$f.geojson"; done
GF=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -fsSgL -o "$DATA/fonts/Archivo[wdth,wght].ttf" "$GF/archivo/Archivo[wdth,wght].ttf"
curl -fsSL -o "$DATA/fonts/Spectral-MediumItalic.ttf" "$GF/spectral/Spectral-MediumItalic.ttf"
if [ ! -d "$DATA/atc-run" ]; then mkdir "$DATA/atc-run"; (cd "$DATA/atc-run"; npm pack all-the-cities@3.1.0 --silent; tar xzf ./*.tgz --strip-components=1; npm i --silent --ignore-scripts --omit=dev); fi
PY=$W/venv/bin/python
for f in stations inventory; do [ -s "$DATA/ghcnd-$f.txt" ] || curl -fsSL -o "$DATA/ghcnd-$f.txt" "https://noaa-ghcn-pds.s3.amazonaws.com/ghcnd-$f.txt"; done
[ -s "$DATA/rain.json" ] || $PY "$P/stations.py"
$PY "$P/tiles.py"
for k in global region masks eyre java; do $PY "$P/bake.py" $k; done
$PY "$P/vectors.py"; $PY "$P/tts.py"; $PY "$P/audio.py"
N=24; seq 0 $((N-1)) | xargs -P4 -I{} node "$P/render.js" seg {} $N
for i in $(seq -f %03g 0 $((N-1))); do echo "file '$BUILD/seg/$i.mp4'"; done > "$BUILD/list.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$BUILD/list.txt" -i "$BUILD/mix.wav" -i "$P/subtitles.srt" -map 0:v -map 1:a -map 2 \
  -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 -c:a aac -b:a 256k -c:s mov_text -metadata:s:s:0 language=eng \
  -movflags +faststart australia.mp4
echo "$W/australia.mp4"
