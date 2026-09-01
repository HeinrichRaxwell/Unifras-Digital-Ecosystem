/**
 * Render halaman legal dari vault Obsidian ke HTML statis.
 * Sumber tetap satu: dokumen di vault. Jangan tulis ulang isinya di sini.
 *
 *   node scripts/build-legal.mjs
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const VAULT = process.env.UNIFRAS_VAULT || 'D:\\Unifras\\Unifras';
const OUT = path.join(import.meta.dirname, '..', 'public');

const PAGES = [
  { src: 'Privacy Policy.md', slug: 'kebijakan-privasi', title: 'Kebijakan Privasi' },
  { src: 'Terms of Service.md', slug: 'syarat-ketentuan', title: 'Syarat & Ketentuan' },
  { src: 'Refund and Cancellation Policy.md', slug: 'kebijakan-refund', title: 'Kebijakan Refund' },
  { src: 'Contact Us.md', slug: 'contact', title: 'Hubungi Kami' },
];

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Vault menyimpan nama mitra dan nama komponen internal untuk keperluan audit.
 * Halaman publik tidak menyebutnya: identitas mitra itu rahasia dagang, dan
 * nama komponen internal tidak berarti apa pun bagi pembaca.
 */
const REDACT = [
  [/\b(?:PPOB Aggregator\s*)?\(?Digiflazz\)?\b/gi, 'mitra penyedia produk digital'],
  [/\bprovider Digiflazz & Midtrans\b/gi, 'mitra penyedia produk digital dan mitra pembayaran'],
  [/\bMidtrans\s*\/\s*Xendit\b/gi, 'mitra pembayaran resmi'],
  [/\bMidtrans\s+IRIS\b/gi, 'kanal pencairan resmi'],
  [/\*\*Midtrans\*\*\s+dan\s+\*\*Xendit\*\*/gi, 'mitra pembayaran resmi berlisensi'],
  [/\bMidtrans\b/gi, 'mitra pembayaran resmi'],
  [/\bGigantum\b/gi, 'penyedia data pasar'],
  [/\[\[BullMQ & Redis\]\]/g, 'sistem antrean otomatis'],
  [/\bBullMQ(?:\s*&\s*Redis)?\b/gi, 'sistem antrean otomatis'],
  [/\[\[PPOB Service\]\]/g, 'layanan UnifrasCell'],
  [/\[\[Central Brain[^\]]*\]\]/g, 'sistem akun terpusat'],
  [/\bCentral Brain\b/gi, 'sistem akun terpusat'],
  [/\[\[Single Sign-On \(SSO\)\]\]/g, 'akun terpadu UNIFRAS'],
  [/\[\[News Service\]\]/g, 'portal berita UNIFRAS'],
  [/\[\[Wallet System\]\]/g, 'Saldo Wallet UNIFRAS'],
  [/`api_logs`/g, 'catatan log transaksi'],
  [/\bppob\.unifras\.com\b/gi, 'cell.unifras.com'],
  /* Nama status internal sistem (`PPOB_STATUS: FAILED`) tidak berarti apa pun
     bagi pembaca; yang dia butuh tahu adalah kondisinya, bukan nama kolomnya. */
  [/`?PPOB_STATUS:\s*FAILED`?/g, 'transaksi dinyatakan gagal oleh mitra'],
  [/`?PPOB_STATUS:\s*SUCCESS`?/g, 'transaksi dinyatakan berhasil'],
  [/`?PPOB_STATUS:\s*PENDING`?/gi, 'transaksi masih diproses'],
  [/`PAID`/g, 'lunas'],
  /* Rujukan ke dokumen internal vault: pembaca tidak punya aksesnya, dan
     menyebut namanya membocorkan struktur dokumen internal. Klausanya dibuang
     utuh, isi kewajibannya tetap tertulis di kalimat yang sama. */
  [/,?\s*sebagaimana diatur dalam \[\[[^\]]+\]\]/gi, ''],
  [/\s*\(lihat \[\[[^\]]+\]\]\)/gi, ''],
  [/\s*Rujukan(?: rinci| kanonikal)?:\s*\[\[[^\]]+\]\](?:\s*(?:&|dan)\s*\[\[[^\]]+\]\])*\.?/gi, ''],
  /* Jaring terakhir: wikilink apa pun yang namanya berbentuk TOKEN_KAPITAL
     (khas berkas vault) diganti frasa umum, bukan dibiarkan bocor. */
  [/\[\[[A-Z][A-Z0-9]*(?:[_&\s]+[A-Z][A-Z0-9]*)+\]\]/g, 'dokumen kebijakan internal'],
  // Sebutan ganda setelah penggantian, mis. "mitra pembayaran resmi (mitra pembayaran resmi)"
  [/\bmitra pembayaran resmi\s*\((?:mitra pembayaran resmi)\)/gi, 'mitra pembayaran resmi'],
  [/\bmitra penyedia produk digital\s*\((?:mitra penyedia produk digital)\)/gi, 'mitra penyedia produk digital'],
];

/**
 * Setelah nama mitra diganti frasa umum, kurung penjelasnya jadi mengulang
 * kata yang sama ("Payment Gateway (mitra pembayaran resmi)"). Rapikan supaya
 * kalimatnya tetap enak dibaca.
 */
const TIDY = [
  /* Penggantian di atas kadang menghasilkan kurung yang cuma mengulang judul
     kalimatnya sendiri. Judulnya dibiarkan, kurungnya dibuang. */
  [/\bStatus Transaksi Gagal dari Supplier\s*\(transaksi dinyatakan gagal oleh mitra\)/gi, 'Transaksi Gagal di Sisi Mitra Penyedia'],
  [/\bTransaksi Berhasil\s*\(transaksi dinyatakan berhasil\)/gi, 'Transaksi Berhasil'],
  [/\bjadwal payout kanal pencairan resmi\b/gi, 'jadwal pencairan melalui kanal resmi'],
  [/\bPayment Gateway\s*\(mitra pembayaran resmi\)/gi, 'mitra pembayaran resmi'],
  [/\bpenyedia gerbang pembayaran\s*\(mitra pembayaran resmi\)/gi, 'mitra pembayaran resmi'],
  [/\bgerbang pembayaran\s*\(\*?Payment Gateway\*?\)/gi, 'mitra pembayaran resmi'],
  [/\bpenyedia server PPOB\s*\(mitra penyedia produk digital\)/gi, 'mitra penyedia produk digital'],
  [/\bserver provider\s*\(mitra penyedia produk digital\)/gi, 'mitra penyedia produk digital'],
  [/\bprovider\s*\(mitra penyedia produk digital\)/gi, 'mitra penyedia produk digital'],
  [/\bsistem mitra pembayaran resmi\)/gi, 'sistem mitra pembayaran resmi'],
  // Sisa kurung kosong atau berisi spasi
  [/\s*\(\s*\)/g, ''],
];

const redact = (s) => {
  let out = REDACT.reduce((acc, [re, to]) => acc.replace(re, to), s);
  out = TIDY.reduce((acc, [re, to]) => acc.replace(re, to), out);
  return out;
};

/* Wikilink yang menunjuk dokumen resmi yang MEMANG terbit di web: diubah jadi
   tautan nyata dengan nama Indonesia yang dipakai di navigasi, bukan nama
   berkas vault-nya. Pembaca dapat rujukan yang bisa diklik, bukan judul asing. */
const PETA_DOKUMEN = {
  'Privacy Policy': ['Kebijakan Privasi', '/kebijakan-privasi'],
  'Terms of Service': ['Syarat &amp; Ketentuan', '/syarat-ketentuan'],
  'Refund and Cancellation Policy': ['Kebijakan Refund', '/kebijakan-refund'],
  'Contact Us': ['Hubungi Kami', '/contact'],
};

/** Inline: bold, italic, code, link. Wikilink dijadikan teks biasa. */
function inline(s) {
  let out = esc(s);
  /* Emoji dekoratif dibuang di seluruh badan dokumen, bukan hanya di judul:
     halaman legal bersifat resmi, dan pembaca layar mengucapkan nama tiap
     emoji ("shield", "scroll") sebelum teks yang sebenarnya. */
  out = out.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/^\s+/, '');
  out = out.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => {
    const peta = PETA_DOKUMEN[a.trim()];
    if (peta) {
      const [teks, href] = peta;
      return `<a href="${href}" class="text-brand-blue underline decoration-brand-blue/40 hover:text-white">${b || teks}</a>`;
    }
    return b || a;
  });
  out = out.replace(/`([^`]+)`/g, '<code class="rounded bg-level-2 px-1.5 py-0.5 text-[0.9em]">$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-white">$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  out = out.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-brand-blue underline decoration-brand-blue/40 hover:text-white">$1</a>'
  );
  return out;
}

/**
 * Buang metadata khas Obsidian yang tidak layak tampil di halaman resmi:
 * tag `#unifras/...`, baris "Terakhir Diperbarui"/"Versi Dokumen", dan
 * separator pembuka. Tanggal versi ditarik keluar untuk dipakai di header.
 */
function stripVaultMeta(md) {
  let version = null;
  const kept = [];
  const lines = md.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const bare = line.replace(/[*_]/g, '').trim();

    if (/^#[\w-]+\/[\w-]+(\s+#[\w-]+\/[\w-]+)*$/.test(bare)) continue;
    if (/^Versi Dokumen\s*:/i.test(bare)) continue;

    const upd = /^Terakhir Diperbarui\s*:\s*(.+)$/i.exec(bare);
    if (upd) {
      version = upd[1].trim();
      continue;
    }
    kept.push(line);
  }

  // Rapikan garis pemisah dan baris kosong yang menumpuk di awal dokumen
  let out = kept.join('\n').replace(/^\s*(?:-{3,}\s*)+/m, '');
  out = out.replace(/\n{3,}/g, '\n\n');
  return { md: out.trim(), version };
}

/** Markdown subset yang benar-benar dipakai dokumen legal. */
function toHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let list = null;
  let table = null;
  let para = [];
  const toc = [];

  const flushPara = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`);
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      out.push(`</${list}>`);
      list = null;
    }
  };
  const flushTable = () => {
    if (!table) return;
    const [head, ...rows] = table;
    out.push('<div class="overflow-x-auto"><table class="w-full border-collapse text-left">');
    out.push(
      `<thead><tr>${head
        .map((c) => `<th class="border-b border-outline-variant px-3 py-2 text-label-md text-white">${inline(c)}</th>`)
        .join('')}</tr></thead><tbody>`
    );
    for (const r of rows) {
      out.push(
        `<tr>${r
          .map((c) => `<td class="border-b border-level-2 px-3 py-2 align-top">${inline(c)}</td>`)
          .join('')}</tr>`
      );
    }
    out.push('</tbody></table></div>');
    table = null;
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushTable();
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (!line.trim()) {
      flushAll();
      continue;
    }

    // tabel
    if (/^\|/.test(line)) {
      flushPara();
      flushList();
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue; // baris pemisah
      (table ??= []).push(cells);
      continue;
    }
    flushTable();

    // heading
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      flushAll();
      const lvl = h[1].length;
      /* Emoji dekoratif di judul vault dibuang: halaman ini resmi, dan pembaca
         layar mengucapkan nama tiap emoji sebelum judulnya. */
      const text = h[2]
        .replace(/[#*`]/g, '')
        .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (lvl === 1) continue; // judul dokumen dipakai sebagai judul halaman
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .slice(0, 60);
      if (lvl === 2) toc.push({ id, text });
      const cls =
        lvl === 2
          ? 'mt-12 scroll-mt-28 text-headline-lg-mobile font-bold text-white md:text-[26px]'
          : 'mt-8 scroll-mt-28 text-title-md font-semibold text-white';
      out.push(`<h${lvl} id="${id}" class="${cls}">${inline(text)}</h${lvl}>`);
      continue;
    }

    // blockquote
    if (/^>\s?/.test(line)) {
      flushAll();
      out.push(
        `<blockquote class="border-l-2 border-brand-blue/60 bg-level-1/60 px-4 py-3 text-on-surface-variant">${inline(
          line.replace(/^>\s?/, '')
        )}</blockquote>`
      );
      continue;
    }

    // list
    const li = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(line);
    if (li) {
      flushPara();
      const ordered = /^\s*\d+\./.test(line);
      const want = ordered ? 'ol' : 'ul';
      if (list !== want) {
        flushList();
        list = want;
        out.push(
          `<${want} class="flex flex-col gap-2 ${ordered ? 'list-decimal' : 'list-disc'} pl-5">`
        );
      }
      out.push(`<li>${inline(li[1])}</li>`);
      continue;
    }
    flushList();

    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      flushAll();
      out.push('<hr class="my-10 border-outline-variant/50">');
      continue;
    }

    para.push(line.trim());
  }

  flushAll();
  return { html: out.join('\n'), toc };
}

const shell = ({ title, slug, body, toc, updated }) => `<!DOCTYPE html>
<html class="dark" lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} — UNIFRAS</title>
<meta name="description" content="${esc(title)} PT Unifras Digital Ekosistem.">
<meta name="theme-color" content="#0A1128">
<link rel="canonical" href="https://unifras.com/${slug}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0&display=swap" rel="stylesheet">
<link href="/css/app.css" rel="stylesheet">
<noscript><style>.material-symbols-outlined{visibility:visible}</style></noscript>
</head>
<body>
<nav class="sticky top-0 z-50 border-b border-outline-variant/60 bg-brand-navy/85 backdrop-blur-lg">
  <div class="container-max flex h-20 items-center justify-between px-margin-mobile md:px-margin-desktop">
    <a href="/" class="flex items-center gap-2.5" aria-label="UNIFRAS — beranda">
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs><linearGradient id="lg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#7DC0FF"/><stop offset="1" stop-color="#1E90FF"/></linearGradient></defs>
        <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="url(#lg)" stroke-width="1.5"/>
        <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="url(#lg)" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
      </svg>
      <svg class="wordmark wordmark-nav" viewBox="0 0 296 44" fill="none" role="img" aria-label="UNIFRAS">
  <title>UNIFRAS</title>
  <path class="wm-base" d="M2 11l9.6-9v25.6c0 4.7 3.2 7.5 8.1 7.5s8.1-2.8 8.1-7.5V2h9.6v25.9c0 9.2-6.9 15-17.7 15S2 37.1 2 27.9V11z"/>
  <path class="wm-hl" d="M46 2h10.7l14.5 24.5V11l9.3-9v40H69.8L55.3 17.1V42H46V2z"/>
  <path class="wm-base" d="M90 11l9.7-9v40H90V11z"/>
  <path class="wm-hl" d="M109 11l9.6-9h18v8.5h-18v8.2h15.5V27h-15.5v15H109V11z"/>
  <path class="wm-base" d="M146 2h17.9c8.9 0 14.6 5 14.6 12.8 0 5.4-2.8 9.3-7.5 11.2L182 42h-11.4l-8.3-14.6h-5.6V42H146V2zm9.7 8.3v9.7h7.4c3.5 0 5.7-1.8 5.7-4.9s-2.2-4.8-5.7-4.8h-7.4z"/>
  <path class="wm-hl" d="M205.6 2h8.8L230 42h-9.7l-10.3-28.5L199.7 42H190L205.6 2z"/>
  <path class="wm-base" d="M254.6 42.8c-9.3 0-15.5-4.9-15.9-12.7h9.8c.3 3.2 2.7 5 6.3 5 3.5 0 5.7-1.6 5.7-4 0-2.2-1.6-3.5-5.4-4.4l-5.3-1.2c-7-1.6-10.5-5.4-10.5-11.4 0-7.4 6-12.3 14.8-12.3 9 0 14.7 4.7 15.1 12.2h-9.6c-.3-2.8-2.4-4.5-5.6-4.5-3.2 0-5.2 1.5-5.2 3.8 0 2 1.5 3.3 5.1 4.1l5.4 1.3c7.3 1.7 10.8 5.5 10.8 11.5 0 7.7-6.1 12.6-15.5 12.6z"/>

  <circle class="wm-dot" cx="288" cy="7" r="4.4"/>
</svg>
    </a>
    <a class="inline-flex items-center gap-1.5 text-label-md font-medium text-on-surface-variant transition-colors hover:text-white" href="/">
      <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span> Beranda
    </a>
  </div>
</nav>

<main class="section">
  <div class="container-max grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_260px]">
    <article>
      <p class="eyebrow mb-3">Dokumen resmi</p>
      <h1 class="mb-3 text-[32px] font-bold tracking-[-0.02em] text-white md:text-headline-xl">${esc(title)}</h1>
      <p class="mb-10 text-label-md text-on-surface-variant">Terakhir diperbarui ${updated} · PT Unifras Digital Ekosistem</p>
      <div class="legal-prose">
${body}
      </div>
    </article>

    <aside class="lg:sticky lg:top-28 lg:self-start">
      <p class="mb-3 text-label-sm uppercase tracking-wider text-on-surface-variant">Daftar isi</p>
      <nav class="flex flex-col gap-1 border-l border-outline-variant/60 pl-3">
${toc.map((t) => `        <a class="py-1 text-label-md text-on-surface-variant transition-colors hover:text-brand-blue" href="#${t.id}">${esc(t.text)}</a>`).join('\n')}
      </nav>
      <div class="mt-8 rounded-xl border border-level-2 bg-level-1 p-4">
        <p class="mb-2 text-label-md font-semibold text-white">Dokumen lain</p>
        <ul class="flex flex-col gap-1.5 text-label-md text-on-surface-variant">
${PAGES.filter((p) => p.slug !== slug)
  .map((p) => `          <li><a class="transition-colors hover:text-brand-blue" href="/${p.slug}">${esc(p.title)}</a></li>`)
  .join('\n')}
        </ul>
      </div>
    </aside>
  </div>
</main>

<footer class="border-t border-outline-variant/40 bg-surface-container-lowest">
  <div class="container-max flex flex-col gap-2 px-margin-mobile py-10 md:flex-row md:items-center md:justify-between md:px-margin-desktop">
    <p class="text-label-sm normal-case tracking-normal text-on-surface-variant/70">© ${new Date().getFullYear()} UNIFRAS Digital Ekosistem. Seluruh hak cipta dilindungi undang-undang.</p>
    <a class="text-label-md text-brand-blue hover:text-white" href="/">Kembali ke beranda</a>
  </div>
</footer>

<!-- app.js dipakai juga di halaman legal: wordmark SVG, tahun footer, navbar,
     dan penulisan ulang tautan layanan diambil dari /api/config. Fetch data
     pasar dilewati sendiri karena elemennya tidak ada di halaman ini. -->
<script src="/js/app.js" defer></script>
</body>
</html>
`;

await mkdir(OUT, { recursive: true });
const today = new Date().toLocaleDateString('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

for (const page of PAGES) {
  const source = await readFile(path.join(VAULT, page.src), 'utf8');
  const { md, version } = stripVaultMeta(source);
  const { html, toc } = toHtml(redact(md));

  // Verifikasi: nama mitra tidak boleh lolos ke halaman publik.
  const leaked = ['Digiflazz', 'Gigantum', 'Midtrans', 'Xendit', 'BullMQ', 'Central Brain'].filter(
    (n) => new RegExp(n, 'i').test(html)
  );
  if (leaked.length) {
    console.error(`  GAGAL ${page.slug}: masih menyebut ${leaked.join(', ')}`);
    process.exitCode = 1;
  }

  /* Nama berkas vault berbentuk TOKEN_KAPITAL_BERSAMBUNG juga rahasia internal.
     Dijaga dengan pola, bukan daftar nama, supaya dokumen baru ikut tertangkap. */
  const dokumenInternal = [
    ...new Set(
      (html.match(/\b[A-Z][A-Z0-9]+(?:_(?:&amp;|&)?_?[A-Z][A-Z0-9]*)+\b/g) || []).filter(
        (n) => !['UU_PDP', 'PT_PMA'].includes(n)
      )
    ),
  ];
  if (dokumenInternal.length) {
    console.error(`  GAGAL ${page.slug}: menyebut dokumen internal ${dokumenInternal.join(', ')}`);
    process.exitCode = 1;
  }

  const file = path.join(OUT, `${page.slug}.html`);
  await writeFile(
    file,
    shell({ ...page, body: html, toc, updated: version || today }),
    'utf8'
  );
  console.log(
    `${page.slug}.html  ${toc.length} bagian  ${html.length} bytes  diperbarui ${version || today}`
  );
}
