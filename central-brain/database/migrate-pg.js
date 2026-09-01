/**
 * UNIFRAS · Penjalan migrasi Postgres
 * ---------------------------------------------------------------------------
 * Menjalankan berkas .sql di database/pg/ secara berurutan, sekali saja,
 * dan mencatat mana yang sudah jalan di tabel public.schema_migrations.
 *
 * Dijalankan pakai peran PEMILIK (unifras_owner) karena butuh hak DDL.
 * Aplikasi sendiri memakai peran unifras_app yang tak bisa DDL.
 *
 * Pemakaian:
 *   node database/migrate-pg.js          # jalankan yang belum
 *   node database/migrate-pg.js --cek    # hanya tampilkan status, tak mengubah
 */

const { Client } = require('pg');
const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
require('dotenv').config({ path: join(__dirname, '..', '.env') });

const DIR_MIGRASI = join(__dirname, 'pg');
const HANYA_CEK = process.argv.includes('--cek');

const konfigurasi = {
  host: process.env.PGHOST || '127.0.0.1',
  port: parseInt(process.env.PGPORT || '5432', 10),
  database: process.env.PGDATABASE || 'unifras',
  user: 'unifras_owner',
  password: process.env.PG_OWNER_PASSWORD,
};

if (!konfigurasi.password) {
  console.error('❌ PG_OWNER_PASSWORD tidak ada di central-brain/.env');
  process.exit(1);
}

/**
 * 001_schema_and_roles.sql memakai psql variable :'app_password'.
 * Klien `pg` tidak mengenal sintaks itu, jadi disubstitusi di sini —
 * dengan meng-escape kutip tunggal agar tidak bisa disuntik.
 */
function substitusiVariabel(sql) {
  const sandi = process.env.PG_APP_PASSWORD;
  if (!sandi) throw new Error('PG_APP_PASSWORD tidak ada di .env');
  if (!/^[A-Za-z0-9_\-]+$/.test(sandi)) {
    throw new Error('PG_APP_PASSWORD harus alfanumerik/_/- saja (base64url) agar aman disubstitusi');
  }
  return sql.replace(/:'app_password'/g, `'${sandi}'`);
}

async function utama() {
  const klien = new Client(konfigurasi);
  await klien.connect();

  const info = await klien.query('SELECT current_database() db, current_user pengguna');
  console.log(`terhubung: ${info.rows[0].db} sebagai ${info.rows[0].pengguna}\n`);

  await klien.query(`
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      nama        TEXT PRIMARY KEY,
      sha256      TEXT NOT NULL,
      dijalankan  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const sudah = new Map(
    (await klien.query('SELECT nama, sha256 FROM public.schema_migrations')).rows
      .map((r) => [r.nama, r.sha256])
  );

  const berkas = readdirSync(DIR_MIGRASI)
    .filter((n) => n.endsWith('.sql'))
    .sort();

  let dijalankan = 0;

  for (const nama of berkas) {
    const isi = readFileSync(join(DIR_MIGRASI, nama), 'utf8');
    const sha = createHash('sha256').update(isi).digest('hex');

    if (sudah.has(nama)) {
      if (sudah.get(nama) === sha) {
        console.log(`  lewat   ${nama} (sudah jalan)`);
      } else {
        console.warn(`  ⚠ BEDA  ${nama} — berkas berubah SETELAH dijalankan.`);
        console.warn(`           tercatat ${sudah.get(nama).slice(0, 12)}, sekarang ${sha.slice(0, 12)}`);
        console.warn('           migrasi yang sudah jalan tidak diulang. Buat berkas migrasi BARU untuk perubahan.');
      }
      continue;
    }

    if (HANYA_CEK) {
      console.log(`  akan    ${nama}`);
      continue;
    }

    process.stdout.write(`  jalan   ${nama} ... `);
    try {
      await klien.query('BEGIN');
      await klien.query(substitusiVariabel(isi));
      await klien.query(
        'INSERT INTO public.schema_migrations (nama, sha256) VALUES ($1, $2)',
        [nama, sha]
      );
      await klien.query('COMMIT');
      console.log('ok');
      dijalankan++;
    } catch (e) {
      await klien.query('ROLLBACK');
      console.log('GAGAL');
      console.error(`\n❌ ${nama} gagal: ${e.message}`);
      if (e.position) console.error(`   posisi karakter: ${e.position}`);
      if (e.detail) console.error(`   detail: ${e.detail}`);
      if (e.hint) console.error(`   saran: ${e.hint}`);
      await klien.end();
      process.exit(1);
    }
  }

  /* Ringkasan objek yang benar-benar ada — bukti, bukan klaim. */
  const tabel = await klien.query(`
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_schema IN ('users','ppob','news','saas_app1')
    ORDER BY table_schema, table_name
  `);

  console.log(`\n=== ${dijalankan} migrasi dijalankan, ${tabel.rowCount} tabel ada ===`);
  let schemaTerakhir = '';
  for (const r of tabel.rows) {
    if (r.table_schema !== schemaTerakhir) {
      schemaTerakhir = r.table_schema;
      console.log(`\n  ${schemaTerakhir}:`);
    }
    console.log(`    - ${r.table_name}`);
  }

  await klien.end();
}

utama().catch((e) => {
  console.error('❌ galat penjalan migrasi:', e.message);
  process.exit(1);
});
