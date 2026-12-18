import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { homeFor, useAuth } from './AuthContext.jsx';

export function RequireRole({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  if (!roles.includes(user.cargo)) return <Navigate to={homeFor(user)} replace />;
  return children;
}
