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
     1. Real-Time Panda Eye Tracking Physics (Geometry & Caret-Aware)
     ============================================================ */
  const pupils = document.getElementById('panda-pupils');

  const updatePandaGaze = (input) => {
    if (!input || !pupils || body.classList.contains('is-covering')) return;

    const pandaSvg = document.getElementById('panda-svg');
    if (!pandaSvg) return;

    const pandaRect = pandaSvg.getBoundingClientRect();
    const pandaCenterX = pandaRect.left + pandaRect.width / 2;
    const pandaCenterY = pandaRect.top + pandaRect.height / 2;

    const inputRect = input.getBoundingClientRect();
    const val = input.value || '';
    const caretPos = typeof input.selectionEnd === 'number' ? input.selectionEnd : val.length;

    // Normalizing across standard email length ~ 26 chars
    const maxChars = 26;
    const charRatio = Math.max(0, Math.min(1, caretPos / maxChars));

    // Input has an icon at the left with width ~44px
    const caretPixelX = inputRect.left + 44 + charRatio * Math.max(20, inputRect.width - 60);
    const caretPixelY = inputRect.top + inputRect.height / 2;

    const dx = caretPixelX - pandaCenterX;
    const dy = caretPixelY - pandaCenterY;

    const angle = Math.atan2(dy, dx);
    const maxOffset = 4.8;

    const pupilX = Math.cos(angle) * maxOffset;
    const pupilY = Math.max(3.0, Math.sin(angle) * maxOffset);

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
     4. Google SSO Button
     ============================================================ */
  const googleBtn = document.getElementById('btn-oauth-google');
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      window.location.href = '/api/auth/google';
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
          showAlert('Berhasil masuk. Mengalihkan ke layanan...', 'success');
          setTimeout(() => {
            window.location.href = data.redirect || 'http://cell.localhost:3010';
          }, 800);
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
