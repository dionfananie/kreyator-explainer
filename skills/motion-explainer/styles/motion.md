# Langkah per video

## 0. Sekali saja
Salin `motion/scripts/` ke folder kerja, mis. `tools/motion/`, lalu `npm install`. Butuh Node 18+ dan ffmpeg/ffprobe (env `FFMPEG` bila tidak di PATH). Tidak butuh browser. `build-motion.ps1` butuh PowerShell. Di WSL dengan Node/ffmpeg Windows, folder kerja harus di `C:\...`.

## 1. Siapkan project
`projects/<NN-slug>/` berisi:
- `piece.mjs` — mulai dari `motion/references/piece-contoh.mjs`.
- `vo.wav` — voiceover (opsional untuk draft).
- `script.txt` — satu frasa subtitle per baris, teks seperti yang tampil di layar (contoh: `motion/references/script-contoh.txt`).

## 2. Timing
```
node tools/motion/plan.mjs projects/<slug>
```
Mencetak `dur` dan array `CAP` perkiraan dari jeda VO (juga `captions.draft.json`). Ini bukan pengenalan suara: bandingkan dengan jeda dan perbaiki baris yang meleset. Angka yang dibaca panjang ("2022", "2,6") diberi bobot di `weights` supaya sorotan kata tidak lari.

## 3. Tulis adegan di `piece.mjs`
`export default kit => ({ dur, scenes, captions, captionsUntil, weights, sfx })`

- `scenes`: `[mulaiDetik, fungsi(g, t), transisi]`. `g` = konteks canvas, `t` = waktu video (detik, global). Adegan pertama tanpa transisi.
- `captions`: `[mulai, selesai, teks]`; `captionsUntil` menyembunyikannya mulai CTA.
- `sfx`: `{type:'blip', at, f, v}` atau `{type:'thud', at, f, v, decay}`. Whoosh otomatis di tiap pergantian adegan.

Isi `kit`:
| Nama | Fungsi |
|---|---|
| `W H FPS C logo` | ukuran, palet, logo bang oppia |
| `prog(t,at,d)`, `E(t,at,d)`, `B(t,at,d)` | progres 0–1, ease-out, overshoot |
| `lerp clamp out3 inOut back` | easing dasar |
| `bgFill rr circ line txt fit font` | latar, kotak, lingkaran, garis, teks (auto-fit lewat `max`) |
| `rise(g,teks,x,y,t,at,opsi)` | judul naik dari balik mask |
| `tag(g,teks,x,y,t,at,bg,fg,size)` | label pil yang muncul |
| `pop(g,x,y,skala,fn)` | gambar dengan skala di sekitar titik |
| `person bust head face silhouette smell blinkAt` | tokoh flat (mood: neutral, happy, awkward, worried, disgust), siluet, gelombang bau, kedip |

Aturan gambar:
- Fungsi adegan hanya bergantung pada `t` (tanpa `Math.random`), supaya render bisa diulang persis.
- Elemen pertama muncul paling lambat ±0,2 dtk setelah adegan mulai, supaya transisi tidak membuka layar kosong.
- Frame 0 sudah memperlihatkan hook (mulai animasi judul pada waktu negatif).
- Zona subtitle y ±1490–1640: jangan taruh isi penting di sana.

## 4. Cek still, lalu render
```
powershell -File tools\motion\build-motion.ps1 -Project projects\<slug> -StillsOnly "0,6,12,20"
powershell -File tools\motion\build-motion.ps1 -Project projects\<slug> -Name <NN-judul>
```
Hasil: `<Name>.mp4` (tanpa `vo.wav`: `<Name>-draft.mp4`), `captions.srt`, `contact.jpg`, `verify.log`.

## Waktu
Contoh 68 dtk (2.040 frame): render ±30 dtk di laptop Windows dengan Node 26 dan ffmpeg 9.

## Masalah yang pernah terjadi
- Alis tokoh "cemas" terbalik jadi terlihat marah: cek ekspresi di still.
- Label grafik menimpa batang, tombol menimpa tokoh: cek still pada keadaan akhir tiap adegan.
- Angka penghitung tampil "0,0%" sebelum diucapkan: samakan waktu muncul dengan waktu mulai menghitung.
- Grafik kosong 2 dtk lebih menunggu kata kunci: munculkan elemen pertama lebih awal.
- `silencedetect` tidak menemukan jeda di bagian bicara rapat: turunkan `d` atau naikkan ambang, lalu set manual.
