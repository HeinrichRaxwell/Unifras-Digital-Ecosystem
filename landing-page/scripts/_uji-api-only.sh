#!/usr/bin/env bash
# Uji end-to-end status "api_only" di browser nyata.
#
# Kenapa satu skrip: dua server uji (ppob :3010, landing :3009) mati antar-turn
# saat dijalankan sebagai background process terpisah, jadi probe browser
# sempat mengukur saat ppob sudah mati -> chip terbaca "Dalam pengembangan"
# padahal yang mau diuji jalur "api_only". Di sini keduanya hidup, diukur, lalu
# dimatikan dalam satu rentang waktu.
#
# Hanya PID yang dispawn skrip ini yang di-kill. Tidak menyentuh node lain.
set -uo pipefail
cd "D:/VsCode/Unifras-Project/landing-page" || exit 1

export TMPDIR="D:/VsCode/Unifras-Project/landing-page/.lhtmp"
export TEMP="$TMPDIR" TMP="$TMPDIR"

# Memakai mock, bukan ppob-service asli: Postgres (Docker) mati, sehingga
# /api/products asli balas 500 dan jalur `api_only` tidak pernah tercapai.
# Yang diuji di sini adalah logika landing page, jadi mock sudah cukup dan
# hasilnya deterministik.
#
# Port 3010 DIHINDARI: ada ppob-service sisa (PID lain) yang masih memegang
# 0.0.0.0:3010 dan [::]:3010. Mock hanya bind 127.0.0.1, jadi `localhost` di
# sisi landing resolve ke ::1 dan nyampe ke proses lama itu (balas 500) —
# hasil uji jadi menyesatkan. Pakai port bebas + IP eksplisit 127.0.0.1.
PORT=3013 MODE="${MODE:-api_only}" node scripts/_mock-api-only.mjs >/dev/null 2>&1 &
PID_PPOB=$!
PORT=3014 URL_PPOB=http://127.0.0.1:3013 node server.js >/dev/null 2>&1 &
PID_LP=$!

bersihkan() {
  kill "$PID_PPOB" "$PID_LP" 2>/dev/null
  wait "$PID_PPOB" "$PID_LP" 2>/dev/null
}
trap bersihkan EXIT

# Tunggu keduanya benar-benar menjawab, bukan tidur buta.
for _ in $(seq 1 25); do
  a=$(curl -s -m 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3013/api/products)
  b=$(curl -s -m 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3014/ )
  [ "$a" = "200" ] && [ "$b" = "200" ] && break
  sleep 1
done
echo "mock :3013 /api/products = $a | landing :3014 / = $b"

echo "--- /api/services (ringkas) ---"
curl -s -m 10 http://127.0.0.1:3014/api/services \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);for(const[k,v]of Object.entries(j.services))console.log('  '+k.padEnd(7),v.status.padEnd(15),'api='+(v.http??'-'),'ui='+((v.ui&&v.ui.http)??'-'));});"

echo "--- render di browser (MODE=${MODE:-api_only}) ---"
URL="http://127.0.0.1:3014/" node scripts/_probe-status.mjs 2>&1 | head -18
