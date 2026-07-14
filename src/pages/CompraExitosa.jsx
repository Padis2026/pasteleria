import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../data/products';

export default function CompraExitosa() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">No hay información de compra para mostrar.</p>
        <Link to="/" className="btn btn-chocolate">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="bg-white rounded shadow-sm p-4 mx-auto" style={{ maxWidth: 700 }}>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h4 className="text-success mb-0">✅ Se ha realizado la compra. Nro #{order.numero}</h4>
          <span className="text-muted small">Código orden: {order.id}</span>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-4"><strong>Nombre:</strong> {order.cliente.nombre} {order.cliente.apellidos}</div>
          <div className="col-md-4"><strong>Correo:</strong> {order.cliente.correo}</div>
          <div className="col-md-4"><strong>Entrega:</strong> {order.cliente.calle}, {order.cliente.comuna}</div>
        </div>

        <div className="table-responsive mb-3">
          <table className="table table-sm">
            <thead><tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr></thead>
            <tbody>
              {order.items.map((it, i) => (
                <tr key={i}>
                  <td>{it.name}{it.originalPrice > it.price && <span className="badge badge-sale ms-2">🏷️ oferta</span>}</td>
                  <td>{it.qty}</td>
                  <td>{formatPrice(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-crema rounded p-3 text-center fs-5 fw-bold mb-3">
          Total pagado: {formatPrice(order.total)}
        </div>

        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <button className="btn btn-outline-danger" onClick={() => window.print()}>🖨️ Imprimir boleta</button>
          <Link to="/seguimiento" className="btn btn-chocolate">📦 Seguir mi pedido</Link>
          <Link to="/catalogo" className="btn btn-outline-chocolate">Seguir comprando</Link>
        </div>
      </div>
    </div>
  );
}
