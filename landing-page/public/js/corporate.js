/* Corporate navigation and portfolio exploration. No commercial state changes. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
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
    if (countElement) countElement.textContent = `${count} inisiatif · ${button.textContent.trim().toLowerCase()}`;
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
    const link = contactPage.querySelector('.contact-email');
    if (link) link.href = `mailto:partnership@unifras.com?subject=${encodeURIComponent('Percakapan tentang ' + topic)}`;
  }

  // All copy stays visible without JS. Only a small entrance is enhanced.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: .08 });
    document.querySelectorAll('.intro-grid,.section-heading,.featured-brand,.approach-grid,.partnership-content').forEach(element => {
      element.setAttribute('data-enter', ''); observer.observe(element);
    });
  }

  // Preserve account access without exposing a user's name in public markup.
  fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      if (!data?.authenticated || !data.user) return;
      document.querySelectorAll('[data-account-link]').forEach(link => { link.href = '/profile'; link.textContent = 'Akun saya'; });
    }).catch(() => { /* Login links remain usable when session lookup is unavailable. */ });
})();
