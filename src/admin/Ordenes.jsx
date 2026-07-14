import { useState } from 'react';
import { getAllOrders, updateOrderStatus } from '../data/users';
import { formatPrice } from '../data/products';
import { useToast } from '../context/ToastContext';

const STATUS_LABELS = { preparando: '🍳 Preparando', listo: '📦 Listo', enviado: '🚚 En despacho', entregado: '✅ Entregado' };

export default function Ordenes() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState(() => getAllOrders());
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('preparando');

  const filtered = orders.filter((o) => {
    if (query && !(`${o.numero || o.id}`.toLowerCase().includes(query.toLowerCase()) || o.clienteNombre.toLowerCase().includes(query.toLowerCase()))) return false;
    if (statusFilter && o.status !== statusFilter) return false;
    return true;
  });

  function openModal(order) {
    setSelected(order);
    setNewStatus(order.status || 'preparando');
  }

  function saveStatus() {
    updateOrderStatus(selected.id, selected.clienteEmail, newStatus);
    setOrders(getAllOrders());
    setSelected(null);
    showToast('✅ Estado actualizado');
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Órdenes</h1>

      <div className="d-flex gap-2 flex-wrap mb-3">
        <input type="text" className="form-control" style={{ maxWidth: 300 }} placeholder="🔍 Buscar por N° o cliente" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="form-select" style={{ maxWidth: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Todos los estados</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>N° Orden</th><th>Cliente</th><th>Fecha</th><th>Ítems</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td>{o.numero || o.id}</td>
                  <td>{o.clienteNombre}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString('es-CL')}</td>
                  <td>{(o.items || []).reduce((a, i) => a + i.qty, 0)}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td>{STATUS_LABELS[o.status] || o.status}</td>
                  <td><button className="btn btn-sm btn-light" onClick={() => openModal(o)}>👁️</button></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-3">Sin órdenes que coincidan</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Orden {selected.numero || selected.id}</h5>
                <button className="btn-close" onClick={() => setSelected(null)}></button>
              </div>
              <div className="modal-body">
                <p className="text-muted small">{selected.clienteNombre} · {selected.clienteEmail} · {new Date(selected.createdAt).toLocaleString('es-CL')}</p>
                <ul className="list-group list-group-flush mb-3">
                  {(selected.items || []).map((it, i) => {
                    const tieneOferta = it.originalPrice != null && it.originalPrice > it.price;
                    return (
                      <li key={i} className="list-group-item d-flex justify-content-between px-0 small">
                        <span>
                          {it.qty}x {it.name}{it.message ? ` — "${it.message}"` : ''}
                          {tieneOferta && <span className="badge badge-sale ms-2">🏷️ oferta</span>}
                        </span>
                        <span>
                          {tieneOferta && <span className="price-strike">{formatPrice(it.originalPrice * it.qty)}</span>}
                          {formatPrice(it.price * it.qty)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mb-3">
                  <span>Total</span><span>{formatPrice(selected.total)}</span>
                </div>
                <label className="form-label">Actualizar estado</label>
                <select className="form-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="modal-footer">
                <button className="btn btn-chocolate w-100" onClick={saveStatus}>Guardar estado</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
