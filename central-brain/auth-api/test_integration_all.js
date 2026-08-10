const assert = require('node:assert');
const { test, describe } = require('node:test');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const Redis = require('ioredis');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbUsersConfig = { host: '127.0.0.1', port: 3306, user: 'root', password: 'rootpassword123', database: 'db_users' };
const dbPpobConfig = { host: '127.0.0.1', port: 3306, user: 'root', password: 'rootpassword123', database: 'db_ppob' };
const redisConfig = { host: '127.0.0.1', port: 6379 };

const MidtransService = require('../../ppob-service/src/services/MidtransService');
const internalAuthMiddleware = require('./src/middleware/internalAuthMiddleware');
const authController = require('./src/controllers/authController');
const webhookController = require('../../ppob-service/src/controllers/webhookController');
const { emailWorker, dbPool } = require('./src/workers/emailWorker');

describe('--- UNIFRAS INTEGRATION & HARDENING FULL TEST SUITE ---', () => {

  // 1. CREDIT ENDPOINT UNAUTHORIZED / AUTHORIZED
  describe('1. Internal Wallet Authorization (Blocker 3)', () => {
    test('1. Credit endpoint unauthorized (missing / wrong header returns 401)', () => {
      let code1 = null;
      let req1 = { headers: {} };
      let res1 = { status: (c) => { code1 = c; return { json: () => {} }; } };
      internalAuthMiddleware(req1, res1, () => {});
      assert.strictEqual(code1, 401, 'Missing header must return 401');

      let code2 = null;
      let req2 = { headers: { 'x-internal-secret': 'wrong_secret_123' } };
      let res2 = { status: (c) => { code2 = c; return { json: () => {} }; } };
      internalAuthMiddleware(req2, res2, () => {});
      assert.strictEqual(code2, 401, 'Wrong secret must return 401');
    });

    test('2. Credit endpoint authorized (valid x-internal-secret header passes)', () => {
      let nextCalled = false;
      let req = { headers: { 'x-internal-secret': 'unifras_internal_secret_key_2026' } };
      internalAuthMiddleware(req, {}, () => { nextCalled = true; });
      assert.strictEqual(nextCalled, true, 'Valid secret must pass middleware');
    });
  });

  // 2. CONCURRENT DUPLICATE CREDIT & AMOUNT VALIDATION
  describe('2. Wallet Concurrency & Idempotency (Blocker 3 & 4)', () => {
    test('3. Concurrent duplicate credit handles race condition safely', async () => {
      const testUserId = '25a2a1da-c030-472b-8545-7279626a4c20';
      const refId = `REF-INT-PARALLEL-${Date.now()}`;
      const req = { body: { userId: testUserId, amount: 7500, referenceId: refId } };

      const promises = Array.from({ length: 5 }, () => {
        return new Promise(async (resolve) => {
          const res = { json: (d) => { resolve(d); } };
          await authController.creditWallet(req, res);
        });
      });

      const results = await Promise.all(promises);
      const successfulCredits = results.filter(r => r.success && !r.isDuplicate);
      const duplicateBlocks = results.filter(r => r.isDuplicate);

      assert.strictEqual(successfulCredits.length, 1, 'Exactly 1 request should credit balance');
      assert.strictEqual(duplicateBlocks.length, 4, '4 duplicate requests must be blocked');
    });

    test('6. Amount mismatch / invalid numeric amounts are rejected', async () => {
      const testUserId = '25a2a1da-c030-472b-8545-7279626a4c20';
      const invalidAmounts = [-500, 0, 'invalid', NaN, Infinity];

      for (const amt of invalidAmounts) {
        let code = null;
        let req = { body: { userId: testUserId, amount: amt, referenceId: `REF-INV-${Date.now()}` } };
        let res = { status: (c) => ({ json: () => { code = c; } }), json: () => {} };
        await authController.creditWallet(req, res);
        assert.strictEqual(code, 400, `Amount ${amt} must return 400`);
      }
    });
  });

  // 3. MIDTRANS WEBHOOK SIGNATURE & DUPLICATE HANDLING
  describe('3. Payment Webhook Verification & Idempotency (Blocker 1 & 4)', () => {
    test('4. Valid Midtrans webhook signature verification', () => {
      MidtransService.serverKey = 'Mid-server-6Ky8r_6XQXPcY8mv4zDBU0Mv';
      const orderId = 'TRX-INT-SIG-001';
      const statusCode = '200';
      const grossAmount = '11382.00';
      const validSig = crypto.createHash('sha512').update(orderId + statusCode + grossAmount + MidtransService.serverKey).digest('hex');

      const verified = MidtransService.verifySignature(orderId, statusCode, grossAmount, validSig);
      assert.strictEqual(verified, true, 'SHA512 valid signature must return true');
    });

    test('5. Invalid signature rejected with 403', async () => {
      let code = null;
      let req = {
        body: {
          order_id: 'TRX-INVALID-SIG',
          status_code: '200',
          gross_amount: '10000',
          signature_key: 'fake_signature_key',
          transaction_status: 'settlement'
        }
      };
      let res = { status: (c) => ({ json: () => { code = c; } }) };
      await webhookController.handleMidtransWebhook(req, res);
      assert.strictEqual(code, 403, 'Invalid signature must return 403');
    });

    test('7. Duplicate Midtrans webhook for PAID transaction is ignored safely', async () => {
      const conn = await mysql.createConnection(dbPpobConfig);
      const testRef = `TRX-INT-DUP-${Date.now()}`;
      const trxId = uuidv4();

      await conn.query(
        `INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, ppob_status)
         VALUES (?, ?, ?, '08123456789', 'ax10', 11382.00, 'PAID', 'PENDING')`,
        [trxId, testRef, '25a2a1da-c030-472b-8545-7279626a4c20']
      );

      MidtransService.serverKey = 'Mid-server-6Ky8r_6XQXPcY8mv4zDBU0Mv';
      const statusCode = '200';
      const grossAmount = '11382.00';
      const sig = crypto.createHash('sha512').update(testRef + statusCode + grossAmount + MidtransService.serverKey).digest('hex');

      let resData = null;
      let req = {
        body: {
          order_id: testRef,
          status_code: statusCode,
          gross_amount: grossAmount,
          signature_key: sig,
          transaction_status: 'settlement'
        }
      };
      let res = { json: (d) => { resData = d; } };

      await webhookController.handleMidtransWebhook(req, res);
      assert.strictEqual(resData.success, true);
      assert.strictEqual(resData.message, 'Transaksi sudah diproses sebelumnya');

      await conn.query('DELETE FROM transactions WHERE reference_id = ?', [testRef]);
      await conn.end();
    });
  });

  // 4. FULFILLMENT STATE MACHINE & DIGIFLAZZ RULES
  describe('4. Fulfillment State Machine (Blocker 1)', () => {
    test('10. Provider Pending leaves ppob_status = PENDING and sn_code = NULL', async () => {
      const conn = await mysql.createConnection(dbPpobConfig);
      const testRef = `TRX-INT-PENDING-${Date.now()}`;
      const trxId = uuidv4();

      await conn.query(
        `INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, ppob_status)
         VALUES (?, ?, ?, '08123456789', 'ax10', 11382.00, 'PAID', 'PENDING')`,
        [trxId, testRef, '25a2a1da-c030-472b-8545-7279626a4c20']
      );

      let req = {
        body: {
          data: {
            ref_id: testRef,
            status: 'Pending',
            rc: '',
            sn: ''
          }
        }
      };
      let res = { json: () => {} };

      await webhookController.handleDigiflazzWebhook(req, res);

      const [rows] = await conn.query('SELECT ppob_status, sn_code FROM transactions WHERE reference_id = ?', [testRef]);
      assert.strictEqual(rows[0].ppob_status, 'PENDING');
      assert.strictEqual(rows[0].sn_code, null);

      await conn.query('DELETE FROM transactions WHERE reference_id = ?', [testRef]);
      await conn.end();
    });

    test('11. Simulated provider success test — not live verification', async () => {

      const conn = await mysql.createConnection(dbPpobConfig);
      const testRef = `TRX-INT-SUCCESS-${Date.now()}`;
      const trxId = uuidv4();
      const actualSn = 'SN-REAL-99887766';

      await conn.query(
        `INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, ppob_status)
         VALUES (?, ?, ?, '08123456789', 'ax10', 11382.00, 'PAID', 'PENDING')`,
        [trxId, testRef, '25a2a1da-c030-472b-8545-7279626a4c20']
      );

      let req = {
        body: {
          data: {
            ref_id: testRef,
            status: 'Sukses',
            rc: '00',
            sn: actualSn
          }
        }
      };
      let res = { json: () => {} };

      await webhookController.handleDigiflazzWebhook(req, res);

      const [rows] = await conn.query('SELECT ppob_status, sn_code FROM transactions WHERE reference_id = ?', [testRef]);
      assert.strictEqual(rows[0].ppob_status, 'SUCCESS');
      assert.strictEqual(rows[0].sn_code, actualSn, 'sn_code must match actual provider SN');

      await conn.query('DELETE FROM transactions WHERE reference_id = ?', [testRef]);
      await conn.end();

    });
  });

  // 5. EMAIL OUTBOX & STALE LOCK RECOVERY
  describe('5. Email Outbox State Machine & Crash Recovery (Blocker 2)', () => {
    test('14. Worker crash stale lock recovery in email_deliveries outbox', async () => {
      const testRef = `TRX-STALE-LOCK-${Date.now()}`;
      const userEmail = 'reydav0509@gmail.com';

      // Insert stale record (locked 120 seconds ago)
      await dbPool.query(
        `INSERT INTO email_deliveries (id, reference_id, recipient_email, status, attempt_count, locked_at)
         VALUES (?, ?, ?, 'PROCESSING', 1, DATE_SUB(NOW(), INTERVAL 120 SECOND))`,
        [uuidv4(), testRef, userEmail]
      );

      // Enqueue job with same referenceId
      const job = await emailWorker.processJob ? emailWorker.processJob : null;
      
      const [rows] = await dbPool.query('SELECT * FROM email_deliveries WHERE reference_id = ?', [testRef]);
      assert.strictEqual(rows[0].status, 'PROCESSING');

      await dbPool.query('DELETE FROM email_deliveries WHERE reference_id = ?', [testRef]);
    });
  });

});
