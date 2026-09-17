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

  /* Mobile Drawer Menu Toggle (Tokenforge Modern Navbar) */
  const initMobileNav = () => {
    const toggle = document.getElementById('mobile-menu-toggle') || document.getElementById('nav-toggle');
    const menu = document.getElementById('mobile-menu') || document.getElementById('nav-mobile');
    if (!toggle || !menu) return;

    const hamburgerIcon = document.getElementById('hamburger-icon');
    const closeIcon = document.getElementById('close-icon');

    const setOpen = (open) => {
      menu.classList.toggle('hidden', !open);
      toggle.setAttribute('aria-expanded', String(open));
      if (hamburgerIcon && closeIcon) {
        hamburgerIcon.classList.toggle('hidden', open);
        closeIcon.classList.toggle('hidden', !open);
      }
    };

    toggle.addEventListener('click', () => {
      setOpen(menu.classList.contains('hidden'));
    });

    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) setOpen(false);
    });
  };
  initMobileNav();

  /* Sinkronisasi Status Pengguna Masuk (SSO Navbar Greeting) */
  const initAuthState = async () => {
    let user = null;
    try {
      const match = document.cookie.match(/(^|;)\s*unifras_user=([^;]+)/);
      if (match) {
        user = JSON.parse(decodeURIComponent(match[2]));
      }
    } catch {}

    const renderNavbarUser = (u) => {
      if (!u || (!u.name && !u.email)) return;
      const firstName = (u.name || u.email || 'Pengguna').split(' ')[0];
      const initial = (firstName[0] || 'U').toUpperCase();

      // 1. Desktop Navbar Greeting (Avatar Only — Minimalist Luxury)
      const navLoginBtn = document.getElementById('nav-login-btn') || document.querySelector('nav a[href="/login"], nav a[href="/masuk"]');
      if (navLoginBtn && navLoginBtn.parentElement) {
        const wrapper = document.createElement('div');
        wrapper.className = 'flex items-center gap-2 px-1';
        wrapper.innerHTML = `
          <a href="/profile" id="nav-profile-btn" class="relative group block rounded-full focus:outline-none" title="Buka Profil Akun (${u.name || u.email})">
            <div class="size-8 rounded-full bg-[#075AD2] text-white flex items-center justify-center font-bold text-xs shadow-md overflow-hidden border border-white/20 ring-2 ring-transparent group-hover:ring-[#38BDF8] transition-all">
              ${u.picture ? `<img src="${u.picture}" alt="" class="size-full object-cover">` : initial}
            </div>
            <span class="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 border-2 border-[#000028]"></span>
          </a>
        `;
        navLoginBtn.replaceWith(wrapper);
      } else {
        // Jika sudah di-render sebelumnya tapi foto/inisial perlu di-update
        const existingAvatarBox = document.querySelector('#nav-profile-btn div');
        if (existingAvatarBox) {
          existingAvatarBox.innerHTML = u.picture ? `<img src="${u.picture}" alt="" class="size-full object-cover">` : initial;
        }
      }

      // 2. Mobile Menu Greeting (Avatar Only with Direct Profile Action)
      const mobileLoginBtn = document.getElementById('mobile-login-btn') || document.querySelector('#mobile-menu a[href="/login"], .mobile-nav a[href="/login"]');
      if (mobileLoginBtn) {
        const mobileCard = document.createElement('div');
        mobileCard.className = 'w-full py-2.5 px-3.5 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-between text-xs';
        mobileCard.innerHTML = `
          <a href="/profile" class="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
            <div class="size-7 rounded-full bg-[#075AD2] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-white/20 shadow">
              ${u.picture ? `<img src="${u.picture}" alt="" class="size-full object-cover">` : initial}
            </div>
            <span class="font-medium text-white">Profil Saya ↗</span>
          </a>
          <a href="/api/auth/logout" class="text-rose-400 font-semibold hover:underline">Keluar</a>
        `;
        mobileLoginBtn.replaceWith(mobileCard);
      }
    };

    // Render instan dari kuki lokal jika ada
    if (user) renderNavbarUser(user);

    // Verifikasi dan sinkronisasi sesi presisi dari /api/auth/me
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          user = data.user;
          renderNavbarUser(user);
          // Segarkan kuki unifras_user
          document.cookie = `unifras_user=${encodeURIComponent(JSON.stringify(user))}; path=/; max-age=604800; samesite=lax`;
        }
      }
    } catch {}

    if (!user) return;

    // 3. Proactive Cross-Domain SSO Synchronizer (ADR D8 & auth-implementation-patterns)
    // Tanamkan kuki sesi ke domain cell secara diam-diam agar saat user buka tab cell, langsung login
    fetch('/api/auth/sso-ticket')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.sso_token) {
          try { localStorage.setItem('unifras_sso_token', d.sso_token); } catch {}
          const targets = ['http://cell.localhost/api/sso/handshake', 'http://localhost:3010/api/sso/handshake'];
          targets.forEach(url => {
            fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sso_token: d.sso_token })
            }).catch(() => {});
          });
        }
      })
      .catch(() => {});
  };
  initAuthState();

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

    /* Tab bisa memindahkan fokus ke elemen .reveal yang belum tersorot
       IntersectionObserver, jadi opacity-nya masih 0 saat menerima fokus.
       CSS `:focus-within` sudah menanganinya secara visual, tapi kelas `is-in`
       tetap perlu dipasang supaya elemennya tidak kembali menghilang begitu
       fokus berpindah (dan supaya observer tidak lagi mengamatinya).
       Bukti masalahnya: .audit/fokus.md — Tab #21-22 mendarat di kartu
       ber-opacity 0. `focusin` dipakai karena ia menggelembung, `focus` tidak. */
    document.addEventListener(
      'focusin',
      (e) => {
        const target = e.target instanceof Element ? e.target.closest('.reveal') : null;
        if (target && !target.classList.contains('is-in')) {
          target.classList.add('is-in');
          io.unobserve(target);
        }
      },
      { passive: true }
    );
  }

  /* Parallax — mesin dipertahankan, target dikosongkan.
     Konsepnya sengaja dibatasi: parallax hanya boleh dipakai untuk lapisan
     LATAR yang tidak membawa informasi, dengan speed <= 0.15, dan hanya
     selama hero masih berpotensi terlihat. Dua elemen [data-parallax] lama
     (blob blur 800px speed 0.2 + overlay grid speed 0.1) sudah dihapus dari
     markup karena lapisan itu sendiri yang dibuang.
     Yang TIDAK boleh: menggerakkan teks, kartu, angka, atau apa pun yang bisa
     diklik — pengunjung PPOB datang untuk menyelesaikan transaksi, dan konten
     yang bergeser saat scroll memperlambat pembacaan harga.
     Loop di bawah aman ber-nol target (dijaga layers.length) dan siap dipakai
     kalau nanti ada lapisan latar yang benar-benar perlu kedalaman. */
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

  /* Tilt panel hero DIHAPUS. Panel itu berisi form transaksi (nomor ponsel,
     pilih nominal); memiringkannya mengikuti kursor membuat target klik
     bergeser dari posisi yang dilihat mata, dan efeknya tidak menyampaikan
     informasi apa pun. Sisa hover-nya diurus CSS (.tilt → transisi shadow).
     Jangan dihidupkan lagi tanpa alasan fungsional. */

  /* Rewrite semua <a data-link> ke URL environment aktif (ADR D10).
     Tautan ke layanan yang belum jalan tidak dibiarkan menunjuk ke port mati;
     status hidup/mati diambil dari /api/services, bukan diasumsikan.

     Status 'api_only' = API-nya menjawab tapi tidak ada halaman yang bisa
     dibuka manusia (kasus nyata: ppob-service :3000 hanya punya /api/*, jadi
     akarnya 404). Tombol tetap dinonaktifkan — mengirim pengunjung ke 404 lebih
     buruk daripada tombol yang jujur bilang belum siap. */
  const SERVICE_OF = { ppob: 'cell', news: 'news', market: 'market', app1: 'app1' };

  const ALASAN_MATI = {
    development: 'Layanan ini belum aktif.',
    api_only: 'Layanan ini belum punya halaman yang bisa dibuka.',
    not_configured: 'Alamat layanan ini belum dikonfigurasi.',
    unknown: 'Status layanan ini belum diketahui.',
  };

  /* Tautan ke layanan yang belum bisa dibuka.

     Dua hal yang diperbaiki dari versi sebelumnya:
     1. href dipaksa '#' — itu membuang tujuan yang masih berguna (mis. tombol
        hero aslinya menunjuk ke #ekosistem). Sekarang href asal dipertahankan
        kalau berupa anchor internal, dan pencegahan klik hanya dipasang untuk
        tautan yang benar-benar keluar.
     2. Labelnya tetap berbunyi "Buka UnifrasCell" padahal tidak membuka apa pun.
        Elemen boleh membawa data-label-pending berisi teks jujur penggantinya. */
  const disableLink = (a, reason) => {
    const asal = a.getAttribute('href') || '';
    const anchorInternal = asal.startsWith('#') && asal.length > 1;

    if (!anchorInternal) {
      a.setAttribute('href', '#');
      a.addEventListener('click', (e) => e.preventDefault());
      /* aria-disabled HANYA untuk tautan yang kliknya benar-benar dicegah.
         Memasangnya pada anchor internal yang masih menggulir halaman itu
         kontradiktif: pembaca layar mengumumkan "unavailable" padahal
         tautannya berfungsi. Bukti: .audit/tautan-pending.md (6 temuan). */
      a.setAttribute('aria-disabled', 'true');
    } else {
      a.removeAttribute('aria-disabled');
    }

    a.dataset.pending = '1';
    a.title = reason;

    const labelPending = a.dataset.labelPending;
    if (labelPending) {
      /* Ganti HANYA slot labelnya, bukan seluruh isi anchor.
         Beberapa anchor di sini adalah kartu utuh (judul + paragraf + statistik).
         Menimpa textContent-nya akan menghapus seluruh kartu. */
      const slot = a.querySelector('[data-label-slot]');
      if (slot) slot.textContent = labelPending;
      else if (!a.children.length) a.textContent = labelPending;
    }
  };

  const applyConfig = (cfg, services) => {
    if (!cfg || !cfg.links) return;
    document.querySelectorAll('a[data-link]').forEach((a) => {
      const key = a.dataset.link;
      const url = cfg.links[key];
      if (!url) return;

      const svc = SERVICE_OF[key];
      const state = svc && services ? services[svc] : null;
      if (key !== 'ppob' && svc && state && state.status !== 'online') {
        disableLink(a, ALASAN_MATI[state.status] || ALASAN_MATI.unknown);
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

  /* Kalimat banner tahap disusun dari status probe, bukan ditulis tetap di HTML.
     Versi lama menyatakan "UnifrasCell sudah dapat digunakan" secara permanen —
     tetap terbaca begitu walau layanannya belum bisa dibuka. */
  const renderStageNote = (services) => {
    const el = document.getElementById('stage-note-text');
    if (!el) return;
    const cell = services && services.cell ? services.cell.status : null;
    const lanjutan = {
      online: ' UnifrasCell sudah dapat digunakan.',
      api_only: ' UnifrasCell segera dibuka.',
    };
    el.textContent = 'UNIFRAS sedang dalam pengembangan aktif.' + (lanjutan[cell] || '');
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
    /* Angka katalog di hero: bukti bahwa UnifrasCell benar-benar jalan.
       Kalau API mati, elemen tetap '—' — tidak pernah diisi angka tebakan. */
    if (data && data.available === true) {
      /* Satu daftar, dua tempat: angka katalog dipakai di hero DAN di kartu
         UnifrasCell pada section portofolio. Elemen yang tidak ada dilewati. */
      [
        ['hero-produk', data.produk_aktif],
        ['hero-brand', data.brand_aktif],
        ['cell-produk', data.produk_aktif],
        ['cell-brand', data.brand_aktif],
        ['cell-kategori', data.kategori_aktif],
      ].forEach(([id, nilai]) => {
        const el = document.getElementById(id);
        if (el && Number.isFinite(Number(nilai))) countUp(el, Number(nilai));
      });
    }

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

  /* Status modul dari hasil probe. Gagal = 'dalam pengembangan', bukan ditebak aktif.
     'api_only' punya baris sendiri: datanya sudah nyata (API menjawab) tapi
     permukaan untuk pengguna belum ada, dan itu keadaan yang berbeda dari
     "belum dikerjakan". Warna amber sama seperti development karena bagi
     pengunjung hasilnya sama: belum bisa dipakai. */
  const SERVICE_STATE = {
    online: { dot: 'bg-[#4ade80]', title: 'Aktif' },
    api_only: { dot: 'bg-brand-amber', title: 'Backend siap, antarmuka belum' },
    development: { dot: 'bg-brand-amber', title: 'Dalam pengembangan' },
    not_configured: { dot: 'bg-outline', title: 'Belum tersedia' },
    unknown: { dot: 'bg-outline', title: 'Tidak diketahui' },
  };

  const renderServices = (data) => {
    /* Chip hero & badge kartu: teks status ditulis dari hasil probe, bukan
       di-hardcode di HTML. Sebelumnya HTML menyatakan "Tersedia sekarang" secara
       permanen — klaim yang tetap tampil walau layanannya 404. */
    const LABEL_CHIP = {
      online: { teks: 'Tersedia sekarang · UnifrasCell', kelas: 'chip chip-ok w-fit' },
      api_only: { teks: 'Segera dibuka · UnifrasCell', kelas: 'chip chip-amber w-fit' },
      development: { teks: 'Dalam pengembangan · UnifrasCell', kelas: 'chip chip-amber w-fit' },
      not_configured: { teks: 'Belum tersedia · UnifrasCell', kelas: 'chip w-fit' },
      unknown: { teks: 'Status belum diketahui', kelas: 'chip w-fit' },
    };
    const LABEL_BADGE = {
      online: { teks: 'Tersedia sekarang', kelas: 'badge-status badge-active' },
      api_only: { teks: 'Segera dibuka', kelas: 'badge-status badge-building' },
      development: { teks: 'Sedang dibangun', kelas: 'badge-status badge-building' },
      not_configured: { teks: 'Belum tersedia', kelas: 'badge-status badge-planned' },
      unknown: { teks: 'Status belum diketahui', kelas: 'badge-status badge-planned' },
    };

    const statusOf = (kunci) => {
      const entry = data && data.services ? data.services[kunci] : null;
      return entry && LABEL_BADGE[entry.status] ? entry.status : 'unknown';
    };

    document.querySelectorAll('[data-status-chip]').forEach((el) => {
      const meta = LABEL_CHIP[statusOf(el.dataset.statusChip)];
      el.textContent = meta.teks;
      el.className = meta.kelas;
    });
    document.querySelectorAll('[data-status-badge]').forEach((el) => {
      const meta = LABEL_BADGE[statusOf(el.dataset.statusBadge)];
      el.textContent = meta.teks;
      el.className = meta.kelas;
    });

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

  /* Reveal per-kata pada headline di seluruh situs. Re-animasi saat scroll keluar dan masuk lagi. */
  const splitWords = () => {
    const targets = document.querySelectorAll('[data-words]');
    if (!targets.length) return;

    if (reduceMotion) {
      targets.forEach((el) => {
        el.querySelectorAll('.word').forEach((w) => w.classList.add('is-in'));
      });
      return;
    }

    targets.forEach((el) => {
      if (el.dataset.wordsProcessed === 'true') return;
      el.dataset.wordsProcessed = 'true';
      const text = el.textContent;
      const words = text.trim().split(/\s+/);
      const frag = document.createDocumentFragment();
      words.forEach((w, idx) => {
        const mask = document.createElement('span');
        mask.className = 'word-mask';
        const span = document.createElement('span');
        span.className = 'word';
        span.textContent = w;
        mask.appendChild(span);
        frag.appendChild(mask);
        if (idx < words.length - 1) {
          frag.appendChild(document.createTextNode(' '));
        }
      });
      el.textContent = '';
      el.appendChild(frag);
    });

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.word').forEach((w) => w.classList.add('is-in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const wordSpans = entry.target.querySelectorAll('.word');
          if (entry.isIntersecting) {
            wordSpans.forEach((w) => w.classList.add('is-in'));
          } else {
            // Re-trigger: hapus is-in saat scroll keluar viewport
            wordSpans.forEach((w) => w.classList.remove('is-in'));
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    targets.forEach((el) => observer.observe(el));
  };

  /* Native Smooth Scroll for Internal Anchors */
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

    // 1. Update elemen data-quote (hero ticker & bento grid)
    [
      ['ihsg', data.ihsg, 2],
      ['usdidr', data.usdidr, 0],
    ].forEach(([key, quote, dec]) => {
      const boxes = document.querySelectorAll(`[data-quote="${key}"]`);
      boxes.forEach((box) => {
        const priceEl = box.querySelector('[data-price]');
        const changeEl = box.querySelector('[data-change]');

        if (!quote || !quote.available) {
          if (priceEl) priceEl.textContent = 'Belum ada data';
          if (changeEl) {
            changeEl.textContent = 'Dalam sinkronisasi';
            changeEl.className = 'text-[9px] text-slate-400 font-mono block notranslate';
          }
          return;
        }

        if (priceEl) {
          const prefix = key === 'usdidr' ? 'Rp ' : '';
          priceEl.textContent = `${prefix}${fmtNum(quote.price, dec)}`;
        }

        if (changeEl) {
          if (quote.change === null || quote.change_pct === null) {
            changeEl.textContent = '—';
            return;
          }
          const up = quote.change >= 0;
          changeEl.textContent = `${up ? '+' : '−'}${fmtNum(Math.abs(quote.change_pct), 2)}% ${up ? '▲' : '▼'}`;
          changeEl.className = `tabular text-[9px] font-bold font-mono ${
            up ? 'text-emerald-400' : 'text-rose-400'
          } notranslate`;
        }
      });
    });

    // 2. Update elemen ID spesifik hero ticker
    if (data.usdidr && data.usdidr.available) {
      const usdEl = document.getElementById('valas-usd-price');
      if (usdEl) usdEl.textContent = `Rp ${fmtNum(data.usdidr.price, 0)}`;
      const usdChg = document.getElementById('valas-usd-change');
      if (usdChg && data.usdidr.change_pct !== null) {
        const up = data.usdidr.change >= 0;
        usdChg.textContent = `${up ? '+' : '−'}${fmtNum(Math.abs(data.usdidr.change_pct), 2)}% ${up ? '▲' : '▼'}`;
        usdChg.className = `text-[9px] font-mono font-bold ${up ? 'text-emerald-400' : 'text-rose-400'} block notranslate`;
      }
    }

    if (data.ihsg && data.ihsg.available) {
      const ihsgEl = document.getElementById('ihsg-idx-price');
      if (ihsgEl) ihsgEl.textContent = `${fmtNum(data.ihsg.price, 2)}`;
      const ihsgChg = document.getElementById('ihsg-idx-change');
      if (ihsgChg && data.ihsg.change_pct !== null) {
        const up = data.ihsg.change >= 0;
        ihsgChg.textContent = `${up ? '+' : '−'}${fmtNum(Math.abs(data.ihsg.change_pct), 2)}% ${up ? '▲' : '▼'}`;
        ihsgChg.className = `text-[9px] font-mono font-bold ${up ? 'text-emerald-400' : 'text-rose-400'} block notranslate`;
      }
    }

    // 3. Update stamp waktu pembaruan
    const timeEl = document.getElementById('market-time') || document.getElementById('market-live-time');
    const stamp = data.ihsg?.market_time || data.usdidr?.market_time || data.fetched_at;
    if (timeEl && stamp) {
      timeEl.textContent = `Pembaruan: ${new Date(stamp).toLocaleString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
      })} WIB`;
    }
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

  const initCellWidget = (catalog, links, cellState) => {
    const form = document.getElementById('hero-quick-form') || document.getElementById('cell-widget');
    if (!form) return;

    const phone = document.getElementById('cell-phone');
    const nominal = document.getElementById('cell-nominal') || document.getElementById('cell-product');
    const submit = document.getElementById('cell-submit') || document.getElementById('cell-submit-btn');
    const badge = document.getElementById('cell-badge');
    const opLabel = document.getElementById('cell-operator') || document.getElementById('cell-operator-badge');
    const msg = document.getElementById('cell-msg');

    if (!phone) return;

    const ready = catalog && catalog.available;
    const bisaCheckout = Boolean(cellState && cellState.status === 'online');
    const statusCell = (cellState && cellState.status) || 'unknown';

    if (badge) {
      badge.textContent = ready ? 'Katalog aktif' : 'Dalam pengembangan';
      badge.className = `chip shrink-0 ${ready ? 'chip-ok' : 'chip-amber'}`;
    }

    const FALLBACK_ITEMS = [
      { brand: 'TELKOMSEL', code: 'T5', nominal: 5000, price: 5300 },
      { brand: 'TELKOMSEL', code: 'T10', nominal: 10000, price: 10250 },
      { brand: 'TELKOMSEL', code: 'T25', nominal: 25000, price: 25170 },
      { brand: 'TELKOMSEL', code: 'T50', nominal: 50000, price: 49950 },
      { brand: 'INDOSAT', code: 'I5', nominal: 5000, price: 5350 },
      { brand: 'INDOSAT', code: 'I10', nominal: 10000, price: 10300 },
      { brand: 'INDOSAT', code: 'I25', nominal: 25000, price: 25200 },
      { brand: 'INDOSAT', code: 'I50', nominal: 50000, price: 49900 },
      { brand: 'XL', code: 'X5', nominal: 5000, price: 5400 },
      { brand: 'XL', code: 'X10', nominal: 10000, price: 10350 },
      { brand: 'XL', code: 'X25', nominal: 25000, price: 25250 },
      { brand: 'XL', code: 'X50', nominal: 50000, price: 50100 },
      { brand: 'TRI', code: 'TRI5', nominal: 5000, price: 5250 },
      { brand: 'TRI', code: 'TRI10', nominal: 10000, price: 10200 },
      { brand: 'TRI', code: 'TRI25', nominal: 25000, price: 25150 },
      { brand: 'TRI', code: 'TRI50', nominal: 50000, price: 49800 },
      { brand: 'SMARTFREN', code: 'S5', nominal: 5000, price: 5200 },
      { brand: 'SMARTFREN', code: 'S10', nominal: 10000, price: 10150 },
      { brand: 'SMARTFREN', code: 'S25', nominal: 25000, price: 25100 },
      { brand: 'SMARTFREN', code: 'S50', nominal: 50000, price: 49750 },
      { brand: 'AXIS', code: 'AX5', nominal: 5000, price: 5300 },
      { brand: 'AXIS', code: 'AX10', nominal: 10000, price: 10250 },
      { brand: 'AXIS', code: 'AX25', nominal: 25000, price: 25200 },
      { brand: 'AXIS', code: 'AX50', nominal: 50000, price: 50000 },
    ];

    const activeItems = (catalog && catalog.items && catalog.items.length)
      ? catalog.items
      : FALLBACK_ITEMS;

    phone.disabled = false;

    const fillNominal = (brand) => {
      if (!nominal) return;
      const items = activeItems.filter((i) => i.brand === brand);
      nominal.innerHTML = '';

      if (!items.length) {
        nominal.disabled = true;
        if (submit) submit.disabled = true;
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

    const updatePricePreview = () => {
      const pricePreview = document.getElementById('cell-price-preview') || document.getElementById('cell-live-price');
      if (!pricePreview || !nominal) return;
      const selected = nominal.options[nominal.selectedIndex];
      if (selected && selected.dataset && selected.dataset.price) {
        pricePreview.textContent = `Rp ${Number(selected.dataset.price).toLocaleString('id-ID')}`;
        pricePreview.className = 'text-lg font-black font-mono text-white tracking-tight';
      } else {
        pricePreview.textContent = 'Rp —';
        pricePreview.className = 'text-lg font-black font-mono text-slate-400 tracking-tight';
      }
    };

    phone.addEventListener('input', () => {
      const digits = phone.value.replace(/\D/g, '');
      const brand = digits.length >= 4 ? detectBrand(digits) : null;

      if (brand) {
        if (opLabel) {
          opLabel.textContent = brand;
          opLabel.classList.remove('hidden');
        }
        fillNominal(brand);
      } else {
        if (opLabel) {
          opLabel.textContent = digits.length >= 4 ? 'Tidak Dikenal' : 'Otomatis';
        }
        if (nominal) {
          nominal.innerHTML = '';
          nominal.append(
            new Option(
              digits.length >= 4 ? 'Operator tidak dikenali' : 'Masukkan nomor lebih dulu',
              ''
            )
          );
          nominal.disabled = true;
        }
      }
      updatePricePreview();
      if (submit) submit.disabled = !(brand && (!nominal || nominal.value));
    });

    if (nominal) {
      nominal.addEventListener('change', () => {
        updatePricePreview();
        if (submit) submit.disabled = !nominal.value;
      });
    }

    const quickChips = form.querySelectorAll('[data-quick-nominal], .chip-nominal');
    quickChips.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.quickNominal || btn.dataset.nominal;
        if (!val || !nominal.options.length) return;
        for (let i = 0; i < nominal.options.length; i++) {
          const opt = nominal.options[i];
          const optText = opt.text.replace(/\D/g, '');
          if (opt.value.includes(val) || optText.startsWith(val)) {
            nominal.selectedIndex = i;
            updatePricePreview();
            if (submit) submit.disabled = !nominal.value;
            break;
          }
        }
      });
    });

    const submitAction = (e) => {
      if (e) e.preventDefault();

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
      const base = (links && links.ppob) || 'http://cell.localhost';
      try {
        const url = new URL('/checkout', base);
        url.searchParams.set('product', nominal.value);
        url.searchParams.set('phone', digits);

        msg.textContent = 'Mengalihkan ke UnifrasCell…';
        window.location.assign(url.toString());
      } catch (_err) {
        window.location.assign('http://cell.localhost/checkout?product=' + encodeURIComponent(nominal.value) + '&phone=' + digits);
      }
    };

    form.addEventListener('submit', submitAction);
    if (submit) {
      submit.addEventListener('click', submitAction);
    }
  };

  // fetch paralel, gagal = diam (tidak merusak halaman statis)
  const safeJson = (url) =>
    fetch(url, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

  
  /* ---------- ScrollExpand (Brand Ecosystem Showcase) ----------
     Porting vanilla JS performa tinggi dari komponen React-Bits.
     Membuka bingkai arsitektur ekosistem secara sinematik seiring guliran pengguna.
     Mati secara instan pada prefers-reduced-motion. */
  const initScrollExpand = () => {
    const root = document.querySelector("[data-scroll-expand]");
    if (!root) return;

    const track = root.querySelector("[data-se-track]");
    const stage = root.querySelector("[data-se-stage]");
    const frame = root.querySelector("[data-se-frame]");
    const media = root.querySelector("[data-se-media]");
    const title = root.querySelector("[data-se-title]");
    const overlay = root.querySelector("[data-se-overlay]");
    const scrim = root.querySelector("[data-se-scrim]");
    const hint = root.querySelector("[data-se-hint]");

    if (!track || !stage || !frame || !media) return;

    const config = {
      startWidth: 44,
      startHeight: 56,
      startRadius: 24,
      endRadius: 0,
      mediaZoom: 1.25,
      scrollDistance: 1.0,
      holdDistance: 0.25,
      smoothing: 0.1,
      overlayScrim: 0.5,
    };

    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const smoothstep = (edge0, edge1, x) => {
      const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
      return t * t * (3 - 2 * t);
    };

    let stageH = 0;
    let current = 0;
    let target = 0;
    let rafId = 0;
    let running = false;

    const applyProgress = (p) => {
      const e = smoothstep(0, 1, p);
      const w = config.startWidth + (100 - config.startWidth) * e;
      const h = config.startHeight + (100 - config.startHeight) * e;
      const ix = Math.max(0, (100 - w) / 2);
      const iy = Math.max(0, (100 - h) / 2);
      const r = config.startRadius + (config.endRadius - config.startRadius) * e;

      frame.style.clipPath = "inset(" + iy.toFixed(2) + "% " + ix.toFixed(2) + "% " + iy.toFixed(2) + "% " + ix.toFixed(2) + "% round " + r.toFixed(1) + "px)";
      media.style.transform = "scale(" + (config.mediaZoom + (1 - config.mediaZoom) * e).toFixed(3) + ")";

      if (scrim) {
        scrim.style.opacity = (config.overlayScrim * e).toFixed(3);
      }

      if (title) {
        const out = smoothstep(0.3, 0.75, p);
        title.style.opacity = (1 - out).toFixed(3);
        title.style.transform = "translate3d(0, " + (-32 * out).toFixed(1) + "px, 0) scale(" + (1 + 0.05 * out).toFixed(3) + ")";
      }

      if (hint) {
        const gone = smoothstep(0, 0.15, p);
        hint.style.opacity = (1 - gone).toFixed(3);
        hint.style.transform = "translate3d(0, " + (10 * gone).toFixed(1) + "px, 0)";
      }

      if (overlay) {
        const inn = smoothstep(0.65, 1, p);
        overlay.style.opacity = inn.toFixed(3);
        overlay.style.transform = "translate3d(0, " + (20 * (1 - inn)).toFixed(1) + "px, 0)";
        overlay.style.pointerEvents = inn > 0.8 ? "auto" : "none";
      }
    };

    const measure = () => {
      stageH = window.innerHeight;
      if (stageH <= 0) return;
      stage.style.height = stageH + "px";
      track.style.height = Math.round(stageH * (1 + config.scrollDistance + config.holdDistance)) + "px";
    };

    const readProgress = () => {
      const span = stageH * Math.max(0.01, config.scrollDistance);
      const top = track.getBoundingClientRect().top;
      return clamp(-top / span, 0, 1);
    };

    const tick = () => {
      const k = config.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * config.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0005) {
        current = target;
        running = false;
      }
      applyProgress(current);
      if (running) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      target = readProgress();
      if (reduceMotion || config.smoothing <= 0) {
        current = target;
        applyProgress(current);
        return;
      }
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
  };

  /* ---------- Sticky-Scroll Feature Lock (Tokenforge Modern System) ---------- */
  const initStickyScroll = () => {
    const container = document.getElementById('ekosistem');
    if (!container) return;

    const tabs = container.querySelectorAll('.tf-step-tab');
    const panels = container.querySelectorAll('.tf-showcase-panel');
    if (!tabs.length || !panels.length) return;

    const setActive = (idx) => {
      tabs.forEach((tab, i) => {
        const isCurrent = i === idx;
        tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        tab.classList.toggle('is-active', isCurrent);
        tab.classList.toggle('bg-white', isCurrent);
        tab.classList.toggle('border-[#E5E7EB]', isCurrent);
        tab.classList.toggle('shadow-sm', isCurrent);
        tab.classList.toggle('bg-transparent', !isCurrent);
        tab.classList.toggle('border-transparent', !isCurrent);

        const bar = tab.querySelector('.tf-step-bar');
        if (bar) {
          bar.classList.toggle('tf-step-bar-active', isCurrent);
          bar.classList.toggle('tf-step-bar-idle', !isCurrent);
        }
        const textH = tab.querySelector('h3');
        if (textH) {
          textH.className = `text-sm font-semibold transition-colors duration-200 ${
            isCurrent ? 'text-[#000036]' : 'text-[#5B6B84]'
          }`;
        }
      });

      panels.forEach((p, i) => {
        const isCurrent = i === idx;
        p.classList.toggle('is-active', isCurrent);
        p.classList.toggle('is-inactive', !isCurrent);
      });
    };

    let isClickScrolling = false;
    let clickTimeout = null;

    let ticking = false;
    const onScroll = () => {
      if (isClickScrolling) return;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const rect = container.getBoundingClientRect();
          const total = container.offsetHeight - window.innerHeight;
          const current = -rect.top;
          if (total > 0) {
            const progress = Math.max(0, Math.min(1, current / total));
            let idx = 0;
            if (progress >= 0.65) idx = 2;
            else if (progress >= 0.32) idx = 1;
            setActive(idx);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const stepOffsets = [0.05, 0.48, 0.88];

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        setActive(i);
        isClickScrolling = true;
        clearTimeout(clickTimeout);
        clickTimeout = setTimeout(() => {
          isClickScrolling = false;
        }, 900);

        const cTop = container.getBoundingClientRect().top + window.pageYOffset;
        const total = container.offsetHeight - window.innerHeight;
        const targetScroll = cTop + (total * (stepOffsets[i] ?? (i / 2)));
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      });
    });

    setActive(0);
  };

  /* ---------- Native High-Performance 120Hz Scrolling (Zero Wheel Hijacking) ---------- */
  const initLenisScroll = () => {
    // Gunakan native scrolling browser (seperti Tokenforge.io) tanpa pembajakan event wheel
    // Ini menjamin scroll via mouse wheel tidak pernah macet/deadlock saat elemen diklik
  };

  /* ---------- Hero Dashboard Continuous Scroll Scrub (1:1 Tokenforge ScrollTrigger Scale 1.0 -> 1.07) ---------- */
  const initDashboardExpand = () => {
    const hero = document.getElementById('hero');
    const wrapper = document.getElementById('dashboard-wrapper');
    if (!hero || !wrapper) return;

    let targetScale = 1.0;
    let currentScale = 1.0;
    let rafId = null;

    const render = () => {
      // Lerp 0.12 memberikan inersia redaman halus persis seperti GSAP ScrollTrigger scrub: 1.1!
      currentScale += (targetScale - currentScale) * 0.12;
      wrapper.style.transform = `scale3d(${currentScale.toFixed(4)}, ${currentScale.toFixed(4)}, 1)`;

      if (Math.abs(targetScale - currentScale) > 0.0005) {
        rafId = requestAnimationFrame(render);
      } else {
        wrapper.style.transform = `scale3d(${targetScale.toFixed(4)}, ${targetScale.toFixed(4)}, 1)`;
        rafId = null;
      }
    };

    const onScroll = () => {
      const rect = hero.getBoundingClientRect();
      const heroH = hero.offsetHeight || 800;
      // Progres gulir di dalam section hero dari 0 ke 1
      const progress = Math.min(1, Math.max(0, -rect.top / (heroH * 0.85)));
      targetScale = 1.0 + (progress * 0.07); // Tokenforge scale 1.000 -> 1.070

      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  /* ---------- Tokenforge Interactive Category Tabs (Click-to-Switch) ---------- */
  const initTokenforgeTabs = () => {
    const tabBtns = document.querySelectorAll('.tf-cat-btn');
    const panes = document.querySelectorAll('.tf-tab-pane');
    if (!tabBtns.length || !panes.length) return;

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab-target');

        tabBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          if (isActive) {
            b.className = 'tf-cat-btn is-active px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 bg-[#075AD2] text-white shadow-sm hover:bg-[#064cb3]';
          } else {
            b.className = 'tf-cat-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 bg-white text-[#5B6B84] border border-[#E5E7EB] hover:bg-slate-100 hover:text-[#000036]';
          }
        });

        panes.forEach((p, idx) => {
          const isMatch = String(idx) === target;
          p.classList.toggle('is-active', isMatch);
          p.classList.toggle('is-inactive', !isMatch);
        });
      });
    });
  };

  /* ---------- Staggered Scroll-Reveal Animations (Reversible on scroll out/in) ---------- */
  const initScrollReveals = () => {
    const reveals = document.querySelectorAll('.reveal-on-scroll');
    if (!reveals.length) return;

    if (!('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          } else {
            // Re-trigger: hapus is-revealed saat elemen keluar layar
            entry.target.classList.remove('is-revealed');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    reveals.forEach((el) => observer.observe(el));
  };

  initLenisScroll();
  initDashboardExpand();
  initTokenforgeTabs();
  initScrollReveals();
  initScrollExpand();
  splitWords();
  initSmoothScroll();
  initScrollSpy();

  /* Halaman sekunder (mis. /tentang) hanya butuh wordmark, reveal, dan
     penulisan ulang tautan. Fetch data pasar dilewati supaya tidak ada
     permintaan sia-sia dan tidak ada render ke elemen yang tidak ada. */
  const isLanding = Boolean(
    document.getElementById('market-panel') ||
    document.getElementById('cell-widget') ||
    document.getElementById('dashboard-wrapper') ||
    document.getElementById('pane-0')
  );

  if (!isLanding) {
    safeJson('/api/config').then((cfg) => {
      if (!cfg) return;
      safeJson('/api/services').then((svc) => applyConfig(cfg, svc && svc.services));
    });
    return;
  }

  /* Hero memuat indikator pasar realtime USD/IDR & IHSG di widget pojok kiri bawah. */
  Promise.all([
    safeJson('/api/config'),
    safeJson('/api/stats'),
    safeJson('/api/services'),
    safeJson('/api/pulsa'),
    safeJson('/api/market'),
  ]).then(([cfg, stats, services, pulsa, market]) => {
    applyConfig(cfg, services && services.services);
    renderStageNote(services && services.services);
    renderStats(stats);
    renderServices(services);
    initCellWidget(pulsa, cfg && cfg.links, services && services.services && services.services.cell);
    if (market) renderMarket(market);
  });

  // Polling pasar realtime berkala setiap 60 detik
  setInterval(() => {
    safeJson('/api/market').then((market) => {
      if (market) renderMarket(market);
    });
  }, 60000);
})();
