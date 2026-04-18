import type { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';
import { readAuth } from '../lib/storage';
import type { Role } from '../types';

interface ProtectedRouteProps {
  allowed: Role[];
  children: ReactElement;
}

export function ProtectedRoute({ allowed, children }: ProtectedRouteProps) {
  const auth = readAuth();

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  if (!allowed.includes(auth.role)) {
    return <Navigate to={`/dashboard/${auth.role.toLowerCase()}`} replace />;
  }

  return children;
}
