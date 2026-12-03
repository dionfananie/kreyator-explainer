---
name: kreyator-vox-explainer
description: Membuat video explainer isu sosial-ekonomi 9:16 (Reels/TikTok/Shorts) untuk bang.oppia bergaya vox — kolase kertas koran sobek, kartu, stempel, selotip, wipe kertas, subtitle burn-in — 75 dtk, VO ElevenLabs Jefri v4 satu take yang dirapatkan/diregangkan otomatis, musik sintetis + ducking, render cepat Group C. Gunakan saat diminta membuat, mengulang, atau merevisi video vox/explainer data dari naskah atau topik, termasuk naskah dari Content Creator.
example-prompt: Buat video vox dari naskah "Angka Kemiskinan Turun tapi Kelas Menengah Hancur" di folder Content Creator, 75 detik, VO Jefri v4, jangan dipublish.
---

# Kreyator Vox Explainer — video kolase kertas 75 detik

Hasil per video, folder `projects/<nn>-vox-<slug>/`:
`<nn> - <Judul>.mp4` (1080×1920, 30 fps, H.264+AAC, tepat 2.250 frame/75,000 dtk), `<nn> - <Judul> - cover.jpg` (badge bang.oppia), `<nn> - <Judul>.srt`, `vo-script.md`, `caption-metadata.md`, plus `check/contact.jpg` dan `sheet1.jpg` untuk QC.

Ikuti checkpoint di instruksi agent (STORYBOARD → VO → VOICE → AUDIO → VIDEO PREVIEW). Jangan publish/jadwalkan apa pun.

## Setup sekali
1. Salin `scripts/` skill ini ke `tools/vox/` di workspace (folder `projects/` dan `tools/` bersaudara; piece memakai `../../tools/vox/`). Jangan menimpa `tools/vox/` yang sudah ada tanpa membandingkan isinya.
2. `cd tools/vox; npm install` (rustwright, @napi-rs/canvas, playwright-core, @fontsource/inter).
3. Butuh: Chrome (`RUSTWRIGHT_CHROMIUM` bila bukan lokasi default), ffmpeg Windows, WSL (untuk `build-one.sh`).
4. **Path:** skrip mencari ffmpeg WinGet lewat `%LOCALAPPDATA%` (bisa diganti env `FFMPEG` / `FFMPEG_DIR`) dan folder tool dari lokasi skrip (`batch-jefri.ps1`: env `VOX_ROOT`). Di komputer lain, pastikan ffmpeg ditemukan lewat salah satu cara itu.

## Alur per video
1. **Naskah → `cues.txt`.** Satu baris = satu subtitle (≤ ±70 karakter, maks 2 baris di layar). Baris pertama tiap beat diawali `*`. Beat terakhir = CTA: `*Mau tau hal-hal menarik lainnya? follow bang oppia.` Target ±150–175 kata. Buang arahan editor. Angka ditulis seperti diucapkan bila VO harus membacanya begitu. Fakta tambahan hanya yang dicek dan dicatat sumbernya. Contoh: `references/cues-contoh.txt`.
2. **Folder.** `projects/<nn>-vox-<slug>/` + `img/paper.jpg` (salin dari `references/img/`), `audio_v4/`, `vo_jefri/`.
3. **Shot plan.** Tentukan shot `sceneId:indeksCuePertama` (±10 shot, 1 shot ≈ 1–3 cue, dua shot boleh berbagi scene = lompatan kamera). Lalu
   `node ../../tools/vox/plan.mjs --cues cues.txt --shots "s1a:0,s1b:2,s2a:4,..." --target 75` → `timing.js` (L + SH). Jangan edit timing.js dengan tangan.
4. **`piece.html`.** Mulai dari `references/piece-contoh.html` (project #10). Struktur: `.scene#sX > .cam#camX`, satu `F[i]` per shot, urutan sama dengan SH. Sisakan blok `/*TIMING*/.../*END*/`.
   - Kosakata visual: `.card` + `.sheet` (warna `y`, `ink`, `red`, `kraft`, `grey`; `data-tear` = sobekan), judul `.txt.h` dengan stabilo `.kw > i.hl + .kt`, `.stamp`, `.tape`, `.dots`/`.dots.r` (halftone), `.src` (baris sumber data), `voxPeople(box,n)`, `voxConfetti('conf',12)` di CTA.
   - Gerak: `T(id, slide|pop|slam|wipeX|growY|drift|shown|out|shake)`, kamera `cam(id, zc(ramp(...)))`; waktu ditautkan ke `C(i)` (awal cue i), jadi tetap sinkron setelah VO masuk.
   - Area konten aman: x 30–1050, y 200–1520. Subtitle di y 1560+. Teks di kartu tidak boleh keluar kartu.
   - Group C hanya merekam inline style/teks: animasikan elemen pembungkus, bukan atribut SVG.
   - Tanpa foto pihak ketiga kecuali sumber & lisensinya jelas; angka di layar harus sama dengan naskah/sumber.
5. **QC layout (tanpa mata).** Di folder project: `node ../../tools/vox/check-fit.mjs` → nol error/teks keluar/tabrakan. `node ../../tools/vox/dup-ids.mjs piece.html` → `bersih`. Confetti CTA di belakang kartu: `node ../../tools/vox/conf-behind.mjs piece.html`.
6. **Preview storyboard.** `& ../../tools/vox/build-vox.ps1 -Dur 75 -StillsOnly "<awal tiap shot + 1 dtk>"` → `sheet1.jpg`. Lihat gambarnya; ini preview visual untuk APPROVE STORYBOARD. (Jika diblokir execution policy: `powershell -ExecutionPolicy Bypass -File ...`.)
7. **VO.** ElevenLabs `creative_generate_speech`, model `eleven_v4`, voice Jefri `1ijzBXcD3AIVH8RGMcQd` (kecuali user minta lain), `generations_count: 1`, seluruh teks cues.txt dalam satu take, tanpa mengubah kata. Tag: `[curious]` hook, `[warmly]` isi & CTA, `[pause]` di setiap pergantian beat. Jangan generate ulang untuk retry (kredit terpotong lagi). Simpan → `vo_jefri/full.wav` (48 kHz mono). VO dari Voice Over Engineer juga boleh dipakai.
8. **Build penuh (satu perintah).** `wsl bash <tools/vox wsl>/build-one.sh <project wsl> <vo.wav wsl> > build.log`. Isinya: VO > 74 dtk → jeda 0,30 dtk + atempo; VO < 72 dtk → jeda diregangkan (maks 0,70) / tempo ≥ 0,96; `retime-vo.mjs` (bobot karakter, batas cue di-snap ke jeda hening, lead 1,0 dtk) → check-fit → export → SRT → musik sintetis → mix (sidechain ducking, loudnorm −14 LUFS, limiter) → render grain + audio sekali encode → verifikasi → cover-pick.
   - Baca `grep -E "VERIFY|COVER|tempo|GAGAL|PERINGATAN" build.log` dan `audio_v4/retime.log`.
   - Tempo > 1,12 terdengar terburu-buru: pangkas naskah, jangan dipaksa.
   - Cue panjang dengan durasi sangat pendek = batas salah: pecah/gabung baris di cues.txt, build ulang.
9. **Lulus bila:** `nb_read_frames=2250`, durasi 75,000, 1080×1920, 30/1, h264 + aac, `max_volume` ≤ −1 dB, black hanya di titik wipe beat, `check/contact.jpg` & `sheet1.jpg` sudah dilihat (subtitle cocok dengan visual, tidak ada teks terpotong).
10. **Cover.** `cover-pick.mjs` merender ulang frame hook paling penuh TANPA subtitle lalu memberi badge. Kalau perlu memilih dari video jadi: `finish-one.sh` (kandidat jeda antar-cue, bukan ±0,9 dtk dari wipe, area badge `crop=380:100:630:1568` harus YAVG > 150). Lihat hasil cover.
11. **Nama file.** `<nn> - <Judul>.mp4`, `<nn> - <Judul> - cover.jpg`, `<nn> - <Judul>.srt` (pola `batch-jefri.ps1`; lihat juga skill penamaan-file-output-video).
12. **Dokumen & serah terima.** `vo-script.md` (voice/model/tempo, tabel shot, sumber data, catatan) dan `caption-metadata.md` (IG/FB, TikTok, YT Shorts: 3 judul + rekomendasi, deskripsi, 5–10 hashtag, made_for_kids false, label AI, jam posting = estimasi; contoh `references/caption-metadata-contoh.md`). Lampirkan video + cover, kirim daftar ke Social Media Manager tanpa publish. Laporkan yang belum bisa dicek: pelafalan, timing per kata, kredit ElevenLabs.

## Jebakan yang sudah terjadi
- `Set-Content` tanpa `-Encoding utf8` merusak teks (`â€”`, `ðŸ”¥`): perbaiki dengan `node tools/vox/fix-mojibake.mjs <file>`; edit file pakai tool Edit.
- ID ganda antar scene (termasuk id buatan `voxPeople`/`voxConfetti`) membuat animasi diam: selalu jalankan `dup-ids.mjs`.
- Subtitle (y 1560–1691) menabrak badge cover (y 1566–1670): cover harus dari frame tanpa subtitle.
- Penyelaras otomatis bisa salah menaruh batas beat; percayai jeda hening (`retime-vo.mjs`), lalu cek retime.log.
- Model tidak bisa mendengar audio; jika tidak bisa melihat gambar, jangan klaim QC visual — serahkan ke user.
- Grain ffmpeg memakai seed acak: bandingkan render dengan SSIM (≥ 0,97), bukan hash/ukuran file.
