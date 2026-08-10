const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const token = req.cookies.auth_token || req.headers['authorization']?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ success: false, message: 'Akses ditolak (Token SSO tidak ditemukan)' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Sesi login tidak valid atau telah kadaluarsa' });
  }
};
