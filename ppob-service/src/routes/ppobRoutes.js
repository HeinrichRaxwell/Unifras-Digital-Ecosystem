const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const checkoutController = require('../controllers/checkoutController');
const webhookController = require('../controllers/webhookController');
const authMiddleware = require('../middleware/authMiddleware');

// Public Product Catalog Endpoints
router.get('/products', productController.getAllProducts);
router.post('/products/sync', productController.syncProducts);

// Protected Checkout Endpoints (Requires SSO Auth Cookie)
router.post('/checkout', authMiddleware, checkoutController.checkout);
router.get('/transactions/:referenceId', authMiddleware, checkoutController.getTransactionStatus);

// Webhook Endpoints (Bebas dari CSRF / Auth)
router.post('/webhook/midtrans', webhookController.handleMidtransWebhook);
router.post('/webhook/digiflazz', webhookController.handleDigiflazzWebhook);


module.exports = router;
