/**
 * Uji unit adapter Postgres — TANPA butuh server database.
 * Fokus: penerjemah placeholder harus benar untuk SEMUA query nyata di repo,
 * termasuk kasus jahat (literal string berisi tanda tanya, komentar, dsb).
 *
 * Jalankan: node central-brain/database/pg-adapter.test.js
 */

const assert = require('node:assert');
const { terjemahkanPlaceholder, petakanGalat, bentukHasil } = require('./pg-adapter');

let lulus = 0;
let gagal = 0;

function uji(nama, fn) {
  try {
    fn();
    lulus++;
    console.log(`  ok   ${nama}`);
  } catch (e) {
    gagal++;
    console.error(`  GAGAL ${nama}`);
    console.error(`        ${e.message}`);
  }
}

console.log('\n=== terjemahkanPlaceholder ===');

uji('satu placeholder', () => {
  assert.strictEqual(
    terjemahkanPlaceholder('SELECT * FROM users WHERE id = ?'),
    'SELECT * FROM users WHERE id = $1'
  );
});

uji('placeholder berurutan', () => {
  assert.strictEqual(
    terjemahkanPlaceholder('INSERT INTO t (a,b,c) VALUES (?,?,?)'),
    'INSERT INTO t (a,b,c) VALUES ($1,$2,$3)'
  );
});

uji('tanda tanya DI DALAM literal string tidak diubah', () => {
  assert.strictEqual(
    terjemahkanPlaceholder("UPDATE t SET pesan = 'kenapa?' WHERE id = ?"),
    "UPDATE t SET pesan = 'kenapa?' WHERE id = $1"
  );
});

uji('escape kutip tunggal ganda di dalam literal', () => {
  assert.strictEqual(
    terjemahkanPlaceholder("SELECT 'it''s ? here' AS x WHERE id = ?"),
    "SELECT 'it''s ? here' AS x WHERE id = $1"
  );
});

uji('tanda tanya di komentar sebaris tidak diubah', () => {
  assert.strictEqual(
    terjemahkanPlaceholder('SELECT 1 -- kenapa?\nWHERE id = ?'),
    'SELECT 1 -- kenapa?\nWHERE id = $1'
  );
});

uji('tanda tanya di komentar blok tidak diubah', () => {
  assert.strictEqual(
    terjemahkanPlaceholder('SELECT 1 /* apa ? ini */ WHERE id = ?'),
    'SELECT 1 /* apa ? ini */ WHERE id = $1'
  );
});

uji('identifier kutip ganda dilewati', () => {
  assert.strictEqual(
    terjemahkanPlaceholder('SELECT "kolom?aneh" FROM t WHERE id = ?'),
    'SELECT "kolom?aneh" FROM t WHERE id = $1'
  );
});

uji('operator jsonb ?| dan ?& utuh', () => {
  assert.strictEqual(
    terjemahkanPlaceholder("SELECT * FROM t WHERE data ?| array['a'] AND id = ?"),
    "SELECT * FROM t WHERE data ?| array['a'] AND id = $1"
  );
  assert.strictEqual(
    terjemahkanPlaceholder("SELECT * FROM t WHERE data ?& array['a'] AND id = ?"),
    "SELECT * FROM t WHERE data ?& array['a'] AND id = $1"
  );
});

uji('query multi-baris nyata (email_deliveries)', () => {
  const masuk = `UPDATE email_deliveries
         SET status = 'PROCESSING', attempt_count = attempt_count + 1, locked_at = NOW()
         WHERE reference_id = ?`;
  const keluar = terjemahkanPlaceholder(masuk);
  assert.ok(keluar.includes('reference_id = $1'), 'placeholder tidak jadi $1');
  assert.ok(keluar.includes("'PROCESSING'"), 'literal rusak');
  assert.strictEqual((keluar.match(/\$\d/g) || []).length, 1);
});

uji('query INSERT nyata 6 parameter (transactions)', () => {
  const masuk = `INSERT INTO transactions
       (id, reference_id, user_id, target_number, product_code, amount, payment_status, ppob_status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING', 'PENDING')`;
  const keluar = terjemahkanPlaceholder(masuk);
  assert.strictEqual((keluar.match(/\$\d/g) || []).length, 6);
  assert.ok(keluar.includes('VALUES ($1, $2, $3, $4, $5, $6,'));
});

uji('placeholder dua digit ($10+)', () => {
  const masuk = 'INSERT INTO t VALUES (?,?,?,?,?,?,?,?,?,?,?,?)';
  const keluar = terjemahkanPlaceholder(masuk);
  assert.ok(keluar.includes('$10'), 'tak ada $10');
  assert.ok(keluar.includes('$12'), 'tak ada $12');
  assert.strictEqual((keluar.match(/\$\d+/g) || []).length, 12);
});

uji('FOR UPDATE tetap utuh', () => {
  assert.strictEqual(
    terjemahkanPlaceholder('SELECT * FROM transactions WHERE reference_id = ? FOR UPDATE'),
    'SELECT * FROM transactions WHERE reference_id = $1 FOR UPDATE'
  );
});

uji('idempoten: tanpa placeholder tak berubah', () => {
  const s = 'SELECT NOW()';
  assert.strictEqual(terjemahkanPlaceholder(s), s);
});

console.log('\n=== petakanGalat ===');

uji('23505 -> ER_DUP_ENTRY', () => {
  const e = petakanGalat(Object.assign(new Error('dup'), { code: '23505' }));
  assert.strictEqual(e.code, 'ER_DUP_ENTRY');
  assert.strictEqual(e.pgCode, '23505');
});

uji('23503 -> ER_NO_REFERENCED_ROW_2', () => {
  const e = petakanGalat(Object.assign(new Error('fk'), { code: '23503' }));
  assert.strictEqual(e.code, 'ER_NO_REFERENCED_ROW_2');
});

uji('kode tak dikenal dibiarkan', () => {
  const e = petakanGalat(Object.assign(new Error('x'), { code: '99999' }));
  assert.strictEqual(e.code, '99999');
  assert.strictEqual(e.pgCode, undefined);
});

console.log('\n=== bentukHasil ===');

uji('SELECT -> [rows, fields]', () => {
  const [rows] = bentukHasil({ command: 'SELECT', rows: [{ id: 1 }], rowCount: 1, fields: [] });
  assert.ok(Array.isArray(rows));
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(rows[0].id, 1);
});

uji('SELECT kosong -> array kosong, bukan undefined', () => {
  const [rows] = bentukHasil({ command: 'SELECT', rows: [], rowCount: 0, fields: [] });
  assert.ok(Array.isArray(rows));
  assert.strictEqual(rows.length, 0);
});

uji('UPDATE -> affectedRows', () => {
  const [hasil] = bentukHasil({ command: 'UPDATE', rows: [], rowCount: 3 });
  assert.strictEqual(hasil.affectedRows, 3);
});

uji('INSERT tanpa RETURNING -> affectedRows', () => {
  const [hasil] = bentukHasil({ command: 'INSERT', rows: [], rowCount: 1 });
  assert.strictEqual(hasil.affectedRows, 1);
});

console.log(`\n=== HASIL: ${lulus} lulus, ${gagal} gagal ===`);
process.exit(gagal === 0 ? 0 : 1);
