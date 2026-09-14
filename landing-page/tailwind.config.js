/**
 * UNIFRAS Landing Page — Tailwind config
 *
 * SUMBER WARNA (2026-09-02): satu keluarga biru-navy dari warna inti brand
 * #3B4574 yang ditetapkan founder, dipasangkan dengan putih. Palet Stitch lama
 * (#1E90FF electric blue + turunan Material-3 biru-langit) SUDAH TIDAK DIPAKAI:
 * #1E90FF hanya 3.24:1 di atas putih, jadi tidak pernah bisa memuat teks, dan
 * karakternya "template fintech" — bukan perusahaan.
 *
 * Skala brand-50..950 dihitung dan DIVERIFIKASI oleh scripts/_verif-skala.mjs
 * (29 pasangan peran, semua >= WCAG AA; jalankan ulang setiap kali menyentuh
 * nilai di bawah — script keluar dengan exit 1 kalau ada yang jatuh).
 *
 * Aturan pemakaian:
 *   brand-950 #0A1128  latar otoritas: hero, footer, section gelap
 *   brand-900 #141C38  kartu di dalam latar gelap
 *   brand-800 #1E2749  garis/pembatas di latar gelap
 *   brand-600 #3B4574  WARNA AKSI. Teks aksi di latar terang (9.17:1) DAN
 *                      latar tombol utama dengan teks putih (9.17:1).
 *   brand-700/800      hover/active tombol utama
 *   brand-300 #96A0C6  teks aksen di latar gelap
 *   brand-200 #C2C9DF  teks body di latar gelap
 *   brand-100/50       latar terang sekeluarga brand (kartu, panel)
 *   amber   #FFBF00    PENANDA saja (titik logo, satu langkah tujuan). Bukan CTA.
 *   hijau/oranye       HANYA status sukses / perlu perhatian.
 */
module.exports = {
  darkMode: 'class',
  content: ['./public/**/*.html', './public/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        /* ---------------------------------------------------------------
           Tokenforge Modern System Tokens (tokenforge.io)
           --------------------------------------------------------------- */
        tf: {
          primary: '#075AD2',
          secondary: '#000036',
          tertiary: '#5B6B84',
          neutral: '#F2F4F8',
          surface: '#FFFFFF',
          'on-surface': '#000036',
          border: '#E5E7EB',
          'accent-soft': '#EAF1FF',
          success: '#12805C',
          error: '#D92D20',
        },

        /* ---------------------------------------------------------------
           Skala brand — satu-satunya sumber biru di proyek ini.
           --------------------------------------------------------------- */
        brand: {
          50: '#F2F4F9',
          100: '#E1E5F0',
          200: '#C2C9DF',
          300: '#96A0C6',
          400: '#6D79A8',
          500: '#4F5A8C',
          600: '#3B4574',
          700: '#2A3358',
          800: '#1E2749',
          900: '#141C38',
          950: '#0A1128',
        },

        /* ---------------------------------------------------------------
           Token peran Material-3 (nama dipertahankan supaya kelas yang
           sudah terpasang di markup tetap hidup) — nilainya dipetakan ke
           keluarga brand di atas.
           --------------------------------------------------------------- */
        surface: '#0A1128',
        'surface-dim': '#070C1C',
        'surface-bright': '#1E2749',
        'surface-variant': '#1E2749',
        'surface-tint': '#96A0C6',
        'surface-container-lowest': '#070C1C',
        'surface-container-low': '#141C38',
        'surface-container': '#1A2340',
        'surface-container-high': '#1E2749',
        'surface-container-highest': '#2A3358',
        background: '#0A1128',
        'on-background': '#E1E5F0',
        'on-surface': '#E1E5F0',
        'on-surface-variant': '#C2C9DF',
        'inverse-surface': '#E1E5F0',
        'inverse-on-surface': '#1E2749',
        outline: '#6D79A8',
        'outline-variant': '#2A3358',

        primary: '#96A0C6',
        'on-primary': '#0A1128',
        'primary-container': '#3B4574',
        'on-primary-container': '#FFFFFF',
        'primary-fixed': '#E1E5F0',
        'primary-fixed-dim': '#C2C9DF',
        'on-primary-fixed': '#0A1128',
        'on-primary-fixed-variant': '#2A3358',
        'inverse-primary': '#3B4574',

        // Sekunder = amber penanda. Tetap ada supaya token tidak hilang, tapi
        // pemakaiannya dibatasi: titik logo & satu langkah tujuan.
        secondary: '#FFE2AB',
        'on-secondary': '#402D00',
        'secondary-container': '#FFBF00',
        'on-secondary-container': '#6D5000',
        'secondary-fixed': '#FFDFA0',
        'secondary-fixed-dim': '#FBBC00',
        'on-secondary-fixed': '#261A00',
        'on-secondary-fixed-variant': '#5C4300',

        tertiary: '#C2C9DF',
        'on-tertiary': '#1E2749',
        'tertiary-container': '#6D79A8',
        'on-tertiary-container': '#141C38',
        'tertiary-fixed': '#E1E5F0',
        'tertiary-fixed-dim': '#C2C9DF',
        'on-tertiary-fixed': '#0A1128',
        'on-tertiary-fixed-variant': '#2A3358',

        error: '#FFB4AB',
        'on-error': '#690005',
        'error-container': '#93000A',
        'on-error-container': '#FFDAD6',

        /* ---------------------------------------------------------------
           Alias brand yang dipakai langsung di markup.
           brand-blue sengaja TIDAK dihapus: 141 kelas di 11 berkas HTML
           memakainya. Nilainya diubah di sini, bukan di markup.

           POLARITAS (jangan dibalik lagi tanpa mengukur):
           `text-brand-blue` mayoritas berdiri di LATAR GELAP — 7 dari 11
           halaman ber-body `bg-brand-navy` dan nol `.section-light`. Jadi
           nilai DASAR-nya wajib versi TERANG (#96A0C6 = brand-300, 7.24:1
           di #0A1128), lalu di-remap jadi gelap (#3B4574, 9.17:1 di putih)
           oleh aturan `.section-light .text-brand-blue` di styles.css.

           Sempat disetel #3B4574 sebagai nilai dasar — akibatnya remap jadi
           no-op dan setiap aksen di hero/#worldmap/halaman auth jatuh ke
           2.04:1. Terdeteksi oleh scripts/_audit-layout.mjs, bukan oleh mata.
           --------------------------------------------------------------- */
        'brand-navy': '#0A1128',
        'brand-blue': '#38BDF8',
        'brand-blue-ink': '#2563EB', // versi GELAP untuk latar terang (9.17:1)
        'brand-amber': '#FFBF00',
        'brand-slate': '#C2C9DF',
        'level-1': '#141C38',
        'level-2': '#1E2749',
        'input-dark': '#070C1C',
        'ok-bg': '#0D2A1F',
        'ok-fg': '#4ADE80',

        /* --- Sistem peran warna (light-dominant) --- */
        'ink-950': '#0A1128',
        'ink-900': '#141C38',
        // Nama lama dipertahankan sebagai alias ke skala brand supaya CSS lama
        // tidak pecah; keduanya kini biru brand, bukan biru langit.
        'blue-700': '#3B4574',
        'blue-500': '#4F5A8C',
        'amber-500': '#FFBF00',

        canvas: '#F7F9FC',
        'surface-card': '#FFFFFF',
        'surface-muted': '#EEF3F8',
        line: '#D8E1EC',

        'text-strong': '#0A1128',
        'text-body': '#334155',
        // #64748B dibuang: 4.26:1 di atas #EEF3F8 dan 3.78:1 di atas #E1E5F0 —
        // dua latar yang benar-benar dipakai section muted & kartu rencana.
        // #5A6180 sekeluarga brand dan lolos AA di keempat latar terang.
        'text-muted': '#5A6180',

        success: '#15803D',
        'success-soft': '#EAF7EE',
        warning: '#B45309',
        'warning-soft': '#FFF6E6',
      },
      fontFamily: {
        serif: ['Newsreader', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Switzer', 'Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        'headline-xl': ['Plus Jakarta Sans', 'Inter'],
        'headline-lg': ['Plus Jakarta Sans', 'Inter'],
        'headline-lg-mobile': ['Plus Jakarta Sans', 'Inter'],
        'title-md': ['Plus Jakarta Sans', 'Inter'],
        'body-lg': ['Plus Jakarta Sans', 'Inter'],
        'body-md': ['Plus Jakarta Sans', 'Inter'],
        'label-md': ['Plus Jakarta Sans', 'Inter'],
        'label-sm': ['Plus Jakarta Sans', 'Inter'],
      },
      fontSize: {
        'display-xl': ['64px', { lineHeight: '68px', letterSpacing: '-0.035em', fontWeight: '700' }],
        'headline-xl': ['48px', { lineHeight: '56px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'headline-lg-mobile': ['24px', { lineHeight: '32px', fontWeight: '700' }],
        'title-md': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'label-md': ['14px', { lineHeight: '20px', letterSpacing: '0.01em', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.05em', fontWeight: '600' }],
      },
      spacing: {
        unit: '8px',
        gutter: '24px',
        'margin-mobile': '16px',
        'margin-desktop': '48px',
        'container-max': '1280px',
      },
      maxWidth: {
        'container-max': '1280px',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
        '2xl': '1rem',
        full: '9999px',
      },
      boxShadow: {
        // Bayangan netral: dulu bertint biru terang (rgba(59,69,116,.34)) yang
        // menghasilkan pendar. Sekarang bayangan hitam-navy rendah opasitas —
        // kedalaman datang dari elevasi, bukan dari cahaya.
        soft: '0 12px 40px -12px rgba(10,17,40,.55)',
        raise: '0 1px 2px rgba(10,17,40,.04), 0 8px 24px -16px rgba(10,17,40,.18)',
        lift: '0 12px 32px -14px rgba(10,17,40,.28)',
      },
      transitionTimingFunction: {
        enter: 'cubic-bezier(.22,1,.36,1)',
        exit: 'cubic-bezier(.4,0,1,1)',
      },
    },
  },
  plugins: [],
};
