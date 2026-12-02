const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
  authenticateToken,
  authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Admin Attendance routes
router.use(authenticateToken, authorizeAdmin);

// GET all attendance records for Admin
router.get('/', async (req, res) => {
  try {

    const [dbCheck] = await db.query(`
        SELECT
            DATABASE() AS db_name,
            @@hostname AS db_host,
            @@port AS db_port,
            USER() AS connected_user,
            CURRENT_USER() AS authenticated_user,
            (SELECT COUNT(*) FROM attendance) AS total_records
        `);

        console.log('BACKEND DATABASE CHECK:', dbCheck[0]);
    const [records] = await db.query(
      `SELECT
        attendance.attendance_id,
        attendance.employee_id,
        employees.employee_code,
        employees.first_name,
        employees.last_name,
        employees.department,
        employees.position,
        attendance.work_date,
        attendance.time_in,
        attendance.time_out,
        attendance.total_hours,
        employees.employment_status,

        work_schedules.start_time AS schedule_start_time,
        work_schedules.end_time AS schedule_end_time,

        CASE
          WHEN attendance.time_in IS NULL THEN 'Not Started'
          WHEN work_schedules.start_time IS NULL THEN 'Unknown'
          WHEN TIME(attendance.time_in) > work_schedules.start_time THEN 'Late'
          ELSE 'On Time'
        END AS attendance_status,

        CASE
          WHEN attendance.time_in IS NULL THEN 'Incomplete'
          WHEN attendance.time_out IS NOT NULL THEN 'Completed'
          WHEN COALESCE(break_summary.open_break_count, 0) > 0 THEN 'On Break'
          ELSE 'In Progress'
        END AS work_status,

        CASE
          WHEN attendance.time_out IS NULL THEN 'Incomplete'
          WHEN attendance.total_hours < 8 THEN 'Undertime'
          WHEN attendance.total_hours > 8 THEN 'Overtime'
          ELSE 'Completed'
        END AS work_result

      FROM attendance

      INNER JOIN employees
        ON attendance.employee_id = employees.employee_id

      LEFT JOIN work_schedules
        ON work_schedules.employee_id = attendance.employee_id
        AND work_schedules.day_of_week = WEEKDAY(attendance.work_date) + 1
        AND work_schedules.effective_from <= attendance.work_date
        AND (
          work_schedules.effective_until IS NULL
          OR work_schedules.effective_until >= attendance.work_date
        )

      LEFT JOIN (
        SELECT
          attendance_id,
          SUM(
            CASE
              WHEN break_in IS NULL THEN 1
              ELSE 0
            END
          ) AS open_break_count
        FROM attendance_breaks
        GROUP BY attendance_id
      ) AS break_summary
        ON attendance.attendance_id = break_summary.attendance_id

      ORDER BY
        attendance.work_date DESC,
        attendance.time_in DESC`
    );

    // Retrieve break records for each attendance record
    for (const record of records) {
      const [breaks] = await db.query(
        `SELECT
          break_id,
          break_out,
          break_in
        FROM attendance_breaks
        WHERE attendance_id = ?
        ORDER BY break_out ASC`,
        [record.attendance_id]
      );

      record.break_records = breaks;

      // Convert MySQL decimal value into a JavaScript number
      record.total_hours =
        record.total_hours === null
          ? null
          : Number(record.total_hours);
    }

    res.json({
      status: 'success',
      data: records
    });

  } catch (error) {
    console.error('Error fetching admin attendance:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve attendance records'
    });
  }
});

module.exports = router;