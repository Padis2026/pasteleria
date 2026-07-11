import { useMemo, useState } from 'react';
import { getProducts, getCategories, formatPrice } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

const HEALTHY_CATEGORIES = ['sin-azucar', 'sin-gluten', 'vegana'];

export default function Catalogo() {
  const products = useMemo(() => getProducts(), []);
  const cats = useMemo(() => getCategories(), []);
  const { discountPct } = useCart();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState(60000);
  const [onlyCustomizable, setOnlyCustomizable] = useState(false);
  const [onlyHealthy, setOnlyHealthy] = useState(false);
  const [sort, setSort] = useState('relevancia');

  const filtered = useMemo(() => {
    let list = [...products];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.catLabel.toLowerCase().includes(q));
    }
    if (category !== 'all') list = list.filter((p) => p.category === category);
    list = list.filter((p) => p.price <= maxPrice);
    if (onlyCustomizable) list = list.filter((p) => p.customizable);
    if (onlyHealthy) list = list.filter((p) => HEALTHY_CATEGORIES.includes(p.category));

    switch (sort) {
      case 'precio-asc': list.sort((a, b) => a.price - b.price); break;
      case 'precio-desc': list.sort((a, b) => b.price - a.price); break;
      case 'nombre': list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'personalizables': list.sort((a, b) => (b.customizable === true) - (a.customizable === true)); break;
      default: break;
    }
    return list;
  }, [products, query, category, maxPrice, onlyCustomizable, onlyHealthy, sort]);

  function clearFilters() {
    setQuery(''); setCategory('all'); setMaxPrice(60000);
    setOnlyCustomizable(false); setOnlyHealthy(false); setSort('relevancia');
  }

  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-4">🎂 Catálogo Completo</h1>

      <div className="row g-3 mb-4 bg-white p-3 rounded shadow-sm">
        <div className="col-md-4">
          <input type="text" className="form-control" placeholder="🔍 Buscar producto..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevancia">Ordenar por relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="nombre">Nombre A-Z</option>
            <option value="personalizables">Personalizables primero</option>
          </select>
        </div>
        <div className="col-md-2 d-grid">
          <button className="btn btn-outline-secondary btn-sm" onClick={clearFilters}>✕ Limpiar filtros</button>
        </div>

        <div className="col-md-6">
          <label className="form-label small mb-0">Precio máximo: {formatPrice(maxPrice)}</label>
          <input type="range" className="form-range" min="3000" max="60000" step="1000" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
        </div>
        <div className="col-md-3 d-flex align-items-center">
          <div className="form-check">
            <input className="form-check-input" type="checkbox" id="chkCustom" checked={onlyCustomizable} onChange={(e) => setOnlyCustomizable(e.target.checked)} />
            <label className="form-check-label small" htmlFor="chkCustom">Solo personalizables</label>
          </div>
        </div>
        <div className="col-md-3 d-flex align-items-center">
          <div className="form-check">
            <input className="form-check-input" type="checkbox" id="chkHealthy" checked={onlyHealthy} onChange={(e) => setOnlyHealthy(e.target.checked)} />
            <label className="form-check-label small" htmlFor="chkHealthy">Opciones saludables</label>
          </div>
        </div>
      </div>

      <p className="text-muted small">{filtered.length} producto(s) encontrado(s)</p>

      {filtered.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div className="fs-1">🔍</div>
          <p>No se encontraron productos con esos filtros.</p>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
          {filtered.map((p) => <ProductCard key={p.id} product={p} discountPct={discountPct} />)}
        </div>
      )}
    </div>
  );
}
