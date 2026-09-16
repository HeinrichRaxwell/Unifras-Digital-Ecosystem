/* Interactive Panda Animation & Registration Controller (100% CSP Compliant) */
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

  /* ============================================================
     1. Real-Time Panda Eye Tracking Physics (Letter-by-Letter)
     ============================================================ */
  const pupils = document.getElementById('panda-pupils');

  const updatePandaGaze = (input) => {
    if (!input || !pupils || body.classList.contains('is-covering')) return;

    const val = input.value || '';
    const caretPos = typeof input.selectionEnd === 'number' ? input.selectionEnd : val.length;

    // Normalizing across standard field length ~ 26 chars
    const maxChars = 26;
    const progress = Math.max(0, Math.min(1, caretPos / maxChars));

    // Horizontal movement: -4.5px (left) to +4.5px (right)
    const pupilX = (progress - 0.5) * 9.0;

    // Downward gaze: Y offset between 3.6px and 4.6px
    const pupilY = 3.6 + Math.sin(progress * Math.PI) * 1.0;

    pupils.style.transform = `translate(${pupilX.toFixed(2)}px, ${pupilY.toFixed(2)}px)`;
  };

  const resetPandaGaze = () => {
    if (pupils && !body.classList.contains('is-covering')) {
      pupils.style.transform = 'translate(0px, 0px)';
    }
  };

  // When non-password fields are focused, track every typed letter!
  [nameInput, emailInput, phoneInput].forEach((inp) => {
    if (!inp) return;
    ['input', 'keyup', 'keydown', 'click', 'focus'].forEach((evt) => {
      inp.addEventListener(evt, () => updatePandaGaze(inp));
    });
    inp.addEventListener('blur', () => {
      setTimeout(() => {
        const active = document.activeElement;
        if (active !== nameInput && active !== emailInput && active !== phoneInput) {
          resetPandaGaze();
        }
      }, 50);
    });
  });

  // Eye-cover animation when either password field is focused
  const coverEyes = () => {
    body.classList.add('is-covering');
    if (pupils) pupils.style.transform = 'translate(0px, 0px)';
  };

  const uncoverEyes = () => {
    body.classList.remove('is-covering');
    resetPandaGaze();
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

  // Password visibility toggle
  if (toggleBtn && pwdInput) {
    toggleBtn.addEventListener('click', () => {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
      if (pwdConfirmInput) pwdConfirmInput.type = pwdInput.type;
      if (isPwd) {
        uncoverEyes();
        updatePandaGaze(emailInput);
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
        submitBtn.innerText = 'MENDAFTAR...';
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
