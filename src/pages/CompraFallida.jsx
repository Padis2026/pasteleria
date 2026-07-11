import { Link, useLocation, useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/products';

export default function CompraFallida() {
  const location = useLocation();
  const navigate = useNavigate();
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
        <h4 className="text-danger mb-3">❌ No se pudo realizar el pago. Nro #{order.numero}</h4>
        <p className="text-muted">
          Ocurrió un problema al procesar tu pago. No se generó ninguna orden ni se descontó stock —
          tus productos siguen en el carrito para que puedas volver a intentarlo.
        </p>

        <div className="text-center my-3">
          <button className="btn btn-chocolate btn-lg" onClick={() => navigate('/checkout')}>VOLVER A REALIZAR EL PAGO</button>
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
                <tr key={i}><td>{it.name}</td><td>{it.qty}</td><td>{formatPrice(it.price * it.qty)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-crema rounded p-3 text-center fs-5 fw-bold">
          Total a pagar: {formatPrice(order.total)}
        </div>
      </div>
    </div>
  );
}
