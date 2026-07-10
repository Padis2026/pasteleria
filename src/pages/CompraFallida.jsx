import { Link, useLocation, useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useCart } from '../context/CartContext';
import { addOrderToUser } from '../data/users';

export default function CompraFallida() {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;
  const { items } = useCart();

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">No hay información de compra para mostrar.</p>
        <Link to="/" className="btn btn-chocolate">Volver al inicio</Link>
      </div>
    );
  }

  function retryPayment() {
    // Reintenta el "pago" simulado con una nueva probabilidad de éxito
    const success = Math.random() > 0.15;
    const updatedOrder = { ...order, paymentSuccess: success, status: success ? 'preparando' : order.status };
    addOrderToUser(order.cliente.correo, updatedOrder);
    if (success) {
      navigate('/compra-exitosa', { state: { order: updatedOrder } });
    } else {
      navigate('/compra-fallida', { state: { order: updatedOrder }, replace: true });
    }
  }

  return (
    <div className="container py-5">
      <div className="bg-white rounded shadow-sm p-4 mx-auto" style={{ maxWidth: 700 }}>
        <h4 className="text-danger mb-3">❌ No se pudo realizar el pago. Nro #{order.numero}</h4>
        <p className="text-muted">Ocurrió un problema al procesar tu pago. Tus productos siguen reservados por unos minutos.</p>

        <div className="text-center my-3">
          <button className="btn btn-chocolate btn-lg" onClick={retryPayment}>VOLVER A REALIZAR EL PAGO</button>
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
          Total pagado: {formatPrice(order.total)}
        </div>
      </div>
    </div>
  );
}
