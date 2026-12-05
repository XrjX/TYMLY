import API_BASE_URL from '../api';
import { useEffect, useMemo, useState } from 'react';

import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';

function AdminPayroll() {
    const [payrollRecords, setPayrollRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [suspiciousRecords, setSuspiciousRecords] = useState([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [periodStart, setPeriodStart] = useState('');
    const [periodEnd, setPeriodEnd] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Fetch payroll records
    const fetchPayrollRecords = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `${API_BASE_URL}/api/admin/payroll`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to load payroll records.'
                );
            }

            setPayrollRecords(data.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Generate payroll
    const handleGeneratePayroll = async () => {
        if (!periodStart || !periodEnd) {
            setError('Please select both payroll period dates.');
            return;
        }

        if (periodStart > periodEnd) {
            setError('The start date cannot be later than the end date.');
            return;
        }

        try {
            setGenerating(true);
            setError('');
            setSuccessMessage('');
            setSuspiciousRecords([]);

            const response = await fetch(
                `${API_BASE_URL}/api/admin/payroll/generate`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                    body: JSON.stringify({
                        period_start: periodStart,
                        period_end: periodEnd,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (Array.isArray(data.data)) {
                    setSuspiciousRecords(data.data);
                }

                throw new Error(
                    data.message || 'Failed to generate payroll.'
                );
            }

            setSuccessMessage(
                data.message || 'Payroll generated successfully.'
            );

            setPeriodStart('');
            setPeriodEnd('');

            await fetchPayrollRecords();

        } catch (err) {
            setError(err.message);
        } finally {
            setGenerating(false);
        }
    };

    useEffect(() => {
        fetchPayrollRecords();
    }, []);

    // Format database dates without timezone shifting
    const formatDate = (date) => {
        if (!date) return '—';

        const [year, month, day] = date.toString().slice(0, 10).split('-');

        return new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        ).toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Format Philippine peso
    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        });
    };

    // Search payroll records
    const filteredRecords = useMemo(() => {
        const search = searchTerm.toLowerCase();

        return payrollRecords.filter((record) => {
            const employeeName =
                `${record.first_name || ''} ${record.last_name || ''}`
                    .toLowerCase();

            const employeeCode =
                (record.employee_code || '').toLowerCase();

            return (
                employeeName.includes(search) ||
                employeeCode.includes(search)
            );
        });
    }, [payrollRecords, searchTerm]);

    // Reset pagination when search or page size changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, pageSize]);

    // Pagination calculations
    const totalPages = Math.max(
        1,
        Math.ceil(filteredRecords.length / pageSize)
    );

    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const startRecord = filteredRecords.length === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endRecord = Math.min(
        currentPage * pageSize,
        filteredRecords.length
    );

    // Summary calculations
    const totalEmployees = payrollRecords.length;

    const totalHours = payrollRecords.reduce(
        (total, record) => total + Number(record.total_hours || 0),
        0
    );

    const totalGrossPay = payrollRecords.reduce(
        (total, record) => total + Number(record.gross_pay || 0),
        0
    );

    const totalPayrollPeriods = new Set(
        payrollRecords.map(
            (record) =>
                `${record.period_start}-${record.period_end}`
        )
    ).size;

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
                                    <rect x="5" y="2" width="14" height="20" rx="2" />
                                    <path d="M8 6h8M8 11h2m4 0h2M8 15h2m4 0h2M8 19h2m4 0h2" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>

                                <p className="tymly-dashboard-brand-label">
                                    PAYROLL MANAGEMENT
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

                    {/* PAYROLL SECTION */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">
                            ADMINISTRATOR / PAYROLL
                        </p>

                        <h2 className="tymly-page-title">
                            Payroll Management
                        </h2>

                        <p className="tymly-page-description">
                            Generate employee payroll, review gross earnings, and monitor payroll records.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* Summary Cards */}
                    <div className="tymly-dashboard-stat-grid tymly-leave-stat-grid">

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Employees</p>
                                    <h2 className="tymly-stat-card-value">{totalEmployees}</h2>
                                    <p className="tymly-stat-card-description">
                                        Employees with payroll records
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Hours</p>
                                    <h2 className="tymly-stat-card-value">{totalHours.toFixed(2)}</h2>
                                    <p className="tymly-stat-card-description">
                                        Recorded working hours
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Gross Pay</p>
                                    <h2 className="tymly-stat-card-value">{formatCurrency(totalGrossPay)}</h2>
                                    <p className="tymly-stat-card-description">
                                        Combined employee earnings
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Payroll Periods</p>
                                    <h2 className="tymly-stat-card-value">{totalPayrollPeriods}</h2>
                                    <p className="tymly-stat-card-description">
                                        Generated payroll periods
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* GENERATE PAYROLL PANEL */}
                    <div className="tymly-glass-card mt-6 !p-4 sm:mt-8 sm:!p-7">

                        {/* PANEL HEADING */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="tymly-section-title">
                                    Generate Payroll
                                </h2>
                                <p className="tymly-section-description">
                                    Select a payroll period to calculate employee earnings.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <div>
                                <label
                                    htmlFor="periodStart"
                                    className="mb-2 block text-sm font-semibold text-white/80"
                                >
                                    Period Start
                                </label>

                                <input
                                    id="periodStart"
                                    type="date"
                                    value={periodStart}
                                    onChange={(e) => setPeriodStart(e.target.value)}
                                   className="tymly-input w-full"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="periodEnd"
                                    className="mb-2 block text-sm font-semibold text-white/80"
                                >
                                    Period End
                                </label>

                                <input
                                    id="periodEnd"
                                    type="date"
                                    min={periodStart || undefined}
                                    value={periodEnd}
                                    onChange={(e) => setPeriodEnd(e.target.value)}
                                    className="tymly-input w-full"
                                />
                            </div>

                        </div>

                        <div className="mt-5 flex justify-stretch sm:justify-end">

                            <button
                                type="button"
                                onClick={handleGeneratePayroll}
                                disabled={generating || loading}
                                className="w-full sm:w-auto rounded-xl border border-[#A9DCEC]/50 bg-gradient-to-r from-white via-[#E8FAFF] to-[#A9DCEC] px-7 py-3 text-sm font-bold text-[#123B53] shadow-[0_4px_18px_rgba(169,220,236,0.16)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_22px_rgba(169,220,236,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {generating ? 'Generating...' : 'Generate Payroll'}
                            </button>

                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="mt-5 rounded-xl border border-red-400/25 bg-red-400/10 p-4 text-sm text-red-300">
                                {error}
                            </div>
                        )}

                        {/* Success Message */}
                        {successMessage && (
                            <div className="mt-5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm text-emerald-300">
                                {successMessage}
                            </div>
                        )}

                        {/* Suspicious Attendance Warning */}
                        {suspiciousRecords.length > 0 && (
                            <div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">

                                <h3 className="font-bold text-amber-300">
                                    Attendance Records Need Review
                                </h3>

                                <p className="mt-1 text-xs leading-relaxed text-amber-100/70">
                                    Payroll generation was stopped because the
                                    following attendance records exceed 12 hours.
                                    Please review them before generating payroll.
                                </p>

                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full min-w-[500px] text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-amber-300/20 text-xs text-amber-200/70">
                                                <th className="px-3 py-3">Employee</th>
                                                <th className="px-3 py-3">Attendance ID</th>
                                                <th className="px-3 py-3">Work Date</th>
                                                <th className="px-3 py-3">Total Hours</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-amber-300/10">
                                            {suspiciousRecords.map((record) => (
                                                <tr
                                                    key={record.attendance_id}
                                                    className="text-amber-100"
                                                >
                                                    <td className="px-3 py-3">
                                                        {record.employee_name}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        {record.attendance_id}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        {formatDate(record.work_date)}
                                                    </td>
                                                    <td className="px-3 py-3 font-bold">
                                                        {Number(record.total_hours).toFixed(2)} hrs
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                    </div>

                    {/* Payroll Records */}
                    <section className="tymly-glass-card mt-6 !p-0">

                        <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-6">

                            <div>
                                <h2 className="tymly-section-title">
                                    Payroll Records
                                </h2>
                                <p className="tymly-section-description">
                                    View all previously generated employee payroll.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={fetchPayrollRecords}
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#A9DCEC]/40 bg-white/[0.12] px-4 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition hover:border-[#A9DCEC]/70 hover:bg-white/[0.20] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                <svg
                                    width="17"
                                    height="17"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                >
                                    <path d="M20 7v5h-5M4 17v-5h5" />
                                    <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2" />
                                </svg>
                                {loading ? 'Refreshing...' : 'Refresh Records'}
                            </button>

                        </div>

                        {/* Search */}
                        <div className="px-4 pb-4 sm:px-6 sm:pb-5">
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
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search employee name or code..."
                                    aria-label="Search payroll records"
                                    className="tymly-input w-full min-w-0 !pl-11"
                                />
                            </div>
                        </div>

                        {/* Payroll Table */}
                        <div className="tymly-dashboard-table-wrapper">
                            <table className="tymly-dashboard-table min-w-[1100px]">

                                <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                    <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
                                        <th className="px-5 py-7">Employee</th>
                                        <th className="px-5 py-7">Department</th>
                                        <th className="px-5 py-7">Payroll Period</th>
                                        <th className="px-5 py-7">Total Hours</th>
                                        <th className="px-5 py-7">Hourly Rate</th>
                                        <th className="px-5 py-7">Gross Pay</th>
                                        <th className="px-5 py-7">Generated</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">

                                    {loading ? (
                                        <tr>
                                            <td colSpan="7" className="!whitespace-normal">
                                                <div className="tymly-loading-container">
                                                    <div className="tymly-loading-spinner" />
                                                    <p className="tymly-loading-text">
                                                        Loading payroll records...
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : error && payrollRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="tymly-dashboard-message !text-red-300">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                           <td colSpan="7" className="tymly-dashboard-message">
                                                No payroll records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedRecords.map((record) => (
                                            <tr
                                                key={record.payroll_id}
                                                className="text-sm text-slate-200 transition hover:bg-white/[0.03]"
                                            >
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

                                                <td className="whitespace-nowrap px-5 py-4">
                                                    {formatDate(record.period_start)}
                                                    <span className="mx-1 text-slate-500">–</span>
                                                    {formatDate(record.period_end)}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4">
                                                    {Number(record.total_hours).toFixed(2)} hrs
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4">
                                                    {formatCurrency(record.hourly_rate)}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 font-semibold text-emerald-300">
                                                    {formatCurrency(record.gross_pay)}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400">
                                                    {formatDate(record.generated_at)}
                                                </td>
                                            </tr>
                                        ))
                                    )}

                                </tbody>
                            </table>
                        </div>

                        <div className="tymly-pagination">

                            <div className="tymly-pagination-summary">
                                Showing {startRecord}–{endRecord} of {filteredRecords.length} payroll records
                            </div>

                            <div className="tymly-pagination-controls">

                                <div className="tymly-pagination-page-size">
                                    <label className="tymly-pagination-label">
                                        Rows per page
                                    </label>

                                    <select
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
                                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                        disabled={currentPage === 1}
                                        className="tymly-pagination-button"
                                    >
                                        Previous
                                    </button>

                                    <span className="tymly-pagination-current">
                                        Page {currentPage} of {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                        disabled={currentPage === totalPages}
                                        className="tymly-pagination-button"
                                    >
                                        Next
                                    </button>

                                </div>

                            </div>

                        </div>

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

export default AdminPayroll;
