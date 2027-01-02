#!/bin/sh
# desk/run.sh <command> <film> ...   tools for vertical screen-recording Shorts (films live in projects/lemo-tests/<film>)
#   setup                       Python packages for the voice (edge-tts, numpy, soundfile) in $OUT/venv
#   voice  <film> [rate] [lead] script.json -> voice.wav, timing.json, subtitles.srt   (default +4% .1; server is flaky: just run it again)
#   stills <film> "0 1.5 3"     contact sheet  $OUT/<film>.jpg
#   audio  <film>               events.json + mix.wav (music and sounds, mix.py)
#   render <film> [name]        mp4 with sound, about 1.5 min; then checks: loudness, frozen/black frames, loop seam, sheet
#   light  <in.mp4> <out.mp4>   small copy for Google Drive, under 6.9 MB (H.264, or two-pass H.265 when that is too big)
# OUT = work folder outside the repository (default ~/desk-out). MP4 files are never committed.
set -e
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB; OUT=${OUT:-$HOME/desk-out}; mkdir -p "$OUT"
export PATH="$HOME/ffmpeg7/bin:$HOME/ffmpeg7:$PATH"; C=$1; F=$2; B="$OUT/$F"; S=${S:-1080x1920} # 16:9 videos: S=1920x1080
quiet() { grep -v "ms$\|WebGL\|GL Driver\|^$" || true; }
case $C in
setup) python3 -m venv "$OUT/venv"; "$OUT/venv/bin/pip" install -q edge-tts numpy soundfile;;
voice) mkdir -p "$B"; PROJ="$P/$F" BUILD="$B" RATE=${3:-+4%} LEAD=${4:-.1} "$OUT/venv/bin/python" "$P/../mapkit/tts.py"; cp "$B/timing.json" "$P/$F/"
  echo "make dur in $F/timing.json a whole number of 1/30 s frames, a little longer than the voice";;
stills) mkdir -p "$OUT/s"; rm -f "$OUT/s/$F"_*.jpg; cd "$LIB"; node core/render/still.mjs "$P" $3 --size $S --q film=$F --out "$OUT/s" --prefix ${F}_ 2>&1 | quiet
  .venv/bin/python core/render/sheet.py "$OUT/$F.jpg" $(ls -v "$OUT/s/$F"_*.jpg) --cols ${4:-6} --w ${5:-360};;
audio) mkdir -p "$B"; cd "$LIB"; node core/render/events.mjs "$P" --size $S --q film=$F --out "$B/events.json" 2>&1 | quiet; .venv/bin/python "$P/mix.py" "$F" "$B";;
render) O="$OUT/${3:-$F}.mp4"; cd "$LIB"; node core/render/video.mjs "$P" --fps 30 --workers 4 --size $S --q film=$F --out "$B/video.mp4" 2>&1 | quiet | tail -1
  sh core/render/mux.sh "$B/video.mp4" "$B/mix.wav" "$O" 30 0 2>&1 | grep -i "I:\|peak\|error" || true; sh "$P/desk/run.sh" check "$F" "$O";;
light) ffmpeg -v error -y -i "$2" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$3"
  if [ "$(wc -c < "$3")" -gt 6900000 ]; then D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$2"); K=$(awk "BEGIN{print int(6500000*8/$D/1000-100)}"); cd "$(mktemp -d)"
    for p in 1 2; do [ $p = 1 ] && E="-an -f null -" || E="-c:a aac -b:a 96k -movflags +faststart $3"; ffmpeg -v error -y -i "$2" -c:v libx265 -preset medium -b:v ${K}k -x265-params pass=$p:log-level=error -tag:v hvc1 -pix_fmt yuv420p $E; done; fi; ls -l "$3"; sha256sum "$3";;
check) O=$3; ffmpeg -hide_banner -i "$O" -vf "scale=270:-1,freezedetect=n=0.0006:d=1.5,blackdetect=d=0.1:pix_th=0.05" -an -f null - 2>&1 | grep -o "freeze_[a-z]*: [0-9.]*\|black_start.*" || echo "no frozen or black frames"
  ffmpeg -v error -y -i "$O" -vf "fps=1/0.7,scale=216:-1,tile=12x6" -frames:v 1 "${O%.mp4}.jpg"; ffmpeg -v error -y -i "$O" -frames:v 1 "$OUT/a.png"; ffmpeg -v error -y -sseof -0.05 -i "$O" -update 1 "$OUT/b.png"
  "$LIB/.venv/bin/python" -c "
from PIL import Image,ImageChops,ImageStat
a,b=[Image.open('$OUT/'+n).convert('RGB') for n in('a.png','b.png')];d=max(ImageStat.Stat(ImageChops.difference(a,b)).mean);print('loop seam',round(d,2),'ok' if d<2 else 'TOO BIG: last frame differs from the first')";;
*) sed -n 2,10p "$0";;
esac
