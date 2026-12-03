// motion-explainer engine: helpers, flat characters, captions, transitions, loader. A video only writes piece.mjs.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const winget = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin/ffmpeg.exe') : '';
export const FFMPEG = process.env.FFMPEG || (winget && fs.existsSync(winget) ? winget : 'ffmpeg');

const fdir = path.join(HERE, 'node_modules', '@fontsource');
GlobalFonts.registerFromPath(path.join(fdir, 'anton/files/anton-latin-400-normal.woff2'), 'AntonX');
for (const w of [500, 700, 800, 900]) GlobalFonts.registerFromPath(path.join(fdir, `inter/files/inter-latin-${w}-normal.woff2`), `Inter${w}`);

export const W = 1080, H = 1920, FPS = 30, TD = .4;
export const C = { bg: '#F2F4F3', ink: '#101619', teal: '#10B7A6', deep: '#06423D', pale: '#D5F0EC', grey: '#C4CDCC', mid: '#6B7A7B', white: '#FFFFFF', red: '#F4524D', smell: '#93B336', skin: '#E3AA7C', skin2: '#C98A5E', hair: '#1D1715' };
const logo = await loadImage(path.join(HERE, 'brand', 'oppia.png'));

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, p) => a + (b - a) * p;
const prog = (t, a, d) => clamp((t - a) / d);
const out3 = p => 1 - Math.pow(1 - p, 3);
const inOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const back = p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const E = (t, a, d = .45) => out3(prog(t, a, d));
const B = (t, a, d = .45) => p0(prog(t, a, d));
function p0(p) { return p <= 0 ? 0 : back(p); }

function rr(g, x, y, w, h, r, fill, stroke, lw = 4) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function circ(g, x, y, r, fill, stroke, lw = 4) {
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function line(g, pts, color, lw, dash) {
  g.save(); g.beginPath(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  if (dash) g.setLineDash(dash);
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();
}
const font = (size, fam) => `${size}px ${fam}`;
function fit(g, s, size, fam, max) { g.font = font(size, fam); const w = g.measureText(s).width; return w > max ? size * max / w : size; }
function txt(g, s, x, y, { size = 60, fam = 'Inter800', color = C.ink, align = 'center', alpha = 1, max = 960 } = {}) {
  if (alpha <= 0) return 0;
  g.save(); g.globalAlpha *= alpha; const sz = fit(g, s, size, fam, max); g.font = font(sz, fam);
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
// mask-reveal headline: slides up from behind its own baseline box
function rise(g, s, x, y, t, at, o = {}) {
  const p = E(t, at, .42); if (p <= 0) return;
  const size = o.size ?? 120;
  g.save(); g.beginPath(); g.rect(0, y - size * 1.12, W, size * 1.42); g.clip();
  txt(g, s, x, y + (1 - p) * size * 1.25, { fam: 'AntonX', ...o, size });
  g.restore();
}
function pop(g, x, y, s, fn) { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); }
function tag(g, s, x, y, t, at, bg = C.ink, fg = C.white, size = 38) {
  const p = B(t, at, .4); if (p <= 0) return;
  g.font = font(size, 'Inter800'); const w = Math.min(940, g.measureText(s).width) + 56;
  pop(g, x, y, p, () => { rr(g, -w / 2, -size * 1.0, w, size * 1.75, size, bg); txt(g, s, 0, size * .22, { size, color: fg, max: 900 }); });
}

// ---------- characters ----------
function face(g, r, { mood = 'neutral', look = 0, blink = false } = {}) {
  const ey = -r * .05, ex = r * .36;
  for (const s of [-1, 1]) {
    if (blink) line(g, [[s * ex - r * .12, ey], [s * ex + r * .12, ey]], C.ink, r * .07);
    else { circ(g, s * ex, ey, r * .15, C.white); circ(g, s * ex + look * r * .07, ey, r * .08, C.ink); }
    const by = ey - r * .27;
    const tilt = mood === 'awkward' || mood === 'worried' ? s * r * .07 : mood === 'disgust' ? -s * r * .1 : 0;
    line(g, [[s * ex - r * .15, by - tilt], [s * ex + r * .15, by + tilt]], C.hair, r * .08);
  }
  const my = r * .45;
  if (mood === 'happy') { g.beginPath(); g.arc(0, my - r * .1, r * .27, .15 * Math.PI, .85 * Math.PI); g.strokeStyle = C.ink; g.lineWidth = r * .08; g.lineCap = 'round'; g.stroke(); }
  else if (mood === 'awkward') line(g, [[-r * .25, my], [-r * .08, my - r * .05], [r * .08, my + r * .04], [r * .25, my - r * .03]], C.ink, r * .075);
  else if (mood === 'disgust') line(g, [[-r * .26, my + r * .09], [-r * .1, my - r * .06], [r * .1, my + r * .02], [r * .28, my - r * .12]], C.ink, r * .09);
  else if (mood === 'worried') { g.beginPath(); g.arc(0, my + r * .17, r * .22, 1.2 * Math.PI, 1.8 * Math.PI); g.strokeStyle = C.ink; g.lineWidth = r * .08; g.lineCap = 'round'; g.stroke(); }
  else line(g, [[-r * .18, my], [r * .18, my]], C.ink, r * .08);
}
function head(g, x, y, r, o = {}) {
  g.save(); g.translate(x, y);
  const skin = o.skin ?? C.skin;
  circ(g, -r * .98, r * .08, r * .2, skin); circ(g, r * .98, r * .08, r * .2, skin);
  circ(g, 0, 0, r, skin);
  g.save(); g.beginPath(); g.arc(0, 0, r * 1.03, 0, Math.PI * 2); g.clip();
  g.fillStyle = o.hair ?? C.hair; g.beginPath(); g.moveTo(-r * 1.2, -r * .25);
  g.bezierCurveTo(-r * .55, -r * .75, -r * .1, -r * .42, r * .35, -r * .68);
  g.bezierCurveTo(r * .65, -r * .55, r * .95, -r * .45, r * 1.2, -r * .1);
  g.lineTo(r * 1.2, -r * 1.3); g.lineTo(-r * 1.2, -r * 1.3); g.closePath(); g.fill(); g.restore();
  face(g, r, o); g.restore();
}
// person standing, (x,y) = feet
function person(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.lean ?? 0); g.scale(s, s);
  const shirt = o.shirt ?? C.teal;
  rr(g, -62, -190, 50, 190, 20, o.pants ?? '#2B373C'); rr(g, 12, -190, 50, 190, 20, o.pants ?? '#2B373C');
  rr(g, -128, -390, 52, 215, 26, shirt); rr(g, 76, -390, 52, 215, 26, shirt);
  circ(g, -102, -180, 25, o.skin ?? C.skin); circ(g, 102, -180, 25, o.skin ?? C.skin);
  rr(g, -90, -405, 180, 235, [60, 60, 24, 24], shirt);
  rr(g, -24, -440, 48, 50, 14, o.skin ?? C.skin);
  head(g, 0, -500, 84, o);
  g.restore();
}
function bust(g, x, y, r, o = {}) { // shoulders + big head, (x,y)=head centre
  const shirt = o.shirt ?? C.teal;
  rr(g, x - r * .27, y + r * .7, r * .54, r * .6, r * .1, o.skin ?? C.skin);
  rr(g, x - r * 1.45, y + r * 1.12, r * 2.9, r * 1.5, [r * .8, r * .8, r * .12, r * .12], shirt);
  head(g, x, y, r, o);
}
function smell(g, x, y, t, k = 1, color = C.smell) {
  if (k <= 0) return;
  g.save(); g.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const ph = (t * .8 + (i + 1) * .33) % 1;
    g.globalAlpha = Math.sin(ph * Math.PI) * .95 * k;
    const pts = []; for (let j = 0; j <= 20; j++) { const q = j / 20; pts.push([x + i * 62 + Math.sin(q * 9 + t * 5 + i) * 17, y - ph * 90 - q * 130]); }
    line(g, pts, color, 13);
  }
  g.restore();
}
function silhouette(g, x, y, s, color) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, -150, 42, color); rr(g, -58, -100, 116, 150, [58, 58, 14, 14], color); g.restore(); }
const blinkAt = (t, o = 0) => ((t + o + 1.3) % 3.1) < .11;

const bgFill = (g, c) => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };

export const kit = { W, H, FPS, C, logo, createCanvas, clamp, lerp, prog, out3, inOut, back, E, B, rr, circ, line, font, fit, txt, rise, pop, tag, face, head, person, bust, smell, silhouette, blinkAt, bgFill };

export async function loadPiece(project) {
  const file = path.resolve(project, 'piece.mjs');
  const piece = (await import(pathToFileURL(file).href)).default(kit);
  for (const k of ['dur', 'scenes', 'captions']) if (!piece[k]) throw new Error(`piece.mjs must return "${k}"`);
  piece.captionsUntil ??= piece.dur; piece.sfx ??= [];
  return piece;
}

export function createRenderer(piece) {
// ---------- captions ----------
function captions(g, t) {
  if (t >= piece.captionsUntil) return; // e.g. the CTA scene already shows these words large
  let i = piece.captions.findIndex((c, k) => t >= c[0] - .08 && t < Math.min(c[1] + .35, piece.captions[k + 1] ? piece.captions[k + 1][0] - .08 : 99));
  if (i < 0) return;
  const [a, b, s] = piece.captions[i]; const words = s.split(' ');
  const weights = words.map(w => piece.weights?.[w.replace(/[.,?!:]+$/, '')] ?? w.length + 1.5);
  const total = weights.reduce((x, y) => x + y, 0); let acc = 0, cur = words.length - 1;
  const q = clamp((t - a) / (b - a));
  for (let k = 0; k < words.length; k++) { acc += weights[k]; if (q <= acc / total) { cur = k; break; } }
  const size = 46; g.font = font(size, 'Inter800');
  const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
  words.forEach((w, k) => { const ww = g.measureText(w).width; if (lines.at(-1).length && lw + sp + ww > 840) { lines.push([]); lw = 0; } lines.at(-1).push([w, ww, k]); lw += (lw ? sp : 0) + ww; });
  const widths = lines.map(l => l.reduce((x, y) => x + y[1], 0) + sp * (l.length - 1));
  const bw = Math.max(...widths) + 70, bh = lines.length * 64 + 42, y0 = 1560 - bh / 2;
  const p = E(t, a - .08, .18);
  g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 18);
  rr(g, 540 - bw / 2, y0, bw, bh, 28, 'rgba(10,15,17,0.94)', 'rgba(255,255,255,0.18)', 3);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = font(size, 'Inter800');
  lines.forEach((l, li) => { let x = 540 - widths[li] / 2; const y = y0 + 68 + li * 64; l.forEach(([w, ww, k]) => { g.fillStyle = k === cur ? '#3DE0CE' : k < cur ? '#FFFFFF' : '#98A6A9'; g.fillText(w, x, y); x += ww + sp; }); });
  g.restore();
}

// ---------- compositor ----------
const main = createCanvas(W, H), layer = createCanvas(W, H);
const g = main.getContext('2d'), lg = layer.getContext('2d');
function drawScene(ctx, i, t) {
  const [a, fn] = piece.scenes[i]; const end = piece.scenes[i + 1]?.[0] ?? piece.dur;
  const z = 1 + .028 * clamp((t - a) / (end - a));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960); fn(ctx, t); ctx.restore();
}
function frame(t) {
  let i = 0; for (let k = 1; k < piece.scenes.length; k++) if (t >= piece.scenes[k][0] - TD / 2) i = k;
  const [a, , kind] = piece.scenes[i];
  const p = i ? clamp((t - (a - TD / 2)) / TD) : 1;
  if (p >= 1) { drawScene(g, i, t); }
  else {
    const e = inOut(p);
    drawScene(g, i - 1, t); drawScene(lg, i, t);
    g.save();
    if (kind === 'circle') { g.beginPath(); g.arc(540, 960, e * 1150, 0, Math.PI * 2); g.clip(); g.drawImage(layer, 0, 0); g.restore(); g.save(); circ(g, 540, 960, e * 1150, null, C.teal, 26 * (1 - e)); }
    else if (kind === 'up') { const y = (1 - e) * H; g.drawImage(layer, 0, y); g.fillStyle = C.teal; g.fillRect(0, y - 46 * (1 - e) * 2, W, 46 * (1 - e) * 2); }
    else if (kind === 'whip') {
      const snap = createCanvas(W, H); snap.getContext('2d').drawImage(main, 0, 0);
      const dx = e * W, blur = Math.sin(e * Math.PI) * 170;
      for (let k = 0; k < 6; k++) { g.globalAlpha = k ? 1 / (k + 1) : 1; const off = (k / 5 - .5) * blur; g.drawImage(snap, -dx + off, 0); g.drawImage(layer, W - dx + off, 0); }
    }
    else if (kind === 'blinds') { g.beginPath(); for (let k = 0; k < 6; k++) { const q = clamp(e * 1.5 - k * .1); g.rect(k * 180, 0, 180 * q, H); } g.clip(); g.drawImage(layer, 0, 0); }
    else { const x = lerp(-700, W + 100, e); g.beginPath(); g.moveTo(-10, -10); g.lineTo(x + 600, -10); g.lineTo(x, H + 10); g.lineTo(-10, H + 10); g.closePath(); g.clip(); g.drawImage(layer, 0, 0); g.restore(); g.save(); line(g, [[x + 600, -20], [x, H + 20]], C.ink, 34 * Math.sin(e * Math.PI)); }
    g.restore();
  }
  captions(g, t);
}

return { frame, canvas: main, ctx: g };
}
