// Example piece: "Kenapa Orang Diam Saja Kalau Kamu Bau Badan?" (68 s). Copy to your project as piece.mjs and rewrite.
export default function piece(kit) {
const { W, H, FPS, C, logo, createCanvas, clamp, lerp, prog, out3, inOut, back, E, B, rr, circ, line, font, fit, txt, rise, pop, tag, face, head, person, bust, smell, silhouette, blinkAt, bgFill } = kit;

// ---------- scenes ----------

function s1(g, t) { // elevator
  bgFill(g, C.bg);
  rise(g, 'KALAU KAMU', 540, 300, t, -.6, { size: 112 });
  rise(g, 'BAU BADAN…', 540, 458, t, -.3, { size: 168, color: C.teal });
  rr(g, 90, 640, 900, 790, 30, C.grey); rr(g, 125, 720, 830, 710, 6, '#E3E9E8');
  line(g, [[540, 720], [540, 1430]], C.grey, 6);
  rr(g, 430, 654, 220, 52, 12, C.ink); txt(g, `▲ ${t < 2.6 ? 7 : t < 4.4 ? 8 : 9}`, 540, 693, { size: 36, color: C.pale });
  const lean = inOut(prog(t, 1.7, 1.6));
  person(g, 285 - lean * 60, 1430, .98, { shirt: '#56656B', lean: -lean * .16, mood: lean > .4 ? 'awkward' : 'neutral', look: -lean, blink: blinkAt(t, .4) });
  person(g, 795 + lean * 60, 1430, .98, { shirt: '#8A9A9B', skin: C.skin2, lean: lean * .16, mood: lean > .4 ? 'awkward' : 'neutral', look: lean, blink: blinkAt(t, 1.7) });
  person(g, 540, 1430, 1.08, { mood: t > 4 ? 'worried' : 'happy', blink: blinkAt(t) });
  smell(g, 540, 835, t, E(t, .9, .8));
  const p = B(t, 3.25, .45);
  pop(g, 540, 560, p, () => { rr(g, -475, -72, 950, 128, 20, C.ink); txt(g, 'NGGAK ADA YANG BAKAL BILANG', 0, 22, { fam: 'AntonX', size: 68, color: C.white, max: 890 }); });
}

function s2(g, t) { // awkward
  bgFill(g, C.pale);
  rise(g, 'BUKAN KARENA', 540, 300, t, 6.05, { size: 96 });
  rise(g, 'MEREKA NGGAK SADAR', 540, 420, t, 6.5, { size: 96, max: 950 });
  const k = E(t, 7.75, .35); if (k > 0) line(g, [[80, 385], [80 + 920 * k, 385]], C.red, 16);
  bust(g, 330, 960, 175, { shirt: '#56656B', mood: 'awkward', look: 1, blink: blinkAt(t, .9) });
  bust(g, 900, 1060, 120, { mood: 'happy', blink: blinkAt(t, 2) });
  smell(g, 900, 910, t, 1);
  // swallowed speech bubble
  const open = B(t, 6.9, .45), shut = inOut(prog(t, 8.9, .6));
  pop(g, 600, 720, open * (1 - shut * .48), () => {
    rr(g, -190, -100, 380, 170, 70, C.white, C.ink, 7);
    g.beginPath(); g.moveTo(-120, 65); g.lineTo(-175, 135); g.lineTo(-50, 68); g.closePath(); g.fillStyle = C.white; g.fill(); line(g, [[-120, 68], [-175, 135], [-52, 70]], C.ink, 7);
    for (let i = 0; i < 3; i++) circ(g, -75 + i * 75, -15 - Math.max(0, Math.sin(t * 8 - i)) * 18, 20, C.ink);
  });
  const p = B(t, 8.45, .45);
  pop(g, 540, 1345, p, () => { g.rotate(-.035); rr(g, -460, -105, 920, 195, 16, C.ink); txt(g, 'NEGUR ITU CANGGUNG', 0, 35, { fam: 'AntonX', size: 100, color: C.white, max: 860 }); });
}

function s3(g, t) { // harvard 2022
  bgFill(g, C.deep);
  for (let i = 0; i < 13; i++) line(g, [[-60, 120 + i * 150 + (t * 14 % 150)], [1140, 120 + i * 150 + (t * 14 % 150)]], 'rgba(255,255,255,0.05)', 3);
  tag(g, 'PENELITI DARI', 540, 300, t, 10.45, C.teal, C.ink, 42);
  rise(g, 'HARVARD', 540, 560, t, 10.9, { size: 230, color: C.white });
  rise(g, 'BUSINESS SCHOOL', 540, 700, t, 11.35, { size: 118, color: C.pale });
  const k = out3(prog(t, 12.2, 1.5)); const yr = Math.round(lerp(1990, 2022, k));
  txt(g, String(yr), 540, 1135, { fam: 'AntonX', size: 400, color: C.teal, alpha: E(t, 12.1, .3) });
  const mx = lerp(250, 810, inOut(prog(t, 11.3, 3.4))), my = 985 + Math.sin(t * 2.2) * 55;
  if (t > 11.2) { circ(g, mx, my, 118, 'rgba(255,255,255,0.10)', C.white, 18); line(g, [[mx + 85, my + 85], [mx + 180, my + 180]], C.white, 34); }
  const p = E(t, 13.3, .5);
  g.save(); g.translate(0, (1 - p) * 80); g.globalAlpha = p;
  rr(g, 120, 1240, 840, 170, 22, C.white);
  txt(g, 'Abi-Esber, Abel, Schroeder & Gino (2022)', 540, 1312, { size: 36, max: 780 });
  txt(g, 'Journal of Personality and Social Psychology', 540, 1368, { size: 31, fam: 'Inter500', color: C.mid, max: 780 });
  g.restore();
}

function s4(g, t) { // survey officer with stain
  bgFill(g, C.bg);
  rise(g, 'STUDI AWAL', 540, 290, t, 15.55, { size: 140 });
  rise(g, 'DI LAPANGAN', 540, 430, t, 15.95, { size: 120, color: C.teal });
  for (let i = 0; i < 5; i++) { const x = ((i * 330 + (t - 15) * (110 + i % 2 * 50)) % 1500) - 200; silhouette(g, i % 2 ? 1080 - x : x, 1000 + (i % 3) * 40, 1.15 - (i % 3) * .1, C.grey); }
  const z = 1 + inOut(prog(t, 19.2, 1.2)) * .1;
  g.save(); g.translate(540, 920); g.scale(z, z); g.translate(-540, -920);
  bust(g, 540, 850, 235, { mood: 'happy', blink: blinkAt(t, .2), shirt: C.deep });
  const st = B(t, 19.45, .35);
  pop(g, 672, 925, st, () => { circ(g, 0, 0, 30, '#A5521F'); circ(g, 28, 14, 17, '#A5521F'); circ(g, -20, 24, 12, '#A5521F'); });
  const lp = B(t, 20.65, .35);
  pop(g, 408, 935, lp, () => { g.rotate(-.35); g.fillStyle = '#D6336C'; for (const [dy, h] of [[-9, 14], [13, 19]]) { g.beginPath(); g.ellipse(0, dy, 38, h, 0, 0, Math.PI * 2); g.fill(); } line(g, [[-36, 1], [0, 6], [36, 1]], C.skin, 6); });
  g.restore();
  const cp = B(t, 17.65, .45);
  pop(g, 785, 1250, cp, () => { g.rotate(.09); rr(g, -125, -150, 250, 300, 18, '#B9894F'); rr(g, -105, -120, 210, 250, 6, C.white); rr(g, -50, -172, 100, 44, 10, C.ink); for (let i = 0; i < 5; i++) { rr(g, -82, -84 + i * 43, 22, 22, 5, null, C.teal, 5); line(g, [[-42, -72 + i * 43], [76, -72 + i * 43]], C.grey, 10); } });
  tag(g, 'PETUGAS SURVEI', 315, 1330, t, 17.9, C.ink, C.white, 36);
  if (t > 19.65) { const k = E(t, 19.65, .35); line(g, [[720, 905], [lerp(720, 850, k), lerp(905, 660, k)]], C.ink, 6); tag(g, 'noda makanan', 830, 640, t, 19.9, C.red, C.white, 36); }
  if (t > 20.75) { const k = E(t, 20.75, .35); line(g, [[360, 915], [lerp(360, 225, k), lerp(915, 660, k)]], C.ink, 6); tag(g, 'atau lipstik', 235, 640, t, 20.95, '#D6336C', C.white, 36); }
}

function s5(g, t) { // 2.6 %
  bgFill(g, C.ink);
  rise(g, 'HASILNYA, CUMA SEKITAR', 540, 290, t, 22.55, { size: 84, color: C.white });
  const k = out3(prog(t, 24.1, 1.35));
  const s = 1 + Math.sin(prog(t, 25.4, .45) * Math.PI) * .07;
  pop(g, 540, 640, E(t, 24.12, .3) * s, () => txt(g, `${(2.6 * k).toFixed(1).replace('.', ',')}%`, 0, 0, { fam: 'AntonX', size: 340, color: C.teal }));
  const x0 = 207, y0 = 790, gap = 74;
  for (let i = 0; i < 100; i++) {
    const cx = x0 + (i % 10) * gap, cy = y0 + Math.floor(i / 10) * 55;
    const a = B(t, 23.0 + (i % 10) * .035 + Math.floor(i / 10) * .045, .3); if (a <= 0) continue;
    const draw = col => { circ(g, 0, -13, 10, col); rr(g, -15, -1, 30, 24, [14, 14, 5, 5], col); };
    pop(g, cx, cy, a, () => {
      draw('#39474D');
      const f = i === 0 ? E(t, 25.0, .25) : i === 1 ? E(t, 25.25, .25) : i === 2 ? E(t, 25.5, .25) * .6 : 0;
      if (f > 0) { g.save(); g.beginPath(); g.rect(-16, -25, 32 * f, 52); g.clip(); draw(C.teal); g.restore(); }
    });
  }
  if (t > 25.6) circ(g, x0 + gap, y0 - 2, 128 - E(t, 25.6, .5) * 10, null, 'rgba(16,183,166,0.8)', 5);
  tag(g, 'ORANG YANG NGASIH TAHU', 540, 1350, t, 26.2, C.teal, C.ink, 46);
  txt(g, 'Studi lapangan awal di AS soal noda di wajah, bukan bau badan.', 540, 1432, { size: 29, fam: 'Inter500', color: '#AEBCBE', alpha: E(t, 24.8, .5) });
}

function s6(g, t) { // 5 experiments, perception gap
  bgFill(g, C.bg);
  rise(g, 'DALAM 5 EKSPERIMEN', 540, 290, t, 28.3, { size: 106 });
  for (let i = 0; i < 5; i++) pop(g, 220 + i * 160, 420, B(t, 28.75 + i * .16, .35), () => { circ(g, 0, 0, 56, i % 2 ? C.deep : C.teal); txt(g, String(i + 1), 0, 22, { fam: 'AntonX', size: 62, color: C.white }); });
  rise(g, 'ORANG CENDERUNG MEREMEHKAN', 540, 585, t, 30.8, { size: 70, color: C.red });
  const base = 1235;
  line(g, [[110, base], [970, base]], C.ink, 8);
  const h1 = 215 * E(t, 30.0, .8), h2 = 465 * inOut(prog(t, 32.35, 1.4));
  rr(g, 190, base - h1, 280, h1, [22, 22, 0, 0], C.grey); rr(g, 610, base - h2, 280, h2, [22, 22, 0, 0], C.teal);
  txt(g, 'Dikira orang', 330, base + 62, { size: 38, alpha: E(t, 30.0, .4) }); txt(g, 'lain mau', 330, base + 110, { size: 38, alpha: E(t, 30.0, .4) });
  txt(g, 'Sebenarnya', 750, base + 62, { size: 38, alpha: E(t, 32.4, .4) }); txt(g, 'mereka mau', 750, base + 110, { size: 38, alpha: E(t, 32.4, .4) });
  if (t > 33.2) {
    const k = E(t, 33.2, .45), top = base - h2, low = base - 215;
    line(g, [[180, top], [180 + 420 * k, top]], C.red, 6, [18, 16]);
    line(g, [[330, low - 14], [330, lerp(low - 14, top + 14, k)]], C.red, 10);
    line(g, [[302, top + 48], [330, top + 12], [358, top + 48]], C.red, 10);
  }
  tag(g, 'INGIN DIBERI MASUKAN', 540, 675, t, 33.35, C.ink, C.white, 42);
  txt(g, 'Ilustrasi arah temuan, tanpa skala.', 540, 1420, { size: 28, fam: 'Inter500', color: C.mid, alpha: E(t, 31.8, .5) });
}

function s7(g, t) { // smell -> disgust
  bgFill(g, '#E7EFD0');
  rise(g, 'DI SISI LAIN,', 540, 270, t, 34.75, { size: 90 });
  rise(g, 'BAU TUBUH MENYENGAT', 540, 405, t, 36.05, { size: 100, color: '#4F6A0E', max: 950 });
  g.save(); g.globalAlpha = .28;
  for (let i = 0; i < 9; i++) { const ph = ((t * .22 + i * .137) % 1); circ(g, 130 + (i * 233 % 850), 1450 - ph * 950, 40 + ph * 80, C.smell); }
  g.restore();
  bust(g, 825, 1010, 135, { shirt: C.deep, mood: 'worried', blink: blinkAt(t) });
  smell(g, 825, 840, t, 1); smell(g, 700, 960, t + .4, E(t, 36.4, .6));
  const k = inOut(prog(t, 37.2, .8));
  g.save(); g.translate(300 - k * 40, 950); g.rotate(-k * .14);
  bust(g, 0, 0, 180, { shirt: '#56656B', mood: t > 37.2 ? 'disgust' : 'neutral', look: .8, blink: t > 37.5 });
  g.restore();
  pop(g, 540, 640, B(t, 38.0, .45), () => { g.rotate(-.04); rr(g, -430, -105, 860, 200, 20, C.ink); txt(g, 'RASA JIJIK', 0, 52, { fam: 'AntonX', size: 150, color: '#D7F26A' }); });
}

function s8(g, t) { // alarm + distance
  bgFill(g, C.ink);
  tag(g, 'PARA AHLI: RASA JIJIK =', 540, 260, t, 39.6, C.white, C.ink, 40);
  rise(g, 'SISTEM ALARM', 540, 455, t, 41.45, { size: 150, color: C.red });
  rise(g, 'ALAMI', 540, 600, t, 42.05, { size: 130, color: C.white });
  const cx = 540, cy = 975;
  for (let i = 0; i < 3; i++) { const ph = (t * .75 + i / 3) % 1; g.save(); g.globalAlpha = (1 - ph) * .75 * E(t, 39.8, .5); circ(g, cx, cy, 110 + ph * 330, null, C.red, 9); g.restore(); }
  g.save(); g.translate(cx, cy); g.rotate(t * 2.6); g.globalAlpha = .2 * E(t, 40.2, .5); g.fillStyle = C.red;
  for (const a of [0, Math.PI]) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 330, a - .3, a + .3); g.closePath(); g.fill(); } g.restore();
  pop(g, cx, cy, B(t, 39.9, .5), () => { g.beginPath(); g.arc(0, 0, 88, Math.PI, 0); g.lineTo(88, 55); g.lineTo(-88, 55); g.closePath(); g.fillStyle = C.red; g.fill(); rr(g, -112, 55, 224, 44, 12, C.white); line(g, [[-45, -5], [-35, -38], [-5, -55]], C.white, 13); });
  const d = inOut(prog(t, 43.15, 1.5));
  person(g, 250 - d * 105, 1385, .58, { shirt: C.teal, lean: -d * .12, mood: 'disgust', look: -d });
  person(g, 830 + d * 105, 1385, .58, { shirt: '#8A9A9B', skin: C.skin2, lean: d * .12, mood: 'disgust', look: d });
  if (t > 43.4) {
    const half = 90 + d * 200, y = 1260, a = E(t, 43.4, .3); g.save(); g.globalAlpha = a;
    line(g, [[cx - half, y], [cx + half, y]], C.white, 8, [22, 16]);
    for (const s of [-1, 1]) line(g, [[cx + s * (half - 32), y - 26], [cx + s * half, y], [cx + s * (half - 32), y + 26]], C.white, 8);
    g.restore();
  }
  tag(g, 'BIKIN ORANG MENJAGA JARAK', 540, 1432, t, 43.7, C.red, C.white, 38);
}

function s9(g, t) { // don't take it personally
  bgFill(g, C.bg);
  rise(g, 'ORANG MULAI MENJAUH', 540, 290, t, 45.55, { size: 98, max: 950 });
  rise(g, 'TANPA ALASAN?', 540, 430, t, 46.5, { size: 120, color: C.teal });
  const d = inOut(prog(t, 45.8, 2.4));
  for (const s of [-1, 1]) { silhouette(g, 540 + s * (190 + d * 270), 1150, 1.45, C.grey); silhouette(g, 540 + s * (140 + d * 330), 1330, 1.15, '#D8DEDD'); }
  person(g, 540, 1390, 1.02, { mood: 'worried', look: Math.sin(t * 2.4), blink: blinkAt(t) });
  for (let i = 0; i < 3; i++) pop(g, 400 + i * 140, 720 - (i === 1 ? 50 : 0) + Math.sin(t * 4 + i) * 12, B(t, 46.8 + i * .22, .35) * (1 - E(t, 48.15, .2)), () => txt(g, '?', 0, 0, { fam: 'AntonX', size: 130, color: C.ink }));
  const p = prog(t, 48.2, .32);
  if (p > 0) pop(g, 540, 640, lerp(2.2, 1, out3(p)), () => { g.rotate(-.06); g.globalAlpha = p; rr(g, -450, -100, 900, 190, 14, C.white, C.red, 16); txt(g, 'JANGAN LANGSUNG BAPER', 0, 34, { fam: 'AntonX', size: 96, color: C.red, max: 840 }); });
}

function icon(g, kind, t) {
  if (kind === 0) { // shower
    line(g, [[-55, 60], [-55, -55], [5, -55], [5, -32]], C.deep, 13);
    g.beginPath(); g.arc(5, -2, 46, Math.PI, 0); g.closePath(); g.fillStyle = C.deep; g.fill();
    for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) { const y = 16 + ((t * 90 + j * 28 + i * 9) % 56); line(g, [[5 + i * 28, y], [5 + i * 34, y + 11]], C.teal, 9); }
  } else if (kind === 1) { // plain deodorant bottle
    rr(g, -40, -30, 80, 100, 18, C.deep); rr(g, -32, -48, 64, 22, 4, C.grey);
    g.beginPath(); g.arc(0, -45, 31, Math.PI, 0); g.closePath(); g.fillStyle = C.teal; g.fill();
    rr(g, -24, 2, 48, 34, 8, C.pale);
  } else { // t-shirt with sweat drops
    g.beginPath(); [[-32, -62], [-76, -30], [-54, 8], [-39, -4], [-39, 66], [39, 66], [39, -4], [54, 8], [76, -30], [32, -62], [14, -50], [-14, -50]].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = C.deep; g.fill();
    for (const [x, y] of [[-14, 0], [17, 26]]) { circ(g, x, y + 8, 10, C.teal); g.beginPath(); g.moveTo(x - 9, y + 5); g.lineTo(x, y - 14); g.lineTo(x + 9, y + 5); g.fill(); }
  }
}
function s10(g, t) { // checklist
  bgFill(g, C.teal);
  rise(g, 'CEK DULU', 540, 320, t, 50.3, { size: 170 });
  rise(g, 'KEBERSIHANMU', 540, 500, t, 50.75, { size: 150, color: C.white });
  const items = [['MANDI', '', 52.3], ['PAKAI DEODORAN', '', 52.85], ['GANTI BAJU', 'yang lembap keringat', 54.15]];
  items.forEach(([a, b, at], i) => {
    const y = 610 + i * 270, p = E(t, 51.15 + i * .18, .5); if (p <= 0) return;
    g.save(); g.translate((1 - p) * (i % 2 ? -1100 : 1100), 0);
    const hit = Math.sin(prog(t, at, .35) * Math.PI) * .045;
    g.translate(540, y + 112); g.scale(1 + hit, 1 + hit); g.translate(-540, -(y + 112));
    rr(g, 80, y, 920, 225, 34, t >= at ? C.white : 'rgba(255,255,255,0.72)');
    circ(g, 212, y + 112, 88, C.pale); pop(g, 212, y + 112, 1, () => icon(g, i, t));
    txt(g, a, 335, y + (b ? 112 : 137), { fam: 'AntonX', size: 70, align: 'left', max: 485 });
    if (b) txt(g, b, 337, y + 165, { size: 33, color: C.mid, align: 'left', max: 485 });
    circ(g, 905, y + 112, 56, t >= at ? C.deep : null, C.deep, 8);
    const k = E(t, at, .3); if (k > 0) { const pts = [[878, y + 114], [898, y + 135], [935, y + 89]]; const q = k < .4 ? [pts[0], [lerp(878, 898, k / .4), lerp(y + 114, y + 135, k / .4)]] : [pts[0], pts[1], [lerp(898, 935, (k - .4) / .6), lerp(y + 135, y + 89, (k - .4) / .6)]]; line(g, q, C.white, 15); }
    g.restore();
  });
}

function s11(g, t) { // friend question
  bgFill(g, C.pale);
  rise(g, 'KALAU TEMANMU', 540, 275, t, 56.35, { size: 112 });
  rise(g, 'BAU BADAN?', 540, 420, t, 56.9, { size: 132, color: C.deep });
  tag(g, 'coba tanya diri sendiri', 540, 525, t, 58.45, C.ink, C.white, 40);
  bust(g, 285, 1060, 140, { mood: t > 60 ? 'neutral' : 'happy', look: 1, blink: blinkAt(t, .5) });
  bust(g, 800, 1060, 140, { shirt: '#56656B', skin: C.skin2, mood: 'happy', look: -1, blink: blinkAt(t, 1.9) });
  smell(g, 800, 890, t, 1 - E(t, 60.0, .6));
  pop(g, 540, 725, B(t, 60.05, .5), () => {
    rr(g, -455, -130, 910, 270, 40, C.white, C.ink, 7);
    txt(g, 'Kalau aku di posisinya,', 0, -42, { size: 50, color: C.mid });
    txt(g, 'AKU MAU DIKASIH TAHU NGGAK?', 0, 80, { fam: 'AntonX', size: 78, max: 840, alpha: E(t, 61.6, .35) });
  });
  const sel = t > 62.0 ? Math.floor((t - 62.0) / .42) % 2 : -1;
  ['MAU', 'NGGAK'].forEach((s, i) => pop(g, 330 + i * 420, 1405, B(t, 61.75 + i * .12, .35) * (sel === i ? 1.08 : 1), () => { rr(g, -170, -68, 340, 130, 65, sel === i ? C.deep : C.white, C.deep, 7); txt(g, s, 0, 26, { fam: 'AntonX', size: 72, color: sel === i ? C.white : C.deep }); }));
}

function s12(g, t) { // CTA
  bgFill(g, C.bg);
  g.save(); g.translate(540, 700); g.rotate((t - 63) * .12); for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); line(g, [[0, 280], [0, 350 + (i % 2) * 45]], C.pale, 18); } g.restore();
  pop(g, 540, 700, B(t, 63.05, .55), () => { circ(g, 0, 0, 235, C.white, C.teal, 14); g.drawImage(logo, -165, -165, 330, 330); });
  rise(g, 'MAU TAU HAL-HAL', 540, 1180, t, 63.2, { size: 100 });
  rise(g, 'MENARIK LAINNYA?', 540, 1305, t, 63.65, { size: 100 });
  const tap = Math.sin(prog(t, 65.75, .35) * Math.PI), pulse = t > 66.3 ? Math.sin((t - 66.3) * 5) * .018 : 0;
  pop(g, 540, 1465, B(t, 65.2, .45) * (1 - tap * .07 + pulse), () => { rr(g, -405, -85, 810, 165, 83, C.teal); txt(g, 'FOLLOW BANG OPPIA', 0, 30, { fam: 'AntonX', size: 84, color: C.ink, max: 730 }); });
  if (t > 65.45) { const k = E(t, 65.45, .35); const x = lerp(1050, 800, k), y = lerp(1750, 1500, k) + tap * -14; g.save(); g.translate(x, y); g.beginPath(); [[0, 0], [0, 105], [27, 80], [47, 124], [72, 112], [52, 70], [88, 68]].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = C.white; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(); g.restore(); }
  const a = E(t, 64.0, .6);
  txt(g, 'Sumber: Abi-Esber dkk. (2022), J. Personality & Social Psychology;', 540, 1690, { size: 25, fam: 'Inter500', color: C.mid, alpha: a });
  txt(g, 'Liuzza dkk., sensitivitas jijik terhadap bau tubuh (PMC6412480).', 540, 1728, { size: 25, fam: 'Inter500', color: C.mid, alpha: a });
}

const scenes = [[0, s1], [5.85, s2, 'circle'], [10.3, s3, 'up'], [15.45, s4, 'whip'], [22.45, s5, 'circle'], [28.2, s6, 'blinds'], [34.65, s7, 'whip'], [39.45, s8, 'circle'], [45.4, s9, 'up'], [50.15, s10, 'diag'], [56.25, s11, 'whip'], [63.0, s12, 'circle']];

// ---------- captions (video time = VO time + 1.0 s); word timing is estimated from pauses ----------
const CAP = [
  [1.0, 2.8, 'Kalau kamu bau badan,'], [3.24, 5.3, 'kemungkinan besar nggak ada yang bakal bilang.'],
  [6.07, 7.92, 'Bukan karena mereka nggak sadar,'], [8.37, 10.05, 'tapi karena negur itu canggung.'],
  [10.51, 12.2, 'Peneliti dari Harvard Business School'], [12.2, 14.85, 'menguji hal ini pada 2022.'],
  [15.86, 17.6, 'Dalam studi awal di lapangan,'], [17.6, 19.35, 'petugas survei sengaja tampil'], [19.35, 22.2, 'dengan noda makanan atau lipstik di wajah.'],
  [22.79, 25.95, 'Hasilnya, cuma sekitar 2,6 persen'], [25.95, 28.0, 'orang yang ngasih tahu.'],
  [28.5, 29.85, 'Dalam lima eksperimen,'], [29.85, 31.75, 'mereka menemukan orang cenderung meremehkan'], [31.75, 33.25, 'seberapa besar orang lain sebenarnya'], [33.25, 34.55, 'ingin diberi masukan.'],
  [34.86, 35.85, 'Di sisi lain,'], [36.03, 39.25, 'bau tubuh yang menyengat bisa memicu rasa jijik.'],
  [39.72, 41.45, 'Para ahli menyebut rasa jijik'], [41.45, 43.15, 'sebagai sistem alarm alami'], [43.15, 45.25, 'yang bikin orang menjaga jarak.'],
  [45.69, 48.15, 'Jadi kalau orang mulai menjauh tanpa alasan,'], [48.15, 49.75, 'jangan langsung baper.'],
  [50.37, 52.1, 'Cek dulu kebersihanmu:'], [52.28, 53.85, 'mandi, pakai deodoran,'], [53.85, 55.95, 'dan ganti baju yang sudah lembap keringat.'],
  [56.44, 58.15, 'Dan kalau temanmu bau badan,'], [58.42, 59.56, 'coba tanya diri sendiri:'], [60.08, 61.45, 'kalau aku di posisinya,'], [61.67, 62.9, 'aku mau dikasih tahu nggak?'],
  [63.17, 64.95, 'Mau tau hal-hal menarik lainnya?'], [65.27, 66.3, 'follow bang oppia'],
];

return {
  dur: 68,                       // ceil(VO duration + 2.5)
  scenes,                        // [start, drawFn, transition: circle | up | whip | blinds | diag]
  captions: CAP,                 // [start, end, text]
  captionsUntil: 63,             // hide captions from here (CTA shows the words large)
  weights: { '2,6': 14, '2022': 22 }, // spoken length of numbers, for the word highlight
  sfx: [
    ...[19.45, 20.65].map(at => ({ type: 'blip', at, f: 520, v: .1 })),
    ...[25.0, 25.25, 25.5].map((at, i) => ({ type: 'blip', at, f: 740 + i * 120, v: .09 })),
    ...[28.75, 28.91, 29.07, 29.23, 29.39].map((at, i) => ({ type: 'blip', at, f: 480 + i * 70, v: .06 })),
    ...[52.3, 52.85, 54.15].flatMap(at => [{ type: 'blip', at, f: 880, v: .11 }, { type: 'blip', at: at + .08, f: 1320, v: .09 }]),
    { type: 'blip', at: 65.75, f: 1000, v: .14 }, { type: 'blip', at: 65.83, f: 1500, v: .11 },
    { type: 'thud', at: 48.2, f: 70, v: .32, decay: 11 }, { type: 'thud', at: 38.0, f: 65, v: .25, decay: 10 },
  ],
};
}
