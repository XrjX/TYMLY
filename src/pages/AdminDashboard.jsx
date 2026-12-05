import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';
import TymlyLogo from '../components/TymlyLogo';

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

  const formatWorkDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleDateString('en-PH', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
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
          `${API_BASE_URL}/api/dashboard`,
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

  return (
    <div className="tymly-page">
      <DashboardBackground />

      {/* ADMIN SIDEBAR */}
      <DashboardSidebar role="admin" />

      {/* MAIN CONTENT */}
      <main className="tymly-main">
        <div className="tymly-page-container">

          {/* HEADER */}
          <header className="tymly-header">

            <div className="tymly-dashboard-brand">

              <div className="tymly-dashboard-logo">
                  <TymlyLogo />
              </div>

              <div>
                <h1 className="tymly-dashboard-brand-name">
                  TYMLY<span>.</span>
                </h1>

                <p className="tymly-dashboard-brand-label">
                  ADMINISTRATION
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

          {/* WELCOME SECTION */}
          <section className="tymly-page-intro">
            <p className="tymly-eyebrow">
              ADMINISTRATOR / OVERVIEW
            </p>

            <h2 className="tymly-page-title">
              Welcome to TYMLY.
            </h2>

            <p className="tymly-page-description">
              Here's an overview of your employee management system.
            </p>

            <div className="tymly-title-accent" />
          </section>

          {/* EMPLOYEE STATISTICS */}
          <section className="tymly-section">

            <div className="tymly-dashboard-section-heading">
              <h3 className="tymly-dashboard-section-title">
                Employee Overview
              </h3>

              <p className="tymly-dashboard-section-description">
                Current employee records from your database.
              </p>
            </div>

            {error && (
              <div className="tymly-dashboard-error">
                {error}
              </div>
            )}

            <div className="tymly-dashboard-stat-grid">

              {/* TOTAL EMPLOYEES */}
              <div className="tymly-glass-card tymly-stat-card min-w-0">
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <p className="tymly-stat-card-label">
                    Total Employees
                  </p>

                  <span className="tymly-stat-card-icon">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </span>
                </div>

                <p className="tymly-stat-card-value">
                  {loading ? '—' : dashboardData?.total_employees ?? 0}
                </p>

                <p className="tymly-stat-card-description">
                  Registered employee records
                </p>

                <div className="tymly-stat-card-highlight" />
              </div>

              {/* ACTIVE EMPLOYEES */}
              <div className="tymly-glass-card tymly-stat-card min-w-0">
                <div className="tymly-card-glow tymly-card-glow-green" />

                <div className="tymly-stat-card-content">
                  <p className="tymly-stat-card-label">
                    Active Employees
                  </p>

                  <span className="tymly-stat-card-icon">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <path d="m16 11 2 2 4-4" />
                    </svg>
                  </span>
                </div>

                <p className="tymly-stat-card-value">
                  {loading ? '—' : Number(dashboardData?.active_employees ?? 0)}
                </p>

                <p className="tymly-stat-card-description">
                  Currently active
                </p>

                <div className="tymly-stat-card-highlight" />
              </div>

              {/* PRESENT TODAY */}
              <div className="tymly-glass-card tymly-stat-card min-w-0">
                <div className="tymly-card-glow" />

                <div className="tymly-stat-card-content">
                  <p className="tymly-stat-card-label">
                    Present Today
                  </p>

                  <span className="tymly-stat-card-icon">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                  </span>
                </div>

                <p className="tymly-stat-card-value">
                  {loading ? '—' : Number(dashboardData?.present_today ?? 0)}
                </p>

                <p className="tymly-stat-card-description">
                  Employees who timed in today
                </p>

                <div className="tymly-stat-card-highlight" />
              </div>

            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="tymly-section">

            <div className="tymly-dashboard-section-heading">
              <h3 className="tymly-dashboard-section-title">
                Quick Access
              </h3>

              <p className="tymly-dashboard-section-description">
                Navigate to your management tools.
              </p>
            </div>

            <div className="tymly-dashboard-quick-grid">

              {/* EMPLOYEE MANAGEMENT */}
              <Link
                to="/admin/employees"
                className="tymly-glass-card tymly-quick-card min-w-0"
              >
                <div className="tymly-quick-card-glow" />

                <div className="tymly-quick-card-content">
                  <div className="tymly-stat-card-content">
                    <h4 className="tymly-quick-card-title">
                      Employee Management
                    </h4>

                    <div className="tymly-stat-card-icon tymly-quick-card-icon">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="10" cy="7" r="4" />
                        <path d="M20 8v6M17 11h6" />
                      </svg>
                    </div>
                  </div>

                  <p className="tymly-quick-card-description">
                    View and manage employee records and information.
                  </p>

                  <p className="tymly-quick-card-action">
                    Manage Employees
                    <span>→</span>
                  </p>
                </div>
              </Link>

              {/* ATTENDANCE MANAGEMENT */}
              <Link
                to="/admin/attendance"
                className="tymly-glass-card tymly-quick-card min-w-0"
              >
                <div className="tymly-quick-card-glow" />

                <div className="tymly-quick-card-content">
                  <div className="tymly-stat-card-content">
                    <h4 className="tymly-quick-card-title">
                      Attendance Management
                    </h4>

                    <div className="tymly-stat-card-icon tymly-quick-card-icon">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                        <path d="m8 15 2 2 4-4" />
                      </svg>
                    </div>
                  </div>
                  <p className="tymly-quick-card-description">
                    Monitor employee attendance, time records, and working hours.
                  </p>

                  <p className="tymly-quick-card-action">
                    Manage Attendance
                    <span>→</span>
                  </p>
                </div>
              </Link>

              {/* LEAVE MANAGEMENT */}
              <Link
                to="/admin/leave"
                className="tymly-glass-card tymly-quick-card min-w-0"
              >
                <div className="tymly-quick-card-glow" />

                <div className="tymly-quick-card-content">
                  <div className="tymly-stat-card-content">
                    <h4 className="tymly-quick-card-title">
                      Leave Management
                    </h4>

                    <div className="tymly-stat-card-icon tymly-quick-card-icon">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                        <circle cx="12" cy="15" r="3" />
                        <path d="M12 13.5v1.5l1 1" />
                      </svg>
                    </div>
                  </div>
                  <p className="tymly-quick-card-description">
                    Review employee leave requests and manage approvals.
                  </p>

                  <p className="tymly-quick-card-action">
                    Manage Leave Requests
                    <span>→</span>
                  </p>
                </div>
              </Link>

            </div>
          </section>

          {/* RECENT ATTENDANCE ACTIVITY */}
          <section className="tymly-section">

            <div className="tymly-dashboard-section-heading">
              <h3 className="tymly-dashboard-section-title">
                Recent Attendance Activity
              </h3>

              <p className="tymly-dashboard-section-description">
                Latest employee attendance records.
              </p>
            </div>

            <div className="tymly-glass-card">

              {loading ? (
                <div className="tymly-loading-container">
                  <div className="tymly-loading-spinner" />
                  <p className="tymly-loading-text">
                    Loading attendance activity...
                  </p>
                </div>
              ) : dashboardData?.recent_activity?.length > 0 ? (
                <div className="tymly-dashboard-table-wrapper">
                  <table className="tymly-dashboard-table min-w-[650px]">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Work Date</th>
                        <th>Time In</th>
                        <th>Time Out</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboardData.recent_activity.map((record) => (
                        <tr key={record.attendance_id}>
                          <td className="tymly-table-employee">
                            {record.first_name} {record.last_name}
                          </td>

                          <td>{formatWorkDate(record.work_date)}</td>

                          <td>{formatDateTime(record.time_in)}</td>

                          <td>{formatDateTime(record.time_out)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="tymly-dashboard-message">
                  <p className="tymly-dashboard-empty-title">
                    No attendance activity yet.
                  </p>

                  <p className="tymly-dashboard-empty-description">
                    Employee attendance records will appear here once available.
                  </p>
                </div>
              )}

            </div>
          </section>

          {/* FOOTER */}
          <footer className="tymly-dashboard-footer">
            TYMLY · Time. People. Payroll.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
