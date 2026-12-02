
const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
  authenticateToken,
  authorizeStaff
} = require('../middleware/authMiddleware');

// Protect all Attendance routes
router.use(authenticateToken, authorizeStaff);

// Staff Time In
router.post('/time-in', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    // Get the current Philippine date and time from MySQL
    const [currentRows] = await db.query(
      `SELECT
        CURDATE() AS today_date,
        NOW() AS now_datetime,
        WEEKDAY(CURDATE()) + 1 AS day_number`
    );

    const today = currentRows[0].today_date;
    const currentTime = currentRows[0].now_datetime;
    const dayOfWeek = currentRows[0].day_number;

    // Find today's work schedule
    const [schedules] = await db.query(
      `SELECT schedule_id, start_time, end_time
      FROM work_schedules
      WHERE employee_id = ?
        AND day_of_week = ?
        AND effective_from <= ?
        AND (effective_until IS NULL OR effective_until >= ?)
      LIMIT 1`,
      [employeeId, dayOfWeek, today, today]
    );

    if (schedules.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'You do not have a work schedule for today.'
      });
    }

    // Check if an attendance record already exists today
    const [existingAttendance] = await db.query(
      `SELECT attendance_id, time_in, time_out
      FROM attendance
      WHERE employee_id = ?
        AND work_date = ?
      LIMIT 1`,
      [employeeId, today]
    );

    if (existingAttendance.length > 0) {
      if (existingAttendance[0].time_in) {
        return res.status(400).json({
          status: 'error',
          message: 'You have already timed in today.'
        });
      }
    }

    // Create the attendance record or update an empty one
    if (existingAttendance.length === 0) {
      await db.query(
        `INSERT INTO attendance
        (employee_id, work_date, time_in)
        VALUES (?, ?, ?)`,
        [employeeId, today, currentTime]
      );
    } else {
      await db.query(
        `UPDATE attendance
        SET time_in = ?
        WHERE attendance_id = ?`,
        [currentTime, existingAttendance[0].attendance_id]
      );
    }

    return res.status(200).json({
      status: 'success',
      message: 'Time In recorded successfully.',
      data: {
        work_date: today,
        time_in: currentTime
      }
    });

  } catch (error) {
    console.error('Staff Time In error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to record Time In.'
    });
  }
});


// Staff Break Out
router.post('/break-out', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    // Find today's unfinished attendance or yesterday's overnight shift
    const [attendanceRows] = await db.query(
      `SELECT a.attendance_id
      FROM attendance a
      JOIN work_schedules ws
        ON ws.employee_id = a.employee_id
        AND ws.day_of_week = WEEKDAY(a.work_date) + 1
        AND ws.effective_from <= a.work_date
        AND (ws.effective_until IS NULL OR ws.effective_until >= a.work_date)
      WHERE a.employee_id = ?
        AND a.time_in IS NOT NULL
        AND a.time_out IS NULL
        AND (
          a.work_date = CURDATE()
          OR (
            a.work_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
            AND ws.end_time < ws.start_time
          )
        )
      ORDER BY a.work_date DESC
      LIMIT 1`,
      [employeeId]
    );

    if (attendanceRows.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No active attendance record was found. Please Time In first.'
      });
    }

    const attendanceId = attendanceRows[0].attendance_id;

    // Check if the employee already has an unfinished break
    const [openBreaks] = await db.query(
      `SELECT break_id
      FROM attendance_breaks
      WHERE attendance_id = ?
        AND break_in IS NULL
      LIMIT 1`,
      [attendanceId]
    );

    if (openBreaks.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'You are already on break. Please Break In first.'
      });
    }

    // Calculate the total completed break time in seconds
    const [breakTotals] = await db.query(
      `SELECT COALESCE(
        SUM(TIMESTAMPDIFF(SECOND, break_out, break_in)),
        0
      ) AS total_break_seconds
      FROM attendance_breaks
      WHERE attendance_id = ?
        AND break_in IS NOT NULL`,
      [attendanceId]
    );

    const totalBreakSeconds = Number(breakTotals[0].total_break_seconds);

    // Do not allow another break after reaching 60 minutes
    if (totalBreakSeconds >= 3600) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already used your maximum 1-hour break.'
      });
    }

    // Record Break Out
    await db.query(
      `INSERT INTO attendance_breaks
      (attendance_id, break_out)
      VALUES (?, NOW())`,
      [attendanceId]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Break Out recorded successfully.'
    });

  } catch (error) {
    console.error('Staff Break Out error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to record Break Out.'
    });
  }
});


// Staff Break In
router.post('/break-in', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    // Find today's unfinished attendance or yesterday's overnight shift
    const [attendanceRows] = await db.query(
      `SELECT a.attendance_id
      FROM attendance a
      JOIN work_schedules ws
        ON ws.employee_id = a.employee_id
        AND ws.day_of_week = WEEKDAY(a.work_date) + 1
        AND ws.effective_from <= a.work_date
        AND (ws.effective_until IS NULL OR ws.effective_until >= a.work_date)
      WHERE a.employee_id = ?
        AND a.time_in IS NOT NULL
        AND a.time_out IS NULL
        AND (
          a.work_date = CURDATE()
          OR (
            a.work_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
            AND ws.end_time < ws.start_time
          )
        )
      ORDER BY a.work_date DESC
      LIMIT 1`,
      [employeeId]
    );

    if (attendanceRows.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No active attendance record was found.'
      });
    }

    const attendanceId = attendanceRows[0].attendance_id;

    // Find the employee's currently open break
    const [openBreaks] = await db.query(
      `SELECT break_id, break_out
      FROM attendance_breaks
      WHERE attendance_id = ?
        AND break_in IS NULL
      ORDER BY break_id DESC
      LIMIT 1`,
      [attendanceId]
    );

    if (openBreaks.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'You are not currently on break.'
      });
    }

    // Record Break In
    await db.query(
      `UPDATE attendance_breaks
      SET break_in = NOW()
      WHERE break_id = ?
        AND break_in IS NULL`,
      [openBreaks[0].break_id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Break In recorded successfully.'
    });

  } catch (error) {
    console.error('Staff Break In error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to record Break In.'
    });
  }
});


// Staff Time Out
router.post('/time-out', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    // Find today's unfinished attendance or yesterday's overnight shift
    const [attendanceRows] = await db.query(
      `SELECT a.attendance_id
      FROM attendance a
      JOIN work_schedules ws
        ON ws.employee_id = a.employee_id
        AND ws.day_of_week = WEEKDAY(a.work_date) + 1
        AND ws.effective_from <= a.work_date
        AND (ws.effective_until IS NULL OR ws.effective_until >= a.work_date)
      WHERE a.employee_id = ?
        AND a.time_in IS NOT NULL
        AND a.time_out IS NULL
        AND (
          a.work_date = CURDATE()
          OR (
            a.work_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
            AND ws.end_time < ws.start_time
          )
        )
      ORDER BY a.work_date DESC
      LIMIT 1`,
      [employeeId]
    );

    if (attendanceRows.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No unfinished attendance record was found.'
      });
    }

    const attendanceId = attendanceRows[0].attendance_id;

    // Prevent Time Out while the employee is on break
    const [openBreaks] = await db.query(
      `SELECT break_id
      FROM attendance_breaks
      WHERE attendance_id = ?
        AND break_in IS NULL
      LIMIT 1`,
      [attendanceId]
    );

    if (openBreaks.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Please Break In before recording Time Out.'
      });
    }

    // Calculate the actual total completed break duration
    const [breakTotals] = await db.query(
      `SELECT COALESCE(
        SUM(TIMESTAMPDIFF(SECOND, break_out, break_in)),
        0
      ) AS total_break_seconds
      FROM attendance_breaks
      WHERE attendance_id = ?
        AND break_in IS NOT NULL`,
      [attendanceId]
    );

    const totalBreakSeconds = Number(
      breakTotals[0].total_break_seconds
    );

    // Record Time Out and calculate actual paid hours
    await db.query(
      `UPDATE attendance
      SET
        time_out = NOW(),
        total_hours = ROUND(
          GREATEST(
            TIMESTAMPDIFF(SECOND, time_in, NOW()) - ?,
            0
          ) / 3600,
          2
        )
      WHERE attendance_id = ?
        AND time_out IS NULL`,
      [totalBreakSeconds, attendanceId]
    );

    // Retrieve the completed attendance record
    const [completedRows] = await db.query(
      `SELECT
        work_date,
        time_in,
        time_out,
        total_hours
      FROM attendance
      WHERE attendance_id = ?
      LIMIT 1`,
      [attendanceId]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Time Out recorded successfully.',
      data: completedRows[0]
    });

  } catch (error) {
    console.error('Staff Time Out error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to record Time Out.'
    });
  }
});


// Get Staff Attendance Status
router.get('/status', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    if (!employeeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is not linked to an employee record.'
      });
    }

    // Find today's attendance or yesterday's unfinished overnight shift
    const [attendanceRows] = await db.query(
      `SELECT
        a.attendance_id,
        a.work_date,
        a.time_in,
        a.time_out,
        a.total_hours,
        TIMESTAMPDIFF(SECOND, a.time_in, NOW()) AS elapsed_seconds
      FROM attendance a
      JOIN work_schedules ws
        ON ws.employee_id = a.employee_id
        AND ws.day_of_week = WEEKDAY(a.work_date) + 1
        AND ws.effective_from <= a.work_date
        AND (ws.effective_until IS NULL OR ws.effective_until >= a.work_date)
      WHERE a.employee_id = ?
        AND (
          a.work_date = CURDATE()
          OR (
            a.work_date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
            AND ws.end_time < ws.start_time
            AND a.time_in IS NOT NULL
            AND a.time_out IS NULL
          )
        )
      ORDER BY a.work_date DESC
      LIMIT 1`,
      [employeeId]
    );

    if (attendanceRows.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          attendance_status: 'not_started',
          total_break_minutes: 0,
          remaining_break_minutes: 60
        }
      });
    }

    const attendance = attendanceRows[0];

    // Get today's break records
    const [breakRecords] = await db.query(
      `SELECT
        break_out,
        break_in
      FROM attendance_breaks
      WHERE attendance_id = ?
      ORDER BY break_id ASC`,
      [attendance.attendance_id]
    );

    if (attendance.time_out) {
      const completedHours = Number(attendance.total_hours || 0);

      let shiftStatus = 'completed';

      if (completedHours < 8) {
        shiftStatus = 'undertime';
      } else if (completedHours > 8) {
        shiftStatus = 'overtime';
      }

      return res.status(200).json({
        status: 'success',
        data: {
          attendance_status: shiftStatus,
          work_date: attendance.work_date,
          time_in: attendance.time_in,
          time_out: attendance.time_out,
          total_hours: completedHours,
          total_break_minutes: 0,
          remaining_break_minutes: 0,
          break_records: breakRecords
        }
      });
    }


    // Get completed and currently active break durations
    const [breakRows] = await db.query(
      `SELECT
        COALESCE(
          SUM(
            TIMESTAMPDIFF(
              SECOND,
              break_out,
              COALESCE(break_in, NOW())
            )
          ),
          0
        ) AS total_break_seconds,
        SUM(
          CASE WHEN break_in IS NULL THEN 1 ELSE 0 END
        ) AS open_break_count
      FROM attendance_breaks
      WHERE attendance_id = ?`,
      [attendance.attendance_id]
    );

    const totalBreakSeconds = Number(
      breakRows[0].total_break_seconds
    );

    const elapsedSeconds = Number(attendance.elapsed_seconds || 0);

    const workedSeconds = Math.max(
      0,
      elapsedSeconds - totalBreakSeconds
    );

    const totalHours = Number(
      (workedSeconds / 3600).toFixed(2)
    );

    const isOnBreak = Number(breakRows[0].open_break_count) > 0;
    const totalBreakMinutes = Math.floor(totalBreakSeconds / 60);
    const remainingBreakMinutes = Math.max(
      0,
      Math.floor((3600 - totalBreakSeconds) / 60)
    );

    let attendanceStatus = 'working';

    if (isOnBreak) {
      attendanceStatus = 'on_break';
    } else if (totalBreakSeconds >= 3600) {
      attendanceStatus = 'break_limit_reached';
    }

    return res.status(200).json({
      status: 'success',
      data: {
        attendance_status: attendanceStatus,
        work_date: attendance.work_date,
        time_in: attendance.time_in,
        total_hours: totalHours,
        total_break_minutes: totalBreakMinutes,
        remaining_break_minutes: remainingBreakMinutes,
        break_records: breakRecords
      }
    });

  } catch (error) {
    console.error('Staff Attendance Status error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve attendance status.'
    });
  }
});


// Get staff attendance history
router.get('/history', async (req, res) => {
  try {
    const employeeId = req.user.employee_id;

    // Get all attendance records for this employee
    const [attendanceRecords] = await db.query(
      `SELECT
        attendance_id,
        work_date,
        time_in,
        time_out,
        total_hours
      FROM attendance
      WHERE employee_id = ?
        AND time_out IS NOT NULL
      ORDER BY work_date DESC`,
      [employeeId]
    );

    // Get all break records for these attendance records
    const [breakRecords] = await db.query(
      `SELECT
        attendance_id,
        break_out,
        break_in
      FROM attendance_breaks
      WHERE attendance_id IN (
        SELECT attendance_id
        FROM attendance
        WHERE employee_id = ?
      )
      ORDER BY attendance_id DESC, break_id ASC`,
      [employeeId]
    );

    // Attach break records to their corresponding shifts
    const recordsWithBreaks = attendanceRecords.map((record) => {
      const totalHours = Number(record.total_hours || 0);

      let shiftStatus = 'In Progress';

      if (record.time_out) {
        if (totalHours === 8) {
          shiftStatus = 'Completed';
        } else if (totalHours < 8) {
          shiftStatus = 'Undertime';
        } else {
          shiftStatus = 'Overtime';
        }
      }

      return {
        ...record,
        total_hours: totalHours,
        shift_status: shiftStatus,
        break_records: breakRecords.filter(
          (breakRecord) =>
            breakRecord.attendance_id === record.attendance_id
        )
      };
    });

    return res.status(200).json({
      status: 'success',
      data: recordsWithBreaks
    });

  } catch (error) {
    console.error('Attendance history error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve attendance history.'
    });
  }
});


module.exports = router;
