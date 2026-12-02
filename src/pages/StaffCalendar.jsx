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
                    fetch('http://localhost:5001/api/staff/schedule', { headers }),
                    fetch('http://localhost:5001/api/staff/holidays', { headers }),
                    fetch('http://localhost:5001/api/staff/approved-leaves', { headers }),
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
    
    const getEventDotColor = (type) => {
        switch (type) {
            case 'dayOff':
                return 'bg-rose-400';

            case 'holiday':
                return 'bg-amber-400';

            case 'leave':
                return 'bg-violet-400';

            default:
                return 'bg-gray-400';
        }
    };

    const glassCard =
        'rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl';

    return (
        <div className="relative flex min-h-screen bg-[#10283E]">
            <DashboardBackground />
            <DashboardSidebar role="staff" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
                <div className="relative z-10 mx-auto max-w-7xl space-y-5">

                    {/* Page Header */}
                    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/[0.09] px-5 py-5 shadow-lg backdrop-blur-2xl">
                        <div>
                            <p className="text-[10px] font-bold tracking-[0.22em] text-[#A9DCEC]">
                                TYMLY / STAFF
                            </p>

                            <h1 className="mt-2 text-xl font-extrabold tracking-wide text-white sm:text-2xl">
                                My Calendar
                            </h1>

                            <p className="mt-1 text-xs text-white/60">
                                View your work schedule, holidays, and approved leaves.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-3 backdrop-blur-xl">
                            <span className="h-2 w-2 rounded-full bg-[#A9DCEC]" />

                            <span className="text-xs font-semibold tracking-wide text-[#C8D9E6]">
                                STAFF PORTAL
                            </span>
                        </div>
                    </header>

                    {/* Calendar Navigation */}
                    {!loading && !error && (
                        <section className={`${glassCard} p-5`}>
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-white sm:text-2xl">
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
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white transition hover:border-white/20 hover:bg-white/10"
                                        aria-label="Previous month"
                                    >
                                        ←
                                    </button>

                                    <button
                                        type="button"
                                        onClick={goToToday}
                                        className="rounded-xl border border-[#A9DCEC]/30 bg-[#A9DCEC]/10 px-4 py-2 text-sm font-semibold text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                                    >
                                        Current Month
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => changeMonth(1)}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white transition hover:border-white/20 hover:bg-white/10"
                                        aria-label="Next month"
                                    >
                                        →
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Calendar Grid */}
                    {!loading && !error && (
                        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur-xl">

                            {/* Weekday Headings */}
                            <div className="grid grid-cols-7 border-b border-white/10 bg-white/[0.04]">
                                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(
                                    (day) => (
                                        <div
                                            key={day}
                                            className="py-3 text-center text-[9px] font-bold tracking-wider text-[#A9DCEC]/80 sm:text-xs"
                                        >
                                            {day}
                                        </div>
                                    )
                                )}
                            </div>

                            {/* Calendar Dates */}
                            <div className="grid grid-cols-7">
                                {calendarDays.map((day, index) => {
                                    const events = getDayEvents(day);

                                    const isCurrentMonth =
                                        day.getMonth() === currentDate.getMonth();

                                    const isToday =
                                        getDateString(day) ===
                                        getDateString(new Date());

                                    const isSelected =
                                        selectedCalendarDay &&
                                        getDateString(day) ===
                                        getDateString(selectedCalendarDay);

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => setSelectedCalendarDay(day)}
                                            className={`min-h-[90px] border-b border-r border-white/10 p-1.5 text-left transition sm:min-h-[125px] sm:p-2.5 ${
                                                isSelected
                                                    ? 'bg-sky-400/[0.10] ring-1 ring-inset ring-sky-300/50'
                                                    : 'hover:bg-white/[0.04]'
                                            } ${
                                                !isCurrentMonth
                                                    ? 'opacity-30'
                                                    : ''
                                            }`}
                                        >
                                            {/* Date */}
                                            <div className="flex items-center justify-between gap-1">
                                                <span
                                                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold sm:h-7 sm:w-7 sm:text-xs ${
                                                        isToday
                                                            ? 'bg-[#A9DCEC] text-[#10283E]'
                                                            : isSelected
                                                            ? 'text-sky-200'
                                                            : 'text-white'
                                                    }`}
                                                >
                                                    {day.getDate()}
                                                </span>

                                            </div>

                                            {/* Calendar Events */}
                                            <div className="mt-1.5 space-y-1 sm:mt-2">
                                                {events.slice(0, 3).map((event) => (
                                                    <div
                                                        key={event.id}
                                                        title={`${event.title}${event.details ? ` · ${event.details}` : ''}`}
                                                        className={`w-full overflow-hidden rounded-md px-1.5 py-1 text-left transition hover:brightness-125 ${
                                                            event.type === 'holiday'
                                                                ? 'bg-amber-400/15'
                                                                : event.type === 'dayOff'
                                                                ? 'bg-rose-400/15'
                                                                : 'bg-violet-400/15'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-1">
                                                            <p
                                                                className={`truncate text-[9px] font-semibold sm:text-[10px] ${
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
                                                                className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[7px] font-bold tracking-wide ${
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
                                                    <div className="flex items-center gap-1 rounded-md px-1.5 py-1 text-left text-[10px] font-semibold text-[#A9DCEC]">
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
                        </section>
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

                    {/* Selected Day Details */}
                    {!loading && !error && selectedCalendarDay && (
                        <section className="rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-5 shadow-2xl sm:p-6">
                            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-[10px] font-bold tracking-[0.18em] text-[#A9DCEC]">
                                        CALENDAR EVENTS
                                    </p>

                                    <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
                                        {selectedCalendarDay.toLocaleDateString(
                                            'en-US',
                                            {
                                                weekday: 'long',
                                                month: 'long',
                                                day: 'numeric',
                                                year: 'numeric',
                                            }
                                        )}
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedCalendarDay(null)}
                                    className="rounded-lg border border-white/20 bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-[#A9DCEC] transition hover:bg-white/15"
                                >
                                    Clear
                                </button>
                            </div>

                            {getDayEvents(selectedCalendarDay).length === 0 ? (
                                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center">
                                    <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] text-white/30">
                                        <span className="text-lg">—</span>
                                    </div>

                                    <p className="text-sm font-medium text-white/70">
                                        No scheduled events
                                    </p>

                                    <p className="mt-1 text-xs text-white/40">
                                        There are no schedules, holidays, or approved leaves for this date.
                                    </p>
                                </div>
                            ) : (
                            <div className="mt-5 max-h-80 space-y-2 overflow-y-auto">
                                {getDayEvents(selectedCalendarDay).map((event) => (
                                    <div
                                        key={event.id}
                                        className={`w-full rounded-xl border p-3 ${getEventBadgeColor(event.type)}`}
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold">
                                                {event.title}
                                            </p>

                                            {event.details && (
                                                <p className="mt-1 text-xs opacity-75">
                                                    {event.details}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            )}
                        </section>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className={`${glassCard} px-5 py-12 text-center`}>
                            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-[#A9DCEC]" />

                            <p className="text-sm font-medium text-[#A9DCEC]">
                                Loading calendar data...
                            </p>

                            <p className="mt-1 text-xs text-white/40">
                                Fetching your schedules, holidays, and approved leaves.
                            </p>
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
                    <footer className="mx-auto mt-8 max-w-7xl text-center text-xs text-blue-100/40">
                        TYMLY · Time. People. Payroll.
                    </footer>
                </div>
            </main>
        </div>
    );
}

export default StaffCalendar;