const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const checkoutController = require('../controllers/checkoutController');
const webhookController = require('../controllers/webhookController');
const topupController = require('../controllers/topupController');
const sesiController = require('../controllers/sesiController');
const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');
const internalOnly = require('../middleware/internalOnly');

// Public Product Catalog Endpoints
router.get('/products', productController.getAllProducts);
router.get('/providers', productController.getProviders);
router.post('/products/sync', productController.syncProducts);

// Public Status & Readiness
router.get('/kesiapan', sesiController.kesiapan);

// Sesi & User Info (Optional Auth: Tamu dapat respons 200 user=null, Member terautentikasi dapat profil)
router.get('/me', optionalAuth, sesiController.saya);
router.get('/riwayat', authMiddleware, sesiController.riwayat);
router.post('/riwayat/claim', authMiddleware, sesiController.klaimTransaksiTamu);

// Checkout Endpoints (Optional Auth: Tamu bisa bayar via Bank/QRIS, Saldo butuh login)
router.get('/payment-methods', checkoutController.metodePembayaran);
router.post('/checkout', optionalAuth, checkoutController.checkout);
router.get('/transactions/:referenceId', checkoutController.getTransactionStatus);

/* Top-up saldo lewat mutasi bank + kode unik (tanpa payment gateway). */
router.post('/topup/request', authMiddleware, topupController.buatPermintaan);
router.get('/topup/requests', authMiddleware, topupController.daftarPermintaan);

/* Operasi internal pencocokan mutasi — hanya untuk admin/penjadwal. */
router.post('/internal/mutasi', internalOnly, topupController.unggahMutasi);
router.post('/internal/mutasi/cocokkan', internalOnly, topupController.cocokkan);

// Webhook Endpoints (Bebas dari CSRF / Auth)
router.post('/webhook/midtrans', webhookController.handleMidtransWebhook);
/* Rute webhook generik: satu endpoint untuk gateway apa pun. Driver yang
   namanya cocok dengan :gateway yang memverifikasi tanda tangannya. */
router.post('/webhook/payment/:gateway', webhookController.handlePaymentWebhook);
router.post('/webhook/digiflazz', webhookController.handleDigiflazzWebhook);


module.exports = router;
