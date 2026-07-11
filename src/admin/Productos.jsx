import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, deleteProduct, formatPrice } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Productos() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState(() => getProducts());
  const [query, setQuery] = useState('');

  const filtered = products.filter((p) =>
    p.id.toLowerCase().includes(query.toLowerCase()) ||
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.catLabel.toLowerCase().includes(query.toLowerCase())
  );

  function handleDelete(id) {
    if (!window.confirm('¿Seguro que deseas eliminar este producto? Esta acción no se puede deshacer.')) return;
    deleteProduct(id);
    setProducts(getProducts());
    showToast('🗑️ Producto eliminado');
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Productos</h1>

      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <input type="text" className="form-control" style={{ maxWidth: 320 }} placeholder="🔍 Buscar por código, nombre o categoría" value={query} onChange={(e) => setQuery(e.target.value)} />
        {isAdmin && <Link to="/admin/productos/nuevo" className="btn btn-chocolate btn-sm">➕ Nuevo producto</Link>}
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr><th>Código</th><th>Imagen</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>{isAdmin ? 'Acciones' : 'Detalle'}</th></tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const critico = p.stockCritico != null && p.stock <= p.stockCritico;
                return (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td><img src={p.image} alt={p.name} width={44} height={44} style={{ objectFit: 'cover', borderRadius: 8 }} /></td>
                    <td>{p.name}</td>
                    <td>{p.catLabel}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>{p.stock ?? '—'}</td>
                    <td>{critico ? <span className="badge bg-danger">⚠️ Crítico</span> : <span className="badge bg-success">OK</span>}</td>
                    <td>
                      {isAdmin ? (
                        <>
                          <Link to={`/admin/productos/${p.id}`} className="btn btn-sm btn-light" title="Editar">✏️</Link>{' '}
                          <button className="btn btn-sm btn-light" title="Eliminar" onClick={() => handleDelete(p.id)}>🗑️</button>
                        </>
                      ) : (
                        <Link to={`/admin/productos/${p.id}?ro=1`} className="btn btn-sm btn-light" title="Ver">👁️</Link>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={8} className="text-center text-muted py-3">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
