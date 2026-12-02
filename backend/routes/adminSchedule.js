const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
  authenticateToken,
  authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Admin schedule routes
router.use(authenticateToken, authorizeAdmin);

// Get all employee work schedules
router.get('/', async (req, res) => {
  try {
    const [schedules] = await db.query(
      `SELECT
        ws.schedule_id,
        ws.employee_id,
        e.employee_code,
        e.first_name,
        e.last_name,
        e.department,
        e.position,
        ws.day_of_week,
        ws.start_time,
        ws.end_time,
        ws.effective_from,
        ws.effective_until
      FROM work_schedules ws
      INNER JOIN employees e
        ON ws.employee_id = e.employee_id
      ORDER BY e.employee_id ASC, ws.day_of_week ASC`
    );

    return res.status(200).json({
      status: 'success',
      data: schedules
    });

  } catch (error) {
    console.error('Get all work schedules error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve work schedules.'
    });
  }
});

// Create and assign a work schedule to an employee
router.post('/', async (req, res) => {
  try {
    const {
      employee_id,
      day_of_week,
      start_time,
      end_time,
      effective_from,
      effective_until
    } = req.body;

    // Validate required fields
    if (
      !employee_id ||
      !day_of_week ||
      !start_time ||
      !end_time ||
      !effective_from
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide all required schedule details.'
      });
    }

    // Validate day of week (Monday = 1, Sunday = 7)
    if (!Number.isInteger(Number(day_of_week)) ||
        Number(day_of_week) < 1 ||
        Number(day_of_week) > 7) {
      return res.status(400).json({
        status: 'error',
        message: 'Day of week must be between 1 and 7.'
      });
    }

    // Validate effective dates
    if (effective_until && effective_until < effective_from) {
      return res.status(400).json({
        status: 'error',
        message: 'Effective until cannot be earlier than effective from.'
      });
    }

    // Check if the employee exists and is active
    const [employees] = await db.query(
      `SELECT employee_id
       FROM employees
       WHERE employee_id = ?
         AND employment_status = 'Active'`,
      [employee_id]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Active employee not found.'
      });
    }

    // Check for overlapping schedules on the same weekday
    const [existingSchedules] = await db.query(
      `SELECT schedule_id
       FROM work_schedules
       WHERE employee_id = ?
         AND day_of_week = ?
         AND effective_from <= COALESCE(?, '9999-12-31')
         AND (
           effective_until IS NULL
           OR effective_until >= ?
         )
       LIMIT 1`,
      [
        employee_id,
        day_of_week,
        effective_until || null,
        effective_from
      ]
    );

    if (existingSchedules.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'An overlapping schedule already exists for this employee and day.'
      });
    }

    // Insert the new work schedule
    const [result] = await db.query(
      `INSERT INTO work_schedules (
        employee_id,
        day_of_week,
        start_time,
        end_time,
        effective_from,
        effective_until
      )
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        employee_id,
        day_of_week,
        start_time,
        end_time,
        effective_from,
        effective_until || null
      ]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Work schedule assigned successfully.',
      schedule_id: result.insertId
    });

  } catch (error) {
    console.error('Create work schedule error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to create work schedule.'
    });
  }
});

// Update an existing work schedule
router.put('/:id', async (req, res) => {
  try {
    const scheduleId = req.params.id;

    const {
      employee_id,
      day_of_week,
      start_time,
      end_time,
      effective_from,
      effective_until
    } = req.body;

    // Validate required fields
    if (
      !employee_id ||
      !day_of_week ||
      !start_time ||
      !end_time ||
      !effective_from
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide all required schedule details.'
      });
    }

    // Validate day of week
    if (
      !Number.isInteger(Number(day_of_week)) ||
      Number(day_of_week) < 1 ||
      Number(day_of_week) > 7
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Day of week must be between 1 and 7.'
      });
    }

    // Validate effective dates
    if (effective_until && effective_until < effective_from) {
      return res.status(400).json({
        status: 'error',
        message: 'Effective until cannot be earlier than effective from.'
      });
    }

    // Check if the schedule exists
    const [schedules] = await db.query(
      `SELECT schedule_id
       FROM work_schedules
       WHERE schedule_id = ?`,
      [scheduleId]
    );

    if (schedules.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Work schedule not found.'
      });
    }

    // Check if the employee exists and is active
    const [employees] = await db.query(
      `SELECT employee_id
       FROM employees
       WHERE employee_id = ?
         AND employment_status = 'Active'`,
      [employee_id]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Active employee not found.'
      });
    }

    // Prevent overlapping schedules, excluding the current record
    const [existingSchedules] = await db.query(
      `SELECT schedule_id
       FROM work_schedules
       WHERE employee_id = ?
         AND day_of_week = ?
         AND schedule_id != ?
         AND effective_from <= COALESCE(?, '9999-12-31')
         AND (
           effective_until IS NULL
           OR effective_until >= ?
         )
       LIMIT 1`,
      [
        employee_id,
        day_of_week,
        scheduleId,
        effective_until || null,
        effective_from
      ]
    );

    if (existingSchedules.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'An overlapping schedule already exists for this employee and day.'
      });
    }

    // Update the work schedule
    await db.query(
      `UPDATE work_schedules
       SET
         employee_id = ?,
         day_of_week = ?,
         start_time = ?,
         end_time = ?,
         effective_from = ?,
         effective_until = ?
       WHERE schedule_id = ?`,
      [
        employee_id,
        day_of_week,
        start_time,
        end_time,
        effective_from,
        effective_until || null,
        scheduleId
      ]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Work schedule updated successfully.'
    });

  } catch (error) {
    console.error('Update work schedule error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to update work schedule.'
    });
  }
});

module.exports = router;