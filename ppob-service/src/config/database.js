/**
 * Koneksi database ppob-service — Postgres, schema `ppob`.
 *
 * Dulu: mysql2/promise ke database `db_ppob`.
 * Kini: adapter pg dengan antarmuka mysql2 yang sama.
 *
 * search_path diset ke `ppob, users, ...` sehingga:
 *   - `FROM transactions`      -> ppob.transactions   (nama telanjang)
 *   - `FROM users.users`       -> tetap sah            (lintas domain)
 * Ini pengganti langsung untuk `db_users.users` gaya MySQL.
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '..', 'central-brain', '.env') });
require('dotenv').config(); // .env lokal ppob-service, kalau ada, menimpa

const { buatPool } = require('../../../central-brain/database/pg-adapter');

const pool = buatPool({ schema: 'ppob', label: 'ppob-service (schema ppob)' });

pool.uji().catch((err) => {
  console.error('❌ ppob-service gagal terhubung ke Postgres:', err.message);
});

module.exports = pool;
