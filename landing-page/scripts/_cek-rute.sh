#!/usr/bin/env bash
# Cek SEMUA tautan internal di header & footer benar-benar menjawab 2xx/3xx.
#
# Kenapa perlu: _probe-tautan.mjs melaporkan tautan internal sebagai
# "internal: /masuk" tanpa menguji apakah rutenya ada. Header & footer adalah
# tempat tautan mati paling sering lolos, karena tidak pernah diklik saat
# mengecek isi halaman.
set -uo pipefail
cd "D:/VsCode/Unifras-Project/landing-page" || exit 1

PORT="${PORT:-3016}"
PORT="$PORT" node server.js >".audit/server-$PORT.log" 2>&1 &
PID=$!
trap 'kill "$PID" 2>/dev/null; wait "$PID" 2>/dev/null' EXIT

for _ in $(seq 1 25); do
  code=$(curl -s -m 2 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")
  [ "$code" = "200" ] && break
  sleep 1
done

echo "server :$PORT -> $code"
echo "--- rute internal yang dipakai header/footer ---"
for p in / /masuk /login /daftar /tentang /about /kontak /contact \
         /produk/berita /produk/market /produk/usaha \
         /kebijakan-privasi /syarat-ketentuan /kebijakan-refund; do
  c=$(curl -s -m 4 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT$p")
  printf '%-22s %s\n' "$p" "$c"
done
