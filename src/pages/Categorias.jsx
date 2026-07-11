import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts, getCategories } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function Categorias() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'all';
  const [active, setActive] = useState(initialCat);
  const products = useMemo(() => getProducts(), []);
  const cats = useMemo(() => getCategories(), []);
  const { discountPct } = useCart();

  function selectCategory(id) {
    setActive(id);
    setSearchParams(id === 'all' ? {} : { cat: id });
  }

  const filtered = active === 'all' ? products : products.filter((p) => p.category === active);

  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-2">📂 Categorías</h1>
      <p className="text-muted mb-4">Explora nuestros productos organizados por categoría</p>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {cats.map((c) => (
          <button
            key={c.id}
            className={`btn btn-sm ${active === c.id ? 'btn-chocolate' : 'btn-outline-chocolate'}`}
            onClick={() => selectCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <p className="text-muted small">{filtered.length} producto(s) en esta categoría</p>

      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
        {filtered.map((p) => <ProductCard key={p.id} product={p} discountPct={discountPct} />)}
      </div>
    </div>
  );
}
