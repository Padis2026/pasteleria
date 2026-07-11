import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { getUserByEmail } from '../data/users';

const STEPS = [
  { key: 'preparando', label: 'Preparando', icon: '🍳' },
  { key: 'listo', label: 'Listo', icon: '📦' },
  { key: 'enviado', label: 'En despacho', icon: '🚚' },
  { key: 'entregado', label: 'Entregado', icon: '✅' },
];

export default function Seguimiento() {
  const { user } = useAuth();
  const [searchEmail, setSearchEmail] = useState(user?.email || '');
  const [orders, setOrders] = useState(() => (user ? getUserByEmail(user.email)?.orders || [] : []));
  const [searched, setSearched] = useState(!!user);

  function handleSearch(e) {
    e.preventDefault();
    const found = getUserByEmail(searchEmail.trim());
    setOrders(found?.orders || []);
    setSearched(true);
  }

  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-4">📦 Seguimiento de Pedidos</h1>

      {!user && (
        <form onSubmit={handleSearch} className="row g-2 mb-4 bg-white p-3 rounded shadow-sm">
          <div className="col-md-8">
            <input type="email" className="form-control" placeholder="Ingresa el correo usado en tu compra" value={searchEmail} onChange={(e) => setSearchEmail(e.target.value)} required />
          </div>
          <div className="col-md-4 d-grid">
            <button className="btn btn-chocolate" type="submit">Buscar pedidos</button>
          </div>
        </form>
      )}

      {searched && orders.length === 0 && (
        <p className="text-muted text-center py-4">No se encontraron pedidos para ese correo.</p>
      )}

      {orders.slice().reverse().map((order) => {
        const currentIdx = STEPS.findIndex((s) => s.key === order.status);
        return (
          <div key={order.id} className="bg-white rounded shadow-sm p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
              <div>
                <h6 className="fw-bold mb-0">Pedido #{order.numero || order.id}</h6>
                <span className="text-muted small">{new Date(order.createdAt).toLocaleString('es-CL')}</span>
              </div>
              <span className="fw-bold text-chocolate">{formatPrice(order.total)}</span>
            </div>

            <div className="d-flex justify-content-between mb-3">
              {STEPS.map((step, i) => (
                <div key={step.key} className={`timeline-step ${i <= currentIdx ? 'done' : ''}`}>
                  <div className="circle">{step.icon}</div>
                  <div className="small">{step.label}</div>
                </div>
              ))}
            </div>

            <ul className="list-unstyled small mb-0">
              {order.items.map((it, i) => <li key={i}>{it.qty}x {it.name}</li>)}
            </ul>
          </div>
        );
      })}

      <div className="text-center mt-3">
        <Link to="/catalogo" className="btn btn-outline-chocolate btn-sm">Seguir comprando</Link>
      </div>
    </div>
  );
}
