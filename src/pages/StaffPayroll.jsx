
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
                const response = await fetch('http://localhost:5001/api/staff/payroll', {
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
        <div className="relative flex min-h-screen bg-[#10283E]">
            <DashboardBackground />

            <DashboardSidebar role="staff" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden px-4 py-8 sm:px-8 lg:px-10">
                <div className="relative z-10 mx-auto max-w-7xl space-y-6">
                            {/* Page Header */}
                            <div>
                                <p className="text-xs font-semibold tracking-[0.3em] text-[#A9DCEC]">
                                    TYMLY / EMPLOYEE PORTAL
                                </p>

                                <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
                                    <div>
                                        <h1 className="text-3xl font-bold text-white">
                                            My Payroll
                                        </h1>
                                        <p className="text-sm text-white/60 mt-1">
                                            View your payroll records and payslips.
                                        </p>
                                    </div>

                                    <span className="text-xs font-semibold tracking-widest text-[#A9DCEC] border border-white/15 rounded-full px-4 py-2">
                                        STAFF PORTAL
                                    </span>
                                </div>
                            </div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                                <div className="rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-xl p-5">
                                    <p className="text-sm text-white/60">Payroll Records</p>
                                    <p className="text-3xl font-bold text-white mt-2">
                                        {payrollRecords.length}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-xl p-5">
                                    <p className="text-sm text-white/60">Total Hours</p>
                                    <p className="text-3xl font-bold text-white mt-2">
                                        {totalHours.toFixed(2)}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-xl p-5">
                                    <p className="text-sm text-white/60">Total Gross Pay</p>
                                    <p className="text-3xl font-bold text-[#A9DCEC] mt-2">
                                        {formatCurrency(totalGrossPay)}
                                    </p>
                                </div>

                            </div>

                            {/* Payroll Records */}
                            <section className="rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-xl p-5 sm:p-6">

                                <div className="mb-5">
                                    <h2 className="text-lg font-semibold text-white">
                                        Payroll History
                                    </h2>
                                    <p className="text-sm text-white/50 mt-1">
                                        Your generated payroll records.
                                    </p>
                                </div>

                                {loading ? (
                                    <div className="text-center py-12 text-white/60">
                                        Loading payroll records...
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
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[700px] text-left">
                                            <thead>
                                                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50">
                                                    <th className="px-4 py-4">Payroll Period</th>
                                                    <th className="px-4 py-4">Total Hours</th>
                                                    <th className="px-4 py-4">Hourly Rate</th>
                                                    <th className="px-4 py-4">Gross Pay</th>
                                                    <th className="px-4 py-4">Generated</th>
                                                    <th className="px-4 py-4 text-center">Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {payrollRecords.map((record) => (
                                                    <tr
                                                        key={record.payroll_id}
                                                        className="border-b border-white/[0.06] text-sm text-white/80 hover:bg-white/[0.04]"
                                                    >
                                                        <td className="px-4 py-4 font-medium text-white">
                                                            {formatDate(record.period_start)}
                                                            <span className="text-white/40 mx-2">—</span>
                                                            {formatDate(record.period_end)}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            {Number(record.total_hours).toFixed(2)} hrs
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            {formatPDFCurrency(record.hourly_rate)}
                                                        </td>

                                                        <td className="px-4 py-4 font-semibold text-[#A9DCEC]">
                                                            {formatPDFCurrency(record.gross_pay)}
                                                        </td>

                                                        <td className="px-4 py-4 text-white/50">
                                                            {formatDate(record.generated_at)}
                                                        </td>

                                                        <td className="px-4 py-4 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedPayroll(record)}
                                                                className="rounded-lg border border-[#A9DCEC]/30 bg-[#A9DCEC]/10 px-4 py-2 text-xs font-semibold text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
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
                                    <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#15364F] p-6 shadow-2xl">

                                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                            <div>
                                                <p className="text-xs font-semibold tracking-[0.25em] text-[#A9DCEC]">
                                                    TYMLY / EMPLOYEE PORTAL
                                                </p>
                                                <h2 className="mt-2 text-2xl font-bold text-white">
                                                    Payslip
                                                </h2>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setSelectedPayroll(null)}
                                                className="rounded-lg bg-[#A9DCEC]/15 px-3 py-2 text-sm text-[#A9DCEC] hover:bg-[#A9DCEC]/25"
                                            >
                                                Close
                                            </button>
                                        </div>

                                        <div className="space-y-4 py-5 text-sm">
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

                                                <div className="mt-3 grid grid-cols-2 gap-3">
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

                                        <div className="rounded-xl border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 p-4 text-center">
                                            <p className="text-xs uppercase tracking-widest text-white/50">
                                                Total Gross Pay
                                            </p>
                                            <p className="mt-2 text-3xl font-bold text-[#A9DCEC]">
                                                {formatCurrency(selectedPayroll.gross_pay)}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => downloadPayslip(selectedPayroll)}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC]/20 to-white/10 px-5 py-3 font-semibold text-[#DDF7FF] transition hover:from-[#A9DCEC]/30 hover:to-white/15"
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
                </div>
            </main>
        </div>
    );
}

export default StaffPayroll;
