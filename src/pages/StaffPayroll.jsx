import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';
import { jsPDF } from 'jspdf';

function StaffPayroll() {
    const [payrollRecords, setPayrollRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedPayroll, setSelectedPayroll] = useState(null);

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
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPayroll();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return '—';

        const date = new Date(dateString);
        return date.toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP'
        }).format(Number(amount || 0));
    };

    const formatPDFCurrency = (amount) => {
        return `PHP ${Number(amount || 0).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const downloadPayslip = (record) => {
        const doc = new jsPDF();

        const employeeName = `${record.first_name} ${record.last_name}`;
        const payrollPeriod = `${formatDate(record.period_start)} - ${formatDate(record.period_end)}`;

        // Header
        doc.setFillColor(16, 40, 62);
        doc.rect(0, 0, 210, 42, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('TYMLY', 20, 20);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('TIME. PEOPLE. PAYROLL.', 20, 28);

        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('PAYSLIP', 190, 23, { align: 'right' });

        // Employee Information
        doc.setTextColor(40, 55, 70);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('EMPLOYEE INFORMATION', 20, 58);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        doc.text(`Employee Name: ${employeeName}`, 20, 68);
        doc.text(`Employee ID: ${record.employee_code || '—'}`, 20, 76);
        doc.text(`Department: ${record.department || '—'}`, 20, 84);
        doc.text(`Position: ${record.position || '—'}`, 20, 92);

        // Payroll Details
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('PAYROLL DETAILS', 20, 110);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        doc.text(`Payroll Period: ${payrollPeriod}`, 20, 120);
        doc.text(`Total Hours: ${Number(record.total_hours).toFixed(2)} hrs`, 20, 130);
        doc.text(`Hourly Rate: ${formatPDFCurrency(record.hourly_rate)}`, 20, 140);

        // Earnings
        doc.setDrawColor(190, 205, 215);
        doc.line(20, 153, 190, 153);

        doc.setFont('helvetica', 'bold');
        doc.text('EARNINGS', 20, 164);
        doc.text('AMOUNT', 190, 164, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.text('Regular Earnings', 20, 177);
        doc.text(formatPDFCurrency(record.gross_pay), 190, 177, { align: 'right' });

        doc.line(20, 186, 190, 186);

        // Gross Pay
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('TOTAL GROSS PAY', 20, 201);
        doc.text(formatPDFCurrency(record.gross_pay), 190, 201, { align: 'right' });

        // Footer
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(120, 130, 140);
        doc.text(`Generated: ${formatDate(record.generated_at)}`, 20, 225);
        doc.text('This is a system-generated payslip from TYMLY.', 20, 235);

        doc.save(`TYMLY_Payslip_${record.payroll_id}.pdf`);
    };

    const totalHours = payrollRecords.reduce(
        (sum, record) => sum + Number(record.total_hours || 0),
        0
    );

    const totalGrossPay = payrollRecords.reduce(
        (sum, record) => sum + Number(record.gross_pay || 0),
        0
    );

    return (
        <div className="tymly-page">
            <DashboardBackground />
            <DashboardSidebar role="staff" />

            <main className="tymly-main relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden">
                <div className="tymly-page-container min-w-0">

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
                                STAFF PORTAL
                            </span>
                        </div>

                    </header>

                    {/* PAYROLL SECTION */}
                    <section className="tymly-page-intro">

                        <p className="tymly-eyebrow">
                            STAFF / PAYROLL
                        </p>

                        <h2 className="tymly-page-title">
                            My Payroll
                        </h2>

                        <p className="tymly-page-description">
                            View your payroll records, review your earnings, and download your payslips.
                        </p>

                        <div className="tymly-title-accent" />

                    </section>

                    {/* SUMMARY CARDS */}
                    <div className="tymly-dashboard-stat-grid">

                        <div className="tymly-glass-card min-w-0">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Payroll Records</p>
                                    <h2 className="tymly-stat-card-value">
                                        {payrollRecords.length}
                                    </h2>
                                    <p className="tymly-stat-card-description">
                                        Your generated payroll records
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card min-w-0">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Hours</p>
                                    <h2 className="tymly-stat-card-value">
                                        {totalHours.toFixed(2)}
                                    </h2>
                                    <p className="tymly-stat-card-description">
                                        Recorded working hours
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card min-w-0">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Gross Pay</p>
                                    <h2 className="tymly-stat-card-value">
                                        {formatCurrency(totalGrossPay)}
                                    </h2>
                                    <p className="tymly-stat-card-description">
                                        Combined gross earnings
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Payroll Records */}
                    <section className="tymly-glass-card mt-6 min-w-0 !p-0 sm:mt-8">

                        <div className="p-4 sm:p-6">
                            <h2 className="tymly-section-title">Payroll History</h2>
                            <p className="tymly-section-description">Your generated payroll records.</p>
                        </div>

                        {loading ? (
                            <div className="tymly-loading-container">
                                <div className="tymly-loading-spinner" />
                                <p className="tymly-loading-text">
                                    Loading payroll records...
                                </p>
                            </div>
                        ) : error ? (
                            <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
                                {error}
                            </div>
                        ) : payrollRecords.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-white font-medium">
                                    No payroll records yet.
                                </p>
                                <p className="text-sm text-white/50 mt-2">
                                    Your generated payslips will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="tymly-dashboard-table-wrapper min-w-0">
                                <table className="tymly-dashboard-table min-w-[900px]">
                                    <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                        <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
                                            <th className="px-5 py-7">Payroll Period</th>
                                            <th className="px-5 py-7">Total Hours</th>
                                            <th className="px-5 py-7">Hourly Rate</th>
                                            <th className="px-5 py-7">Gross Pay</th>
                                            <th className="px-5 py-7">Generated</th>
                                            <th className="px-5 py-7 text-center">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {payrollRecords.map((record) => (
                                            <tr
                                                key={record.payroll_id}
                                                className="text-sm text-slate-200 transition hover:bg-white/[0.03]"
                                            >
                                                <td className="px-5 py-5 font-medium text-white">
                                                    {formatDate(record.period_start)}
                                                    <span className="text-white/40 mx-2">—</span>
                                                    {formatDate(record.period_end)}
                                                </td>

                                                <td className="px-5 py-5">
                                                    {Number(record.total_hours).toFixed(2)} hrs
                                                </td>

                                                <td className="px-5 py-5">
                                                    {formatPDFCurrency(record.hourly_rate)}
                                                </td>

                                                <td className="px-5 py-5 font-semibold text-[#A9DCEC]">
                                                    {formatPDFCurrency(record.gross_pay)}
                                                </td>

                                                <td className="px-5 py-5 text-white/50"
>
                                                    {formatDate(record.generated_at)}
                                                </td>

                                                <td className="px-5 py-5 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedPayroll(record)}
                                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-4 py-2 text-xs font-semibold text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20"
                                                    >
                                                        View Payslip
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </section>

                    {/* Payslip Modal */}
                    {selectedPayroll && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                            <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8">

                                <div className="mb-7 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                            TYMLY / EMPLOYEE PORTAL
                                        </p>
                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            Payslip
                                        </h2>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedPayroll(null)}
                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        aria-label="Close payslip details"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="mt-5 space-y-4 text-sm">
                                    <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
                                        <p className="text-xs uppercase tracking-widest text-white/40">
                                            Employee Information
                                        </p>

                                        <h3 className="mt-2 text-lg font-bold text-white">
                                            {selectedPayroll.first_name} {selectedPayroll.last_name}
                                        </h3>

                                        <p className="mt-1 text-sm text-white/60">
                                            {selectedPayroll.employee_code}
                                        </p>

                                        <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                                            <div>
                                                <p className="text-xs text-white/40">Department</p>
                                                <p className="mt-1 text-sm text-white">
                                                    {selectedPayroll.department || '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-white/40">Position</p>
                                                <p className="mt-1 text-sm text-white">
                                                    {selectedPayroll.position || '—'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-white/50">Payroll Period</p>
                                        <p className="mt-1 font-semibold text-white">
                                            {formatDate(selectedPayroll.period_start)} — {formatDate(selectedPayroll.period_end)}
                                        </p>
                                    </div>

                                    <div className="flex justify-between border-b border-white/10 pb-3">
                                        <span className="text-white/60">Total Hours</span>
                                        <span className="font-medium text-white">
                                            {Number(selectedPayroll.total_hours).toFixed(2)} hrs
                                        </span>
                                    </div>

                                    <div className="flex justify-between border-b border-white/10 pb-3">
                                        <span className="text-white/60">Hourly Rate</span>
                                        <span className="font-medium text-white">
                                            {formatCurrency(selectedPayroll.hourly_rate)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between border-b border-white/10 pb-3">
                                        <span className="text-white/60">Gross Pay</span>
                                        <span className="font-bold text-[#A9DCEC]">
                                            {formatCurrency(selectedPayroll.gross_pay)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-white/60">Generated Date</span>
                                        <span className="text-white">
                                            {formatDate(selectedPayroll.generated_at)}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center">
                                    <p className="text-xs uppercase tracking-widest text-white/50">
                                        Total Gross Pay
                                    </p>
                                    <p className="mt-2 break-words text-2xl font-bold text-[#A9DCEC] sm:text-3xl">
                                        {formatCurrency(selectedPayroll.gross_pay)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => downloadPayslip(selectedPayroll)}
                                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-3 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>

                                    Download Payslip PDF
                                </button>

                            </div>
                        </div>
                    )}
                    <footer className="tymly-dashboard-footer mt-9">
                        TYMLY · Time. People. Payroll.
                    </footer>
                </div>
            </main>
        </div>
    );
}

export default StaffPayroll;
