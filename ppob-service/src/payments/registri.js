/**
 * UNIFRAS · Registri gateway pembayaran
 * ---------------------------------------------------------------------------
 * Satu-satunya tempat controller bertanya "gateway apa yang harus dipakai".
 *
 * Cara kerja:
 *   1. Semua berkas di ./drivers/*.js dimuat dan divalidasi bentuknya.
 *   2. Driver yang `siap()===false` (kredensial .env belum ada) disingkirkan.
 *   3. Baris di tabel ppob.payment_gateways menentukan mana yang AKTIF dan
 *      urutan prioritasnya — jadi mematikan gateway = UPDATE satu baris,
 *      bukan deploy.
 *
 * Konsekuensi yang disengaja: menambah gateway ke-6 = tambah satu berkas
 * driver + satu INSERT. Tidak ada controller yang disentuh.
 */

const { readdirSync } = require('node:fs');
const { join } = require('node:path');
const db = require('../config/database');
const { validasiDriver } = require('./kontrak');

const DIR_DRIVER = join(__dirname, 'drivers');

/** @type {Map<string, object>} kode -> driver */
const driver = new Map();

for (const berkas of readdirSync(DIR_DRIVER).filter((n) => n.endsWith('.js'))) {
  const d = validasiDriver(require(join(DIR_DRIVER, berkas)), berkas);
  if (driver.has(d.kode)) {
    throw new Error(`driver pembayaran ganda untuk kode '${d.kode}' (${berkas})`);
  }
  driver.set(d.kode, d);
}

/** Cache baris registri DB; TTL pendek supaya toggle admin terasa cepat. */
let cache = { data: null, waktu: 0 };
const TTL_MS = 30_000;

async function barisRegistri() {
  if (cache.data && Date.now() - cache.waktu < TTL_MS) return cache.data;

  try {
    const [baris] = await db.query(
      `SELECT kode, nama, jenis, aktif, prioritas, min_amount, max_amount
       FROM payment_gateways
       ORDER BY prioritas ASC, kode ASC`
    );

    cache = { data: baris, waktu: Date.now() };
    return baris;
  } catch (e) {
    console.warn('[registri] DB offline, serving default gateways:', e.message);
    const fallback = [
      { kode: 'qris_unifras', nama: 'QRIS Dinamis (BCA, Mandiri, GoPay, OVO, DANA, ShopeePay)', jenis: 'qris', aktif: true, prioritas: 1 },
      { kode: 'manual_bank', nama: 'Transfer Bank BCA (Kode Unik)', jenis: 'manual_bank', aktif: true, prioritas: 2 }
    ];
    return fallback;
  }
}

/** Buang cache — dipakai setelah admin mengubah registri. */
function segarkan() {
  cache = { data: null, waktu: 0 };
}

/**
 * Daftar gateway yang benar-benar bisa dipakai sekarang:
 * aktif di DB **dan** punya driver **dan** driver-nya siap.
 */
async function tersedia(amount = null) {
  const baris = await barisRegistri();
  const hasil = [];

  for (const b of baris) {
    if (!b.aktif) continue;
    const d = driver.get(b.kode);
    if (!d || !d.siap()) continue;

    if (amount !== null) {
      const min = b.min_amount === null ? null : parseFloat(b.min_amount);
      const max = b.max_amount === null ? null : parseFloat(b.max_amount);
      if (min !== null && amount < min) continue;
      if (max !== null && amount > max) continue;
    }

    hasil.push({ kode: b.kode, nama: b.nama, jenis: b.jenis, prioritas: b.prioritas });
  }

  return hasil;
}

/**
 * Ambil driver untuk dipakai bertransaksi.
 * @param {string|null} kode  null = pilih prioritas tertinggi yang tersedia
 * @param {number|null} amount  untuk penyaringan min/max
 */
async function pilih(kode = null, amount = null) {
  const daftar = await tersedia(amount);

  if (daftar.length === 0) {
    throw Object.assign(
      new Error('tidak ada payment gateway aktif yang siap dipakai'),
      { kodeGalat: 'GATEWAY_KOSONG', status: 503 }
    );
  }

  if (kode === null) return driver.get(daftar[0].kode);

  const cocok = daftar.find((d) => d.kode === kode);
  if (!cocok) {
    throw Object.assign(
      new Error(`gateway '${kode}' tidak aktif / tidak tersedia untuk nominal ini`),
      { kodeGalat: 'GATEWAY_TIDAK_TERSEDIA', status: 400 }
    );
  }
  return driver.get(cocok.kode);
}

/**
 * Ambil driver untuk memverifikasi webhook. TIDAK menyaring lewat `aktif`:
 * gateway yang baru dimatikan masih mungkin mengirim callback untuk transaksi
 * yang dibuat sebelum dimatikan, dan callback itu harus tetap dihormati.
 */
function driverCallback(kode) {
  const d = driver.get(kode);
  if (!d) {
    throw Object.assign(
      new Error(`tidak ada driver pembayaran untuk '${kode}'`),
      { kodeGalat: 'DRIVER_TIDAK_ADA', status: 404 }
    );
  }
  return d;
}

/** Semua kode driver yang ter-registrasi (siap atau tidak) — untuk diagnostik. */
function semuaKode() {
  return [...driver.keys()];
}

module.exports = { tersedia, pilih, driverCallback, segarkan, semuaKode };
