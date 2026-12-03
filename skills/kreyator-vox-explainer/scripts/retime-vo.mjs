// retime-vo.mjs — timing cue untuk VO satu take, tanpa mengubah jumlah cue (SH tetap valid).
// usage (cwd = project): node ../../tools/vox/retime-vo.mjs --wav audio_v4/tight.wav [--lead 1.0] [--gap 0.18] [--beatgap 0.45]
// Metode: bobot karakter per cue -> bagi span bicara; tiap batas cue digeser ke jeda hening terdekat (maks 1,0 dtk).
// Menulis blok /*TIMING*/ di piece.html dan mencetak kandidat detik cover (jeda tanpa subtitle).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const FF = ((process.env.LOCALAPPDATA || '') + '/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin/');
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const WAV = opt('wav', 'audio_v4/tight.wav'), LEAD = +opt('lead', 1.0), GAP = +opt('gap', 0.18), BGAP = +opt('beatgap', 0.45), DUR = +opt('dur', 75);
const SNAP = +opt('snap', 1.0);

const rows = fs.readFileSync('cues.txt', 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
const cues = rows.map((s) => ({ text: s.startsWith('*') ? s.slice(1).trim() : s, beat: s.startsWith('*') }));
const n = cues.length;
const w = cues.map((c) => Math.max(6, c.text.replace(/[^\p{L}\p{N}]/gu, '').length));

const run = (args) => spawnSync(FF + 'ffmpeg.exe', args).stderr.toString();
const dur = +spawnSync(FF + 'ffprobe.exe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', WAV]).stdout.toString().trim();
const sd = run(['-hide_banner', '-i', WAV, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-']);
const sil = []; let s0 = null;
for (const l of sd.split('\n')) { let m; if ((m = /silence_start: ([\d.]+)/.exec(l))) s0 = +m[1]; if ((m = /silence_end: ([\d.]+)/.exec(l)) && s0 !== null) { sil.push({ s: s0, e: +m[1], m: (s0 + +m[1]) / 2 }); s0 = null; } }
if (s0 !== null && s0 < dur - 0.05) sil.push({ s: s0, e: dur, m: (s0 + dur) / 2 });
const speechStart = sil.length && sil[0].s < 0.05 ? sil[0].e : 0;
const speechEnd = sil.length && sil[sil.length - 1].e > dur - 0.05 ? sil[sil.length - 1].s : dur;
const span = speechEnd - speechStart;
if (span > 74.4) console.log(`WARNING: VO bicara ${span.toFixed(2)}s, video 75s — cue terakhir bisa terpotong`);

// alokasi: total = gap + bobot*rate
let gaps = 0;
for (let i = 1; i < n; i++) gaps += cues[i].beat ? BGAP : GAP;
const rate = (span - gaps) / w.reduce((p, q) => p + q, 0);
let t = speechStart, raw = [];
for (let i = 0; i < n; i++) {
  if (i) t += cues[i].beat ? BGAP : GAP;
  const d = w[i] * rate;
  raw.push([t, t + d]);
  t += d;
}
// snap batas dalam ke jeda hening terdekat
for (let i = 1; i < n; i++) {
  const est = raw[i][0];
  let best = null;
  for (const x of sil) { if (x.e <= raw[i - 1][0] + 0.15 || x.s >= raw[i][1] - 0.15) continue; const dd = Math.abs(x.m - est); if (dd <= SNAP && (!best || dd < best.dd)) best = { ...x, dd }; }
  if (!best) continue;
  const move = best.m - est;
  raw[i - 1][1] += move; raw[i][0] = best.m; raw[i][1] += move;
}
// shift lead, bulatkan
const out = raw.map(([s, e]) => [+(s + LEAD).toFixed(2), +(e + LEAD).toFixed(2)]);
let prev = 0;
for (const c of out) { if (c[0] < prev) c[0] = prev; if (c[1] < c[0] + 0.3) c[1] = c[0] + 0.3; prev = c[0]; }
const B = out.map((c, i) => (cues[i].beat && i ? c[0] : null)).filter((x) => x !== null);
B.push(+(out[n - 1][1]).toFixed(2));
B.unshift(0);

const js = `const B=${JSON.stringify(B)};window.CUES=${JSON.stringify(out.map((c, i) => [c[0], c[1], cues[i].text]))};const C=i=>CUES[i][0];`;
const html = fs.readFileSync('piece.html', 'utf8');
const m = /\/\*TIMING\*\/([\s\S]*?)\/\*END\*\//.exec(html);
if (!m) throw new Error('no /*TIMING*/ ... /*END*/ blok di piece.html');
fs.writeFileSync('piece.html', html.replace(m[0], `/*TIMING*/${js}/*END*/`));

const words = cues.reduce((p, c) => p + c.text.split(/\s+/).length, 0);
console.log(`vo ${dur.toFixed(2)}s | bicara ${span.toFixed(2)}s | ${n} cue | ${words} kata | ${(words / span).toFixed(2)} kata/dtk | cue akhir ${out[n - 1][1].toFixed(2)}s`);
console.log('beats: ' + B.filter((x) => x > 0).map((x) => x.toFixed(2)).join(', '));
const cand = [];
for (let i = 0; i < n - 1; i++) { const g = out[i + 1][0] - out[i][1]; if (g < 0.34) continue; const mid = +(out[i][1] + g / 2).toFixed(2); if (B.some((x) => mid > x - 0.9 && mid < x + 0.9)) continue; cand.push([mid, +g.toFixed(2), i]); }
cand.slice(0, 20).forEach(([x, g, i]) => console.log(`cover ${x} (jeda ${g}s setelah cue ${i})`));
