# batch-jefri.ps1 â€” render ulang project vox dengan VO Jefri v4 (vo_jefri/full.wav), lalu beri nama file sesuai judul.
# usage: powershell -File batch-jefri.ps1 03-vox-bpjs-defisit 04-vox-outsource ...
$root = if ($env:VOX_ROOT) { $env:VOX_ROOT } else { (Resolve-Path "$PSScriptRoot\..\..").Path }  # workspace: parent of tools\vox
$wroot = '/mnt/' + $root.Substring(0, 1).ToLower() + ($root.Substring(2) -replace '\\', '/')
foreach ($p in $args) {
  $dir = Join-Path $root "projects\$p"
  $old = Join-Path $dir 'old_vo'
  New-Item -ItemType Directory -Force $old | Out-Null
  $mp4 = Get-ChildItem $dir -File | Where-Object { $_.Name -match '^\d\d - .+\.mp4$' } | Select-Object -First 1
  if (-not $mp4) { $mp4 = Get-ChildItem $old -File | Where-Object { $_.Name -match '^\d\d - .+\.mp4$' } | Select-Object -First 1 }
  $title = [IO.Path]::GetFileNameWithoutExtension($mp4.Name)
  Get-ChildItem $dir -File | Where-Object { $_.Name -match '^\d\d - ' } | Move-Item -Destination $old -Force
  "##### $p  ->  $title"
  wsl bash "$wroot/tools/vox/build-one.sh" "$wroot/projects/$p" "$wroot/projects/$p/vo_jefri/full.wav"
  if (Test-Path "$dir\preview.mp4") {
    Move-Item "$dir\preview.mp4" "$dir\$title.mp4" -Force
    $cv = Get-ChildItem $dir -File -Filter 'cover-*.jpg' | Select-Object -First 1
    if ($cv) { Copy-Item $cv.FullName "$dir\$title - cover.jpg" -Force }
    Copy-Item "$dir\subs.srt" "$dir\$title.srt" -Force
    "##### OK $p"
  } else { "##### GAGAL $p (preview.mp4 tidak ada)" }
}
"##### BATCH SELESAI"

