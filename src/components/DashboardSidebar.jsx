import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import LogoutButton from './LogoutButton';
import TymlyLogo from './TymlyLogo';

const adminItems = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: 'dashboard', available: true },
    { label: 'Employee Management', to: '/admin/employees', icon: 'users', available: true },
    { label: 'Attendance Management', to: '/admin/attendance', icon: 'calendar-check', available: true },
    { label: 'Calendar Management', to: '/admin/calendar', icon: 'calendar', available: true },
    { label: 'Leave Management', to: '/admin/leave', icon: 'file', available: true },
    { label: 'Payroll Calculator', to: '/admin/payroll', icon: 'calculator', available: true },
    { label: 'Reports', to: '/admin/reports', icon: 'chart', available: true },
];

const staffItems = [
    { label: 'My Dashboard', to: '/staff/dashboard', icon: 'dashboard', available: true },
    { label: 'Timekeeping', to: '/staff/timekeeping', icon: 'clock', available: true },
    { label: 'My Attendance', to: '/staff/attendance', icon: 'calendar-check', available: true },
    { label: 'Leave Requests', to: '/staff/leave', icon: 'file', available: true },
    { label: 'My Schedule', to: '/staff/calendar', icon: 'calendar', available: true },
    { label: 'My Payroll', to: '/staff/payroll', icon: 'calculator', available: true },
    { label: 'My Profile', to: '/staff/profile', icon: 'user', available: true },
];

const iconPaths = {
    dashboard: (
        <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </>
    ),
    users: (
        <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
    ),
    clock: (
        <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
        </>
    ),
    calendar: (
        <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        </>
    ),
    'calendar-check': (
        <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18M8 15l2 2 5-5" />
        </>
    ),
    file: (
        <>
        <path d="M8 3h8l4 4v14H4V3z" />
        <path d="M8 12h8M8 16h8M14 3v5h6" />
        </>
    ),
    calculator: (
        <>
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <path d="M8 6h8M8 11h2m4 0h2M8 15h2m4 0h2M8 19h2m4 0h2" />
        </>
    ),
    chart: (
        <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 4 3 5-7" />
        </>
    ),
    user: (
        <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
        </>
    ),
};

function SidebarIcon({ name }) {
    return (
        <svg
        viewBox="0 0 24 24"
        className="tymly-sidebar-icon"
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

    const sidebarClass = [
        'tymly-sidebar',
        mobileOpen
        ? 'tymly-sidebar--mobile-open'
        : collapsed
            ? 'tymly-sidebar--collapsed'
            : 'tymly-sidebar--expanded',
    ].join(' ');

    return (
        <>
        {/* Mobile menu trigger */}
        <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="tymly-sidebar__mobile-trigger"
            aria-label="Open navigation"
        >
            <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
            >
            <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
        </button>

        {/* Mobile backdrop */}
        {mobileOpen && (
            <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="tymly-sidebar__backdrop"
            />
        )}

        <aside className={sidebarClass}>
            {/* Glass lighting and reflections */}
            <div className="tymly-sidebar__lighting">
            <div className="tymly-sidebar__glow tymly-sidebar__glow--top" />
            <div className="tymly-sidebar__glow tymly-sidebar__glow--bottom" />
            <div className="tymly-sidebar__reflection" />
            <div className="tymly-sidebar__top-line" />
            <div className="tymly-sidebar__side-line" />
            </div>

            <div className="tymly-sidebar__inner">
            {/* Brand and collapse/expand button */}
            <div
                className={`tymly-sidebar__brand ${
                compact ? 'tymly-sidebar__brand--centered' : ''
                }`}
            >
                <button
                    type="button"
                    onClick={() => {
                        if (mobileOpen) {
                        setMobileOpen(false);
                        } else {
                        toggleSidebar();
                        }
                    }}
                    className="tymly-sidebar__brand-button"
                    aria-label={
                        mobileOpen
                        ? 'Close navigation'
                        : collapsed
                            ? 'Expand sidebar'
                            : 'Collapse sidebar'
                    }
                    title={
                        mobileOpen
                        ? 'Close navigation'
                        : collapsed
                            ? 'Expand sidebar'
                            : 'Collapse sidebar'
                    }
                >
                    <TymlyLogo className="tymly-sidebar__logo" />
                </button>

                {!compact && (
                <div className="tymly-sidebar__brand-text">
                    <h2 className="tymly-sidebar__brand-name">
                    TYMLY<span className="tymly-sidebar__brand-accent">.</span>
                    </h2>

                    <p className="tymly-sidebar__brand-subtitle">
                    {isAdmin ? 'ADMINISTRATION' : 'STAFF PORTAL'}
                    </p>
                </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="tymly-sidebar__nav">
                {!compact && (
                <p className="tymly-sidebar__nav-label">MAIN MENU</p>
                )}

                <div className="tymly-sidebar__nav-list">
                {items.map((item) => {
                    if (!item.available) {
                    return (
                        <div
                        key={item.to}
                        aria-disabled="true"
                        className={`tymly-sidebar__disabled-link ${
                            compact ? 'tymly-sidebar__link--compact' : ''
                        }`}
                        >
                        <span className="tymly-sidebar__icon-tile">
                            <SidebarIcon name={item.icon} />
                        </span>

                        {!compact && (
                            <span className="tymly-sidebar__link-label">
                            {item.label}
                            </span>
                        )}

                        {compact && (
                            <span className="tymly-sidebar__tooltip tymly-sidebar__tooltip--disabled">
                            {item.label}
                            <span className="tymly-sidebar__tooltip-note">
                                Coming soon
                            </span>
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
                        className={({ isActive }) =>
                        [
                            'tymly-sidebar__link',
                            compact ? 'tymly-sidebar__link--compact' : '',
                            isActive ? 'tymly-sidebar__link--active' : '',
                        ]
                            .filter(Boolean)
                            .join(' ')
                        }
                    >
                        {({ isActive }) => (
                        <>
                            {isActive && (
                            <span className="tymly-sidebar__active-indicator" />
                            )}

                            <span
                            className={`tymly-sidebar__icon-tile ${
                                isActive
                                ? 'tymly-sidebar__icon-tile--active'
                                : ''
                            }`}
                            >
                            <SidebarIcon name={item.icon} />

                            {isActive && (
                                <span className="tymly-sidebar__active-icon-outline" />
                            )}
                            </span>

                            {!compact && (
                            <span className="tymly-sidebar__link-label">
                                {item.label}
                            </span>
                            )}

                            {compact && (
                            <span className="tymly-sidebar__tooltip">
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
            <div
                className={`tymly-sidebar__logout ${
                compact ? 'tymly-sidebar__logout--centered' : ''
                }`}
            >
                <LogoutButton collapsed={compact} />
            </div>
            </div>
        </aside>
        </>
    );
}

export default DashboardSidebar;
