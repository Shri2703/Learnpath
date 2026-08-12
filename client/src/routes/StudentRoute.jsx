import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Loader } from '../components/common/Loader.jsx';
import { ROLES } from '../constants/index.js';

export function StudentRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== ROLES.STUDENT) return <Navigate to="/" replace />;

  return <Outlet />;
}
