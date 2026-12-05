const express = require('express');
const router = express.Router();

const db = require('../config/db');
const bcrypt = require('bcryptjs');

const {
  authenticateToken,
  authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all user management routes (Admin only)
router.use(authenticateToken, authorizeAdmin);

// Create a Staff account linked to an employee
router.post('/', async (req, res) => {
  try {
    const { employee_id, username, password } = req.body;

    // Validate required fields
    if (!employee_id || !username || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Employee ID, username, and password are required.'
      });
    }

    // Validate employee ID
    const employeeId = Number(employee_id);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid employee ID.'
      });
    }

    // Validate username
    const normalizedUsername = String(username).trim().toLowerCase();
    const usernamePattern = /^[a-z0-9._-]{3,50}$/;

    if (!usernamePattern.test(normalizedUsername)) {
      return res.status(400).json({
        status: 'error',
        message: 'Username must be 3-50 characters and may contain lowercase letters, numbers, dots, underscores, and hyphens.'
      });
    }

    // Validate password
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 8 characters long.'
      });
    }

    // Check if employee exists
    const [employees] = await db.query(
      'SELECT employee_id FROM employees WHERE employee_id = ? LIMIT 1',
      [employeeId]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Employee not found.'
      });
    }

    // Check if employee already has an account
    const [existingEmployeeAccount] = await db.query(
      'SELECT user_id FROM users WHERE employee_id = ? LIMIT 1',
      [employeeId]
    );

    if (existingEmployeeAccount.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'This employee already has a user account.'
      });
    }

    // Check if username is already registered
    const [existingUsername] = await db.query(
      'SELECT user_id FROM users WHERE username = ? LIMIT 1',
      [normalizedUsername]
    );

    if (existingUsername.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'This username is already taken.'
      });
    }

    // Hash password before saving
    const passwordHash = await bcrypt.hash(password, 12);

    // Create Staff account
    const [result] = await db.query(
      `INSERT INTO users
      (employee_id, username, password_hash, role, account_status)
      VALUES (?, ?, ?, 'Staff', 'Active')`,
      [employeeId, normalizedUsername, passwordHash]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Staff account created successfully.',
      data: {
        user_id: result.insertId,
        employee_id: employeeId,
        username: normalizedUsername,
        role: 'Staff',
        account_status: 'Active'
      }
    });

  } catch (error) {
    console.error('Create Staff account error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to create Staff account.'
    });
  }
});

module.exports = router;
