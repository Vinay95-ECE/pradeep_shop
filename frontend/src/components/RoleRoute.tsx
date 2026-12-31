import React from 'react';
import { useAuthStore } from '../stores/authStore';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

/**
 * RoleRoute renders its children only when the authenticated user has one of the
 * allowedRoles. If not authenticated, it redirects to /login (preserving the
 * intended destination). If authenticated but lacking the role, it redirects to
 * a fallback – currently the root `/`.
 */
interface RoleRouteProps {
  allowedRoles: Array<'admin' | 'pharmacist' | 'pathologist' | 'patient'>;
}

const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user && allowedRoles.includes(user.role as any)) {
    return <Outlet />;
  }

  // Unauthorized – send to home or a NOT_FOUND page
  return <Navigate to="/" replace />;
};

export default RoleRoute;
