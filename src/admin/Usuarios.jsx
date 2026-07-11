import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getUsers, deleteUser } from '../data/users';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Usuarios() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState(() => getUsers());
  const [query, setQuery] = useState('');

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(query.toLowerCase()) ||
    u.email.toLowerCase().includes(query.toLowerCase()) ||
    (u.run || '').toLowerCase().includes(query.toLowerCase())
  );

  function handleDelete(email) {
    if (email === currentUser.email) { showToast('No puedes eliminar tu propia cuenta activa', 'error'); return; }
    if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
    deleteUser(email);
    setUsers(getUsers());
    showToast('🗑️ Usuario eliminado');
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Usuarios</h1>

      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <input type="text" className="form-control" style={{ maxWidth: 320 }} placeholder="🔍 Buscar por nombre, correo o RUN" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Link to="/admin/usuarios/nuevo" className="btn btn-chocolate btn-sm">➕ Nuevo usuario</Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Nombre</th><th>Correo</th><th>RUN</th><th>Comuna</th><th>Tipo</th><th>Pedidos</th><th>Acciones</th></tr></thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.email}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.run || '—'}</td>
                  <td>{u.comuna || '—'}</td>
                  <td><span className="badge bg-secondary">{u.tipo || 'Cliente'}</span></td>
                  <td>{(u.orders || []).length}</td>
                  <td>
                    <Link to={`/admin/usuarios/${encodeURIComponent(u.email)}`} className="btn btn-sm btn-light">✏️</Link>{' '}
                    <button className="btn btn-sm btn-light" onClick={() => handleDelete(u.email)}>🗑️</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-3">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
