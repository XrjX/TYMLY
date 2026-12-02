
import { useEffect, useState } from 'react';
import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';

function AdminAttendance() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedRecord, setSelectedRecord] = useState(null);

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');

            const response = await fetch(
                'http://localhost:5001/api/admin/attendance',
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load attendance records.');
            }

            setRecords(data.data || []);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    const filteredRecords = records.filter((record) => {
        const employeeName =
            `${record.first_name} ${record.last_name}`.toLowerCase();
        const employeeCode = (record.employee_code || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            employeeName.includes(search) || employeeCode.includes(search);

        const workDate = new Date(record.work_date).toLocaleDateString('en-CA');
        const matchesDate = !selectedDate || workDate === selectedDate;

        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'in_progress' && record.work_status === 'In Progress') ||
            (statusFilter === 'on_break' && record.work_status === 'On Break') ||
            (statusFilter === 'completed' && record.work_status === 'Completed') ||
            (statusFilter === 'incomplete' && record.work_result === 'Incomplete');

        return matchesSearch && matchesDate && matchesStatus;
    });

    const today = new Date().toLocaleDateString('en-CA');

    const totalRecords = records.length;

    const presentToday = records.filter((record) => {
        const workDate = new Date(record.work_date).toLocaleDateString('en-CA');
        return workDate === today && record.time_in;
    }).length;

    const incompleteShifts = records.filter(
        (record) => record.time_in && !record.time_out
    ).length;

    return (
        <div className="relative flex min-h-screen bg-[#10283E]">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden px-4 py-8 sm:px-8 lg:px-10">
                <div className="relative z-10 mx-auto max-w-7xl">

                    {/* PAGE HEADER */}
<header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-gradient-to-r from-white/[0.15] to-white/[0.07] px-5 py-5 shadow-[0_12px_35px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">

    <div className="flex items-center gap-3">

        {/* Attendance Calendar Icon */}
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/25 bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_15px_rgba(0,0,0,0.12)]">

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
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
                <path d="m9 15 2 2 4-4" />
            </svg>

        </div>

        <div>
            <h1 className="text-xl font-extrabold tracking-wider text-white">
                TYMLY<span className="text-[#A9DCEC]">.</span>
            </h1>

            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C8D9E6]">
                ATTENDANCE
            </p>
        </div>

    </div>

    <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.09] px-4 py-3 backdrop-blur-xl">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#A9DCEC] shadow-[0_0_12px_rgba(169,220,236,0.9)]" />
        <span className="text-xs font-semibold tracking-wide text-[#C8D9E6]">
            ADMIN PORTAL
        </span>
    </div>

</header>

                    {/* ATTENDANCE SECTION */}
<section className="mb-9">
    <p className="text-xs font-semibold tracking-[0.22em] text-[#A9DCEC]">
        ADMINISTRATOR / ATTENDANCE
    </p>

    <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
        Attendance Management
    </h2>

    <p className="mt-2 text-sm text-white/65">
        Monitor employee attendance, working hours, and shift completion.
    </p>

    <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#A9DCEC] to-[#397C98] shadow-[0_0_12px_rgba(169,220,236,0.5)]" />
</section>

                    {/* Statistics */}
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">Total Records</p>
                            <h2 className="mt-2 text-3xl font-bold text-white">
                                {totalRecords}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                All attendance records
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">Present Today</p>
                            <h2 className="mt-2 text-3xl font-bold text-[#A9DCEC]">
                                {presentToday}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Employees with a time-in record today
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">Incomplete Shifts</p>
                            <h2 className="mt-2 text-3xl font-bold text-amber-300">
                                {incompleteShifts}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Employees who have not timed out
                            </p>
                        </div>

                    </div>
                    
                    {/* Attendance Records and Filters */}
                    <div className="mt-8 rounded-2xl border border-white/25 bg-gradient-to-br from-white/[0.15] via-white/[0.09] to-white/[0.05] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-2xl sm:p-7">

                        {/* Panel Heading */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Attendance Records
                                </h2>
                                <p className="mt-1 text-sm text-white/60">
                                    View and monitor employee attendance history.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={fetchAttendance}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/[0.12] px-4 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:border-[#A9DCEC]/60 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <path d="M20 7v5h-5M4 17v-5h5" />
                                    <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2" />
                                </svg>
                                {loading ? 'Refreshing...' : 'Refresh Records'}
                            </button>
                        </div>

                        {/* SEARCH AND FILTERS */}
                        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">

                            {/* SEARCH EMPLOYEE */}
                            <div className="relative">
                                <svg
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9DCEC]"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                >
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.35-4.35" />
                                </svg>

                                <input
                                    type="text"
                                    placeholder="Search name or employee code..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full rounded-xl border border-white/25 bg-[#102D42]/50 py-3 pl-11 pr-4 text-sm text-white outline-none backdrop-blur-xl placeholder:text-white/45 transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                                />
                            </div>

                            {/* WORK DATE FILTER */}
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                aria-label="Filter by work date"
                                className="w-full rounded-xl border border-white/25 bg-[#17445D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                            />

                            {/* SHIFT STATUS FILTER */}
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                aria-label="Filter by shift status"
                                className="w-full rounded-xl border border-white/25 bg-[#17445D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                            >
                                <option value="all">All Shifts</option>
                                <option value="in_progress">In Progress</option>
                                <option value="on_break">On Break</option>
                                <option value="completed">Completed</option>
                                <option value="incomplete">Incomplete</option>
                            </select>

                        </div>
                    </div>


                    {/* Attendance Table */}
                    <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1100px] text-left">
                                <thead className="border-b border-white/10 bg-white/[0.04]">
                                    <tr className="text-xs uppercase tracking-wider text-slate-400">
                                        <th className="px-5 py-4">Employee</th>
                                        <th className="px-5 py-4">Department</th>
                                        <th className="px-5 py-4">Work Date</th>
                                        <th className="px-5 py-4">Time In</th>
                                        <th className="px-5 py-4">Time Out</th>
                                        <th className="px-5 py-4">Hours Worked</th>
                                        <th className="px-5 py-4">Attendance / Work Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="px-5 py-10 text-center text-sm text-slate-400">
                                                Loading attendance records...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="8" className="px-5 py-10 text-center text-sm text-red-300">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="px-5 py-10 text-center text-sm text-slate-400">
                                                No attendance records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRecords.map((record) => (
                                            <tr key={record.attendance_id} className="text-sm text-slate-200 transition hover:bg-white/[0.03]">

                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-white">
                                                        {record.first_name} {record.last_name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {record.employee_code}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {record.department || '—'}
                                                </td>

                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {new Date(record.work_date).toLocaleDateString('en-PH')}
                                                </td>

                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {record.time_in
                                                        ? new Date(record.time_in).toLocaleTimeString('en-PH', {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })
                                                        : '—'}
                                                </td>

                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {record.time_out
                                                        ? new Date(record.time_out).toLocaleTimeString('en-PH', {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })
                                                        : '—'}
                                                </td>

                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {record.total_hours !== null
                                                        ? `${Number(record.total_hours).toFixed(2)} hrs`
                                                        : '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex flex-row items-center gap-2 whitespace-nowrap">

                                                        <span className={`rounded-full border px-3 py-1 text-xs font-medium ${
                                                            record.attendance_status === 'Late'
                                                                ? 'border-amber-400/20 bg-amber-400/10 text-amber-300'
                                                                : record.attendance_status === 'On Time'
                                                                ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                                                                : 'border-slate-400/20 bg-slate-400/10 text-slate-300'
                                                        }`}>
                                                            {record.attendance_status}
                                                        </span>

                                                        <span className={`rounded-full border px-3 py-1 text-xs font-medium ${
                                                            record.work_status === 'On Break'
                                                                ? 'border-orange-400/20 bg-orange-400/10 text-orange-300'
                                                                : record.work_status === 'In Progress'
                                                                ? 'border-blue-400/20 bg-blue-400/10 text-blue-300'
                                                                : record.work_result === 'Overtime'
                                                                ? 'border-purple-400/20 bg-purple-400/10 text-purple-300'
                                                                : record.work_result === 'Undertime'
                                                                ? 'border-red-400/20 bg-red-400/10 text-red-300'
                                                                : record.work_result === 'Completed'
                                                                ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                                                                : 'border-slate-400/20 bg-slate-400/10 text-slate-300'
                                                        }`}>
                                                            {record.time_out
                                                                ? record.work_result
                                                                : record.work_status}
                                                        </span>

                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => setSelectedRecord(record)}
                                                        className="whitespace-nowrap rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xs font-medium text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                                                    >
                                                        View Details
                                                    </button>
                                                </td>

                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-400">
                            Showing {filteredRecords.length} of {records.length} attendance records
                        </div>

                    </div>

                    {/* Attendance Details Modal */}
                    {selectedRecord && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

                            {/* Matching Employee Details Modal Style */}
                            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-6 shadow-2xl sm:p-8">

                                {/* Modal Header */}
                                <div className="mb-7 flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                            ATTENDANCE RECORD
                                        </p>

                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            Attendance Details
                                        </h2>

                                        <p className="mt-1 text-sm text-[#C8D9E6]">
                                            {selectedRecord.first_name} {selectedRecord.last_name}
                                            {' · '}
                                            {selectedRecord.employee_code}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedRecord(null)}
                                        className="rounded-lg px-3 py-2 text-xl text-white/70 transition hover:bg-white/10 hover:text-white"
                                        aria-label="Close attendance details"
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* Attendance Information */}
                                <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">

                                    <div>
                                        <p className="text-xs text-[#A9DCEC]">Department</p>
                                        <p className="mt-1 text-sm text-white">
                                            {selectedRecord.department || '—'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#A9DCEC]">Position</p>
                                        <p className="mt-1 text-sm text-white">
                                            {selectedRecord.position || '—'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#A9DCEC]">Time In</p>
                                        <p className="mt-1 text-sm text-white">
                                            {selectedRecord.time_in
                                                ? new Date(selectedRecord.time_in).toLocaleString('en-PH')
                                                : '—'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#A9DCEC]">Time Out</p>
                                        <p className="mt-1 text-sm text-white">
                                            {selectedRecord.time_out
                                                ? new Date(selectedRecord.time_out).toLocaleString('en-PH')
                                                : 'Not yet timed out'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#A9DCEC]">Hours Worked</p>
                                        <p className="mt-1 text-sm text-white">
                                            {selectedRecord.total_hours !== null
                                                ? `${Number(selectedRecord.total_hours).toFixed(2)} hrs`
                                                : 'Not yet calculated'}
                                        </p>
                                    </div>

                                </div>

                                {/* Schedule & Status */}
                                <div className="mt-5">
                                    <h3 className="text-base font-semibold text-white">
                                        Schedule & Status
                                    </h3>

                                    <div className="mt-3 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Scheduled Start</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedRecord.schedule_start_time || '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Scheduled End</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedRecord.schedule_end_time || '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Attendance Status</p>
                                            <p className={`mt-1 text-sm font-semibold ${
                                                selectedRecord.attendance_status === 'Late'
                                                    ? 'text-amber-300'
                                                    : selectedRecord.attendance_status === 'On Time'
                                                    ? 'text-emerald-300'
                                                    : 'text-slate-300'
                                            }`}>
                                                {selectedRecord.attendance_status || '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Work Status</p>
                                            <p className={`mt-1 text-sm font-semibold ${
                                                (selectedRecord.time_out
                                                    ? selectedRecord.work_result
                                                    : selectedRecord.work_status) === 'Undertime'
                                                    ? 'text-red-300'
                                                    : (selectedRecord.time_out
                                                        ? selectedRecord.work_result
                                                        : selectedRecord.work_status) === 'Overtime'
                                                    ? 'text-purple-300'
                                                    : (selectedRecord.time_out
                                                        ? selectedRecord.work_result
                                                        : selectedRecord.work_status) === 'Completed'
                                                    ? 'text-emerald-300'
                                                    : (selectedRecord.time_out
                                                        ? selectedRecord.work_result
                                                        : selectedRecord.work_status) === 'In Progress'
                                                    ? 'text-blue-300'
                                                    : (selectedRecord.time_out
                                                        ? selectedRecord.work_result
                                                        : selectedRecord.work_status) === 'On Break'
                                                    ? 'text-orange-300'
                                                    : 'text-white'
                                            }`}>
                                                {selectedRecord.time_out
                                                    ? selectedRecord.work_result
                                                    : selectedRecord.work_status}
                                            </p>
                                        </div>

                                    </div>
                                </div>

                                {/* Break Records */}
                                <div className="mt-5">
                                    <h3 className="text-base font-semibold text-white">
                                        Break Records
                                    </h3>

                                    {selectedRecord.break_records?.length > 0 ? (
                                        <div className="mt-3 space-y-3">
                                            {selectedRecord.break_records.map((breakRecord, index) => (
                                                <div
                                                    key={breakRecord.break_id}
                                                    className="grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4"
                                                >
                                                    <div>
                                                        <p className="text-xs text-[#A9DCEC]">
                                                            Break {index + 1} · Break Out
                                                        </p>
                                                        <p className="mt-1 text-sm text-white">
                                                            {new Date(breakRecord.break_out).toLocaleString('en-PH')}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-[#A9DCEC]">
                                                            Break In
                                                        </p>
                                                        <p className="mt-1 text-sm text-white">
                                                            {breakRecord.break_in
                                                                ? new Date(breakRecord.break_in).toLocaleString('en-PH')
                                                                : 'Currently on break'}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-[#C8D9E6]">
                                            No break records for this shift.
                                        </p>
                                    )}
                                </div>

                                {/* Close Button */}
                                <div className="mt-6 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRecord(null)}
                                        className="rounded-xl bg-[#A9DCEC] px-5 py-2.5 text-sm font-semibold text-[#10283E] transition hover:bg-[#8bc9df]"
                                    >
                                        Close
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}

export default AdminAttendance;
