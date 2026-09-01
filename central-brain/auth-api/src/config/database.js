/**
 * Koneksi database auth-api (Central Brain) — Postgres, schema `users`.
 *
 * Dulu: mysql2/promise ke database `db_users`.
 * Kini: adapter pg dengan antarmuka mysql2 yang sama, jadi seluruh pemanggil
 *       (`const [rows] = await pool.query('... ?', [x])`) tidak berubah.
 *
 * Lihat central-brain/database/pg-adapter.js untuk detail penerjemahan.
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '..', '.env') });

const { buatPool } = require('../../../database/pg-adapter');

const pool = buatPool({ schema: 'users', label: 'auth-api (schema users)' });

/* Uji koneksi saat start — gagal cepat lebih baik daripada galat misterius
   di permintaan pertama pengguna. */
pool.uji().catch((err) => {
  console.error('❌ auth-api gagal terhubung ke Postgres:', err.message);
});

module.exports = pool;
