/* Halaman /reset-sandi: baca token dari URL, validasi sisi klien, kirim sandi baru. */
(function () {
  'use strict';

  const form = document.getElementById('form-reset');
  const alertBox = document.getElementById('reset-alert');
  const desc = document.getElementById('reset-desc');
  const successBox = document.getElementById('reset-success');
  const btn = document.getElementById('btn-reset');

  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';

  function showAlert(msg, type) {
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.classList.remove('hidden');
    alertBox.style.backgroundColor = type === 'error' ? 'rgba(220,38,38,0.15)' : 'rgba(18,128,92,0.15)';
    alertBox.style.color = type === 'error' ? '#FCA5A5' : '#6EE7B7';
  }

  if (!token) {
    desc.textContent = 'Tautan tidak valid. Pastikan Anda membuka tautan lengkap dari email.';
    showAlert('Tautan reset tidak ditemukan.', 'error');
    return;
  }

  form.classList.remove('hidden');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const pwd1 = document.getElementById('pwd1').value;
    const pwd2 = document.getElementById('pwd2').value;

    if (pwd1.length < 8) {
      showAlert('Kata sandi minimal 8 karakter.', 'error');
      return;
    }
    if (pwd1 !== pwd2) {
      showAlert('Kedua kata sandi tidak cocok.', 'error');
      return;
    }

    btn.disabled = true;
    btn.innerText = 'MENYIMPAN...';

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: pwd1 }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        form.classList.add('hidden');
        desc.classList.add('hidden');
        successBox.classList.remove('hidden');
      } else {
        showAlert(data.message || 'Gagal menyimpan kata sandi.', 'error');
        btn.disabled = false;
        btn.innerText = 'SIMPAN KATA SANDI';
      }
    } catch (err) {
      showAlert('Gagal menghubungi server. Coba lagi.', 'error');
      btn.disabled = false;
      btn.innerText = 'SIMPAN KATA SANDI';
    }
  });
})();
