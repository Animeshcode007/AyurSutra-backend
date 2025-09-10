// middleware/auth.js
const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: 'No token, unauthorized' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // payload: { id, role, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

exports.requireRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (Array.isArray(role)) {
    if (!role.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  } else {
    if (req.user.role !== role) return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};
