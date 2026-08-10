const mysql = require('mysql2/promise');
require('dotenv').config();

// Connection pool MySQL 8.0 terisolasi untuk db_ppob
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'rootpassword123',
  database: process.env.DB_PPOB_NAME || 'db_ppob',

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test koneksi saat startup
pool.getConnection()
  .then(connection => {
    console.log('✅ PPOB Service terhubung ke MySQL (db_ppob) di port 3306');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Gagal terhubung ke MySQL db_ppob:', err.message);
  });

module.exports = pool;
