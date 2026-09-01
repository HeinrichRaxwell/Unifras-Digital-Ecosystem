/* Mencari copywriting yang tidak seharusnya tampil di web publik:
   nama dokumen internal, jargon internal, placeholder, dan klaim yang
   tidak bisa dibuktikan. Dijalankan atas HTML yang benar-benar dilayani. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const PUBLIC = path.resolve('public');
const berkas = readdirSync(PUBLIC).filter((f) => f.endsWith('.html'));

/* Pola nama dokumen internal: TOKEN_KAPITAL bersambung underscore, minimal
   dua segmen. Ini bentuk khas berkas vault (mis. NAMA_DOKUMEN_PLAYBOOK). */
const POLA = [
  ['nama dokumen internal', /\b[A-Z][A-Z0-9]+(?:_&?_?[A-Z][A-Z0-9]*){1,}\b/g],
  ['nama berkas .md', /\b[\w&-]+\.md\b/gi],
  ['istilah internal', /\b(playbook|blueprint|roadmap internal|vault|obsidian|ADR|sprint\s*\d|minggu\s*\d)\b/gi],
  ['placeholder', /\b(lorem ipsum|TODO|TBD|FIXME|XXX|coming soon|dummy|placeholder|contoh saja)\b/gi],
  ['jargon dev', /\b(endpoint|payload|webhook|cron|worker|queue|middleware|refactor|deploy)\b/gi],
  ['klaim absolut', /\b(100% aman|selalu berhasil|tanpa gagal|dijamin \d|pasti untung|bebas risiko|tercepat di indonesia|terbaik di indonesia|nomor satu)\b/gi],
  ['angka tanpa sumber', /\b\d{1,3}(\.\d{3})*\+?\s*(pengguna|transaksi|mitra|agen|member)\b/gi],
];

/* Kata yang sah muncul di konteks hukum walau terlihat seperti jargon. */
const IZIN = new Set(['UU', 'PDP', 'PSE', 'HAKI', 'QRIS', 'PLN', 'NIB', 'NPWP', 'KTP', 'OTP', 'PT', 'API']);

let total = 0;
for (const f of berkas) {
  const html = readFileSync(path.join(PUBLIC, f), 'utf8');
  /* Hanya teks yang dibaca manusia: buang tag, script, style, dan JSON-LD. */
  const teks = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    /* Entitas harus dipulihkan dulu: `A_&amp;_B` menyembunyikan nama dokumen
       `A_&_B` dari pola pencarian. */
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  const temuan = [];
  for (const [label, pola] of POLA) {
    for (const m of teks.matchAll(pola)) {
      const kata = m[0].trim();
      if (IZIN.has(kata.toUpperCase().replace(/[^A-Z]/g, ''))) continue;
      const mulai = Math.max(0, m.index - 45);
      const konteks = teks.slice(mulai, m.index + kata.length + 45).replace(/\s+/g, ' ');
      temuan.push({ label, kata, konteks });
    }
  }
  if (temuan.length) {
    console.log(`\n=== ${f} ===`);
    for (const t of temuan) console.log(`  [${t.label}] "${t.kata}"\n      ...${t.konteks}...`);
    total += temuan.length;
  }
}
console.log(`\nTotal temuan: ${total}`);
process.exit(total ? 1 : 0);
