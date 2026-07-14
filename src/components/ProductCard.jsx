import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getEffectivePrice, isOfferActive, getDiscountPercentage } from '../data/offers';

export default function ProductCard({ product, discountPct = 0 }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const oferta = isOfferActive(product);
  const basePrice = getEffectivePrice(product);
  const finalPrice = discountPct > 0 ? Math.round(basePrice * (1 - discountPct / 100)) : basePrice;
  const offerPct = getDiscountPercentage(product);
  const criticalStock = product.stockCritico != null && product.stock <= product.stockCritico;

  function handleAdd(e) {
    e.preventDefault();
    const result = addItem(product.id, 1);
    showToast(result.success ? `✅ ${result.message}` : `⚠️ ${result.message}`, result.success ? 'success' : 'error');
  }

  return (
    <div className="col">
      <div className="card h-100 shadow-sm border-0 position-relative">
        {oferta && <span className="badge badge-sale position-absolute top-0 start-0 m-2">-{offerPct}% OFERTA</span>}
        <Link to={`/producto/${product.id}`}>
          <img src={product.image} alt={product.name} className="card-img-top product-card-img" />
        </Link>
        <div className="card-body d-flex flex-column">
          <div className="text-uppercase text-secondary small fw-bold mb-1">{product.catLabel}</div>
          <Link to={`/producto/${product.id}`} className="text-decoration-none text-chocolate">
            <h6 className="card-title fw-bold">{product.name}</h6>
          </Link>
          <p className="card-text small text-muted flex-grow-1">{product.desc}</p>
          {oferta && product.offerLabel && <div className="small text-chocolate fw-bold mb-1">🏷️ {product.offerLabel}</div>}
          {criticalStock && <div className="small text-danger fw-bold mb-1">⚠️ Pocas unidades</div>}
          <div className="d-flex justify-content-between align-items-center mt-2">
            <div>
              {(oferta || discountPct > 0) && (
                <span className="price-strike">{formatPrice(product.price)}</span>
              )}
              <span className="fw-bold text-chocolate">{formatPrice(finalPrice)}</span>
            </div>
            <button className="btn btn-chocolate btn-sm" onClick={handleAdd} disabled={product.stock != null && product.stock <= 0}>
              {product.stock != null && product.stock <= 0 ? 'Sin stock' : 'Agregar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
