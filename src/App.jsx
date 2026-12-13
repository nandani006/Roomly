import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { HostelProvider } from './context/HostelContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { getRoleConfig } from './routes/roleConfig';
import { PageLoader } from './components/common/PageLoader';

// Reusable Role-Based Layout & Public Auth Pages
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';

// Helper to lazy-load named page exports cleanly for code splitting
const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((module) => ({ default: module[exportName] })));

// Warden Portal Pages (Code-Split)
const WardenDashboard = lazyNamed(() => import('./pages/warden/WardenDashboard'), 'WardenDashboard');
const Students = lazyNamed(() => import('./pages/warden/Students'), 'Students');
const StudentDetails = lazyNamed(() => import('./pages/warden/StudentDetails'), 'StudentDetails');
const Rooms = lazyNamed(() => import('./pages/warden/Rooms'), 'Rooms');
const RoomDetails = lazyNamed(() => import('./pages/warden/RoomDetails'), 'RoomDetails');
const Attendance = lazyNamed(() => import('./pages/warden/Attendance'), 'Attendance');
const LeaveRequests = lazyNamed(() => import('./pages/warden/LeaveRequests'), 'LeaveRequests');
const Complaints = lazyNamed(() => import('./pages/warden/Complaints'), 'Complaints');
const Payments = lazyNamed(() => import('./pages/warden/Payments'), 'Payments');
const Mess = lazyNamed(() => import('./pages/warden/Mess'), 'Mess');
const Notices = lazyNamed(() => import('./pages/warden/Notices'), 'Notices');
const Settings = lazyNamed(() => import('./pages/warden/Settings'), 'Settings');

// Student Portal Pages (Code-Split)
const StudentDashboard = lazyNamed(() => import('./pages/student/StudentDashboard'), 'StudentDashboard');
const StudentRoom = lazyNamed(() => import('./pages/student/StudentRoom'), 'StudentRoom');
const StudentAttendance = lazyNamed(() => import('./pages/student/StudentAttendance'), 'StudentAttendance');
const StudentLeave = lazyNamed(() => import('./pages/student/StudentLeave'), 'StudentLeave');
const StudentComplaints = lazyNamed(() => import('./pages/student/StudentComplaints'), 'StudentComplaints');
const StudentPayments = lazyNamed(() => import('./pages/student/StudentPayments'), 'StudentPayments');
const StudentMess = lazyNamed(() => import('./pages/student/StudentMess'), 'StudentMess');
const StudentNotices = lazyNamed(() => import('./pages/student/StudentNotices'), 'StudentNotices');
const StudentProfile = lazyNamed(() => import('./pages/student/StudentProfile'), 'StudentProfile');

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
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* 1. Public Authentication Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/warden-login" element={<Login initialRole="warden" />} />
        <Route path="/signup" element={<Signup />} />

        {/* 2. Intelligent Root Redirect */}
        <Route path="/" element={<RootRedirect />} />

        {/* 3. WARDEN ROLE ROUTES (/warden/*) */}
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
          <Route path="payments" element={<Payments />} />
          <Route path="mess" element={<Mess />} />
          <Route path="notices" element={<Notices />} />
          <Route path="profile" element={<Settings />} />
        </Route>

        {/* 4. STUDENT ROLE ROUTES (/student/*) */}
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
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        {/* 5. Legacy Route Aliases & Fallbacks (Redirect to role dashboard or /login) */}
        <Route path="/dashboard" element={<RootRedirect />} />
        <Route path="/students" element={<RootRedirect />} />
        <Route path="/rooms" element={<RootRedirect />} />
        <Route path="/attendance" element={<RootRedirect />} />
        <Route path="/leave" element={<RootRedirect />} />
        <Route path="/complaints" element={<RootRedirect />} />
        <Route path="/payments" element={<RootRedirect />} />
        <Route path="/mess" element={<RootRedirect />} />
        <Route path="/notices" element={<RootRedirect />} />
        <Route path="/settings" element={<RootRedirect />} />

        {/* 6. Catch-all fallback */}
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </Suspense>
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
