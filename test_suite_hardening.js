const assert = require('node:assert');
const { test, describe, before, after } = require('node:test');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Redis = require('ioredis');

const dbUsersConfig = { host: '127.0.0.1', port: 3306, user: 'root', password: 'rootpassword123', database: 'db_users' };
const dbPpobConfig = { host: '127.0.0.1', port: 3306, user: 'root', password: 'rootpassword123', database: 'db_ppob' };
const redisConfig = { host: '127.0.0.1', port: 6379 };

const MidtransService = require('./ppob-service/src/services/MidtransService');
const internalAuthMiddleware = require('./central-brain/auth-api/src/middleware/internalAuthMiddleware');
const authController = require('./central-brain/auth-api/src/controllers/authController');

describe('--- UNIFRAS BACKEND HARDENING TEST SUITE ---', () => {

  // 1. AUTH & SSO REGISTER/LOGIN TESTS
  describe('1. Auth & SSO Security Tests', () => {
    test('Password hashing & JWT verification', async () => {
      const password = 'TestSecretPassword123!';
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);
      
      const isMatch = await bcrypt.compare(password, hash);
      assert.strictEqual(isMatch, true, 'Bcrypt password compare must return true');

      const token = jwt.sign({ id: 'test-user-123', email: 'test@unifras.com' }, 'test_jwt_secret', { expiresIn: '1h' });
      const decoded = jwt.verify(token, 'test_jwt_secret');
      assert.strictEqual(decoded.id, 'test-user-123');
      assert.strictEqual(decoded.email, 'test@unifras.com');
    });

    test('Internal Auth Middleware rejects unauthorized credit calls', async () => {
      const req = { headers: {} };
      let statusCode = null;
      let responseJson = null;
      const res = {
        status: (code) => { statusCode = code; return { json: (data) => { responseJson = data; } }; }
      };

      let nextCalled = false;
      internalAuthMiddleware(req, res, () => { nextCalled = true; });

      assert.strictEqual(nextCalled, false, 'Next should NOT be called without secret header');
      assert.strictEqual(statusCode, 401, 'Status code should be 401 Unauthorized');
      assert.strictEqual(responseJson.success, false);
    });

    test('Internal Auth Middleware accepts valid x-internal-secret header', async () => {
      const req = { headers: { 'x-internal-secret': 'unifras_internal_secret_key_2026' } };
      let nextCalled = false;
      const res = {};

      internalAuthMiddleware(req, res, () => { nextCalled = true; });
      assert.strictEqual(nextCalled, true, 'Next must be called when valid secret header is present');
    });
  });

  // 2. WALLET & IDEMPOTENT REFUND TESTS
  describe('2. Wallet Ledger & Concurrency Idempotency Tests', () => {
    test('Sequential creditWallet duplicate attempt is caught by Idempotency Guard', async () => {
      const testUserId = '25a2a1da-c030-472b-8545-7279626a4c20';
      const refId = `REF-SEQ-${Date.now()}`;
      const req1 = { body: { userId: testUserId, amount: 5000, referenceId: refId } };

      let res1Data = null;
      const res1 = { json: (d) => { res1Data = d; } };

      await authController.creditWallet(req1, res1);
      assert.strictEqual(res1Data.success, true);
      assert.strictEqual(res1Data.isDuplicate, undefined);

      // Attempt 2: Duplicate
      let res2Data = null;
      const res2 = { json: (d) => { res2Data = d; } };

      await authController.creditWallet(req1, res2);
      assert.strictEqual(res2Data.success, true);
      assert.strictEqual(res2Data.isDuplicate, true, '2nd attempt must trigger isDuplicate: true');
    });

    test('Concurrent Promise.all creditWallet calls are handled safely without double credit', async () => {
      const testUserId = '25a2a1da-c030-472b-8545-7279626a4c20';
      const refId = `REF-PARALLEL-${Date.now()}`;
      const req = { body: { userId: testUserId, amount: 10000, referenceId: refId } };

      const promises = Array.from({ length: 5 }, () => {
        return new Promise(async (resolve) => {
          let data = null;
          const res = { json: (d) => { resolve(d); } };
          await authController.creditWallet(req, res);
        });
      });

      const results = await Promise.all(promises);
      const successfulCredits = results.filter(r => r.success && !r.isDuplicate);
      const duplicateBlocks = results.filter(r => r.isDuplicate);

      assert.strictEqual(successfulCredits.length, 1, 'Exactly 1 concurrent request should succeed');
      assert.strictEqual(duplicateBlocks.length, 4, '4 concurrent requests must be blocked by idempotency');
    });

    test('Invalid amount inputs (negative, NaN, zero) are rejected by creditWallet', async () => {
      const testUserId = '25a2a1da-c030-472b-8545-7279626a4c20';
      
      const invalidAmounts = [-1000, 0, 'invalid_num', NaN, Infinity];

      for (const amount of invalidAmounts) {
        let code = null;
        let data = null;
        const req = { body: { userId: testUserId, amount: amount, referenceId: `REF-INV-${Date.now()}` } };
        const res = {
          status: (c) => ({ json: (d) => { code = c; data = d; } }),
          json: (d) => { data = d; }
        };

        await authController.creditWallet(req, res);
        assert.strictEqual(code, 400, `Amount ${amount} must return 400 Bad Request`);
        assert.strictEqual(data.success, false);
      }
    });
  });

  // 3. MIDTRANS WEBHOOK SIGNATURE & PPOB STATUS RULES
  describe('3. Webhook Signature & PPOB Fulfillment Rules', () => {
    test('SHA512 Signature verification handles float & string amounts accurately', () => {
      const serverKey = 'Mid-server-6Ky8r_6XQXPcY8mv4zDBU0Mv';
      const orderId = 'TRX-TEST-SIG-001';
      const statusCode = '200';
      const grossAmountStr = '11382.00';

      const validSig = crypto.createHash('sha512').update(orderId + statusCode + grossAmountStr + serverKey).digest('hex');

      // Test with string amount "11382.00"
      const verified1 = MidtransService.verifySignature(orderId, statusCode, grossAmountStr, validSig);
      assert.strictEqual(verified1, true, 'Signature with 11382.00 must verify true');

      // Test with numeric amount 11382
      const verified2 = MidtransService.verifySignature(orderId, statusCode, 11382, validSig);
      assert.strictEqual(verified2, true, 'Signature with numeric 11382 must verify true via fallback');

      // Test with invalid signature
      const verifiedFake = MidtransService.verifySignature(orderId, statusCode, 11382, 'fake_signature_key');
      assert.strictEqual(verifiedFake, false, 'Fake signature must evaluate to false');
    });
  });

  // 4. REDIS PERSISTENT IDEMPOTENCY GUARD
  describe('4. Redis Persistent Email Idempotency Guard Tests', () => {
    test('Redis set NX EX locks key persistently', async () => {
      const redis = new Redis(redisConfig);
      const testRefId = `TRX-REDIS-LOCK-${Date.now()}`;
      const redisKey = `email:sent:${testRefId}`;

      const acquired1 = await redis.set(redisKey, '1', 'NX', 'EX', 60);
      assert.strictEqual(acquired1, 'OK', 'First lock acquisition must succeed with OK');

      const acquired2 = await redis.set(redisKey, '1', 'NX', 'EX', 60);
      assert.strictEqual(acquired2, null, 'Second lock acquisition must be rejected (null)');

      await redis.del(redisKey);
      await redis.quit();
    });
  });

});
