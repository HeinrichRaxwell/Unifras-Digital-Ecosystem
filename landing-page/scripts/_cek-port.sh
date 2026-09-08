#!/usr/bin/env bash
# Cek port uji mana yang masih dipegang proses lain.
# Ini penting: run sebelumnya memberi hasil bertentangan (curl langsung ke
# :3010 = 200, tapi probe landing melaporkan api=500). Dugaan: ada server
# landing SISA di :3009 dari background process terdahulu, sehingga server
# baru gagal bind (EADDRINUSE) lalu mati, dan yang menjawab adalah proses lama
# yang sudah men-cache hasil probe ke ppob-service asli (500, DB mati).
for p in 3009 3010 3011 3012; do
  listen=$(netstat -ano 2>/dev/null | grep LISTENING | grep -c ":$p ")
  pid=$(netstat -ano 2>/dev/null | grep LISTENING | grep ":$p " | head -1 | awk '{print $NF}')
  code=$(curl -s -m 3 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$p/api/products")
  printf "%s listen=%s pid=%s /api/products=%s\n" "$p" "$listen" "${pid:--}" "$code"
done
