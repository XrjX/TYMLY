import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';
import { UserRound } from 'lucide-react';

function StaffProfile() {
    const [staff, setStaff] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMessage, setProfileMessage] = useState('');
    const [profileError, setProfileError] = useState('');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState('');
    const [passwordError, setPasswordError] = useState('');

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

                const profile = result.data || result;

                setStaff(profile);
                setEmail(profile.email || '');
                setPhone(profile.phone || '');

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStaffProfile();
    }, []);

    const handleSaveProfile = async (event) => {
        event.preventDefault();

        setSavingProfile(true);
        setProfileMessage('');
        setProfileError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/staff/me`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        email,
                        phone
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Unable to update your profile.'
                );
            }

            setStaff((previous) => ({
                ...previous,
                email: result.data.email,
                phone: result.data.phone
            }));

            setProfileMessage('Your personal contact information has been updated successfully.');

        } catch (error) {
            setProfileError(error.message);
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async (event) => {
        event.preventDefault();

        setPasswordMessage('');
        setPasswordError('');

        if (newPassword !== confirmPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError('New password must be at least 8 characters long.');
            return;
        }

        setSavingPassword(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/staff/change-password`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Unable to change your password.'
                );
            }

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            setPasswordMessage('Your password has been changed successfully.');

        } catch (error) {
            setPasswordError(error.message);
        } finally {
            setSavingPassword(false);
        }
    };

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
        { label: 'Department', value: staff?.department },
        { label: 'Position', value: staff?.position },
        { label: 'Employment Status', value: staff?.employment_status },
        { label: 'Date Hired', value: formatDate(staff?.date_hired) }
    ];

    return (
        <div className="tymly-page">
            <DashboardBackground />

            <DashboardSidebar role="staff" />

            <main className="tymly-main relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden">
                <div className="tymly-page-container min-w-0">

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
                    <section className="tymly-glass-card min-w-0 !p-4 sm:!p-7">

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
                                <div className="mb-6 flex min-w-0 flex-wrap items-center gap-3 border-b border-white/15 pb-5 sm:mb-8 sm:gap-4 sm:pb-6">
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

                                {/* Editable contact information */}
                                <div className="mb-9 border-b border-white/15 pb-8">
                                    <div className="mb-5">
                                        <h3 className="tymly-section-title">
                                            Contact Information
                                        </h3>
                                        <p className="tymly-section-description">
                                            You may update your personal email address and phone number.
                                        </p>
                                    </div>

                                    <form onSubmit={handleSaveProfile}>
                                        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/60">
                                                    Personal Email Address
                                                </label>
                                                <input
                                                    type="email"
                                                    value={email}
                                                    onChange={(event) => setEmail(event.target.value)}
                                                    className="tymly-login-input w-full"
                                                    placeholder="Your personal email address"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/60">
                                                    Phone Number
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(event) => setPhone(event.target.value)}
                                                    className="tymly-login-input w-full"
                                                    placeholder="Enter your phone number"
                                                    maxLength={20}
                                                />
                                            </div>
                                        </div>

                                        {profileError && (
                                            <p className="mt-4 text-sm text-red-300">
                                                {profileError}
                                            </p>
                                        )}

                                        {profileMessage && (
                                            <p className="mt-4 text-sm text-[#A9DCEC]">
                                                {profileMessage}
                                            </p>
                                        )}

                                        <div className="mt-5 flex justify-stretch sm:justify-end">
                                            <button
                                                type="submit"
                                                disabled={savingProfile}
                                                className="tymly-timekeeping-action w-full justify-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                            >
                                                {savingProfile ? 'Saving Changes...' : 'Save Changes'}
                                            </button>
                                        </div>
                                    </form>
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
                                    <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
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

                                {/* Change password */}
                                <div className="mt-9 border-t border-white/15 pt-8">
                                    <div className="mb-5">
                                        <h3 className="tymly-section-title">
                                            Change Password
                                        </h3>
                                        <p className="tymly-section-description">
                                            Keep your account secure by using a password only you know.
                                        </p>
                                    </div>

                                    <form onSubmit={handleChangePassword}>
                                        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                                            <div className="sm:col-span-2">
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/60">
                                                    Current Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showCurrentPassword ? 'text' : 'password'}
                                                        value={currentPassword}
                                                        onChange={(event) => setCurrentPassword(event.target.value)}
                                                        className="tymly-login-input w-full pr-20"
                                                        placeholder="Enter your current password"
                                                        autoComplete="current-password"
                                                        required
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => setShowCurrentPassword((previous) => !previous)}
                                                        aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1.5 text-[11px] font-bold tracking-wider text-[#A9DCEC] transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
                                                    >
                                                        {showCurrentPassword ? 'HIDE' : 'SHOW'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/60">
                                                    New Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showNewPassword ? 'text' : 'password'}
                                                        value={newPassword}
                                                        onChange={(event) => setNewPassword(event.target.value)}
                                                        className="tymly-login-input w-full pr-20"
                                                        placeholder="At least 8 characters"
                                                        minLength={8}
                                                        autoComplete="new-password"
                                                        required
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => setShowNewPassword((previous) => !previous)}
                                                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1.5 text-[11px] font-bold tracking-wider text-[#A9DCEC] transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
                                                    >
                                                        {showNewPassword ? 'HIDE' : 'SHOW'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/60">
                                                    Confirm New Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showConfirmPassword ? 'text' : 'password'}
                                                        value={confirmPassword}
                                                        onChange={(event) => setConfirmPassword(event.target.value)}
                                                        className="tymly-login-input w-full pr-20"
                                                        placeholder="Re-enter your new password"
                                                        minLength={8}
                                                        autoComplete="new-password"
                                                        required
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => setShowConfirmPassword((previous) => !previous)}
                                                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1.5 text-[11px] font-bold tracking-wider text-[#A9DCEC] transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
                                                    >
                                                        {showConfirmPassword ? 'HIDE' : 'SHOW'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {passwordError && (
                                            <p className="mt-4 text-sm text-red-300">
                                                {passwordError}
                                            </p>
                                        )}

                                        {passwordMessage && (
                                            <p className="mt-4 text-sm text-[#A9DCEC]">
                                                {passwordMessage}
                                            </p>
                                        )}

                                        <div className="mt-5 flex justify-stretch sm:justify-end">
                                            <button
                                                type="submit"
                                                disabled={savingPassword}
                                                className="tymly-timekeeping-action w-full justify-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                            >
                                                {savingPassword ? 'Updating Password...' : 'Update Password'}
                                            </button>
                                        </div>
                                    </form>
                                </div>

                                <p className="mt-8 border-t border-white/15 pt-5 text-xs text-white/40">
                                    Your employment information is managed by your administrator.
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
