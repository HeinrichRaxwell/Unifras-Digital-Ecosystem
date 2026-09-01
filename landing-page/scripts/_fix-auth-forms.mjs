/* Rombak form daftar & masuk supaya cocok dengan kontrak API Central Brain
   (name, email, phone_number, password) dan punya meter kekuatan sandi. */
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'public/register.html';
let h = readFileSync(P, 'utf8');
const asli = h;

/* 1. id form + mode dibaca auth.js */
h = h.replace(
  '<form id="reg-form" class="space-y-3.5" action="#" method="POST">',
  '<form id="auth-form" data-auth-mode="register" class="space-y-3.5" action="/api/auth/register" method="POST" novalidate>',
);

/* 2. Nomor HP: wajib di sisi API, sebelumnya tidak ada sama sekali. */
const blokEmail = `          <div>
            <label for="email" class="block text-label-md font-semibold text-white mb-1">Alamat Email</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" aria-hidden="true">mail</span>
              <input type="email" id="email" name="email" required autocomplete="email" placeholder="nama@domain.com" class="input-dark pl-10" />
            </div>
          </div>
`;

const blokTelepon = `
          <div>
            <label for="phone_number" class="block text-label-md font-semibold text-white mb-1">Nomor HP</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" aria-hidden="true">smartphone</span>
              <input type="tel" id="phone_number" name="phone_number" required autocomplete="tel" inputmode="numeric" placeholder="081234567890" class="input-dark pl-10" />
            </div>
            <p class="mt-1 text-label-sm text-on-surface-variant/70">Dipakai untuk pemberitahuan transaksi.</p>
          </div>
`;

if (!h.includes('id="phone_number"')) {
  if (!h.includes(blokEmail)) throw new Error('Blok email tidak cocok, hentikan sebelum merusak berkas.');
  h = h.replace(blokEmail, blokEmail + blokTelepon);
}

/* 3. Meter kekuatan + daftar aturan (diisi auth.js dari satu sumber aturan). */
const meter = `
          <div id="pwd-meter" class="pwd-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Kekuatan kata sandi" data-level="kosong">
            <div class="pwd-meter-track"><div id="pwd-meter-bar" class="pwd-meter-bar"></div></div>
            <p class="pwd-meter-text">Kekuatan: <span id="pwd-meter-label">Belum diisi</span></p>
          </div>
          <ul id="pwd-rules" class="pwd-rules" aria-live="polite"></ul>
`;

/* 4. Konfirmasi sandi. */
const konfirmasi = `
          <div>
            <label for="password2" class="block text-label-md font-semibold text-white mb-1">Ulangi Kata Sandi</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" aria-hidden="true">lock_reset</span>
              <input type="password" id="password2" name="password2" required autocomplete="new-password" placeholder="Ulangi kata sandi" class="input-dark pl-10 pr-10" />
              <button type="button" data-toggle-pwd="password2" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-white" aria-label="Tampilkan kata sandi">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
              </button>
            </div>
          </div>
`;

const penutupSandi = `              </button>
            </div>
          </div>
`;
const idxSandi = h.indexOf('data-toggle-pwd="password"');
if (idxSandi === -1) throw new Error('Blok kata sandi tidak ditemukan.');
const idxTutup = h.indexOf(penutupSandi, idxSandi);
if (idxTutup === -1) throw new Error('Penutup blok kata sandi tidak ditemukan.');

if (!h.includes('id="pwd-meter"')) {
  const sisip = idxTutup + penutupSandi.length;
  h = h.slice(0, sisip) + meter + konfirmasi + h.slice(sisip);
}

/* 5. Persetujuan jadi kotak centang sungguhan, bukan kalimat pasif. */
const teksLama = `          <div class="text-label-sm text-on-surface-variant/80 pt-1">
            Dengan mendaftar, Anda menyetujui`;
const teksBaru = `          <label class="flex items-start gap-2.5 text-label-sm text-on-surface-variant/80 pt-1 cursor-pointer">
            <input type="checkbox" name="terms" value="1" required class="mt-0.5 size-4 shrink-0 rounded border-outline-variant bg-brand-navy accent-brand-blue" />
            <span>Saya menyetujui`;

if (h.includes(teksLama)) {
  h = h.replace(teksLama, teksBaru);
  h = h.replace(
    `<a href="/kebijakan-privasi" class="text-brand-blue underline decoration-brand-blue/40 hover:text-white">Kebijakan Privasi</a>.
          </div>`,
    `<a href="/kebijakan-privasi" class="text-brand-blue underline decoration-brand-blue/40 hover:text-white">Kebijakan Privasi</a>.</span>
          </label>`,
  );
}

if (h === asli) {
  console.log('register.html: tidak ada perubahan (sudah sesuai).');
} else {
  writeFileSync(P, h);
  console.log('register.html: diperbarui.');
}

/* --- login.html: cukup mode + action --- */
const L = 'public/login.html';
let l = readFileSync(L, 'utf8');
const lAsli = l;
l = l.replace(
  '<form id="auth-form" class="space-y-4" action="#" method="POST">',
  '<form id="auth-form" data-auth-mode="login" class="space-y-4" action="/api/auth/login" method="POST" novalidate>',
);
if (l === lAsli) {
  console.log('login.html: tidak ada perubahan.');
} else {
  writeFileSync(L, l);
  console.log('login.html: diperbarui.');
}

/* Ringkasan periksa */
for (const [nama, isi] of [['register', readFileSync(P, 'utf8')], ['login', readFileSync(L, 'utf8')]]) {
  const cek = {
    'id=auth-form': isi.includes('id="auth-form"'),
    'data-auth-mode': /data-auth-mode="(login|register)"/.test(isi),
    novalidate: isi.includes('novalidate'),
  };
  if (nama === 'register') {
    Object.assign(cek, {
      phone_number: isi.includes('name="phone_number"'),
      password2: isi.includes('id="password2"'),
      'pwd-meter': isi.includes('id="pwd-meter"'),
      'pwd-rules': isi.includes('id="pwd-rules"'),
      'checkbox terms': isi.includes('name="terms"'),
    });
  }
  console.log(`\n[${nama}]`);
  for (const [k, v] of Object.entries(cek)) console.log(`  ${v ? 'OK  ' : 'GAGAL'} ${k}`);
}
