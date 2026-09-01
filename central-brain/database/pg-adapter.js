/**
 * UNIFRAS · Adapter Postgres berantarmuka mysql2/promise
 * ---------------------------------------------------------------------------
 * MENGAPA ADA BERKAS INI
 *
 * Seluruh kode auth-api dan ppob-service ditulis untuk `mysql2/promise`:
 *
 *     const [rows] = await pool.query('SELECT ... WHERE id = ?', [id]);
 *     const conn   = await pool.getConnection();
 *     await conn.beginTransaction();  ...  await conn.commit();  conn.release();
 *
 * Menulis ulang 216 pemanggilan query satu per satu = permukaan galat besar.
 * Adapter ini menyediakan permukaan API yang SAMA di atas `pg`, sehingga
 * pemanggil tidak berubah. Yang diterjemahkan:
 *
 *   1. Placeholder  `?`         -> `$1, $2, ...`  (aman terhadap literal string,
 *                                  komentar, dan operator jsonb `?`/`?|`/`?&`)
 *   2. Bentuk hasil  SELECT     -> `[rows, fields]`   (array baris, seperti mysql2)
 *      Bentuk hasil  non-SELECT -> `[{ affectedRows, insertId }, undefined]`
 *   3. Kode galat    23505      -> `err.code = 'ER_DUP_ENTRY'`
 *                    23503      -> `err.code = 'ER_NO_REFERENCED_ROW_2'`
 *      supaya blok `catch (e) { if (e.code === 'ER_DUP_ENTRY') ... }` yang sudah
 *      ada tetap bekerja tanpa disentuh.
 *   4. Transaksi     beginTransaction/commit/rollback/release -> BEGIN/COMMIT/
 *                    ROLLBACK + client.release() dari pool `pg`.
 *
 * YANG TIDAK DITERJEMAHKAN DI SINI (sengaja — diperbaiki di sumbernya supaya
 * SQL yang tersimpan di repo memang SQL Postgres yang sah, bukan disamarkan):
 *   - literal kutip ganda  "PAID"        -> 'PAID'
 *   - DATE_SUB / INTERVAL n UNIT         -> NOW() - INTERVAL '24 hours'
 *   - IF(a, b, c)                        -> CASE WHEN a THEN b ELSE c END
 *   - ON DUPLICATE KEY UPDATE ... VALUES()-> ON CONFLICT ... DO UPDATE ... EXCLUDED
 *   - prefiks lintas-database db_users.  -> prefiks schema users.
 */

const { Pool, types } = require('pg');
require('dotenv').config();

/* ---------------------------------------------------------------------------
 * Parser tipe
 * mysql2 mengembalikan DECIMAL sebagai string, dan kode kita memang memanggil
 * parseFloat() di atasnya. `pg` juga default string untuk NUMERIC (OID 1700),
 * jadi perilakunya sudah sama — tidak diubah agar presisi rupiah tidak hilang.
 *
 * BIGINT (OID 20) default-nya string di `pg`. api_logs.id memang bigint dan
 * tidak pernah dipakai untuk aritmetika, jadi dibiarkan string juga.
 * ------------------------------------------------------------------------- */
const OID_INT8 = 20;
types.setTypeParser(OID_INT8, (v) => (v === null ? null : String(v)));

/* ---------------------------------------------------------------------------
 * terjemahkanPlaceholder(sql)
 *
 * Mengubah `?` gaya MySQL menjadi `$n` gaya Postgres, dengan melewati:
 *   - literal string  '...'  (termasuk escape '' di dalamnya)
 *   - identifier      "..."
 *   - komentar        -- sampai akhir baris,  /* ... *\/
 *   - operator jsonb  ?  ?|  ?&   -> di Postgres ini operator sungguhan.
 *     Karena kita TIDAK memakai operator itu di query mana pun, `?` telanjang
 *     selalu berarti parameter. Tetap ditulis eksplisit agar niatnya jelas
 *     kalau nanti ada yang menambah query jsonb.
 * ------------------------------------------------------------------------- */
function terjemahkanPlaceholder(sql) {
  let hasil = '';
  let n = 0;
  let i = 0;

  while (i < sql.length) {
    const c = sql[i];

    // literal string '...'
    if (c === "'") {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; }
        if (sql[j] === "'") break;
        j++;
      }
      hasil += sql.slice(i, j + 1);
      i = j + 1;
      continue;
    }

    // identifier "..."
    if (c === '"') {
      let j = i + 1;
      while (j < sql.length && sql[j] !== '"') j++;
      hasil += sql.slice(i, j + 1);
      i = j + 1;
      continue;
    }

    // komentar sebaris --
    if (c === '-' && sql[i + 1] === '-') {
      let j = sql.indexOf('\n', i);
      if (j === -1) j = sql.length;
      hasil += sql.slice(i, j);
      i = j;
      continue;
    }

    // komentar blok /* */
    if (c === '/' && sql[i + 1] === '*') {
      let j = sql.indexOf('*/', i + 2);
      j = j === -1 ? sql.length : j + 2;
      hasil += sql.slice(i, j);
      i = j;
      continue;
    }

    // operator jsonb ?| dan ?& -> biarkan utuh
    if (c === '?' && (sql[i + 1] === '|' || sql[i + 1] === '&')) {
      hasil += sql.slice(i, i + 2);
      i += 2;
      continue;
    }

    // placeholder parameter
    if (c === '?') {
      hasil += '$' + (++n);
      i++;
      continue;
    }

    hasil += c;
    i++;
  }

  return hasil;
}

/* ---------------------------------------------------------------------------
 * petakanGalat(err)
 * Menyuntikkan alias kode galat MySQL supaya penanganan galat lama tetap sah.
 * Kode asli Postgres tetap tersimpan di err.pgCode agar bisa dilacak.
 * ------------------------------------------------------------------------- */
const PETA_GALAT = {
  '23505': 'ER_DUP_ENTRY',            // unique_violation
  '23503': 'ER_NO_REFERENCED_ROW_2',  // foreign_key_violation
  '23502': 'ER_BAD_NULL_ERROR',       // not_null_violation
  '42P01': 'ER_NO_SUCH_TABLE',        // undefined_table
  '42703': 'ER_BAD_FIELD_ERROR',      // undefined_column
  '40001': 'ER_LOCK_DEADLOCK',        // serialization_failure
  '40P01': 'ER_LOCK_DEADLOCK',        // deadlock_detected
};

function petakanGalat(err) {
  if (err && err.code && PETA_GALAT[err.code]) {
    err.pgCode = err.code;
    err.code = PETA_GALAT[err.code];
  }
  return err;
}

/* ---------------------------------------------------------------------------
 * bentukHasil(res)
 * mysql2:  SELECT     -> [rowsArray, fields]
 *          non-SELECT -> [ResultSetHeader{affectedRows, insertId}, undefined]
 * ------------------------------------------------------------------------- */
function bentukHasil(res) {
  const perintah = (res.command || '').toUpperCase();

  if (perintah === 'SELECT' || perintah === 'SHOW' || res.rows.length > 0) {
    const rows = res.rows;
    rows.affectedRows = res.rowCount;
    return [rows, res.fields];
  }

  // INSERT ... RETURNING id akan masuk cabang atas (rows.length > 0).
  return [{
    affectedRows: res.rowCount,
    insertId: 0,
    changedRows: res.rowCount,
  }, undefined];
}

/* ---------------------------------------------------------------------------
 * buatPool(opsi)
 * opsi.schema  -> search_path bawaan koneksi (pengganti "database" MySQL)
 * opsi.label   -> nama untuk log
 * ------------------------------------------------------------------------- */
function buatPool({ schema, label }) {
  const pool = new Pool({
    host: process.env.PGHOST || process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.PGPORT || process.env.DB_PORT || '5432', 10),
    user: process.env.PGUSER || process.env.DB_USER || 'unifras_app',
    password: process.env.PGPASSWORD || process.env.DB_PASS || '',
    database: process.env.PGDATABASE || 'unifras',
    max: parseInt(process.env.PG_POOL_MAX || '10', 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  /* Setiap koneksi baru dari pool memperoleh search_path yang benar, sehingga
     nama tabel telanjang (`transactions`) menunjuk ke schema yang tepat —
     ini pengganti langsung dari `database: 'db_ppob'` di mysql2. */
  const searchPath = `${schema}, users, ppob, news, saas_app1, public`;
  pool.on('connect', (client) => {
    client.query(`SET search_path TO ${searchPath}`).catch((e) => {
      console.error(`[pg:${label}] gagal set search_path:`, e.message);
    });
  });

  pool.on('error', (err) => {
    console.error(`[pg:${label}] galat klien menganggur:`, err.message);
  });

  async function query(sql, params = []) {
    try {
      const res = await pool.query(terjemahkanPlaceholder(sql), params);
      return bentukHasil(res);
    } catch (err) {
      throw petakanGalat(err);
    }
  }

  /* getConnection() mengembalikan pembungkus dengan API transaksi mysql2. */
  async function getConnection() {
    const client = await pool.connect();
    let selesai = false;

    const jalankan = async (sql, params = []) => {
      try {
        const res = await client.query(terjemahkanPlaceholder(sql), params);
        return bentukHasil(res);
      } catch (err) {
        throw petakanGalat(err);
      }
    };

    return {
      query: jalankan,
      execute: jalankan,
      beginTransaction: () => client.query('BEGIN'),
      commit: () => client.query('COMMIT'),
      /* rollback dibuat aman-dipanggil-ganda: pola `catch { rollback() }` di
         kode lama kadang menjalankannya setelah commit sukses. Di mysql2 itu
         no-op; di pg akan memunculkan peringatan "no transaction in progress".
         Ditelan agar tidak menutupi galat asli. */
      rollback: async () => {
        try { await client.query('ROLLBACK'); } catch (_) { /* tak ada transaksi */ }
      },
      release: () => {
        if (selesai) return;
        selesai = true;
        client.release();
      },
      /* akses mentah bila suatu saat butuh fitur khas Postgres */
      raw: client,
    };
  }

  async function uji() {
    const c = await pool.connect();
    try {
      const r = await c.query('SELECT current_database() AS db, current_user AS pengguna, current_schema() AS schema');
      console.log(`✅ ${label} terhubung ke Postgres: ${r.rows[0].db}/${r.rows[0].schema} sebagai ${r.rows[0].pengguna}`);
      return true;
    } finally {
      c.release();
    }
  }

  return {
    query,
    execute: query,
    getConnection,
    uji,
    end: () => pool.end(),
    pgPool: pool,
    terjemahkanPlaceholder,   // diekspor untuk pengujian
  };
}

module.exports = { buatPool, terjemahkanPlaceholder, petakanGalat, bentukHasil };
