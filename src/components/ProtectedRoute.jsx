import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// roles: array de roles permitidos, ej. ['Administrador', 'Vendedor']
// redirectTo: a dónde mandar a un usuario autenticado pero sin el rol requerido.
// OJO: debe ser una ruta a la que ese usuario SÍ tenga acceso, o se genera un loop de redirección.
export default function ProtectedRoute({ roles, redirectTo = '/admin', children }) {
  const { user, role } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to={redirectTo} replace />;

  return children;
}
