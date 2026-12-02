
import { useEffect, useState } from 'react';
import ExcelJS from 'exceljs';
import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';

function AdminReports() {
    const getCurrentMonth = () => {
        const today = new Date();
        return {
            start: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`,
            end: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()).padStart(2, '0')}`,
        };
    };

    const initialPeriod = getCurrentMonth();

    const [startDate, setStartDate] = useState(initialPeriod.start);
    const [endDate, setEndDate] = useState(initialPeriod.end);

    const [summary, setSummary] = useState(null);
    const [attendance, setAttendance] = useState(null);
    const [leave, setLeave] = useState(null);
    const [payroll, setPayroll] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const formatCurrency = (amount) =>
        Number(amount || 0).toLocaleString('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        });

    const formatHours = (hours) =>
        `${Number(hours || 0).toFixed(2)} hrs`;

    const fetchReports = async () => {
        try {
            if (!startDate || !endDate) {
                setError('Please select both report dates.');
                return;
            }

            if (startDate > endDate) {
                setError('Start date cannot be later than end date.');
                return;
            }

            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');

            const query = `start_date=${startDate}&end_date=${endDate}`;

            const endpoints = [
                `/api/admin/reports/summary?${query}`,
                `/api/admin/reports/attendance?${query}`,
                `/api/admin/reports/leave?${query}`,
                `/api/admin/reports/payroll?${query}`,
            ];

            const responses = await Promise.all(
                endpoints.map((endpoint) =>
                    fetch(`http://localhost:5001${endpoint}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    })
                )
            );

            const results = await Promise.all(
                responses.map((response) => response.json())
            );

            const failedIndex = responses.findIndex(
                (response) => !response.ok
            );

            if (failedIndex !== -1) {
                throw new Error(
                    results[failedIndex].message ||
                    'Failed to generate reports.'
                );
            }

            setSummary(results[0].data);
            setAttendance(results[1].data);
            setLeave(results[2].data);
            setPayroll(results[3].data);

        } catch (error) {
            setError(error.message || 'Something went wrong while loading reports.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    
    const exportExcel = async () => {
        if (!summary || !attendance || !leave || !payroll) {
            return;
        }

        const workbook = new ExcelJS.Workbook();

        workbook.creator = 'TYMLY';
        workbook.subject = 'Employee Timekeeping and Payroll Reports';
        workbook.title = 'TYMLY Reports';
        workbook.created = new Date();

        const headerFill = '17445D';
        const titleFill = '10283E';
        const accentFill = 'DDF3FA';

        const styleSheet = (worksheet, title, headers) => {
            worksheet.mergeCells(1, 1, 1, headers.length);

            const titleCell = worksheet.getCell(1, 1);
            titleCell.value = title;
            titleCell.font = {
                bold: true,
                size: 16,
                color: { argb: 'FFFFFFFF' },
            };
            titleCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: titleFill },
            };
            titleCell.alignment = { vertical: 'middle' };

            worksheet.getRow(1).height = 30;

            worksheet.addRow([]);
            const headerRow = worksheet.addRow(headers);

            headerRow.height = 25;

            headerRow.eachCell((cell) => {
                cell.font = {
                    bold: true,
                    color: { argb: 'FFFFFFFF' },
                };
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: headerFill },
                };
                cell.alignment = {
                    vertical: 'middle',
                    horizontal: 'center',
                };
                cell.border = {
                    bottom: {
                        style: 'thin',
                        color: { argb: 'FFA9DCEC' },
                    },
                };
            });

            worksheet.views = [{ state: 'frozen', ySplit: 3 }];
            worksheet.autoFilter = {
                from: { row: 3, column: 1 },
                to: { row: 3, column: headers.length },
            };
        };

        const addDataRows = (worksheet, data) => {
            data.forEach((item) => {
                const row = worksheet.addRow(item);

                row.eachCell((cell) => {
                    cell.alignment = { vertical: 'middle' };
                    cell.border = {
                        bottom: {
                            style: 'hair',
                            color: { argb: 'FFD9E5EC' },
                        },
                    };
                });
            });
        };

        // OVERVIEW WORKSHEET
        const overviewSheet = workbook.addWorksheet('Overview');

        styleSheet(overviewSheet, 'TYMLY - REPORT OVERVIEW', ['Metric', 'Value']);

        addDataRows(overviewSheet, [
            ['Report Period', `${startDate} to ${endDate}`],
            ['Active Employees', summary.total_employees],
            ['Expected Workdays', summary.expected_days],
            ['Present Days', summary.present_days],
            ['Attendance Rate', Number(summary.attendance_rate || 0) / 100],
            ['Total Hours', Number(summary.total_hours || 0)],
            ['Total Payroll', Number(summary.total_payroll || 0)],
        ]);

        overviewSheet.getColumn(1).width = 28;
        overviewSheet.getColumn(2).width = 28;
        overviewSheet.getCell('B8').numFmt = '0.00%';
        overviewSheet.getCell('B10').numFmt = '"₱"#,##0.00';

        // ATTENDANCE WORKSHEET
        const attendanceSheet = workbook.addWorksheet('Attendance');

        styleSheet(attendanceSheet, 'TYMLY - ATTENDANCE REPORT', [
            'Employee Code',
            'Employee Name',
            'Expected Days',
            'Present',
            'Absent',
            'Late',
            'Hours Worked',
        ]);

        addDataRows(attendanceSheet, (attendance.employees || []).map((employee) => [
            employee.employee_code,
            employee.employee_name,
            employee.expected_days,
            employee.present_days,
            employee.absent_days,
            employee.late_days,
            Number(employee.total_hours || 0),
        ]));

        attendanceSheet.addRow([]);
        attendanceSheet.addRow(['ATTENDANCE SUMMARY']);
        attendanceSheet.addRow(['Metric', 'Count']);

        [
            ['Expected Days', attendance.summary?.expected_days],
            ['Present Days', attendance.summary?.present_days],
            ['Absent Days', attendance.summary?.absent_days],
            ['Late Days', attendance.summary?.late_days],
            ['Undertime Days', attendance.summary?.undertime_days],
            ['Overtime Days', attendance.summary?.overtime_days],
            ['Total Hours', attendance.summary?.total_hours],
        ].forEach((item) => attendanceSheet.addRow(item));

        attendanceSheet.columns = [
            { width: 18 },
            { width: 28 },
            { width: 16 },
            { width: 14 },
            { width: 14 },
            { width: 14 },
            { width: 18 },
        ];

        attendanceSheet.getColumn(7).numFmt = '#,##0.00';
        attendanceSheet.getCell('B19').numFmt = '#,##0.00';

        // LEAVE WORKSHEET
        const leaveSheet = workbook.addWorksheet('Leave');

        styleSheet(leaveSheet, 'TYMLY - LEAVE REPORT', [
            'Employee Code',
            'Employee Name',
            'Department',
            'Total Requests',
            'Pending',
            'Approved',
            'Rejected',
        ]);

        addDataRows(leaveSheet, (leave.employees || []).map((employee) => [
            employee.employee_code,
            employee.employee_name,
            employee.department,
            employee.total_requests,
            employee.pending,
            employee.approved,
            employee.rejected,
        ]));

        leaveSheet.addRow([]);
        leaveSheet.addRow(['LEAVE SUMMARY']);
        leaveSheet.addRow(['Metric', 'Count']);

        [
            ['Total Requests', leave.summary?.total_requests],
            ['Pending', leave.summary?.pending],
            ['Approved', leave.summary?.approved],
            ['Rejected', leave.summary?.rejected],
        ].forEach((item) => leaveSheet.addRow(item));

        leaveSheet.columns = [
            { width: 18 },
            { width: 28 },
            { width: 22 },
            { width: 18 },
            { width: 14 },
            { width: 14 },
            { width: 14 },
        ];

        // PAYROLL WORKSHEET
        const payrollSheet = workbook.addWorksheet('Payroll');

        styleSheet(payrollSheet, 'TYMLY - PAYROLL REPORT', [
            'Employee Code',
            'Employee Name',
            'Department',
            'Total Hours',
            'Hourly Rate',
            'Gross Pay',
        ]);

        addDataRows(payrollSheet, (payroll.employees || []).map((employee) => [
            employee.employee_code,
            employee.employee_name,
            employee.department,
            Number(employee.total_hours || 0),
            Number(employee.hourly_rate || 0),
            Number(employee.gross_pay || 0),
        ]));

        payrollSheet.addRow([]);
        payrollSheet.addRow(['PAYROLL SUMMARY']);
        payrollSheet.addRow(['Metric', 'Value']);

        [
            ['Total Records', payroll.summary?.total_records],
            ['Total Hours', payroll.summary?.total_hours],
            ['Total Gross Pay', payroll.summary?.total_gross_pay],
        ].forEach((item) => payrollSheet.addRow(item));

        payrollSheet.columns = [
            { width: 18 },
            { width: 28 },
            { width: 22 },
            { width: 18 },
            { width: 18 },
            { width: 20 },
        ];
        payrollSheet.getCell('B15').numFmt = '"₱"#,##0.00';

        payrollSheet.getColumn(4).numFmt = '#,##0.00';
        payrollSheet.getColumn(5).numFmt = '"₱"#,##0.00';
        payrollSheet.getColumn(6).numFmt = '"₱"#,##0.00';

        // Apply correct number formats to overview values
        overviewSheet.getCell('B5').numFmt = '0';
        overviewSheet.getCell('B6').numFmt = '0';
        overviewSheet.getCell('B7').numFmt = '0';
        overviewSheet.getCell('B8').numFmt = '0.00%';
        overviewSheet.getCell('B9').numFmt = '#,##0.00';
        overviewSheet.getCell('B10').numFmt = '"₱"#,##0.00';
       
        const buffer = await workbook.xlsx.writeBuffer();

        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `TYMLY_Report_${startDate}_to_${endDate}.xlsx`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };


    const attendanceSummary = attendance?.summary || {};
    const leaveSummary = leave?.summary || {};
    const payrollSummary = payroll?.summary || {};

    return (
        <div className="relative flex min-h-screen bg-[#10283E]">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden px-4 py-8 sm:px-8 lg:px-10">
                <div className="relative z-10 mx-auto max-w-7xl">

                    {/* PAGE HEADER */}
                    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-gradient-to-r from-white/[0.15] to-white/[0.07] px-5 py-5 shadow-[0_12px_35px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">

                        <div className="flex items-center gap-3">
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
                                    <path d="M4 19V5M4 19h17" />
                                    <path d="m7 15 4-4 3 2 6-7" />
                                    <path d="M16 6h4v4" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="text-xl font-extrabold tracking-wider text-white">
                                    TYMLY<span className="text-[#A9DCEC]">.</span>
                                </h1>
                                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C8D9E6]">
                                    REPORTS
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

                    {/* PAGE TITLE */}
                    <section className="mb-9">
                        <p className="text-xs font-semibold tracking-[0.22em] text-[#A9DCEC]">
                            ADMINISTRATOR / REPORTS
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
                            Reports & Analytics
                        </h2>

                        <p className="mt-2 text-sm text-white/65">
                            Review attendance, employee leave, working hours, and payroll reports.
                        </p>

                        <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#A9DCEC] to-[#397C98] shadow-[0_0_12px_rgba(169,220,236,0.5)]" />
                    </section>

                    {/* DATE FILTERS */}
                    <section className="rounded-2xl border border-white/25 bg-gradient-to-br from-white/[0.15] via-white/[0.09] to-white/[0.05] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-2xl sm:p-7">

                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Report Period
                                </h2>
                                <p className="mt-1 text-sm text-white/60">
                                    Select a date range to generate your reports.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={exportExcel}
                                disabled={loading || !summary}
                                className="rounded-xl border border-[#A9DCEC]/30 bg-[#A9DCEC]/15 px-5 py-3 text-sm font-semibold text-[#C8F0FF] transition hover:bg-[#A9DCEC]/25 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                ↓ Export CSV
                            </button>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-xs font-semibold text-[#C8D9E6]">
                                    START DATE
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full rounded-xl border border-white/25 bg-[#17445D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold text-[#C8D9E6]">
                                    END DATE
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full rounded-xl border border-white/25 bg-[#17445D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#A9DCEC] focus:ring-2 focus:ring-[#A9DCEC]/20"
                                />
                            </div>

                            <div className="flex items-end">
                                <button
                                    type="button"
                                    onClick={fetchReports}
                                    disabled={loading}
                                    className="w-full rounded-xl border border-white/30 bg-white/[0.14] px-5 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition hover:border-[#A9DCEC]/60 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading ? 'Generating...' : 'Generate Report'}
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* ERROR MESSAGE */}
                    {error && (
                        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">
                            {error}
                        </div>
                    )}

                    {/* REPORT CONTENT */}
                    {loading ? (
                        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.06] p-12 text-center text-sm text-[#C8D9E6] backdrop-blur-xl">
                            Generating reports...
                        </div>
                    ) : !error && summary && (
                        <>
                            {/* OVERVIEW */}
                            <section className="mt-8">
                                <div className="mb-5">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                                        REPORT OVERVIEW
                                    </p>
                                    <h2 className="mt-2 text-xl font-bold text-white">
                                        Overall Performance
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                                    {[
                                        {
                                            label: 'Active Employees',
                                            value: summary.total_employees ?? 0,
                                            description: 'Currently active employees',
                                            color: 'text-white',
                                        },
                                        {
                                            label: 'Attendance Rate',
                                            value: `${Number(summary.attendance_rate || 0).toFixed(2)}%`,
                                            description: `${summary.present_days || 0} of ${summary.expected_days || 0} expected days`,
                                            color: 'text-[#A9DCEC]',
                                        },
                                        {
                                            label: 'Total Hours',
                                            value: formatHours(summary.total_hours),
                                            description: 'Completed working hours',
                                            color: 'text-white',
                                        },
                                        {
                                            label: 'Total Payroll',
                                            value: formatCurrency(summary.total_payroll),
                                            description: 'Recorded gross payroll',
                                            color: 'text-[#A9DCEC]',
                                        },
                                    ].map((card) => (
                                        <div
                                            key={card.label}
                                            className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg backdrop-blur-xl"
                                        >
                                            <p className="text-sm text-slate-300">
                                                {card.label}
                                            </p>
                                            <h3 className={`mt-3 break-words text-2xl font-bold ${card.color}`}>
                                                {card.value}
                                            </h3>
                                            <p className="mt-2 text-xs text-slate-400">
                                                {card.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* ATTENDANCE REPORT */}
                            <section className="mt-10">
                                <div className="mb-5">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                                        ATTENDANCE REPORT
                                    </p>
                                    <h2 className="mt-2 text-xl font-bold text-white">
                                        Attendance Summary
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Employee attendance performance within the selected period.
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
                                    {[
                                        ['Expected Days', attendanceSummary.expected_days, 'text-white'],
                                        ['Present', attendanceSummary.present_days, 'text-emerald-300'],
                                        ['Absent', attendanceSummary.absent_days, 'text-red-300'],
                                        ['Late', attendanceSummary.late_days, 'text-amber-300'],
                                        ['Undertime', attendanceSummary.undertime_days, 'text-orange-300'],
                                        ['Overtime', attendanceSummary.overtime_days, 'text-purple-300'],
                                    ].map(([label, value, color]) => (
                                        <div key={label} className="rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-xl">
                                            <p className="text-xs text-slate-400">{label}</p>
                                            <p className={`mt-2 text-2xl font-bold ${color}`}>
                                                {value ?? 0}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">
                                    <div className="border-b border-white/10 px-5 py-4">
                                        <h3 className="font-semibold text-white">
                                            Employee Attendance Records
                                        </h3>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[850px] text-left">
                                            <thead className="border-b border-white/10 bg-white/[0.04]">
                                                <tr className="text-xs uppercase tracking-wider text-slate-400">
                                                    <th className="px-5 py-4">Employee</th>
                                                    <th className="px-5 py-4">Expected</th>
                                                    <th className="px-5 py-4">Present</th>
                                                    <th className="px-5 py-4">Absent</th>
                                                    <th className="px-5 py-4">Late</th>
                                                    <th className="px-5 py-4">Hours Worked</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {(attendance?.employees || []).map((employee) => (
                                                    <tr key={employee.employee_code} className="text-sm text-slate-200 hover:bg-white/[0.03]">
                                                        <td className="px-5 py-4">
                                                            <p className="font-medium text-white">
                                                                {employee.employee_name}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-400">
                                                                {employee.employee_code}
                                                            </p>
                                                        </td>
                                                        <td className="px-5 py-4">{employee.expected_days}</td>
                                                        <td className="px-5 py-4 text-emerald-300">{employee.present_days}</td>
                                                        <td className="px-5 py-4 text-red-300">{employee.absent_days}</td>
                                                        <td className="px-5 py-4 text-amber-300">{employee.late_days}</td>
                                                        <td className="px-5 py-4">{formatHours(employee.total_hours)}</td>
                                                    </tr>
                                                ))}
                                                {(!attendance?.employees || attendance.employees.length === 0) && (
                                                    <tr>
                                                        <td colSpan="6" className="px-5 py-8 text-center text-sm text-slate-400">
                                                            No attendance records found.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </section>

                            {/* LEAVE REPORT */}
                            <section className="mt-10">
                                <div className="mb-5">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                                        LEAVE REPORT
                                    </p>
                                    <h2 className="mt-2 text-xl font-bold text-white">
                                        Leave Requests Summary
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Overview of employee leave requests during the selected period.
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                    {[
                                        ['Total Requests', leaveSummary.total_requests, 'text-white'],
                                        ['Pending', leaveSummary.pending, 'text-amber-300'],
                                        ['Approved', leaveSummary.approved, 'text-emerald-300'],
                                        ['Rejected', leaveSummary.rejected, 'text-red-300'],
                                    ].map(([label, value, color]) => (
                                        <div key={label} className="rounded-xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
                                            <p className="text-sm text-slate-400">{label}</p>
                                            <p className={`mt-2 text-2xl font-bold ${color}`}>
                                                {value ?? 0}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">
                                    <div className="border-b border-white/10 px-5 py-4">
                                        <h3 className="font-semibold text-white">
                                            Leave Requests by Employee
                                        </h3>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[650px] text-left">
                                            <thead className="border-b border-white/10 bg-white/[0.04]">
                                                <tr className="text-xs uppercase tracking-wider text-slate-400">
                                                    <th className="px-5 py-4">Employee</th>
                                                    <th className="px-5 py-4">Total Requests</th>
                                                    <th className="px-5 py-4">Pending</th>
                                                    <th className="px-5 py-4">Approved</th>
                                                    <th className="px-5 py-4">Rejected</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {(leave?.employees || []).map((employee) => (
                                                    <tr key={employee.employee_code} className="text-sm text-slate-200 hover:bg-white/[0.03]">
                                                        <td className="px-5 py-4">
                                                            <p className="font-medium text-white">
                                                                {employee.employee_name}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-400">
                                                                {employee.employee_code}
                                                            </p>
                                                        </td>
                                                        <td className="px-5 py-4">{employee.total_requests ?? 0}</td>
                                                        <td className="px-5 py-4 text-amber-300">{employee.pending ?? 0}</td>
                                                        <td className="px-5 py-4 text-emerald-300">{employee.approved ?? 0}</td>
                                                        <td className="px-5 py-4 text-red-300">{employee.rejected ?? 0}</td>
                                                    </tr>
                                                ))}
                                                {(!leave?.employees || leave.employees.length === 0) && (
                                                    <tr>
                                                        <td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-400">
                                                            No leave requests found.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </section>

                            {/* PAYROLL REPORT */}
                            <section className="mt-10 mb-10">
                                <div className="mb-5">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                                        PAYROLL REPORT
                                    </p>
                                    <h2 className="mt-2 text-xl font-bold text-white">
                                        Payroll Summary
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Recorded gross payroll and completed working hours.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {[
                                        ['Payroll Records', payrollSummary.total_records, 'text-white'],
                                        ['Total Hours', formatHours(payrollSummary.total_hours), 'text-[#A9DCEC]'],
                                        ['Gross Payroll', formatCurrency(payrollSummary.total_gross_pay), 'text-emerald-300'],
                                    ].map(([label, value, color]) => (
                                        <div key={label} className="rounded-xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
                                            <p className="text-sm text-slate-400">{label}</p>
                                            <p className={`mt-2 break-words text-2xl font-bold ${color}`}>
                                                {value ?? 0}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">
                                    <div className="border-b border-white/10 px-5 py-4">
                                        <h3 className="font-semibold text-white">
                                            Employee Payroll Records
                                        </h3>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[850px] text-left">
                                            <thead className="border-b border-white/10 bg-white/[0.04]">
                                                <tr className="text-xs uppercase tracking-wider text-slate-400">
                                                    <th className="px-5 py-4">Employee</th>
                                                    <th className="px-5 py-4">Department</th>
                                                    <th className="px-5 py-4">Total Hours</th>
                                                    <th className="px-5 py-4">Hourly Rate</th>
                                                    <th className="px-5 py-4">Gross Pay</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {(payroll?.employees || []).map((employee) => (
                                                    <tr key={employee.payroll_id || employee.employee_code} className="text-sm text-slate-200 hover:bg-white/[0.03]">
                                                        <td className="px-5 py-4">
                                                            <p className="font-medium text-white">
                                                                {employee.employee_name}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-400">
                                                                {employee.employee_code}
                                                            </p>
                                                        </td>
                                                        <td className="px-5 py-4">{employee.department || '—'}</td>
                                                        <td className="px-5 py-4">{formatHours(employee.total_hours)}</td>
                                                        <td className="px-5 py-4">{formatCurrency(employee.hourly_rate)}</td>
                                                        <td className="px-5 py-4 font-semibold text-[#A9DCEC]">
                                                            {formatCurrency(employee.gross_pay)}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {(!payroll?.employees || payroll.employees.length === 0) && (
                                                    <tr>
                                                        <td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-400">
                                                            No payroll records found.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </section>
                        </>
                    )}

                </div>
            </main>
        </div>
    );
}

export default AdminReports;
