import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, initialized } = useSelector((state) => state.auth);

  if (!initialized) {
    return <LoadingSpinner text="Checking session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const dashboardMap = {
      admin: '/admin',
      recruiter: '/recruiter',
      candidate: '/candidate',
    };
    return <Navigate to={dashboardMap[user.role] || '/'} replace />;
  }

  return <Outlet />;
}
