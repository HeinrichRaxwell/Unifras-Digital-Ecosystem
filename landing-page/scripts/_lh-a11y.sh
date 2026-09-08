#!/usr/bin/env bash
# Lighthouse a11y/BP/SEO. Catatan mesin ini:
#  - WAJIB --headless=new (jendela bergrafis di latar tidak dirender Windows -> NO_FCP)
#  - TEMP diarahkan ke folder proyek (%TEMP% memberi EPERM)
#  - lighthouse & node adalah program NATIVE Windows: path MSYS (/d/...) TIDAK
#    diterjemahkan, jadi semua argumen path harus bergaya D:/... (forward slash).
set -u
PROJ="D:/VsCode/Unifras-Project/landing-page"
cd "$PROJ" || exit 1

# URL bisa ditimpa lewat env supaya skrip ini bisa dipakai bersama
# _dengan-server.sh (server uji :3014) tanpa mengharuskan :3001 hidup.
SASARAN="${URL:-http://127.0.0.1:3001/}"

TMPDIR_WIN="$PROJ/.lhtmp"
export TMPDIR="$TMPDIR_WIN"
export TEMP="$TMPDIR_WIN"
export TMP="$TMPDIR_WIN"
mkdir -p "$TMPDIR_WIN"

npx --yes lighthouse "$SASARAN" \
  --only-categories=accessibility,best-practices,seo \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu --user-data-dir=$TMPDIR_WIN/prof-home" \
  --output=json --output-path="$TMPDIR_WIN/home.json" --quiet 2>&1 | tail -3

node "$PROJ/scripts/_lh-report.mjs" "$TMPDIR_WIN/home.json"
