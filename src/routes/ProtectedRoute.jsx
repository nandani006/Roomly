import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig } from './roleConfig';

/**
 * ProtectedRoute component enforces authentication and role-based access control.
 * 
 * @param {React.ReactNode} children - Child component/layout to render
 * @param {Array<string>} allowedRoles - Optional list of permitted roles (e.g. ['admin', 'warden'])
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, role } = useAuth();
  const location = useLocation();

  // 1. Check if user is logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Check if user role is allowed for this route
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = (role || 'admin').toLowerCase();
    const isAllowed = allowedRoles.map((r) => r.toLowerCase()).includes(userRole);

    if (!isAllowed) {
      // Redirect unauthorized user to their own role-specific dashboard
      const userDashboard = getRoleConfig(userRole).dashboardPath;
      return <Navigate to={userDashboard} replace />;
    }
  }

  return children;
};
