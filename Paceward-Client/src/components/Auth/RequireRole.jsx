import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../Context/AuthProvider';

export default function RequireRole({ allowedRoles = [] }) {
  const { auth } = useAuth();
  const location = useLocation();

  const token = auth?.accessToken;
  const role = String(auth?.role || '').toLowerCase();
  const allowed = (allowedRoles || []).map((r) => String(r || '').toLowerCase());

  if (!token) {
    return <Navigate to="/unauthorized" replace state={{ from: location }} />;
  }

  if (!allowed.includes(role)) {
    return <Navigate to="/forbidden" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
