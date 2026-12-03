// conf-behind.mjs — pindahkan <div id="conf"></div> (confetti CTA) ke awal scene-nya supaya tergambar DI BELAKANG kartu teks.
// usage: node conf-behind.mjs <piece.html> [...]
import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  let h = fs.readFileSync(f, 'utf8');
  const tag = '<div id="conf"></div>';
  const i = h.indexOf(tag);
  if (i < 0) { console.log(f, 'tidak ada #conf'); continue; }
  const cam = h.lastIndexOf('<div class="cam"', i);
  const end = h.indexOf('>', cam) + 1;
  if (cam < 0 || end > i) { console.log(f, 'cam tidak ketemu'); continue; }
  if (h.slice(end, i).trim() === '') { console.log(f, 'sudah di depan'); continue; }
  h = h.slice(0, i) + h.slice(i + tag.length);           // hapus
  h = h.replace(/\n[ \t]*\n/, (m) => m);                  // no-op (jaga format)
  h = h.slice(0, end) + '\n  ' + tag + h.slice(end);     // sisipkan setelah pembuka .cam
  fs.writeFileSync(f, h);
  console.log(f, 'ok');
}
