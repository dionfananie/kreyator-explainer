---
name: motion-explainer
description: Membuat video explainer motion graphic flat 9:16 (Reels/TikTok/Shorts) untuk bang oppia — ilustrasi tokoh dan ikon yang digambar lewat kode, judul besar Anton, latar terang dengan aksen tosca, subtitle yang menyorot kata, transisi bervariasi, musik sintetis; durasi mengikuti voiceover. Gunakan saat diminta membuat video motion graphic atau animasi flat dari naskah kesehatan, kebersihan, men's care, gaya hidup, psikologi, atau fakta ringan, termasuk naskah dari Content Creator. Untuk biografi tokoh pakai biografi-explainer; kolase kertas/Vox pakai vox-explainer; spidol & papan tulis pakai whiteboard-explainer.
example-prompt: Buat video motion-explainer 9:16 dari naskah men's care #1, pakai VO yang sudah ada, jangan dipublish.
---

# Motion Explainer

Video explainer motion graphic flat 9:16. File ini berisi aturan; langkah per video ada di `styles/motion.md` (script di `motion/scripts/`, contoh di `motion/references/`).

Bila tidak jelas gaya mana yang diminta di paket `kreyator-explainer`, tanyakan satu kali.

## Aturan
- **Format:** 1080×1920, 30 fps, MP4 H.264 + AAC, subtitle burn-in (pusat y 1560), teks penting di y 180–1620 dan x 60–1020.
- **Durasi:** mengikuti voiceover: `dur = ceil(durasi VO + 2,5)`; VO mulai di detik 1. Tidak memotong, mempercepat, atau merapatkan suara.
- **Tampilan:** latar putih abu / pucat / gelap bergantian, satu aksen tosca, merah hanya untuk peringatan atau coretan. Judul Anton huruf besar, label Inter.
- **Satu ide visual per scene** (3–6 dtk per scene, sekitar 10–12 scene untuk 60–75 dtk). Bukan teks di samping gambar diam: tokoh, ikon, angka, dan diagram bergerak mengikuti kalimat.
- **Transisi:** variasikan `circle`, `up`, `whip`, `blinds`, `diag`; dua transisi berurutan tidak sama.
- **Data:** setiap angka dan klaim di layar harus ada di naskah atau sumbernya. Cantumkan sumber di layar. Grafik tanpa angka sumber diberi label "ilustrasi". Bawa catatan verifikasi naskah ke layar bila angka bisa disalahpahami (mis. angka dari studi soal hal lain).
- **Produk:** tanpa merek kecuali ada brief sponsor. Tidak mengklaim produk mensterilkan atau menyembuhkan.
- **Aset:** grafis buatan kode; katakan terus terang bahwa ini bukan foto atau gambar AI. Foto dari user boleh dipakai bila haknya jelas.
- **VO:** pakai file dari user atau yang sudah ada. Membuat VO baru yang memakai kredit atau suara kloning orang: tanya dulu. Tanpa VO = draft berlabel dengan timing perkiraan.
- **Penutup wajib:** "Mau tau hal-hal menarik lainnya? Follow bang oppia" dengan logo.
- **Verifikasi sebelum lapor:** frame = durasi × 30, tidak ada frame hitam/beku, `max_volume` ≤ −1 dB, lihat `contact.jpg` dan still per scene (teks tidak terpotong atau bertabrakan).
- **Jujur soal batas:** sebutkan yang belum dicek (audio belum didengar, timing subtitle perkiraan dari jeda, belum ditonton utuh, hak aset).
- **Tidak ada aksi eksternal tanpa izin:** jangan publish/jadwalkan.

## Kredit
Alur kerja (durasi mengikuti VO, verifikasi file hasil ekspor) terinspirasi dari skill `long-form-motion-graphic-by-nalarka`. Teks dan kode di skill ini ditulis sendiri.
