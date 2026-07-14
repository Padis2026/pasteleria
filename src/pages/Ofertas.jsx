import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { isOfferActive } from '../data/offers';
import ProductCard from '../components/ProductCard';

export default function Ofertas() {
  const { products: allProducts } = useProducts();
  const products = allProducts.filter((p) => isOfferActive(p));
  const { discountPct } = useCart();

  return (
    <div className="container py-4">
      <div className="text-center mb-4">
        <h1 className="font-brand text-chocolate">🔥 Ofertas</h1>
        <p className="text-muted">Aprovecha nuestros precios especiales por tiempo limitado</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div className="fs-1">🏷️</div>
          <p>No hay ofertas activas en este momento. ¡Vuelve pronto!</p>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
          {products.map((p) => <ProductCard key={p.id} product={p} discountPct={discountPct} />)}
        </div>
      )}
    </div>
  );
}
