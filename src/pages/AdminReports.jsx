import API_BASE_URL from '../api';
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
                    fetch(`${API_BASE_URL}${endpoint}`, {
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
                                    <path d="M4 19V5M4 19h17" />
                                    <path d="m7 15 4-4 3 2 6-7" />
                                    <path d="M16 6h4v4" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>
                                <p className="tymly-dashboard-brand-label">REPORTS</p>
                            </div>
                        </div>

                        <div className="tymly-dashboard-portal">
                            <span className="tymly-dashboard-portal-dot" />
                            <span className="tymly-dashboard-portal-text">ADMIN PORTAL</span>
                        </div>
                    </header>

                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">ADMINISTRATION / REPORTS</p>
                        <h2 className="tymly-page-title">Reports & Analytics</h2>
                        <p className="tymly-page-description">
                            Review attendance, employee leave, working hours, and payroll reports.
                        </p>
                        <div className="tymly-title-accent" />
                    </section>

                    {/* DATE FILTERS */}
                    <section className="tymly-glass-card mt-6 !p-4 sm:mt-8 sm:!p-7">

                        {/* PANEL HEADING */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="tymly-section-title">
                                    Report Period
                                </h2>
                                <p className="tymly-section-description">
                                    Select a date range to generate your reports.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={exportExcel}
                                disabled={loading || !summary}
                                className="w-full rounded-xl border border-[#A9DCEC]/30 bg-[#A9DCEC]/15 px-5 py-3 text-sm font-semibold text-[#C8F0FF] transition hover:bg-[#A9DCEC]/25 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                            >
                                ↓ Export Excel
                            </button>
                        </div>

                        {/* DATE INPUTS */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <div>
                                <label
                                    htmlFor="startDate"
                                    className="mb-2 block text-sm font-semibold text-white/80"
                                >
                                    Start Date
                                </label>

                                <input
                                    id="startDate"
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="tymly-input w-full"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="endDate"
                                    className="mb-2 block text-sm font-semibold text-white/80"
                                >
                                    End Date
                                </label>

                                <input
                                    id="endDate"
                                    type="date"
                                    min={startDate || undefined}
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="tymly-input w-full"
                                />
                            </div>

                        </div>

                        {/* GENERATE REPORT BUTTON */}
                        <div className="mt-5 flex justify-stretch sm:justify-end">
                            <button
                                type="button"
                                onClick={fetchReports}
                                disabled={loading}
                                className="w-full rounded-xl border border-[#A9DCEC]/50 bg-gradient-to-r from-white via-[#E8FAFF] to-[#A9DCEC] px-7 py-3 text-sm font-bold text-[#123B53] shadow-[0_4px_18px_rgba(169,220,236,0.16)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_22px_rgba(169,220,236,0.25)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                {loading ? 'Generating...' : 'Generate Report'}
                            </button>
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
                        <div className="tymly-glass-card mt-8">
                            <div className="tymly-loading-container">
                                <div className="tymly-loading-spinner" />
                                <p className="tymly-loading-text">
                                    Generating reports...
                                </p>
                            </div>
                        </div>
                    ) : !error && summary && (
                        <>
                            {/* OVERVIEW */}
                            <section className="mt-10">
                                <div className="mb-5">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                                        REPORT OVERVIEW
                                    </p>
                                    <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                                        Overall Performance
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        A snapshot of employee activity and payroll for the selected period.
                                    </p>
                                    <div className="tymly-title-accent mt-3" />
                                </div>

                                <div className="tymly-dashboard-stat-grid tymly-leave-stat-grid">

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Active Employees</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {summary.total_employees ?? 0}
                                                </h2>
                                                <p className="tymly-stat-card-description">
                                                    Currently active employees
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Attendance Rate</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {Number(summary.attendance_rate || 0).toFixed(2)}%
                                                </h2>
                                                <p className="tymly-stat-card-description">
                                                    {summary.present_days || 0} of {summary.expected_days || 0} expected days
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Total Hours</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {formatHours(summary.total_hours)}
                                                </h2>
                                                <p className="tymly-stat-card-description">
                                                    Completed working hours
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Total Payroll</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {formatCurrency(summary.total_payroll)}
                                                </h2>
                                                <p className="tymly-stat-card-description">
                                                    Recorded gross payroll
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </section>

                            {/* ATTENDANCE REPORT */}
                            <section className="mt-10">
                                <div className="mb-5">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#A9DCEC]">
                                        ATTENDANCE REPORT
                                    </p>
                                    <h2 className="text-xl font-bold text-white sm:text-2xl">
                                        Attendance Summary
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Employee attendance performance within the selected period.
                                    </p>
                                    <div className="tymly-title-accent mt-3" />
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">

                                <div className="tymly-glass-card">
                                    <div className="tymly-stat-card-content">
                                        <div>
                                            <p className="tymly-stat-card-label">Expected Days</p>
                                            <h2 className="tymly-stat-card-value">
                                                {attendanceSummary.expected_days ?? 0}
                                            </h2>
                                            <p className="tymly-stat-card-description">Scheduled workdays</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="tymly-glass-card">
                                    <div className="tymly-stat-card-content">
                                        <div>
                                            <p className="tymly-stat-card-label">Present</p>
                                            <h2 className="tymly-stat-card-value">
                                                {attendanceSummary.present_days ?? 0}
                                            </h2>
                                            <p className="tymly-stat-card-description">Recorded present days</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="tymly-glass-card">
                                    <div className="tymly-stat-card-content">
                                        <div>
                                            <p className="tymly-stat-card-label">Absent</p>
                                            <h2 className="tymly-stat-card-value">
                                                {attendanceSummary.absent_days ?? 0}
                                            </h2>
                                            <p className="tymly-stat-card-description">Recorded absences</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="tymly-glass-card">
                                    <div className="tymly-stat-card-content">
                                        <div>
                                            <p className="tymly-stat-card-label">Late</p>
                                            <h2 className="tymly-stat-card-value">
                                                {attendanceSummary.late_days ?? 0}
                                            </h2>
                                            <p className="tymly-stat-card-description">Late arrivals</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="tymly-glass-card">
                                    <div className="tymly-stat-card-content">
                                        <div>
                                            <p className="tymly-stat-card-label">Undertime</p>
                                            <h2 className="tymly-stat-card-value">
                                                {attendanceSummary.undertime_days ?? 0}
                                            </h2>
                                            <p className="tymly-stat-card-description">Incomplete work hours</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="tymly-glass-card">
                                    <div className="tymly-stat-card-content">
                                        <div>
                                            <p className="tymly-stat-card-label">Overtime</p>
                                            <h2 className="tymly-stat-card-value">
                                                {attendanceSummary.overtime_days ?? 0}
                                            </h2>
                                            <p className="tymly-stat-card-description">Additional work hours</p>
                                        </div>
                                    </div>
                                </div>

                            </div>

                                <div className="tymly-glass-card mt-5 !p-0">
                                    <div className="p-4 sm:p-6">
                                        <h3 className="tymly-section-title">
                                            Employee Attendance Records
                                        </h3>

                                        <p className="tymly-section-description">
                                            Employee attendance records for the selected period.
                                        </p>
                                    </div>

                                    <div className="tymly-dashboard-table-wrapper">
                                        <table className="tymly-dashboard-table min-w-[900px]">
                                            <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                                <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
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
                                                    <tr key={employee.employee_code} className="text-xs text-slate-200 transition hover:bg-white/[0.03]">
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
                                                        <td colSpan="6" className="tymly-dashboard-message">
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
                                    <h2 className="text-xl font-bold text-white sm:text-2xl">
                                        Leave Requests Summary
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Overview of employee leave requests during the selected period.
                                    </p>
                                    <div className="tymly-title-accent mt-3" />
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Total Requests</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {leaveSummary.total_requests ?? 0}
                                                </h2>
                                                <p className="tymly-stat-card-description">Leave requests in selected period</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Pending</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {leaveSummary.pending ?? 0}
                                                </h2>
                                                <p className="tymly-stat-card-description">Awaiting review</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Approved</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {leaveSummary.approved ?? 0}
                                                </h2>
                                                <p className="tymly-stat-card-description">Approved leave requests</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Rejected</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {leaveSummary.rejected ?? 0}
                                                </h2>
                                                <p className="tymly-stat-card-description">Rejected leave requests</p>
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                <div className="tymly-glass-card mt-5 !p-0">
                                    <div className="p-4 sm:p-6">
                                        <h3 className="tymly-section-title">
                                            Leave Requests by Employee
                                        </h3>
                                        <p className="tymly-section-description">
                                            Employee leave requests for the selected period.
                                        </p>
                                    </div>

                                    <div className="tymly-dashboard-table-wrapper">
                                        <table className="tymly-dashboard-table min-w-[900px]">
                                            <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                                <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
                                                    <th className="px-5 py-4">Employee</th>
                                                    <th className="px-5 py-4">Total Requests</th>
                                                    <th className="px-5 py-4">Pending</th>
                                                    <th className="px-5 py-4">Approved</th>
                                                    <th className="px-5 py-4">Rejected</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {(leave?.employees || []).map((employee) => (
                                                    <tr key={employee.employee_code} className="text-xs text-slate-200 transition hover:bg-white/[0.03]">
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
                                                        <td colSpan="5" className="tymly-dashboard-message">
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
                                    <h2 className="text-xl font-bold text-white sm:text-2xl">
                                        Payroll Summary
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Recorded gross payroll and completed working hours.
                                    </p>
                                    <div className="tymly-title-accent mt-3" />
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Payroll Records</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {payrollSummary.total_records ?? 0}
                                                </h2>
                                                <p className="tymly-stat-card-description">Generated payroll records</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Total Hours</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {formatHours(payrollSummary.total_hours)}
                                                </h2>
                                                <p className="tymly-stat-card-description">Recorded working hours</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tymly-glass-card">
                                        <div className="tymly-stat-card-content">
                                            <div>
                                                <p className="tymly-stat-card-label">Gross Payroll</p>
                                                <h2 className="tymly-stat-card-value">
                                                    {formatCurrency(payrollSummary.total_gross_pay)}
                                                </h2>
                                                <p className="tymly-stat-card-description">Combined employee gross pay</p>
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                <div className="tymly-glass-card mt-5 !p-0">
                                    <div className="p-4 sm:p-6">
                                        <h3 className="tymly-section-title">
                                            Employee Payroll Records
                                        </h3>
                                        <p className="tymly-section-description">
                                            Employee payroll records for the selected period.
                                        </p>
                                    </div>

                                    <div className="tymly-dashboard-table-wrapper">
                                        <table className="tymly-dashboard-table min-w-[900px]">
                                            <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                                <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
                                                    <th className="px-5 py-4">Employee</th>
                                                    <th className="px-5 py-4">Department</th>
                                                    <th className="px-5 py-4">Total Hours</th>
                                                    <th className="px-5 py-4">Hourly Rate</th>
                                                    <th className="px-5 py-4">Gross Pay</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {(payroll?.employees || []).map((employee) => (
                                                    <tr key={employee.payroll_id || employee.employee_code} className="text-xs text-slate-200 transition hover:bg-white/[0.03]">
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
                                                        <td colSpan="5" className="tymly-dashboard-message">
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

                    {/* Footer */}
                    <footer className="tymly-dashboard-footer mt-9">
                        TYMLY · Time. People. Payroll.
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default AdminReports;
