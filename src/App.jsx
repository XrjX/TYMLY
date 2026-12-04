import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Employees from './pages/Employees';
import AdminAttendance from './pages/AdminAttendance';
import AdminLeave from './pages/AdminLeave';
import AdminCalendar from './pages/AdminCalendar';
import AdminPayroll from './pages/AdminPayroll';
import AdminReports from './pages/AdminReports';

import StaffDashboard from './pages/StaffDashboard';
import StaffAttendance from './pages/StaffAttendance';
import StaffTimekeeping from './pages/StaffTimekeeping';
import StaffLeave from './pages/StaffLeave';
import StaffCalendar from './pages/StaffCalendar';
import StaffPayroll from './pages/StaffPayroll';
import StaffProfile from './pages/StaffProfile';

function App() {
  return (
    <Routes>
    <Route path="/" element={<Login />} />

    <Route
      path="/admin/dashboard"
      element={
        <ProtectedRoute allowedRole="Admin">
          <AdminDashboard />
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin/employees"
      element={
        <ProtectedRoute allowedRole="Admin">
          <Employees />
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin/attendance"
      element={
        <ProtectedRoute allowedRole="Admin">
          <AdminAttendance />
        </ProtectedRoute>
      }
    />

    <Route
        path="/admin/leave"
        element={
            <ProtectedRoute allowedRole="Admin">
                <AdminLeave />
            </ProtectedRoute>
        }
    />

    <Route
      path="/admin/calendar"
      element={
        <ProtectedRoute allowedRole="Admin">
          <AdminCalendar />
        </ProtectedRoute>
      }
    />
    
    <Route
      path="/admin/payroll"
      element={
        <ProtectedRoute allowedRole="Admin">
          <AdminPayroll />
        </ProtectedRoute>
      }
    />
    
    <Route
      path="/admin/reports"
      element={
        <ProtectedRoute allowedRole="Admin">
          <AdminReports />
        </ProtectedRoute>
      }
    />

    <Route
      path="/staff/dashboard"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffDashboard />
        </ProtectedRoute>
      }
    />

    <Route
      path="/staff/attendance"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffAttendance />
        </ProtectedRoute>
      }
    />
    
    <Route
      path="/staff/timekeeping"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffTimekeeping />
        </ProtectedRoute>
      }
    />

    <Route
      path="/staff/leave"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffLeave />
        </ProtectedRoute>
      }
    />

    <Route
      path="/staff/calendar"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffCalendar />
        </ProtectedRoute>
      }
    />

    <Route
      path="/staff/payroll"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffPayroll />
        </ProtectedRoute>
      }
    />

    <Route
      path="/staff/profile"
      element={
        <ProtectedRoute allowedRole="Staff">
          <StaffProfile />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
  );
}

export default App;
