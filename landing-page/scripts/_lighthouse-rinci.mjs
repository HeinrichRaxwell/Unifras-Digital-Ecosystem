/* Membaca laporan Lighthouse yang sudah ada dan mencetak elemen persis yang
   gagal, bukan hanya nama auditnya — supaya bisa langsung ditambal. */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const DIR = path.resolve('cache/lighthouse');
const minat = ['color-contrast', 'target-size', 'heading-order', 'link-name', 'button-name', 'image-alt', 'aria-allowed-attr', 'meta-description', 'document-title'];

for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
  const l = JSON.parse(readFileSync(path.join(DIR, f), 'utf8'));
  console.log(`\n########## ${f} — ${l.finalDisplayedUrl} ##########`);
  for (const id of minat) {
    const a = l.audits[id];
    if (!a || a.score === 1 || a.score === null) continue;
    console.log(`\n--- ${id}: ${a.title}`);
    const item = a.details?.items || [];
    for (const it of item.slice(0, 8)) {
      const sel = it.node?.selector || it.node?.snippet || '(tanpa node)';
      const jelas = it.node?.explanation || it.explanation || '';
      console.log(`  ${sel.slice(0, 110)}`);
      if (jelas) console.log(`      -> ${jelas.replace(/\s+/g, ' ').slice(0, 180)}`);
      if (it.node?.snippet && it.node?.selector) console.log(`      html: ${it.node.snippet.replace(/\s+/g, ' ').slice(0, 130)}`);
    }
    if (item.length > 8) console.log(`  ...dan ${item.length - 8} lagi`);
  }
}
