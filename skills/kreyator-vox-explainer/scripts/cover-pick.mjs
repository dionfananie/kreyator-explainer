// cover-pick.mjs — cover bersih: frame hook yang paling "penuh" (judul tampil), dirender ulang TANPA subtitle, lalu badge bang.oppia.
// usage (cwd = project, Windows node): node ../../tools/vox/cover-pick.mjs [video.mp4]
// 1) ukur persentase tinta (piksel gelap <100) di area judul (y200-460) & isi (y200-1450) tiap 0,25 dtk di scene hook
// 2) pilih frame paling awal yang isinya >= 97% dari maksimum dan judulnya tampil
// 3) gc-render --stills t --nosub  ->  cover-badge  ->  cover-FFFF.jpg
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const FF = ((process.env.LOCALAPPDATA || '') + '/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin/ffmpeg.exe');
const VID = process.argv[2] || 'preview.mp4';
const html = fs.readFileSync('piece.html', 'utf8');
const m = /\/\*TIMING\*\/([\s\S]*?)\/\*END\*\//.exec(html);
const { B } = new Function('window', m[1] + '; return { B };')({});
const t0 = 1.0, t1 = Math.max(3, (B[1] || 10) - 0.9);

// mode 'ink' = persentase piksel gelap; mode 'edge' = kepadatan tepi (teks/detail), blok hitam polos tidak dihitung
function scan(y, h, mode = 'ink') {
  const f = mode === 'edge' ? 'edgedetect=low=0.08:high=0.25' : `lut=y='if(lt(val,100),255,0)'`;
  const r = spawnSync(FF, ['-hide_banner', '-ss', String(t0), '-t', String(t1 - t0), '-i', VID, '-vf',
    `fps=4,crop=1080:${h}:0:${y},format=gray,${f},signalstats,metadata=print:key=lavfi.signalstats.YAVG`, '-f', 'null', '-'], { maxBuffer: 1 << 26 });
  const s = r.stderr.toString(); const out = []; let pts = null;
  for (const l of s.split('\n')) {
    let q; if ((q = /pts_time:([\d.]+)/.exec(l))) pts = +q[1];
    if ((q = /YAVG=([\d.]+)/.exec(l)) && pts !== null) out.push([+(t0 + pts).toFixed(2), +q[1]]);
  }
  return out;
}
const body = scan(200, 1250, 'edge'), title = scan(200, 260);
const tmap = new Map(title.map(([t, v]) => [t, v]));
// hanya shot PERTAMA hook: berhenti di frame kosong/wipe pertama (isi < 2) setelah judul muncul
const first = []; let started = false;
for (const [t, v] of body) {
  const good = (tmap.get(t) || 0) > 8 && v > 1.5;
  if (good) { started = true; first.push([t, v]); } else if (started && v < 1.0) break;
}
const ok = first;
if (!ok.length) { console.log('PERINGATAN: tidak ada frame hook berjudul; pakai frame isi maksimum'); ok.push(...body); }
const max = Math.max(...ok.map((x) => x[1]));
// frame stabil: isi hampir sama dengan frame sebelum & sesudahnya (bukan di tengah slam/pop/wipe),
// lalu ambil yang isinya terbesar; bila seri, yang di tengah rentang.
const vAt = new Map(body.map(([t, v]) => [t, v]));
const near = (a, b) => Math.abs(a - b) <= 0.03 * Math.max(a, b) + 0.05;
const stable = ok.filter(([t, v]) => {
  return [-0.5, -0.25, 0.25, 0.5].every((d) => { const q = vAt.get(+(t + d).toFixed(2)); return q !== undefined && near(q, v); });
});
const pool = stable.length ? stable : ok;
const best = Math.max(...pool.map((x) => x[1]));
const full = pool.filter(([, v]) => v >= best - 0.15);
const [T, V] = full[Math.floor(full.length / 2)];
const fr = Math.round(T * 30);
const r = spawnSync('node', [path.join(here, 'gc-render.mjs'), '--stills', String(T), '--nosub'], { stdio: 'inherit' });
if (r.status) process.exit(r.status);
const still = `check/gc_${T.toFixed(2)}.png`;
for (const f of fs.readdirSync('.')) if (/^cover-\d+\.jpg$/.test(f)) fs.unlinkSync(f);
const outName = `cover-${String(fr).padStart(4, '0')}.jpg`;
const b = spawnSync('node', [path.join(here, 'cover-badge.mjs'), still, outName], { stdio: 'inherit' });
if (b.status) process.exit(b.status);
console.log(`COVER detik ${T} (isi ${V.toFixed(1)}, judul ${(tmap.get(T) || 0).toFixed(1)}, hook ${t0}-${t1.toFixed(2)}) -> ${outName} (tanpa subtitle)`);
