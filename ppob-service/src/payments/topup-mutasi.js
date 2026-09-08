/**
 * UNIFRAS · Layanan top-up saldo lewat mutasi bank + kode unik
 * ---------------------------------------------------------------------------
 * Founder (1/9/2026):
 *   "Klo untuk seller topup itu pke mutasi bank"
 *   "Jadi klo ada yang topup langsung kerekening kita, ngga lewat pg"
 *   "Pake kode unik. Contoh mereka top up 1,000,000 jadi 1,000,215"
 *
 * Mekanika:
 *   diminta        = 1.000.000
 *   kode unik      = 215
 *   harus ditransfer = 1.000.215   <- ini yang dicocokkan ke mutasi rekening
 *
 * Bahaya utama jalur ini: mutasi bank TIDAK membawa identitas pengirim yang
 * bisa dipercaya. Nominal adalah satu-satunya pengenal. Karena itu:
 *
 *   * Dua permintaan berstatus WAITING tidak boleh punya nominal sama.
 *     Dijamin indeks unik parsial `uq_topup_menunggu_nominal` di Postgres,
 *     bukan oleh pengecekan aplikasi (yang bisa kalah balapan).
 *   * Satu baris mutasi hanya boleh dipakai sekali, dijamin
 *     `uq_topup_mutation_ref`.
 *   * Kode unik dipilih acak dari sisa yang belum terpakai, bukan berurutan —
 *     nominal berurutan bocor berapa banyak seller yang sedang menunggu.
 */

const crypto = require('node:crypto');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const db = require('../config/database');
const manualBank = require('./drivers/manual_bank');

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';
const KODE_MIN = 1;
const KODE_MAKS = 999;

/** Acak aman: kode unik ikut menentukan nominal, jadi jangan Math.random. */
function acakDalam(min, maks) {
  return min + crypto.randomInt(maks - min + 1);
}

/**
 * Buat permintaan top-up. Mengembalikan instruksi transfer.
 *
 * Balapan ditangani dengan mencoba ulang saat indeks unik menolak, bukan
 * dengan SELECT-lalu-INSERT (yang selalu punya jendela balapan).
 */
async function buatPermintaan({ userId, amount, maksCoba = 12 }) {
  const nominal = Math.round(Number(amount));
  if (!Number.isFinite(nominal) || nominal <= 0) {
    throw Object.assign(new Error('nominal top-up tidak sah'), { status: 400 });
  }
  if (!manualBank.siap()) {
    throw Object.assign(
      new Error('rekening tujuan top-up belum dikonfigurasi (BANK_TOPUP_* di .env)'),
      { kodeGalat: 'REKENING_BELUM_ADA', status: 503 }
    );
  }

  const rek = manualBank.rekening();
  const jam = manualBank.jamKedaluwarsa();
  const dipakai = new Set();

  for (let coba = 0; coba < maksCoba; coba++) {
    let kode;
    do {
      kode = acakDalam(KODE_MIN, KODE_MAKS);
    } while (dipakai.has(kode) && dipakai.size < KODE_MAKS);
    dipakai.add(kode);

    const diharapkan = nominal + kode;
    const id = uuidv4();
    const referenceId = `TOP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    try {
      await db.query(
        `INSERT INTO users.topup_requests
           (id, user_id, reference_id, amount_requested, unique_code, amount_expected,
            bank_code, bank_account_no, bank_account_name, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW() + INTERVAL '${jam} hours')`,
        [
          id,
          userId,
          referenceId,
          nominal,
          kode,
          diharapkan,
          rek.bank_code,
          rek.bank_account_no,
          rek.bank_account_name,
        ]
      );

      return {
        id,
        reference_id: referenceId,
        amount_requested: nominal,
        unique_code: kode,
        amount_expected: diharapkan,
        bank: rek,
        expires_in_hours: jam,
        instruksi:
          `Transfer TEPAT Rp ${diharapkan.toLocaleString('id-ID')} ` +
          `(termasuk kode unik ${kode}) ke ${rek.bank_code} ${rek.bank_account_no} ` +
          `a/n ${rek.bank_account_name}. Nominal berbeda = saldo tidak masuk otomatis.`,
      };
    } catch (e) {
      /* 23505 / ER_DUP_ENTRY = nominal ini sedang ditunggu orang lain.
         Coba kode unik lain. Semua galat lain dilempar. */
      const bentrok = e.code === '23505' || e.code === 'ER_DUP_ENTRY';
      if (!bentrok) throw e;
    }
  }

  throw Object.assign(
    new Error(
      'tidak menemukan kode unik yang bebas untuk nominal ini. ' +
      'Ubah nominal sedikit lalu coba lagi.'
    ),
    { kodeGalat: 'KODE_UNIK_PENUH', status: 409 }
  );
}

/**
 * Catat satu baris mutasi rekening (dari unggahan rekening koran / API bank).
 * Idempoten: baris yang sama (bank+rekening+ref) tidak dobel.
 * @returns {'baru'|'sudah_ada'}
 */
async function catatMutasi(m) {
  try {
    await db.query(
      `INSERT INTO users.bank_mutations
         (id, bank_code, account_no, mutation_ref, amount, direction, description, value_date, raw)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        m.bank_code,
        m.account_no,
        m.mutation_ref,
        m.amount,
        m.direction || 'CREDIT',
        m.description || null,
        m.value_date,
        JSON.stringify(m.raw || m),
      ]
    );
    return 'baru';
  } catch (e) {
    if (e.code === '23505' || e.code === 'ER_DUP_ENTRY') return 'sudah_ada';
    throw e;
  }
}

/**
 * Cocokkan mutasi CREDIT yang belum terpakai dengan permintaan WAITING.
 * Yang dicocokkan: nominal persis sama, permintaan belum kedaluwarsa.
 *
 * Kredit saldo dilakukan lewat endpoint internal auth-api yang sudah ada
 * (`/api/auth/wallets/credit`) — idempoten lewat reference_id UNIQUE di
 * users.wallet_transactions, jadi menjalankan pencocok dua kali tidak
 * menggandakan saldo.
 *
 * @returns {{diperiksa:number, cocok:number, dikreditkan:number, gagalKredit:number, detail:Array}}
 */
async function cocokkan({ batas = 200 } = {}) {
  const [mutasi] = await db.query(
    `SELECT id, bank_code, account_no, mutation_ref, amount, value_date
     FROM users.bank_mutations
     WHERE matched = FALSE AND direction = 'CREDIT'
     ORDER BY value_date ASC, id ASC
     LIMIT ${parseInt(batas, 10)}`
  );

  const hasil = { diperiksa: mutasi.length, cocok: 0, dikreditkan: 0, gagalKredit: 0, detail: [] };

  for (const m of mutasi) {
    const koneksi = await db.getConnection();
    let permintaan = null;

    try {
      await koneksi.beginTransaction();

      /* FOR UPDATE SKIP LOCKED: kalau pencocok jalan dua kali bersamaan,
         yang kedua melewati baris yang sedang dipegang, bukan menunggu. */
      const [calon] = await koneksi.query(
        `SELECT id, user_id, reference_id, amount_requested, amount_expected
         FROM users.topup_requests
         WHERE status = 'WAITING'
           AND amount_expected = ?
           AND expires_at > NOW()
         ORDER BY created_at ASC
         LIMIT 1
         FOR UPDATE SKIP LOCKED`,
        [m.amount]
      );

      if (calon.length === 0) {
        await koneksi.rollback();
        koneksi.release();
        hasil.detail.push({ mutation_ref: m.mutation_ref, amount: m.amount, hasil: 'tanpa_pasangan' });
        continue;
      }

      permintaan = calon[0];

      await koneksi.query(
        `UPDATE users.topup_requests
         SET status = 'MATCHED', matched_amount = ?, matched_at = NOW(), mutation_ref = ?
         WHERE id = ?`,
        [m.amount, m.mutation_ref, permintaan.id]
      );

      await koneksi.query('UPDATE users.bank_mutations SET matched = TRUE WHERE id = ?', [m.id]);

      await koneksi.commit();
      koneksi.release();
      hasil.cocok++;
    } catch (e) {
      await koneksi.rollback();
      koneksi.release();
      hasil.detail.push({ mutation_ref: m.mutation_ref, hasil: 'galat_cocok', pesan: e.message });
      continue;
    }

    /* Kredit saldo DI LUAR transaksi DB lokal: panggilan HTTP di dalam
       transaksi menahan lock selama latensi jaringan. Kalau kredit gagal,
       permintaan tetap MATCHED dan bisa diulang — reference_id UNIQUE
       mencegah dobel. */
    try {
      await axios.post(
        `${AUTH_API_URL}/api/auth/wallets/credit`,
        {
          userId: permintaan.user_id,
          amount: parseFloat(permintaan.amount_requested),
          referenceId: permintaan.reference_id,
          type: 'TOPUP',
          description: `Top-up mutasi bank ${m.bank_code} ref ${m.mutation_ref}`,
        },
        {
          headers: { 'x-internal-secret': process.env.INTERNAL_SERVICE_SECRET || '' },
          timeout: 10_000,
        }
      );

      await db.query(
        `UPDATE users.topup_requests SET status = 'CONFIRMED' WHERE id = ?`,
        [permintaan.id]
      );
      hasil.dikreditkan++;
      hasil.detail.push({
        mutation_ref: m.mutation_ref,
        reference_id: permintaan.reference_id,
        hasil: 'dikreditkan',
        amount: parseFloat(permintaan.amount_requested),
      });
    } catch (e) {
      hasil.gagalKredit++;
      await db.query(
        `UPDATE users.topup_requests SET catatan = ? WHERE id = ?`,
        [`kredit saldo gagal: ${e.message}`, permintaan.id]
      );
      hasil.detail.push({
        mutation_ref: m.mutation_ref,
        reference_id: permintaan.reference_id,
        hasil: 'cocok_tapi_kredit_gagal',
        pesan: e.message,
      });
    }
  }

  return hasil;
}

/** Tandai permintaan yang lewat batas waktu. Dipanggil penjadwal. */
async function kedaluwarsakan() {
  const [r] = await db.query(
    `UPDATE users.topup_requests
     SET status = 'EXPIRED'
     WHERE status = 'WAITING' AND expires_at <= NOW()
     RETURNING id`
  );
  return Array.isArray(r) ? r.length : 0;
}

module.exports = { buatPermintaan, catatMutasi, cocokkan, kedaluwarsakan };
