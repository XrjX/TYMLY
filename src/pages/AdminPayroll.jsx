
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

    // Fetch payroll records
    const fetchPayrollRecords = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                'http://localhost:5001/api/admin/payroll',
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
                'http://localhost:5001/api/admin/payroll/generate',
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
        <div className="relative flex min-h-screen bg-[#10283E]">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden px-4 py-8 sm:px-8 lg:px-10">
                <div className="relative z-10 mx-auto max-w-7xl">

                    {/* Page Header */}
                    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/[0.09] px-5 py-5 shadow-[0_12px_35px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl">
                        <div>
                            <p className="text-[10px] font-bold tracking-[0.22em] text-[#A9DCEC]">
                                TYMLY / ADMINISTRATION
                            </p>

                            <h1 className="mt-2 text-xl font-extrabold tracking-wide text-white sm:text-2xl">
                                Payroll Management
                            </h1>

                            <p className="mt-1 text-xs text-white/60">
                                Generate and manage employee payroll records.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-3 backdrop-blur-xl">
                            <span className="h-2 w-2 rounded-full bg-[#A9DCEC] shadow-[0_0_10px_rgba(169,220,236,0.9)]" />
                            <span className="text-xs font-semibold tracking-wide text-[#C8D9E6]">
                                ADMIN PORTAL
                            </span>
                        </div>
                    </header>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">
                                Payroll Records
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-white">
                                {totalEmployees}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Generated employee records
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">
                                Payroll Periods
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-[#A9DCEC]">
                                {totalPayrollPeriods}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Unique generated periods
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">
                                Total Hours
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-emerald-300">
                                {totalHours.toFixed(2)}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Recorded working hours
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl">
                            <p className="text-sm text-slate-300">
                                Total Gross Payroll
                            </p>
                            <h2 className="mt-2 text-2xl font-bold text-amber-300">
                                {formatCurrency(totalGrossPay)}
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Total generated gross pay
                            </p>
                        </div>

                    </div>

                    {/* Generate Payroll Panel */}
                    <section className="mt-8 rounded-2xl border border-white/25 bg-gradient-to-br from-white/[0.15] via-white/[0.09] to-white/[0.05] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-2xl sm:p-7">

                        <div>
                            <h2 className="text-xl font-bold text-white">
                                Generate Payroll
                            </h2>
                            <p className="mt-1 text-sm text-white/60">
                                Select a payroll period to calculate employee gross pay.
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">

                            <div>
                                <label
                                    htmlFor="periodStart"
                                    className="mb-2 block text-xs font-semibold text-[#A9DCEC]"
                                >
                                    Period Start
                                </label>

                                <input
                                    id="periodStart"
                                    type="date"
                                    value={periodStart}
                                    onChange={(e) => setPeriodStart(e.target.value)}
                                    className="w-full rounded-xl border border-white/25 bg-[#17445D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="periodEnd"
                                    className="mb-2 block text-xs font-semibold text-[#A9DCEC]"
                                >
                                    Period End
                                </label>

                                <input
                                    id="periodEnd"
                                    type="date"
                                    min={periodStart || undefined}
                                    value={periodEnd}
                                    onChange={(e) => setPeriodEnd(e.target.value)}
                                    className="w-full rounded-xl border border-white/25 bg-[#17445D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                                />
                            </div>

                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                            <p className="max-w-xl text-xs leading-relaxed text-white/50">
                                Gross pay is calculated using total completed
                                attendance hours multiplied by the employee's
                                hourly rate.
                            </p>

                            <button
                                type="button"
                                onClick={handleGeneratePayroll}
                                disabled={generating || loading}
                                className="rounded-xl border border-white/40 bg-gradient-to-r from-white via-[#E8FAFF] to-[#A9DCEC] px-6 py-3 text-sm font-bold text-[#123B53] shadow-[0_5px_20px_rgba(169,220,236,0.20)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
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

                    </section>

                    {/* Payroll Records */}
                    <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">

                        <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">

                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Payroll Records
                                </h2>
                                <p className="mt-1 text-sm text-white/60">
                                    View all previously generated employee payroll.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={fetchPayrollRecords}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/[0.12] px-4 py-3 text-sm font-semibold text-white transition hover:border-[#A9DCEC]/60 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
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
                        <div className="px-5 pb-5 sm:px-6">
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
                                    className="w-full rounded-xl border border-white/25 bg-[#102D42]/50 py-3 pl-11 pr-4 text-sm text-white outline-none backdrop-blur-xl placeholder:text-white/45 transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                                />
                            </div>
                        </div>

                        {/* Payroll Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1050px] text-left">

                                <thead className="border-y border-white/10 bg-white/[0.04]">
                                    <tr className="text-xs uppercase tracking-wider text-slate-400">
                                        <th className="px-5 py-4">Employee</th>
                                        <th className="px-5 py-4">Department</th>
                                        <th className="px-5 py-4">Payroll Period</th>
                                        <th className="px-5 py-4">Total Hours</th>
                                        <th className="px-5 py-4">Hourly Rate</th>
                                        <th className="px-5 py-4">Gross Pay</th>
                                        <th className="px-5 py-4">Generated</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">

                                    {loading ? (
                                        <tr>
                                            <td colSpan="7" className="px-5 py-10 text-center text-sm text-slate-400">
                                                Loading payroll records...
                                            </td>
                                        </tr>
                                    ) : error && payrollRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="px-5 py-10 text-center text-sm text-red-300">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="px-5 py-10 text-center text-sm text-slate-400">
                                                No payroll records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRecords.map((record) => (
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

                        <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-400">
                            Showing {filteredRecords.length} of {payrollRecords.length} payroll records
                        </div>

                    </section>

                </div>
            </main>
        </div>
    );
}

export default AdminPayroll;
