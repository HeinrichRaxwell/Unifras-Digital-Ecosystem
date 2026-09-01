/* Tombol Google & WhatsApp di halaman auth belum punya backend apa pun.
   Daripada dibiarkan mati tanpa penjelasan, tombolnya dinonaktifkan dengan
   alasan yang terlihat. Akan diaktifkan kembali setelah OAuth benar ada. */
import { readFileSync, writeFileSync } from 'node:fs';

const LAMA_GOOGLE = '<button type="button" class="btn-ghost py-2.5 text-label-md flex items-center justify-center gap-2">';
const BARU_GOOGLE =
  '<button type="button" class="btn-ghost py-2.5 text-label-md flex items-center justify-center gap-2 opacity-50 cursor-not-allowed" disabled aria-disabled="true" title="Masuk dengan Google belum aktif.">';

for (const berkas of ['public/login.html', 'public/register.html']) {
  let html = readFileSync(berkas, 'utf8');
  const sebelum = html;

  // Dua tombol SSO memakai kelas yang sama; keduanya dinonaktifkan.
  html = html.split(LAMA_GOOGLE).join(BARU_GOOGLE);

  // Keterangan di atas tombol diganti supaya tidak menjanjikan yang belum ada.
  html = html.replace(
    /<span class="bg-level-1 px-3 text-label-sm text-on-surface-variant\/70 shrink-0">atau masuk dengan<\/span>/,
    '<span class="bg-level-1 px-3 text-label-sm text-on-surface-variant/70 shrink-0">masuk cepat (belum aktif)</span>',
  );
  html = html.replace(
    /<span class="bg-level-1 px-3 text-label-sm text-on-surface-variant\/70 shrink-0">atau daftar dengan<\/span>/,
    '<span class="bg-level-1 px-3 text-label-sm text-on-surface-variant/70 shrink-0">daftar cepat (belum aktif)</span>',
  );

  if (html === sebelum) {
    console.log(`${berkas}: tidak ada yang berubah (pola tidak ditemukan)`);
  } else {
    writeFileSync(berkas, html);
    const jml = (html.match(/title="Masuk dengan Google belum aktif\."/g) || []).length;
    console.log(`${berkas}: ${jml} tombol SSO dinonaktifkan`);
  }
}
