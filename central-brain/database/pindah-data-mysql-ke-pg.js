/**
 * UNIFRAS · Pindah data MySQL lama -> Postgres baru
 * ---------------------------------------------------------------------------
 * Membaca baris dari database MySQL (db_users, db_ppob, db_news) dan menyalinnya
 * ke schema Postgres yang setara (users, ppob, news).
 *
 * Prinsip:
 *   - Hanya menyalin KOLOM YANG ADA DI KEDUANYA. Kolom baru di Postgres
 *     memakai nilai bawaannya; kolom lama yang sudah dibuang diabaikan.
 *   - ON CONFLICT DO NOTHING -> aman dijalankan ulang (idempoten).
 *   - Urutan tabel menghormati foreign key (users sebelum wallets, dst).
 *   - Setiap tabel diverifikasi dengan hitung baris SETELAH insert; angka
 *     dilaporkan apa adanya, termasuk kalau tidak cocok.
 *
 * Pemakaian:
 *   node database/pindah-data-mysql-ke-pg.js
 *   node database/pindah-data-mysql-ke-pg.js --kosongkan   # TRUNCATE dulu
 */

const mysql = require('mysql2/promise');
const { Client } = require('pg');
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const KOSONGKAN = process.argv.includes('--kosongkan');

/* Urutan WAJIB menghormati foreign key. */
const PETA = [
  { mysqlDb: 'db_users', mysqlTabel: 'users',               pgSchema: 'users', pgTabel: 'users' },
  { mysqlDb: 'db_users', mysqlTabel: 'wallets',             pgSchema: 'users', pgTabel: 'wallets' },
  { mysqlDb: 'db_users', mysqlTabel: 'wallet_transactions', pgSchema: 'users', pgTabel: 'wallet_transactions' },
  { mysqlDb: 'db_users', mysqlTabel: 'email_deliveries',    pgSchema: 'users', pgTabel: 'email_deliveries' },
  { mysqlDb: 'db_ppob',  mysqlTabel: 'products',            pgSchema: 'ppob',  pgTabel: 'products' },
  { mysqlDb: 'db_ppob',  mysqlTabel: 'transactions',        pgSchema: 'ppob',  pgTabel: 'transactions' },
  { mysqlDb: 'db_ppob',  mysqlTabel: 'api_logs',            pgSchema: 'ppob',  pgTabel: 'api_logs' },
  { mysqlDb: 'db_news',  mysqlTabel: 'categories',          pgSchema: 'news',  pgTabel: 'categories' },
  { mysqlDb: 'db_news',  mysqlTabel: 'tags',                pgSchema: 'news',  pgTabel: 'tags' },
  { mysqlDb: 'db_news',  mysqlTabel: 'articles',            pgSchema: 'news',  pgTabel: 'articles' },
  { mysqlDb: 'db_news',  mysqlTabel: 'article_tags',        pgSchema: 'news',  pgTabel: 'article_tags' },
];

async function daftarKolomMysql(conn, db, tabel) {
  const [rows] = await conn.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION`,
    [db, tabel]
  );
  return rows.map((r) => r.COLUMN_NAME);
}

async function daftarKolomPg(klien, schema, tabel) {
  const r = await klien.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position`,
    [schema, tabel]
  );
  return r.rows.map((x) => x.column_name);
}

/* Postgres menolak string kosong untuk kolom integer/numeric, dan MySQL
   kadang memberi Buffer untuk kolom biner. Dinormalkan di sini. */
function normalkan(nilai) {
  if (Buffer.isBuffer(nilai)) return nilai.toString('utf8');
  return nilai;
}

async function utama() {
  const my = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: parseInt(process.env.MYSQL_PORT || '3306', 10),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    dateStrings: true,   // hindari pergeseran zona waktu saat konversi Date
  });

  const pg = new Client({
    host: process.env.PGHOST || '127.0.0.1',
    port: parseInt(process.env.PGPORT || '5432', 10),
    database: process.env.PGDATABASE || 'unifras',
    user: 'unifras_owner',
    password: process.env.PG_OWNER_PASSWORD,
  });
  await pg.connect();

  console.log('MySQL -> Postgres, mulai.\n');

  if (KOSONGKAN) {
    /* Urutan terbalik supaya anak dibuang sebelum induk. */
    for (const p of [...PETA].reverse()) {
      try {
        await pg.query(`TRUNCATE TABLE ${p.pgSchema}.${p.pgTabel} CASCADE`);
      } catch (e) { /* tabel mungkin belum ada */ }
    }
    console.log('semua tabel target dikosongkan.\n');
  }

  const laporan = [];

  for (const p of PETA) {
    const label = `${p.mysqlDb}.${p.mysqlTabel} -> ${p.pgSchema}.${p.pgTabel}`;

    /* Tabel sumber ada? db_news mungkin belum pernah dibuat. */
    const [adaTabel] = await my.query(
      `SELECT COUNT(*) n FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
      [p.mysqlDb, p.mysqlTabel]
    );
    if (adaTabel[0].n === 0) {
      console.log(`  lewat  ${label} — tabel sumber tidak ada di MySQL`);
      laporan.push({ label, sumber: '-', tujuan: '-', catatan: 'sumber tak ada' });
      continue;
    }

    const kolomMy = await daftarKolomMysql(my, p.mysqlDb, p.mysqlTabel);
    const kolomPg = await daftarKolomPg(pg, p.pgSchema, p.pgTabel);
    const kolom = kolomMy.filter((k) => kolomPg.includes(k));
    const hanyaDiMy = kolomMy.filter((k) => !kolomPg.includes(k));
    const hanyaDiPg = kolomPg.filter((k) => !kolomMy.includes(k));

    /* Kolom identity GENERATED ALWAYS menolak nilai eksplisit. Karena kita
       WAJIB mempertahankan id lama (dipakai foreign key & referensi luar),
       dipakai OVERRIDING SYSTEM VALUE — hanya bila kolomnya memang ikut. */
    const identityAlways = (await pg.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = $1 AND table_name = $2 AND is_identity = 'YES'
         AND identity_generation = 'ALWAYS'`,
      [p.pgSchema, p.pgTabel]
    )).rows.map((r) => r.column_name);

    const perluOverride = identityAlways.some((k) => kolom.includes(k));

    if (kolom.length === 0) {
      console.log(`  ⚠ ${label} — tidak ada kolom yang cocok, dilewati`);
      laporan.push({ label, sumber: '?', tujuan: '?', catatan: 'kolom tak cocok' });
      continue;
    }

    const [baris] = await my.query(
      `SELECT ${kolom.map((k) => `\`${k}\``).join(', ')} FROM \`${p.mysqlDb}\`.\`${p.mysqlTabel}\``
    );

    let masuk = 0;
    const daftarKolomSql = kolom.map((k) => `"${k}"`).join(', ');

    for (const b of baris) {
      const nilai = kolom.map((k) => normalkan(b[k]));
      const ph = nilai.map((_, i) => `$${i + 1}`).join(', ');
      try {
        const r = await pg.query(
          `INSERT INTO ${p.pgSchema}.${p.pgTabel} (${daftarKolomSql})
           ${perluOverride ? 'OVERRIDING SYSTEM VALUE' : ''}
           VALUES (${ph}) ON CONFLICT DO NOTHING`,
          nilai
        );
        masuk += r.rowCount;
      } catch (e) {
        console.error(`     ❌ baris gagal di ${label}: ${e.message}`);
        if (e.detail) console.error(`        ${e.detail}`);
      }
    }

    const hitung = await pg.query(`SELECT COUNT(*)::int n FROM ${p.pgSchema}.${p.pgTabel}`);
    const cocok = hitung.rows[0].n >= baris.length;

    console.log(
      `  ${cocok ? 'ok   ' : '⚠    '}${label}: ${baris.length} baris sumber, ${masuk} disisipkan, ${hitung.rows[0].n} total di tujuan`
    );
    if (hanyaDiMy.length) console.log(`         kolom lama diabaikan: ${hanyaDiMy.join(', ')}`);
    if (hanyaDiPg.length) console.log(`         kolom baru pakai bawaan: ${hanyaDiPg.join(', ')}`);

    laporan.push({ label, sumber: baris.length, tujuan: hitung.rows[0].n, catatan: cocok ? '' : 'JUMLAH TIDAK COCOK' });
  }

  /* Sequence identity harus dimajukan, kalau tidak INSERT berikutnya bentrok
     karena counter masih di 1 sementara baris id 1..N sudah ada.
     CATATAN: kolom GENERATED ... AS IDENTITY memakai deptype 'i' (internal),
     BUKAN 'a' (auto) seperti serial lama — keduanya harus ditangkap. */
  console.log('\nmenyelaraskan sequence identity:');
  const seq = await pg.query(`
    SELECT c.relname AS seq, n.nspname AS schema, t.relname AS tabel, a.attname AS kolom
    FROM pg_class c
    JOIN pg_depend d ON d.objid = c.oid AND d.deptype IN ('a', 'i')
    JOIN pg_class t ON t.oid = d.refobjid
    JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE c.relkind = 'S' AND n.nspname IN ('users','ppob','news','saas_app1')
  `);
  if (seq.rowCount === 0) {
    console.log('  (tak ada sequence — semua kunci utama bertipe UUID/teks)');
  }
  for (const s of seq.rows) {
    const r = await pg.query(
      `SELECT setval('${s.schema}.${s.seq}', COALESCE((SELECT MAX("${s.kolom}") FROM ${s.schema}.${s.tabel}), 0) + 1, false) v`
    );
    console.log(`  ${s.schema}.${s.tabel}.${s.kolom} -> berikutnya ${r.rows[0].v}`);
  }

  const gagal = laporan.filter((l) => l.catatan === 'JUMLAH TIDAK COCOK');
  console.log(`\n=== ${laporan.length} tabel diproses, ${gagal.length} tidak cocok ===`);

  await my.end();
  await pg.end();
  process.exit(gagal.length ? 1 : 0);
}

utama().catch((e) => {
  console.error('❌ pindah data gagal:', e.message);
  process.exit(1);
});
