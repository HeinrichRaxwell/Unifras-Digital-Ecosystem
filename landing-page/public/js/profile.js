/* UNIFRAS Account Profile Controller (100% CSP Compliant) */
document.addEventListener('DOMContentLoaded', async () => {
  const globalAlert = document.getElementById('profile-global-alert');
  const nameEl = document.getElementById('user-name');
  const emailEl = document.getElementById('user-email');
  const avatarBox = document.getElementById('user-avatar-box');
  const initialEl = document.getElementById('user-initial');
  const inputAvatarFile = document.getElementById('input-avatar-file');

  const formProfile = document.getElementById('form-edit-profile');
  const inputName = document.getElementById('input-profile-name');
  const inputPhone = document.getElementById('input-profile-phone');
  const btnSaveProfile = document.getElementById('btn-save-profile');

  const formChangePwd = document.getElementById('form-change-password');
  const inputNewPwd = document.getElementById('input-new-password');
  const inputCode = document.getElementById('input-security-code');
  const btnRequestCode = document.getElementById('btn-request-code');
  const btnSubmitPwd = document.getElementById('btn-submit-change-pwd');

  function showAlert(msg, type = 'success') {
    if (!globalAlert) return;
    globalAlert.textContent = msg;
    globalAlert.className = 'p-3 rounded-2xl text-xs font-medium text-center transition-all block mb-4 ' +
      (type === 'error'
        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30');
    globalAlert.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderUser(u) {
    if (!u) return;
    if (nameEl) nameEl.textContent = u.name || 'Pengguna UNIFRAS';
    if (emailEl) emailEl.textContent = u.email || '-';

    if (inputName && !inputName.value) inputName.value = u.name || '';
    if (inputPhone && !inputPhone.value && u.phone) inputPhone.value = u.phone;

    const initial = ((u.name || u.email || 'U')[0]).toUpperCase();
    if (u.picture && avatarBox) {
      avatarBox.innerHTML = `<img src="${u.picture}" alt="" class="size-full object-cover">`;
    } else if (initialEl) {
      avatarBox.innerHTML = `<span id="user-initial">${initial}</span>`;
    }
  }

  // 1. Load Initial User Data from Cookie or API
  let currentUser = null;
  try {
    const match = document.cookie.match(/(^|;)\s*unifras_user=([^;]+)/);
    if (match) {
      currentUser = JSON.parse(decodeURIComponent(match[2]));
      renderUser(currentUser);
    }
  } catch {}

  // Fetch full details from /api/users/profile
  try {
    const res = await fetch('/api/users/profile');
    const data = await res.json();
    if (data.success && data.profile) {
      currentUser = data.profile;
      renderUser(currentUser);
    } else if (!currentUser) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.href);
      return;
    }
  } catch {
    if (!currentUser) {
      window.location.href = '/login';
      return;
    }
  }

  // 2. Avatar Image Upload Handler
  if (inputAvatarFile) {
    inputAvatarFile.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showAlert('Harap pilih file gambar (JPG, PNG, atau WebP).', 'error');
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        showAlert('Ukuran gambar maksimal 2 MB.', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        const base64Image = reader.result;
        try {
          showAlert('Mengunggah foto profil...', 'success');
          const res = await fetch('/api/users/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ picture: base64Image })
          });
          const data = await res.json();
          if (res.ok && data.success) {
            currentUser.picture = base64Image;
            renderUser(currentUser);
            showAlert('Foto profil berhasil diperbarui!', 'success');
          } else {
            showAlert(data.message || 'Gagal mengunggah foto profil.', 'error');
          }
        } catch (err) {
          showAlert('Kendala jaringan saat menyimpan foto: ' + err.message, 'error');
        }
      };
      reader.readAsDataURL(file);
    });
  }

  // 3. Edit Profile (Name & Phone)
  if (formProfile) {
    formProfile.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = inputName.value.trim();
      const phone = inputPhone.value.trim();

      if (!name) {
        showAlert('Nama tampilan wajib diisi.', 'error');
        return;
      }

      btnSaveProfile.disabled = true;
      btnSaveProfile.innerText = 'MENYIMPAN...';

      try {
        const res = await fetch('/api/users/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, phone })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          currentUser.name = name;
          currentUser.phone = phone;
          renderUser(currentUser);

          // Sinkronisasi ke draft UnifrasCell jika nomor telepon diubah
          if (phone) {
            try {
              localStorage.setItem('unifras_user_phone', phone);
            } catch {}
          }

          showAlert('Data profil berhasil disimpan.', 'success');
        } else {
          showAlert(data.message || 'Gagal menyimpan perubahan.', 'error');
        }
      } catch (err) {
        showAlert('Gagal terhubung ke server: ' + err.message, 'error');
      } finally {
        btnSaveProfile.disabled = false;
        btnSaveProfile.innerText = 'SIMPAN PERUBAHAN';
      }
    });
  }

  // 4. Request Security Code to Email
  if (btnRequestCode) {
    btnRequestCode.addEventListener('click', async () => {
      btnRequestCode.disabled = true;
      btnRequestCode.innerText = 'Mengirim...';

      try {
        const res = await fetch('/api/auth/send-security-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const data = await res.json();

        if (res.ok && data.success) {
          showAlert(data.message, 'success');
          // Auto-fill dev code jika mode lokal development
          if (data.dev_code && inputCode) {
            inputCode.value = data.dev_code;
          }
          btnRequestCode.innerText = 'Kode Terkirim ✓';
          setTimeout(() => {
            btnRequestCode.disabled = false;
            btnRequestCode.innerText = 'Kirim Ulang Kode';
          }, 30000);
        } else {
          showAlert(data.message || 'Gagal mengirim kode keamanan.', 'error');
          btnRequestCode.disabled = false;
          btnRequestCode.innerText = 'Kirim Kode ke Email';
        }
      } catch (err) {
        showAlert('Kendala jaringan: ' + err.message, 'error');
        btnRequestCode.disabled = false;
        btnRequestCode.innerText = 'Kirim Kode ke Email';
      }
    });
  }

  // 5. Change Password Handler
  if (formChangePwd) {
    formChangePwd.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPassword = inputNewPwd.value;
      const securityCode = inputCode.value.trim();

      if (!newPassword || newPassword.length < 8) {
        showAlert('Kata sandi baru minimal 8 karakter.', 'error');
        return;
      }

      if (!securityCode || securityCode.length !== 6) {
        showAlert('Harap masukkan 6 digit kode keamanan yang dikirim ke email.', 'error');
        return;
      }

      btnSubmitPwd.disabled = true;
      btnSubmitPwd.innerText = 'MEMVERIFIKASI...';

      try {
        const res = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ new_password: newPassword, security_code: securityCode })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          showAlert(data.message || 'Kata sandi berhasil diperbarui!', 'success');
          inputNewPwd.value = '';
          inputCode.value = '';
        } else {
          showAlert(data.message || 'Gagal memperbarui kata sandi.', 'error');
        }
      } catch (err) {
        showAlert('Kendala jaringan: ' + err.message, 'error');
      } finally {
        btnSubmitPwd.disabled = false;
        btnSubmitPwd.innerText = 'KONFIRMASI GANTI KATA SANDI';
      }
    });
  }

  // 6. Production Domain Sync
  if (window.location.hostname.endsWith('unifras.com')) {
    const linkCellNav = document.getElementById('link-cell-nav');
    const linkCellCard = document.getElementById('link-cell-card');
    if (linkCellNav) linkCellNav.href = 'https://cell.unifras.com';
    if (linkCellCard) linkCellCard.href = 'https://cell.unifras.com';
  }
});
