// Deterministic renderer: draw(t) -> raw RGBA -> ffmpeg.
// usage: node render.mjs <projectDir> video              -> <projectDir>/video_noaudio.mp4 + captions.srt
//        node render.mjs <projectDir> still 0 3.5 9 ...   -> <projectDir>/check/still_*.png
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { FFMPEG, W, H, FPS, loadPiece, createRenderer } from './engine.mjs';

const [project, mode = 'video', ...times] = process.argv.slice(2);
if (!project) throw new Error('usage: node render.mjs <projectDir> video|still [t ...]');
const piece = await loadPiece(project);
const { frame, canvas, ctx } = createRenderer(piece);

if (mode === 'still') {
  const dir = path.resolve(project, 'check'); fs.mkdirSync(dir, { recursive: true });
  for (const s of times) { frame(Number(s)); fs.writeFileSync(path.join(dir, `still_${Number(s).toFixed(2).padStart(6, '0')}.png`), canvas.toBuffer('image/png')); }
  console.log(`${times.length} stills in ${dir}`);
} else {
  const frames = Math.round(piece.dur * FPS);
  const ff = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.resolve(project, 'video_noaudio.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => { ff.on('error', rej); ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()); });
  const t0 = Date.now();
  for (let n = 0; n < frames; n++) {
    frame(n / FPS);
    const buf = Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer);
    if (!ff.stdin.write(buf)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done]);
    if (n % 300 === 0) console.log(`frame ${n}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await done;
  const f = s => new Date(s * 1000).toISOString().substring(11, 23).replace('.', ',');
  fs.writeFileSync(path.resolve(project, 'captions.srt'), piece.captions.map((c, i) => `${i + 1}\n${f(c[0])} --> ${f(c[1])}\n${c[2]}\n`).join('\n'));
  console.log(`done ${frames} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
