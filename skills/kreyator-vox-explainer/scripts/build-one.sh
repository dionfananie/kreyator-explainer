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
d="$1"; vo="$2"; OUTNAME="${3:-preview.mp4}"
cd "$d" || exit 1
log() { echo "[$(date +%H:%M:%S)] $*"; }
dur() { "$FF/ffprobe.exe" -v error -show_entries format=duration -of csv=p=0 "$1"; }

log "=== $(basename "$d") ==="
mkdir -p audio_v4
cp -f "$vo" audio_v4/full.wav

# ---- 1. VO muat ke 75 dtk: rapatkan jeda, lalu atempo kalau masih panjang
d0=$(dur audio_v4/full.wav)
log "VO ${d0}s"
src=audio_v4/full.wav
if awk "BEGIN{exit !($d0 > 74.0)}"; then
  tempo=1.000
  for i in 1 2 3; do
    node "$TOOLSW/vo-tighten.mjs" --in "$src" --out audio_v4/tight.wav --sil 0.30 --tempo "$tempo" --noise -38
    t=$(dur audio_v4/tight.wav)
    log "tight tempo $tempo = ${t}s"
    if awk "BEGIN{exit !($t <= 73.9)}"; then break; fi
    tempo=$(awk "BEGIN{printf \"%.3f\", $tempo * $t / 73.6}")
    awk "BEGIN{exit !($tempo > 1.30)}" && tempo=1.300
  done
  VOBASE=audio_v4/tight.wav
  TEMPO_USED=$(awk "BEGIN{printf \"%.3f\", $tempo}")
elif awk "BEGIN{exit !($d0 < 72.0)}"; then
  # VO pendek: panjangkan jeda antar-kalimat (maks 0,70 dtk), lalu perlambat sedikit (min 0,96) supaya mengisi ~73,6 dtk
  sil=0.45; tempo=1.000
  for i in 1 2 3 4; do
    node "$TOOLSW/vo-tighten.mjs" --in audio_v4/full.wav --out audio_v4/tight.wav --sil "$sil" --tempo "$tempo" --noise -38
    t=$(dur audio_v4/tight.wav)
    log "stretch sil $sil tempo $tempo = ${t}s"
    if awk "BEGIN{exit !($t >= 72.8 && $t <= 74.0)}"; then break; fi
    nj=$(node -e "console.log(JSON.parse(require('fs').readFileSync('audio_v4/tighten.json','utf8')).sil.length)")
    sil=$(awk "BEGIN{s=$sil + (73.6 - $t) * $tempo / $nj; if (s > 0.70) s = 0.70; if (s < 0.25) s = 0.25; printf \"%.3f\", s}")
    if awk "BEGIN{exit !($sil >= 0.70)}"; then
      tempo=$(awk "BEGIN{x=$tempo * $t / 73.6; if (x < 0.96) x = 0.96; printf \"%.3f\", x}")
    fi
  done
  VOBASE=audio_v4/tight.wav
  TEMPO_USED="$tempo (sil $sil)"
else
  VOBASE=audio_v4/full.wav
  TEMPO_USED=1.000
fi
log "VO dipakai: $VOBASE (tempo $TEMPO_USED)"

# ---- 2. timing cue dari VO
node "$TOOLSW/retime-vo.mjs" --wav "$VOBASE" --lead 1.0 --dur $DUR | tee audio_v4/retime.log

# ---- 3. QC layout terukur (JS error / teks keluar safe box / terpotong)
powershell.exe -NoProfile -Command "cd '$(wslpath -w "$PWD")'; node ../../tools/vox/check-fit.mjs" > audio_v4/fit.log 2>&1
grep -Ei "error|keluar|clip|nabrak|overlap" audio_v4/fit.log | head -20 || true
tail -3 audio_v4/fit.log

# ---- 4. export layer + cues.json
powershell.exe -NoProfile -Command "cd '$(wslpath -w "$PWD")'; node ../../tools/vox/gc-export.mjs --dur $DUR" 2>&1 | tail -2 || { log "EXPORT GAGAL"; exit 2; }
node "$TOOLSW/srt.mjs"
node "$TOOLSW/music.mjs" --dur $DUR --cues cues.json

# ---- 5. mix VO + musik (ducking)
"$FF/ffmpeg.exe" -v error -y -i "$VOBASE" -af "adelay=1000,apad=whole_dur=$DUR" -t $DUR -ar 48000 -ac 1 vo_padded.wav
"$FF/ffmpeg.exe" -v error -y -i vo_padded.wav -i music.wav -filter_complex "[1]volume=0.35[m];[m][0]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];[0][md]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.79:attack=2:release=50:level=disabled[x]" -map '[x]' -t $DUR -ar 48000 mix_norm.wav || { log "MIX GAGAL"; exit 3; }
log "mix ok"

# ---- 6. render
powershell.exe -NoProfile -Command "cd '$(wslpath -w "$PWD")'; node ../../tools/vox/gc-render.mjs "$OUTNAME" --grain 5 --audio mix_norm.wav" 2>&1 | tail -2 || { log "RENDER GAGAL"; exit 4; }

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

# ---- 8. cover: frame hook paling penuh, dirender ulang TANPA subtitle + badge (cover-pick.mjs)
powershell.exe -NoProfile -Command "cd '$(wslpath -w "$PWD")'; node ../../tools/vox/cover-pick.mjs preview.mp4" > audio_v4/cover.log 2>&1
tail -1 audio_v4/cover.log
log "=== selesai $(basename "$d") tempo $TEMPO_USED ==="
