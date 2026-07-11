import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { getProducts, getCategories } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const featured = useMemo(() => getProducts().slice(0, 4), []);
  const cats = useMemo(() => getCategories(), []);

  return (
    <div>
      <section className="hero-section text-center">
        <div className="container">
          <h1 className="font-brand text-chocolate display-4">🎂 Pastelería Mil Sabores</h1>
          <p className="lead">50 años endulzando la vida de las familias chilenas</p>
          <div className="d-flex gap-3 justify-content-center flex-wrap mt-3">
            <Link to="/catalogo" className="btn btn-chocolate btn-lg">Ver Catálogo</Link>
            <Link to="/ofertas" className="btn btn-outline-chocolate btn-lg">Ver Ofertas 🔥</Link>
          </div>
        </div>
      </section>

      <section className="container py-5">
        <h2 className="font-brand text-chocolate text-center mb-4">Nuestras Categorías</h2>
        <div className="row row-cols-2 row-cols-md-4 g-3">
          {cats.filter((c) => c.id !== 'all').map((c) => (
            <div className="col" key={c.id}>
              <Link to={`/categorias?cat=${c.id}`} className="text-decoration-none">
                <div className="card text-center border-0 shadow-sm h-100 py-3 bg-rosa-suave">
                  <div className="fs-2">🍰</div>
                  <div className="fw-bold text-chocolate small mt-1">{c.label}</div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="font-brand text-chocolate mb-0">Productos Destacados</h2>
          <Link to="/catalogo" className="btn btn-outline-chocolate btn-sm">Ver todos →</Link>
        </div>
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="py-5 bg-rosa-suave">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-md-7">
              <h2 className="font-brand text-chocolate">🏆 Impacto Comunitario</h2>
              <p>En 1995 fuimos parte de la creación de la torta más grande del mundo, un hito reconocido por el Récord Guinness. Hoy seguimos innovando, apoyando a estudiantes de gastronomía de INACAP y a productores locales chilenos.</p>
              <Link to="/nosotros" className="btn btn-chocolate">Conoce nuestra historia</Link>
            </div>
            <div className="col-md-5 text-center">
              <span style={{ fontSize: '6rem' }}>🎉</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
