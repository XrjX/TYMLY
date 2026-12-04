import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

function ProtectedRoute({ allowedRole, children }) {
  const location = useLocation();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [status, setStatus] = useState(() => {
    const token = localStorage.getItem('token');
    return token ? 'authenticated' : 'unauthenticated';
  });

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        if (isMounted) setStatus('unauthenticated');
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!isMounted) return;

        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setStatus('expired');
          return;
        }

        if (!response.ok || !data.user) {
          console.error('Session verification error:', data.message);
          if (!user) {
            setStatus('error');
          }
          return;
        }

        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        setStatus('authenticated');
      } catch (error) {
        console.error('Authentication verification failed:', error);
        if (isMounted && !user) {
          setStatus('error');
        }
      }
    };

    verifyUser();

    return () => {
      isMounted = false;
    };
  }, []);

  if (status === 'verifying') {
    return (
      <div className="tymly-loading-container">
        <div className="tymly-loading-spinner" />
        <p className="tymly-loading-text">Verifying your session...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#10283E] text-white px-4 text-center">
        <p className="text-lg font-semibold">Unable to connect to the server.</p>
        <p className="mt-2 text-sm text-white/60">
          Make sure the TYMLY backend is running and refresh the page.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/20 transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (status === 'unauthenticated' || status === 'expired') {
    return (
      <Navigate
        to="/"
        replace
        state={{
          from: location.pathname,
          authMessage:
            status === 'expired'
              ? 'Your session has expired. Please sign in again.'
              : 'Please sign in to access that page.',
        }}
      />
    );
  }

  if (!user || user.role !== allowedRole) {
    const fallbackRoute =
      user?.role === 'Admin'
        ? '/admin/dashboard'
        : user?.role === 'Staff'
          ? '/staff/dashboard'
          : '/';

    return <Navigate to={fallbackRoute} replace />;
  }

  return children;
}

export default ProtectedRoute;