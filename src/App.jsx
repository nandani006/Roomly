import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { HostelProvider } from './context/HostelContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { getRoleConfig } from './routes/roleConfig';

// Reusable Role-Based Layout
import { AppLayout } from './components/layout/AppLayout';

// Auth Page
import { Login } from './pages/Login';

// Admin Pages
import { Dashboard as AdminDashboard } from './pages/admin/Dashboard';
import { Students } from './pages/admin/Students';
import { StudentDetails } from './pages/admin/StudentDetails';
import { Rooms } from './pages/admin/Rooms';
import { RoomDetails } from './pages/admin/RoomDetails';
import { Attendance } from './pages/admin/Attendance';
import { LeaveRequests } from './pages/admin/LeaveRequests';
import { Complaints } from './pages/admin/Complaints';
import { Payments } from './pages/admin/Payments';
import { Mess } from './pages/admin/Mess';
import { Staff } from './pages/admin/Staff';
import { Notices } from './pages/admin/Notices';
import { Settings } from './pages/admin/Settings';

// Warden Pages
import { WardenDashboard } from './pages/warden/WardenDashboard';

// Student Portal Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentRoom } from './pages/student/StudentRoom';
import { StudentAttendance } from './pages/student/StudentAttendance';
import { StudentLeave } from './pages/student/StudentLeave';
import { StudentComplaints } from './pages/student/StudentComplaints';
import { StudentPayments } from './pages/student/StudentPayments';
import { StudentMess } from './pages/student/StudentMess';
import { StudentNotices } from './pages/student/StudentNotices';

// Intelligent Root Redirect based on authentication & role
const RootRedirect = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  const dashboardPath = getRoleConfig(user.role).dashboardPath;
  return <Navigate to={dashboardPath} replace />;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* 1. Public Authentication Route */}
      <Route path="/login" element={<Login />} />

      {/* 2. Intelligent Root Redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* 3. ADMIN ROLE ROUTES (/admin/*) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetails />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/:id" element={<RoomDetails />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="leave" element={<LeaveRequests />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="payments" element={<Payments />} />
        <Route path="mess" element={<Mess />} />
        <Route path="staff" element={<Staff />} />
        <Route path="notices" element={<Notices />} />
        <Route path="reports" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* 4. WARDEN ROLE ROUTES (/warden/*) */}
      <Route
        path="/warden"
        element={
          <ProtectedRoute allowedRoles={['warden']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/warden/dashboard" replace />} />
        <Route path="dashboard" element={<WardenDashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetails />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/:id" element={<RoomDetails />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="leave" element={<LeaveRequests />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="mess" element={<Mess />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<Settings />} />
      </Route>

      {/* 5. STUDENT ROLE ROUTES (/student/*) */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="room" element={<StudentRoom />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="leave" element={<StudentLeave />} />
        <Route path="complaints" element={<StudentComplaints />} />
        <Route path="payments" element={<StudentPayments />} />
        <Route path="mess" element={<StudentMess />} />
        <Route path="notices" element={<StudentNotices />} />
        <Route path="profile" element={<StudentRoom />} />
      </Route>

      {/* 6. Legacy Route Aliases & Fallbacks */}
      <Route path="/dashboard" element={<RootRedirect />} />
      <Route path="/students" element={<RootRedirect />} />
      <Route path="/rooms" element={<RootRedirect />} />
      <Route path="/attendance" element={<RootRedirect />} />
      <Route path="/leave" element={<RootRedirect />} />
      <Route path="/complaints" element={<RootRedirect />} />
      <Route path="/payments" element={<RootRedirect />} />
      <Route path="/mess" element={<RootRedirect />} />
      <Route path="/notices" element={<RootRedirect />} />
      <Route path="/staff" element={<RootRedirect />} />
      <Route path="/reports" element={<RootRedirect />} />
      <Route path="/settings" element={<RootRedirect />} />

      {/* 7. Catch-all fallback */}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <HostelProvider>
            <AppRoutes />
          </HostelProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
