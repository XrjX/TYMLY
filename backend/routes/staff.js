
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const bcrypt = require('bcryptjs');

const {
  authenticateToken,
  authorizeStaff
} = require('../middleware/authMiddleware');

// Protect all Staff routes
router.use(authenticateToken, authorizeStaff);

// Get the logged-in Staff member's own profile
router.get('/me', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    // Make sure the Staff account is linked to an employee
    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    // Retrieve only the employee linked to the logged-in account
    const [employees] = await db.query(
      `SELECT
        employee_id,
        employee_code,
        first_name,
        last_name,
        email,
        phone,
        department,
        position,
        employment_status,
        date_hired
      FROM employees
      WHERE employee_id = ?
      LIMIT 1`,
      [employeeId]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Employee profile not found.'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: employees[0]
    });

  } catch (error) {
    console.error('Get Staff profile error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve Staff profile.'
    });
  }
});


// Update the logged-in Staff member's email and phone number
router.put('/me', async (req, res) => {
  let connection;

  try {
    const employeeId = req.user.employee_id;

    const normalizedEmail =
      typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';

    const phone =
      typeof req.body.phone === 'string'
        ? req.body.phone.trim()
        : '';

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail || !emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid email address.'
      });
    }

    // Validate phone number length
    if (phone.length > 20) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone number must not exceed 20 characters.'
      });
    }

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not properly linked to an employee.'
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // Check whether another employee already uses this email
    const [existingEmployee] = await connection.query(
      `SELECT employee_id
      FROM employees
      WHERE email = ?
        AND employee_id != ?
      LIMIT 1`,
      [normalizedEmail, employeeId]
    );

    if (existingEmployee.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        status: 'error',
        message: 'This email address is already used by another employee.'
      });
    }

    // Update employee contact information
    await connection.query(
      `UPDATE employees
      SET email = ?, phone = ?
      WHERE employee_id = ?`,
      [normalizedEmail, phone || null, employeeId]
    );

    await connection.commit();

    return res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully.',
      data: {
        email: normalizedEmail,
        phone: phone || null
      }
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('Update Staff profile error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to update Staff profile.'
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
});


// Change the logged-in Staff member's password
router.put('/change-password', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Current password and new password are required.'
      });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'New password must be at least 8 characters long.'
      });
    }

    // Retrieve the logged-in Staff account's password hash
    const [users] = await db.query(
      `SELECT password_hash
      FROM users
      WHERE user_id = ?
        AND employee_id = ?
        AND role = 'Staff'
      LIMIT 1`,
      [userId, employeeId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Staff account not found.'
      });
    }

    // Verify current password
    const passwordIsValid = await bcrypt.compare(
      currentPassword,
      users[0].password_hash
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Your current password is incorrect.'
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Your new password must be different from your current password.'
      });
    }

    // Hash the new password before saving
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await db.query(
      `UPDATE users
      SET password_hash = ?
      WHERE user_id = ?
        AND employee_id = ?`,
      [newPasswordHash, userId, employeeId]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Password changed successfully.'
    });

  } catch (error) {
    console.error('Change Staff password error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to change password.'
    });
  }
});

// Get the logged-in Staff member's assigned work schedule
router.get('/schedule', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    const [schedules] = await db.query(
      `SELECT
        schedule_id,
        employee_id,
        day_of_week,
        start_time,
        end_time,
        effective_from,
        effective_until
      FROM work_schedules
      WHERE employee_id = ?
      ORDER BY day_of_week ASC`,
      [employeeId]
    );

    return res.status(200).json({
      status: 'success',
      data: schedules
    });

  } catch (error) {
    console.error('Get Staff work schedule error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve work schedule.'
    });
  }
});

// Get all holidays
router.get('/holidays', async (req, res) => {
  try {
    const [holidays] = await db.query(
      `SELECT
        holiday_id,
        holiday_name,
        holiday_date,
        description,
        is_working_day
      FROM holidays
      ORDER BY holiday_date ASC`
    );

    return res.status(200).json({
      status: 'success',
      data: holidays
    });

  } catch (error) {
    console.error('Get Staff holidays error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve holidays.'
    });
  }
});

// Get the logged-in Staff member's approved leave dates
router.get('/approved-leaves', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    const [leaves] = await db.query(
      `SELECT
        request_id,
        leave_type,
        start_date,
        end_date,
        reason
      FROM leave_requests
      WHERE employee_id = ?
        AND status = 'Approved'
      ORDER BY start_date ASC`,
      [employeeId]
    );

    return res.status(200).json({
      status: 'success',
      data: leaves
    });

  } catch (error) {
    console.error('Get Staff approved leaves error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve approved leave dates.'
    });
  }
});


// Get the logged-in Staff member's payroll records
router.get('/payroll', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    const [payrollRecords] = await db.query(
        `SELECT
            p.payroll_id,
            p.period_start,
            p.period_end,
            p.total_hours,
            p.hourly_rate,
            p.gross_pay,
            p.generated_at,
            e.employee_code,
            e.first_name,
            e.last_name,
            e.department,
            e.position
        FROM payroll p
        JOIN employees e ON p.employee_id = e.employee_id
        WHERE p.employee_id = ?
        ORDER BY p.period_end DESC`,
        [employeeId]
    );

    return res.status(200).json({
      status: 'success',
      data: payrollRecords
    });

  } catch (error) {
    console.error('Get Staff payroll error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve payroll records.'
    });
  }
});


module.exports = router;
