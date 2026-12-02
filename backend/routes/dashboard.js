
const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
authenticateToken,
authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Dashboard routes
router.use(authenticateToken, authorizeAdmin);

// Get Admin Dashboard employee statistics
router.get('/', async (req, res) => {
try {
    // Get total and active employees
    const [employeeStats] = await db.query(
    `SELECT
        COUNT(*) AS total_employees,
        SUM(
        CASE
            WHEN employment_status = 'Active' THEN 1
            ELSE 0
        END
        ) AS active_employees
    FROM employees`
    );

    // Get employees present today
    const [attendanceStats] = await db.query(
    `SELECT
        COUNT(DISTINCT employee_id) AS present_today
    FROM attendance
    WHERE work_date = CURDATE()
    AND time_in IS NOT NULL`
    );

    // Get recent attendance activity
    const [recentActivity] = await db.query(
      `SELECT
        attendance.attendance_id,
        attendance.employee_id,
        employees.first_name,
        employees.last_name,
        attendance.work_date,
        attendance.time_in,
        attendance.time_out
       FROM attendance
       INNER JOIN employees
         ON attendance.employee_id = employees.employee_id
       ORDER BY attendance.work_date DESC, attendance.attendance_id DESC
       LIMIT 5`
    );


    res.status(200).json({
    status: 'success',
    data: {
        total_employees: employeeStats[0].total_employees,
        active_employees: employeeStats[0].active_employees,
        present_today: attendanceStats[0].present_today,
        recent_activity: recentActivity
    }
    });

} catch (error) {
    console.error('Dashboard error:', error.message);

    res.status(500).json({
    status: 'error',
    message: 'Unable to retrieve dashboard data.'
    });
}
});


module.exports = router;
