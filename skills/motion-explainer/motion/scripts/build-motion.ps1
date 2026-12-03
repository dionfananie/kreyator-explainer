# Build one motion-explainer video.
#   powershell -File build-motion.ps1 -Project C:\work\projects\01-slug -StillsOnly "0,5,12"
#   powershell -File build-motion.ps1 -Project C:\work\projects\01-slug [-Name my-video]
# Project folder: piece.mjs (required), vo.wav (optional; without it the output is a DRAFT with music only).
param(
  [Parameter(Mandatory)][string]$Project,
  [string]$Name = 'preview',
  [string]$StillsOnly = ''
)
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$Project = (Resolve-Path $Project).Path
if (-not (Test-Path "$here\node_modules")) { throw "Run 'npm install' in $here first." }

$ffmpeg = $env:FFMPEG
if (-not $ffmpeg) {
  $wg = "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0-full_build\bin\ffmpeg.exe"
  if (Test-Path $wg) { $ffmpeg = $wg } else { $ffmpeg = (Get-Command ffmpeg.exe).Source }
}
$ffprobe = Join-Path (Split-Path $ffmpeg) 'ffprobe.exe'

if ($StillsOnly) {
  $times = $StillsOnly -split '[,; ]+' | Where-Object { $_ }
  node "$here\render.mjs" $Project still @times
  if ($LASTEXITCODE) { throw 'stills failed' }
  return
}

node "$here\music.mjs" $Project;  if ($LASTEXITCODE) { throw 'music failed' }
node "$here\render.mjs" $Project video;  if ($LASTEXITCODE) { throw 'render failed' }

$dur = (node -e "import(require('url').pathToFileURL(process.argv[1]).href).then(m=>m.loadPiece(process.argv[2])).then(p=>console.log(p.dur))" "$here\engine.mjs" $Project)
if ($LASTEXITCODE -or -not $dur) { throw 'cannot read duration' }
$vo = "$Project\vo.wav"
if (Test-Path $vo) {
  $voDur = [double](& $ffprobe -v error -show_entries format=duration -of csv=p=0 $vo)
  if ($voDur + 1.0 -gt [double]$dur) { throw "VO ($voDur s) does not fit in dur=$dur. Set dur = ceil(VO + 2.5)." }
  $out = "$Project\$Name.mp4"
  $fc = "[1:a]aresample=48000,adelay=1000:all=1,volume=2dB,apad=whole_dur=$dur,atrim=0:$dur,asplit=2[vo1][vo2];[2:a]atrim=0:$dur,volume=0.75[bg];[bg][vo1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[duck];[duck][vo2]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-15:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.79:level=false[a]"
  & $ffmpeg -v error -y -i "$Project\video_noaudio.mp4" -i $vo -i "$Project\music.wav" -filter_complex $fc -map 0:v -map '[a]' -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -t $dur -movflags +faststart $out
} else {
  Write-Warning 'No vo.wav: building a DRAFT with music only.'
  $out = "$Project\$Name-draft.mp4"
  & $ffmpeg -v error -y -i "$Project\video_noaudio.mp4" -i "$Project\music.wav" -map 0:v -map 1:a -c:v copy -af 'loudnorm=I=-20:TP=-2,aresample=48000' -c:a aac -b:a 192k -t $dur -movflags +faststart $out
}
if ($LASTEXITCODE) { throw 'mux failed' }

# verify the exported file
& $ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact $out
$frames = [int](& $ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 $out)
$want = [int]([double]$dur * 30)
"frames: $frames (expected $want)"
if ($frames -ne $want) { throw 'frame count mismatch' }
$log = "$Project\verify.log"
Start-Process $ffmpeg -ArgumentList '-hide_banner', '-nostats', '-i', "`"$out`"", '-vf', 'blackdetect=d=0.1:pix_th=0.05,freezedetect=n=-60dB:d=1.5', '-af', 'volumedetect', '-f', 'null', '-' -NoNewWindow -Wait -RedirectStandardError $log
Get-Content $log | Select-String 'black_start|freeze_start|mean_volume|max_volume' | ForEach-Object { $_.Line -replace '^\[[^\]]+\] ', '' }
$rows = [math]::Ceiling([double]$dur / 2.5 / 7)
& $ffmpeg -v error -y -i $out -vf "fps=1/2.5,scale=300:-1,tile=7x${rows}:padding=6:color=white" -frames:v 1 "$Project\contact.jpg"
"output: $out"
"contact sheet: $Project\contact.jpg"
