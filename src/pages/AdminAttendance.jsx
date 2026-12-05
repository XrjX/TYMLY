import API_BASE_URL from '../api';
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
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_BASE_URL}/api/admin/attendance`,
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

    const totalPages = Math.ceil(filteredRecords.length / pageSize);

    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedDate, statusFilter, pageSize]);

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
        <div className="tymly-page">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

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
                                    <rect x="3" y="5" width="18" height="16" rx="2" />
                                    <path d="M16 3v4M8 3v4M3 10h18" />
                                    <path d="m9 15 2 2 4-4" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>

                                <p className="tymly-dashboard-brand-label">
                                    ATTENDANCE MANAGEMENT
                                </p>
                            </div>

                        </div>

                        <div className="tymly-dashboard-portal">
                            <span className="tymly-dashboard-portal-dot" />
                            <span className="tymly-dashboard-portal-text">
                                ADMIN PORTAL
                            </span>
                        </div>

                    </header>

                    {/* ATTENDANCE SECTION */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">
                            ADMINISTRATOR / ATTENDANCE
                        </p>

                        <h2 className="tymly-page-title">
                            Attendance Management
                        </h2>

                        <p className="tymly-page-description">
                            Monitor employee attendance, working hours, and shift completion.
                        </p>

                        <div className="tymly-title-accent" />

                    </section>

                    {/* Statistics */}
                    <div className="tymly-dashboard-stat-grid">

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Records</p>
                                    <h2 className="tymly-stat-card-value">{totalRecords}</h2>
                                    <p className="tymly-stat-card-description">
                                        All attendance records
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Present Today</p>
                                    <h2 className="tymly-stat-card-value">{presentToday}</h2>
                                    <p className="tymly-stat-card-description">
                                        Employees with a time-in record today
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Incomplete Shifts</p>
                                    <h2 className="tymly-stat-card-value">{incompleteShifts}</h2>
                                    <p className="tymly-stat-card-description">
                                        Employees who have not timed out
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Attendance Records and Filters */}
                    <div className="tymly-glass-card mt-8 sm:p-7">

                        {/* Panel Heading */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="tymly-section-title">
                                    Attendance Records
                                </h2>
                                <p className="tymly-section-description">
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
                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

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
                                    className="tymly-input w-full !pl-11"
                                />
                            </div>

                            {/* WORK DATE FILTER */}
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                aria-label="Filter by work date"
                                className="tymly-input w-full"
                            />

                            {/* SHIFT STATUS FILTER */}
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                aria-label="Filter by shift status"
                                className="tymly-select w-full"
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
                    <div className="tymly-glass-card mt-6 !p-0">

                        <div className="tymly-dashboard-table-wrapper">
                            <table className="tymly-dashboard-table min-w-[1100px]">
                                <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                   <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
                                        <th className="px-5 py-7">Employee</th>
                                        <th className="px-5 py-7">Department</th>
                                        <th className="px-5 py-7">Work Date</th>
                                        <th className="px-5 py-7">Time In</th>
                                        <th className="px-5 py-7">Time Out</th>
                                        <th className="px-5 py-7">Hours Worked</th>
                                        <th className="px-5 py-7">Attendance / Work Status</th>
                                        <th className="px-5 py-7">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="!whitespace-normal">
                                                <div className="tymly-loading-container">
                                                    <div className="tymly-loading-spinner" />
                                                    <p className="tymly-loading-text">
                                                        Loading attendance records...
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="8" className="tymly-dashboard-message !text-red-300">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="tymly-dashboard-message">
                                                No attendance records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedRecords.map((record) => (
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

                        <div className="tymly-pagination">
                            <div className="tymly-pagination-summary">
                                Showing {filteredRecords.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
                                {'–'}
                                {Math.min(currentPage * pageSize, filteredRecords.length)}
                                {' of '}
                                {filteredRecords.length} attendance records
                            </div>

                            <div className="tymly-pagination-controls">

                                <div className="tymly-pagination-page-size">
                                    <label
                                        htmlFor="attendance-page-size"
                                        className="tymly-pagination-label"
                                    >
                                        Rows per page
                                    </label>

                                    <select
                                        id="attendance-page-size"
                                        value={pageSize}
                                        onChange={(e) => setPageSize(Number(e.target.value))}
                                        className="tymly-select !w-auto !py-2"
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
                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        aria-label="Close attendance details"
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* Attendance Information */}
                                <div className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-2">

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
                                        className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105"
                                    >
                                        Close
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <footer className="tymly-dashboard-footer mt-9">
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default AdminAttendance;
