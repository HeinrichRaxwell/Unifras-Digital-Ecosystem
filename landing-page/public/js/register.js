/* Interactive Nailong Animation & Registration Controller (100% CSP Compliant) */
document.addEventListener('DOMContentLoaded', () => {
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const pwdInput = document.getElementById('password');
  const pwdConfirmInput = document.getElementById('password-confirm');
  const toggleBtn = document.getElementById('toggle-pwd');
  const form = document.getElementById('form-register');
  const alertEl = document.getElementById('auth-alert');
  const submitBtn = document.getElementById('btn-submit');
  const body = document.body;

  // Eye-cover animation when either password field is focused
  const coverEyes = () => {
    body.classList.remove('is-looking-down', 'is-looking-left', 'is-looking-right');
    body.classList.add('is-covering');
  };

  const uncoverEyes = () => {
    body.classList.remove('is-covering');
  };

  if (pwdInput) {
    pwdInput.addEventListener('focus', coverEyes);
    pwdInput.addEventListener('blur', () => {
      if (document.activeElement !== pwdConfirmInput) uncoverEyes();
    });
  }

  if (pwdConfirmInput) {
    pwdConfirmInput.addEventListener('focus', coverEyes);
    pwdConfirmInput.addEventListener('blur', () => {
      if (document.activeElement !== pwdInput) uncoverEyes();
    });
  }

  // Look down when typing name, email, or phone
  [nameInput, emailInput, phoneInput].forEach((inp) => {
    if (!inp) return;
    inp.addEventListener('focus', () => {
      uncoverEyes();
      body.classList.add('is-looking-down');
    });
    inp.addEventListener('blur', () => {
      body.classList.remove('is-looking-down', 'is-looking-left', 'is-looking-right');
    });
    inp.addEventListener('input', (e) => {
      const len = e.target.value.length;
      body.classList.remove('is-looking-left', 'is-looking-right');
      if (len < 6) {
        body.classList.add('is-looking-left');
      } else if (len > 14) {
        body.classList.add('is-looking-right');
      }
    });
  });

  // Password visibility toggle
  if (toggleBtn && pwdInput) {
    toggleBtn.addEventListener('click', () => {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
      if (pwdConfirmInput) pwdConfirmInput.type = pwdInput.type;
      if (isPwd) {
        uncoverEyes();
        body.classList.add('is-looking-down');
      } else {
        coverEyes();
      }
    });
  }

  // Google SSO Click
  const googleBtn = document.getElementById('btn-oauth-google');
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      window.location.href = '/api/auth/google';
    });
  }

  // Form submission handler
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const password = pwdInput ? pwdInput.value : '';
      const confirm = pwdConfirmInput ? pwdConfirmInput.value : '';

      if (password !== confirm) {
        showAlert('Konfirmasi kata sandi tidak cocok.', 'error');
        if (pwdConfirmInput) pwdConfirmInput.focus();
        return;
      }

      const terms = document.getElementById('terms');
      if (terms && !terms.checked) {
        showAlert('Anda harus menyetujui Syarat dan Ketentuan layanan.', 'error');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Mendaftar...';
      }

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          showAlert('Pendaftaran berhasil! Mengalihkan ke login...', 'success');
          setTimeout(() => {
            window.location.href = '/login?registered=true';
          }, 1200);
        } else {
          showAlert(data.message || 'Pendaftaran gagal, silakan coba lagi.', 'error');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = 'DAFTAR SEKARANG';
          }
        }
      } catch (err) {
        showAlert('Terjadi kendala jaringan. Silakan periksa koneksi Anda.', 'error');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerText = 'DAFTAR SEKARANG';
        }
      }
    });
  }

  function showAlert(msg, type) {
    if (!alertEl) return;
    alertEl.textContent = msg;
    alertEl.className = 'mb-2.5 p-2 rounded-full text-xs font-medium text-center ' +
      (type === 'error' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30');
    alertEl.classList.remove('hidden');
  }
});
