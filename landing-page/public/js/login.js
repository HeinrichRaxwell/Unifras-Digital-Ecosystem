/* Interactive Panda Animation & Auth Controller for Login Page (100% CSP Compliant) */
document.addEventListener('DOMContentLoaded', () => {
  const emailInput = document.getElementById('email');
  const pwdInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-pwd');
  const body = document.body;

  // When password is focused, cover eyes!
  if (pwdInput) {
    pwdInput.addEventListener('focus', () => {
      body.classList.remove('is-looking-down', 'is-looking-left', 'is-looking-right');
      body.classList.add('is-covering');
    });
    pwdInput.addEventListener('blur', () => {
      body.classList.remove('is-covering');
    });
  }

  // When email is focused, panda looks down at the field!
  if (emailInput) {
    emailInput.addEventListener('focus', () => {
      body.classList.remove('is-covering');
      body.classList.add('is-looking-down');
    });
    emailInput.addEventListener('input', (e) => {
      const len = e.target.value.length;
      body.classList.remove('is-looking-left', 'is-looking-right');
      if (len < 8) {
        body.classList.add('is-looking-left');
      } else if (len > 18) {
        body.classList.add('is-looking-right');
      }
    });
    emailInput.addEventListener('blur', () => {
      body.classList.remove('is-looking-down', 'is-looking-left', 'is-looking-right');
    });
  }

  // Password toggle
  if (toggleBtn && pwdInput) {
    toggleBtn.addEventListener('click', () => {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
      if (isPwd) {
        body.classList.remove('is-covering');
        body.classList.add('is-looking-down');
      } else {
        body.classList.add('is-covering');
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

  // Submit handler
  const form = document.getElementById('form-login');
  const alertBox = document.getElementById('auth-alert');
  const btnSubmit = document.getElementById('btn-submit');
  const btnText = document.getElementById('btn-text');
  const btnSpinner = document.getElementById('btn-spinner');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.classList.add('hidden');

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || !password) {
        alertBox.textContent = 'Harap lengkapi email dan password Anda.';
        alertBox.className = 'mb-2.5 p-2 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200 block text-center';
        return;
      }

      btnSubmit.disabled = true;
      btnText.textContent = 'SIGNING IN...';
      btnSpinner.classList.remove('hidden');

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          alertBox.textContent = 'Berhasil masuk. Mengalihkan...';
          alertBox.className = 'mb-2.5 p-2 rounded-full text-xs font-medium bg-green-50 text-green-600 border border-green-200 block text-center';
          setTimeout(() => {
            window.location.href = data.redirect || 'http://cell.localhost:3010';
          }, 800);
        } else {
          alertBox.textContent = data.message || 'Kombinasi email atau password tidak cocok.';
          alertBox.className = 'mb-2.5 p-2 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200 block text-center';
        }
      } catch (err) {
        alertBox.textContent = 'Layanan autentikasi pusat offline. Mode pratinjau aktif.';
        alertBox.className = 'mb-2.5 p-2 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 block text-center';
      } finally {
        btnSubmit.disabled = false;
        btnText.textContent = 'SIGN IN';
        btnSpinner.classList.add('hidden');
      }
    });
  }
});
