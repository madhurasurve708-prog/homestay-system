import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboardPath } from '../data/demoCredentials';
import type { AuthUser } from '../services/authService';
import type { StaffRole } from '../types/hms';

interface ProtectedRouteProps {
  role: StaffRole;
  children: React.ReactNode | ((user: AuthUser) => React.ReactNode);
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ role, children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to={`/login?role=${role}`} replace />;
  }

  // Strictly prevent users from opening dashboards belonging to other roles
  if (user.role !== role) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />;
  }

  return <>{typeof children === 'function' ? children(user) : children}</>;
};

