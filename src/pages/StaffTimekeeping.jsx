import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function StaffTimekeeping() {
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [attendanceHistory, setAttendanceHistory] = useState([]);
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
                `http://localhost:5001/api/attendance/${action}`,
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
                'http://localhost:5001/api/attendance/status',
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
                'http://localhost:5001/api/attendance/history',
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
                'http://localhost:5001/api/attendance/status',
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
                'http://localhost:5001/api/attendance/history',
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


    return (
        <div className="relative flex min-h-screen bg-[#10283E]">
        <DashboardBackground />

        <DashboardSidebar role="staff" />

        <main className="relative z-10 min-h-screen min-w-0 flex-1 px-4 py-8 sm:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Page header */}
                <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/[0.09] px-5 py-5 shadow-[0_12px_35px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl">

                    <div>
                        <p className="text-[10px] font-bold tracking-[0.22em] text-[#A9DCEC]">
                            TYMLY / STAFF
                        </p>

                        <h1 className="mt-2 text-xl font-extrabold tracking-wide text-white sm:text-2xl">
                            My Timekeeping
                        </h1>

                        <p className="mt-1 text-xs text-white/60">
                            View your current shift and monitor your working hours.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-3 backdrop-blur-xl">
                        <span className="h-2 w-2 rounded-full bg-[#A9DCEC] shadow-[0_0_10px_rgba(169,220,236,0.9)]" />
                        <span className="text-xs font-semibold tracking-wide text-[#C8D9E6]">
                            STAFF PORTAL
                        </span>
                    </div>

                </header>

            {/* Current Attendance Status */}
            <section className="rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.04] p-6 shadow-[0_12px_35px_rgba(3,15,27,0.20)] backdrop-blur-2xl">
                
                <div className="mb-6 rounded-2xl border border-[#A9DCEC]/30 bg-[#0B2033]/60 p-6 text-center shadow-lg">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                    CURRENT PHILIPPINE TIME
                </p>

                <p className="mt-3 text-4xl font-extrabold tracking-wide text-white sm:text-5xl">
                    {currentTime.toLocaleTimeString('en-PH', {
                    timeZone: 'Asia/Manila',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                    })}
                </p>

                <p className="mt-2 text-sm text-white/60">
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
                <div className="mb-8 rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.04] p-6 shadow-[0_12px_35px_rgba(3,15,27,0.20)] backdrop-blur-2xl">
                <h2 className="mb-5 text-lg font-bold text-white">
                    Attendance Actions
                </h2>

                <div className={`grid grid-cols-1 gap-4 ${
                    attendance?.attendance_status === 'working'
                        ? 'sm:grid-cols-2'
                        : 'sm:max-w-md sm:mx-auto'
                }`}>
                    {attendance?.attendance_status === 'not_started' && (
                    <button
                        onClick={() => handleAttendanceAction('time-in')}
                        disabled={actionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {actionLoading ? 'Processing...' : 'Time In'}
                    </button>
                    )}

                    {attendance?.attendance_status === 'working' && (
                    <>
                        <button
                        onClick={() => handleAttendanceAction('break-out')}
                        disabled={actionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                        {actionLoading ? 'Processing...' : 'Break Out'}
                        </button>

                        <button
                        onClick={() => handleAttendanceAction('time-out')}
                        disabled={actionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                        {actionLoading ? 'Processing...' : 'Time Out'}
                        </button>
                    </>
                    )}

                    {attendance?.attendance_status === 'on_break' && (
                    <button
                        onClick={() => handleAttendanceAction('break-in')}
                        disabled={actionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {actionLoading ? 'Processing...' : 'Break In'}
                    </button>
                    )}

                    {attendance?.attendance_status === 'break_limit_reached' && (
                    <button
                        onClick={() => handleAttendanceAction('time-out')}
                        disabled={actionLoading}
                        className="group relative w-full overflow-hidden rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-4 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_0_2px_rgba(207,244,252,0.10),0_0_22px_rgba(180,235,249,0.32),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-200 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#D1F0F8] hover:shadow-[0_0_26px_rgba(180,235,249,0.55)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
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
                    <p className="mt-4 text-center text-xs font-medium text-[#A9DCEC]">
                    {message}
                    </p>
                )}

                {error && (
                    <p className="mt-4 text-center text-xs font-medium text-red-300">
                    {error}
                    </p>
                )}
                </div>

                <h2 className="text-lg font-bold text-white">
                    Current Shift
                </h2>

                <p className="mt-1 text-sm text-white/55">
                    Your attendance status for today.
                </p>

                {loading ? (
                    <p className="mt-6 text-sm text-white/60">
                    Loading attendance information...
                    </p>
                ) : error ? (
                    <p className="mt-6 text-sm text-red-300">
                    {error}
                    </p>
                ) : (
                    
                <div className="mt-6 space-y-6">

                    {/* Shift Summary */}
                    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">

                        <div>
                            <p className="text-xs text-white/50">Status</p>
                            <span className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusStyle(attendance?.attendance_status)}`}>
                                {attendanceStatusLabel}
                            </span>
                        </div>

                        <div>
                            <p className="text-xs text-white/50">Time In</p>
                            <p className="mt-2 font-bold text-white">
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
                            <p className="text-xs text-white/50">Time Out</p>
                            <p className="mt-2 font-bold text-white">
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
                            <p className="text-xs text-white/50">Hours Worked</p>
                            <p className="mt-2 font-bold text-white">
                                {liveHoursWorked.toFixed(2)} hrs
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-white/50">Remaining Break</p>
                            <p className="mt-2 font-bold text-white">
                                {attendance?.remaining_break_minutes ?? 60} mins
                            </p>
                        </div>

                    </div>

                    {/* Break Records */}
                    <div className="mt-5 border-t border-white/10 pt-4">
                        <p className="mb-3 text-xs font-semibold tracking-wider text-[#A9DCEC]">
                            BREAK RECORDS
                        </p>

                        {attendance?.break_records?.length > 0 ? (
                            <div className="space-y-3">
                                {attendance.break_records.map((breakRecord, index) => (
                                    <div
                                        key={`current-break-${index}`}
                                        className="grid gap-3 rounded-lg border border-white/10 bg-white/5 p-3 sm:grid-cols-2"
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
                            <p className="text-sm text-white/45">
                                No breaks recorded for this shift.
                            </p>
                        )}
                    </div>
                </div>

                )}

                </section>

                {/* Previous Shifts */}
                <section className="mt-8 rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.04] p-6 shadow-[0_12px_35px_rgba(3,15,27,0.20)] backdrop-blur-2xl">

                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-white">
                            Shift History
                        </h2>

                        <p className="mt-1 text-sm text-white/55">
                            Review your recorded shifts and attendance activities.
                        </p>
                    </div>

                    {historyLoading ? (
                        <p className="text-sm text-white/60">
                            Loading shift history...
                        </p>
                    ) : historyError ? (
                        <p className="text-sm text-red-300">
                            {historyError}
                        </p>
                    ) : attendanceHistory.length === 0 ? (
                        <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-center text-sm text-white/60">
                            No shift records found.
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {attendanceHistory.map((shift) => (
                                <div
                                    key={shift.attendance_id}
                                    className="rounded-xl border border-[#A9DCEC]/20 bg-[#0B2033]/55 p-5"
                                >
                                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-semibold tracking-wider text-[#A9DCEC]">
                                                WORK DATE
                                            </p>

                                            <h3 className="mt-1 font-bold text-white">
                                                {new Date(shift.work_date).toLocaleDateString('en-PH', {
                                                    timeZone: 'Asia/Manila',
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </h3>
                                        </div>

                                        <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusStyle(shift.shift_status)}`}>
                                            {shift.shift_status}
                                        </span>
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                                        <div>
                                            <p className="text-xs text-white/50">
                                                Time In
                                            </p>
                                            <p className="mt-2 font-semibold text-white">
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
                                            <p className="text-xs text-white/50">
                                                Time Out
                                            </p>
                                            <p className="mt-2 font-semibold text-white">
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
                                            <p className="text-xs text-white/50">
                                                Total Hours Worked
                                            </p>
                                            <p className="mt-2 font-semibold text-white">
                                                {shift.time_out
                                                    ? `${Number(shift.total_hours).toFixed(2)} hrs`
                                                    : 'In Progress'}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="mt-5 border-t border-white/10 pt-4">
                                        <p className="mb-3 text-xs font-semibold tracking-wider text-[#A9DCEC]">
                                            BREAK RECORDS
                                        </p>

                                        {shift.break_records?.length > 0 ? (
                                            <div className="space-y-3">
                                                {shift.break_records.map((breakRecord, index) => (
                                                    <div
                                                        key={`${shift.attendance_id}-${index}`}
                                                        className="grid gap-3 rounded-lg border border-white/10 bg-white/5 p-3 sm:grid-cols-2"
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
                        </div>
                    )}

                </section>

            </div>
        </main>
        </div>
    );
}

export default StaffTimekeeping;