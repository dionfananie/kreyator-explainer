// check-fit.mjs — measurable layout QC for a vox piece (no eyes needed).
// usage (cwd = project folder): node ../../tools/vox/check-fit.mjs [--times 1,7,12,...]
// Opens piece.html in Chrome via rw.mjs, walks every shot start, calls window.render(t),
// and reports: JS errors, elements outside the safe box, and text nodes clipped by their parent.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { openPage } from './rw.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const PIECE = path.resolve(opt('piece', 'piece.html'));
const SHOTS = opt('times', '').split(',').filter(Boolean).map(Number);

if (!fs.existsSync(PIECE)) { console.log('no piece', PIECE); process.exit(1); }
const { page, close } = await openPage(pathToFileURL(PIECE).href, 1080, 1920);
const errs = [];

const probe = await page.evaluate(() => ({
  hasRender: typeof window.render === 'function',
  vox: window.VOX ? { shots: window.VOX.SH.length, scenes: window.VOX.SCENES.length, dur: window.VOX.DUR } : null,
  cues: window.CUES ? window.CUES.length : 0,
}));
console.log('render fn:', probe.hasRender, '| shots:', probe.vox?.shots, '| scenes:', probe.vox?.scenes, '| cues:', probe.cues);

const times = SHOTS.length ? SHOTS : (await page.evaluate(() => window.VOX.ST.concat([window.VOX.DUR - 1])));
const SAFE = { l: 30, t: 200, r: 1050, b: 1520 };

for (const t of times) {
  const out = await page.evaluate(({ t, SAFE }) => {
    try { window.render(t); } catch (e) { return { bad: ['render() error: ' + e.message], shown: [] }; }
    const bad = [];
    const boxes = [];
    const seen = new Set();
    for (const el of document.querySelectorAll('#stage *')) {
      if (el.closest('#sub')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none') continue;
      let op = 1; for (let n = el; n && n.id !== 'stage'; n = n.parentElement) { const o = +getComputedStyle(n).opacity; if (!isNaN(o)) op *= o; }
      if (op < 0.08) continue;
      const txt = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
      if (!txt) continue;
      const r = el.getBoundingClientRect();
      // kotak teks sebenarnya (bukan lebar blok), supaya teks center tidak dianggap menabrak
      let tr = r;
      try { const rg = document.createRange(); rg.selectNodeContents(el); const q = rg.getBoundingClientRect(); if (q.width > 0) tr = q; } catch {}
      if (r.width === 0 || r.height === 0) continue;
      const key = Math.round(r.left) + ':' + Math.round(r.top) + ':' + txt.slice(0, 18);
      if (seen.has(key)) continue; seen.add(key);
      const flag = [];
      if (tr.right > SAFE.r) flag.push('kanan ' + Math.round(tr.right - SAFE.r) + 'px');
      if (tr.left < SAFE.l) flag.push('kiri ' + Math.round(SAFE.l - tr.left) + 'px');
      if (tr.bottom > SAFE.b) flag.push('bawah ' + Math.round(tr.bottom - SAFE.b) + 'px');
      if (tr.top < SAFE.t) flag.push('atas ' + Math.round(SAFE.t - tr.top) + 'px');
      const par = el.parentElement;
      if (par) { const pr = par.getBoundingClientRect(); if (tr.right > pr.right + 2 || tr.left < pr.left - 2) flag.push('keluar dari kartu ' + Math.round(Math.max(tr.right - pr.right, pr.left - tr.left)) + 'px'); }
      if (flag.length) bad.push(Math.round(t * 10) / 10 + 's  ' + (el.id || el.className) + '  "' + txt.slice(0, 42) + '"  ' + flag.join(', '));
      boxes.push({ el, id: el.id || el.className, txt: txt.slice(0, 28), r: tr });
    }
    // tabrakan antar-teks (kotak teks saling menimpa > 12% luas yang lebih kecil), abaikan pasangan induk-anak
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      if (boxes[i].el.contains(boxes[j].el) || boxes[j].el.contains(boxes[i].el)) continue;
      const A = boxes[i].r, B = boxes[j].r;
      const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
      const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      if (ox <= 4 || oy <= 4) continue;
      const area = ox * oy, small = Math.min(A.width * A.height, B.width * B.height);
      if (area / small < 0.12) continue;
      bad.push(Math.round(t * 10) / 10 + 's  TABRAKAN "' + boxes[i].txt + '" x "' + boxes[j].txt + '" ' + Math.round(100 * area / small) + '%');
    }
    const shown = [...document.querySelectorAll('.scene')].filter((s) => s.style.display === 'block').map((s) => s.id);
    return { bad, shown };
  }, { t, SAFE });
  console.log('t=' + t + ' scene=' + out.shown.join(',') + (out.bad.length ? '\n  ' + out.bad.join('\n  ') : '  ok'));
}
if (errs.length) console.log('JS ERRORS:\n' + errs.join('\n'));
await close();
