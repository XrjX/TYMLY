
  import { useEffect, useState } from 'react';
  import DashboardSidebar from '../components/DashboardSidebar';
  import DashboardBackground from '../components/DashboardBackground';
  import TymlyLogo from '../components/TymlyLogo';

  function StaffAttendance() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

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

    const totalPages = Math.max(1, Math.ceil(records.length / pageSize));

    const paginatedRecords = records.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );

    const startRecord =
      records.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;

    const endRecord = Math.min(currentPage * pageSize, records.length);

    useEffect(() => {
      setCurrentPage(1);
    }, [pageSize]);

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

    return (
      <div className="tymly-page">
        <DashboardBackground />

        <DashboardSidebar role="staff" />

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
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 10h18" />
                            <path d="m9 15 2 2 4-4" />
                        </svg>
                    </div>

                    <div>
                        <h1 className="tymly-dashboard-brand-name">
                            TYMLY<span>.</span>
                        </h1>

                        <p className="tymly-dashboard-brand-label">
                            ATTENDANCE MANAGEMENT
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

            <div className="tymly-page-intro">
              <p className="tymly-eyebrow">STAFF / ATTENDANCE</p>
              <h2 className="tymly-page-title">My Attendance</h2>
              <p className="tymly-page-description">
                Review your daily attendance records and working hours.
              </p>

              <div className="tymly-title-accent" />

            </div>

            {/* Attendance Records */}
            <section className="tymly-glass-card">
              <div className="mb-5">
                <h2 className="tymly-section-title">Attendance History</h2>
                <p className="tymly-section-description">
                  Your recorded Time In, Time Out, and paid working hours.
                </p>
              </div>

              {loading ? (
              <p className="tymly-dashboard-message">
                Loading attendance records...
              </p>
            ) : error ? (
              <p className="tymly-dashboard-message !text-red-300">
                {error}
              </p>
            ) : records.length === 0 ? (
              <p className="tymly-dashboard-message">
                No attendance records found.
              </p>
            ) : (
                <div className="tymly-dashboard-table-wrapper">
                  <table className="tymly-dashboard-table min-w-[650px]">
                    <thead>
                      <tr>
                        <th>Work Date</th>
                        <th>Time In</th>
                        <th>Time Out</th>
                        <th>Hours Worked</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedRecords.map((record) => (
                        <tr key={record.attendance_id}>
                          <td className="tymly-table-employee">
                            {formatDate(record.work_date)}
                          </td>

                          <td>{formatTime(record.time_in)}</td>

                          <td>{formatTime(record.time_out)}</td>

                          <td className="tymly-table-highlight">
                            {record.total_hours !== null
                              ? `${Number(record.total_hours).toFixed(2)} hrs`
                              : 'In Progress'}
                          </td>

                          <td>
                            <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusStyle(record.shift_status)}`}>
                              {record.shift_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="tymly-pagination">
                    <div className="tymly-pagination-summary">
                      Showing {startRecord}
                      {'–'}
                      {endRecord}
                      {' of '}
                      {records.length} attendance records
                    </div>

                    <div className="tymly-pagination-controls">
                      <div className="tymly-pagination-page-size">
                        <label
                          htmlFor="staff-attendance-page-size"
                          className="tymly-pagination-label"
                        >
                          Rows per page
                        </label>

                        <select
                          id="staff-attendance-page-size"
                          value={pageSize}
                          onChange={(e) => setPageSize(Number(e.target.value))}
                          className="tymly-select !w-auto !py-2"
                        >
                          <option value={10}>10</option>
                          <option value={20}>20</option>
                          <option value={50}>50</option>
                          <option value={70}>70</option>
                        </select>
                      </div>

                      <div className="tymly-pagination-navigation">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                          disabled={currentPage === 1}
                          className="tymly-pagination-button"
                        >
                          Previous
                        </button>

                        <span className="tymly-pagination-current">
                          Page {currentPage} of {totalPages}
                        </span>

                        <button
                          type="button"
                          onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
                          disabled={currentPage >= totalPages}
                          className="tymly-pagination-button"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="tymly-dashboard-footer mt-9">
              TYMLY · Time. People. Payroll.
            </footer>

          </div>
        </main>
      </div>
    );
  }

  export default StaffAttendance;
