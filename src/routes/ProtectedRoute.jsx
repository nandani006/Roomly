import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig } from './roleConfig';
import { ALLOWED_ROLES } from '../data/users';

/**
 * ProtectedRoute enforces demonstration-level authentication and strict two-role access control.
 * - Unauthenticated or invalid-role sessions redirect to /login.
 * - Students cannot access /warden/* routes.
 * - Wardens cannot access /student/* routes.
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user || !ALLOWED_ROLES.includes(role)) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = role.toLowerCase();
    const isAllowed = allowedRoles.map((r) => r.toLowerCase()).includes(userRole);

    if (!isAllowed) {
      const userDashboard = getRoleConfig(userRole).dashboardPath;
      return <Navigate to={userDashboard} replace />;
    }
  }

  return children;
};
