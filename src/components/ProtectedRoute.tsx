import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../services/auth';

export function ProtectedRoute() {
  const location = useLocation();
  return isAuthenticated()
    ? <Outlet />
    : <Navigate to="/login" state={{ from: location }} replace />;
}
