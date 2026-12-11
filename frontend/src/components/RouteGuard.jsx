import { Navigate, useLocation } from 'react-router-dom';
import { normalizedRole, useAuth } from '../context/AuthContext.jsx';

export default function RouteGuard({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (normalizedRole(user.role) !== role) return <Navigate to="/jobs" replace />;
  return children;
}