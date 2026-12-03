// vo-tighten.mjs — ratakan VO satu-take supaya muat durasi target.
// usage: node vo-tighten.mjs --in audio_v4/full.wav --out audio_v4/tight.wav [--sil 0.30] [--tempo 1.05] [--noise -38]
// 1) buang jeda awal/akhir, 2) pendekkan jeda internal > --sil ke --sil, 3) atempo (percepat tanpa ubah pitch).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const FF = process.env.FFMPEG_DIR || ((process.env.LOCALAPPDATA || '') + '/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin');
const ff = FF.replace(/[\\/]+$/, '') + '/ffmpeg.exe';
const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const IN = opt('in', 'audio_v4/full.wav'), OUT = opt('out', 'audio_v4/tight.wav');
const SIL = +opt('sil', 0.30), TEMPO = +opt('tempo', 1.05), NOISE = opt('noise', '-38');

const durOf = (f) => +spawnSync(ff.replace('ffmpeg.exe', 'ffprobe.exe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.toString().trim();
const dur = durOf(IN);
const sd = spawnSync(ff, ['-hide_banner', '-i', IN, '-af', `silencedetect=noise=${NOISE}dB:d=0.25`, '-f', 'null', '-']).stderr.toString();
const sil = []; let s0 = null;
for (const l of sd.split('\n')) {
  let m;
  if ((m = /silence_start: ([\d.]+)/.exec(l))) s0 = +m[1];
  if ((m = /silence_end: ([\d.]+)/.exec(l)) && s0 !== null) { sil.push({ s: s0, e: +m[1] }); s0 = null; }
}
if (s0 !== null) sil.push({ s: s0, e: dur });        // jeda sampai akhir file
const speechStart = sil.length && sil[0].s < 0.05 ? sil[0].e : 0;
const speechEnd = sil.length && sil[sil.length - 1].e > dur - 0.05 ? sil[sil.length - 1].s : dur;
const inner = sil.filter((x) => x.s > speechStart - 0.01 && x.e < speechEnd + 0.01);

// segmen: [speech, jeda 0.30, speech, ...]
const segs = []; let cur = speechStart;
for (const x of inner) { segs.push([cur, x.s]); cur = x.e; }
segs.push([cur, speechEnd]);

let fc = '', lab = '';
segs.forEach(([x, y], i) => { fc += `[0]atrim=${x.toFixed(3)}:${y.toFixed(3)},asetpts=PTS-STARTPTS[s${i}];`; lab += `[s${i}]`; if (i < segs.length - 1) { fc += `anullsrc=r=48000:cl=mono,atrim=0:${SIL.toFixed(3)}[g${i}];`; lab += `[g${i}]`; } });
const n = segs.length + (segs.length - 1);
fc += `${lab}concat=n=${n}:v=0:a=1,atempo=${TEMPO.toFixed(3)}[o]`;
const r = spawnSync(ff, ['-v', 'error', '-y', '-i', IN, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '1', OUT]);
if (r.status) { console.error(r.stderr.toString()); process.exit(1); }
console.log(`in ${dur.toFixed(2)}s (bicara ${(speechEnd - speechStart).toFixed(2)}s, jeda ${inner.length}) -> out ${durOf(OUT).toFixed(2)}s (sil ${SIL}s, tempo ${TEMPO})`);
fs.writeFileSync('audio_v4/tighten.json', JSON.stringify({ sil: inner, SIL, TEMPO, speechStart, speechEnd, in: dur, out: durOf(OUT) }, null, 1));
