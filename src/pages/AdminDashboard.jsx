
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function AdminDashboard() {

    const formatDateTime = (value) => {
      if (!value) return '—';

      return new Date(value).toLocaleString('en-PH', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    };
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          'http://localhost:5001/api/dashboard',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to load dashboard data.'
          );
        }

        setDashboardData(data.data);        
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Reusable glass card styling
  const glassCard =
    "group relative overflow-hidden rounded-2xl border border-white/25 bg-gradient-to-br from-white/[0.17] via-white/[0.10] to-white/[0.05] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:border-white/40 hover:bg-white/[0.16] hover:shadow-[0_20px_40px_rgba(0,0,0,0.22),0_0_20px_rgba(169,220,236,0.10),inset_0_1px_0_rgba(255,255,255,0.25)]";

  const iconBox =
    "inline-flex rounded-xl border border-white/20 bg-white/[0.14] p-3 text-[#A9DCEC] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-300 group-hover:border-[#A9DCEC]/50 group-hover:bg-[#A9DCEC]/20 group-hover:shadow-[0_0_18px_rgba(169,220,236,0.22)]";

  return (
    <div className="relative flex min-h-screen bg-[#10283E]">
      <DashboardBackground />

      {/* ADMIN SIDEBAR */}
      <DashboardSidebar role="admin" />

      {/* MAIN CONTENT */}
      <main className="relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden px-4 py-8 sm:px-8 lg:px-10">

        {/* DASHBOARD CONTENT */}
        <div className="relative z-10 mx-auto max-w-7xl">

          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-gradient-to-r from-white/[0.15] to-white/[0.07] px-5 py-5 shadow-[0_12px_35px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">

            <div className="flex items-center gap-3">

              {/* Pixelated hourglass */}
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/25 bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_15px_rgba(0,0,0,0.12)]">

                <svg
                  width="29"
                  height="29"
                  viewBox="0 0 64 64"
                  fill="#A9DCEC"
                  shapeRendering="crispEdges"
                >
                  <rect x="9" y="4" width="46" height="6" />
                  <rect x="13" y="10" width="38" height="5" />
                  <rect x="13" y="15" width="5" height="12" />
                  <rect x="46" y="15" width="5" height="12" />
                  <rect x="22" y="20" width="5" height="5" />
                  <rect x="37" y="20" width="5" height="5" />
                  <rect x="27" y="25" width="5" height="5" />
                  <rect x="32" y="25" width="5" height="5" />
                  <rect x="18" y="27" width="5" height="5" />
                  <rect x="23" y="32" width="5" height="5" />
                  <rect x="28" y="37" width="8" height="5" />
                  <rect x="41" y="27" width="5" height="5" />
                  <rect x="36" y="32" width="5" height="5" />
                  <rect x="30" y="32" width="4" height="4" />
                  <rect x="18" y="42" width="5" height="5" />
                  <rect x="23" y="47" width="5" height="5" />
                  <rect x="36" y="47" width="5" height="5" />
                  <rect x="41" y="42" width="5" height="5" />
                  <rect x="28" y="42" width="8" height="5" />
                  <rect x="23" y="52" width="18" height="4" />
                  <rect x="13" y="56" width="38" height="4" />
                  <rect x="9" y="60" width="46" height="4" />
                </svg>

              </div>

              <div>
                <h1 className="text-xl font-extrabold tracking-wider text-white">
                  TYMLY<span className="text-[#A9DCEC]">.</span>
                </h1>

                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C8D9E6]">
                  ADMINISTRATION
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

          {/* WELCOME SECTION */}
          <section className="mb-9">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#A9DCEC]">
              ADMINISTRATOR / OVERVIEW
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Welcome to TYMLY.
            </h2>

            <p className="mt-2 text-sm text-white/65">
              Here's an overview of your employee management system.
            </p>

            <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#A9DCEC] to-[#397C98] shadow-[0_0_12px_rgba(169,220,236,0.5)]" />
          </section>

          {/* EMPLOYEE STATISTICS */}
          <section className="mb-9">

            <div className="mb-5">
              <h3 className="text-xl font-bold text-white">
                Employee Overview
              </h3>

              <p className="mt-1 text-sm text-white/55">
                Current employee records from your database.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-300/30 bg-red-500/10 p-4 text-sm text-red-200 backdrop-blur-xl">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

              {/* TOTAL EMPLOYEES */}
              <div className={glassCard}>

                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/15 blur-2xl transition group-hover:bg-[#A9DCEC]/25" />

                <div className="relative flex items-center justify-between">
                  <p className="text-sm font-medium text-white/75">
                    Total Employees
                  </p>

                  <span className={iconBox}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </span>
                </div>

                <p className="relative mt-4 text-4xl font-extrabold text-white">
                  {loading ? '—' : dashboardData?.total_employees ?? 0}
                </p>

                <p className="relative mt-2 text-xs text-[#A9DCEC]">
                  Registered employee records
                </p>

                <div className="relative mt-5 h-1 w-12 rounded-full bg-[#A9DCEC]/70 transition-all duration-300 group-hover:w-20 group-hover:bg-[#A9DCEC]" />

              </div>

              {/* ACTIVE EMPLOYEES */}
              <div className={glassCard}>

                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#8EE6C2]/15 blur-2xl transition group-hover:bg-[#8EE6C2]/25" />

                <div className="relative flex items-center justify-between">
                  <p className="text-sm font-medium text-white/75">
                    Active Employees
                  </p>

                  <span className={iconBox}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="10" />
                      <path d="m8 12 3 3 5-6" />
                    </svg>
                  </span>
                </div>

                <p className="relative mt-4 text-4xl font-extrabold text-white">
                  {loading ? '—' : Number(dashboardData?.active_employees ?? 0)}
                </p>

                <p className="relative mt-2 text-xs text-[#A9DCEC]">
                  Currently active
                </p>

                <div className="relative mt-5 h-1 w-12 rounded-full bg-[#A9DCEC]/70 transition-all duration-300 group-hover:w-20 group-hover:bg-[#A9DCEC]" />

                            </div>

              {/* PRESENT TODAY */}
              <div className={glassCard}>

                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A9DCEC]/15 blur-2xl transition group-hover:bg-[#A9DCEC]/25" />

                <div className="relative flex items-center justify-between">
                  <p className="text-sm font-medium text-white/75">
                    Present Today
                  </p>

                  <span className={iconBox}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="10" />
                      <path d="m8 12 3 3 5-6" />
                    </svg>
                  </span>
                </div>

                <p className="relative mt-4 text-4xl font-extrabold text-white">
                  {loading ? '—' : Number(dashboardData?.present_today ?? 0)}
                </p>

                <p className="relative mt-2 text-xs text-[#A9DCEC]">
                  Employees who timed in today
                </p>

                <div className="relative mt-5 h-1 w-12 rounded-full bg-[#A9DCEC]/70 transition-all duration-300 group-hover:w-20 group-hover:bg-[#A9DCEC]" />

              </div>

            </div>
                    </section>

          {/* RECENT ATTENDANCE ACTIVITY */}
          <section className="mb-9">

            <div className="mb-5">
              <h3 className="text-xl font-bold text-white">
                Recent Attendance Activity
              </h3>

              <p className="mt-1 text-sm text-white/55">
                Latest employee attendance records.
              </p>
            </div>

            <div className={glassCard}>

              {loading ? (
                <p className="py-6 text-center text-sm text-white/60">
                  Loading attendance activity...
                </p>
              ) : dashboardData?.recent_activity?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/15 text-xs uppercase tracking-wider text-[#A9DCEC]">
                        <th className="px-4 py-3">Employee</th>
                        <th className="px-4 py-3">Work Date</th>
                        <th className="px-4 py-3">Time In</th>
                        <th className="px-4 py-3">Time Out</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboardData.recent_activity.map((record) => (
                        <tr
                          key={record.attendance_id}
                          className="border-b border-white/10 text-white/80 last:border-0"
                        >
                          <td className="px-4 py-4 font-medium text-white">
                            {record.first_name} {record.last_name}
                          </td>
                          <td className="px-4 py-4">
                          {record.work_date
                            ? new Date(record.work_date).toLocaleDateString('en-PH', {
                                timeZone: 'Asia/Manila',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : '—'}
                        </td>
                          <td className="px-4 py-4">
                            {formatDateTime(record.time_in)}
                          </td>
                          <td className="px-4 py-4">
                            {formatDateTime(record.time_out)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-white/80">
                    No attendance activity yet.
                  </p>
                  <p className="mt-2 text-xs text-white/50">
                    Employee attendance records will appear here once available.
                  </p>
                </div>
              )}

            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="mb-9">

            <div className="mb-5">
              <h3 className="text-xl font-bold text-white">
                Quick Access
              </h3>

              <p className="mt-1 text-sm text-white/55">
                Navigate to your management tools.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {/* EMPLOYEE MANAGEMENT */}
              <Link
                to="/admin/employees"
                className={`${glassCard} block`}
              >

                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#A9DCEC]/10 blur-2xl transition duration-300 group-hover:bg-[#A9DCEC]/25" />

                <div className="relative">
                  <div className={iconBox}>
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <path d="M20 8v6M17 11h6" />
                    </svg>
                  </div>

                  <h4 className="mt-5 text-lg font-bold text-white">
                    Employee Management
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-white/60">
                    View and manage employee records and information.
                  </p>

                  <p className="mt-5 flex items-center gap-2 text-xs font-bold text-[#A9DCEC] transition-all duration-300 group-hover:gap-4 group-hover:text-white">
                    Manage Employees
                    <span>→</span>
                  </p>
                </div>

              </Link>

              {/* ATTENDANCE */}
              <div className={`${glassCard} cursor-default`}>

                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#A9DCEC]/10 blur-2xl transition duration-300 group-hover:bg-[#A9DCEC]/20" />

                <div className="relative">
                  <div className={iconBox}>
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </div>

                  <h4 className="mt-5 text-lg font-bold text-white">
                    Attendance Management
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-white/60">
                    Monitor employee time-in, time-out, and work hours.
                  </p>

                  <p className="mt-5 text-xs font-bold text-[#A9DCEC]/70">
                    Coming in a later phase
                  </p>
                </div>

              </div>

              {/* WORK SCHEDULE */}
              <div className={`${glassCard} cursor-default`}>

                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#A9DCEC]/10 blur-2xl transition duration-300 group-hover:bg-[#A9DCEC]/20" />

                <div className="relative">
                  <div className={iconBox}>
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 10h18" />
                    </svg>
                  </div>

                  <h4 className="mt-5 text-lg font-bold text-white">
                    Work Schedule
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-white/60">
                    Organize employee schedules and working days.
                  </p>

                  <p className="mt-5 text-xs font-bold text-[#A9DCEC]/70">
                    Coming in a later phase
                  </p>
                </div>

              </div>

            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-white/15 pt-5 text-center text-xs text-white/40">
            TYMLY · Time. People. Payroll.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
