
const express = require('express');
const router = express.Router();

const db = require('../config/db');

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
