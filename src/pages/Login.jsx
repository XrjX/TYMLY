
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5001/api/auth/login', {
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

            if (data.user.role === 'Admin') {
                navigate('/admin/dashboard');
            } else if (data.user.role === 'Staff') {
                navigate('/staff/dashboard');
            } else {
                setError('Unrecognized user role. Please contact the administrator.');
                localStorage.removeItem('token');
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

    // Pixelated hourglass logo
    const HourglassLogo = ({ size = 38 }) => (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            xmlns="http://www.w3.org/2000/svg"
            fill="#A9DCEC"
            shapeRendering="crispEdges"
            aria-label="Hourglass logo"
            role="img"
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
    );

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#10283E] via-[#17445D] to-[#397C98] px-4 py-10">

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
            <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/30 bg-gradient-to-br from-white/[0.13] via-white/[0.075] to-white/[0.035] shadow-[0_25px_80px_rgba(1,12,24,0.48),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-[32px] backdrop-saturate-150 md:grid-cols-2">

                {/* Glass reflections */}
                <div className="pointer-events-none absolute inset-0 z-0">
                    <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-white/70 to-transparent" />
                    <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[#A9DCEC]/[0.06] blur-[80px]" />
                </div>

                {/* Branding panel */}
                <div className="relative z-10 flex min-h-[450px] flex-col justify-between overflow-hidden border-b border-white/10 p-8 text-white md:border-b-0 md:border-r md:border-white/15 sm:p-12">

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
                                <HourglassLogo size={32} />
                            </div>

                            <span className="text-xs font-semibold tracking-[0.22em] text-[#C8D9E6]">
                                EMPLOYEE MANAGEMENT
                            </span>
                        </div>

                        <h1 className="text-5xl font-extrabold tracking-wider drop-shadow-[0_4px_18px_rgba(0,0,0,0.2)] sm:text-6xl">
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
                <div className="relative z-10 flex items-center justify-center p-6 sm:p-10">

                    {/* Login glass card */}
                    <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-br from-white/[0.18] via-white/[0.10] to-white/[0.055] p-7 shadow-[0_20px_55px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-2xl transition-all duration-300 hover:border-white/40 hover:shadow-[0_25px_65px_rgba(0,0,0,0.3),0_0_30px_rgba(169,220,236,0.08)] sm:p-9">

                        {/* Top reflection */}
                        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

                        {/* Logo */}
                        <div className="mb-6 inline-flex rounded-2xl border border-white/30 bg-gradient-to-br from-white/20 to-white/[0.06] p-3 shadow-[0_7px_22px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.4)]">
                            <HourglassLogo size={38} />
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
                                        autoComplete="username"
                                        required
                                        disabled={loading}
                                        className="w-full rounded-xl border border-white/25 bg-[#102D42]/45 py-3.5 pl-11 pr-4 text-sm text-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.12)] outline-none transition-all duration-200 placeholder:text-white/40 hover:border-white/40 hover:bg-[#102D42]/55 focus:border-[#A9DCEC] focus:bg-[#102D42]/65 focus:ring-2 focus:ring-[#A9DCEC]/25 disabled:cursor-not-allowed disabled:opacity-60"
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
                                        className="w-full rounded-xl border border-white/25 bg-[#102D42]/45 py-3.5 pl-11 pr-20 text-sm text-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.12)] outline-none transition-all duration-200 placeholder:text-white/40 hover:border-white/40 hover:bg-[#102D42]/55 focus:border-[#A9DCEC] focus:bg-[#102D42]/65 focus:ring-2 focus:ring-[#A9DCEC]/25 disabled:cursor-not-allowed disabled:opacity-60"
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
                                className="group relative w-full overflow-hidden rounded-xl border border-white/50 bg-gradient-to-r from-[#DCEFF6] via-[#C8E7F1] to-[#A9DCEC] py-3.5 text-sm font-extrabold tracking-[0.12em] text-[#102D42] shadow-[0_8px_24px_rgba(1,18,31,0.25),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:from-white hover:via-[#E8FAFF] hover:to-[#C8EAF5] hover:shadow-[0_12px_30px_rgba(1,18,31,0.3),0_0_25px_rgba(169,220,236,0.3)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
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
