const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

/**
 * Opsi kuki sesi SSO — SATU sumber kebenaran.
 *
 * Kenapa ada: `domain: '.domainlokal.test'` membuat peramban MENOLAK kuki saat
 * situs diakses lewat `localhost`, sehingga login "berhasil" (200) tapi sesi
 * tidak pernah tersimpan dan UnifrasCell selalu mengira pengguna belum masuk.
 * Atribut `domain` sekarang hanya dikirim kalau COOKIE_DOMAIN memang diset dan
 * BUKAN varian localhost — untuk host tunggal, kuki tanpa `domain` justru benar.
 */
function opsiKuki(tambahan = {}) {
  const domain = (process.env.COOKIE_DOMAIN || '').trim();
  const layakDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');

  return {
    httpOnly: true,                                  // Proteksi XSS
    secure: process.env.NODE_ENV === 'production',   // HTTPS di production
    sameSite: 'lax',                                 // Proteksi CSRF
    path: '/',
    ...(layakDomain ? { domain } : {}),
    ...tambahan,
  };
}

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

    // 4. Injeksi Kuki Global SSO lintas subdomain.
    res.cookie('auth_token', token, opsiKuki({
      maxAge: 7 * 24 * 60 * 60 * 1000                  // 7 Hari
    }));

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
  /* Atribut kuki saat menghapus HARUS sama dengan saat menulis, kalau tidak
     peramban menyimpan kuki lamanya dan pengguna tidak benar-benar keluar. */
  res.clearCookie('auth_token', opsiKuki());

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
 * 6. MUTASI SALDO (dipakai internal oleh PPOB Service)
 * POST /api/auth/wallets/credit
 *
 * Dulu hanya untuk auto-refund, jadi menolak nominal <= 0. Sejak lapisan
 * pembayaran universal, endpoint yang sama dipakai untuk TIGA arah:
 *
 *   amount > 0  + type TOPUP   -> top-up mutasi bank berhasil dicocokkan
 *   amount > 0  + type REFUND  -> auto-refund saat agregator gagal (perilaku lama)
 *   amount < 0  + type PAYMENT -> bayar produk dari saldo (founder: "pake duit top up")
 *
 * `type` opsional supaya pemanggil lama tidak pecah: kalau tidak dikirim,
 * nominal positif dianggap REFUND (persis perilaku sebelumnya) dan nominal
 * negatif dianggap PAYMENT.
 *
 * Idempotensi tetap dijaga oleh reference_id UNIQUE di users.wallet_transactions:
 * satu reference_id = satu mutasi, apa pun arahnya.
 */
exports.creditWallet = async (req, res) => {
  const { userId, amount, referenceId, description } = req.body;
  const numAmount = parseFloat(amount);

  if (!userId || isNaN(numAmount) || numAmount === 0 || !isFinite(numAmount) || !referenceId) {
    return res.status(400).json({
      success: false,
      message: 'userId, amount (angka bukan nol), dan referenceId wajib diisi',
    });
  }

  const debit = numAmount < 0;
  const besar = Math.abs(numAmount);

  /* Jenis mutasi. Divalidasi terhadap enum users.wallet_trx_type supaya
     nilai asing tidak menabrak constraint di tengah transaksi. */
  const DIIZINKAN = ['TOPUP', 'PAYMENT', 'REFUND'];
  let jenis = (req.body.type || '').toUpperCase();
  if (!jenis) jenis = debit ? 'PAYMENT' : 'REFUND';
  if (!DIIZINKAN.includes(jenis)) {
    return res.status(400).json({
      success: false,
      message: `type harus salah satu dari ${DIIZINKAN.join(', ')}`,
    });
  }
  if (debit && jenis !== 'PAYMENT') {
    return res
      .status(400)
      .json({ success: false, message: 'nominal negatif hanya boleh dengan type PAYMENT' });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    /* 1. IDEMPOTENSI: satu reference_id hanya boleh sekali, apa pun jenisnya.
          Dulu filter ini mengikat type='REFUND' sehingga reference yang sama
          bisa lolos dua kali dengan jenis berbeda — celah itu ditutup. */
    const [existing] = await connection.query(
      'SELECT id, amount, type FROM wallet_transactions WHERE reference_id = ?',
      [referenceId]
    );

    if (existing.length > 0) {
      await connection.rollback();
      connection.release();
      console.warn(`⚠️ Idempotency: reference ${referenceId} sudah pernah dimutasi.`);
      return res.json({
        success: true,
        message: 'Mutasi saldo sudah pernah diproses sebelumnya (Idempotent Guard Active)',
        isDuplicate: true,
      });
    }

    /* 2. Untuk DEBIT: kunci baris wallet lalu pastikan saldo cukup.
          SELECT ... FOR UPDATE mencegah dua checkout bersamaan menembus saldo. */
    if (debit) {
      const [saldoRows] = await connection.query(
        'SELECT balance FROM wallets WHERE user_id = ? FOR UPDATE',
        [userId]
      );

      if (saldoRows.length === 0) {
        await connection.rollback();
        connection.release();
        return res.status(404).json({ success: false, message: 'Wallet pengguna tidak ditemukan' });
      }

      const saldo = parseFloat(saldoRows[0].balance);
      if (saldo < besar) {
        await connection.rollback();
        connection.release();
        return res.status(402).json({
          success: false,
          message: 'Saldo tidak cukup',
          code: 'SALDO_KURANG',
          balance: saldo,
          required: besar,
        });
      }
    }

    /* 3. Terapkan mutasi. numAmount sudah bertanda, jadi satu query cukup
          untuk kedua arah. */
    await connection.query('UPDATE wallets SET balance = balance + ? WHERE user_id = ?', [
      numAmount,
      userId,
    ]);

    /* 4. Catat audit. amount disimpan bertanda supaya arah mutasi terbaca
          langsung dari baris, tanpa menyimpulkan dari type. */
    const walletTxId = uuidv4();
    await connection.query(
      `INSERT INTO wallet_transactions (id, user_id, reference_id, amount, type, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        walletTxId,
        userId,
        referenceId,
        numAmount,
        jenis,
        description || `${jenis} ${referenceId}`,
      ]
    );

    await connection.commit();
    connection.release();

    console.log(
      `✅ Mutasi saldo ${jenis} ${numAmount > 0 ? '+' : ''}${numAmount} untuk user ${userId} (Ref: ${referenceId})`
    );
    return res.json({
      success: true,
      message: `Saldo ${debit ? 'terdebit' : 'terkredit'} Rp ${besar}`,
      type: jenis,
      amount: numAmount,
    });
  } catch (error) {
    await connection.rollback();
    connection.release();

    // Race condition: dua permintaan dengan reference_id sama masuk bersamaan.
    if (error.code === 'ER_DUP_ENTRY') {
      console.warn(`⚠️ Race condition (ER_DUP_ENTRY): reference ${referenceId} sudah diproses.`);
      return res.json({
        success: true,
        message: 'Mutasi saldo sudah pernah diproses sebelumnya (Race Condition Blocked)',
        isDuplicate: true,
      });
    }

    console.error('Wallet Mutation Error:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Gagal memutasi saldo wallet', error: error.message });
  }
};

