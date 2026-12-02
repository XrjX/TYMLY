
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function StaffProfile() {
    const [staff, setStaff] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStaffProfile = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5001/api/staff/me',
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
        <div className="relative flex min-h-screen bg-[#10283E]">
            <DashboardBackground />

            <DashboardSidebar role="staff" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 px-4 py-8 sm:px-8">
                <div className="mx-auto max-w-7xl">

                    {/* Header */}
                    <header className="mb-10 flex items-center justify-between rounded-2xl border border-white/25 bg-gradient-to-r from-white/[0.13] to-white/[0.05] px-5 py-4 shadow-[0_12px_35px_rgba(3,15,27,0.20)] backdrop-blur-2xl">
                        <div>
                            <h1 className="text-xl font-extrabold tracking-wider text-white">
                                TYMLY<span className="text-[#A9DCEC]">.</span>
                            </h1>
                            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C8D9E6]">
                                STAFF PORTAL
                            </p>
                        </div>
                    </header>

                    {/* Page title */}
                    <section className="mb-9">
                        <p className="text-xs font-semibold tracking-[0.22em] text-[#A9DCEC]">
                            STAFF / PERSONAL INFORMATION
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
                            My Profile
                        </h2>

                        <p className="mt-2 text-sm text-white/65">
                            View your personal and employment information.
                        </p>

                        <div className="mt-5 h-1 w-16 rounded-full bg-[#A9DCEC] shadow-[0_0_12px_rgba(169,220,236,0.65)]" />
                    </section>

                    {/* Profile content */}
                    <section className="rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.13] via-white/[0.07] to-white/[0.04] p-6 shadow-[0_12px_35px_rgba(3,15,27,0.20)] backdrop-blur-2xl sm:p-8">

                        {loading ? (
                            <p className="py-10 text-center text-sm text-white/60">
                                Loading your profile...
                            </p>
                        ) : error ? (
                            <p className="py-10 text-center text-sm text-red-300">
                                {error}
                            </p>
                        ) : staff ? (
                            <>
                                {/* Profile heading */}
                                <div className="mb-8 flex flex-wrap items-center gap-4 border-b border-white/15 pb-6">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#A9DCEC]/30 bg-[#A9DCEC]/15 text-2xl font-extrabold text-[#C8F1FF]">
                                        {staff.first_name?.charAt(0)}
                                        {staff.last_name?.charAt(0)}
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold text-white">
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
                                    <h3 className="mb-5 text-lg font-bold text-white">
                                        Employee Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                        {profileFields.map((field) => (
                                            <div
                                                key={field.label}
                                                className="rounded-xl border border-white/15 bg-white/[0.06] p-4"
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
