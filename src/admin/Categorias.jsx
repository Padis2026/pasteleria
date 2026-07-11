import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, deleteCategory, getProducts } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Categorias() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [cats, setCats] = useState(() => getCategories());
  const [query, setQuery] = useState('');

  const products = getProducts();
  const countByCategory = (id) => products.filter((p) => p.category === id).length;

  const filtered = cats.filter((c) =>
    c.id.toLowerCase().includes(query.toLowerCase()) || c.label.toLowerCase().includes(query.toLowerCase())
  );

  function handleDelete(id) {
    if (!window.confirm('¿Seguro que deseas eliminar esta categoría?')) return;
    try {
      deleteCategory(id);
      setCats(getCategories());
      showToast('🗑️ Categoría eliminada');
    } catch (err) {
      showToast(`⚠️ ${err.message}`, 'error');
    }
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Categorías</h1>

      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <input type="text" className="form-control" style={{ maxWidth: 320 }} placeholder="🔍 Buscar por nombre o identificador" value={query} onChange={(e) => setQuery(e.target.value)} />
        {isAdmin && <Link to="/admin/categorias/nuevo" className="btn btn-chocolate btn-sm">➕ Nueva categoría</Link>}
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Identificador</th><th>Nombre</th><th>Productos</th><th>{isAdmin ? 'Acciones' : 'Detalle'}</th></tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td><code>{c.id}</code></td>
                  <td>{c.label}</td>
                  <td>{c.id === 'all' ? '—' : countByCategory(c.id)}</td>
                  <td>
                    {c.id === 'all' ? (
                      <span className="text-muted small">Filtro de UI (no editable)</span>
                    ) : isAdmin ? (
                      <>
                        <Link to={`/admin/categorias/${c.id}`} className="btn btn-sm btn-light" title="Editar">✏️</Link>{' '}
                        <button className="btn btn-sm btn-light" title="Eliminar" onClick={() => handleDelete(c.id)}>🗑️</button>
                      </>
                    ) : (
                      <span className="text-muted small">Solo lectura</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} className="text-center text-muted py-3">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
