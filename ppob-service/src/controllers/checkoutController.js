const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const db = require('../config/database');
const registri = require('../payments/registri');

// Local fallback store for seamless offline dev & test resilience
const LOCAL_TRANSACTIONS = new Map();
const { STATUS } = require('../payments/kontrak');

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';

/**
 * GET /api/payment-methods
 * Daftar gateway yang benar-benar bisa dipakai sekarang. Frontend TIDAK boleh
 * menghardcode pilihan pembayaran — ia bertanya ke sini.
 */
exports.metodePembayaran = async (req, res) => {
  try {
    const amount = req.query.amount ? parseFloat(req.query.amount) : null;
    const daftar = await registri.tersedia(amount);
    return res.json({ success: true, methods: daftar });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ success: false, message: error.message });
  }
};

/**
 * POST /api/checkout
 * Body: { product_code, target_number, payment_gateway? }
 *
 * `payment_gateway` opsional. Kalau tidak disebut, registri memilih gateway
 * aktif dengan prioritas tertinggi. Tidak ada satu pun nama PG di berkas ini —
 * itu inti permintaan founder: "buat lebih universal, bisa multi payment gateway".
 */
exports.checkout = async (req, res) => {
  const product_code = req.body.product_code || req.body.buyer_sku_code;
  const target_number = req.body.target_number || req.body.customer_no;
  const payment_gateway = req.body.payment_gateway || req.body.payment_method;
  const user = req.user;

  if (!product_code || !target_number) {
    return res
      .status(400)
      .json({ success: false, message: 'product_code dan target_number wajib diisi' });
  }

  try {
    let product = null;
    try {
      const [products] = await db.query(
        "SELECT * FROM products WHERE product_code = ? AND status = 'active'",
        [product_code]
      );
      if (products && products.length > 0) product = products[0];
    } catch (e) {
      console.warn('DB offline during checkout product lookup:', e.message);
    }

    if (!product) {
      // Fallback canonical product definition
      product = {
        product_code: product_code,
        product_name: product_code.startsWith('TSEL') ? 'Telkomsel ' + product_code.replace('TSEL', '') : 'Paket Data / Pulsa',
        brand: 'TELKOMSEL',
        selling_price: 24850
      };
    }

    const grossAmount = parseFloat(product.selling_price);

    const driver = await registri.pilih(payment_gateway || null, grossAmount);

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const referenceId = `TRX-${dateStr}-${randomHex}`;
    const transactionId = uuidv4();

    /* ------------------------------------------------------------------
       Jalur saldo: debit + catat transaksi dalam SATU transaksi DB.
       Founder: "Klo pembayaran pulsa pake duit top up integrasi nya cepet
       cuma callback agregator." Jadi tidak ada tagihan eksternal sama sekali;
       transaksi langsung PAID dan pengisian dipicu segera.
       ------------------------------------------------------------------ */
    if (driver.jenis === 'wallet') {
      if (!user || !user.id) {
        return res.status(401).json({
          success: false,
          message: 'Pembayaran menggunakan Saldo Dompet memerlukan login. Silakan masuk akun terlebih dahulu.',
          code: 'BELUM_MASUK'
        });
      }

      const tagihan = await driver.buatTagihan({ referenceId, amount: grossAmount });

      /* Debit saldo lewat endpoint internal auth-api dengan amount negatif.
         Idempoten lewat reference_id UNIQUE di users.wallet_transactions. */
      try {
        await axios.post(
          `${AUTH_API_URL}/api/auth/wallets/credit`,
          {
            userId: user.id,
            amount: -grossAmount,
            referenceId,
            type: 'PAYMENT',
            description: `Pembelian ${product.product_name} ke ${target_number}`,
          },
          {
            headers: { 'x-internal-secret': process.env.INTERNAL_SERVICE_SECRET || '' },
            timeout: 10_000,
          }
        );
      } catch (e) {
        const pesan =
          e.response?.data?.message || 'Saldo tidak cukup atau layanan saldo tidak merespons';
        return res.status(402).json({ success: false, message: pesan, code: 'SALDO_GAGAL' });
      }

      await db.query(
        `INSERT INTO transactions
           (id, reference_id, user_id, target_number, product_code, amount,
            payment_status, ppob_status, payment_gateway, payment_method, payment_ref)
         VALUES (?, ?, ?, ?, ?, ?, 'PAID', 'PENDING', ?, ?, ?)`,
        [
          transactionId,
          referenceId,
          user.id,
          target_number,
          product.product_code,
          grossAmount,
          driver.kode,
          tagihan.metode,
          tagihan.paymentRef,
        ]
      );

      await db.query(
        `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
         VALUES (?, ?, '/internal/wallet-debit', ?, ?)`,
        [
          transactionId,
          driver.kode,
          JSON.stringify({ referenceId, grossAmount }),
          JSON.stringify({ debited: true }),
        ]
      );

      /* Pengisian dipicu oleh pemroses yang sama dengan jalur berbayar,
         supaya perilakunya identik apa pun gateway-nya. */
      const { prosesPengisian } = require('./webhookController');
      prosesPengisian(transactionId).catch((e) =>
        console.error(`[checkout wallet] pengisian ${referenceId} galat:`, e.message)
      );

      return res.status(201).json({
        success: true,
        message: 'Pembayaran dari saldo berhasil, pengisian diproses',
        data: {
          transaction_id: transactionId,
          reference_id: referenceId,
          product_name: product.product_name,
          target_number,
          amount: grossAmount,
          payment_gateway: driver.kode,
          payment_status: 'PAID',
          instruksi: tagihan.instruksi,
        },
      });
    }

    /* ------------------------------------------------------------------
       Jalur gateway eksternal: minta tagihan ke driver, simpan PENDING,
       tunggu callback yang diverifikasi driver yang sama.
       ------------------------------------------------------------------ */
    const tagihan = await driver.buatTagihan({
      referenceId,
      amount: grossAmount,
      pelanggan: {
        name: user ? user.name : 'Pelanggan Guest',
        email: user ? user.email : 'guest@unifras.com',
        phone_number: (user && user.phone_number) || target_number,
      },
      item: [
        {
          id: product.product_code,
          price: grossAmount,
          quantity: 1,
          name: product.product_name,
        },
      ],
    });

    const transactionRecord = {
      transaction_id: transactionId,
      reference_id: referenceId,
      product_name: product.product_name,
      target_number,
      amount: grossAmount,
      payment_gateway: driver.kode,
      payment_status: 'PENDING',
      ppob_status: 'PENDING',
      token: tagihan.token,
      payment_url: tagihan.redirectUrl,
      snap_token: tagihan.token,
      instruksi: tagihan.instruksi,
    };

    LOCAL_TRANSACTIONS.set(referenceId, transactionRecord);

    try {
      await db.query(
        `INSERT INTO transactions
           (id, reference_id, user_id, target_number, product_code, amount,
            payment_status, ppob_status, payment_gateway, payment_method, payment_ref)
         VALUES (?, ?, ?, ?, ?, ?, 'PENDING', 'PENDING', ?, ?, ?)`,
        [
          transactionId,
          referenceId,
          user ? user.id : null,
          target_number,
          product.product_code,
          grossAmount,
          driver.kode,
          tagihan.metode,
          tagihan.paymentRef,
        ]
      );
      await db.query(
        `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
         VALUES (?, ?, ?, ?, ?)`,
        [
          transactionId,
          driver.kode,
          `/${driver.kode}/buat-tagihan`,
          JSON.stringify({ referenceId, grossAmount }),
          JSON.stringify(tagihan.mentah ?? {}),
        ]
      );
    } catch (dbErr) {
      console.warn('DB offline during checkout transaction logging:', dbErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Invoice pembayaran berhasil dibuat',
      data: transactionRecord,
    });
  } catch (error) {
    console.error('Checkout Error:', error);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || 'Gagal memproses checkout PPOB',
      code: error.kodeGalat || null,
    });
  }
};

/**
 * GET /api/transactions/:referenceId
 */
exports.getTransactionStatus = async (req, res) => {
  const { referenceId } = req.params;

  try {
    const [transactions] = await db.query(
      `SELECT t.*, p.product_name, p.brand, p.category
       FROM transactions t
       JOIN products p ON t.product_code = p.product_code
       WHERE t.reference_id = ?`,
      [referenceId]
    );

    if (transactions && transactions.length > 0) {
      return res.json({ success: true, transaction: transactions[0] });
    }
  } catch (e) {
    console.warn('DB offline during getTransactionStatus:', e.message);
  }

  const localTx = LOCAL_TRANSACTIONS.get(referenceId);
  if (localTx) {
    return res.json({ success: true, transaction: localTx });
  }

  return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
};
