const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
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
      secure: req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production'
    });
    const cleanUrl = req.path;
    return res.redirect(cleanUrl);
  }
  next();
});

// Dynamic config endpoint agar frontend cell tahu alamat portal landing page
app.get('/config.js', (_req, res) => {
  res.type('application/javascript');
  const portalUrl = process.env.URL_PORTAL || (process.env.NODE_ENV === 'production' ? 'https://unifras.com' : 'http://localhost');
  res.send(`window.PORTAL_URL = ${JSON.stringify(portalUrl)};`);
});

// Static Files: Layanan Web UI UnifrasCell
// HTML = selalu segar (Cloudflare wajib validasi ke origin tiap request).
// CSS/JS/font/gambar = cache 1 tahun immutable; perubahan versi lewat ?v= di tag HTML.
app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html'],
  setHeaders(res, filePath) {
    if (/\.(css|js|woff2?|svg|png|jpe?g|webp|ico)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      res.setHeader('Cache-Control', 'no-store');
    }
  },
}));

// Fallback rute /checkout agar tautan dari Landing Page mendarat mulus
app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// CORS Whitelist Lintas Subdomain UNIFRAS
const allowedOrigins = [
  'http://localhost',
  'http://cell.localhost',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3010',
  'http://cell.localhost:3010',
  'http://cell.localhost:3001',
  'http://127.0.0.1',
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

// Handshake SSO Lintas-Subdomain (ADR D8 & Single Sign-On.md)
app.post('/api/sso/handshake', express.json(), (req, res) => {
  const token = req.body?.sso_token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(400).json({ success: false, message: 'Token SSO tidak disertakan' });
  }
  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, JWT_SECRET);
    res.cookie('auth_token', token, {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production'
    });
    res.cookie('unifras_user', JSON.stringify({ name: decoded.name, email: decoded.email }), {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });
    return res.json({ success: true, user: decoded });
  } catch (err) {
    console.error('[HANDSHAKE ERROR]:', err.message);
    return res.status(401).json({ success: false, message: 'Token SSO tidak valid' });
  }
});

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

