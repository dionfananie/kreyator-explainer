// Draft caption timing from the VO pauses (no speech recognition: an estimate, check it by ear).
// usage: node plan.mjs <projectDir>
//   reads  <projectDir>/script.txt (one caption phrase per line) and <projectDir>/vo.wav
//   prints the duration and a CAP array to paste into piece.mjs; also writes captions.draft.json
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { FFMPEG } from './engine.mjs';
const project = process.argv[2];
if (!project) throw new Error('usage: node plan.mjs <projectDir>');
const lead = 1.0;
const lines = fs.readFileSync(path.resolve(project, 'script.txt'), 'utf8').replace(/^﻿/, '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', path.resolve(project, 'vo.wav'), '-af', 'silencedetect=n=-35dB:d=0.12', '-f', 'null', '-'], { encoding: 'utf8' });
if (r.status !== 0) throw new Error(r.stderr || 'ffmpeg failed');
const m = r.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/); const voDur = +m[1] * 3600 + +m[2] * 60 + +m[3];
const starts = [...r.stderr.matchAll(/silence_start: (-?[\d.]+)/g)].map(x => +x[1]);
const ends = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map(x => +x[1]);
const all = starts.map((s, i) => ({ s: Math.max(0, s), e: ends[i] ?? voDur }));
const speechStart = all[0]?.s < .05 ? all[0].e : 0;
const speechEnd = all.at(-1)?.e >= voDur - .05 ? all.at(-1).s : voDur;
const gaps = all.filter(g => g.s > speechStart + .05 && g.e < speechEnd - .05);
// spoken weight: letters, digits read out as words, punctuation adds a little
const weight = s => s.replace(/\d/g, 'xxxxxx').length + (/[.?!:]$/.test(s) ? 3 : 0);
const total = lines.reduce((a, s) => a + weight(s), 0);
const speaking = speechEnd - speechStart - gaps.reduce((a, g) => a + g.e - g.s, 0);
const rate = speaking / total;
// DP: place line boundaries so each line's spoken time matches its weight. A boundary prefers a real pause
// (long ones at sentence ends); where the speaker did not pause it falls on a "virtual" point inside speech.
const inner = [];
for (let t = speechStart + .1; t < speechEnd - .05; t += .1) if (!gaps.some(g => t > g.s - .05 && t < g.e + .05)) inner.push({ s: t, e: t, d: 0, virtual: true });
const nodes = [{ s: speechStart, e: speechStart, d: 0 }, ...[...gaps.map(g => ({ ...g, d: g.e - g.s })), ...inner].sort((a, b) => a.s - b.s), { s: speechEnd, e: speechEnd, d: 0 }];
const silentBefore = nodes.reduce((acc, n, i) => (acc.push((acc[i - 1] ?? 0) + n.d), acc), []);
const skipBefore = nodes.reduce((acc, n, i) => (acc.push((acc[i - 1] ?? 0) + n.d * n.d), acc), []);
const K = lines.length, M = nodes.length;
const best = Array.from({ length: K + 1 }, () => Array(M).fill(Infinity)), from = Array.from({ length: K + 1 }, () => Array(M).fill(-1));
best[0][0] = 0;
for (let k = 1; k <= K; k++) for (let j = 1; j < M; j++) {
  if ((k === K) !== (j === M - 1)) continue;
  for (let i = 0; i < j; i++) {
    if (best[k - 1][i] === Infinity) continue;
    const spoken = nodes[j].s - nodes[i].e - (silentBefore[j - 1] - silentBefore[i]);
    const want = weight(lines[k - 1]) * rate;
    if (spoken <= 0) continue;
    const bonus = k === K ? 0 : nodes[j].virtual ? -.6 : Math.min(nodes[j].d, .8) * (/[.?!]$/.test(lines[k - 1]) ? 3 : 1.5);
    const skipped = (skipBefore[j - 1] - skipBefore[i]) * 4; // a long pause left inside one line is unlikely
    const cost = best[k - 1][i] + ((spoken - want) ** 2) / Math.max(want, .5) + skipped - bonus;
    if (cost < best[k][j]) { best[k][j] = cost; from[k][j] = i; }
  }
}
const idx = [M - 1]; for (let k = K; k > 0; k--) idx.unshift(from[k][idx[0]]);
const cap = lines.map((s, k) => [+(nodes[idx[k]].e + lead).toFixed(2), +(nodes[idx[k + 1]].s + lead).toFixed(2), s]);
const dur = Math.ceil(voDur + 2.5);
fs.writeFileSync(path.resolve(project, 'captions.draft.json'), JSON.stringify({ dur, voDur, captions: cap }, null, 1));
console.log(`VO ${voDur.toFixed(2)}s -> dur: ${dur}\nconst CAP = [`);
for (const c of cap) console.log(`  [${c[0]}, ${c[1]}, ${JSON.stringify(c[2])}],`);
console.log('];\n(estimate from pauses; check by ear)');
