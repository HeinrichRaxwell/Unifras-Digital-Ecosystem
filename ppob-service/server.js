const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const ppobRoutes = require('./src/routes/ppobRoutes');

const app = express();
const PORT = process.env.PORT || 3010;

// Middleware dasar
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Files: Layanan Web UI UnifrasCell
app.use(express.static(path.join(__dirname, 'public')));

// Fallback rute /checkout agar tautan dari Landing Page mendarat mulus
app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// CORS Whitelist Lintas Subdomain UNIFRAS
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3010',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:3010',
  'http://domainlokal.test:3000',
  'http://cell.domainlokal.test:3010',
  'http://ppob.domainlokal.test:3010',
  'https://unifras.com',
  'https://cell.unifras.com',
  'https://ppob.unifras.com'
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
