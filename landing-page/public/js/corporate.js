/* Corporate navigation and portfolio exploration. No commercial state changes. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  // Discourage direct image saving without disabling normal text selection,
  // keyboard navigation, or links elsewhere. Public browser assets remain retrievable.
  const mediaSelector = '[data-protected-media],.company-brand,.directory-identity,.brand-art,.business-identity';
  document.querySelectorAll(mediaSelector).forEach(element => {
    element.querySelectorAll('img').forEach(img => { img.draggable = false; });
  });
  document.addEventListener('contextmenu', event => {
    if (event.target.closest(mediaSelector)) event.preventDefault();
  });
  document.addEventListener('dragstart', event => {
    if (event.target.closest(mediaSelector)) event.preventDefault();
  });
  // Observe one threshold instead of running layout work on every scroll event.
  const header = document.querySelector('.company-header');
  const businessToggle = document.getElementById('business-toggle');
  const businessMenu = document.getElementById('business-menu');
  function closeBusiness(focus = false) {
    if (!businessToggle || !businessMenu) return;
    businessToggle.setAttribute('aria-expanded', 'false');
    businessMenu.hidden = true;
    if (focus) businessToggle.focus();
  }
  businessToggle?.addEventListener('click', () => {
    const open = businessMenu.hidden;
    closeMenu(); closeAccount();
    businessMenu.hidden = !open;
    businessToggle.setAttribute('aria-expanded', String(open));
    if (open) businessMenu.querySelector('a')?.focus();
  });
  document.addEventListener('click', event => {
    if (!businessMenu?.contains(event.target) && !businessToggle?.contains(event.target)) closeBusiness();
    if (businessMenu?.contains(event.target) && event.target.closest('a')) closeBusiness();
  });
  document.addEventListener('focusin', event => {
    if (!businessMenu?.contains(event.target) && !businessToggle?.contains(event.target)) closeBusiness();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && businessMenu && !businessMenu.hidden) closeBusiness(true);
  });
  window.matchMedia('(max-width:960px)').addEventListener('change', event => { if (event.matches) closeBusiness(); });
  if (header && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('span');
    sentinel.className = 'scroll-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    document.body.prepend(sentinel);
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-condensed', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(sentinel);
  }
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('company-menu');
  function closeMenu(returnFocus = false) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka navigasi');
    menu.hidden = true;
    document.body.classList.remove('menu-open');
    if (returnFocus) toggle.focus();
  }
  toggle?.addEventListener('click', () => {
    closeBusiness();
    closeAccount();
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  });
  menu?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (toggle?.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') closeMenu(true);
    if (event.key === 'Tab') {
      const links = [toggle, ...menu.querySelectorAll('a[href]')];
      const index = links.indexOf(document.activeElement);
      if (event.shiftKey && index === 0) { event.preventDefault(); links.at(-1).focus(); }
      if (!event.shiftKey && index === links.length - 1) { event.preventDefault(); toggle.focus(); }
    }
  });
  window.matchMedia('(min-width:961px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  const rows = [...document.querySelectorAll('.portfolio-row[data-sector]')];
  const filters = [...document.querySelectorAll('[data-portfolio-filter]')];
  filters.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.portfolioFilter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    rows.forEach(row => {
      row.hidden = selected !== 'all' && row.dataset.sector !== selected;
      if (!row.hidden) count++;
    });
    const countElement = document.getElementById('portfolio-count');
    if (countElement) countElement.textContent = `${count} inisiatif · ${(button.dataset.filterLabel || button.textContent).trim().toLowerCase()}`;
  }));

  document.querySelectorAll('[data-copy-email]').forEach(button => button.addEventListener('click', async () => {
    const address = button.dataset.copyEmail;
    const notice = document.querySelector('.contact-feedback');
    let copied = false;
    try { await navigator.clipboard.writeText(address); copied = true; }
    catch {
      const input = document.createElement('textarea');
      input.className = 'copy-buffer'; input.value = address;
      document.body.appendChild(input); input.select();
      try { copied = document.execCommand('copy'); } catch { /* Honest failure below. */ }
      input.remove(); button.focus();
    }
    if (notice) notice.textContent = copied ? `Alamat ${address} berhasil disalin.` : `Belum bisa menyalin otomatis. Salin alamat ini: ${address}`;
    if (copied) { button.textContent = 'Alamat tersalin'; window.setTimeout(() => { button.textContent = 'Salin alamat email'; }, 2200); }
  }));

  const contactPage = document.querySelector('.contact-page');
  const topic = new URLSearchParams(location.search).get('topic');
  if (contactPage && topic && (contactPage.dataset.portfolioTopics || '').split('|').includes(topic)) {
    const intro = contactPage.querySelector('.contact-intro');
    if (intro) intro.textContent = `Ingin membicarakan ${topic}? Pilih kanal yang sesuai untuk gagasan kerja sama atau pertanyaan produk Anda.`;
    contactPage.querySelectorAll('.contact-email').forEach((link, index) => {
      const address = new URL(link.href).pathname;
      const purpose = ['Kerja sama', 'Bantuan produk', 'Informasi perusahaan'][index] || 'Pertanyaan';
      link.href = `mailto:${address}?subject=${encodeURIComponent(purpose + ': ' + topic)}`;
    });
  }

  const accountToggle = document.getElementById('account-toggle');
  const accountMenu = document.getElementById('account-menu');
  function closeAccount(focus = false) {
    if (!accountToggle || !accountMenu) return;
    accountToggle.setAttribute('aria-expanded', 'false');
    accountMenu.hidden = true;
    if (focus) accountToggle.focus();
  }
  accountToggle?.addEventListener('click', () => {
    closeBusiness();
    const open = accountMenu.hidden;
    closeMenu();
    accountMenu.hidden = !open;
    accountToggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-account-shell]')) closeAccount();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && accountMenu && !accountMenu.hidden) closeAccount(true);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('[data-account-shell]')) closeAccount();
  });
  function renderAvatar(element, user) {
    if (!element) return;
    element.replaceChildren();
    element.textContent = (user.name || user.email || 'U').trim().slice(0, 1).toUpperCase();
    const picture = String(user.picture || '');
    if (!/^https:\/\//i.test(picture) && !/^data:image\/(png|jpeg|webp);base64,/i.test(picture)) return;
    const img = document.createElement('img');
    img.src = picture; img.alt = ''; img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => { img.remove(); });
    element.append(img);
  }
  function renderSession(user) {
    const signedIn = Boolean(user);
    const guest = document.querySelector('[data-account-login]');
    if (guest) guest.hidden = signedIn;
    if (accountToggle) accountToggle.hidden = !signedIn;
    if (!signedIn) closeAccount();
    document.querySelectorAll('[data-account-link]').forEach(link => {
      link.href = signedIn ? '/profile' : '/login';
      link.textContent = signedIn ? 'Akun saya' : 'Akun UNIFRAS';
    });
    if (!user) return;
    const fullName = user.name || 'Akun UNIFRAS';
    const name = document.querySelector('[data-account-name]');
    const email = document.querySelector('[data-account-email]');
    const short = document.querySelector('[data-account-shortname]');
    if (name) name.textContent = fullName;
    if (short) short.textContent = fullName.trim().split(/\s+/)[0];
    if (email) email.textContent = user.email || '';
    renderAvatar(document.querySelector('[data-account-avatar]'), user);
  }
  let sessionRequest;
  async function refreshSession() {
    if (sessionRequest) return sessionRequest;
    sessionRequest = (async () => {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
        if (!response.ok) throw new Error('session unavailable');
        const data = await response.json();
        let user = data.authenticated ? data.user : null;
        renderSession(user);
        if (user) {
          const profile = await fetch('/api/users/profile', { credentials: 'same-origin', cache: 'no-store' });
          if (profile.status === 401) { renderSession(null); return; }
          if (profile.ok) { const result = await profile.json(); if (result.profile) renderSession(result.profile); }
        }
      } catch {
        const notice = document.querySelector('[data-session-notice]');
        if (notice) notice.textContent = 'Status akun belum dapat dimuat. Gunakan tautan akun untuk melanjutkan.';
      }
    })();
    try { await sessionRequest; } finally { sessionRequest = null; }
  }
  document.querySelector('[data-account-logout]')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('logout failed');
      const data = await response.json();
      if (!data.success) throw new Error('logout failed');
      location.assign('/');
    } catch {
      document.querySelector('.account-menu-notice').textContent = 'Belum berhasil keluar. Coba kembali.';
      button.disabled = false;
    }
  });
  window.addEventListener('pageshow', event => { if (event.persisted) refreshSession(); });
  window.addEventListener('unifras:session-changed', refreshSession);
  window.UnifrasAccount = { renderAvatar };
  refreshSession();
})();
