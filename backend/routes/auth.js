
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { authenticateToken } = require('../middleware/authMiddleware');


// POST: Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check required fields
    if (!username || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Username and password are required'
      });
    }

    // Find user by username
    const [users] = await db.query(
      `SELECT user_id, employee_id, username,
              password_hash, role, account_status
       FROM users
       WHERE username = ?
       LIMIT 1`,
      [username.trim()]
    );

    // Check if account exists
    if (users.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid username or password'
      });
    }

    const user = users[0];

    // Verify password
    const passwordIsValid = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid username or password'
      });
    }

    // Check account status
    if (user.account_status !== 'Active') {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is disabled'
      });
    }

    // Generate authentication token
    const token = jwt.sign(
      {
        user_id: user.user_id,
        employee_id: user.employee_id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    );

    // Successful login response
    res.json({
      status: 'success',
      message: 'Login successful',
      token: token,
      user: {
        user_id: user.user_id,
        employee_id: user.employee_id,
        username: user.username,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Server error during login'
    });
  }
});

// POST: Logout
router.post('/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if token was provided
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication token is required'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Hash the token before storing it
    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Store the revoked token
    await db.query(
      `INSERT INTO revoked_tokens (token_hash, expires_at)
       VALUES (?, FROM_UNIXTIME(?))`,
      [tokenHash, decoded.exp]
    );

    res.json({
      status: 'success',
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error.message);

    res.status(401).json({
      status: 'error',
      message: 'Invalid or expired authentication token'
    });
  }
});

// GET: Current logged-in user
router.get('/me', authenticateToken, async (req, res) => {
  res.set('Cache-Control', 'no-store');

  try {
    const [users] = await db.query(
      `SELECT user_id, employee_id, username, role, account_status
       FROM users
       WHERE user_id = ?
       LIMIT 1`,
      [req.user.user_id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User account not found'
      });
    }

    const user = users[0];

    res.json({
      status: 'success',
      message: 'Current user retrieved successfully',
      user: {
        user_id: user.user_id,
        employee_id: user.employee_id,
        username: user.username,
        role: user.role,
        account_status: user.account_status
      }
    });

  } catch (error) {
    console.error('Current user error:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Server error retrieving current user'
    });
  }
});

module.exports = router;
