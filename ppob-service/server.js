const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const ppobRoutes = require('./src/routes/ppobRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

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
  'https://news.domainanda.com'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Akses diblokir oleh kebijakan CORS PPOB Service'));
    }
  },
  credentials: true
}));

// Main PPOB API Routes
app.use('/api', ppobRoutes);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'PPOB & Digital Products Engine',
    port: PORT,
    timestamp: new Date()
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`⚡ PPOB SERVICE ENGINE BERJALAN DI PORT ${PORT}`);
  console.log(`🌐 Endpoint Publik: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
