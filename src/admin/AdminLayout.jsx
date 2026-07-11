import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { to: '/admin', end: true, icon: '🏠', label: 'Inicio', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/productos', icon: '🎂', label: 'Productos', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/categorias', icon: '🏷️', label: 'Categorías', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/ordenes', icon: '📦', label: 'Órdenes', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/usuarios', icon: '👥', label: 'Usuarios', roles: ['Administrador'] },
  { to: '/admin/reportes', icon: '📊', label: 'Reportes', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/mensajes', icon: '✉️', label: 'Mensajes de contacto', roles: ['Administrador'] },
  { to: '/admin/perfil', icon: '🙍', label: 'Mi perfil', roles: ['Administrador', 'Vendedor'] },
];

export default function AdminLayout() {
  const { user, role, logout } = useAuth();
  const items = MENU.filter((i) => i.roles.includes(role));

  return (
    <div className="d-flex">
      <aside className="admin-sidebar p-3" style={{ width: 260, flexShrink: 0 }}>
        <div className="mb-4">
          <span className="font-brand fs-4" style={{ color: '#ffc0cb' }}>🎂 Mil Sabores</span>
        </div>
        <div className="mb-3 pb-3 border-bottom border-secondary small">
          <strong className="d-block">{user?.name}</strong>
          <span className="badge bg-secondary mt-1">{role}</span>
        </div>
        <nav className="nav flex-column gap-1">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav-link py-2 px-3 rounded">
              {item.icon} {item.label}
            </NavLink>
          ))}
          <button className="nav-link text-start bg-transparent border-0 py-2 px-3" onClick={logout}>
            🚪 Cerrar sesión
          </button>
          <NavLink to="/" className="nav-link py-2 px-3">🌐 Ver tienda</NavLink>
        </nav>
      </aside>
      <main className="flex-grow-1 bg-crema" style={{ minHeight: '100vh' }}>
        <div className="p-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
