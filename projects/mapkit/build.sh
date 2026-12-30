#!/usr/bin/env bash
# Usage: PROJ=/path/to/projects/<film>-map-video ./build.sh <work-dir>
set -euo pipefail
export K=$(cd "$(dirname "$0")" && pwd) PROJ=$(cd "$PROJ" && pwd); mkdir -p "$1"; cd "$1"; W=$PWD
export BUILD=$W/build DATA=$W/data TILES=$W/ptiles SRC=$W/src; mkdir -p "$BUILD/media" "$DATA/fonts" "$SRC"
[ -d venv ] || { uv venv -q venv; uv pip install -q -p venv edge-tts numpy pillow scipy shapely requests soundfile rasterio mgrs; }
NE=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
for f in ne_10m_admin_1_states_provinces ne_10m_admin_0_countries_ukr ne_10m_rivers_lake_centerlines ne_10m_lakes ne_10m_land ne_10m_glaciated_areas ne_10m_admin_0_boundary_lines_land; do
  [ -s "$DATA/$f.geojson" ] || curl -fsSL -o "$DATA/$f.geojson" "$NE/$f.geojson"; done
[ -s "$DATA/PB2002_boundaries.json" ] || curl -fsSL -o "$DATA/PB2002_boundaries.json" https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json
GF=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -fsSgL -o "$DATA/fonts/Archivo[wdth,wght].ttf" "$GF/archivo/Archivo[wdth,wght].ttf"
curl -fsSL -o "$DATA/fonts/Spectral-MediumItalic.ttf" "$GF/spectral/Spectral-MediumItalic.ttf"
if [ ! -d "$DATA/atc-run" ]; then mkdir "$DATA/atc-run"; (cd "$DATA/atc-run"; npm pack all-the-cities@3.1.0 --silent; tar xzf ./*.tgz --strip-components=1; npm i --silent --ignore-scripts --omit=dev); fi
PY=$W/venv/bin/python
if [ -f "$PROJ/prep.sh" ]; then . "$PROJ/prep.sh"; fi # extra maps, data or characters of this film
$PY "$K/tiles.py"; $PY "$K/vectors.py"; $PY "$K/bake.py" masks; $PY "$K/bake.py" global; $PY "$K/bake.py" region
for d in $($PY -c "import sys;sys.path.insert(0,'$PROJ');import conf;print(*conf.DET)"); do $PY "$K/bake.py" "$d"; done
$PY "$K/sat.py"; $PY -c "import sys;sys.path.insert(0,'$PROJ');import conf;[print(*m) for m in getattr(conf,'MED',[])]" | while read -r a; do $PY "$K/satmed.py" $a; done
$PY "$K/dl_media.py"; $PY "$K/media.py"; $PY "$K/tts.py"; node "$K/render.js" cues; $PY "$K/audio.py"
rm -rf "$BUILD/seg"; mkdir -p "$BUILD/seg"; N=24; seq 0 $((N-1)) | xargs -P4 -I{} node "$K/render.js" seg {} $N
for i in $(seq -f %03g 0 $((N-1))); do echo "file '$BUILD/seg/$i.mp4'"; done > "$BUILD/list.txt"
O=$(basename "$PROJ" -map-video)-map.mp4
ffmpeg -y -v error -f concat -safe 0 -i "$BUILD/list.txt" -i "$BUILD/mix.wav" -i "$PROJ/subtitles.srt" -map 0:v -map 1:a -map 2 \
  -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 -c:a aac -b:a 256k -c:s mov_text -metadata:s:s:0 language=eng -movflags +faststart "$O"
echo "$W/$O"
