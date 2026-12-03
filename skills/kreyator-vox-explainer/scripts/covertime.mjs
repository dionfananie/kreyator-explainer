// covertime.mjs — suggest cover timestamps from the VO timing block in piece.html.
// usage (cwd = project): node ../../tools/vox/covertime.mjs
// Prints gaps between cues (no subtitle on screen), skipping +-0.8 s around beat wipes.
import fs from 'node:fs';

const html = fs.readFileSync('piece.html', 'utf8');
const m = /\/\*TIMING\*\/([\s\S]*?)\/\*END\*\//.exec(html);
if (!m) { console.log('no TIMING block'); process.exit(1); }
const window = {};
const { B, CUES } = new Function('window', m[1] + '; return { B, CUES: window.CUES };')(window);
if (!CUES) { console.log('CUES kosong (belum align)'); process.exit(1); }
const beats = (B || []).filter((x) => typeof x === 'number');
const cand = [];
for (let i = 0; i < CUES.length - 1; i++) {
  const a = CUES[i][1], b = CUES[i + 1][0];
  if (b - a < 0.32) continue;
  const mid = +(a + (b - a) / 2).toFixed(2);
  if (beats.some((x) => mid > x - 0.9 && mid < x + 0.9)) continue;
  cand.push([mid, +(b - a).toFixed(2), i]);
}
console.log('cues:', CUES.length, '| dur:', CUES[CUES.length - 1][1], '| beats:', beats.map((x) => x.toFixed(2)).join(', '));
cand.slice(0, 20).forEach(([t, g, i]) => console.log(`cover ${t}  (jeda ${g}s setelah cue ${i})`));
