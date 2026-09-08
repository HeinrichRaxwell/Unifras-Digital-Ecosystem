const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware dasar
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS Whitelist Lintas Subdomain UNIFRAS
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://domainlokal.test:3000',
  'http://ppob.domainlokal.test:3000',
  'http://news.domainlokal.test:3002',
  'https://domainanda.com',
  'https://ppob.domainanda.com',
  'https://news.domainanda.com',
  'https://app1.domainanda.com'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Akses diblokir oleh kebijakan CORS Central Brain'));
    }
  },
  credentials: true
}));

// Main Auth Routes
app.use('/api/auth', authRoutes);

/* Statistik publik agregat. Sengaja DI LUAR /api/auth: tidak butuh token,
   tidak menyentuh data pribadi, dan dipanggil landing-page lewat proksi.
   Sebelum ada ini, /api/stats di landing-page selalu available:false. */
const { publicStats } = require('./src/controllers/statsController');
app.get('/api/public/stats', publicStats);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Central Brain Auth API',
    port: PORT,
    timestamp: new Date()
  });
});

// Start Server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`=======================================================`);
  console.log(`🧠 CENTRAL BRAIN AUTH API BERJALAN DI PORT ${PORT}`);
  console.log(`🔒 Akses terisolasi internal: http://127.0.0.1:${PORT}`);
  console.log(`=======================================================`);
});
