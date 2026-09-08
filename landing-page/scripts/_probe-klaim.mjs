/* Pemeriksa klaim: cari kalimat yang menjanjikan sesuatu yang belum bisa
   dibuktikan dari sistem (jumlah pengguna, kecepatan, jaminan, superlatif,
   angka tanpa sumber) pada halaman yang sudah dirender.

   Ini alat ukur untuk d4 (reframe jadi Brand Introduction): sebuah company
   profile boleh menyatakan arah dan identitas, tapi tidak boleh menyatakan
   traksi yang belum ada. Nama mitra juga dicek karena dilarang tampil publik.

   Jalankan: node scripts/_probe-klaim.mjs   (URL opsional lewat env URL) */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:3001/';

const POLA = [
  ['traksi', /\b(\d[\d.,]*\s*(?:\+|juta|ribu|rb|k)\b|\bribuan\b|\bjutaan\b|\bpuluhan ribu\b)/i],
  ['pengguna', /\b(pengguna aktif|nasabah|member|pelanggan) (?:kami|aktif|terdaftar)\b/i],
  ['kecepatan', /\b(instan|seketika|hitungan detik|dalam \d+ detik|real[- ]time)\b/i],
  ['jaminan', /\b(dijamin|garansi|jaminan uang kembali|pasti|100%|selalu berhasil|tanpa gagal)\b/i],
  ['superlatif', /\b(terbaik|terpercaya|terlengkap|termurah|nomor satu|paling aman|revolusioner|terdepan)\b/i],
  ['tersedia', /\b(sudah berjalan|tersedia sekarang|bisa digunakan hari ini|siap pakai)\b/i],
  ['mitra', /\b(digiflazz|midtrans|gigantum|bullmq|gopay|gobiz)\b/i],
  ['sertifikasi', /\b(berlisensi|terdaftar (?:di )?ojk|izin bi|tersertifikasi|iso ?\d+)\b/i],
];

const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const teks = await page.evaluate(`(() => {
  const keluar = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    const p = n.parentElement;
    if (!p) continue;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(p.tagName)) continue;
    const s = getComputedStyle(p);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const t = (n.textContent || '').trim().replace(/\\s+/g, ' ');
    if (t.length < 3) continue;
    const sec = p.closest('section[id], footer, header, nav');
    keluar.push({ teks: t, di: sec ? (sec.id || sec.tagName.toLowerCase()) : '-' });
  }
  return keluar;
})()`);
await br.close();

const temuan = [];
for (const { teks: t, di } of teks) {
  for (const [label, re] of POLA) {
    const m = t.match(re);
    if (m) temuan.push({ label, cocok: m[0], di, teks: t.slice(0, 110) });
  }
}

mkdirSync('.audit', { recursive: true });
const baris = [
  '# Pemeriksaan klaim halaman',
  '',
  `URL: ${URL} · node teks: ${teks.length} · temuan: ${temuan.length}`,
  '',
  '| jenis | pemicu | section | teks |',
  '|---|---|---|---|',
  ...temuan.map((t) => `| ${t.label} | \`${t.cocok}\` | ${t.di} | ${t.teks.replace(/\|/g, '\\|')} |`),
  '',
];
writeFileSync('.audit/klaim.md', baris.join('\n'));
console.log(`OK -> .audit/klaim.md | node teks:${teks.length} temuan:${temuan.length}`);
for (const t of temuan) console.log(`  [${t.label}] "${t.cocok}" @${t.di} :: ${t.teks}`);
