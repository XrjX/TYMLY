
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import LogoutButton from './LogoutButton';

const adminItems = [
{ label: 'Dashboard', to: '/admin/dashboard', icon: 'dashboard', available: true },
{ label: 'Employee Management', to: '/admin/employees', icon: 'users', available: true },
{ label: 'Attendance Management', to: '/admin/attendance', icon: 'clock', available: true },
{ label: 'Calendar Management', to: '/admin/calendar', icon: 'calendar', available: true },
{ label: 'Leave Management', to: '/admin/leave', icon: 'file', available: true },
{ label: 'Payroll Calculator', to: '/admin/payroll', icon: 'calculator', available: true},
{ label: 'Reports', to: '/admin/reports', icon: 'chart', available: true},
];

const staffItems = [
    { label: 'My Dashboard', to: '/staff/dashboard', icon: 'dashboard', available: true },
    { label: 'Timekeeping', to: '/staff/timekeeping', icon: 'clock', available: true },
    { label: 'My Attendance', to: '/staff/attendance', icon: 'calendar-check', available: true },
    { label: 'Leave Requests', to: '/staff/leave', icon: 'file', available: true },
    { label: 'My Schedule', to: '/staff/calendar', icon: 'calendar', available: true },
    { label: 'My Payroll', to: '/staff/payroll', icon: 'calculator', available: true },
    { label: 'My Profile', to: '/staff/profile', icon: 'user', available: true},
];

const iconPaths = {
dashboard: <>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
</>,
users: <>
    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="10" cy="7" r="4" />
    <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
</>,
clock: <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
</>,
calendar: <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
</>,
'calendar-check': <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18M8 15l2 2 5-5" />
</>,
file: <>
    <path d="M8 3h8l4 4v14H4V3z" />
    <path d="M8 12h8M8 16h8M14 3v5h6" />
</>,
calculator: <>
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <path d="M8 6h8M8 11h2m4 0h2M8 15h2m4 0h2M8 19h2m4 0h2" />
</>,
chart: <>
    <path d="M3 3v18h18" />
    <path d="m7 14 4-4 4 3 5-7" />
</>,
user: <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
</>,
};

function SidebarIcon({ name }) {
return (
    <svg
    viewBox="0 0 24 24"
    className="h-[21px] w-[21px] shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    >
    {iconPaths[name]}
    </svg>
);
}

function DashboardSidebar({ role = 'admin' }) {
const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebarCollapsed') === 'true';
});

    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleSidebar = () => {
    setCollapsed((previous) => {
        const next = !previous;
        localStorage.setItem('sidebarCollapsed', String(next));
        return next;
    });
    };

const isAdmin = role === 'admin';
const items = isAdmin ? adminItems : staffItems;
const compact = collapsed && !mobileOpen;

const sidebarWidth = mobileOpen
    ? 'w-[280px]'
    : collapsed
    ? 'w-[86px]'
    : 'w-[270px]';

const iconTile = (active, disabled = false) => `
    relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]
    border transition-all duration-200
    ${
    active
        ? 'border-white/90 bg-gradient-to-br from-white via-[#E8FAFF] to-[#A9DCEC] text-[#123B53] shadow-[0_0_0_3px_rgba(207,244,252,0.16),0_0_24px_rgba(180,235,249,0.85),inset_0_1px_1px_rgba(255,255,255,1)]'
        : disabled
        ? 'border-white/10 bg-white/[0.045] text-[#C8D9E6]/40'
        : 'border-white/30 bg-gradient-to-br from-white/25 via-white/10 to-[#A9DCEC]/[0.08] text-[#E6FAFF] shadow-[0_5px_16px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.35)] group-hover:border-white/70 group-hover:bg-gradient-to-br group-hover:from-white/40 group-hover:to-[#A9DCEC]/25 group-hover:text-white group-hover:shadow-[0_0_22px_rgba(169,220,236,0.48),inset_0_1px_0_rgba(255,255,255,0.55)]'
    }
`;

return (
    <>
    {/* Mobile menu trigger */}
    <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-xl border border-white/30 bg-[#10283E]/80 p-3 text-[#D8F7FF] shadow-[0_8px_28px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-2xl md:hidden"
        aria-label="Open navigation"
    >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
    </button>

    {/* Mobile backdrop */}
    {mobileOpen && (
        <button
        type="button"
        onClick={() => setMobileOpen(false)}
        aria-label="Close navigation"
        className="fixed inset-0 z-40 bg-[#061522]/65 backdrop-blur-sm md:hidden"
        />
    )}

    <aside
        className={`
        fixed inset-y-0 left-0 z-50 flex h-screen flex-col overflow-visible text-white
        border border-white/25 rounded-r-[26px] md:rounded-[26px]
        bg-[linear-gradient(145deg,rgba(76,145,174,0.58)_0%,rgba(28,83,110,0.80)_30%,rgba(13,45,68,0.90)_68%,rgba(6,24,41,0.96)_100%)]
        backdrop-blur-[32px] backdrop-saturate-[190%]
        shadow-[0_18px_55px_rgba(1,12,24,0.44),inset_0_1px_0_rgba(255,255,255,0.34),inset_1px_0_0_rgba(255,255,255,0.15),inset_-1px_0_0_rgba(255,255,255,0.14)]
        transition-[width,transform] duration-300 ease-in-out
        md:sticky md:top-3 md:my-3 md:ml-3 md:h-[calc(100vh-24px)] md:z-20 md:translate-x-0
        ${sidebarWidth}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
    >
        {/* Glass lighting and reflections */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[#BDEBFA]/25 blur-[78px]" />
        <div className="absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-[#278EAA]/35 blur-[88px]" />

        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.17),transparent_25%,transparent_68%,rgba(169,220,236,0.10))]" />

        <div className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

        <div className="absolute inset-y-8 right-0 w-px bg-gradient-to-b from-transparent via-white/30 to-transparent" />
        </div>

        <div className="relative z-10 flex h-full min-h-0 flex-col">

        {/* Brand and collapse/expand button */}
        <div className={`flex h-[92px] shrink-0 items-center gap-3 border-b border-white/20 bg-white/[0.035] px-4 ${compact ? 'justify-center' : ''}`}>

            <button
            type="button"
            onClick={() => {
                if (mobileOpen) {
                    setMobileOpen(false);
                } else {
                    toggleSidebar();
                }
            }}
            className="group/logo flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-gradient-to-br from-white/30 via-white/12 to-[#A9DCEC]/15 text-[#DDF8FF] shadow-[0_7px_22px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.58)] backdrop-blur-2xl transition duration-200 hover:border-[#D8F7FF] hover:bg-white/30 hover:shadow-[0_0_25px_rgba(169,220,236,0.42),inset_0_1px_0_rgba(255,255,255,0.65)] active:scale-95"
            aria-label={mobileOpen ? 'Close navigation' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={mobileOpen ? 'Close navigation' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
            {/* Pixelated TYMLY hourglass logo */}
            <svg width="27" height="27" viewBox="0 0 64 64" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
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
                <rect x="18" y="42" width="5" height="5" />
                <rect x="23" y="47" width="5" height="5" />
                <rect x="36" y="47" width="5" height="5" />
                <rect x="41" y="42" width="5" height="5" />
                <rect x="28" y="42" width="8" height="5" />
                <rect x="23" y="52" width="18" height="4" />
                <rect x="13" y="56" width="38" height="4" />
                <rect x="9" y="60" width="46" height="4" />
            </svg>
            </button>

            {!compact && (
            <div className="min-w-0">
                <h2 className="text-lg font-extrabold tracking-wider text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                TYMLY<span className="text-[#BDEBFA]">.</span>
                </h2>

                <p className="whitespace-nowrap text-[9px] font-semibold tracking-[0.18em] text-[#BDEBFA]">
                {isAdmin ? 'ADMINISTRATION' : 'STAFF PORTAL'}
                </p>
            </div>
            )}
        </div>

        {/* Navigation */}
        <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-visible px-3 py-6">

            {!compact && (
            <p className="mb-4 px-3 text-[10px] font-bold tracking-[0.2em] text-[#C5F1FC]/80">
                MAIN MENU
            </p>
            )}

            <div className="space-y-2.5">
            {items.map((item) => {
                const linkClasses = `
                group relative flex min-h-[54px] items-center gap-3 rounded-2xl
                border px-3 py-2.5 text-sm transition-all duration-200
                ${compact ? 'justify-center px-0' : ''}
                `;

                {/* Disabled navigation options */}
                if (!item.available) {
                return (
                    <div
                    key={item.to}
                    aria-disabled="true"
                    className={`${linkClasses} cursor-not-allowed border-transparent text-[#C8D9E6]/45`}
                    >
                    <span className={iconTile(false, true)}>
                        <SidebarIcon name={item.icon} />
                    </span>

                    {!compact && (
                        <span className="min-w-0 flex-1 truncate">
                        {item.label}
                        </span>
                    )}

                    {compact && (
                        <span className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-[80] w-max -translate-y-1/2 translate-x-1 rounded-xl border border-white/25 bg-[#10283E]/95 px-3.5 py-2.5 text-xs font-semibold text-white opacity-0 shadow-[0_12px_35px_rgba(0,0,0,0.42)] backdrop-blur-2xl transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100">
                        {item.label}
                        <span className="ml-2 text-[#A9DCEC]">Coming soon</span>
                        </span>
                    )}
                    </div>
                );
                }

                return (
                <NavLink
                    key={item.to}
                    to={item.to}
                    end
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => `
                    ${linkClasses}
                    ${
                        isActive
                        ? 'border-white/65 bg-gradient-to-r from-white via-[#E8FAFF] to-[#D1F0F8] font-bold text-[#123B53] shadow-[0_9px_27px_rgba(1,18,31,0.28),0_0_26px_rgba(190,239,249,0.28),inset_0_1px_0_rgba(255,255,255,1)]'
                        : 'border-transparent bg-white/[0.025] text-[#E0EFF5]/90 hover:border-white/30 hover:bg-white/[0.14] hover:text-white hover:shadow-[0_7px_22px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]'
                    }
                    `}
                >
                    {({ isActive }) => (
                    <>
                        {isActive && (
                        <span className="absolute -left-px bottom-2 top-2 w-[3px] rounded-full bg-[#2A829E] shadow-[0_0_14px_rgba(42,130,158,0.95)]" />
                        )}

                        <span className={iconTile(isActive)}>
                        <SidebarIcon name={item.icon} />

                        {isActive && (
                            <span className="pointer-events-none absolute -inset-1 rounded-[17px] border border-white/45" />
                        )}
                        </span>

                        {!compact && (
                        <span className={`min-w-0 flex-1 truncate ${isActive ? 'font-bold text-[#123B53]' : 'font-medium'}`}>
                            {item.label}
                        </span>
                        )}

                        {/* Full navigation name on hover when collapsed */}
                        {compact && (
                        <span className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-[80] w-max -translate-y-1/2 translate-x-1 rounded-xl border border-white/35 bg-gradient-to-br from-[#285E78]/[0.98] to-[#0B263D]/[0.99] px-3.5 py-2.5 text-xs font-semibold text-white opacity-0 shadow-[0_12px_35px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-2xl transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                            {item.label}
                        </span>
                        )}
                    </>
                    )}
                </NavLink>
                );
            })}
            </div>
        </nav>

        {/* Logout */}
        <div className={`relative z-10 shrink-0 border-t border-white/20 bg-gradient-to-r from-white/[0.09] to-transparent p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${compact ? 'flex justify-center' : ''}`}>
            <LogoutButton collapsed={compact} />
        </div>

        </div>
    </aside>
    </>
);
}

export default DashboardSidebar;
