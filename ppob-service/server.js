const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const os = require('os');
require('dotenv').config();

const ppobRoutes = require('./src/routes/ppobRoutes');

const app = express();
const PORT = process.env.PORT || 3010;
const HOST = process.env.HOST || '0.0.0.0';

function getLocalIp() {
  try {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          return net.address;
        }
      }
    }
  } catch (_e) {}
  return '127.0.0.1';
}

// Middleware dasar
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// SSO token handoff (jika dialihkan dari landing page dengan token)
app.use((req, res, next) => {
  if (req.query.sso_token) {
    const token = String(req.query.sso_token);
    res.cookie('auth_token', token, {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });
    const cleanUrl = req.path;
    return res.redirect(cleanUrl);
  }
  next();
});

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
  'http://cell.localhost:3010',
  'http://cell.localhost:3001',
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
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || origin.startsWith('http://192.168.') || origin.startsWith('http://10.') || origin.startsWith('http://172.')) {
      callback(null, true);
    } else {
      callback(null, true); // Allow during local network testing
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
app.listen(PORT, HOST, () => {
  const localIp = getLocalIp();
  console.log(`=======================================================`);
  console.log(`⚡ PPOB SERVICE ENGINE BERJALAN`);
  console.log(`🌐 Local:   http://localhost:${PORT}`);
  console.log(`📱 Network: http://${localIp}:${PORT} (akses dari HP / device lain)`);
  console.log(`=======================================================`);
});

