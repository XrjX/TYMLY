import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';
import TymlyLogo from '../components/TymlyLogo';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';

function StaffDashboard() {

    const [attendance, setAttendance] = useState(null);
    const [staff, setStaff] = useState(null);
    const [attendanceLoading, setAttendanceLoading] = useState(true);
    const [attendanceActionLoading, setAttendanceActionLoading] = useState(false);
    const [attendanceMessage, setAttendanceMessage] = useState('');
    const [attendanceError, setAttendanceError] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

    const [payrollRecords, setPayrollRecords] = useState([]);
    const [payrollLoading, setPayrollLoading] = useState(true);

    const [schedules, setSchedules] = useState([]);
    const [holidays, setHolidays] = useState([]);
    const [approvedLeaves, setApprovedLeaves] = useState([]);
    const [calendarLoading, setCalendarLoading] = useState(true);

    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveLoading, setLeaveLoading] = useState(true);

    useEffect(() => {
      const fetchPayroll = async () => {
          try {
              const response = await fetch(`${API_BASE_URL}/api/staff/payroll`, {
                  headers: {
                      Authorization: `Bearer ${localStorage.getItem('token')}`
                  }
              });

              const data = await response.json();

              if (!response.ok) {
                  throw new Error(data.message || 'Unable to retrieve payroll records.');
              }

              setPayrollRecords(data.data || []);
          } catch (error) {
              console.error('Payroll fetch error:', error);
          } finally {
              setPayrollLoading(false);
          }
      };

      fetchPayroll();
    }, []);

    useEffect(() => {
      const fetchCalendarData = async () => {
          try {
              const token = localStorage.getItem('token');

              const headers = {
                  Authorization: `Bearer ${token}`
              };

              const [scheduleRes, holidayRes, leaveRes] = await Promise.all([
                  fetch(`${API_BASE_URL}/api/staff/schedule`, { headers }),
                  fetch(`${API_BASE_URL}/api/staff/holidays`, { headers }),
                  fetch(`${API_BASE_URL}/api/staff/approved-leaves`, { headers })
              ]);

              if (!scheduleRes.ok || !holidayRes.ok || !leaveRes.ok) {
                  throw new Error('Unable to retrieve calendar information.');
              }

              const scheduleData = await scheduleRes.json();
              const holidayData = await holidayRes.json();
              const leaveData = await leaveRes.json();

              setSchedules(scheduleData.data || []);
              setHolidays(holidayData.data || []);
              setApprovedLeaves(leaveData.data || []);

          } catch (error) {
              console.error('Calendar preview error:', error);
          } finally {
              setCalendarLoading(false);
          }
      };

      fetchCalendarData();
    }, []);

    useEffect(() => {
      const fetchLeaveRequests = async () => {
          try {
              const response = await fetch(`${API_BASE_URL}/api/leave`, {
                  headers: {
                      Authorization: `Bearer ${localStorage.getItem('token')}`
                  }
              });

              const result = await response.json();

              if (!response.ok) {
                  throw new Error(result.message || 'Unable to load leave requests.');
              }

              setLeaveRequests(result || []);

          } catch (error) {
              console.error('Leave requests fetch error:', error);
          } finally {
              setLeaveLoading(false);
          }
      };

      fetchLeaveRequests();
    }, []);

    const liveHoursWorked = (() => {
      if (!attendance?.time_in) return 0;

      if (attendance.time_out) {
          return Number(attendance.total_hours || 0);
      }
      const timeIn = new Date(attendance.time_in).getTime();
      const now = currentTime.getTime();

      const elapsedSeconds = Math.max(0, (now - timeIn) / 1000);

      const breakSeconds =
        Number(attendance.total_break_minutes || 0) * 60;

      const workedSeconds =
        attendance.attendance_status === 'on_break'
          ? elapsedSeconds - breakSeconds
          : elapsedSeconds - breakSeconds;

      return Math.max(0, workedSeconds / 3600);
    })();

    // Update the clock every second
    useEffect(() => {
      const timer = setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    // Get the current attendance status
    const fetchAttendanceStatus = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/attendance/status`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Unable to load attendance.');
        }

        setAttendance(result.data);
      } catch (error) {
        setAttendanceError(error.message);
      } finally {
        setAttendanceLoading(false);
      }
    };

    // Load the logged-in employee's profile
    useEffect(() => {
      const fetchStaffProfile = async () => {
        try {
          const response = await fetch(
            `${API_BASE_URL}/api/staff/me`,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
              }
            }
          );

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || 'Unable to load employee profile.');
          }

          setStaff(result.data || result);
        } catch (error) {
          console.error('Staff profile error:', error);
        }
      };

      fetchStaffProfile();
    }, []);

    // Load attendance status when the dashboard opens
    useEffect(() => {
      fetchAttendanceStatus();
    }, []);

    // Handle Time In, Break Out, Break In, and Time Out
    const handleAttendanceAction = async (action) => {
      try {
        setAttendanceActionLoading(true);
        setAttendanceMessage('');
        setAttendanceError('');

        const response = await fetch(
          `${API_BASE_URL}/api/attendance/${action}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
              'Content-Type': 'application/json'
            }
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Attendance action failed.');
        }

        setAttendanceMessage(result.message);
        await fetchAttendanceStatus();

      } catch (error) {
        setAttendanceError(error.message);
      } finally {
        setAttendanceActionLoading(false);
      }
    };

    const latestPayroll = payrollRecords.reduce((latest, record) => {
      if (!latest) return record;

      return new Date(record.period_end) > new Date(latest.period_end)
          ? record
          : latest;
    }, null);

    const totalLeaveRequests = leaveRequests.length;

    const pendingLeaveRequests = leaveRequests.filter(
        (request) => request.status === 'Pending'
    ).length;

    const approvedLeaveRequests = leaveRequests.filter(
        (request) => request.status === 'Approved'
    ).length;

    const getCalendarDateString = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
    };

    const formatCalendarDate = (dateString) => {
      if (!dateString) return 'No date available';

      const [year, month, day] = dateString.slice(0, 10).split('-');

      return new Date(Number(year), Number(month) - 1, Number(day))
        .toLocaleDateString('en-PH', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
    };

    const todayString = getCalendarDateString(new Date());

    const nextHoliday = holidays
      .filter((holiday) => holiday.holiday_date?.slice(0, 10) >= todayString)
      .sort((a, b) => a.holiday_date.localeCompare(b.holiday_date))[0] || null;

    const nextApprovedLeave = approvedLeaves
      .filter((leave) => leave.end_date?.slice(0, 10) >= todayString)
      .sort((a, b) => a.start_date.localeCompare(b.start_date))[0] || null;

    const nextDayOff = (() => {
      if (schedules.length === 0) return null;

      for (let offset = 0; offset <= 90; offset++) {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + offset);

        const dateString = getCalendarDateString(date);
        const scheduleDay = date.getDay() === 0 ? 7 : date.getDay();

        const activeSchedules = schedules.filter((schedule) => {
          const effectiveFrom = schedule.effective_from?.slice(0, 10);
          const effectiveUntil = schedule.effective_until?.slice(0, 10);

          return (!effectiveFrom || dateString >= effectiveFrom) &&
            (!effectiveUntil || dateString <= effectiveUntil);
        });

        const isScheduledWorkday = activeSchedules.some(
          (schedule) => Number(schedule.day_of_week) === scheduleDay
        );

        if (activeSchedules.length > 0 && !isScheduledWorkday) {
          return dateString;
        }
      }

      return null;
    })();

    const formatPayrollCurrency = (amount) =>
      new Intl.NumberFormat('en-PH', {
          style: 'currency',
          currency: 'PHP'
      }).format(Number(amount || 0));

    const formatPayrollDate = (dateString) =>
      new Date(dateString).toLocaleDateString('en-PH', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC'
      });

  return (
    <div className="tymly-page">

      <DashboardBackground />

      <DashboardSidebar role="staff" />

      <main className="tymly-main">
        <div className="tymly-page-container">

          {/* Header */}
          <header className="tymly-header">

            <div className="flex items-center gap-3">
              <div className="tymly-brand-logo">
                <TymlyLogo />
              </div>

              <div className="tymly-brand">
                <h1 className="tymly-brand-name">
                    TYMLY<span>.</span>
                </h1>
                <p className="tymly-brand-subtitle">
                    STAFF PORTAL
                </p>
              </div>
            </div>

            <div className="tymly-portal-indicator">
                <span className="tymly-dashboard-portal-dot" />
                <span className="tymly-dashboard-portal-text">
                    STAFF PORTAL
                </span>
            </div>
          </header>

          {/* Welcome */}
          <section className="tymly-page-intro">
            <p className="tymly-eyebrow">
              STAFF / PERSONAL OVERVIEW
            </p>

            <h2 className="tymly-page-title">
              Welcome to TYMLY{staff?.first_name ? `, ${staff.first_name}` : ''}!
            </h2>

            <p className="tymly-page-description">
              Your personal workspace for timekeeping and employee information.
            </p>

            <div className="tymly-title-accent" />
          </section>

          {/* Personal overview */}
          <section className="tymly-section">
            <div className="tymly-section-heading">
              <h3 className="tymly-section-title">
                My Workday
              </h3>
              <p className="tymly-section-description">
                Your personal attendance and work information.
              </p>
            </div>

            <div className="tymly-card-grid tymly-card-grid--three">

              {/* Today's Attendance */}
              <div className="tymly-glass-card min-w-0">
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <p className="tymly-stat-card-label">
                    Today's Attendance
                  </p>

                  <span className="tymly-stat-card-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="4" width="18" height="17" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                      <path d="m9 15 2 2 4-4" />
                    </svg>
                  </span>
                </div>

                <p className="mt-3 text-xl font-bold text-white">
                  {attendanceLoading
                    ? 'Loading...'
                    : attendance?.attendance_status === 'not_started'
                      ? 'Not Timed In'
                      : attendance?.attendance_status === 'working'
                        ? 'Working'
                        : attendance?.attendance_status === 'on_break'
                          ? 'On Break'
                          : attendance?.attendance_status === 'break_limit_reached'
                            ? 'Working'
                            : attendance?.attendance_status === 'completed'
                              ? 'Completed'
                              : 'Unavailable'}
                </p>

                <p className="tymly-stat-card-description">
                  {attendanceLoading
                    ? 'Retrieving attendance status...'
                    : attendance?.attendance_status === 'not_started'
                      ? 'You have not recorded your Time In.'
                      : attendance?.attendance_status === 'working'
                        ? 'Your attendance is currently active.'
                        : attendance?.attendance_status === 'on_break'
                          ? 'Your break is currently active.'
                          : attendance?.attendance_status === 'break_limit_reached'
                            ? 'You have used your 1-hour break.'
                            : attendance?.attendance_status === 'completed'
                              ? 'Your workday attendance is complete.'
                              : 'Unable to retrieve attendance.'}
                </p>
              </div>

              {/* Hours Worked */}
              <div className="tymly-glass-card min-w-0">
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <p className="tymly-stat-card-label">
                    Hours Worked
                  </p>

                  <span className="tymly-stat-card-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </span>
                </div>

                  <p className="mt-3 text-xl font-bold text-white">
                    {attendanceLoading
                      ? 'Loading...'
                      : `${liveHoursWorked.toFixed(2)} hrs`}
                  </p>

                  <p className="tymly-stat-card-description">
                    Paid hours today · Break time excluded
                  </p>
              </div>

              {/* Leave Requests */}
              <div className="tymly-glass-card min-w-0">
                  <div className="tymly-stat-card-content">
                      <p className="tymly-stat-card-label">
                          Leave Requests
                      </p>

                      <div className="tymly-icon-box">
                          <CalendarDays size={22} />
                      </div>
                  </div>

                  <p className="mt-3 text-2xl font-extrabold text-white">
                      {leaveLoading ? '—' : totalLeaveRequests}
                  </p>

                  <p className="tymly-stat-card-description">
                      {leaveLoading
                          ? 'Loading leave requests...'
                          : `${pendingLeaveRequests} pending request${pendingLeaveRequests === 1 ? '' : 's'}`}
                  </p>
              </div>
            </div>
          </section>

          {/* Staff features */}
          <section className="tymly-section">
            <div className="tymly-section-heading">
              <h3 className="tymly-section-title">
                My Workspace
              </h3>
              <p className="tymly-section-description">
                Your employee tools and information.
              </p>
            </div>

            <div className="tymly-card-grid tymly-card-grid--workspace">

              {/* Timekeeping */}
              <div className="tymly-glass-card min-w-0">
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <h4 className="font-bold text-white transition group-hover:text-[#C8F1FF]">
                    Timekeeping
                  </h4>

                  <div className="tymly-icon-box">
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                      <path d="M16.5 16.5 19 19" />
                    </svg>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Record your daily time-in and time-out.
                </p>

                <div className="mt-4 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A9DCEC]">
                    Current Philippine Time
                  </p>

                  <p className="mt-1 text-2xl font-extrabold tabular-nums tracking-wider text-white">
                    {currentTime.toLocaleTimeString('en-PH', {
                      timeZone: 'Asia/Manila',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                      hour12: true
                    })}
                  </p>
                </div>

                <div className="mt-4 flex w-full flex-col items-center space-y-3">
                  {attendanceLoading ? (
                    <p className="text-xs text-white/60">
                      Loading attendance actions...
                    </p>
                  ) : attendance?.attendance_status === 'not_started' ? (
                    <button
                      onClick={() => handleAttendanceAction('time-in')}
                      disabled={attendanceActionLoading}
                      className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55),inset_0_1px_1px_rgba(255,255,255,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {attendanceActionLoading ? 'Processing...' : 'Time In'}
                    </button>
                  ) : attendance?.attendance_status === 'working' ? (
                    <>
                      <button
                        onClick={() => handleAttendanceAction('break-out')}
                        disabled={attendanceActionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55),inset_0_1px_1px_rgba(255,255,255,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {attendanceActionLoading ? 'Processing...' : 'Break Out'}
                      </button>

                      <button
                        onClick={() => handleAttendanceAction('time-out')}
                        disabled={attendanceActionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55),inset_0_1px_1px_rgba(255,255,255,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {attendanceActionLoading ? 'Processing...' : 'Time Out'}
                      </button>
                    </>
                  ) : attendance?.attendance_status === 'on_break' ? (
                    <button
                      onClick={() => handleAttendanceAction('break-in')}
                      disabled={attendanceActionLoading}
                      className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55),inset_0_1px_1px_rgba(255,255,255,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {attendanceActionLoading ? 'Processing...' : 'Break In'}
                    </button>
                  ) : attendance?.attendance_status === 'break_limit_reached' ? (
                    <button
                      onClick={() => handleAttendanceAction('time-out')}
                      disabled={attendanceActionLoading}
                      className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55),inset_0_1px_1px_rgba(255,255,255,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {attendanceActionLoading ? 'Processing...' : 'Time Out'}
                    </button>
                  ) : attendance?.attendance_status === 'completed' ? (
                    <p className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center text-sm font-semibold text-[#A9DCEC]">
                      Attendance Completed
                    </p>
                  ) : null}

                  {attendanceMessage && (
                    <p className="text-xs font-medium text-[#A9DCEC]">
                      {attendanceMessage}
                    </p>
                  )}

                  {attendanceError && (
                    <p className="text-xs font-medium text-red-300">
                      {attendanceError}
                    </p>
                  )}
                </div>

              </div>

              {/* Payroll */}
              <Link to="/staff/payroll" className="tymly-glass-card block min-w-0 cursor-pointer no-underline transition hover:-translate-y-1">
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <h4 className="font-bold text-white transition group-hover:text-[#C8F1FF]">
                    Payroll
                  </h4>

                  <div className="tymly-icon-box">
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M9 17V7h3.5a3 3 0 0 1 0 6H9" />
                      <path d="M7 13h7" />
                    </svg>
                  </div>
                </div>

                <div className="tymly-payroll-summary">
                  {payrollLoading ? (
                    <p className="text-sm text-white/60">
                      Loading payroll summary...
                    </p>
                  ) : latestPayroll ? (
                    <>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-white/60">
                          Latest Gross Pay
                        </p>

                        <p className="tymly-payroll-amount">
                          {formatPayrollCurrency(latestPayroll.gross_pay)}
                        </p>
                      </div>

                      <div className="tymly-payroll-details">
                        <div>
                          <p className="text-xs text-white/50">Payroll Period</p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {formatPayrollDate(latestPayroll.period_start)} – {formatPayrollDate(latestPayroll.period_end)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-white/50">Payslips</p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {payrollRecords.length} Available
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-white/60">
                      No payslips available yet. Your generated payroll records will appear here.
                    </p>
                  )}

                  <div className="tymly-action-link">
                    View Payroll
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>

              {/* My Schedule */}
              <Link
                to="/staff/calendar"
                className="tymly-glass-card flex h-full min-w-0 flex-col cursor-pointer no-underline transition hover:-translate-y-1"
              >
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <h4 className="font-bold text-white transition group-hover:text-[#C8F1FF]">
                    My Schedule
                  </h4>

                  <div className="tymly-icon-box">
                    <svg
                      width="25"
                      height="25"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="4" width="18" height="17" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                      <path d="m9 16 2 2 4-4" />
                    </svg>
                  </div>
                </div>

                <div className="mt-4 min-w-0 space-y-3">
                  {/* NEXT DAY OFF */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-white/60">
                      Next Day Off
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {calendarLoading
                        ? 'Loading...'
                        : nextDayOff
                          ? formatCalendarDate(nextDayOff)
                          : 'Not scheduled'}
                    </span>
                  </div>

                  {/* NEXT HOLIDAY */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-white/60">
                      Next Holiday
                    </span>
                    <span className="min-w-0 break-words text-right text-sm font-semibold text-white">
                      {calendarLoading
                        ? 'Loading...'
                        : nextHoliday
                          ? `${nextHoliday.holiday_name} · ${formatCalendarDate(nextHoliday.holiday_date)}`
                          : 'None upcoming'}
                    </span>
                  </div>

                  {/* APPROVED LEAVE */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-white/60">
                      Approved Leave
                    </span>
                    <span className="min-w-0 break-words text-right text-sm font-semibold text-white">
                      {calendarLoading
                        ? 'Loading...'
                        : nextApprovedLeave
                          ? `${formatCalendarDate(nextApprovedLeave.start_date)} – ${formatCalendarDate(nextApprovedLeave.end_date)}`
                          : 'None upcoming'}
                    </span>
                  </div>
                </div>

                <div className="mt-auto pt-5 tymly-action-link">
                  View Schedule
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </div>
              </Link>
            </div>
          </section>

          {/* Footer */}
          <footer className="tymly-footer">
            TYMLY · Time. People. Payroll.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default StaffDashboard;
