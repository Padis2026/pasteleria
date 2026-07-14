import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';

export default function Carrito() {
  const { items, updateQty, removeItem, clearCart, subtotal, discountPct, discountAmount, total } = useCart();
  const { getProductById } = useProducts();
  const navigate = useNavigate();

  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-4">🛒 Carrito de Compras</h1>

      {items.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div className="fs-1">🛒</div>
          <p>Tu carrito está vacío.</p>
          <Link to="/catalogo" className="btn btn-chocolate mt-2">Ir al catálogo</Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="table-responsive bg-white rounded shadow-sm p-3">
              <table className="table align-middle mb-0">
                <thead>
                  <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img src={item.image} alt={item.name} width={50} height={50} className="rounded" style={{ objectFit: 'cover' }} />
                          <div>
                            <div className="fw-bold small">{item.name}</div>
                            {item.message && <div className="text-muted" style={{ fontSize: '0.75rem' }}>"{item.message}"</div>}
                          </div>
                        </div>
                      </td>
                      <td>
                        {item.originalPrice > item.price && <span className="price-strike">{formatPrice(item.originalPrice)}</span>}
                        {formatPrice(item.price)}
                      </td>
                      <td style={{ width: 110 }}>
                        <input
                          type="number" min="1"
                          max={getProductById(item.id)?.stock ?? undefined}
                          className="form-control form-control-sm"
                          value={item.qty} onChange={(e) => updateQty(idx, Number(e.target.value))}
                        />
                      </td>
                      <td className="fw-bold">{formatPrice(item.price * item.qty)}</td>
                      <td><button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(idx)}>🗑️</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="btn btn-outline-secondary btn-sm mt-3" onClick={clearCart}>Vaciar carrito</button>
          </div>

          <div className="col-lg-4">
            <div className="bg-white rounded shadow-sm p-4">
              <h5 className="font-brand text-chocolate">Resumen</h5>
              <div className="d-flex justify-content-between small mb-2">
                <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
              </div>
              {discountPct > 0 && (
                <div className="d-flex justify-content-between small mb-2 text-success">
                  <span>Descuento ({discountPct}%)</span><span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
              <button className="btn btn-chocolate w-100" onClick={() => navigate('/checkout')}>Comprar ahora</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
