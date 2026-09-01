/**
 * UNIFRAS Landing Page — interaksi. Nol dependency.
 * Animasi hanya transform/opacity, listener scroll pasif + rAF,
 * dan seluruhnya mati saat prefers-reduced-motion.
 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Penanda posisi scroll di tepi layar ----------
     Panjang garis terang mengikuti rasio scroll, dan titik kepalanya meluncur
     di sepanjang jalur berkelok itu. */
  const initScrollRails = () => {
    const rails = [...document.querySelectorAll('.scroll-rail')].map((el) => ({
      el,
      path: el.querySelector('[data-rail-path]'),
      head: el.querySelector('[data-rail-head]'),
    }));
    if (!rails.length || reduceMotion) return;

    for (const r of rails) {
      r.len = r.path.getTotalLength();
      r.path.style.strokeDasharray = String(r.len);
      r.path.style.strokeDashoffset = String(r.len);
      r.el.classList.add('is-on');
    }

    const progressBar = document.getElementById('scroll-progress-bar');

    let queued = false;
    const draw = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      if (progressBar) {
        progressBar.style.width = `${(ratio * 100).toFixed(1)}%`;
      }

      for (const r of rails) {
        r.path.style.strokeDashoffset = String(r.len * (1 - ratio));
        // Titik kepala diletakkan pada koordinat nyata di sepanjang path.
        const p = r.path.getPointAtLength(r.len * ratio);
        r.head.setAttribute('cx', p.x.toFixed(2));
        r.head.setAttribute('cy', p.y.toFixed(2));
      }
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(draw);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', draw);
    draw();
  };
  /* Indikator scroll: dots + garis progres.
     Garis dan dot dihitung dari SATU sumber yang sama — posisi tiap section
     target — supaya ujung garis selalu berhenti tepat di dot yang aktif.
     Dot tanpa section (target hilang) dibuang dari daftar, bukan dibiarkan mati. */
  const initScrollDots = () => {
    const wrap = document.querySelector('.scroll-dots');
    if (!wrap) return;

    const items = [...wrap.querySelectorAll('.dot')]
      .map((dot) => {
        const id = (dot.getAttribute('href') || '').replace('#', '');
        return { dot, el: id ? document.getElementById(id) : null };
      })
      .filter((it) => {
        if (it.el) return true;
        it.dot.remove();
        return false;
      });

    if (items.length < 2) return;

    /* Titik acuan tiap section: sedikit di bawah tepi atas viewport, jadi
       section dianggap "tercapai" ketika benar-benar terlihat. */
    const anchorOf = (el) => el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35;

    let anchors = [];
    const measure = () => {
      anchors = items.map((it) => anchorOf(it.el));
    };

    let tick = false;
    const paint = () => {
      tick = false;
      const y = window.scrollY;

      // Indeks aktif = section terakhir yang acuannya sudah dilewati.
      let active = 0;
      for (let i = 0; i < anchors.length; i += 1) {
        if (y >= anchors[i]) active = i;
      }

      /* Progres = posisi antar dua dot, dinormalkan ke jumlah ruas.
         Hasilnya: garis berhenti persis di dot aktif, lalu merambat ke dot
         berikutnya seiring scroll. */
      const last = items.length - 1;
      const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 2;

      /* Progres di dalam ruas aktif: 0 saat baru menyentuh dot ini, 1 saat
         menyentuh dot berikutnya. */
      let spanRatio = 0;
      if (atEnd) {
        active = last;
        spanRatio = 0;
      } else {
        const from = anchors[active];
        const to = anchors[active + 1];
        spanRatio = to != null && to > from ? Math.min(1, Math.max(0, (y - from) / (to - from))) : 0;
      }
      const ratio = atEnd ? 1 : (active + spanRatio) / last;

      /* Ujung garis ditulis dalam piksel, diukur dari geometri dot yang
         sebenarnya. Persen tidak dipakai karena dot aktif diperbesar
         (scale) sehingga tinggi kontainer tidak lagi linier terhadap indeks. */
      const wrapTop = wrap.getBoundingClientRect().top;
      const centerOf = (el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 - wrapTop;
      };

      const cFrom = centerOf(items[active].dot);
      const cTo = active < last ? centerOf(items[active + 1].dot) : cFrom;
      const head = cFrom + (cTo - cFrom) * (atEnd ? 0 : Math.min(1, Math.max(0, spanRatio)));

      /* Garis mulai digambar dari top:4.5px, jadi tingginya = jarak pusat dot
         ke titik mulai itu, bukan jarak dari tepi kontainer. */
      wrap.style.setProperty('--rail-head', `${Math.max(0, head - 4.5).toFixed(1)}px`);
      wrap.style.setProperty('--rail', ratio.toFixed(4));

      items.forEach(({ dot }, i) => {
        dot.classList.toggle('active', i === active);
        dot.classList.toggle('is-past', i < active);
        if (i === active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    };

    const request = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(paint);
    };

    items.forEach(({ dot, el }) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener(
      'resize',
      () => {
        measure();
        request();
      },
      { passive: true },
    );

    /* Gambar ulang ukuran setelah font & gambar selesai memuat, karena
       tinggi section berubah dan acuan lama jadi salah. */
    window.addEventListener('load', () => {
      measure();
      request();
    });

    measure();
    paint();
  };
  initScrollDots();

  /* Tampilkan ikon hanya setelah webfont-nya siap, supaya nama ikon
     ("smartphone", "insights") tidak sempat terbaca sebagai teks.
     Penanda js-aktif memberi tahu CSS bahwa peredam kedip boleh dipakai;
     tanpanya (halaman tanpa app.js) ikon tetap terlihat. */
  document.documentElement.classList.add('js-aktif');
  const markFontsReady = () => document.documentElement.classList.add('fonts-ready');
  if (document.fonts && document.fonts.load) {
    Promise.race([
      document.fonts.load('24px "Material Symbols Outlined"'),
      new Promise((r) => setTimeout(r, 3000)),
    ]).then(markFontsReady, markFontsReady);
  } else {
    markFontsReady();
  }

  /* Tahun footer */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Navbar: transparan -> glass saat scroll > 40px */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    let navTick = false;
    const applyNav = () => {
      const scrolled = window.scrollY > 40;
      navbar.classList.toggle('bg-brand-navy/85', scrolled);
      navbar.classList.toggle('backdrop-blur-lg', scrolled);
      navbar.classList.toggle('border-outline-variant', scrolled);
      navbar.classList.toggle('border-transparent', !scrolled);
      navTick = false;
    };
    applyNav();
    window.addEventListener(
      'scroll',
      () => {
        if (!navTick) {
          navTick = true;
          requestAnimationFrame(applyNav);
        }
      },
      { passive: true }
    );
  }

  /* Drawer mobile */
  const navToggle = document.getElementById('nav-toggle');
  const navMobile = document.getElementById('nav-mobile');
  if (navToggle && navMobile) {
    const setOpen = (open) => {
      navMobile.classList.toggle('hidden', !open);
      navToggle.setAttribute('aria-expanded', String(open));
      const icon = navToggle.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = open ? 'close' : 'menu';
    };
    navToggle.addEventListener('click', () =>
      setOpen(navMobile.classList.contains('hidden'))
    );
    navMobile.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !navMobile.classList.contains('hidden')) setOpen(false);
    });
  }

  /* Reveal on view, sekali saja */
  const revealables = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );
    revealables.forEach((el) => io.observe(el));
  }

  /* Parallax hero — transform only, rAF-batched */
  const layers = Array.from(document.querySelectorAll('[data-parallax]'));
  if (layers.length && !reduceMotion) {
    let pTick = false;
    const applyParallax = () => {
      const y = window.scrollY;
      // batasi kerja: hanya saat hero masih berpotensi terlihat
      if (y < window.innerHeight * 1.4) {
        for (const el of layers) {
          const speed = parseFloat(el.dataset.parallax) || 0;
          el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
        }
      }
      pTick = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!pTick) {
          pTick = true;
          requestAnimationFrame(applyParallax);
        }
      },
      { passive: true }
    );
    applyParallax();
  }

  /* Tilt panel hero, maksimal 6 derajat */
  const mockup = document.getElementById('hero-mockup');
  if (mockup && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    const MAX = 6;
    let rect = null;
    let tTick = false;
    let nx = 0;
    let ny = 0;

    const render = () => {
      mockup.style.transform = `rotateY(${(nx * MAX).toFixed(2)}deg) rotateX(${(-ny * MAX).toFixed(2)}deg)`;
      tTick = false;
    };

    mockup.addEventListener('pointerenter', () => {
      rect = mockup.getBoundingClientRect(); // layout read sekali, di luar loop
      mockup.style.willChange = 'transform';
    });
    mockup.addEventListener(
      'pointermove',
      (e) => {
        if (!rect) return;
        nx = (e.clientX - rect.left) / rect.width - 0.5;
        ny = (e.clientY - rect.top) / rect.height - 0.5;
        if (!tTick) {
          tTick = true;
          requestAnimationFrame(render);
        }
      },
      { passive: true }
    );
    mockup.addEventListener('pointerleave', () => {
      rect = null;
      nx = 0;
      ny = 0;
      mockup.style.transform = '';
      mockup.style.willChange = 'auto';
    });
  }

  /* Rewrite semua <a data-link> ke URL environment aktif (ADR D10).
     Tautan ke layanan yang belum jalan tidak dibiarkan menunjuk ke port mati;
     status hidup/mati diambil dari /api/services, bukan diasumsikan. */
  const SERVICE_OF = { ppob: 'cell', news: 'news', market: 'market', app1: 'app1' };

  const disableLink = (a, reason) => {
    a.setAttribute('href', '#');
    a.setAttribute('aria-disabled', 'true');
    a.dataset.pending = '1';
    a.title = reason;
    a.addEventListener('click', (e) => e.preventDefault());
  };

  const applyConfig = (cfg, services) => {
    if (!cfg || !cfg.links) return;
    document.querySelectorAll('a[data-link]').forEach((a) => {
      const key = a.dataset.link;
      const url = cfg.links[key];
      if (!url) return;

      const svc = SERVICE_OF[key];
      const state = svc && services ? services[svc] : null;
      if (svc && state && state.status !== 'online') {
        disableLink(a, 'Layanan ini belum aktif.');
        return;
      }

      a.setAttribute('href', url);
      a.removeAttribute('aria-disabled');
      if (/^https?:\/\//i.test(url) && !url.includes(location.host)) {
        a.setAttribute('rel', 'noopener');
      }
    });

    if (cfg.contact && cfg.contact.email) {
      const mail = document.getElementById('contact-mail');
      if (mail) mail.setAttribute('href', `mailto:${cfg.contact.email}`);
    }

    const banner = document.getElementById('stage-banner');
    if (banner && cfg.stage && cfg.stage !== 'production') {
      banner.classList.remove('hidden');
    }
  };

  /* Statistik. Backend bilang unavailable -> section tetap tersembunyi. */
  const countUp = (el, target, suffix) => {
    if (reduceMotion) {
      el.textContent = target.toLocaleString('id-ID') + (suffix || '');
      return;
    }
    const dur = 1200;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = Math.round(target * eased).toLocaleString('id-ID') + (suffix || '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const renderStats = (data) => {
    if (!data || data.available !== true || !Array.isArray(data.metrics) || !data.metrics.length) {
      return; // tetap hidden
    }
    const section = document.getElementById('stats');
    const grid = document.getElementById('stats-grid');
    if (!section || !grid) return;

    grid.innerHTML = '';
    data.metrics.forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'rounded-xl border border-level-2 bg-level-1/60 p-5';
      const value = document.createElement('p');
      value.className = 'tabular text-headline-lg-mobile font-bold text-white md:text-headline-lg';
      value.textContent = '0';
      const label = document.createElement('p');
      label.className = 'mt-1 text-label-md text-on-surface-variant';
      label.textContent = m.label || '';
      cell.append(value, label);
      grid.appendChild(cell);

      const n = Number(m.value);
      if (Number.isFinite(n)) {
        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver(
            (entries, obs) => {
              if (entries[0].isIntersecting) {
                countUp(value, n, m.suffix);
                obs.disconnect();
              }
            },
            { threshold: 0.4 }
          );
          io.observe(cell);
        } else {
          countUp(value, n, m.suffix);
        }
      } else {
        value.textContent = String(m.value ?? '—');
      }
    });

    section.classList.remove('hidden');
  };

  /* Status modul dari hasil probe. Gagal = 'dalam pengembangan', bukan ditebak aktif. */
  const SERVICE_STATE = {
    online: { dot: 'bg-[#4ade80]', title: 'Aktif' },
    development: { dot: 'bg-brand-amber', title: 'Dalam pengembangan' },
    not_configured: { dot: 'bg-outline', title: 'Belum tersedia' },
    unknown: { dot: 'bg-outline', title: 'Tidak diketahui' },
  };

  const renderServices = (data) => {
    const list = document.getElementById('module-status');
    if (!list) return;

    list.querySelectorAll('[data-svc]').forEach((row) => {
      const dot = row.querySelector('[data-dot]');
      if (!dot) return;

      const entry = data && data.services ? data.services[row.dataset.svc] : null;
      const state = entry && SERVICE_STATE[entry.status] ? entry.status : 'unknown';
      const meta = SERVICE_STATE[state];

      dot.className = `h-2 w-2 shrink-0 rounded-full ${meta.dot}`;
      dot.title =
        state === 'online' && Number.isFinite(entry.latency_ms)
          ? `Aktif — ${entry.latency_ms} ms`
          : meta.title;
    });
  };

  /* Reveal per-kata pada headline. Kata dipecah di JS agar HTML tetap bersih. */
  const splitWords = () => {
    const targets = document.querySelectorAll('#hero-title [data-words]');
    if (!targets.length) return;

    if (reduceMotion) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    let i = 0;
    targets.forEach((el) => {
      const frag = document.createDocumentFragment();
      el.textContent.split(/(\s+)/).forEach((chunk) => {
        if (!chunk.trim()) {
          frag.appendChild(document.createTextNode(chunk));
          return;
        }
        const span = document.createElement('span');
        span.className = 'word';
        span.textContent = chunk;
        span.style.transitionDelay = `${i++ * 55}ms`;
        frag.appendChild(span);
      });
      el.textContent = '';
      el.appendChild(frag);
    });

    requestAnimationFrame(() => {
      document.querySelectorAll('#hero-title .word').forEach((w) => w.classList.add('is-in'));
      const sweep = document.querySelector('#hero-title [data-sweep]');
      if (sweep) sweep.classList.add('is-swept');
    });
  };

  /* Smooth scroll untuk anchor internal, dengan offset navbar sticky. */
  const initSmoothScroll = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  };

  /* Highlight item nav sesuai section yang sedang terlihat. */
  const initScrollSpy = () => {
    const links = [...document.querySelectorAll('nav .nav-link[href^="#"]')];
    const sections = links
      .map((l) => document.querySelector(l.getAttribute('href')))
      .filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => {
            const match = l.getAttribute('href') === `#${entry.target.id}`;
            if (match) l.setAttribute('aria-current', 'page');
            else l.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  };

  /* ---------- Pasar: IHSG & USD/IDR ---------- */
  const fmtNum = (n, dec) =>
    n.toLocaleString('id-ID', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const lastPrice = {};

  const renderMarket = (data) => {
    if (!data) return;

    [
      ['ihsg', data.ihsg, 2],
      ['usdidr', data.usdidr, 0],
    ].forEach(([key, quote, dec]) => {
      const box = document.querySelector(`[data-quote="${key}"]`);
      if (!box) return;
      const priceEl = box.querySelector('[data-price]');
      const changeEl = box.querySelector('[data-change]');

      if (!quote || !quote.available) {
        priceEl.textContent = '—';
        changeEl.textContent = 'Data belum tersedia';
        changeEl.className =
          'tabular text-label-sm normal-case tracking-normal text-on-surface-variant/60';
        return;
      }

      priceEl.textContent = fmtNum(quote.price, dec);

      // Arah tick dibanding nilai render sebelumnya, bukan asumsi.
      const prev = lastPrice[key];
      if (prev !== undefined && prev !== quote.price && !reduceMotion) {
        priceEl.classList.remove('tick-up', 'tick-down');
        void priceEl.offsetWidth;
        priceEl.classList.add(quote.price > prev ? 'tick-up' : 'tick-down');
      }
      lastPrice[key] = quote.price;

      if (quote.change === null || quote.change_pct === null) {
        changeEl.textContent = 'perubahan tidak tersedia';
        return;
      }
      const up = quote.change >= 0;
      changeEl.textContent = `${up ? '+' : '−'}${fmtNum(Math.abs(quote.change), dec)} (${up ? '+' : '−'}${fmtNum(Math.abs(quote.change_pct), 2)}%)`;
      changeEl.className = `tabular text-label-sm normal-case tracking-normal ${
        up ? 'text-[#4ade80]' : 'text-[#ffb4ab]'
      }`;
    });

    const timeEl = document.getElementById('market-time');
    const stamp = data.ihsg?.market_time || data.usdidr?.market_time || data.fetched_at;
    if (timeEl && stamp) {
      timeEl.textContent = new Date(stamp).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
      });
    }
  };

  /* ---------- Status sumber data WorldMap ---------- */
  const renderWorldMap = (data) => {
    const badge = document.getElementById('wm-badge');
    const note = document.getElementById('wm-note');
    const stats = document.getElementById('wm-stats');
    const list = document.getElementById('wm-list');
    if (!badge || !note || !stats || !list) return;

    if (!data || !data.available) {
      badge.textContent = 'Dalam pengembangan';
      note.textContent = (data && data.reason) || 'Layanan pemantauan belum tersambung.';
      return;
    }

    badge.textContent = 'Terhubung';
    badge.className = 'chip chip-ok';
    document.getElementById('wm-total').textContent = data.total;
    document.getElementById('wm-healthy').textContent = data.healthy;
    document.getElementById('wm-latency').textContent =
      data.avg_latency_ms === null ? '—' : `${Math.round(data.avg_latency_ms)}ms`;
    stats.hidden = false;

    list.innerHTML = '';
    for (const s of data.sources || []) {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-3 py-2';

      const left = document.createElement('span');
      left.className = 'flex min-w-0 items-center gap-2';
      const dot = document.createElement('span');
      dot.className = `h-1.5 w-1.5 shrink-0 rounded-full ${s.ok ? 'bg-[#4ade80]' : 'bg-brand-amber'}`;
      const name = document.createElement('span');
      name.className = 'truncate text-label-md text-on-surface';
      name.textContent = s.name;
      left.append(dot, name);

      const right = document.createElement('span');
      right.className = `shrink-0 text-label-sm normal-case tracking-normal ${
        s.ok ? 'text-on-surface-variant' : 'text-brand-amber'
      }`;
      /* Dari katalog lokal, `status` berarti jumlah sumber hidup pada kategori
         itu. Dari layanan pemantauan, ia kode HTTP. */
      right.textContent =
        data.asal === 'katalog-lokal' ? `${s.status} sumber` : s.ok ? 'sehat' : `HTTP ${s.status}`;

      li.append(left, right);
      list.append(li);
    }

    note.textContent =
      data.asal === 'katalog-lokal'
        ? `${data.healthy} dari ${data.total} sumber katalog menjawab saat pengujian terakhir, ${data.feeds} di antaranya feed terverifikasi. Peta dan lapisan data lengkap dimuat di market.unifras.com.`
        : `${data.healthy} dari ${data.total} sumber menjawab normal saat pemeriksaan terakhir. Peta dan lapisan data lengkap dimuat di market.unifras.com.`;
  };

  /* ---------- Kalender ekonomi ---------- */
  const renderCalendar = (data) => {
    const badge = document.getElementById('cal-badge');
    const note = document.getElementById('cal-note');
    const dl = document.getElementById('cal-indikator');
    const ul = document.getElementById('cal-rilis');
    if (!badge || !note || !dl || !ul) return;

    if (!data || !data.tersedia) {
      badge.textContent = 'Belum tersambung';
      note.textContent = (data && data.alasan) || 'Sumber kalender belum menjawab.';
      return;
    }

    badge.textContent = 'Terhubung';
    badge.className = 'chip chip-ok';

    dl.innerHTML = '';
    for (const i of data.indikator || []) {
      const row = document.createElement('div');
      row.className = 'flex items-baseline justify-between gap-3 py-2';

      const kiri = document.createElement('dt');
      kiri.className = 'min-w-0 text-label-md text-on-surface';
      kiri.textContent = i.indikator;

      const kanan = document.createElement('dd');
      kanan.className = 'shrink-0 text-right';

      const nilai = document.createElement('span');
      nilai.className = 'tabular text-label-md font-semibold text-white';
      nilai.textContent = `${fmtNum(i.nilai, 2)}${i.satuan === '%' ? '%' : ''}`;

      const meta = document.createElement('span');
      meta.className = 'ml-2 tabular text-label-sm normal-case tracking-normal text-on-surface-variant/70';
      meta.textContent = i.periode;

      kanan.append(nilai, meta);
      row.append(kiri, kanan);
      dl.append(row);
    }

    ul.innerHTML = '';
    for (const r of (data.rilis || []).slice(0, 6)) {
      const li = document.createElement('li');
      li.className = 'py-2';

      const a = document.createElement('a');
      a.className = 'block text-label-md text-on-surface hover:text-brand-blue';
      a.href = r.tautan || '#';
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      a.textContent = r.judul;

      const meta = document.createElement('p');
      meta.className = 'mt-0.5 text-label-sm normal-case tracking-normal text-on-surface-variant/70';
      meta.textContent = `${r.sumber}${r.waktu ? ` · ${shortTime(r.waktu)}` : ''}`;

      li.append(a, meta);
      ul.append(li);
    }

    const g = data.sumberGagal || [];
    note.textContent = `${data.ringkas.sumberHidup} dari ${data.ringkas.sumberTotal} sumber resmi menjawab · ${data.ringkas.indikator} indikator, ${data.ringkas.rilis} rilis${
      g.length ? ` · belum menjawab: ${g.map((x) => x.nama).join(', ')}` : ''
    }`;
  };

  /* ---------- Berita pasar ---------- */
  const renderNews = (data) => {
    const badge = document.getElementById('news-badge');
    const note = document.getElementById('news-note');
    const ul = document.getElementById('news-list');
    if (!badge || !note || !ul) return;

    if (!data || !data.tersedia) {
      badge.textContent = 'Belum tersambung';
      note.textContent = (data && data.alasan) || 'Feed berita belum menjawab.';
      return;
    }

    badge.textContent = 'Terhubung';
    badge.className = 'chip chip-ok';

    ul.innerHTML = '';
    for (const it of (data.item || []).slice(0, 8)) {
      const li = document.createElement('li');
      li.className = 'py-2';

      const a = document.createElement('a');
      a.className = 'block text-label-md text-on-surface hover:text-brand-blue';
      a.href = it.tautan || `https://${it.domain}`;
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      a.textContent = it.judul;

      const meta = document.createElement('p');
      meta.className = 'mt-0.5 text-label-sm normal-case tracking-normal text-on-surface-variant/70';
      meta.textContent = `${it.sumber}${it.waktu ? ` · ${shortTime(it.waktu)}` : ''}`;

      li.append(a, meta);
      ul.append(li);
    }

    note.textContent = `${data.ringkas.sumberHidup} dari ${data.ringkas.sumberTotal} feed menjawab · ${data.ringkas.item} berita unik`;
  };

  /* ---------- Stockpick harian ---------- */
  const shortTime = (iso) =>
    new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    });

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  const renderPick = (data) => {
    const box = document.getElementById('pick-box');
    if (!box || !data || !data.available) return;

    /* Nama saham ikut terkunci. Server tidak mengirimkannya untuk pembaca yang
       belum berhak — hanya panjangnya, supaya placeholder terlihat sepadan. */
    const symEl = document.getElementById('pick-symbol');
    if (symEl) {
      if (data.symbol) {
        symEl.textContent = data.symbol;
        symEl.classList.remove('blur-[6px]', 'select-none');
      } else {
        symEl.textContent = '█'.repeat(data.symbol_length || 4);
        symEl.classList.add('blur-[6px]', 'select-none');
      }
    }
    setText('pick-status', data.status === 'trail' ? 'Trailing' : data.status || 'Aktif');
    setText('pick-time', shortTime(data.scanned_at));

    // Arah & persentase selalu terbuka, termasuk untuk tamu.
    const changeEl = document.getElementById('pick-change');
    if (changeEl) {
      if (data.change_pct === null || data.change_pct === undefined) {
        changeEl.textContent = '';
      } else {
        const up = data.direction === 'up';
        changeEl.textContent = `${up ? '▲' : '▼'} ${fmtNum(Math.abs(data.change_pct), 2)}%`;
        changeEl.className = `tabular text-label-md font-semibold ${
          up ? 'text-[#4ade80]' : 'text-[#ffb4ab]'
        }`;
      }
    }

    const levels = document.getElementById('pick-levels');
    const lock = document.getElementById('pick-lock');

    if (data.locked) {
      // Server tidak mengirim angkanya; isi placeholder lalu tutup dengan blur.
      setText('pick-entry', '••••');
      setText('pick-sl', '••••');
      setText('pick-tp', '••••');
      levels.classList.add('blur-[5px]', 'select-none', 'pointer-events-none');
      lock.classList.remove('hidden');
      lock.classList.add('flex');
      setText('pick-hint', data.unlock_hint || 'Masuk untuk melihat detail signal.');

      const cta = document.getElementById('pick-cta');
      if (cta && data.tier !== 'guest') {
        cta.textContent = 'Tingkatkan ke Pro';
        cta.removeAttribute('data-link');
        cta.setAttribute('href', '#bisnis');
      }
    } else {
      setText('pick-entry', fmtNum(data.entry, 0));
      setText('pick-sl', data.stop_loss !== null ? fmtNum(data.stop_loss, 0) : '—');
      setText('pick-tp', fmtNum(data.take_profit, 0));
      levels.classList.remove('blur-[5px]', 'select-none', 'pointer-events-none');
      lock.classList.add('hidden');
      lock.classList.remove('flex');
    }

    box.classList.remove('hidden');
  };

  /* ---------- Riwayat signal ---------- */
  const renderHistory = (data) => {
    const toggle = document.getElementById('history-toggle');
    const panel = document.getElementById('history-panel');
    const list = document.getElementById('history-list');
    if (!toggle || !panel || !list) return;

    if (!data || !data.available || !data.items.length) {
      toggle.classList.add('hidden');
      return;
    }

    if (data.summary) {
      setText(
        'history-summary',
        `${data.summary.win}/${data.summary.evaluated} · ${fmtNum(data.summary.win_rate_pct, 1)}%`
      );
      setText(
        'history-note',
        `Rata-rata hasil ${data.summary.avg_pct >= 0 ? '+' : ''}${fmtNum(data.summary.avg_pct, 2)}% dari ${data.summary.evaluated} signal yang sudah selesai.`
      );
    }

    list.innerHTML = '';
    data.items.forEach((item) => {
      const li = document.createElement('li');
      li.className =
        'flex items-center justify-between gap-2 rounded-lg border border-level-2 bg-brand-navy/60 px-3 py-2';

      const left = document.createElement('span');
      left.className = 'flex items-baseline gap-2';
      const sym = document.createElement('span');
      sym.className = 'text-label-md font-semibold text-white';
      sym.textContent = item.symbol;
      const when = document.createElement('span');
      when.className = 'text-label-sm normal-case tracking-normal text-on-surface-variant/80';
      when.textContent = shortTime(item.scanned_at);
      left.append(sym, when);

      const right = document.createElement('span');
      if (item.result_pct === null) {
        right.className = 'text-label-sm normal-case tracking-normal text-on-surface-variant';
        right.textContent = item.status === 'expired' ? 'tidak kebagian' : item.status || 'berjalan';
      } else {
        const up = item.result_pct >= 0;
        right.className = `tabular text-label-md font-semibold ${up ? 'text-[#4ade80]' : 'text-[#ffb4ab]'}`;
        right.textContent = `${up ? '+' : '−'}${fmtNum(Math.abs(item.result_pct), 2)}%`;
      }

      li.append(left, right);
      list.appendChild(li);
    });

    /* Popover, bukan panel inline: dibuka di atas konten sehingga tidak ada
       section lain yang bergeser. */
    const caret = document.getElementById('history-caret');
    const setOpen = (open) => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (caret) caret.classList.toggle('rotate-180', open);
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(panel.hidden);
    });

    const closeBtn = document.getElementById('history-close');
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

    // Klik di luar dan Escape menutup popover.
    document.addEventListener('click', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && e.target !== toggle) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  };

  /* ---------- Widget UnifrasCell ---------- */
  const PREFIX = {
    TELKOMSEL: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853'],
    INDOSAT: ['0814', '0815', '0816', '0855', '0856', '0857', '0858'],
    XL: ['0817', '0818', '0819', '0859', '0877', '0878'],
    TRI: ['0895', '0896', '0897', '0898', '0899'],
    SMARTFREN: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'],
    AXIS: ['0831', '0832', '0833', '0838'],
  };

  const detectBrand = (digits) => {
    const p4 = digits.slice(0, 4);
    for (const [brand, list] of Object.entries(PREFIX)) {
      if (list.includes(p4)) return brand;
    }
    return null;
  };

  const initCellWidget = (catalog, links) => {
    const form = document.getElementById('cell-widget');
    if (!form) return;

    const phone = document.getElementById('cell-phone');
    const nominal = document.getElementById('cell-nominal');
    const submit = document.getElementById('cell-submit');
    const badge = document.getElementById('cell-badge');
    const opLabel = document.getElementById('cell-operator');
    const msg = document.getElementById('cell-msg');

    const ready = catalog && catalog.available;
    badge.textContent = ready ? 'Katalog aktif' : 'Dalam pengembangan';
    badge.className = `chip shrink-0 ${ready ? 'chip-ok' : 'chip-amber'}`;

    if (!ready) {
      phone.disabled = true;
      msg.textContent = 'Layanan belum aktif. Katalog produk belum bisa dimuat.';
      return;
    }

    const fillNominal = (brand) => {
      const items = catalog.items.filter((i) => i.brand === brand);
      nominal.innerHTML = '';

      if (!items.length) {
        nominal.disabled = true;
        submit.disabled = true;
        nominal.append(new Option(`Belum ada produk ${brand}`, ''));
        return;
      }

      nominal.append(new Option('Pilih nominal', ''));
      items.forEach((i) => {
        const opt = new Option(
          `${fmtNum(i.nominal, 0)} — Rp ${fmtNum(i.price, 0)}`,
          i.code
        );
        opt.dataset.price = i.price;
        nominal.append(opt);
      });
      nominal.disabled = false;
    };

    phone.addEventListener('input', () => {
      const digits = phone.value.replace(/\D/g, '');
      const brand = digits.length >= 4 ? detectBrand(digits) : null;

      if (brand) {
        opLabel.textContent = brand;
        opLabel.classList.remove('hidden');
        fillNominal(brand);
      } else {
        opLabel.classList.add('hidden');
        nominal.innerHTML = '';
        nominal.append(
          new Option(
            digits.length >= 4 ? 'Operator tidak dikenali' : 'Masukkan nomor lebih dulu',
            ''
          )
        );
        nominal.disabled = true;
      }
      submit.disabled = !(brand && nominal.value);
      msg.textContent = '';
    });

    nominal.addEventListener('change', () => {
      submit.disabled = !nominal.value;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const digits = phone.value.replace(/\D/g, '');

      if (digits.length < 10 || digits.length > 14) {
        msg.textContent = 'Nomor ponsel harus 10–14 digit.';
        phone.focus();
        return;
      }
      if (!nominal.value) {
        msg.textContent = 'Pilih nominal pulsa lebih dulu.';
        return;
      }

      // Serahkan ke UnifrasCell; checkout & pembayaran ditangani di sana.
      const base = (links && links.ppob) || '';
      if (!base) {
        msg.textContent = 'Alamat layanan belum dikonfigurasi.';
        return;
      }
      const url = new URL('/checkout', base);
      url.searchParams.set('product', nominal.value);
      url.searchParams.set('phone', digits);

      msg.textContent = 'Mengalihkan ke pembayaran…';
      window.location.assign(url.toString());
    });
  };

  // fetch paralel, gagal = diam (tidak merusak halaman statis)
  const safeJson = (url) =>
    fetch(url, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

  splitWords();
  initSmoothScroll();
  initScrollSpy();

  /* Halaman sekunder (mis. /tentang) hanya butuh wordmark, reveal, dan
     penulisan ulang tautan. Fetch data pasar dilewati supaya tidak ada
     permintaan sia-sia dan tidak ada render ke elemen yang tidak ada. */
  const isLanding = Boolean(document.getElementById('market-panel') || document.getElementById('cell-widget'));

  if (!isLanding) {
    safeJson('/api/config').then((cfg) => {
      if (!cfg) return;
      safeJson('/api/services').then((svc) => applyConfig(cfg, svc && svc.services));
    });
    return;
  }

  Promise.all([
    safeJson('/api/config'),
    safeJson('/api/stats'),
    safeJson('/api/services'),
    safeJson('/api/market'),
    safeJson('/api/daily-pick'),
    safeJson('/api/pulsa'),
    safeJson('/api/signal-history?limit=8'),
    safeJson('/api/worldmap'),
    safeJson('/api/calendar'),
    safeJson('/api/news'),
  ]).then(([cfg, stats, services, market, pick, pulsa, history, worldmap, calendar, news]) => {
    applyConfig(cfg, services && services.services);
    renderStats(stats);
    renderServices(services);
    renderMarket(market);
    renderPick(pick);
    renderHistory(history);
    renderWorldMap(worldmap);
    renderCalendar(calendar);
    renderNews(news);
    initCellWidget(pulsa, cfg && cfg.links);

    // Segarkan harga tiap 60s, tapi hanya saat tab terlihat.
    setInterval(() => {
      if (document.hidden) return;
      safeJson('/api/market').then(renderMarket);
    }, 60_000);
  });
})();
