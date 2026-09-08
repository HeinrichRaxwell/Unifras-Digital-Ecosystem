import { readFileSync } from 'node:fs';

const path = process.argv[2];
const r = JSON.parse(readFileSync(path, 'utf8'));

for (const k of ['accessibility', 'best-practices', 'seo']) {
  const c = r.categories[k];
  if (c) console.log(k.padEnd(15), Math.round(c.score * 100));
}

console.log('\n--- audit gagal ---');
let n = 0;
for (const [id, a] of Object.entries(r.audits)) {
  if (a.score !== null && a.score < 1 && a.scoreDisplayMode === 'binary') {
    console.log('FAIL', id, '|', a.title);
    const items = a.details?.items ?? [];
    for (const it of items.slice(0, 3)) {
      const sel = it.node?.selector ?? it.node?.snippet ?? '';
      if (sel) console.log('      ', String(sel).slice(0, 120));
    }
    n++;
  }
}
if (!n) console.log('(tidak ada audit binary yang gagal)');
