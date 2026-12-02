
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function StaffAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAttendanceHistory = async () => {
      try {
        const response = await fetch(
          'http://localhost:5001/api/attendance/history',
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Unable to load attendance history.');
        }

        setRecords(result.data || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceHistory();
  }, []);

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-PH', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (time) => {
    if (!time) return '—';

    return new Date(time).toLocaleTimeString('en-PH', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusStyle = (status) => {
    const normalizedStatus = String(status || '')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');

    const styles = {
      completed: 'border-blue-400/30 bg-blue-400/10 text-blue-300',
      undertime: 'border-orange-400/30 bg-orange-400/10 text-orange-300',
      overtime: 'border-purple-400/30 bg-purple-400/10 text-purple-300',
      in_progress: 'border-green-400/30 bg-green-400/10 text-green-300'
    };

    return styles[normalizedStatus] || 'border-gray-400/30 bg-gray-400/10 text-gray-300';
  };

  const glassCard =
    "rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-white/[0.04] p-5 shadow-[0_12px_35px_rgba(3,15,27,0.20),inset_0_1px_0_rgba(255,255,255,0.20)] backdrop-blur-2xl";

  return (
    <div className="relative flex min-h-screen bg-[#10283E]">
      <DashboardBackground />

      <DashboardSidebar role="staff" />

      <main className="relative z-10 min-h-screen min-w-0 flex-1 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Page header */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/[0.09] px-5 py-5 shadow-[0_12px_35px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl">

              <div>
                  <p className="text-[10px] font-bold tracking-[0.22em] text-[#A9DCEC]">
                      TYMLY / STAFF
                  </p>

                  <h1 className="mt-2 text-xl font-extrabold tracking-wide text-white sm:text-2xl">
                      My Attendance
                  </h1>

                  <p className="mt-1 text-xs text-white/60">
                      Review your daily attendance records and working hours.
                  </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-3 backdrop-blur-xl">
                  <span className="h-2 w-2 rounded-full bg-[#A9DCEC] shadow-[0_0_10px_rgba(169,220,236,0.9)]" />
                  <span className="text-xs font-semibold tracking-wide text-[#C8D9E6]">
                      STAFF PORTAL
                  </span>
              </div>

          </header>

          {/* Attendance Records */}
          <section className={glassCard}>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-white">
                Attendance History
              </h2>

              <p className="mt-1 text-sm text-white/55">
                Your recorded Time In, Time Out, and paid working hours.
              </p>
            </div>

            {loading ? (
              <p className="py-8 text-center text-sm text-white/60">
                Loading attendance records...
              </p>
            ) : error ? (
              <p className="py-8 text-center text-sm text-red-300">
                {error}
              </p>
            ) : records.length === 0 ? (
              <p className="py-8 text-center text-sm text-white/60">
                No attendance records found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="border-b border-white/15 text-xs uppercase tracking-wider text-[#A9DCEC]">
                      <th className="px-4 py-4">Work Date</th>
                      <th className="px-4 py-4">Time In</th>
                      <th className="px-4 py-4">Time Out</th>
                      <th className="px-4 py-4">Hours Worked</th>
                      <th className="px-4 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((record) => (
                      <tr
                        key={record.attendance_id}
                        className="border-b border-white/10 text-sm text-white/80 transition hover:bg-white/[0.05]"
                      >
                        <td className="px-4 py-4 font-medium text-white">
                          {formatDate(record.work_date)}
                        </td>

                        <td className="px-4 py-4">
                          {formatTime(record.time_in)}
                        </td>

                        <td className="px-4 py-4">
                          {formatTime(record.time_out)}
                        </td>

                        <td className="px-4 py-4 font-semibold text-[#C8F1FF]">
                          {record.total_hours !== null
                            ? `${Number(record.total_hours).toFixed(2)} hrs`
                            : 'In Progress'}
                        </td>

                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusStyle(record.shift_status)}`}>
                            {record.shift_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Footer */}
          <footer className="mt-9 border-t border-white/15 pt-5 text-center text-xs text-white/40">
            TYMLY · Time. People. Payroll.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default StaffAttendance;
