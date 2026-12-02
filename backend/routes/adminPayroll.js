
const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
    authenticateToken,
    authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Payroll routes
router.use(authenticateToken, authorizeAdmin);

// Generate Payroll
router.post('/generate', async (req, res) => {
    try {
        const { period_start, period_end } = req.body;

        if (!period_start || !period_end) {
            return res.status(400).json({
                status: 'error',
                message: 'Payroll period start and end dates are required.'
            });
        }

        // Check if payroll already exists for this period
        const [existingPayroll] = await db.query(
            `SELECT payroll_id
            FROM payroll
            WHERE period_start = ?
            AND period_end = ?
            LIMIT 1`,
            [period_start, period_end]
        );

        if (existingPayroll.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'Payroll has already been generated for this period.'
            });
        }

        if (period_start > period_end) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid payroll period.'
            });
        }

        // Check for unusually long attendance records
        const [suspiciousRecords] = await db.query(
            `SELECT
                a.attendance_id,
                CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
                a.work_date,
                a.total_hours
            FROM attendance a
            JOIN employees e ON a.employee_id = e.employee_id
            WHERE a.work_date BETWEEN ? AND ?
              AND a.time_out IS NOT NULL
              AND a.total_hours > 12`,
            [period_start, period_end]
        );

        if (suspiciousRecords.length > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Payroll generation stopped. Please review attendance records exceeding 12 hours.',
                data: suspiciousRecords
            });
        }

        // Get employee attendance totals
        const [attendanceTotals] = await db.query(
            `SELECT
                a.employee_id,
                SUM(a.total_hours) AS total_hours,
                e.hourly_rate
            FROM attendance a
            JOIN employees e ON a.employee_id = e.employee_id
            WHERE a.work_date BETWEEN ? AND ?
              AND a.time_out IS NOT NULL
              AND e.employment_status = 'Active'
            GROUP BY a.employee_id, e.hourly_rate`,
            [period_start, period_end]
        );

        if (attendanceTotals.length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'No completed attendance records found for this payroll period.'
            });
        }

        // Save payroll records
        for (const record of attendanceTotals) {
            const totalHours = Number(record.total_hours);
            const hourlyRate = Number(record.hourly_rate);
            const grossPay = totalHours * hourlyRate;

            await db.query(
                `INSERT INTO payroll (
                    employee_id,
                    period_start,
                    period_end,
                    total_hours,
                    hourly_rate,
                    gross_pay
                )
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    record.employee_id,
                    period_start,
                    period_end,
                    totalHours,
                    hourlyRate,
                    grossPay.toFixed(2)
                ]
            );
        }

        return res.status(201).json({
            status: 'success',
            message: 'Payroll generated successfully.',
            data: {
                period_start,
                period_end,
                employees_processed: attendanceTotals.length
            }
        });

    } catch (error) {
        console.error('Generate Payroll error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to generate payroll. Check whether this payroll period already exists.'
        });
    }
});

// Get all Payroll Records
router.get('/', async (req, res) => {
    try {
        const [records] = await db.query(
            `SELECT
                p.*,
                e.employee_code,
                e.first_name,
                e.last_name,
                e.department,
                e.position
            FROM payroll p
            JOIN employees e ON p.employee_id = e.employee_id
            ORDER BY p.period_end DESC, e.last_name ASC`
        );

        return res.status(200).json({
            status: 'success',
            data: records
        });

    } catch (error) {
        console.error('Get Payroll error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve payroll records.'
        });
    }
});

module.exports = router;
