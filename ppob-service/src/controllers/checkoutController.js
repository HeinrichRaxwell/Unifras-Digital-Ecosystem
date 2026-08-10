const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const db = require('../config/database');
const MidtransService = require('../services/MidtransService');


/**
 * 1. CHECKOUT PPOB (Buat Invoice & Snap QRIS Midtrans)
 * POST /api/checkout
 */
exports.checkout = async (req, res) => {
  const { product_code, target_number } = req.body;
  const user = req.user; // Dari authMiddleware (SSO)

  if (!product_code || !target_number) {
    return res.status(400).json({ success: false, message: 'product_code dan target_number wajib diisi' });
  }

  try {
    // 1. Ambil detail produk dari db_ppob.products
    const [products] = await db.query(
      'SELECT * FROM products WHERE product_code = ? AND status = "active"',
      [product_code]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan atau sedang tidak aktif' });
    }

    const product = products[0];
    const grossAmount = parseFloat(product.selling_price);

    // 2. Generate Order Reference ID unik (Contoh: TRX-20260810-XXXX)
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const referenceId = `TRX-${dateStr}-${randomHex}`;
    const transactionId = uuidv4();

    // 3. Panggil Midtrans Service untuk membuat Snap Invoice QRIS
    const midtransInvoice = await MidtransService.createTransactionInvoice(
      referenceId,
      grossAmount,
      { name: user.name, email: user.email, phone_number: user.phone_number || target_number },
      [{ id: product.product_code, price: grossAmount, quantity: 1, name: product.product_name }]
    );

    // 4. Catat Transaksi di db_ppob.transactions (Status PENDING)
    await db.query(
      `INSERT INTO transactions 
       (id, reference_id, user_id, target_number, product_code, amount, payment_status, ppob_status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING', 'PENDING')`,
      [transactionId, referenceId, user.id, target_number, product.product_code, grossAmount]
    );

    // 5. Catat Audit Log di db_ppob.api_logs
    await db.query(
      `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
       VALUES (?, 'MIDTRANS', '/snap/v1/transactions', ?, ?)`,
      [transactionId, JSON.stringify({ referenceId, grossAmount }), JSON.stringify(midtransInvoice)]
    );

    return res.status(201).json({
      success: true,
      message: 'Invoice pembayaran berhasil dibuat',
      data: {
        transaction_id: transactionId,
        reference_id: referenceId,
        product_name: product.product_name,
        target_number: target_number,
        amount: grossAmount,
        snap_token: midtransInvoice.token,
        payment_url: midtransInvoice.redirect_url
      }
    });

  } catch (error) {
    console.error('Checkout Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memproses checkout PPOB', error: error.message });
  }
};

/**
 * 2. GET TRANSACTION STATUS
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

    if (transactions.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    }

    return res.json({ success: true, transaction: transactions[0] });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil status transaksi', error: error.message });
  }
};
