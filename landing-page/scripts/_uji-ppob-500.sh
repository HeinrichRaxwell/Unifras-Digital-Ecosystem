#!/usr/bin/env bash
# Ambil ISI galat 500 dari ppob-service :3010 /api/products.
# Skrip sebelumnya cuma melihat kode status; 500 bisa berarti DB, bisa berarti
# kode. Di sini badan respons + log server ikut ditangkap.
set -uo pipefail
export TMPDIR="D:/VsCode/Unifras-Project/landing-page/.lhtmp"
export TEMP="$TMPDIR" TMP="$TMPDIR"

LOG="D:/VsCode/Unifras-Project/landing-page/.audit/ppob-3010.log"
( cd "D:/VsCode/Unifras-Project/ppob-service" && PORT=3010 node server.js >"$LOG" 2>&1 ) &
PID=$!
trap 'kill "$PID" 2>/dev/null; wait "$PID" 2>/dev/null' EXIT

for _ in $(seq 1 20); do
  code=$(curl -s -m 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3010/health)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "health = $code"

echo "--- badan /api/products ---"
curl -s -m 8 http://127.0.0.1:3010/api/products | head -c 600
echo
echo "--- log server (12 baris terakhir) ---"
tail -12 "$LOG"
