import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';

function AdminCalendar() {
    const [currentDate, setCurrentDate] = useState(new Date());

    const [schedules, setSchedules] = useState([]);
    const [holidays, setHolidays] = useState([]);
    const [approvedLeaves, setApprovedLeaves] = useState([]);
    const [selectedCalendarDay, setSelectedCalendarDay] = useState(null);

    const [loading, setLoading] = useState(true);

    const [employees, setEmployees] = useState([]);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [expandedEmployeeId, setExpandedEmployeeId] = useState(null);

    const [showHolidayModal, setShowHolidayModal] = useState(false);
    const [editingHoliday, setEditingHoliday] = useState(null);
    const [holidayToDelete, setHolidayToDelete] = useState(null);

    const [holidayForm, setHolidayForm] = useState({
        holiday_name: '',
        holiday_date: '',
        description: '',
        is_working_day: false,
    });

    const [scheduleForm, setScheduleForm] = useState({
        employee_id: '',
        day_of_week: '1',
        start_time: '08:00',
        end_time: '17:00',
        effective_from: '',
        effective_until: '',
    });

    const [savingSchedule, setSavingSchedule] = useState(false);
    const [formError, setFormError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const fetchCalendarData = async () => {
        try {
            const token = localStorage.getItem('token');

            const [scheduleResponse, holidayResponse, leaveResponse, employeeResponse] =
                await Promise.all([
                    fetch(`${API_BASE_URL}/api/admin/schedules`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }),
                    fetch(`${API_BASE_URL}/api/admin/holidays`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }),
                    fetch(`${API_BASE_URL}/api/admin/leave`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }),

                    fetch(`${API_BASE_URL}/api/employees`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }),
                ]);

            const scheduleResult = await scheduleResponse.json();
            const holidayResult = await holidayResponse.json();
            const leaveResult = await leaveResponse.json();
            const employeeResult = await employeeResponse.json();

            if (
                !scheduleResponse.ok ||
                !holidayResponse.ok ||
                !leaveResponse.ok ||
                !employeeResponse.ok
            ) {
                throw new Error('Failed to retrieve calendar data.');
            }

            setSchedules(scheduleResult.data || []);
            setHolidays(holidayResult.data || []);

            setEmployees(
                (employeeResult.data || []).filter(
                    (employee) => employee.employment_status === 'Active'
                )
            );

            setApprovedLeaves(
                (leaveResult.data || []).filter(
                    (request) => request.status === 'Approved'
                )
            );

        } catch (error) {
            console.error('Calendar loading error:', error);
        } finally {
            setLoading(false);
        }
    };

    const openAddScheduleModal = () => {
        setEditingSchedule(null);
        setScheduleForm({
            employee_id: '',
            day_of_week: '1',
            start_time: '08:00',
            end_time: '17:00',
            effective_from: '',
            effective_until: '',
        });
        setFormError('');
        setSuccessMessage('');
        setShowScheduleModal(true);
    };

    const openAddHolidayModal = () => {
        setEditingHoliday(null);
        setHolidayForm({
            holiday_name: '',
            holiday_date: '',
            description: '',
            is_working_day: false,
        });
        setFormError('');
        setSuccessMessage('');
        setShowHolidayModal(true);
    };

    const openEditHolidayModal = (holiday) => {
        setSelectedCalendarDay(null);
        setEditingHoliday(holiday);
        setHolidayForm({
            holiday_name: holiday.holiday_name,
            holiday_date: holiday.holiday_date?.slice(0, 10),
            description: holiday.description || '',
            is_working_day: Boolean(holiday.is_working_day),
        });
        setFormError('');
        setSuccessMessage('');
        setShowHolidayModal(true);
    };

    const openEditScheduleModal = (schedule) => {
        setEditingSchedule(schedule);
        setScheduleForm({
            employee_id: String(schedule.employee_id),
            day_of_week: String(schedule.day_of_week),
            start_time: schedule.start_time.slice(0, 5),
            end_time: schedule.end_time.slice(0, 5),
            effective_from: schedule.effective_from?.slice(0, 10) || '',
            effective_until: schedule.effective_until?.slice(0, 10) || '',
        });
        setFormError('');
        setSuccessMessage('');
        setShowScheduleModal(true);
    };

    const getEmployeeWeeklySchedule = (employeeId) => {
        if (!employeeId) return [];

        const todayDate = formatDate(new Date());

        const displayDays = [
            { dayOfWeek: 7, dayName: 'Sunday' },
            { dayOfWeek: 1, dayName: 'Monday' },
            { dayOfWeek: 2, dayName: 'Tuesday' },
            { dayOfWeek: 3, dayName: 'Wednesday' },
            { dayOfWeek: 4, dayName: 'Thursday' },
            { dayOfWeek: 5, dayName: 'Friday' },
            { dayOfWeek: 6, dayName: 'Saturday' },
        ];

        return displayDays.map((day) => {
            const dayOfWeek = day.dayOfWeek;

            const schedule = schedules.find((item) => {
                return (
                    String(item.employee_id) === String(employeeId) &&
                    Number(item.day_of_week) === dayOfWeek &&
                    item.effective_from?.slice(0, 10) <= todayDate &&
                    (
                        !item.effective_until ||
                        item.effective_until.slice(0, 10) >= todayDate
                    )
                );
            });

            return {
                dayOfWeek,
                dayName: day.dayName,
                schedule,
            };
        });
    };

    const handleScheduleFormChange = (e) => {
        const { name, value } = e.target;

        setScheduleForm((previous) => {
            if (name === 'start_time' || name === 'end_time') {
                if (!value) {
                    return {
                        ...previous,
                        [name]: value,
                    };
                }

                const [hours, minutes] = value.split(':').map(Number);
                const totalMinutes = hours * 60 + minutes;

                const adjustedMinutes =
                    name === 'start_time'
                        ? totalMinutes + 540
                        : totalMinutes - 540;

                const normalizedMinutes =
                    ((adjustedMinutes % 1440) + 1440) % 1440;

                const adjustedTime = [
                    String(Math.floor(normalizedMinutes / 60)).padStart(2, '0'),
                    String(normalizedMinutes % 60).padStart(2, '0'),
                ].join(':');

                return {
                    ...previous,
                    [name]: value,
                    [name === 'start_time' ? 'end_time' : 'start_time']: adjustedTime,
                };
            }

            return {
                ...previous,
                [name]: value,
            };
        });
    };

    const handleSaveSchedule = async (e) => {
        e.preventDefault();

        setSavingSchedule(true);
        setFormError('');
        setSuccessMessage('');

        try {
            const token = localStorage.getItem('token');

            const url = editingSchedule
                ? `${API_BASE_URL}/api/admin/schedules/${editingSchedule.schedule_id}`
                : `${API_BASE_URL}/api/admin/schedules`;

            const method = editingSchedule ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...scheduleForm,
                    employee_id: Number(scheduleForm.employee_id),
                    day_of_week: Number(scheduleForm.day_of_week),
                    effective_until: scheduleForm.effective_until || null,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Failed to save work schedule.'
                );
            }

            setSuccessMessage(
                editingSchedule
                    ? 'Work schedule updated successfully!'
                    : 'Work schedule added successfully!'
            );

            await fetchCalendarData();
            setShowScheduleModal(false);

        } catch (error) {
            setFormError(error.message);
        } finally {
            setSavingSchedule(false);
        }
    };

    const handleSaveHoliday = async (e) => {
        e.preventDefault();

        setSavingSchedule(true);
        setFormError('');
        setSuccessMessage('');

        try {
            const token = localStorage.getItem('token');

            const url = editingHoliday
                ? `${API_BASE_URL}/api/admin/holidays/${editingHoliday.holiday_id}`
                : `${API_BASE_URL}/api/admin/holidays`;

            const method = editingHoliday ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...holidayForm,
                    is_working_day: holidayForm.is_working_day ? 1 : 0,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Failed to save holiday.'
                );
            }

            setSuccessMessage(
                editingHoliday
                    ? 'Holiday updated successfully!'
                    : 'Holiday added successfully!'
            );

            await fetchCalendarData();
            setShowHolidayModal(false);

        } catch (error) {
            setFormError(error.message);
        } finally {
            setSavingSchedule(false);
        }
    };

    const handleDeleteHoliday = (holiday) => {
        setHolidayToDelete(holiday);
        setFormError('');
        setSuccessMessage('');
    };

    const confirmDeleteHoliday = async () => {
        if (!holidayToDelete) return;

        setSavingSchedule(true);
        setFormError('');
        setSuccessMessage('');

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_BASE_URL}/api/admin/holidays/${holidayToDelete.holiday_id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Failed to delete holiday.'
                );
            }

            setHolidayToDelete(null);
            setSelectedCalendarDay(null);
            setSuccessMessage('Holiday deleted successfully!');

            await fetchCalendarData();

        } catch (error) {
            setFormError(error.message);
        } finally {
            setSavingSchedule(false);
        }
    };

    useEffect(() => {
        fetchCalendarData();
    }, []);

    useEffect(() => {
        if (!successMessage) return;

        const timer = setTimeout(() => {
            setSuccessMessage('');
        }, 3000);

        return () => clearTimeout(timer);
    }, [successMessage]);

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const monthName = currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Calendar starts on Sunday
    const startingDay = firstDay;

    const previousMonth = () => {
        setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    };

    const today = new Date();

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const getHolidayForDay = (day) => {
        const date = formatDate(day);

        return holidays.find(
            (holiday) => holiday.holiday_date?.slice(0, 10) === date
        );
    };

    const getApprovedLeavesForDay = (day) => {
        const date = formatDate(day);

        return approvedLeaves.filter((leave) => {
            const startDate = leave.start_date?.slice(0, 10);
            const endDate = leave.end_date?.slice(0, 10);

            return startDate <= date && endDate >= date;
        });
    };

    const getEmployeesOffForDay = (day) => {
        const date = formatDate(day);

        const dayOfWeek = day.getDay();
        const scheduleDay = dayOfWeek === 0 ? 7 : dayOfWeek;

        return employees.filter((employee) => {
            const dateHired = employee.date_hired?.slice(0, 10);

            // Do not show day-offs before the employee's hiring date
            if (!dateHired || dateHired > date) return false;

            const employeeSchedules = schedules.filter(
                (schedule) =>
                    String(schedule.employee_id) === String(employee.employee_id) &&
                    schedule.effective_from?.slice(0, 10) <= date &&
                    (
                        !schedule.effective_until ||
                        schedule.effective_until.slice(0, 10) >= date
                    )
            );

            if (employeeSchedules.length === 0) return false;

            return !employeeSchedules.some(
                (schedule) => Number(schedule.day_of_week) === scheduleDay
            );
        });
    };

    const getCalendarEventsForDay = (day) => {
        const holiday = getHolidayForDay(day);
        const dayOffs = getEmployeesOffForDay(day);
        const leaves = getApprovedLeavesForDay(day);

        const events = [];

        if (holiday) {
            events.push({
                id: `holiday-${holiday.holiday_id}`,
                name: holiday.holiday_name,
                type: 'holiday',
                label: 'HOLIDAY',
                holidayData: holiday,
            });
        }

        dayOffs.forEach((employee) => {
            events.push({
                id: `dayoff-${employee.employee_id}`,
                name: `${employee.first_name} ${employee.last_name}`,
                type: 'dayoff',
                label: 'DAY OFF',
            });
        });

        leaves.forEach((leave) => {
            events.push({
                id: `leave-${leave.request_id}`,
                name: `${leave.first_name} ${leave.last_name}`,
                type: 'leave',
                label: 'ANNUAL LEAVE',
            });
        });

        return events;
    };

    const calendarDays = Array.from(
        { length: 35 },
        (_, index) => {
            const firstDayOfMonth = new Date(
                currentYear,
                currentMonth,
                1
            );

            const firstVisibleDay = new Date(
                currentYear,
                currentMonth,
                1 - firstDayOfMonth.getDay()
            );

            const date = new Date(firstVisibleDay);
            date.setDate(firstVisibleDay.getDate() + index);

            return date;
        }
    );

    return (
        <div className="tymly-page">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

            <main className="tymly-main relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden">
                <div className="relative z-10 mx-auto max-w-7xl">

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
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="5" width="18" height="16" rx="2" />
                                    <path d="M16 3v4M8 3v4M3 10h18" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>

                                <p className="tymly-dashboard-brand-label">
                                    CALENDAR MANAGEMENT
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

                    {/* PAGE INTRO */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">
                            ADMINISTRATOR / CALENDAR
                        </p>

                        <h2 className="tymly-page-title">
                            Calendar Management
                        </h2>

                        <p className="tymly-page-description">
                            Manage employee schedules, holidays, and non-working days.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* Calendar Navigation */}
                    <div className="tymly-glass-card !p-3 sm:!p-5">

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <h2 className="tymly-dashboard-section-title">
                                    {monthName}
                                </h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Monthly Work Calendar
                                </p>
                            </div>

                           <div className="flex flex-wrap items-center gap-2">

                                <button
                                    type="button"
                                    onClick={openAddHolidayModal}
                                    className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-300 transition hover:bg-amber-400/20"
                                >
                                    + Add Holiday
                                </button>

                                <button
                                    type="button"
                                    onClick={previousMonth}
                                    className="rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2 text-sm font-semibold text-[#DDF7FF] shadow-sm transition hover:bg-[#A9DCEC]/30"
                                >
                                    ← Previous
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setCurrentDate(new Date())}
                                    className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-4 py-2 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105"
                                >
                                    Today
                                </button>

                                <button
                                    type="button"
                                    onClick={nextMonth}
                                    className="rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2 text-sm font-semibold text-[#DDF7FF] shadow-sm transition hover:bg-[#A9DCEC]/30"
                                >
                                    Next →
                                </button>

                            </div>

                        </div>

                    </div>

                    {successMessage && (
                        <div className="mt-3 rounded-lg border border-green-400/30 bg-green-400/10 px-4 py-3 text-sm text-green-300">
                            {successMessage}
                        </div>
                    )}

                    {/* Calendar Grid */}
                    {loading ? (
                        <div className="tymly-glass-card mt-5">
                            <div className="tymly-loading-container">
                                <div className="tymly-loading-spinner" />
                                <p className="tymly-loading-text">
                                    Loading calendar data...
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">
                            {/* Weekday Headings */}
                            <div className="grid grid-cols-7 border-b border-white/10 bg-white/[0.04]">

                                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
                                    <div
                                        key={day}
                                        className="py-3 text-center text-[9px] font-bold tracking-wider text-[#A9DCEC]/80 sm:text-xs"
                                    >
                                        {day}
                                    </div>
                                ))}

                            </div>

                            {/* Calendar Dates */}
                            <div className="grid grid-cols-7">
                                {calendarDays.map((day, index) => {
                                    const events = getCalendarEventsForDay(day);

                                    const isCurrentMonth =
                                        day.getMonth() === currentDate.getMonth();

                                    const isToday =
                                        day.toDateString() === today.toDateString();

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => setSelectedCalendarDay(day)}
                                            className={`flex min-h-[72px] w-full min-w-0 flex-col items-stretch justify-start border-b border-r border-white/10 p-1 text-left transition sm:min-h-[125px] sm:p-2.5 ${
                                                !isCurrentMonth ? 'opacity-30' : ''
                                            } hover:bg-white/[0.06]`}
                                        >
                                            {/* Date */}
                                            <span
                                                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold sm:h-7 sm:w-7 sm:text-xs ${
                                                    isToday
                                                        ? 'bg-[#A9DCEC] text-[#10283E]'
                                                        : 'text-white'
                                                }`}
                                            >
                                                {day.getDate()}
                                            </span>

                                            {/* Calendar Events */}
                                            <div className="mt-1.5 space-y-1 sm:mt-2">
                                                {events.slice(0, 3).map((event) => (
                                                    <div
                                                        key={event.id}
                                                        className={`w-full overflow-hidden rounded-md px-1 py-0.5 ${
                                                            event.type === 'holiday'
                                                                ? 'bg-amber-400/15'
                                                                : event.type === 'dayoff'
                                                                ? 'bg-rose-400/15'
                                                                : 'bg-violet-400/15'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-1">
                                                            <p
                                                                className={`truncate text-[7px] font-semibold leading-tight sm:text-[9px] ${
                                                                    event.type === 'holiday'
                                                                        ? 'text-amber-300'
                                                                        : event.type === 'dayoff'
                                                                        ? 'text-rose-300'
                                                                        : 'text-violet-300'
                                                                }`}
                                                            >
                                                                {event.name}
                                                            </p>

                                                            <span
                                                                className={`hidden shrink-0 rounded-full border px-1 py-0 text-[6px] font-bold tracking-wide sm:inline-block ${
                                                                    event.type === 'holiday'
                                                                        ? 'border-amber-400/30 bg-amber-400/10 text-amber-200'
                                                                        : event.type === 'dayoff'
                                                                        ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                                                                        : 'border-violet-400/30 bg-violet-400/10 text-violet-200'
                                                                }`}
                                                            >
                                                                {event.label}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}

                                                {events.length > 3 && (
                                                    <div
                                                        className="flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-[10px] font-semibold text-[#A9DCEC] transition hover:bg-white/10"
                                                    >
                                                        <span>+{events.length - 3} more</span>

                                                        {events.slice(3).map((event) => (
                                                            <span
                                                                key={event.id}
                                                                className={`h-2 w-2 shrink-0 rounded-full ${
                                                                    event.type === 'holiday'
                                                                        ? 'bg-amber-400'
                                                                        : event.type === 'dayoff'
                                                                        ? 'bg-rose-400'
                                                                        : 'bg-violet-400'
                                                                }`}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Calendar Legend */}
                    <div className="mt-4 flex flex-wrap items-center gap-4 px-2 text-xs text-white/70">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#A9DCEC]" />
                            Today
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                            Day Off
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                            Holiday
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
                            Approved Leave
                        </div>
                    </div>

                    {/* Employee Schedule Management */}
                    <div className="tymly-glass-card mt-6 !p-5">

                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="tymly-dashboard-section-title">
                                    Employee Work Schedules
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    Expand an employee to view and manage their weekly work schedule.
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={openAddScheduleModal}
                                className="rounded-xl border border-[#A9DCEC]/30 bg-[#A9DCEC]/10 px-4 py-2 text-sm font-medium text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                            >
                                + Add Schedule
                            </button>
                        </div>

                        {employees.length === 0 ? (
                            <p className="tymly-dashboard-message">
                                No active employees found.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {employees.map((employee) => {
                                    const isExpanded =
                                        String(expandedEmployeeId) === String(employee.employee_id);

                                    return (
                                        <div
                                            key={employee.employee_id}
                                            className="tymly-shift-history-card overflow-hidden !p-0"
                                        >
                                            {/* Employee Header */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedEmployeeId(
                                                        isExpanded ? null : employee.employee_id
                                                    )
                                                }
                                                className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-white/10"
                                            >
                                                <div>
                                                    <p className="tymly-dashboard-section-title !text-sm">
                                                        {employee.first_name} {employee.last_name}
                                                    </p>

                                                    <p className="tymly-stat-card-label mt-1 !text-xs">
                                                        {employee.employee_code} · {employee.department}
                                                    </p>
                                                </div>

                                                <span className="text-base font-semibold text-[#A9DCEC]">
                                                    {isExpanded ? '⌃' : '⌄'}
                                                </span>
                                            </button>

                                            {/* Weekly Schedule */}
                                            {isExpanded && (
                                                <div className="border-t border-white/10 p-4">
                                                <div className="mb-4">
                                                    <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                                        EMPLOYEE SCHEDULE
                                                    </p>

                                                    <h3 className="mt-2 text-base font-semibold text-white">
                                                        Weekly Work Schedule
                                                    </h3>

                                                    <p className="mt-1 text-xs text-[#C8D9E6]">
                                                        Manage working days and days off for this employee.
                                                    </p>
                                                </div>

                                                <div className="space-y-3">

                                                    {getEmployeeWeeklySchedule(employee.employee_id).map((day) => (
                                                        <div
                                                            key={day.dayOfWeek}
                                                                className="tymly-glass-card !flex items-center justify-between gap-3 !rounded-xl !p-3"
                                                        >
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-sm font-semibold text-white">
                                                                    {day.dayName}
                                                                </p>

                                                                {day.schedule ? (
                                                                    <p className="mt-1 text-xs text-[#A9DCEC]">
                                                                        {day.schedule.start_time.slice(0, 5)}
                                                                        {' – '}
                                                                        {day.schedule.end_time.slice(0, 5)}
                                                                    </p>
                                                                ) : (
                                                                    <p className="mt-1 text-xs text-rose-300">
                                                                        Day Off
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    if (day.schedule) {
                                                                        openEditScheduleModal(day.schedule);
                                                                    } else {
                                                                        setEditingSchedule(null);
                                                                        setScheduleForm({
                                                                            employee_id: String(employee.employee_id),
                                                                            day_of_week: String(day.dayOfWeek),
                                                                            start_time: '08:00',
                                                                            end_time: '17:00',
                                                                            effective_from: formatDate(new Date()),
                                                                            effective_until: '',
                                                                        });
                                                                        setFormError('');
                                                                        setSuccessMessage('');
                                                                        setShowScheduleModal(true);
                                                                    }
                                                                }}
                                                                className="ml-auto shrink-0 whitespace-nowrap rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xs font-medium text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                                                            >
                                                                {day.schedule ? 'Edit' : 'Set Schedule'}
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>

                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* View More Events Modal */}
                    {selectedCalendarDay !== null && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                            onClick={() => setSelectedCalendarDay(null)}
                        >
                            <div
                                className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[10px] font-bold tracking-widest text-[#A9DCEC]">
                                            CALENDAR EVENTS
                                        </p>

                                        <h3 className="mt-1 text-lg font-bold text-white">
                                            {selectedCalendarDay.toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                month: 'long',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        </h3>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedCalendarDay(null)}
                                        className="rounded-lg px-3 py-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="mt-5 max-h-80 space-y-2 overflow-y-auto">
                                    {getCalendarEventsForDay(selectedCalendarDay).length === 0 ? (
                                        <p className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/50">
                                            No calendar events for this date.
                                        </p>
                                    ) : (
                                        getCalendarEventsForDay(selectedCalendarDay).map((event) => (
                                            <div
                                                key={event.id}
                                                className={`rounded-xl border p-4 ${
                                                    event.type === 'holiday'
                                                        ? 'border-amber-400/20 bg-amber-400/10'
                                                        : event.type === 'dayoff'
                                                        ? 'border-rose-400/20 bg-rose-400/10'
                                                        : 'border-violet-400/20 bg-violet-400/10'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-white">
                                                            {event.name}
                                                        </p>

                                                        <p className="mt-1 text-xs text-white/50">
                                                            {event.type === 'holiday'
                                                                ? 'Holiday'
                                                                : event.type === 'dayoff'
                                                                ? 'Employee Day Off'
                                                                : 'Approved Annual Leave'}
                                                        </p>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold ${
                                                            event.type === 'holiday'
                                                                ? 'bg-amber-400/15 text-amber-300'
                                                                : event.type === 'dayoff'
                                                                ? 'bg-rose-400/15 text-rose-300'
                                                                : 'bg-violet-400/15 text-violet-300'
                                                        }`}
                                                    >
                                                        {event.label}
                                                    </span>
                                                </div>

                                                {event.type === 'holiday' && (
                                                    <div className="mt-3 flex justify-end gap-2 border-t border-white/10 pt-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditHolidayModal(event.holidayData)}
                                                            className="rounded-lg border border-[#A9DCEC]/30 bg-[#A9DCEC]/10 px-3 py-1.5 text-xs font-semibold text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteHoliday(event.holidayData)}
                                                            className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-400/20"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>

                                {/* Modal Actions */}
                                <div className="mt-6 flex justify-end">

                                    <button
                                        type="button"
                                        onClick={() => setSelectedCalendarDay(null)}
                                        className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105"
                                    >
                                        Close
                                    </button>

                                </div>
                            </div>
                        </div>
                    )}

                    {/* Delete Holiday Confirmation Modal */}
                    {holidayToDelete && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
                            <div className="w-full max-w-md rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-6 shadow-2xl sm:p-7">

                                {/* Confirmation Icon */}
                                <div className="text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-400/30 bg-red-400/10">
                                        <span className="text-2xl font-bold text-red-300">
                                            !
                                        </span>
                                    </div>

                                    <h2 className="mt-4 text-xl font-bold text-white">
                                        Confirm Holiday Deletion
                                    </h2>

                                    <p className="mt-2 text-sm leading-relaxed text-[#C8D9E6]">
                                        Are you sure you want to delete{' '}
                                        <span className="font-semibold text-white">
                                            {holidayToDelete.holiday_name}
                                        </span>?
                                    </p>

                                    <p className="mt-2 text-xs text-[#A9DCEC]/70">
                                        This action cannot be undone.
                                    </p>

                                    {formError && (
                                        <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                                            {formError}
                                        </p>
                                    )}
                                </div>

                                {/* Confirmation Actions */}
                                <div className="mt-7 flex flex-wrap justify-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (savingSchedule) return;
                                            setHolidayToDelete(null);
                                            setFormError('');
                                        }}
                                        disabled={savingSchedule}
                                        className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={confirmDeleteHoliday}
                                        disabled={savingSchedule}
                                        className="rounded-xl border border-red-400/30 bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {savingSchedule ? 'Deleting...' : 'Yes, Delete'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Add / Edit Schedule Modal */}
                    {showScheduleModal && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                            onClick={() => setShowScheduleModal(false)}
                        >
                            <div
                                className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {/* Modal Header */}
                                <div className="mb-7 flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                            SCHEDULE MANAGEMENT
                                        </p>

                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            {editingSchedule ? 'Edit Work Schedule' : 'Add Work Schedule'}
                                        </h2>

                                        <p className="mt-1 text-sm text-[#C8D9E6]">
                                            Manage employee working days and hours.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setShowScheduleModal(false)}
                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        aria-label="Close schedule modal"
                                    >
                                        ×
                                    </button>
                                </div>

                                <form onSubmit={handleSaveSchedule} className="space-y-4">

                                    {/* Employee Information */}
                                    <div>
                                        <h3 className="text-base font-semibold text-white">
                                            Employee Information
                                        </h3>

                                        <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                                            <label className="mb-2 block text-sm font-medium text-[#A9DCEC]">
                                                Employee
                                            </label>

                                            <select
                                                name="employee_id"
                                                value={scheduleForm.employee_id}
                                                onChange={handleScheduleFormChange}
                                                required
                                                className="tymly-select w-full"
                                            >
                                                <option value="">Select Employee</option>

                                                {employees.map((employee) => (
                                                    <option
                                                        key={employee.employee_id}
                                                        value={employee.employee_id}
                                                    >
                                                        {employee.employee_code} - {employee.first_name} {employee.last_name}
                                                    </option>
                                                ))}
                                            </select>

                                            <label className="mb-2 mt-4 block text-sm font-medium text-[#A9DCEC]">
                                                Day of Week
                                            </label>

                                            <select
                                                name="day_of_week"
                                                value={scheduleForm.day_of_week}
                                                onChange={handleScheduleFormChange}
                                                required
                                                className="tymly-select w-full"
                                            >
                                                <option value="1">Monday</option>
                                                <option value="2">Tuesday</option>
                                                <option value="3">Wednesday</option>
                                                <option value="4">Thursday</option>
                                                <option value="5">Friday</option>
                                                <option value="6">Saturday</option>
                                                <option value="7">Sunday</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Working Hours */}
                                    <div>
                                        <h3 className="text-base font-semibold text-white">
                                            Working Hours
                                        </h3>

                                        <div className="mt-3 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                                            <div>
                                                <label className="mb-2 block text-xs text-[#A9DCEC]">
                                                    Start Time
                                                </label>

                                                <input
                                                    type="time"
                                                    name="start_time"
                                                    value={scheduleForm.start_time}
                                                    onChange={handleScheduleFormChange}
                                                    required
                                                    className="tymly-input w-full"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs text-[#A9DCEC]">
                                                    End Time
                                                </label>

                                                <input
                                                    type="time"
                                                    name="end_time"
                                                    value={scheduleForm.end_time}
                                                    onChange={handleScheduleFormChange}
                                                    required
                                                    className="tymly-input w-full"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Effective Dates */}
                                    <div>
                                        <h3 className="text-base font-semibold text-white">
                                            Effective Dates
                                        </h3>

                                        <div className="mt-3 space-y-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                                            <div>
                                                <label className="mb-2 block text-xs text-[#A9DCEC]">
                                                    Effective From
                                                </label>

                                                <input
                                                    type="date"
                                                    name="effective_from"
                                                    value={scheduleForm.effective_from}
                                                    onChange={handleScheduleFormChange}
                                                    required
                                                    className="tymly-input w-full"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs text-[#A9DCEC]">
                                                    Effective Until <span className="text-white/50">(Optional)</span>
                                                </label>

                                                <input
                                                    type="date"
                                                    name="effective_until"
                                                    value={scheduleForm.effective_until}
                                                    onChange={handleScheduleFormChange}
                                                    min={scheduleForm.effective_from || undefined}
                                                    className="tymly-input w-full"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Error Message */}
                                    {formError && (
                                        <div className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                                            {formError}
                                        </div>
                                    )}

                                    {/* Modal Actions */}
                                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setShowScheduleModal(false)}
                                            disabled={savingSchedule}
                                            className="rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2 text-sm font-semibold text-[#DDF7FF] shadow-sm transition hover:bg-[#A9DCEC]/30 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={savingSchedule}
                                            className="whitespace-nowrap rounded-lg border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {savingSchedule
                                                ? 'Saving...'
                                                : editingSchedule
                                                ? 'Update Schedule'
                                                : 'Save Schedule'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Add / Edit Holiday Modal */}
                    {showHolidayModal && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                            onClick={() => setShowHolidayModal(false)}
                        >
                            <div
                                className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="mb-6 flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] font-bold tracking-widest text-amber-300">
                                            HOLIDAY MANAGEMENT
                                        </p>

                                        <h3 className="mt-1 text-xl font-bold text-white">
                                            {editingHoliday ? 'Edit Holiday' : 'Add Holiday'}
                                        </h3>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setShowHolidayModal(false)}
                                        className="rounded-lg px-3 py-2 text-white/70 hover:bg-white/10 hover:text-white"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <form onSubmit={handleSaveHoliday} className="space-y-4">

                                    {/* Holiday Name */}
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-white">
                                            Holiday Name
                                        </label>

                                        <input
                                            type="text"
                                            name="holiday_name"
                                            value={holidayForm.holiday_name}
                                            onChange={(e) =>
                                                setHolidayForm({
                                                    ...holidayForm,
                                                    holiday_name: e.target.value,
                                                })
                                            }
                                            placeholder="e.g. Christmas Day"
                                            required
                                            className="w-full rounded-xl border border-white/20 bg-[#10283E] px-4 py-3 text-sm text-white outline-none focus:border-[#A9DCEC]"
                                        />
                                    </div>

                                    {/* Holiday Date */}
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-white">
                                            Holiday Date
                                        </label>

                                        <input
                                            type="date"
                                            name="holiday_date"
                                            value={holidayForm.holiday_date}
                                            onChange={(e) =>
                                                setHolidayForm({
                                                    ...holidayForm,
                                                    holiday_date: e.target.value,
                                                })
                                            }
                                            required
                                            className="w-full rounded-xl border border-white/20 bg-[#10283E] px-4 py-3 text-sm text-white outline-none focus:border-[#A9DCEC]"
                                        />
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-white">
                                            Description <span className="text-white/50">(Optional)</span>
                                        </label>

                                        <textarea
                                            name="description"
                                            value={holidayForm.description}
                                            onChange={(e) =>
                                                setHolidayForm({
                                                    ...holidayForm,
                                                    description: e.target.value,
                                                })
                                            }
                                            rows="3"
                                            placeholder="Enter additional details about this holiday..."
                                            className="w-full resize-none rounded-xl border border-white/20 bg-[#10283E] px-4 py-3 text-sm text-white outline-none focus:border-[#A9DCEC]"
                                        />
                                    </div>

                                    {/* Working Day */}
                                    <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
                                        <label className="flex cursor-pointer items-start gap-3">
                                            <input
                                                type="checkbox"
                                                checked={holidayForm.is_working_day}
                                                onChange={(e) =>
                                                    setHolidayForm({
                                                        ...holidayForm,
                                                        is_working_day: e.target.checked,
                                                    })
                                                }
                                                className="mt-1 h-4 w-4 accent-[#A9DCEC]"
                                            />

                                            <div>
                                                <p className="text-sm font-semibold text-white">
                                                    Working Day
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Check this if employees are still expected to work on this holiday.
                                                </p>
                                            </div>
                                        </label>
                                    </div>

                                    {/* Error Message */}
                                    {formError && (
                                        <div className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                                            {formError}
                                        </div>
                                    )}

                                    {/* Modal Actions */}
                                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

                                        <button
                                            type="button"
                                            onClick={() => setShowHolidayModal(false)}
                                            disabled={savingSchedule}
                                            className="rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2 text-sm font-semibold text-[#DDF7FF] shadow-sm transition hover:bg-[#A9DCEC]/30"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={savingSchedule}
                                            className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {savingSchedule
                                                ? 'Saving...'
                                                : editingHoliday
                                                ? 'Update Holiday'
                                                : 'Save Holiday'}
                                        </button>

                                    </div>
                                </form>
                            </div>
                        </div>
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

export default AdminCalendar;
