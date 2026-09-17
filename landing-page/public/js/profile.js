/* UNIFRAS Account Profile Controller (100% CSP Compliant) */
document.addEventListener('DOMContentLoaded', async () => {
  const renderUser = (u) => {
    if (!u) return;
    const nameEl = document.getElementById('user-name');
    const emailEl = document.getElementById('user-email');
    const avatarBox = document.getElementById('user-avatar-box');
    const initialEl = document.getElementById('user-initial');

    if (nameEl) nameEl.textContent = u.name || 'Pengguna UNIFRAS';
    if (emailEl) emailEl.textContent = u.email || '-';

    const initial = ((u.name || u.email || 'U')[0]).toUpperCase();
    if (u.picture && avatarBox) {
      avatarBox.innerHTML = `<img src="${u.picture}" alt="" class="size-full object-cover">`;
    } else if (initialEl) {
      initialEl.textContent = initial;
    }
  };

  let user = null;
  try {
    const match = document.cookie.match(/(^|;)\s*unifras_user=([^;]+)/);
    if (match) {
      user = JSON.parse(decodeURIComponent(match[2]));
      renderUser(user);
    }
  } catch {}

  // Verifikasi sesi terkini ke endpoint /api/auth/me
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.authenticated && data.user) {
      user = data.user;
      renderUser(user);
    } else if (!user) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.href);
      return;
    }
  } catch {
    if (!user) {
      window.location.href = '/login';
      return;
    }
  }

  // Selaraskan link UnifrasCell jika di production
  if (window.location.hostname.endsWith('unifras.com')) {
    const linkCellNav = document.getElementById('link-cell-nav');
    const linkCellCard = document.getElementById('link-cell-card');
    if (linkCellNav) linkCellNav.href = 'https://cell.unifras.com';
    if (linkCellCard) linkCellCard.href = 'https://cell.unifras.com';
  }
});
