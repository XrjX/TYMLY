import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function StaffDashboard() {

    const [attendance, setAttendance] = useState(null);
    const [staff, setStaff] = useState(null);
    const [attendanceLoading, setAttendanceLoading] = useState(true);
    const [attendanceActionLoading, setAttendanceActionLoading] = useState(false);
    const [attendanceMessage, setAttendanceMessage] = useState('');
    const [attendanceError, setAttendanceError] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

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
          'http://localhost:5001/api/attendance/status',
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
            'http://localhost:5001/api/staff/me',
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
          `http://localhost:5001/api/attendance/${action}`,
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

  const glassCard =
    "group relative overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.04] p-5 shadow-[0_12px_35px_rgba(3,15,27,0.20),inset_0_1px_0_rgba(255,255,255,0.20)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[#A9DCEC]/50 hover:bg-white/[0.16] hover:shadow-[0_18px_40px_rgba(3,15,27,0.30),0_0_20px_rgba(169,220,236,0.10),inset_0_1px_0_rgba(255,255,255,0.25)]";

  const iconBox =
    "mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-br from-[#A9DCEC]/25 to-[#397C98]/20 text-[#C8F1FF] shadow-[0_0_18px_rgba(169,220,236,0.16),inset_0_1px_0_rgba(255,255,255,0.20)] transition-all duration-300 group-hover:border-[#A9DCEC]/70 group-hover:bg-[#A9DCEC]/25 group-hover:shadow-[0_0_25px_rgba(169,220,236,0.35)]";

  return (
    <div className="relative flex min-h-screen bg-[#10283E]">

      <DashboardBackground />

      <DashboardSidebar role="staff" />

      <main className="relative z-10 min-h-screen min-w-0 flex-1 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <header className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-gradient-to-r from-white/[0.13] to-white/[0.05] px-5 py-4 shadow-[0_12px_35px_rgba(3,15,27,0.20),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#A9DCEC]/30 bg-[#A9DCEC]/10 shadow-[0_0_18px_rgba(169,220,236,0.12)]">
                <svg width="29" height="29" viewBox="0 0 64 64" fill="#A9DCEC" shapeRendering="crispEdges">
                  <rect x="9" y="4" width="46" height="6" />
                  <rect x="13" y="10" width="38" height="5" />
                  <rect x="13" y="15" width="5" height="12" />
                  <rect x="46" y="15" width="5" height="12" />
                  <rect x="22" y="20" width="5" height="5" />
                  <rect x="37" y="20" width="5" height="5" />
                  <rect x="27" y="25" width="5" height="5" />
                  <rect x="32" y="25" width="5" height="5" />
                  <rect x="18" y="27" width="5" height="5" />
                  <rect x="23" y="32" width="5" height="5" />
                  <rect x="28" y="37" width="8" height="5" />
                  <rect x="41" y="27" width="5" height="5" />
                  <rect x="36" y="32" width="5" height="5" />
                  <rect x="30" y="32" width="4" height="4" />
                  <rect x="18" y="42" width="5" height="5" />
                  <rect x="23" y="47" width="5" height="5" />
                  <rect x="36" y="47" width="5" height="5" />
                  <rect x="41" y="42" width="5" height="5" />
                  <rect x="28" y="42" width="8" height="5" />
                  <rect x="23" y="52" width="18" height="4" />
                  <rect x="13" y="56" width="38" height="4" />
                  <rect x="9" y="60" width="46" height="4" />
                </svg>
              </div>

              <div>
                <h1 className="text-xl font-extrabold tracking-wider text-white">
                  TYMLY<span className="text-[#A9DCEC]">.</span>
                </h1>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C8D9E6]">
                  STAFF PORTAL
                </p>
              </div>
            </div>
          </header>

          {/* Welcome */}
          <section className="mb-9">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#A9DCEC]">
              STAFF / PERSONAL OVERVIEW
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Welcome to TYMLY{staff?.first_name ? `, ${staff.first_name}` : ''}!
            </h2> 

            <p className="mt-2 text-sm text-white/65">
              Your personal workspace for timekeeping and employee information.
            </p>

            <div className="mt-5 h-1 w-16 rounded-full bg-[#A9DCEC] shadow-[0_0_12px_rgba(169,220,236,0.65)]" />
          </section>

          {/* Personal overview */}
          <section className="mb-9">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white">
                My Workday
              </h3>
              <p className="mt-1 text-sm text-white/55">
                Your personal attendance and work information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

          {/* Today's Attendance */}
          <div className={glassCard}>
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/10 blur-2xl transition group-hover:bg-[#A9DCEC]/20" />

            <div className={iconBox}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>

            <p className="text-sm font-medium text-white/70">
              Today's Attendance
            </p>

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

            <p className="mt-2 text-xs font-medium text-[#A9DCEC]">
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
              <div className={glassCard}>
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/10 blur-2xl transition group-hover:bg-[#A9DCEC]/20" />

                <div className={iconBox}>
                  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>

                <p className="text-sm font-medium text-white/70">Hours Worked</p>
                  <p className="mt-3 text-xl font-bold text-white">
                    {attendanceLoading
                      ? 'Loading...'
                      : `${liveHoursWorked.toFixed(2)} hrs`}
                  </p>

                  <p className="mt-2 text-xs font-medium text-[#A9DCEC]">
                    Paid hours today · Break time excluded
                  </p>
              </div>

              {/* Leave Requests */}
              <div className={glassCard}>
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/10 blur-2xl transition group-hover:bg-[#A9DCEC]/20" />

                <div className={iconBox}>
                  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </div>

                <p className="text-sm font-medium text-white/70">Leave Requests</p>
                <p className="mt-3 text-xl font-bold text-white">
                  No records shown
                </p>
                <p className="mt-2 text-xs font-medium text-[#A9DCEC]">
                  Leave feature coming soon
                </p>
              </div>

            </div>
          </section>

          {/* Staff features */}
          <section className="mb-9">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white">
                My Workspace
              </h3>
              <p className="mt-1 text-sm text-white/55">
                Your employee tools and information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {/* Timekeeping */}
              <div className={glassCard}>
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/10 blur-2xl transition group-hover:bg-[#A9DCEC]/20" />

                <div className={iconBox}>
                  <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>

                <h4 className="font-bold text-white transition group-hover:text-[#C8F1FF]">
                  Timekeeping
                </h4>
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

              {/* My Attendance */}
              <div className={glassCard}>
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/10 blur-2xl transition group-hover:bg-[#A9DCEC]/20" />

                <div className={iconBox}>
                  <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </div>

                <h4 className="font-bold text-white transition group-hover:text-[#C8F1FF]">
                  My Attendance
                </h4>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Review your daily and monthly attendance records.
                </p>
                <p className="mt-4 text-xs font-semibold text-[#A9DCEC]">
                  Coming in a later phase
                </p>
              </div>

              {/* Leave Requests */}
              <div className={glassCard}>
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/10 blur-2xl transition group-hover:bg-[#A9DCEC]/20" />

                <div className={iconBox}>
                  <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M8 3h8l4 4v14H4V3z" />
                    <path d="M8 12h8M8 16h8M14 3v5h6" />
                  </svg>
                </div>

                <h4 className="font-bold text-white transition group-hover:text-[#C8F1FF]">
                  Leave Requests
                </h4>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Submit leave requests and check their status.
                </p>
                <p className="mt-4 text-xs font-semibold text-[#A9DCEC]">
                  Coming in a later phase
                </p>
              </div>

            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-white/15 pt-5 text-center text-xs text-white/40">
            TYMLY · Time. People. Payroll.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default StaffDashboard;
