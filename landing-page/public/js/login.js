/* Interactive Panda Animation, Remember Me & Auth Controller for Login Page (100% CSP Compliant) */
document.addEventListener('DOMContentLoaded', () => {
  const emailInput = document.getElementById('email');
  const pwdInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-pwd');
  const rememberCheckbox = document.getElementById('remember');
  const form = document.getElementById('form-login');
  const alertBox = document.getElementById('auth-alert');
  const btnSubmit = document.getElementById('btn-submit');
  const body = document.body;

  /* ============================================================
     1. Real-Time Panda Eye Tracking (Calm, Natural & Caret-Aware)
     ============================================================ */
  const pupils = document.getElementById('panda-pupils');

  const updatePandaGaze = (input) => {
    if (!input || !pupils || body.classList.contains('is-covering')) return;

    const val = input.value || '';
    const caret = typeof input.selectionEnd === 'number' ? input.selectionEnd : val.length;

    // Full-width centered email: scans gently from -1.8px to +1.8px
    const maxChars = 26;
    const ratio = Math.max(0, Math.min(1, caret / maxChars));
    const pupilX = -1.8 + (ratio * 3.6);
    const pupilY = 2.0; // Steady natural downward gaze

    pupils.style.transform = `translate(${pupilX.toFixed(2)}px, ${pupilY.toFixed(2)}px)`;
  };

  const resetPandaGaze = () => {
    if (pupils && !body.classList.contains('is-covering')) {
      pupils.style.transform = 'translate(0px, 0px)';
    }
  };

  // When email is focused, follow every typed letter in real time!
  if (emailInput) {
    ['input', 'keyup', 'keydown', 'click', 'focus'].forEach((evt) => {
      emailInput.addEventListener(evt, () => updatePandaGaze(emailInput));
    });
    emailInput.addEventListener('blur', () => {
      setTimeout(() => {
        if (document.activeElement !== emailInput) resetPandaGaze();
      }, 50);
    });
  }

  // When password is focused, cover eyes!
  if (pwdInput) {
    pwdInput.addEventListener('focus', () => {
      body.classList.add('is-covering');
      if (pupils) pupils.style.transform = 'translate(0px, 0px)';
    });
    pwdInput.addEventListener('blur', () => {
      body.classList.remove('is-covering');
      resetPandaGaze();
    });
  }

  // Password toggle
  if (toggleBtn && pwdInput) {
    toggleBtn.addEventListener('click', () => {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
      if (isPwd) {
        body.classList.remove('is-covering');
        updatePandaGaze(emailInput);
      } else {
        body.classList.add('is-covering');
      }
    });
  }

  /* ============================================================
     2. Fitur "Ingat Saya" (Persistent Remember Me via LocalStorage)
     ============================================================ */
  const REMEMBER_KEY = 'unifras_remember_email';
  const savedEmail = localStorage.getItem(REMEMBER_KEY);

  if (savedEmail && emailInput && rememberCheckbox) {
    emailInput.value = savedEmail;
    rememberCheckbox.checked = true;
    updatePandaGaze(emailInput);
  }

  if (rememberCheckbox) {
    rememberCheckbox.addEventListener('change', () => {
      if (!rememberCheckbox.checked) {
        localStorage.removeItem(REMEMBER_KEY);
      } else if (emailInput && emailInput.value.trim()) {
        localStorage.setItem(REMEMBER_KEY, emailInput.value.trim());
      }
    });
  }

  /* ============================================================
     3. Alur "Lupa Sandi" (Interactive Modal Dialog Flow)
     ============================================================ */
  const linkForgot = document.getElementById('link-forgot-pwd');
  const modalForgot = document.getElementById('modal-forgot-pwd');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const formForgot = document.getElementById('form-forgot-pwd');
  const forgotEmailInput = document.getElementById('forgot-email');
  const modalAlert = document.getElementById('modal-alert');
  const btnSubmitForgot = document.getElementById('btn-submit-forgot');

  const openModal = () => {
    if (modalForgot) {
      modalForgot.classList.remove('hidden');
      if (forgotEmailInput) {
        forgotEmailInput.value = emailInput ? emailInput.value.trim() : '';
        forgotEmailInput.focus();
      }
    }
  };

  const closeModal = () => {
    if (modalForgot) modalForgot.classList.add('hidden');
    if (modalAlert) modalAlert.classList.add('hidden');
  };

  if (linkForgot) linkForgot.addEventListener('click', openModal);
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
  if (modalForgot) {
    modalForgot.addEventListener('click', (e) => {
      if (e.target === modalForgot) closeModal();
    });
  }

  if (formForgot) {
    formForgot.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = forgotEmailInput ? forgotEmailInput.value.trim() : '';
      if (!email || !email.includes('@')) {
        showModalAlert('Harap masukkan alamat email yang valid.', 'error');
        return;
      }

      if (btnSubmitForgot) {
        btnSubmitForgot.disabled = true;
        btnSubmitForgot.innerText = 'Mengirim Permintaan...';
      }

      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          showModalAlert(
            data.message || 'Tautan pemulihan kata sandi telah berhasil dikirim ke email Anda.',
            'success'
          );
          if (forgotEmailInput) forgotEmailInput.value = '';
          setTimeout(() => {
            closeModal();
          }, 3500);
        } else {
          showModalAlert(
            data.message || 'Alamat email tidak terdaftar di UNIFRAS. Pastikan email Anda sudah benar.',
            'error'
          );
        }
      } catch (err) {
        showModalAlert('Gagal terhubung ke layanan autentikasi. Silakan periksa koneksi Anda.', 'error');
      } finally {
        if (btnSubmitForgot) {
          btnSubmitForgot.disabled = false;
          btnSubmitForgot.innerText = 'KIRIM TAUTAN PEMULIHAN';
        }
      }
    });
  }

  function showModalAlert(msg, type) {
    if (!modalAlert) return;
    modalAlert.textContent = msg;
    modalAlert.className = 'mb-3 p-2.5 rounded-xl text-xs font-medium text-center ' +
      (type === 'error' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30');
    modalAlert.classList.remove('hidden');
  }

  /* ============================================================
     4. Google SSO Button & Redirect Preservation
     ============================================================ */
  const urlParams = new URLSearchParams(window.location.search);
  const redirectParam = urlParams.get('redirect');

  // Propagasi parameter redirect ke link pendaftaran agar tujuan tidak hilang
  if (redirectParam) {
    const regLink = document.querySelector('a[href="/register"]');
    if (regLink) regLink.href = `/register?redirect=${encodeURIComponent(redirectParam)}`;
  }

  const googleBtn = document.getElementById('btn-oauth-google');
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      const target = redirectParam
        ? `/api/auth/google?redirect=${encodeURIComponent(redirectParam)}`
        : '/api/auth/google';
      window.location.href = target;
    });
  }

  /* ============================================================
     5. Form Submission Handler
     ============================================================ */
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (alertBox) alertBox.classList.add('hidden');

      const email = emailInput ? emailInput.value.trim() : '';
      const password = pwdInput ? pwdInput.value : '';

      if (!email || !password) {
        showAlert('Harap lengkapi email dan kata sandi Anda.', 'error');
        return;
      }

      // Save to localStorage if Remember Me is checked
      if (rememberCheckbox && rememberCheckbox.checked) {
        localStorage.setItem(REMEMBER_KEY, email);
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerText = 'MEMPROSES...';
      }

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          if (data.token) {
            try { localStorage.setItem('unifras_sso_token', data.token); } catch {}
            // Handshake proaktif ke domain cell secara diam-diam
            const targets = ['http://cell.localhost/api/sso/handshake', 'http://localhost:3010/api/sso/handshake'];
            targets.forEach(url => {
              fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sso_token: data.token })
              }).catch(() => {});
            });
          }
          showAlert('Berhasil masuk. Mengalihkan...', 'success');
          // Kembalikan ke redirect asal; sso_token hanya untuk host lain (cell), bukan tautan internal
          let dest = redirectParam || data.redirect || '/';
          if (data.token && dest.startsWith('http')) {
            try {
              if (new URL(dest).host !== window.location.host) {
                const sep = dest.includes('?') ? '&' : '?';
                dest = `${dest}${sep}sso_token=${encodeURIComponent(data.token)}`;
              }
            } catch {}
          }
          setTimeout(() => {
            window.location.href = dest;
          }, 600);
        } else {
          showAlert(data.message || 'Kombinasi email atau kata sandi tidak cocok.', 'error');
        }
      } catch (err) {
        showAlert('Layanan autentikasi pusat offline. Silakan coba lagi nanti.', 'error');
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerText = 'MASUK SEKARANG';
        }
      }
    });
  }

  function showAlert(msg, type) {
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.className = 'mb-2.5 p-2 rounded-full text-xs font-medium text-center ' +
      (type === 'error' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30');
    alertBox.classList.remove('hidden');
  }
});
