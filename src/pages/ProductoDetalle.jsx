import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getEffectivePrice, isOfferActive, getDiscountPercentage } from '../data/offers';
import ProductCard from '../components/ProductCard';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { products, getProductById } = useProducts();
  const product = getProductById(id);
  const { addItem, discountPct } = useCart();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <div className="fs-1">🔍</div>
        <h3>Producto no encontrado</h3>
        <Link to="/catalogo" className="btn btn-chocolate mt-3">Ver catálogo</Link>
      </div>
    );
  }

  const oferta = isOfferActive(product);
  const basePrice = getEffectivePrice(product);
  const finalPrice = discountPct > 0 ? Math.round(basePrice * (1 - discountPct / 100)) : basePrice;
  const offerPct = getDiscountPercentage(product);
  const criticalStock = product.stockCritico != null && product.stock <= product.stockCritico;

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  function handleAdd() {
    const result = addItem(product.id, qty, message.trim());
    showToast(result.success ? `✅ ${result.message}` : `⚠️ ${result.message}`, result.success ? 'success' : 'error');
    if (result.success) {
      setQty(1);
      setMessage('');
    }
  }

  return (
    <div className="container py-4">
      <Link to="/catalogo" className="text-decoration-none small text-chocolate">← Volver al catálogo</Link>

      <div className="row g-5 mt-2">
        <div className="col-md-6">
          <img src={product.image} alt={product.name} className="img-fluid rounded-4 shadow" />
        </div>
        <div className="col-md-6">
          <div className="text-uppercase text-secondary small fw-bold mb-1">{product.catLabel}</div>
          <h1 className="font-brand text-chocolate">{product.name}</h1>

          {oferta && (
            <div className="mb-1">
              <span className="badge badge-sale me-2">🔥 {product.offerLabel || 'Oferta'} · -{offerPct}%</span>
            </div>
          )}

          <div className="mb-2">
            {(oferta || discountPct > 0) && <span className="price-strike fs-5">{formatPrice(product.price)}</span>}
            <span className="fs-3 fw-bold text-chocolate">{formatPrice(finalPrice)}</span>
          </div>

          <p className="text-muted">{product.desc}</p>

          {product.customizable && <span className="badge bg-rosa-suave text-chocolate border me-2 mb-3">🎨 Personalizable</span>}

          {criticalStock ? (
            <p className="text-danger fw-bold">⚠️ ¡Quedan solo {product.stock} unidades!</p>
          ) : (
            <p className="text-success">✅ Disponible ({product.stock} unidades en stock)</p>
          )}

          {product.customizable && (
            <div className="mb-3">
              <label className="form-label">Mensaje personalizado (opcional)</label>
              <input
                type="text" className="form-control" maxLength={60}
                placeholder="Ej: ¡Feliz Cumpleaños María!"
                value={message} onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          )}

          <div className="mb-3" style={{ maxWidth: 140 }}>
            <label className="form-label" htmlFor="pdQty">Cantidad</label>
            <input
              id="pdQty" type="number" className="form-control" min="1"
              max={product.stock != null ? product.stock : 20}
              value={qty}
              onChange={(e) => {
                const raw = Number(e.target.value) || 1;
                const capped = product.stock != null ? Math.min(raw, Math.max(product.stock, 1)) : raw;
                setQty(Math.max(1, capped));
              }}
            />
          </div>

          <button className="btn btn-chocolate btn-lg" onClick={handleAdd} disabled={product.stock != null && product.stock <= 0}>
            {product.stock != null && product.stock <= 0 ? 'Sin stock disponible' : '🛒 Agregar al carrito'}
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-5 pt-4">
          <h3 className="font-brand text-chocolate mb-3">También te puede gustar</h3>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
