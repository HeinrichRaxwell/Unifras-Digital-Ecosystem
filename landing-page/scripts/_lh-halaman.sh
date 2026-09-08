#!/usr/bin/env bash
# Lighthouse untuk halaman NON-beranda. Kenapa terpisah dari _lh-a11y.sh:
# skor beranda 100 tidak membuktikan apa pun soal /login, /register, atau
# halaman legal — struktur DOM-nya beda total (form, tabel, teks panjang),
# dan justru di form itulah pelanggaran label & kontras biasa muncul.
#
# Catatan mesin sama seperti _lh-a11y.sh: --headless=new wajib, TEMP harus
# di dalam proyek, path argumen bergaya D:/... karena lighthouse native.
set -u
PROJ="D:/VsCode/Unifras-Project/landing-page"
cd "$PROJ" || exit 1

BASIS="${BASIS:-http://127.0.0.1:3001}"
HALAMAN="${HALAMAN:-/about /contact /login /register /syarat-ketentuan /kebijakan-privasi /kebijakan-refund}"

TMPDIR_WIN="$PROJ/.lhtmp"
export TMPDIR="$TMPDIR_WIN" TEMP="$TMPDIR_WIN" TMP="$TMPDIR_WIN"
mkdir -p "$TMPDIR_WIN"

for p in $HALAMAN; do
  nama=$(echo "$p" | tr -d '/' )
  # Profil Chromium per halaman: dua run yang berbagi --user-data-dir
  # kadang saling mengunci dan berakhir NO_FCP, bukan skor jelek.
  npx --yes lighthouse "$BASIS$p" \
    --only-categories=accessibility,best-practices,seo \
    --chrome-flags="--headless=new --no-sandbox --disable-gpu --user-data-dir=$TMPDIR_WIN/prof-$nama" \
    --output=json --output-path="$TMPDIR_WIN/$nama.json" --quiet >/dev/null 2>&1
  node "$PROJ/scripts/_lh-ringkas.mjs" "$TMPDIR_WIN/$nama.json" "$p"
done

# Catatan hasil (3 Sep 2026, semua 8 halaman diukur di :3001):
#   /  /about  /contact  /syarat-ketentuan  /kebijakan-privasi
#   /kebijakan-refund  -> a11y 100  bp 100  seo 100  bersih
#   /login  /register   -> a11y 100  bp 100  seo  66
#     Penyebab: is-crawlable(bobot 4.04) karena <meta name="robots"
#     content="noindex, follow">. Ini DISENGAJA — halaman autentikasi tidak
#     boleh masuk indeks, dan keduanya juga sudah tidak ada di sitemap.xml
#     (6 <url>, tanpa /login & /register). Jadi SEO 66 di dua halaman itu
#     adalah keadaan yang benar, bukan cacat yang harus dikejar ke 100.
