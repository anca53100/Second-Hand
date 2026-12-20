import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Deja pasar a un solo rol. La API hace la misma comprobación.
export default function RoleRoute({ role }) {
  const { user } = useAuth();
  return (user?.role ?? 'user') === role ? <Outlet /> : <Navigate to="/explorar" replace />;
}
