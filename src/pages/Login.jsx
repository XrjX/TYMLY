    import API_BASE_URL from '../api';
    import { useEffect, useState } from 'react';
    import { useLocation, useNavigate } from 'react-router-dom';
    import TymlyLogo from '../components/TymlyLogo';

    function Login() {
        const navigate = useNavigate();
        const location = useLocation();

        const [showPassword, setShowPassword] = useState(false);
        const [email, setEmail] = useState('');
        const [password, setPassword] = useState('');
        const [error, setError] = useState(location.state?.authMessage || '');
        const [loading, setLoading] = useState(false);

        useEffect(() => {
            const existingToken = localStorage.getItem('token');
            if (!existingToken) return;

            let isMounted = true;

            const restoreSession = async () => {
                try {
                    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
                        cache: 'no-store',
                        headers: {
                            Authorization: `Bearer ${existingToken}`,
                        },
                    });

                    if (!response.ok) {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        return;
                    }

                    const data = await response.json();
                    if (!isMounted || !data.user) return;

                    if (data.user.role === 'Admin') {
                        navigate('/admin/dashboard', { replace: true });
                    } else if (data.user.role === 'Staff') {
                        navigate('/staff/dashboard', { replace: true });
                    }
                } catch {
                    // Backend unreachable; stay on login screen
                }
            };

            restoreSession();

            return () => {
                isMounted = false;
            };
        }, [navigate]);

        const handleLogin = async (e) => {
            e.preventDefault();

            if (loading) return;

            setError('');
            setLoading(true);

            try {
                const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        email,
                        password,
                    }),
                });

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || 'Login failed. Please try again.');
                    return;
                }

                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                const intendedPath = location.state?.from;

                if (data.user.role === 'Admin') {
                    const target =
                        intendedPath && intendedPath.startsWith('/admin')
                            ? intendedPath
                            : '/admin/dashboard';
                    navigate(target, { replace: true });
                } else if (data.user.role === 'Staff') {
                    const target =
                        intendedPath && intendedPath.startsWith('/staff')
                            ? intendedPath
                            : '/staff/dashboard';
                    navigate(target, { replace: true });
                } else {
                    setError('Unrecognized user role. Please contact the administrator.');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    return;
                }

            } catch (error) {
                console.error('Login error:', error);
                setError('Unable to connect to the server. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        const pixels = [
            [0, 0], [1, 0], [3, 0], [6, 0],
            [0, 1], [2, 1], [4, 1], [7, 1], [9, 1],
            [1, 2], [2, 2], [3, 2], [5, 2], [8, 2],
            [0, 3], [2, 3], [4, 3], [5, 3], [7, 3], [10, 3],
            [1, 4], [3, 4], [4, 4], [6, 4], [9, 4],
            [0, 5], [2, 5], [5, 5], [7, 5], [11, 5],
            [1, 6], [3, 6], [6, 6], [8, 6], [10, 6],
            [0, 7], [4, 7], [5, 7], [9, 7], [12, 7],
            [2, 8], [3, 8], [7, 8], [10, 8],
            [1, 9], [5, 9], [8, 9], [12, 9],
            [3, 10], [6, 10], [11, 10],
            [0, 11], [7, 11], [10, 11],
        ];


        return (
            <div className="relative flex min-h-screen min-w-0 items-center justify-center overflow-hidden bg-gradient-to-br from-[#10283E] via-[#17445D] to-[#397C98] px-3 py-6 sm:px-5 sm:py-10">

                {/* Background lighting */}
                <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#8CCDE0]/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full bg-[#7CBBD0]/20 blur-3xl" />

                <div className="pointer-events-none absolute left-[35%] top-[45%] h-72 w-72 rounded-full bg-[#A9DCEC]/[0.07] blur-[100px]" />

                {/* Pixel texture - top left */}
                <div className="pointer-events-none absolute left-0 top-0 opacity-30">
                    <div className="grid grid-cols-[repeat(13,1fr)] gap-1">
                        {pixels.map(([x, y], i) => (
                            <div
                                key={i}
                                className="h-7 w-7 sm:h-10 sm:w-10"
                                style={{
                                    gridColumn: x + 1,
                                    gridRow: y + 1,
                                    backgroundColor: i % 3 === 0 ? "#C8D9E6" : "#567C8D",
                                    opacity: Math.max(0.08, 0.8 - (x + y) * 0.045),
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Pixel texture - bottom right */}
                <div className="pointer-events-none absolute bottom-0 right-0 opacity-30">
                    <div className="grid grid-cols-[repeat(13,1fr)] gap-1">
                        {pixels.map(([x, y], i) => (
                            <div
                                key={i}
                                className="h-7 w-7 sm:h-10 sm:w-10"
                                style={{
                                    gridColumn: x + 1,
                                    gridRow: y + 1,
                                    backgroundColor: i % 3 === 0 ? "#C8D9E6" : "#567C8D",
                                    opacity: Math.max(0.08, 0.8 - (x + y) * 0.045),
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Floating pixel clusters */}
                <div className="pointer-events-none absolute right-[12%] top-[12%] grid grid-cols-4 gap-2 opacity-25">
                    {Array.from({ length: 16 }).map((_, i) => (
                        <div
                            key={i}
                            className={`h-5 w-5 sm:h-7 sm:w-7 ${
                                [0, 2, 5, 6, 9, 11, 12, 15].includes(i)
                                    ? "bg-[#C8D9E6]"
                                    : "bg-transparent"
                            }`}
                        />
                    ))}
                </div>

                <div className="pointer-events-none absolute bottom-[12%] left-[10%] grid grid-cols-3 gap-2 opacity-20">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div
                            key={i}
                            className={`h-5 w-5 sm:h-7 sm:w-7 ${
                                [0, 2, 3, 4, 7].includes(i)
                                    ? "bg-[#A9DCEC]"
                                    : "bg-transparent"
                            }`}
                        />
                    ))}
                </div>

                {/* Main glass container */}
                <div className="tymly-login-panel min-w-0">

                    {/* Glass reflections */}
                    <div className="pointer-events-none absolute inset-0 z-0">
                        <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-white/70 to-transparent" />
                        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[#A9DCEC]/[0.06] blur-[80px]" />
                    </div>

                    {/* Branding panel */}
                    <div className="tymly-login-branding relative z-10 flex min-h-0 flex-col justify-between overflow-hidden p-6 text-white sm:p-8 lg:p-12">

                        {/* Decorative pixels */}
                        <div className="pointer-events-none absolute right-0 top-0 grid grid-cols-5 gap-2 opacity-15">
                            {Array.from({ length: 25 }).map((_, i) => (
                                <div
                                    key={i}
                                    className={`h-8 w-8 ${
                                        [0, 2, 4, 6, 9, 12, 15, 16, 20, 23].includes(i)
                                            ? "bg-white"
                                            : "bg-transparent"
                                    }`}
                                />
                            ))}
                        </div>

                        <div className="relative">
                            {/* Brand */}
                            <div className="mb-7 flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-gradient-to-br from-white/25 to-white/[0.06] shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl">
                                    <TymlyLogo size={32} />
                                </div>

                                <span className="text-xs font-semibold tracking-[0.22em] text-[#C8D9E6]">
                                    EMPLOYEE MANAGEMENT
                                </span>
                            </div>

                            <h1 className="text-4xl font-extrabold tracking-wider drop-shadow-[0_4px_18px_rgba(0,0,0,0.2)] sm:text-5xl lg:text-6xl">
                                TYMLY<span className="text-[#A9DCEC]">.</span>
                            </h1>

                            <p className="mt-4 text-sm font-semibold tracking-[0.22em] text-[#C8D9E6]">
                                TIME. PEOPLE. PAYROLL.
                            </p>

                            <div className="mt-10 h-1 w-16 rounded-full bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] shadow-[0_0_16px_rgba(169,220,236,0.65)]" />

                            <h2 className="mt-8 text-2xl font-semibold">
                                Track. Manage. Thrive.
                            </h2>

                            <p className="mt-3 max-w-xs text-sm leading-6 text-white/70">
                                A smarter way to manage employee timekeeping and payroll.
                            </p>
                        </div>

                        <p className="relative mt-12 text-xs text-white/45">
                            TYMLY Employee Timekeeping and Payroll Management System
                        </p>
                    </div>

                    {/* Login panel */}
                    <div className="relative z-10 flex min-w-0 items-center justify-center p-3 sm:p-6 lg:p-10">

                        {/* Login glass card */}
                        <div className="tymly-glass-card relative w-full min-w-0 max-w-sm !rounded-2xl !p-5 sm:!p-7 lg:!p-9">

                            {/* Top reflection */}
                            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

                            {/* Logo */}
                            <div className="mb-6 inline-flex rounded-2xl border border-white/30 bg-gradient-to-br from-white/20 to-white/[0.06] p-3 shadow-[0_7px_22px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.4)]">
                                <TymlyLogo />
                            </div>

                            <h2 className="text-3xl font-bold text-white">
                                Welcome Back
                            </h2>

                            <p className="mt-2 text-sm text-white/65">
                                Sign in to your account to continue.
                            </p>

                            <form onSubmit={handleLogin} className="mt-8 space-y-5">

                                {/* Error message */}
                                {error && (
                                    <div
                                        role="alert"
                                        className="flex items-start gap-3 rounded-xl border border-red-300/30 bg-red-500/[0.12] px-4 py-3 text-sm text-red-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                                    >
                                        <svg
                                            className="mt-0.5 h-5 w-5 shrink-0 text-red-200"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <circle cx="12" cy="12" r="9" />
                                            <path d="M12 8v4m0 4h.01" />
                                        </svg>
                                        <span>{error}</span>
                                    </div>
                                )}

                                {/* Email */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-semibold text-white/90"
                                    >
                                        Email Address
                                    </label>

                                    <div className="relative">
                                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A9DCEC]/75">
                                            <svg
                                                className="h-[18px] w-[18px]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                                <path d="m3 7 9 6 9-6" />
                                            </svg>
                                        </span>

                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            placeholder="Enter your email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            autoComplete="email"
                                            required
                                            disabled={loading}
                                            className="tymly-login-input w-full pl-11 pr-4"
                                        />
                                    </div>
                                </div>

                                {/* Password */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-2 block text-sm font-semibold text-white/90"
                                    >
                                        Password
                                    </label>

                                    <div className="relative">
                                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A9DCEC]/75">
                                            <svg
                                                className="h-[18px] w-[18px]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <rect x="4" y="10" width="16" height="11" rx="2" />
                                                <path d="M8 10V7a4 4 0 1 1 8 0v3" />
                                            </svg>
                                        </span>

                                        <input
                                            type={showPassword ? "text" : "password"}
                                            id="password"
                                            name="password"
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            autoComplete="current-password"
                                            required
                                            disabled={loading}
                                            className="tymly-login-input w-full pl-11 pr-20"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((previous) => !previous)}
                                            disabled={loading}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1.5 text-[11px] font-bold tracking-wider text-[#A9DCEC] transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {showPassword ? "HIDE" : "SHOW"}
                                        </button>
                                    </div>
                                </div>

                                {/* Sign in button */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="tymly-timekeeping-action w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {loading ? (
                                            <>
                                                <svg
                                                    className="h-4 w-4 animate-spin"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                    />
                                                    <path
                                                        className="opacity-90"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                                                    />
                                                </svg>
                                                SIGNING IN...
                                            </>
                                        ) : (
                                            <>
                                                SIGN IN
                                                <svg
                                                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <path d="M5 12h14m-6-6 6 6-6 6" />
                                                </svg>
                                            </>
                                        )}
                                    </span>
                                </button>

                            </form>

                            {/* Footer */}
                            <div className="mt-8 border-t border-white/20 pt-5">
                                <p className="text-center text-xs leading-5 text-white/50">
                                    TYMLY Employee Timekeeping
                                    <br />
                                    and Payroll Management System
                                </p>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        );
    }

    export default Login;
