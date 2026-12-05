import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';
import { UserRound } from 'lucide-react';

function StaffProfile() {
    const [staff, setStaff] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStaffProfile = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/staff/me`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || 'Unable to load employee profile.'
                    );
                }

                setStaff(result.data || result);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStaffProfile();
    }, []);

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            timeZone: 'UTC'
        });
    };

    const profileFields = [
        { label: 'Employee Code', value: staff?.employee_code },
        { label: 'First Name', value: staff?.first_name },
        { label: 'Last Name', value: staff?.last_name },
        { label: 'Email Address', value: staff?.email },
        { label: 'Phone Number', value: staff?.phone },
        { label: 'Department', value: staff?.department },
        { label: 'Position', value: staff?.position },
        { label: 'Employment Status', value: staff?.employment_status },
        { label: 'Date Hired', value: formatDate(staff?.date_hired) }
    ];

    return (
        <div className="tymly-page">
            <DashboardBackground />

            <DashboardSidebar role="staff" />

            <main className="tymly-main">
                <div className="tymly-page-container">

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
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 21a8 8 0 0 1 16 0" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>

                                <p className="tymly-dashboard-brand-label">
                                    MY PROFILE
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

                    {/* Page title */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">STAFF / PERSONAL INFORMATION</p>

                        <h2 className="tymly-page-title">My Profile</h2>

                        <p className="tymly-page-description">
                            View your personal and employment information.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* Profile content */}
                    <section className="tymly-glass-card">

                        {loading ? (
                            <div className="tymly-loading-container">
                                <div className="tymly-loading-spinner" />
                                <p className="tymly-loading-text">
                                    Loading your profile...
                                </p>
                            </div>
                        ) : error ? (
                            <p className="py-10 text-center text-sm text-red-300">
                                {error}
                            </p>
                        ) : staff ? (
                            <>
                                {/* Profile heading */}
                                <div className="mb-8 flex flex-wrap items-center gap-4 border-b border-white/15 pb-6">
                                    <div className="tymly-dashboard-logo flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-extrabold text-[#C8F1FF]">
                                        {staff.first_name?.charAt(0)}
                                        {staff.last_name?.charAt(0)}
                                    </div>

                                    <div>
                                        <h3 className="tymly-section-title">
                                            {staff.first_name} {staff.last_name}
                                        </h3>
                                        <p className="mt-1 text-sm text-[#A9DCEC]">
                                            {staff.position || 'Employee'}
                                        </p>
                                        <p className="mt-1 text-xs text-white/50">
                                            {staff.employee_code}
                                        </p>
                                    </div>
                                </div>

                                {/* Employee information */}
                                <div>
                                    <div className="mb-5">
                                        <h3 className="tymly-section-title">
                                            Employee Information
                                        </h3>
                                        <p className="tymly-section-description">
                                            Your registered personal and employment details.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                        {profileFields.map((field) => (
                                            <div
                                                key={field.label}
                                                className="tymly-shift-history-card"
                                            >
                                                <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
                                                    {field.label}
                                                </p>

                                                <p className="mt-2 break-words text-sm font-semibold text-white">
                                                    {field.value || 'Not available'}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <p className="mt-8 border-t border-white/15 pt-5 text-xs text-white/40">
                                    Contact your administrator if your employment information needs to be corrected.
                                </p>
                            </>
                        ) : null}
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

export default StaffProfile;
