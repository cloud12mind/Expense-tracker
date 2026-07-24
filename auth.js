const jwt = require('jsonwebtoken');
require('dotenv').config();

// Protects any route it's attached to. Reads the token the frontend
// sends in the "Authorization: Bearer <token>" header, checks it's
// valid, then lets the request through with req.userId set.
function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'You need to log in first.' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Your session expired. Please log in again.' });
  }
}

module.exports = requireAuth;
