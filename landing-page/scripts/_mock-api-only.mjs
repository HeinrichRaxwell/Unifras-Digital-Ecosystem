/* Mock service untuk menguji keputusan status di landing-page/server.js.

   Kenapa mock, bukan ppob-service asli: Postgres (Docker) mati, jadi
   /api/products asli balas 500 "connect ECONNREFUSED 127.0.0.1:5432". Yang mau
   diuji di sini BUKAN ppob-service, melainkan logika landing page.

   Nama MODE mengikuti status yang DIHASILKAN server.js (lihat probe() di
   server.js:447-461), supaya `MODE=x` benar-benar menguji cabang x:
     api_only (default) — /api/products 200, root 404 -> 'api_only'
     online             — /api/products 200, root 200 -> 'online'
     development        — /api/products 500          -> 'development'
   Status 'not_configured' TIDAK bisa diuji dari sini: itu terjadi saat
   URL_PPOB kosong, jadi harus diuji dengan mematikan env, bukan lewat mock.

   Jalankan: PORT=3013 MODE=online node scripts/_mock-api-only.mjs */
import http from 'node:http';

const PORT = Number(process.env.PORT || 3011);
const MODE = process.env.MODE || 'api_only';

http
  .createServer((req, res) => {
    if (req.url && req.url.startsWith('/api/products')) {
      // 'development' = API-nya ada tapi rusak (mis. DB mati) -> server.js
      // menandai layanan sebagai sedang dibangun.
      if (MODE === 'development') {
        res.writeHead(500, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'connect ECONNREFUSED 127.0.0.1:5432' }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: [] }));
      return;
    }

    // Mode 'online' berpura-pura punya UI: root membalas 200 HTML.
    if (MODE === 'online' && (req.url === '/' || req.url === '')) {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end('<!doctype html><title>UnifrasCell</title>ada UI');
      return;
    }

    res.writeHead(404, { 'content-type': 'text/html' });
    res.end('<!doctype html><title>404</title>tidak ada UI');
  })
  .listen(PORT, '127.0.0.1', () => console.log(`mock ${MODE} di :${PORT}`));
