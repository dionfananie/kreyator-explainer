import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const h = fs.readFileSync(f, 'utf8');
  const ids = {};
  const add = (id, src) => { (ids[id] ||= []).push(src); };
  for (const m of h.matchAll(/\bid="([^"]+)"/g)) add(m[1], 'html');
  for (const m of h.matchAll(/voxPeople\('([^']+)',\s*(\d+)(?:,\s*'([^']*)')?\)/g)) for (let k = 0; k < +m[2]; k++) add((m[3] ?? 'p') + k, 'people:' + m[1]);
  for (const m of h.matchAll(/voxConfetti\('([^']+)'(?:,\s*(\d+))?(?:,\s*'([^']*)')?\)/g)) for (let k = 0; k < +(m[2] ?? 12); k++) add((m[3] ?? 'c') + k, 'conf:' + m[1]);
  const dup = Object.entries(ids).filter(([, v]) => v.length > 1);
  console.log(f.split(/[\\/]/).slice(-2)[0], dup.length ? dup.map(([k, v]) => k + '=' + v.join('+')).join('  ') : 'bersih');
}
