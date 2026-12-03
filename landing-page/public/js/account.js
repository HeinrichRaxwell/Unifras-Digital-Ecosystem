(() => {
  'use strict';
  const page = document.querySelector('[data-account-page]');
  if (!page) return;
  const params = new URLSearchParams(location.search);
  let picture;
  let savedProfile;
  function safeDestination(value, fallback = '/profile') {
    try {
      const url = new URL(value || fallback, location.origin);
      if (url.origin === location.origin && url.pathname.startsWith('/api/')) return fallback;
      if (['/login','/register','/reset-sandi'].includes(url.pathname) && url.origin === location.origin) return fallback;
      if (url.username || url.password) return fallback;
      if (url.origin === location.origin || (url.protocol === 'https:' && !url.port && ['unifras.com','www.unifras.com','cell.unifras.com','news.unifras.com','market.unifras.com','app1.unifras.com'].includes(url.hostname))) return url.href;
    } catch { /* Untrusted redirects use the local account page. */ }
    return fallback;
  }
  const destination = safeDestination(params.get('redirect'));
  document.querySelectorAll('[data-preserve-redirect]').forEach(link => {
    if (params.has('redirect')) link.search = new URLSearchParams({ redirect: destination }).toString();
  });
  function message(form, text, kind = 'info') {
    const node = form.querySelector('[data-notice]');
    if (node) { node.textContent = text; node.dataset.kind = kind; }
  }
  async function api(path, body, method = 'POST') {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(path, {
        method, credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
        ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.success === false) {
        if (response.status === 401 && page.dataset.accountPage === 'profile') location.replace('/login?redirect=%2Fprofile');
        throw new Error(result?.message || 'Permintaan belum berhasil. Silakan coba kembali.');
      }
      return result;
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('Koneksi terlalu lama. Periksa jaringan lalu coba kembali.');
      if (error instanceof TypeError) throw new Error('Tidak dapat terhubung. Periksa koneksi internet Anda.');
      throw error;
    } finally { clearTimeout(timeout); }
  }
  document.querySelectorAll('[data-reveal]').forEach(button => button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.reveal);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? 'Sembunyi' : 'Lihat';
    button.setAttribute('aria-pressed', String(show));
    button.setAttribute('aria-label', `${show ? 'Sembunyikan' : 'Tampilkan'} ${input.labels[0].textContent.toLowerCase()}`);
  }));
  const loginPanel = document.querySelector('[data-login-panel]');
  const forgotPanel = document.querySelector('[data-forgot-panel]');
  document.querySelector('[data-forgot]')?.addEventListener('click', () => {
    loginPanel.hidden = true; forgotPanel.hidden = false;
    document.getElementById('forgot_email').focus();
  });
  document.querySelector('[data-back-login]')?.addEventListener('click', () => {
    loginPanel.hidden = false; forgotPanel.hidden = true;
    document.getElementById('email').focus();
  });
  const login = document.querySelector('[data-form="login"]');
  if (login) {
    try {
      const email = localStorage.getItem('unifras_remember_email');
      if (email) { login.elements.email.value = email; login.elements.remember.checked = true; }
    } catch { /* Storage can be disabled. */ }
  }
  const reset = document.querySelector('[data-form="reset"]');
  if (reset && !params.get('token')) {
    message(reset, 'Tautan reset tidak lengkap. Buka halaman masuk, lalu pilih “Lupa kata sandi?” untuk meminta tautan baru.', 'error');
    reset.querySelectorAll('input,button').forEach(input => { input.disabled = true; });
  }
  document.querySelectorAll('form[data-form]').forEach(form => {
    const confirm = form.elements.confirm_password;
    if (confirm) {
      const validate = () => confirm.setCustomValidity(confirm.value !== (form.elements.password || form.elements.new_password).value ? 'Kata sandi belum sama.' : '');
      confirm.addEventListener('input', validate);
      (form.elements.password || form.elements.new_password).addEventListener('input', validate);
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (confirm) confirm.setCustomValidity(confirm.value !== (form.elements.password || form.elements.new_password).value ? 'Kata sandi belum sama.' : '');
      if (!form.reportValidity() || form.dataset.busy) return;
      const button = form.querySelector('[type=submit]');
      const label = button.textContent;
      form.dataset.busy = 'true'; button.disabled = true; button.textContent = 'Memproses…';
      form.setAttribute('aria-busy', 'true'); message(form, '');
      const data = Object.fromEntries(new FormData(form));
      let navigating = false;
      try {
        switch (form.dataset.form) {
          case 'login': {
            const result = await api('/api/auth/login', { email: data.email.trim(), password: data.password, redirect: destination });
            try {
              if (form.elements.remember.checked) localStorage.setItem('unifras_remember_email', data.email.trim());
              else localStorage.removeItem('unifras_remember_email');
            } catch { /* Email persistence is optional. */ }
            const target = new URL(safeDestination(result.redirect || destination), location.origin);
            if (result.token && target.origin !== location.origin && target.hostname === 'cell.unifras.com') target.searchParams.set('sso_token', result.token);
            message(form, 'Berhasil masuk. Membuka akun Anda…'); navigating = true; location.assign(target.href); break;
          }
          case 'register': {
            await api('/api/auth/register', { name: data.name.trim(), email: data.email.trim(), phone: data.phone.trim(), password: data.password, terms: form.elements.terms.checked });
            message(form, 'Akun berhasil dibuat. Membuka profil Anda…'); navigating = true; location.assign(destination); break;
          }
          case 'forgot':
            await api('/api/auth/forgot-password', { email: data.forgot_email.trim() });
            message(form, 'Jika email terdaftar, tautan reset akan dikirim. Periksa kotak masuk dan folder spam.'); break;
          case 'reset':
            await api('/api/auth/reset-password', { token: params.get('token'), password: data.password });
            form.reset(); message(form, 'Kata sandi berhasil diperbarui. Anda dapat masuk menggunakan kata sandi baru.');
            form.querySelectorAll('input,button').forEach(input => { input.disabled = true; }); break;
          case 'profile': {
            const result = await api('/api/users/profile', { name: data.name.trim(), phone: data.phone.trim(), ...(picture !== undefined ? { picture } : {}) }, 'PUT');
            if (result.profile) { savedProfile = result.profile; window.UnifrasAccount.renderAvatar(document.querySelector('[data-profile-avatar]'), result.profile); }
            picture = undefined;
            const upload = document.getElementById('picture'); if (upload) upload.value = '';
            document.querySelector('[data-upload-name]').textContent = 'Belum ada foto baru';
            message(form, 'Perubahan profil berhasil disimpan.');
            window.dispatchEvent(new Event('unifras:session-changed')); break;
          }
          case 'security':
            await api('/api/auth/change-password', { new_password: data.new_password, security_code: data.security_code.trim() });
            form.reset(); message(form, 'Kata sandi berhasil diperbarui. Sesi lain pada portal ini perlu masuk kembali.');
            window.dispatchEvent(new Event('unifras:session-changed')); break;
        }
      } catch (error) { message(form, error.message, 'error'); }
      finally {
        delete form.dataset.busy; form.removeAttribute('aria-busy');
        if (!navigating && !(form.dataset.form === 'reset' && form.elements.password.disabled)) button.disabled = false;
        button.textContent = label;
      }
    });
  });
  document.querySelector('[data-send-code]')?.addEventListener('click', async event => {
    const button = event.currentTarget, form = button.closest('form');
    button.disabled = true;
    try {
      await api('/api/auth/send-security-code', {});
      message(form, 'Pengiriman kode dijadwalkan. Periksa email akun dan folder spam.');
      document.getElementById('security_code').focus();
    } catch (error) { message(form, error.message, 'error'); }
    finally { button.disabled = false; }
  });
  const upload = document.getElementById('picture');
  upload?.addEventListener('change', async () => {
    const form = upload.closest('form'), file = upload.files[0];
    if (!file) return;
    picture = undefined;
    if (savedProfile) window.UnifrasAccount.renderAvatar(document.querySelector('[data-profile-avatar]'), savedProfile);
    document.querySelector('[data-upload-name]').textContent = file.name;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      message(form, 'Pilih foto JPG, PNG atau WebP dengan ukuran maksimal 2 MB.', 'error'); upload.value = ''; document.querySelector('[data-upload-name]').textContent = 'Belum ada foto baru'; return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const size = Math.min(bitmap.width, bitmap.height);
      canvas.getContext('2d').drawImage(bitmap, (bitmap.width-size)/2, (bitmap.height-size)/2, size, size, 0, 0, 256, 256);
      bitmap.close(); picture = canvas.toDataURL('image/webp', .85);
      window.UnifrasAccount.renderAvatar(document.querySelector('[data-profile-avatar]'), { picture });
      message(form, 'Pratinjau foto diperbarui. Pilih “Simpan perubahan” untuk menyimpannya.');
    } catch { picture = undefined; message(form, 'Foto tidak dapat dibaca. Coba file lain.', 'error'); upload.value = ''; document.querySelector('[data-upload-name]').textContent = 'Belum ada foto baru'; }
  });
  if (page.dataset.accountPage === 'profile') {
    const loading = document.querySelector('[data-profile-loading]');
    api('/api/users/profile', null, 'GET').then(result => {
      if (!result.profile) { location.replace('/login?redirect=%2Fprofile'); return; }
      savedProfile = result.profile;
      const form = document.querySelector('[data-form="profile"]');
      for (const name of ['name','email','phone']) form.elements[name].value = result.profile[name] || '';
      window.UnifrasAccount.renderAvatar(document.querySelector('[data-profile-avatar]'), result.profile);
      loading.hidden = true; document.querySelector('[data-profile-content]').hidden = false;
    }).catch(error => {
      loading.textContent = error.message;
      loading.dataset.kind = 'error';
      const retry = document.createElement('button'); retry.className = 'link-button'; retry.textContent = 'Muat ulang';
      retry.addEventListener('click', () => location.reload()); loading.append(document.createElement('br'),retry);
    });
  }
})();
