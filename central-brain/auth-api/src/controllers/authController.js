const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

/**
 * 1. REGISTER (Pendaftaran Akun Baru & Auto-Create Wallet - ACID Transactional)
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  const { name, email, phone_number, password } = req.body;

  if (!name || !email || !phone_number || !password) {
    return res.status(400).json({ success: false, message: 'Semua kolom (name, email, phone_number, password) wajib diisi' });
  }

  // Kekuatan kata sandi divalidasi di server juga, karena pemeriksaan di
  // browser bisa dilewati dengan memanggil endpoint ini langsung.
  const syarat = [
    [password.length >= 8, 'minimal 8 karakter'],
    [/[A-Z]/.test(password), 'ada huruf besar'],
    [/[a-z]/.test(password), 'ada huruf kecil'],
    [/[0-9]/.test(password), 'ada angka'],
    [/[^A-Za-z0-9]/.test(password), 'ada simbol'],
  ];
  const kurang = syarat.filter(([lolos]) => !lolos).map(([, teks]) => teks);
  if (kurang.length) {
    return res.status(400).json({
      success: false,
      message: `Kata sandi belum memenuhi: ${kurang.join(', ')}`,
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Format email tidak valid' });
  }

  if (!/^0[0-9]{8,13}$/.test(String(phone_number).replace(/[\s-]/g, ''))) {
    return res.status(400).json({ success: false, message: 'Nomor telepon harus format Indonesia (08xxxxxxxxx)' });
  }

  const connection = await db.getConnection();

  try {
    // 1. Cek duplikasi email atau nomor telepon
    const [existingUsers] = await connection.query(
      'SELECT id FROM users WHERE email = ? OR phone_number = ?',
      [email, phone_number]
    );

    if (existingUsers.length > 0) {
      connection.release();
      return res.status(400).json({ success: false, message: 'Email atau Nomor Telepon sudah terdaftar' });
    }

    // 2. Encrypt Password dengan Bcrypt Salt 10
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userId = uuidv4();
    const walletId = uuidv4();

    // 3. MULAI TRANSAKSI DATABASE (ACID)
    await connection.beginTransaction();

    // Simpan User Baru ke db_users.users
    await connection.query(
      'INSERT INTO users (id, name, email, phone_number, password, role) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, name, email, phone_number, hashedPassword, 'user']
    );

    // Auto-Create Wallet Terpusat (Balance Rp 0.00) ke db_users.wallets
    await connection.query(
      'INSERT INTO wallets (id, user_id, balance) VALUES (?, ?, ?)',
      [walletId, userId, 0.00]
    );

    // COMMIT TRANSAKSI
    await connection.commit();
    connection.release();

    return res.status(201).json({
      success: true,
      message: 'Registrasi akun SSO berhasil!',
      user: {
        id: userId,
        name: name,
        email: email,
        phone_number: phone_number,
        role: 'user'
      }
    });

  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Register Transaction Rollback Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server saat registrasi', error: error.message });
  }
};

/**
 * 2. LOGIN (Otentikasi Password & Injeksi Kuki SSO Global)
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' });
  }

  try {
    // 1. Cari user berdasarkan email
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const user = users[0];

    // 2. Verifikasi Password Hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    // 3. Generate JWT Token (Berlaku 7 Hari)
    const tokenPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '7d' });

    // 4. Injeksi Kuki Global SSO (.domainanda.com / .domainlokal.test)
    const cookieDomain = process.env.COOKIE_DOMAIN || '.domainlokal.test';
    
    res.cookie('auth_token', token, {
      httpOnly: true,                                  // Proteksi XSS
      secure: process.env.NODE_ENV === 'production',   // HTTPS di production
      sameSite: 'lax',                                 // Proteksi CSRF
      domain: cookieDomain,                            // Shared Cookie Lintas Subdomain
      maxAge: 7 * 24 * 60 * 60 * 1000                  // 7 Hari
    });

    return res.json({
      success: true,
      message: 'Login SSO berhasil!',
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: error.message });
  }
};

/**
 * 3. VERIFY (Dipanggil oleh PPOB, News, & SaaS via HTTP internal untuk verifikasi kuki)
 * POST /api/auth/verify
 */
exports.verify = async (req, res) => {
  const token = req.body.token || req.cookies.auth_token;

  if (!token) {
    return res.status(400).json({ valid: false, message: 'Token otentikasi tidak ditemukan' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return res.json({
      valid: true,
      user: {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role
      }
    });
  } catch (error) {
    return res.status(401).json({ valid: false, message: 'Token kadaluarsa atau tidak sah' });
  }
};

/**
 * 4. LOGOUT (Bersihkan Kuki SSO Global)
 * POST /api/auth/logout
 */
exports.logout = async (req, res) => {
  const cookieDomain = process.env.COOKIE_DOMAIN || '.domainlokal.test';

  res.clearCookie('auth_token', {
    domain: cookieDomain,
    httpOnly: true,
    sameSite: 'lax'
  });

  return res.json({ success: true, message: 'Logout SSO berhasil' });
};

/**
 * 5. PROFILE & WALLET (Ambil data user + saldo wallet)
 * GET /api/auth/profile
 */
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [users] = await db.query(
      'SELECT id, name, email, phone_number, role, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan' });
    }

    const [wallets] = await db.query(
      'SELECT balance FROM wallets WHERE user_id = ?',
      [userId]
    );

    const user = users[0];
    user.wallet_balance = wallets.length > 0 ? parseFloat(wallets[0].balance) : 0.00;

    return res.json({ success: true, user: user });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Kesalahan server', error: error.message });
  }
};

/**
 * 6. CREDIT WALLET (Auto-Refund internal dari PPOB Service saat Digiflazz Gagal)
 * POST /api/wallets/credit
 */
exports.creditWallet = async (req, res) => {
  const { userId, amount, referenceId } = req.body;
  const numAmount = parseFloat(amount);

  if (!userId || isNaN(numAmount) || numAmount <= 0 || !isFinite(numAmount) || !referenceId) {
    return res.status(400).json({ success: false, message: 'userId, amount (nominal angka > 0), dan referenceId wajib diisi' });
  }

  const connection = await db.getConnection();


  try {
    await connection.beginTransaction();

    // 1. CEK IDEMPOTENCY: Apakah referenceId ini sudah pernah di-refund?
    const [existing] = await connection.query(
      "SELECT id FROM wallet_transactions WHERE reference_id = ? AND type = 'REFUND'",
      [referenceId]
    );

    if (existing.length > 0) {
      await connection.rollback();
      connection.release();
      console.warn(`⚠️ Idempotency Triggered: Reference ${referenceId} sudah pernah di-refund sebelumnya.`);
      return res.json({ 
        success: true, 
        message: 'Refund sudah pernah diproses sebelumnya (Idempotent Guard Active)',
        isDuplicate: true 
      });
    }

    // 2. TAMBAH SALDO WALLET USER
    await connection.query(
      'UPDATE wallets SET balance = balance + ? WHERE user_id = ?',
      [amount, userId]
    );

    // 3. CATAT AUDIT TRANSAKSI WALLET (Unique constraint reference_id mencegah double refund!)
    const walletTxId = uuidv4();
    await connection.query(
      `INSERT INTO wallet_transactions (id, user_id, reference_id, amount, type, description) 
       VALUES (?, ?, ?, ?, 'REFUND', ?)`,
      [walletTxId, userId, referenceId, amount, `Auto-refund transaksi PPOB ${referenceId}`]
    );

    await connection.commit();
    connection.release();

    console.log(`✅ Auto-Refund Berhasil (Idempotent Guard Active): Rp ${amount} ke User ${userId} (Ref: ${referenceId})`);
    return res.json({ success: true, message: `Saldo Rp ${amount} berhasil di-refund ke wallet user` });

  } catch (error) {
    await connection.rollback();
    connection.release();

    // Catch duplicate entry error jika race condition concurrent request terjadi
    if (error.code === 'ER_DUP_ENTRY') {
      console.warn(`⚠️ Race Condition Caught (ER_DUP_ENTRY): Reference ${referenceId} sudah diproses.`);
      return res.json({ 
        success: true, 
        message: 'Refund sudah pernah diproses sebelumnya (Race Condition Blocked)',
        isDuplicate: true 
      });
    }

    console.error('Credit Wallet Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal melakukan refund wallet', error: error.message });
  }
};

