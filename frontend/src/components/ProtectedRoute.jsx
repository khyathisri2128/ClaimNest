import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, accessToken } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!accessToken || !user) {
    // Not logged in, save the original location to redirect back after login
    const redirectPath = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectPath}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Role not authorized, redirect to appropriate landing/dashboard
    if (user.role === 'Admin') {
      return <Navigate to="/admin/add-agent" replace />;
    } else if (user.role === 'Agent') {
      return <Navigate to="/agent/dashboard" replace />;
    } else if (user.role === 'Customer') {
      return <Navigate to="/customer/dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}
