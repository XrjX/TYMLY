import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';

function StaffCalendar() {
    const [schedules, setSchedules] = useState([]);
    const [holidays, setHolidays] = useState([]);
    const [approvedLeaves, setApprovedLeaves] = useState([]);

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedCalendarDay, setSelectedCalendarDay] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCalendarData = async () => {
            try {
                setLoading(true);
                setError('');

                const token = localStorage.getItem('token');

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [scheduleRes, holidayRes, leaveRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/staff/schedule`, { headers }),
                    fetch(`${API_BASE_URL}/api/staff/holidays`, { headers }),
                    fetch(`${API_BASE_URL}/api/staff/approved-leaves`, { headers }),
                ]);

                if (!scheduleRes.ok || !holidayRes.ok || !leaveRes.ok) {
                    throw new Error('Failed to load calendar data.');
                }

                const scheduleData = await scheduleRes.json();
                const holidayData = await holidayRes.json();
                const leaveData = await leaveRes.json();

                setSchedules(scheduleData.data || []);
                setHolidays(holidayData.data || []);
                setApprovedLeaves(leaveData.data || []);
            } catch (err) {
                setError(
                    err.message ||
                    'Something went wrong while loading the calendar.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCalendarData();
    }, []);

    // Format date as YYYY-MM-DD
    const getDateString = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    // Generate a complete 5-week calendar
    const getCalendarDays = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const startingDay = firstDay.getDay();

        const days = [];

        for (let i = 0; i < 35; i++) {
            days.push(
                new Date(year, month, 1 - startingDay + i)
            );
        }

        return days;
    };

    // Get events for a particular calendar date
    const getDayEvents = (date) => {
        const dateString = getDateString(date);
        const dayOfWeek = date.getDay();
        const scheduleDay = dayOfWeek === 0 ? 7 : dayOfWeek;

        const events = [];


        // Day Off
        const activeSchedules = schedules.filter((schedule) => {
            const effectiveFrom = schedule.effective_from
                ? schedule.effective_from.slice(0, 10)
                : null;

            const effectiveUntil = schedule.effective_until
                ? schedule.effective_until.slice(0, 10)
                : null;

            return (
                (!effectiveFrom || dateString >= effectiveFrom) &&
                (!effectiveUntil || dateString <= effectiveUntil)
            );
        });

        const isScheduledWorkday = activeSchedules.some(
            (schedule) => Number(schedule.day_of_week) === scheduleDay
        );

        if (activeSchedules.length > 0 && !isScheduledWorkday) {
            events.push({
                id: `day-off-${dateString}`,
                type: 'dayOff',
                title: 'Day Off',
                details: 'No assigned work schedule',
            });
        }

        // Holidays
        holidays.forEach((holiday) => {
            if (holiday.holiday_date?.slice(0, 10) === dateString) {
                events.push({
                    id: `holiday-${holiday.holiday_id}`,
                    type: 'holiday',
                    title: holiday.holiday_name,
                    details: holiday.is_working_day
                        ? 'Working Holiday'
                        : 'Non-Working Holiday',
                });
            }
        });

        // Approved leaves
        approvedLeaves.forEach((leave) => {
            const startDate = leave.start_date?.slice(0, 10);
            const endDate = leave.end_date?.slice(0, 10);

            if (
                startDate &&
                endDate &&
                dateString >= startDate &&
                dateString <= endDate
            ) {
                events.push({
                    id: `leave-${leave.request_id}`,
                    type: 'leave',
                    title: `${leave.leave_type} Leave`,
                    details: 'Approved Leave',
                });
            }
        });

        return events;
    };

    const calendarDays = getCalendarDays();

    const monthLabel = currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    // Month navigation
    const changeMonth = (amount) => {
        setCurrentDate((previousDate) => {
            return new Date(
                previousDate.getFullYear(),
                previousDate.getMonth() + amount,
                1
            );
        });

        setSelectedCalendarDay(null);
    };

    const goToToday = () => {
        setCurrentDate(new Date());
        setSelectedCalendarDay(null);
    };

    // Event colors
    const getEventBadgeColor = (type) => {
    switch (type) {
        case 'dayOff':
            return 'border-rose-400/30 bg-rose-400/10 text-rose-200';

        case 'holiday':
            return 'border-amber-400/30 bg-amber-400/10 text-amber-200';

        case 'leave':
            return 'border-violet-400/30 bg-violet-400/10 text-violet-200';

        default:
            return 'border-white/20 bg-white/10 text-white';
    }
};

    const glassCard =
        'rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl';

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
                                    MY SCHEDULE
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

                    {/* PAGE INTRO */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">
                            STAFF / CALENDAR
                        </p>

                        <h2 className="tymly-page-title">
                            My Calendar
                        </h2>

                        <p className="tymly-page-description">
                            View your work schedule, holidays, and approved leave days.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* Calendar Navigation */}
                    {!loading && !error && (
                        <section className="tymly-glass-card min-w-0 !p-3 sm:!p-5">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                <div>
                                    <h2 className="tymly-dashboard-section-title">
                                        {monthLabel}
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Monthly Work Calendar
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">

                                    <button
                                        type="button"
                                        onClick={() => changeMonth(-1)}
                                        className="rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2 text-sm font-semibold text-[#DDF7FF] shadow-sm transition hover:bg-[#A9DCEC]/30"
                                        aria-label="Previous month"
                                    >
                                        ← Previous
                                    </button>

                                    <button
                                        type="button"
                                        onClick={goToToday}
                                        className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-4 py-2 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105"
                                    >
                                        Today
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => changeMonth(1)}
                                        className="rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2 text-sm font-semibold text-[#DDF7FF] shadow-sm transition hover:bg-[#A9DCEC]/30"
                                        aria-label="Next month"
                                    >
                                        Next →
                                    </button>

                                </div>

                            </div>
                        </section>
                    )}

                    {/* Calendar Grid */}
                    {!loading && !error && (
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
                                    const events = getDayEvents(day);

                                    const isCurrentMonth =
                                        day.getMonth() === currentDate.getMonth();

                                    const isToday =
                                        getDateString(day) === getDateString(new Date());

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => setSelectedCalendarDay(day)}
                                            className={`flex min-h-[72px] min-w-0 w-full flex-col items-stretch justify-start border-b border-r border-white/10 p-1 text-left transition sm:min-h-[125px] sm:p-2.5 ${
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
                                                                : event.type === 'dayOff'
                                                                ? 'bg-rose-400/15'
                                                                : 'bg-violet-400/15'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-1">
                                                            <p
                                                                className={`truncate text-[8px] font-semibold sm:text-[9px] ${
                                                                    event.type === 'holiday'
                                                                        ? 'text-amber-300'
                                                                        : event.type === 'dayOff'
                                                                        ? 'text-rose-300'
                                                                        : 'text-violet-300'
                                                                }`}
                                                            >
                                                                {event.title}
                                                            </p>

                                                            <span
                                                                className={`hidden shrink-0 rounded-full border px-1 py-0 text-[6px] font-bold tracking-wide sm:inline-block ${
                                                                    event.type === 'holiday'
                                                                        ? 'border-amber-400/30 bg-amber-400/10 text-amber-200'
                                                                        : event.type === 'dayOff'
                                                                        ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                                                                        : 'border-violet-400/30 bg-violet-400/10 text-violet-200'
                                                                }`}
                                                            >
                                                                {event.type === 'holiday'
                                                                    ? 'HOLIDAY'
                                                                    : event.type === 'dayOff'
                                                                    ? 'DAY OFF'
                                                                    : 'ANNUAL LEAVE'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}

                                                {events.length > 3 && (
                                                    <div className="flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-[10px] font-semibold text-[#A9DCEC]">
                                                        <span>+{events.length - 3} more</span>

                                                        {events.slice(3).map((event) => (
                                                            <span
                                                                key={event.id}
                                                                className={`h-2 w-2 shrink-0 rounded-full ${
                                                                    event.type === 'holiday'
                                                                        ? 'bg-amber-400'
                                                                        : event.type === 'dayOff'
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
                                    {getDayEvents(selectedCalendarDay).length === 0 ? (
                                        <p className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/50">
                                            No calendar events for this date.
                                        </p>
                                    ) : (
                                        getDayEvents(selectedCalendarDay).map((event) => (
                                            <div
                                                key={event.id}
                                                className={`rounded-xl border p-4 ${
                                                    event.type === 'holiday'
                                                        ? 'border-amber-400/20 bg-amber-400/10'
                                                        : event.type === 'dayOff'
                                                        ? 'border-rose-400/20 bg-rose-400/10'
                                                        : 'border-violet-400/20 bg-violet-400/10'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-white">
                                                            {event.title}
                                                        </p>

                                                        <p className="mt-1 text-xs text-white/50">
                                                            {event.type === 'holiday'
                                                                ? 'Holiday'
                                                                : event.type === 'dayOff'
                                                                ? 'Employee Day Off'
                                                                : 'Approved Annual Leave'}
                                                        </p>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold ${
                                                            event.type === 'holiday'
                                                                ? 'bg-amber-400/15 text-amber-300'
                                                                : event.type === 'dayOff'
                                                                ? 'bg-rose-400/15 text-rose-300'
                                                                : 'bg-violet-400/15 text-violet-300'
                                                        }`}
                                                    >
                                                        {event.type === 'holiday'
                                                            ? 'HOLIDAY'
                                                            : event.type === 'dayOff'
                                                            ? 'DAY OFF'
                                                            : 'ANNUAL LEAVE'}
                                                    </span>
                                                </div>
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

                    {/* Loading State */}
                    {loading && (
                        <div className="tymly-glass-card mt-5">
                            <div className="tymly-loading-container">
                                <div className="tymly-loading-spinner" />
                                <p className="tymly-loading-text">
                                    Loading calendar data...
                                </p>
                                <p className="text-xs text-white/40">
                                    Fetching your schedules, holidays, and approved leaves.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="rounded-2xl border border-red-400/30 bg-red-400/[0.08] p-5">
                            <p className="text-sm font-semibold text-red-200">
                                Unable to load calendar
                            </p>

                            <p className="mt-1 text-xs text-red-200/70">
                                {error}
                            </p>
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

export default StaffCalendar;