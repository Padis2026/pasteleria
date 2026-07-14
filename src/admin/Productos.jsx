import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useProducts } from '../context/ProductsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getOfferStatus, OFFER_STATUS_LABELS, getEffectivePrice } from '../data/offers';

const OFFER_BADGE_CLASS = {
  'sin-oferta': 'bg-secondary',
  'programada': 'bg-info text-dark',
  'activa': 'bg-success',
  'vencida': 'bg-danger',
};

const OFFER_FILTERS = [
  { id: 'todos', label: 'Todos' },
  { id: 'con-oferta', label: 'Con oferta' },
  { id: 'sin-oferta', label: 'Sin oferta' },
  { id: 'programada', label: 'Programadas' },
  { id: 'vencida', label: 'Vencidas' },
];

export default function Productos() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { products, removeProduct } = useProducts();
  const [query, setQuery] = useState('');
  const [offerFilter, setOfferFilter] = useState('todos');

  const filtered = products.filter((p) => {
    const matchesQuery =
      p.id.toLowerCase().includes(query.toLowerCase()) ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.catLabel.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;

    const status = getOfferStatus(p);
    if (offerFilter === 'todos') return true;
    if (offerFilter === 'con-oferta') return p.onSale;
    if (offerFilter === 'sin-oferta') return !p.onSale;
    return status === offerFilter;
  });

  function handleDelete(id) {
    if (!window.confirm('¿Seguro que deseas eliminar este producto? Esta acción no se puede deshacer.')) return;
    removeProduct(id);
    showToast('🗑️ Producto eliminado');
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Productos</h1>

      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <input type="text" className="form-control" style={{ maxWidth: 320 }} placeholder="🔍 Buscar por código, nombre o categoría" value={query} onChange={(e) => setQuery(e.target.value)} />
        {isAdmin && <Link to="/admin/productos/nuevo" className="btn btn-chocolate btn-sm">➕ Nuevo producto</Link>}
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {OFFER_FILTERS.map((f) => (
          <button
            key={f.id}
            className={`btn btn-sm ${offerFilter === f.id ? 'btn-chocolate' : 'btn-outline-chocolate'}`}
            onClick={() => setOfferFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Código</th><th>Imagen</th><th>Nombre</th><th>Categoría</th>
                <th>Precio normal</th><th>Precio oferta</th><th>Estado oferta</th><th>Vigencia</th>
                <th>Stock</th><th>{isAdmin ? 'Acciones' : 'Detalle'}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const critico = p.stockCritico != null && p.stock <= p.stockCritico;
                const status = getOfferStatus(p);
                const effective = getEffectivePrice(p);
                return (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td><img src={p.image} alt={p.name} width={44} height={44} style={{ objectFit: 'cover', borderRadius: 8 }} /></td>
                    <td>{p.name}</td>
                    <td>{p.catLabel}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>{status === 'sin-oferta' ? '—' : formatPrice(effective)}</td>
                    <td><span className={`badge ${OFFER_BADGE_CLASS[status]}`}>{OFFER_STATUS_LABELS[status]}</span></td>
                    <td className="small">
                      {p.saleStart || p.saleEnd
                        ? `${p.saleStart || '—'} al ${p.saleEnd || '—'}`
                        : (p.onSale ? 'Sin fecha límite' : '—')}
                    </td>
                    <td>
                      {p.stock ?? '—'}{' '}
                      {critico && <span className="badge bg-danger">⚠️</span>}
                    </td>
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
              {filtered.length === 0 && <tr><td colSpan={10} className="text-center text-muted py-3">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
