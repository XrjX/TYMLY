
const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
  authenticateToken,
  authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all employee routes (Admin only)
router.use(authenticateToken, authorizeAdmin);

// GET all employees with Staff account information
router.get('/', async (req, res) => {
  try {
    const [employees] = await db.query(
      `SELECT
        employees.*,
        users.user_id,
        users.email AS login_email,
        users.account_status AS account_status
       FROM employees
       LEFT JOIN users
       ON employees.employee_id = users.employee_id
       ORDER BY employees.employee_id DESC`
    );

    res.json({
      status: 'success',
      data: employees
    });

  } catch (error) {
    console.error('Error fetching employees:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve employees'
    });
  }
});


// GET one employee by ID
router.get('/:id', async (req, res) => {
  try {
    const employeeId = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid employee ID'
      });
    }

    // Find employee in the database
    const [employees] = await db.query(
      'SELECT * FROM employees WHERE employee_id = ?',
      [employeeId]
    );

    // Check if employee exists
    if (employees.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Employee not found'
      });
    }

    res.json({
      status: 'success',
      data: employees[0]
    });

  } catch (error) {
    console.error('Error fetching employee:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve employee'
    });
  }
});



// POST a new employee
router.post('/', async (req, res) => {
  try {
    const {
      employee_code,
      first_name,
      last_name,
      email,
      phone,
      department,
      position,
      hourly_rate,
      employment_status,
      date_hired
    } = req.body;

    // Check required fields
    if (
      !employee_code ||
      !first_name ||
      !last_name ||
      !email ||
      hourly_rate === undefined ||
      hourly_rate === null ||
      hourly_rate === ''
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide all required employee information'
      });
    }

    // Check whether employee code or email already exists
    const [existingEmployee] = await db.query(
      'SELECT employee_id FROM employees WHERE employee_code = ? OR email = ?',
      [employee_code, email]
    );

    if (existingEmployee.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Employee code or email already exists'
      });
    }

    // Insert employee into database
    const [result] = await db.query(
      `INSERT INTO employees
      (
        employee_code,
        first_name,
        last_name,
        email,
        phone,
        department,
        position,
        hourly_rate,
        employment_status,
        date_hired
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_code,
        first_name,
        last_name,
        email,
        phone || null,
        department || null,
        position || null,
        hourly_rate,
        employment_status || 'Active',
        date_hired || null
      ]
    );

    res.status(201).json({
      status: 'success',
      message: 'Employee added successfully',
      employee_id: result.insertId
    });

  } catch (error) {
    console.error('Error adding employee:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Failed to add employee'
    });
  }
});

// PUT update an employee
router.put('/:id', async (req, res) => {
  try {
    const employeeId = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid employee ID'
      });
    }

    const {
      employee_code,
      first_name,
      last_name,
      email,
      phone,
      department,
      position,
      hourly_rate,
      employment_status,
      date_hired
    } = req.body;

    // Check required fields
    if (
      !employee_code ||
      !first_name ||
      !last_name ||
      !email ||
      hourly_rate === undefined ||
      hourly_rate === null ||
      hourly_rate === ''
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide all required employee information'
      });
    }

    // Check if hourly rate is valid
    if (!Number.isFinite(Number(hourly_rate)) || Number(hourly_rate) < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Hourly rate must be a valid non-negative number'
      });
    }

    // Check if employee exists
    const [employees] = await db.query(
      'SELECT employee_id FROM employees WHERE employee_id = ?',
      [employeeId]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Employee not found'
      });
    }

    // Check for duplicate employee code or email
    const [existingEmployee] = await db.query(
      `SELECT employee_id FROM employees
       WHERE (employee_code = ? OR email = ?)
       AND employee_id != ?`,
      [employee_code, email, employeeId]
    );

    if (existingEmployee.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Employee code or email already exists'
      });
    }

    // Update employee information
    await db.query(
      `UPDATE employees
       SET
         employee_code = ?,
         first_name = ?,
         last_name = ?,
         email = ?,
         phone = ?,
         department = ?,
         position = ?,
         hourly_rate = ?,
         employment_status = ?,
         date_hired = ?
       WHERE employee_id = ?`,
      [
        employee_code,
        first_name,
        last_name,
        email,
        phone || null,
        department || null,
        position || null,
        hourly_rate,
        employment_status || 'Active',
        date_hired || null,
        employeeId
      ]
    );

    res.json({
      status: 'success',
      message: 'Employee updated successfully'
    });

  } catch (error) {
    console.error('Error updating employee:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Failed to update employee'
    });
  }
});

module.exports = router;