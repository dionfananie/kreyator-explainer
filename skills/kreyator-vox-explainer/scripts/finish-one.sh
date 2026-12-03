#!/usr/bin/env bash
# build-one.sh — satu project vox: VO -> timing -> export -> srt/music/mix -> render -> verifikasi -> cover ber-badge.
# usage: build-one.sh <project-dir> <vo.wav> [<vo.mp3>]
# Idempotent: menjalankan ulang aman, semua artefak ditulis ulang.
set -uo pipefail
TOOLS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"   # this script lives in tools/vox
TOOLSW="$(wslpath -m "$TOOLS")"
LAD="$(/mnt/c/Windows/System32/cmd.exe /c 'echo %LOCALAPPDATA%' 2>/dev/null | tr -d '\r')"
FFW="${FFMPEG_DIR:-${LAD//\\//}/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin}"
FF="$(wslpath -u "$FFW")"
DUR=75
d="$1"; vo="$2"
cd "$d" || exit 1
log() { echo "[$(date +%H:%M:%S)] $*"; }
dur() { "$FF/ffprobe.exe" -v error -show_entries format=duration -of csv=p=0 "$1"; }

log "=== $(basename "$d") ==="
# ---- 7. verifikasi
NF=$("$FF/ffprobe.exe" -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,r_frame_rate,codec_name -show_entries format=duration,size -of default=nw=1 preview.mp4 | tr '\n' ' ')
MX=$("$FF/ffmpeg.exe" -hide_banner -i preview.mp4 -af volumedetect -vn -f null - 2>&1 | grep -o 'max_volume: [-0-9.]* dB' | tail -1)
BL=$("$FF/ffmpeg.exe" -hide_banner -i preview.mp4 -vf blackdetect=d=0.1:pix_th=0.1 -an -f null - 2>&1 | grep -c black_start)
log "VERIFY $NF | $MX | black $BL"
mkdir -p check
"$FF/ffmpeg.exe" -v error -y -i preview.mp4 -vf "fps=1/3,scale=180:-1,tile=9x3" -frames:v 1 check/contact.jpg
mkdir -p check/stills && rm -f check/stills/*.png
for i in $(seq 0 9); do
  t=$(awk "BEGIN{printf \"%.2f\", 3 + $i * 7.6}")
  "$FF/ffmpeg.exe" -v error -y -ss $t -i preview.mp4 -frames:v 1 "check/stills/s$i.png"
done
"$FF/ffmpeg.exe" -v error -y -start_number 0 -i check/stills/s%d.png -vf "scale=216:384,tile=5x2" -frames:v 1 sheet1.jpg

# ---- 8. cover: kandidat jeda antar-cue, uji YAVG area badge, ambil yang bersih
node "$TOOLSW/covertime.mjs" > audio_v4/covertime.log 2>&1
CAND=$(grep -o '^cover [0-9.]*' audio_v4/covertime.log | awk '{print $2}')
if [ -z "$CAND" ]; then log "tidak ada kandidat cover dari timing, pakai 5.0"; CAND=$(awk -F'[][]' '/cover /{print $2; exit}' audio_v4/retime.log); fi
PICK=""; PICKY=0
for t in $CAND; do
  y=$("$FF/ffmpeg.exe" -hide_banner -ss "$t" -i preview.mp4 -frames:v 1 -vf "crop=380:100:630:1568,signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null - 2>&1 | grep -o 'YAVG=[0-9.]*' | head -1 | cut -d= -f2)
  log "cover kandidat $t YAVG=$y"
  if awk "BEGIN{exit !(${y:-0} > 150)}"; then PICK="$t"; PICKY="$y"; break; fi
done
if [ -z "$PICK" ]; then PICK=$(echo "$CAND" | head -1); log "PERINGATAN: semua kandidat gelap, pakai $PICK"; fi
rm -f cover-*.jpg
"$FF/ffmpeg.exe" -v error -y -ss "$PICK" -i preview.mp4 -frames:v 1 -q:v 2 cover-raw.jpg
CF=$(awk "BEGIN{printf \"%04d\", int($PICK*30+0.5)}")
node "$TOOLSW/cover-badge.mjs" cover-raw.jpg "cover-$CF.jpg" || log "BADGE GAGAL"
rm -f cover-raw.jpg
log "COVER detik $PICK (YAVG $PICKY) -> cover-$CF.jpg"
log "=== selesai $(basename "$d") ==="
