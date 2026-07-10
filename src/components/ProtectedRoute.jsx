import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// roles: array de roles permitidos, ej. ['Administrador', 'Vendedor']
export default function ProtectedRoute({ roles, children }) {
  const { user, role } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/admin" replace />;

  return children;
}
