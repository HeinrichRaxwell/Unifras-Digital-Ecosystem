/* Halaman masuk & daftar.
   CSP menolak script inline, jadi seluruh perilaku form tinggal di sini.
   Tidak ada sukses palsu: kalau layanan autentikasi belum menyala, submit
   melaporkan kegagalan sebenarnya, bukan pura-pura berhasil. */
(() => {
  'use strict';

  const form = document.getElementById('auth-form');
  if (!form) return;

  const notice = document.getElementById('auth-notice');
  const mode = form.dataset.authMode === 'register' ? 'register' : 'login';

  const say = (msg, kind) => {
    if (!notice) return;
    notice.textContent = msg;
    notice.hidden = false;
    notice.dataset.kind = kind;
  };

  const clearNotice = () => {
    if (notice) notice.hidden = true;
  };

  /* Tombol lihat/sembunyikan kata sandi. */
  document.querySelectorAll('[data-toggle-pwd]').forEach((btn) => {
    const input = document.getElementById(btn.dataset.togglePwd);
    if (!input) return;
    btn.addEventListener('click', () => {
      const hidden = input.type === 'password';
      input.type = hidden ? 'text' : 'password';
      btn.setAttribute('aria-label', hidden ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = hidden ? 'visibility_off' : 'visibility';
    });
  });

  /* ---- Aturan kata sandi (dipakai juga oleh meter kekuatan) ---- */
  const RULES = [
    { id: 'len', teks: 'Minimal 8 karakter', uji: (v) => v.length >= 8 },
    { id: 'upper', teks: 'Ada huruf besar', uji: (v) => /[A-Z]/.test(v) },
    { id: 'lower', teks: 'Ada huruf kecil', uji: (v) => /[a-z]/.test(v) },
    { id: 'num', teks: 'Ada angka', uji: (v) => /[0-9]/.test(v) },
    { id: 'sym', teks: 'Ada simbol (!@#$%…)', uji: (v) => /[^A-Za-z0-9]/.test(v) },
  ];

  const pwd = document.getElementById('password');
  const pwd2 = document.getElementById('password2');
  const meter = document.getElementById('pwd-meter');
  const meterBar = document.getElementById('pwd-meter-bar');
  const ruleList = document.getElementById('pwd-rules');

  const SVG_UNCHECKED = '<svg class="pwd-rule-icon notranslate" width="13" height="13" translate="no" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" style="width:13px;height:13px;flex-shrink:0;"><circle cx="12" cy="12" r="9"/></svg>';
  const SVG_CHECKED = '<svg class="pwd-rule-icon notranslate" width="13" height="13" translate="no" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2.5" style="width:13px;height:13px;flex-shrink:0;"><circle cx="12" cy="12" r="9"/><polyline points="8 12 11 15 16 9"/></svg>';

  /* Daftar aturan digambar dari RULES supaya teks dan pemeriksaan
     tidak pernah berbeda. */
  if (ruleList && mode === 'register') {
    ruleList.innerHTML = '';
    RULES.forEach((r) => {
      const li = document.createElement('li');
      li.dataset.rule = r.id;
      li.className = 'pwd-rule flex items-center gap-1.5 text-[10px] text-slate-400';
      li.innerHTML = SVG_UNCHECKED + '<span></span>';
      li.lastElementChild.textContent = r.teks;
      ruleList.appendChild(li);
    });
  }

  const nilaiSandi = (v) => RULES.filter((r) => r.uji(v)).length;

  const gambarKekuatan = () => {
    if (!pwd) return;
    const v = pwd.value;
    const lolos = nilaiSandi(v);

    if (ruleList) {
      RULES.forEach((r) => {
        const li = ruleList.querySelector(`[data-rule="${r.id}"]`);
        if (!li) return;
        const ok = r.uji(v);
        li.dataset.ok = ok ? 'true' : 'false';
        li.className = `pwd-rule flex items-center gap-1.5 text-[10.5px] ${ok ? 'text-slate-300' : 'text-slate-500'}`;
        const oldIcon = li.querySelector('.pwd-rule-icon');
        if (oldIcon) {
          oldIcon.outerHTML = ok ? SVG_CHECKED : SVG_UNCHECKED;
        }
      });
    }

    if (meter && meterBar) {
      const persen = v ? (lolos / RULES.length) * 100 : 0;
      meterBar.style.width = `${persen}%`;
      const tingkat = !v ? 'kosong' : lolos <= 2 ? 'lemah' : lolos <= 4 ? 'sedang' : 'kuat';
      meter.dataset.level = tingkat;
      meter.setAttribute('aria-valuenow', String(Math.round(persen)));
      const label = document.getElementById('pwd-meter-label');
      if (label) {
        label.textContent = !v
          ? 'Belum diisi'
          : tingkat === 'lemah'
            ? 'Lemah'
            : tingkat === 'sedang'
              ? 'Sedang'
              : 'Kuat';
      }
    }
  };

  if (pwd && mode === 'register') {
    pwd.addEventListener('input', gambarKekuatan);
    gambarKekuatan();
  }

  /* ---- Validasi sebelum kirim ---- */
  const emailValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const teleponValid = (v) => /^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(v.replace(/[\s-]/g, ''));

  const tandaiSalah = (el, salah) => {
    if (!el) return;
    el.setAttribute('aria-invalid', salah ? 'true' : 'false');
  };

  const validasi = () => {
    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();
    const sandi = String(data.get('password') || '');

    const field = (n) => form.querySelector(`[name="${n}"]`);
    [...form.querySelectorAll('input')].forEach((i) => tandaiSalah(i, false));

    if (!emailValid(email)) {
      tandaiSalah(field('email'), true);
      return 'Alamat email belum benar.';
    }

    if (mode === 'register') {
      const nama = String(data.get('name') || '').trim();
      const telepon = String(data.get('phone_number') || '').trim();

      if (nama.length < 3) {
        tandaiSalah(field('name'), true);
        return 'Nama minimal 3 karakter.';
      }
      if (!teleponValid(telepon)) {
        tandaiSalah(field('phone_number'), true);
        return 'Nomor HP belum benar. Contoh: 081234567890.';
      }

      const kurang = RULES.filter((r) => !r.uji(sandi));
      if (kurang.length) {
        tandaiSalah(pwd, true);
        return `Kata sandi belum memenuhi: ${kurang.map((r) => r.teks.toLowerCase()).join(', ')}.`;
      }
      if (pwd2 && pwd2.value !== sandi) {
        tandaiSalah(pwd2, true);
        return 'Konfirmasi kata sandi belum sama.';
      }
      const setuju = form.querySelector('[name="terms"]');
      if (setuju && !setuju.checked) {
        return 'Centang persetujuan syarat dan kebijakan privasi dulu.';
      }
    } else if (!sandi) {
      tandaiSalah(pwd, true);
      return 'Kata sandi wajib diisi.';
    }

    return null;
  };

  /* ---- Kirim ke API autentikasi ---- */
  const submitBtn = form.querySelector('button[type="submit"]');
  const labelAsli = submitBtn ? submitBtn.innerHTML : '';
  let sedangKirim = false;

  const sibuk = (on) => {
    sedangKirim = on;
    if (!submitBtn) return;
    submitBtn.disabled = on;
    submitBtn.innerHTML = on ? 'Memproses…' : labelAsli;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sedangKirim) return;
    clearNotice();

    const salah = validasi();
    if (salah) {
      say(salah, 'warn');
      const pertama = form.querySelector('[aria-invalid="true"]');
      if (pertama) pertama.focus();
      return;
    }

    const data = new FormData(form);
    const payload =
      mode === 'register'
        ? {
            name: String(data.get('name') || '').trim(),
            email: String(data.get('email') || '').trim(),
            phone_number: String(data.get('phone_number') || '').replace(/[\s-]/g, ''),
            password: String(data.get('password') || ''),
          }
        : {
            email: String(data.get('email') || '').trim(),
            password: String(data.get('password') || ''),
          };

    sibuk(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include',
      });

      const body = await res.json().catch(() => null);

      if (res.ok && body && body.success) {
        say(
          mode === 'register'
            ? 'Akun berhasil dibuat. Mengarahkan ke halaman masuk…'
            : 'Masuk berhasil. Mengarahkan…',
          'ok',
        );
        const tujuan = mode === 'register' ? '/masuk?baru=1' : body.redirect || '/';
        setTimeout(() => {
          window.location.assign(tujuan);
        }, 900);
        return;
      }

      /* 503 dipakai server saat layanan autentikasi memang belum menyala. */
      if (res.status === 503) {
        say(
          (body && body.message) ||
            'Layanan autentikasi belum menyala, jadi permintaan tidak diproses.',
          'warn',
        );
      } else {
        say((body && body.message) || `Gagal memproses (HTTP ${res.status}).`, 'warn');
      }
    } catch (err) {
      say('Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.', 'warn');
    } finally {
      sibuk(false);
    }
  });

  /* Pesan setelah pendaftaran berhasil. */
  if (mode === 'login' && new URLSearchParams(location.search).get('baru') === '1') {
    say('Akun sudah dibuat. Silakan masuk dengan email dan kata sandi tadi.', 'ok');
  }
})();
