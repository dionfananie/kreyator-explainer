// Synthetic music bed + sparse sfx, 48 kHz stereo (seeded noise = deterministic).
// usage: node music.mjs <projectDir>   -> <projectDir>/music.wav (length, whooshes and sfx come from piece.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { loadPiece } from './engine.mjs';
const project = process.argv[2];
if (!project) throw new Error('usage: node music.mjs <projectDir>');
const piece = await loadPiece(project);
const SR = 48000, DUR = piece.dur, N = Math.round(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function add(at, len, fn, pan = 0) { const s = Math.floor(at * SR), n = Math.floor(len * SR); for (let i = 0; i < n && s + i < N; i++) { if (s + i < 0) continue; const v = fn(i / SR, len); L[s + i] += v * (1 - pan * .5); R[s + i] += v * (1 + pan * .5); } }
const beat = .6; // 100 BPM
const chords = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]];
for (let b = 0, t = 0; t < DUR; b++, t += beat * 4) {
  const c = chords[b % 4];
  c.forEach((m, k) => add(t, beat * 4 + .5, (x, l) => Math.sin(2 * Math.PI * hz(m) * x + .4 * Math.sin(2 * Math.PI * .7 * x)) * .045 * Math.min(1, x / .5) * Math.min(1, (l - x) / .5), k - 1));
  add(t, beat * 4, (x, l) => Math.sin(2 * Math.PI * hz(c[0] - 12) * x) * .07 * Math.min(1, x / .08) * Math.min(1, (l - x) / .3));
}
for (let i = 0, t = 0; t < DUR - 1; i++, t += beat / 2) {
  if (i % 4 === 0) add(t, .22, x => Math.sin(2 * Math.PI * (48 * x + 40 * (1 - Math.exp(-x * 30)) / 30)) * .16 * Math.exp(-x * 17));
  if (i % 2 === 1) { let prev = 0; add(t, .06, x => { const n = rnd(); const hp = n - prev; prev = n; return hp * .018 * Math.exp(-x * 70); }, i % 4 === 1 ? .6 : -.6); }
  if (i % 8 === 6) { const c = chords[Math.floor(t / (beat * 4)) % 4]; add(t, .45, x => Math.sin(2 * Math.PI * hz(c[2] + 12) * x) * .035 * Math.exp(-x * 9), .5); }
}
for (const [at] of piece.scenes.slice(1)) { let lp = 0; add(at - .22, .44, x => { const e = Math.sin(Math.PI * x / .44) ** 2; lp += (rnd() - lp) * (.03 + .25 * x / .44); return lp * .22 * e; }); }
for (const s of piece.sfx) {
  if (s.type === 'blip') add(s.at, .18, x => Math.sin(2 * Math.PI * s.f * x) * s.v * Math.exp(-x * 24));
  else if (s.type === 'thud') add(s.at, .35, x => Math.sin(2 * Math.PI * s.f * x) * s.v * Math.exp(-x * s.decay));
  else throw new Error('unknown sfx type ' + s.type);
}
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const f = Math.min(1, i / (SR * .4)) * Math.min(1, (N - i) / (SR * 2.2)); for (const [ch, a] of [[0, L], [1, R]]) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, a[i] * f)) * 32767), 44 + i * 4 + ch * 2); }
fs.writeFileSync(path.resolve(project, 'music.wav'), buf);
console.log(`music.wav ${DUR}s`);
