
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');

// Verify authentication token
const authenticateToken = async (req, res, next) => {
  // Check if token exists
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication token is required'
    });
  }

  const token = authHeader.split(' ')[1];

  // Verify JWT
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid or expired authentication token'
    });
  }

  try {
    // Check if token has been revoked
    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const [revokedTokens] = await db.query(
      'SELECT token_hash FROM revoked_tokens WHERE token_hash = ? LIMIT 1',
      [tokenHash]
    );

    if (revokedTokens.length > 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Token has been revoked. Please log in again.'
      });
    }

    // Check the user's current account status and role
    const [users] = await db.query(
      `SELECT user_id, employee_id, role, account_status
       FROM users
       WHERE user_id = ?
       LIMIT 1`,
      [decoded.user_id]
    );

    if (users.length === 0 || users[0].account_status !== 'Active') {
      return res.status(401).json({
        status: 'error',
        message: 'Account is disabled or no longer exists. Please contact the administrator.'
      });
    }

    // Attach current database information to the request
    req.user = {
      user_id: users[0].user_id,
      employee_id: users[0].employee_id,
      role: users[0].role
    };

    next();

  } catch (error) {
    console.error('Authentication middleware error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to verify your account.'
    });
  }
};

// Check if the authenticated user is an Admin
const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Access denied. Admin privileges required.'
    });
  }

  next();
};

// Check if the authenticated user is a Staff member
const authorizeStaff = (req, res, next) => {
  if (req.user.role !== 'Staff') {
    return res.status(403).json({
      status: 'error',
      message: 'Access denied. Staff privileges required.'
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  authorizeAdmin,
  authorizeStaff
};
