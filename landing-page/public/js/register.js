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

    // Normalizing across standard field length ~ 24 chars
    const maxChars = 24;
    const charRatio = Math.max(0, Math.min(1, caretPos / maxChars));

    // Input has an icon at the left with width ~42px
    const caretPixelX = inputRect.left + 42 + charRatio * Math.max(20, inputRect.width - 55);
    const caretPixelY = inputRect.top + inputRect.height / 2;

    // Vector from panda center to the exact caret position
    const dx = caretPixelX - pandaCenterX;
    const dy = caretPixelY - pandaCenterY;

    // Angle of gaze
    const angle = Math.atan2(dy, dx);
    const maxOffset = 4.8;

    // Pupil movement: X follows the direction (-4.8px left to +4.8px right)
    const pupilX = Math.cos(angle) * maxOffset;
    // Y offset: looks down at the field (between 3.0px and 4.8px)
    const pupilY = Math.max(3.0, Math.sin(angle) * maxOffset);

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
        updatePandaGaze(pwdInput);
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
