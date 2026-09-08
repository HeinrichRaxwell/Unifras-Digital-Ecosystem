#!/usr/bin/env bash
# Jalankan perintah apa pun DENGAN landing-page hidup, lalu matikan lagi.
#
# Alasannya: background process yang dispawn lewat tool terminal ternyata tidak
# selamat antar-turn (terbukti: :3001 dan :3009 mati sendiri, probe langsung
# ERR_CONNECTION_REFUSED). Jadi setiap pengukuran browser harus membawa
# servernya sendiri di dalam satu proses bash.
#
# Pakai: bash scripts/_dengan-server.sh "node scripts/_probe-klaim.mjs"
#        PORT=3014 bash scripts/_dengan-server.sh "..."
#
# Hanya PID yang dispawn skrip ini yang dimatikan.
set -uo pipefail
cd "D:/VsCode/Unifras-Project/landing-page" || exit 1

PORT="${PORT:-3014}"
export TMPDIR="D:/VsCode/Unifras-Project/landing-page/.lhtmp"
export TEMP="$TMPDIR" TMP="$TMPDIR"

PORT="$PORT" node server.js >".audit/server-$PORT.log" 2>&1 &
PID=$!
trap 'kill "$PID" 2>/dev/null; wait "$PID" 2>/dev/null' EXIT

siap=0
for _ in $(seq 1 25); do
  code=$(curl -s -m 2 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")
  if [ "$code" = "200" ]; then siap=1; break; fi
  sleep 1
done

if [ "$siap" != "1" ]; then
  echo "GAGAL: server :$PORT tidak siap. Log:"
  tail -8 ".audit/server-$PORT.log"
  exit 1
fi

echo "server :$PORT siap"
URL="http://127.0.0.1:$PORT/" bash -c "$1"
