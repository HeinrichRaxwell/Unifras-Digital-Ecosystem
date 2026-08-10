const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');
const internalAuthMiddleware = require('../middleware/internalAuthMiddleware');

// Public SSO Auth Endpoints
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/verify', authController.verify);
router.post('/logout', authController.logout);

// Protected User Profile Endpoint
router.get('/profile', verifyToken, authController.getProfile);

// Protected Internal Wallet Credit Endpoint (Auto-Refund Service-to-Service)
router.post('/wallets/credit', internalAuthMiddleware, authController.creditWallet);

module.exports = router;

