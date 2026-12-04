
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const employeeRoutes = require('./routes/employees');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const staffRoutes = require('./routes/staff');

const dashboardRoutes = require('./routes/dashboard');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leave');

const adminAttendanceRoutes = require('./routes/adminAttendance');
const adminLeaveRoutes = require('./routes/adminLeave');
const adminScheduleRoutes = require('./routes/adminSchedule');
const adminHolidaysRoutes = require('./routes/adminHolidays');
const adminPayrollRoutes = require('./routes/adminPayroll');
const adminReportsRoutes = require('./routes/adminReports');

const app = express();
app.set('etag', false);
app.use(cors());
app.use(express.json());

app.use('/api/employees', employeeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/staff', staffRoutes);

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);

app.use('/api/admin/attendance', adminAttendanceRoutes);
app.use('/api/admin/leave', adminLeaveRoutes);
app.use('/api/admin/schedules', adminScheduleRoutes);
app.use('/api/admin/holidays', adminHolidaysRoutes);
app.use('/api/admin/payroll', adminPayrollRoutes);
app.use('/api/admin/reports', adminReportsRoutes);

// Check if the backend is running
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'TYMLY backend is running'
  });
});

// Check if the backend can connect to MySQL
app.get('/api/db-check', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT DATABASE() AS database_name'
    );

    res.json({
      status: 'ok',
      database: rows[0].database_name
    });
  } catch (error) {
    console.error('Database connection error:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Could not connect to the database'
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TYMLY backend running at http://localhost:${PORT}`);
});
