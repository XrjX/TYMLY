
const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
    authenticateToken,
    authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Admin Reports routes
router.use(authenticateToken, authorizeAdmin);

// GET attendance report
router.get('/attendance', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        // Validate date inputs
        const isValidDate = (value) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
                return false;
            }

            const date = new Date(`${value}T00:00:00Z`);

            return !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value;
        };

        if (!isValidDate(start_date) || !isValidDate(end_date)) {
            return res.status(400).json({
                status: 'error',
                message: 'Valid start_date and end_date are required.'
            });
        }

        if (start_date > end_date) {
            return res.status(400).json({
                status: 'error',
                message: 'Start date cannot be later than end date.'
            });
        }

        // Get active employees
        const [employees] = await db.query(
            `SELECT
                employee_id,
                employee_code,
                first_name,
                last_name,
                department,
                position,
                date_hired
            FROM employees
            WHERE employment_status = 'Active'`
        );

        // Get schedules effective during the report period
        const [schedules] = await db.query(
            `SELECT
                employee_id,
                day_of_week,
                start_time,
                effective_from,
                effective_until
            FROM work_schedules
            WHERE effective_from <= ?
              AND (
                  effective_until IS NULL
                  OR effective_until >= ?
              )`,
            [end_date, start_date]
        );

        // Get holidays
        const [holidays] = await db.query(
            `SELECT holiday_date, is_working_day
            FROM holidays
            WHERE holiday_date BETWEEN ? AND ?`,
            [start_date, end_date]
        );

        // Get approved leave overlapping the report period
        const [approvedLeaves] = await db.query(
            `SELECT employee_id, start_date, end_date
            FROM leave_requests
            WHERE status = 'Approved'
              AND start_date <= ?
              AND end_date >= ?`,
            [end_date, start_date]
        );

        // Get attendance records
        const [attendanceRecords] = await db.query(
            `SELECT
                attendance_id,
                employee_id,
                work_date,
                time_in,
                time_out,
                total_hours
            FROM attendance
            WHERE work_date BETWEEN ? AND ?`,
            [start_date, end_date]
        );

        const holidayMap = new Map(
            holidays.map((holiday) => [
                String(holiday.holiday_date).slice(0, 10),
                Number(holiday.is_working_day)
            ])
        );

        const attendanceMap = new Map(
            attendanceRecords.map((record) => [
                `${record.employee_id}_${String(record.work_date).slice(0, 10)}`,
                record
            ])
        );

        let expectedDays = 0;
        let presentDays = 0;
        let absentDays = 0;
        let lateDays = 0;
        let undertimeDays = 0;
        let overtimeDays = 0;
        let totalHours = 0;

        const employeeSummaries = [];

        // Calculate scheduled working days
        for (const employee of employees) {
            let employeeExpected = 0;
            let employeePresent = 0;
            let employeeAbsent = 0;
            let employeeLate = 0;
            let employeeHours = 0;

            const hireDate = employee.date_hired
                ? String(employee.date_hired).slice(0, 10)
                : null;

            const currentDate = new Date(`${start_date}T00:00:00Z`);
            const lastDate = new Date(`${end_date}T00:00:00Z`);

            while (currentDate <= lastDate) {
                const dateString = currentDate.toISOString().slice(0, 10);

                // Do not count days before the employee was hired
                if (hireDate && dateString < hireDate) {
                    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
                    continue;
                }

                // JavaScript Sunday = 0; database Sunday = 7
                const dayOfWeek = currentDate.getUTCDay() || 7;

                const schedule = schedules.find((item) =>
                    item.employee_id === employee.employee_id &&
                    Number(item.day_of_week) === dayOfWeek &&
                    String(item.effective_from).slice(0, 10) <= dateString &&
                    (
                        !item.effective_until ||
                        String(item.effective_until).slice(0, 10) >= dateString
                    )
                );

                const holidayStatus = holidayMap.get(dateString);

                // A non-working holiday is not an expected workday
                const isNonWorkingHoliday =
                    holidayStatus !== undefined &&
                    holidayStatus === 0;

                if (schedule && !isNonWorkingHoliday) {
                    const onApprovedLeave = approvedLeaves.some((leave) =>
                        leave.employee_id === employee.employee_id &&
                        String(leave.start_date).slice(0, 10) <= dateString &&
                        String(leave.end_date).slice(0, 10) >= dateString
                    );

                    if (!onApprovedLeave) {
                        employeeExpected++;
                        expectedDays++;

                        const attendance = attendanceMap.get(
                            `${employee.employee_id}_${dateString}`
                        );

                        if (attendance && attendance.time_in) {
                            employeePresent++;
                            presentDays++;

                            if (
                                String(attendance.time_in).slice(11, 19) >
                                String(schedule.start_time).slice(0, 8)
                            ) {
                                employeeLate++;
                                lateDays++;
                            }

                            if (attendance.time_out) {
                                const hours = Number(attendance.total_hours) || 0;

                                employeeHours += hours;
                                totalHours += hours;

                                if (hours < 8) {
                                    undertimeDays++;
                                } else if (hours > 8) {
                                    overtimeDays++;
                                }
                            }
                        } else {
                            employeeAbsent++;
                            absentDays++;
                        }
                    }
                }

                currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            }

            employeeSummaries.push({
                employee_id: employee.employee_id,
                employee_code: employee.employee_code,
                employee_name: `${employee.first_name} ${employee.last_name}`,
                department: employee.department,
                expected_days: employeeExpected,
                present_days: employeePresent,
                absent_days: employeeAbsent,
                late_days: employeeLate,
                total_hours: Number(employeeHours.toFixed(2))
            });
        }

        const attendanceRate = expectedDays > 0
            ? Number(((presentDays / expectedDays) * 100).toFixed(2))
            : 0;

        return res.status(200).json({
            status: 'success',
            data: {
                period: {
                    start_date,
                    end_date
                },
                summary: {
                    expected_days: expectedDays,
                    present_days: presentDays,
                    absent_days: absentDays,
                    late_days: lateDays,
                    undertime_days: undertimeDays,
                    overtime_days: overtimeDays,
                    total_hours: Number(totalHours.toFixed(2)),
                    attendance_rate: attendanceRate
                },
                employees: employeeSummaries
            }
        });

    } catch (error) {
        console.error('Attendance report error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to generate attendance report.'
        });
    }
});


// GET overview report
router.get('/summary', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const isValidDate = (value) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
                return false;
            }

            const date = new Date(`${value}T00:00:00Z`);

            return !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value;
        };

        if (!isValidDate(start_date) || !isValidDate(end_date)) {
            return res.status(400).json({
                status: 'error',
                message: 'Valid start_date and end_date are required.'
            });
        }

        if (start_date > end_date) {
            return res.status(400).json({
                status: 'error',
                message: 'Start date cannot be later than end date.'
            });
        }

        // Get active employee count
        const [[employeeResult]] = await db.query(
            `SELECT COUNT(*) AS total_employees
             FROM employees
             WHERE employment_status = 'Active'`
        );

        // Get completed attendance totals
        const [[attendanceResult]] = await db.query(
            `SELECT
                COUNT(*) AS present_days,
                COALESCE(SUM(total_hours), 0) AS total_hours
             FROM attendance
             WHERE work_date BETWEEN ? AND ?
               AND time_in IS NOT NULL
               AND time_out IS NOT NULL`,
            [start_date, end_date]
        );

        // Get payroll total for payroll periods within the selected range
        const [[payrollResult]] = await db.query(
            `SELECT
                COALESCE(SUM(gross_pay), 0) AS total_payroll
             FROM payroll
             WHERE period_start >= ?
               AND period_end <= ?`,
            [start_date, end_date]
        );

        
        // Calculate expected working days using employee schedules
        const [employees] = await db.query(
            `SELECT employee_id, date_hired
             FROM employees
             WHERE employment_status = 'Active'`
        );

        const [schedules] = await db.query(
            `SELECT employee_id, day_of_week, start_time,
                    effective_from, effective_until
             FROM work_schedules
             WHERE effective_from <= ?
               AND (effective_until IS NULL OR effective_until >= ?)`,
            [end_date, start_date]
        );

        const [holidays] = await db.query(
            `SELECT holiday_date, is_working_day
             FROM holidays
             WHERE holiday_date BETWEEN ? AND ?`,
            [start_date, end_date]
        );

        const [approvedLeaves] = await db.query(
            `SELECT employee_id, start_date, end_date
             FROM leave_requests
             WHERE status = 'Approved'
               AND start_date <= ?
               AND end_date >= ?`,
            [end_date, start_date]
        );

        const [attendanceRecords] = await db.query(
            `SELECT employee_id, work_date, time_in
             FROM attendance
             WHERE work_date BETWEEN ? AND ?`,
            [start_date, end_date]
        );

        const holidayMap = new Map(
            holidays.map(item => [
                String(item.holiday_date).slice(0, 10),
                Number(item.is_working_day)
            ])
        );

        const attendanceMap = new Map(
            attendanceRecords.map(item => [
                `${item.employee_id}_${String(item.work_date).slice(0, 10)}`,
                item
            ])
        );

        let expectedDays = 0;
        let scheduledPresentDays = 0;

        for (const employee of employees) {
            const hireDate = String(employee.date_hired).slice(0, 10);

            const currentDate = new Date(`${start_date}T00:00:00Z`);
            const lastDate = new Date(`${end_date}T00:00:00Z`);

            while (currentDate <= lastDate) {
                const dateString = currentDate.toISOString().slice(0, 10);

                if (dateString < hireDate) {
                    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
                    continue;
                }

                const dayOfWeek = currentDate.getUTCDay() || 7;

                const schedule = schedules.find(item =>
                    Number(item.employee_id) === Number(employee.employee_id) &&
                    Number(item.day_of_week) === dayOfWeek &&
                    String(item.effective_from).slice(0, 10) <= dateString &&
                    (
                        !item.effective_until ||
                        String(item.effective_until).slice(0, 10) >= dateString
                    )
                );

                const holidayStatus = holidayMap.get(dateString);

                const isNonWorkingHoliday =
                    holidayStatus !== undefined && holidayStatus === 0;

                if (schedule && !isNonWorkingHoliday) {
                    const onApprovedLeave = approvedLeaves.some(leave =>
                        Number(leave.employee_id) === Number(employee.employee_id) &&
                        String(leave.start_date).slice(0, 10) <= dateString &&
                        String(leave.end_date).slice(0, 10) >= dateString
                    );

                    if (!onApprovedLeave) {
                        expectedDays++;

                        const attendance = attendanceMap.get(
                            `${employee.employee_id}_${dateString}`
                        );

                        if (attendance && attendance.time_in) {
                            scheduledPresentDays++;
                        }
                    }
                }

                currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            }
        }

        const attendanceRate = expectedDays > 0
            ? Number(((scheduledPresentDays / expectedDays) * 100).toFixed(2))
            : 0;


        const totalEmployees = Number(employeeResult.total_employees);
        const presentDays = scheduledPresentDays;
        const totalHours = Number(attendanceResult.total_hours);
        const totalPayroll = Number(payrollResult.total_payroll);

        return res.status(200).json({
            status: 'success',
            data: {
                period: {
                    start_date,
                    end_date
                },
                total_employees: totalEmployees,
                expected_days: expectedDays,
                present_days: presentDays,
                attendance_rate: attendanceRate,
                total_hours: Number(totalHours.toFixed(2)),
                total_payroll: Number(totalPayroll.toFixed(2))
            }
        });

    } catch (error) {
        console.error('Overview report error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to generate overview report.'
        });
    }
});


 // GET leave report
router.get('/leave', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        // Validate dates
        const isValidDate = (value) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
                return false;
            }

            const date = new Date(`${value}T00:00:00Z`);

            return !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value;
        };

        if (!isValidDate(start_date) || !isValidDate(end_date)) {
            return res.status(400).json({
                status: 'error',
                message: 'Valid start_date and end_date are required.'
            });
        }

        if (start_date > end_date) {
            return res.status(400).json({
                status: 'error',
                message: 'Start date cannot be later than end date.'
            });
        }

        // Get leave requests overlapping the selected period
        const [leaveRequests] = await db.query(
            `SELECT
                lr.request_id,
                lr.employee_id,
                e.employee_code,
                CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
                e.department,
                lr.leave_type,
                lr.start_date,
                lr.end_date,
                lr.status,
                lr.created_at
            FROM leave_requests lr
            INNER JOIN employees e
                ON lr.employee_id = e.employee_id
            WHERE lr.start_date <= ?
              AND lr.end_date >= ?
            ORDER BY lr.created_at DESC`,
            [end_date, start_date]
        );

        // Count requests by status
        const summary = {
            total_requests: leaveRequests.length,
            pending: 0,
            approved: 0,
            rejected: 0
        };

        const employeeMap = new Map();
        const leaveTypeMap = new Map();

        for (const request of leaveRequests) {
            const status = request.status.toLowerCase();

            if (summary[status] !== undefined) {
                summary[status]++;
            }

            // Group by employee
            if (!employeeMap.has(request.employee_id)) {
                employeeMap.set(request.employee_id, {
                    employee_id: request.employee_id,
                    employee_code: request.employee_code,
                    employee_name: request.employee_name,
                    department: request.department,
                    total_requests: 0,
                    pending: 0,
                    approved: 0,
                    rejected: 0
                });
            }

            const employee = employeeMap.get(request.employee_id);

            employee.total_requests++;

            if (employee[status] !== undefined) {
                employee[status]++;
            }

            // Group by leave type
            const leaveType = request.leave_type;

            if (!leaveTypeMap.has(leaveType)) {
                leaveTypeMap.set(leaveType, {
                    leave_type: leaveType,
                    total_requests: 0,
                    pending: 0,
                    approved: 0,
                    rejected: 0
                });
            }

            const typeSummary = leaveTypeMap.get(leaveType);

            typeSummary.total_requests++;

            if (typeSummary[status] !== undefined) {
                typeSummary[status]++;
            }
        }

        return res.status(200).json({
            status: 'success',
            data: {
                period: {
                    start_date,
                    end_date
                },
                summary,
                employees: Array.from(employeeMap.values()),
                leave_types: Array.from(leaveTypeMap.values()),
                requests: leaveRequests
            }
        });

    } catch (error) {
        console.error('Leave report error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to generate leave report.'
        });
    }
});


 // GET payroll report
router.get('/payroll', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const isValidDate = (value) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
                return false;
            }

            const date = new Date(`${value}T00:00:00Z`);

            return !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value;
        };

        if (!isValidDate(start_date) || !isValidDate(end_date)) {
            return res.status(400).json({
                status: 'error',
                message: 'Valid start_date and end_date are required.'
            });
        }

        if (start_date > end_date) {
            return res.status(400).json({
                status: 'error',
                message: 'Start date cannot be later than end date.'
            });
        }

        // Get payroll records within the selected period
        const [payrollRecords] = await db.query(
            `SELECT
                p.payroll_id,
                p.employee_id,
                e.employee_code,
                CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
                e.department,
                p.period_start,
                p.period_end,
                p.total_hours,
                p.hourly_rate,
                p.gross_pay,
                p.generated_at
            FROM payroll p
            INNER JOIN employees e
                ON p.employee_id = e.employee_id
            WHERE p.period_start >= ?
              AND p.period_end <= ?
            ORDER BY e.first_name ASC, e.last_name ASC`,
            [start_date, end_date]
        );

        const totalHours = payrollRecords.reduce(
            (sum, item) => sum + Number(item.total_hours || 0),
            0
        );

        const totalGrossPay = payrollRecords.reduce(
            (sum, item) => sum + Number(item.gross_pay || 0),
            0
        );

        return res.status(200).json({
            status: 'success',
            data: {
                period: {
                    start_date,
                    end_date
                },
                summary: {
                    total_records: payrollRecords.length,
                    total_hours: Number(totalHours.toFixed(2)),
                    total_gross_pay: Number(totalGrossPay.toFixed(2))
                },
                employees: payrollRecords
            }
        });

    } catch (error) {
        console.error('Payroll report error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to generate payroll report.'
        });
    }
});

module.exports = router;
