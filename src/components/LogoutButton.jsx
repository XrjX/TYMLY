import API_BASE_URL from '../api';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function LogoutButton({ collapsed = false }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleLogout = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to log out?'
    );

    if (!confirmed) return;

    const token = localStorage.getItem('token');

    try {
      if (token) {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/logout`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Logout failed. Please try again.');
        }
      }

      localStorage.removeItem('token');
      navigate('/', { replace: true });

    } catch (error) {
      console.error('Logout error:', error);
      setError('Unable to log out. Please try again.');
    }
  };

  return (
    <div className="w-full">
      {error && (
        <p className="mb-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleLogout}
        title={collapsed ? 'Log Out' : undefined}
        aria-label="Log Out"
        className={`
          group relative flex min-h-11 w-full items-center gap-3
          rounded-xl border border-white/10
          bg-white/[0.07] px-3 py-3
          text-sm font-medium text-[#C8D9E6]
          shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]
          backdrop-blur-xl
          transition-all duration-200
          hover:border-red-300/30
          hover:bg-red-400/10
          hover:text-white
          ${collapsed ? 'justify-center px-0' : ''}
        `}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-[21px] w-[21px] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 17l5-5-5-5" />
          <path d="M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </svg>

        {!collapsed && (
          <span>Log Out</span>
        )}

        {collapsed && (
          <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-[70] w-max -translate-y-1/2 translate-x-1 rounded-lg border border-white/20 bg-[#10283E]/95 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-xl backdrop-blur-2xl transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
            Log Out
          </span>
        )}
      </button>
    </div>
  );
}

export default LogoutButton;
