import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function StaffTimekeeping() {
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [attendanceHistory, setAttendanceHistory] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [historyError, setHistoryError] = useState('');
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState('');

    const [currentTime, setCurrentTime] = useState(new Date());


    const liveHoursWorked = (() => {
        if (!attendance?.time_in) return 0;

        // Use the saved total hours after Time Out
        if (attendance.time_out) {
            return Number(attendance.total_hours || 0);
        }

        const timeIn = new Date(attendance.time_in).getTime();
        const now = currentTime.getTime();

        const elapsedSeconds = Math.max(0, (now - timeIn) / 1000);

        const breakSeconds = (attendance.break_records || []).reduce(
            (total, breakRecord) => {
            const breakOut = new Date(breakRecord.break_out).getTime();

            const breakIn = breakRecord.break_in
                ? new Date(breakRecord.break_in).getTime()
                : now;

            return total + Math.max(0, (breakIn - breakOut) / 1000);
            },
            0
        );

        const workedSeconds = elapsedSeconds - breakSeconds;

        return Math.max(0, workedSeconds / 3600);
    })();

    const attendanceStatusLabel = {
        not_started: 'Not Working',
        working: 'Working',
        on_break: 'On Break',
        break_limit_reached: 'Working',
        completed: 'Completed',
        undertime: 'Undertime',
        overtime: 'Overtime'
    }[attendance?.attendance_status] || 'Not Working';

    const getStatusStyle = (status) => {
        const normalizedStatus = String(status || '')
            .trim()
            .toLowerCase()
            .replace(/[\s-]+/g, '_');

        const styles = {
            not_started: 'border-gray-400/30 bg-gray-400/10 text-gray-300',
            not_working: 'border-gray-400/30 bg-gray-400/10 text-gray-300',
            working: 'border-green-400/30 bg-green-400/10 text-green-300',
            on_break: 'border-yellow-400/30 bg-yellow-400/10 text-yellow-300',
            break_limit_reached: 'border-green-400/30 bg-green-400/10 text-green-300',
            completed: 'border-blue-400/30 bg-blue-400/10 text-blue-300',
            undertime: 'border-orange-400/30 bg-orange-400/10 text-orange-300',
            overtime: 'border-purple-400/30 bg-purple-400/10 text-purple-300',
            in_progress: 'border-green-400/30 bg-green-400/10 text-green-300'
        };

        return styles[normalizedStatus] || styles.not_started;
    };

    useEffect(() => {
    const timer = setInterval(() => {
        setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
    }, []);

    const handleAttendanceAction = async (action) => {
        try {
            setActionLoading(true);
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_BASE_URL}/api/attendance/${action}`,
                {
                    method: 'POST',
                    headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to record attendance.');
            }

            setMessage(result.message);

            // Refresh attendance information after recording an action
            const statusResponse = await fetch(
                `${API_BASE_URL}/api/attendance/status`,
                {
                    headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const statusResult = await statusResponse.json();

            if (!statusResponse.ok) {
            throw new Error(statusResult.message || 'Unable to refresh attendance status.');
            }

            const historyResponse = await fetch(
                `${API_BASE_URL}/api/attendance/history`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const historyResult = await historyResponse.json();

            if (historyResponse.ok) {
                setAttendanceHistory(historyResult.data);
            }
            setAttendance(statusResult.data);

        } catch (error) {
            setError(error.message);
        } finally {
            setActionLoading(false);
        }
    };

    useEffect(() => {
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
                throw new Error(result.message || 'Unable to load attendance status.');
            }

            setAttendance(result.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAttendanceStatus();
    }, []);

    useEffect(() => {
        const fetchAttendanceHistory = async () => {
            try {
            const response = await fetch(
                `${API_BASE_URL}/api/attendance/history`,
                {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                result.message || 'Unable to retrieve attendance history.'
                );
            }

            setAttendanceHistory(result.data || []);

            } catch (err) {
            setHistoryError(err.message);
            } finally {
            setHistoryLoading(false);
            }
        };

        fetchAttendanceHistory();
    }, []);

    const totalPages = Math.ceil(attendanceHistory.length / pageSize);

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, attendanceHistory.length);

    const paginatedAttendanceHistory = attendanceHistory.slice(
        startIndex,
        endIndex
    );


    return (
       <div className="tymly-page">
        <DashboardBackground />

        <DashboardSidebar role="staff" />

        <main className="tymly-main">
            <div className="tymly-page-container">

                {/* PAGE HEADER */}
                <header className="tymly-header">
                    <div className="tymly-dashboard-brand">
                        <div className="tymly-dashboard-logo">
                            <svg
                                width="29"
                                height="29"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#A9DCEC"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v5l3 2" />
                            </svg>
                        </div>

                        <div>
                            <h1 className="tymly-dashboard-brand-name">
                                TYMLY<span>.</span>
                            </h1>

                            <p className="tymly-dashboard-brand-label">
                                TIMEKEEPING MANAGEMENT
                            </p>
                        </div>
                    </div>

                    <div className="tymly-dashboard-portal">
                        <span className="tymly-dashboard-portal-dot" />
                        <span className="tymly-dashboard-portal-text">
                            STAFF PORTAL
                        </span>
                    </div>
                </header>

                <div className="tymly-page-intro">
                    <p className="tymly-eyebrow">STAFF / TIMEKEEPING</p>
                    <h2 className="tymly-page-title">My Timekeeping</h2>
                    <p className="tymly-page-description">
                        Monitor your current shift, record attendance actions, and track your working hours.
                    </p>

                    <div className="tymly-title-accent" />
                </div>

            {/* Current Attendance Status */}
            <section className="tymly-glass-card min-w-0 !p-4 sm:!p-7">

                <div className="tymly-shift-history-card mb-6 text-center">
                <p className="tymly-eyebrow">
                    CURRENT PHILIPPINE TIME
                </p>

                <p className="tymly-timekeeping-clock max-w-full text-3xl sm:text-4xl">
                    {currentTime.toLocaleTimeString('en-PH', {
                    timeZone: 'Asia/Manila',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                    })}
                </p>

                <p className="tymly-timekeeping-date">
                    {currentTime.toLocaleDateString('en-PH', {
                    timeZone: 'Asia/Manila',
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                    })}
                </p>
                </div>

                {/* Attendance Action Buttons */}
                <div className="mb-8">
                    <div className={`grid grid-cols-1 gap-4 ${
                        attendance?.attendance_status === 'working'
                            ? 'sm:grid-cols-2'
                            : 'sm:max-w-md sm:mx-auto'
                    }`}>
                        {attendance?.attendance_status === 'not_started' && (
                        <button
                            onClick={() => handleAttendanceAction('time-in')}
                            disabled={actionLoading}
                            className="tymly-timekeeping-action"
                        >
                            {actionLoading ? 'Processing...' : 'Time In'}
                        </button>
                        )}

                        {attendance?.attendance_status === 'working' && (
                        <>
                            <button
                            onClick={() => handleAttendanceAction('break-out')}
                            disabled={actionLoading}
                            className="tymly-timekeeping-action"
                            >
                            {actionLoading ? 'Processing...' : 'Break Out'}
                            </button>

                            <button
                            onClick={() => handleAttendanceAction('time-out')}
                            disabled={actionLoading}
                            className="tymly-timekeeping-action"
                            >
                            {actionLoading ? 'Processing...' : 'Time Out'}
                            </button>
                        </>
                        )}

                        {attendance?.attendance_status === 'on_break' && (
                        <button
                            onClick={() => handleAttendanceAction('break-in')}
                            disabled={actionLoading}
                            className="tymly-timekeeping-action"
                        >
                            {actionLoading ? 'Processing...' : 'Break In'}
                        </button>
                        )}

                        {attendance?.attendance_status === 'break_limit_reached' && (
                        <button
                            onClick={() => handleAttendanceAction('time-out')}
                            disabled={actionLoading}
                            className="tymly-timekeeping-action"
                        >
                            {actionLoading ? 'Processing...' : 'Time Out'}
                        </button>
                        )}

                        {attendance?.time_out && (
                            <p className="col-span-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center text-sm font-semibold text-[#A9DCEC]">
                                Attendance {attendanceStatusLabel}
                            </p>
                        )}
                    </div>

                    {message && (
                        <p className="tymly-dashboard-message !text-[#A9DCEC]">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="tymly-dashboard-error">
                            {error}
                        </p>
                    )}
                </div>

                <h2 className="tymly-section-title">
                    Current Shift
                </h2>

                <p className="tymly-section-description">
                    Your attendance status for today.
                </p>

                {loading ? (
                    <div className="tymly-loading-container">
                        <div className="tymly-loading-spinner" />
                        <p className="tymly-loading-text">
                            Loading attendance information...
                        </p>
                    </div>
                ) : error ? (
                    <p className="tymly-dashboard-message !text-red-300">
                    {error}
                    </p>
                ) : (

                <div className="mt-6 space-y-6">

                    {/* Shift Summary */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">

                        <div>
                            <p className="tymly-stat-card-label">Status</p>
                            <span className={`tymly-status-badge mt-2 ${getStatusStyle(attendance?.attendance_status)}`}>
                                {attendanceStatusLabel}
                            </span>
                        </div>

                        <div>
                            <p className="tymly-stat-card-label">Time In</p>
                            <p className="mt-2 text-sm font-bold text-white">
                                {attendance?.time_in
                                    ? new Date(attendance.time_in).toLocaleTimeString('en-PH', {
                                        timeZone: 'Asia/Manila',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true
                                    })
                                    : '—'}
                            </p>
                        </div>

                        <div>
                            <p className="tymly-stat-card-label">Time Out</p>
                            <p className="mt-2 text-sm font-bold text-white">
                                {attendance?.time_out
                                    ? new Date(attendance.time_out).toLocaleTimeString('en-PH', {
                                        timeZone: 'Asia/Manila',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true
                                    })
                                    : '—'}
                            </p>
                        </div>

                        <div>
                            <p className="tymly-stat-card-label">Hours Worked</p>
                            <p className="mt-2 text-sm font-bold text-white">
                                {liveHoursWorked.toFixed(2)} hrs
                            </p>
                        </div>

                        <div>
                            <p className="tymly-stat-card-label">Remaining Break</p>
                            <p className="mt-2 text-sm font-bold text-white">
                                {attendance?.remaining_break_minutes ?? 60} mins
                            </p>
                        </div>

                    </div>

                    {/* Break Records */}
                    <div className="mt-5 border-t border-white/10 pt-4">
                        <h3 className="tymly-eyebrow mb-3">
                            BREAK RECORDS
                        </h3>

                        {attendance?.break_records?.length > 0 ? (
                            <div className="space-y-3">
                                {attendance.break_records.map((breakRecord, index) => (
                                    <div
                                        key={`current-break-${index}`}
                                        className="grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-[#A9DCEC]/15 bg-white/[0.06] p-3 sm:grid-cols-2"
                                    >
                                        <div>
                                            <p className="text-xs text-white/50">Break Out</p>
                                            <p className="mt-1 text-sm font-semibold text-white">
                                                {new Date(breakRecord.break_out).toLocaleTimeString('en-PH', {
                                                    timeZone: 'Asia/Manila',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    hour12: true
                                                })}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-white/50">Break In</p>
                                            <p className="mt-1 text-sm font-semibold text-white">
                                                {breakRecord.break_in
                                                    ? new Date(breakRecord.break_in).toLocaleTimeString('en-PH', {
                                                        timeZone: 'Asia/Manila',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: true
                                                    })
                                                    : 'Break in progress'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="tymly-dashboard-message">
                                No breaks recorded for this shift.
                            </p>
                        )}
                    </div>
                </div>

                )}

                </section>

                {/* Previous Shifts */}
                <section className="tymly-glass-card mt-6 min-w-0 !p-4 sm:mt-8 sm:!p-7">

                    <div className="mb-6">
                        <h2 className="tymly-section-title">
                            Shift History
                        </h2>

                        <p className="tymly-section-description">
                            Review your recorded shifts and attendance activities.
                        </p>
                    </div>

                    {historyLoading ? (
                        <div className="tymly-loading-container">
                            <div className="tymly-loading-spinner" />
                            <p className="tymly-loading-text">
                                Loading shift history...
                            </p>
                        </div>
                    ) : historyError ? (
                        <p className="tymly-dashboard-message">
                            {historyError}
                        </p>
                    ) : attendanceHistory.length === 0 ? (
                        <p className="tymly-dashboard-message">
                            No shift records found.
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {paginatedAttendanceHistory.map((shift) => (
                                <div
                                    key={shift.attendance_id}
                                    className="tymly-shift-history-card"
                                >
                                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="tymly-eyebrow">
                                                WORK DATE
                                            </p>

                                            <h3 className="tymly-dashboard-section-title min-w-0 break-words">
                                                {new Date(shift.work_date).toLocaleDateString('en-PH', {
                                                    timeZone: 'Asia/Manila',
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </h3>
                                        </div>

                                        <span className={`tymly-status-badge ${getStatusStyle(shift.shift_status)}`}>
                                            {shift.shift_status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

                                        <div>
                                            <p className="tymly-stat-card-label">
                                                Time In
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-white">
                                                {shift.time_in
                                                    ? new Date(shift.time_in).toLocaleTimeString('en-PH', {
                                                        timeZone: 'Asia/Manila',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: true
                                                    })
                                                    : '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="tymly-stat-card-label">
                                                Time Out
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-white">
                                                {shift.time_out
                                                    ? new Date(shift.time_out).toLocaleTimeString('en-PH', {
                                                        timeZone: 'Asia/Manila',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: true
                                                    })
                                                    : 'Not yet recorded'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="tymly-stat-card-label">
                                                Total Hours Worked
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-white">
                                                {shift.time_out
                                                    ? `${Number(shift.total_hours).toFixed(2)} hrs`
                                                    : 'In Progress'}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="mt-5 border-t border-white/10 pt-4">
                                        <h3 className="tymly-eyebrow mb-3">
                                            BREAK RECORDS
                                        </h3>

                                        {shift.break_records?.length > 0 ? (
                                            <div className="space-y-3">
                                                {shift.break_records.map((breakRecord, index) => (
                                                    <div
                                                        key={`${shift.attendance_id}-${index}`}
                                                        className="grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-[#A9DCEC]/15 bg-white/[0.06] p-3 sm:grid-cols-2"
                                                    >
                                                        <div>
                                                            <p className="text-xs text-white/50">
                                                                Break Out
                                                            </p>
                                                            <p className="mt-1 text-sm font-semibold text-white">
                                                                {new Date(breakRecord.break_out).toLocaleTimeString('en-PH', {
                                                                    timeZone: 'Asia/Manila',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                    hour12: true
                                                                })}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-xs text-white/50">
                                                                Break In
                                                            </p>
                                                            <p className="mt-1 text-sm font-semibold text-white">
                                                                {breakRecord.break_in
                                                                    ? new Date(breakRecord.break_in).toLocaleTimeString('en-PH', {
                                                                        timeZone: 'Asia/Manila',
                                                                        hour: '2-digit',
                                                                        minute: '2-digit',
                                                                        hour12: true
                                                                    })
                                                                    : 'Break in progress'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-white/45">
                                                No breaks recorded for this shift.
                                            </p>
                                        )}
                                    </div>

                                </div>

                                                       ))}

                           <div className="tymly-pagination">
                               <div className="tymly-pagination-summary">
                                   Showing {attendanceHistory.length === 0 ? 0 : startIndex + 1}
                                   {'–'}
                                   {endIndex}
                                   {' of '}
                                   {attendanceHistory.length} attendance records
                               </div>

                               <div className="tymly-pagination-controls">
                                   <div className="tymly-pagination-page-size">
                                       <label
                                           htmlFor="staff-timekeeping-page-size"
                                           className="tymly-pagination-label"
                                       >
                                           Rows per page
                                       </label>

                                       <select
                                           id="staff-timekeeping-page-size"
                                           value={pageSize}
                                           onChange={(e) => {
                                               setPageSize(Number(e.target.value));
                                               setCurrentPage(1);
                                           }}
                                           className="tymly-select w-full !py-2 sm:!w-auto"
                                       >
                                           <option value={10}>10</option>
                                           <option value={20}>20</option>
                                           <option value={50}>50</option>
                                           <option value={70}>70</option>
                                       </select>
                                   </div>

                                   <div className="tymly-pagination-navigation">
                                       <button
                                           type="button"
                                           onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                                           disabled={currentPage === 1}
                                           className="tymly-pagination-button"
                                       >
                                           Previous
                                       </button>

                                       <span className="tymly-pagination-current">
                                           Page {currentPage} of {Math.max(totalPages, 1)}
                                       </span>

                                       <button
                                           type="button"
                                           onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
                                           disabled={currentPage >= totalPages}
                                           className="tymly-pagination-button"
                                       >
                                           Next
                                       </button>
                                   </div>
                               </div>
                           </div>
                       </div>
                   )}

                </section>

                {/* Footer */}
                <footer className="tymly-dashboard-footer mt-9">
                    TYMLY · Time. People. Payroll.
                </footer>

            </div>
        </main>
        </div>
    );
}

export default StaffTimekeeping;