import { useMemo } from 'react';
import { getProducts, formatPrice } from '../data/products';
import { getUsers, getAllOrders } from '../data/users';

const STATUS_LABELS = { preparando: '🍳 Preparando', listo: '📦 Listo', enviado: '🚚 En despacho', entregado: '✅ Entregado' };

export default function Dashboard() {
  const products = useMemo(() => getProducts(), []);
  const users = useMemo(() => getUsers(), []);
  const orders = useMemo(() => getAllOrders(), []);

  const stockCritico = products.filter((p) => p.stockCritico != null && p.stock <= p.stockCritico);
  const ventasTotal = orders.reduce((acc, o) => acc + (o.total || 0), 0);

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Inicio</h1>

      <div className="row g-3 mb-4">
        <div className="col-md-3 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">🎂</div>
            <div className="font-brand text-chocolate fs-3">{products.length}</div>
            <div className="text-uppercase small text-muted fw-bold">Productos</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">👥</div>
            <div className="font-brand text-chocolate fs-3">{users.length}</div>
            <div className="text-uppercase small text-muted fw-bold">Usuarios</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">📦</div>
            <div className="font-brand text-chocolate fs-3">{orders.length}</div>
            <div className="text-uppercase small text-muted fw-bold">Órdenes</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className={`card stat-card border-0 shadow-sm p-3 ${stockCritico.length ? 'stat-alert' : ''}`}>
            <div className="fs-3">⚠️</div>
            <div className="font-brand text-chocolate fs-3">{stockCritico.length}</div>
            <div className="text-uppercase small text-muted fw-bold">Stock crítico</div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm p-3 mb-2 bg-rosa-suave">
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-bold">💰 Ventas totales</span>
          <span className="fs-4 fw-bold text-chocolate">{formatPrice(ventasTotal)}</span>
        </div>
      </div>

      <div className="card border-0 shadow-sm p-3 mb-4">
        <h6 className="font-brand text-chocolate">⚠️ Productos con stock crítico</h6>
        {stockCritico.length === 0 ? (
          <p className="text-muted small mb-0">✅ Todos los productos tienen stock saludable.</p>
        ) : (
          <ul className="list-group list-group-flush">
            {stockCritico.map((p) => (
              <li key={p.id} className="list-group-item d-flex justify-content-between px-0">
                <span>{p.name} <span className="text-muted small">({p.id})</span></span>
                <span className="text-danger fw-bold">{p.stock} unidades (mín. {p.stockCritico})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card border-0 shadow-sm p-3">
        <h6 className="font-brand text-chocolate">📦 Últimas órdenes</h6>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead><tr><th>N° Orden</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
            <tbody>
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id}>
                  <td>{o.numero || o.id}</td>
                  <td>{o.clienteNombre}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString('es-CL')}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td>{STATUS_LABELS[o.status] || o.status}</td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={5} className="text-center text-muted">Aún no hay órdenes registradas</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
