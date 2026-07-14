import { useMemo } from 'react';
import { formatPrice } from '../data/products';
import { useProducts } from '../context/ProductsContext';
import { getAllOrders } from '../data/users';

export default function Reportes() {
  const { products } = useProducts();
  const orders = useMemo(() => getAllOrders(), []);

  // Solo se consideran órdenes de compra exitosa (las fallidas no se registran, ver Checkout)
  const totalPedidos = orders.length;
  const ingresos = orders.reduce((acc, o) => acc + (o.total || 0), 0);
  const ventasTotales = orders.reduce((acc, o) => acc + (o.items || []).reduce((a, it) => a + it.qty, 0), 0);

  const productosMasVendidos = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      (o.items || []).forEach((it) => {
        counts[it.id] = (counts[it.id] || 0) + it.qty;
      });
    });
    return Object.entries(counts)
      .map(([id, qty]) => ({ id, qty, name: products.find((p) => p.id === id)?.name || id }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders, products]);

  const ventasPorCategoria = useMemo(() => {
    const totals = {};
    orders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const product = products.find((p) => p.id === it.id);
        const cat = product ? product.catLabel : 'Sin categoría';
        totals[cat] = (totals[cat] || 0) + it.price * it.qty;
      });
    });
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [orders, products]);

  // ---- Métricas de ofertas ----
  // Un ítem se considera "vendido con descuento" si su originalPrice (precio
  // normal al momento de agregarlo al carrito) es mayor que el precio pagado.
  const { pedidosConDescuento, unidadesConDescuento, ahorroGenerado, masVendidosEnOferta } = useMemo(() => {
    let pedidosSet = new Set();
    let unidades = 0;
    let ahorro = 0;
    const counts = {};

    orders.forEach((o) => {
      let tieneDescuento = false;
      (o.items || []).forEach((it) => {
        const original = it.originalPrice ?? it.price;
        if (original > it.price) {
          tieneDescuento = true;
          unidades += it.qty;
          ahorro += (original - it.price) * it.qty;
          counts[it.id] = (counts[it.id] || 0) + it.qty;
        }
      });
      if (tieneDescuento) pedidosSet.add(o.id);
    });

    const masVendidos = Object.entries(counts)
      .map(([id, qty]) => ({ id, qty, name: products.find((p) => p.id === id)?.name || id }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return { pedidosConDescuento: pedidosSet.size, unidadesConDescuento: unidades, ahorroGenerado: ahorro, masVendidosEnOferta: masVendidos };
  }, [orders, products]);

  const stockCritico = products.filter((p) => p.stockCritico != null && p.stock <= p.stockCritico);

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">📊 Reportes</h1>
      <p className="text-muted small mb-4">Indicadores calculados a partir de la información disponible en la aplicación (sin backend).</p>

      <div className="row g-3 mb-4">
        <div className="col-md-3 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">💰</div>
            <div className="font-brand text-chocolate fs-4">{formatPrice(ingresos)}</div>
            <div className="text-uppercase small text-muted fw-bold">Ingresos totales</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">📦</div>
            <div className="font-brand text-chocolate fs-3">{totalPedidos}</div>
            <div className="text-uppercase small text-muted fw-bold">Cantidad de pedidos</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">🛒</div>
            <div className="font-brand text-chocolate fs-3">{ventasTotales}</div>
            <div className="text-uppercase small text-muted fw-bold">Unidades vendidas</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className={`card stat-card border-0 shadow-sm p-3 ${stockCritico.length ? 'stat-alert' : ''}`}>
            <div className="fs-3">⚠️</div>
            <div className="font-brand text-chocolate fs-3">{stockCritico.length}</div>
            <div className="text-uppercase small text-muted fw-bold">Con stock crítico</div>
          </div>
        </div>
      </div>

      <h5 className="font-brand text-chocolate mb-3">🏷️ Desempeño de ofertas</h5>
      <div className="row g-3 mb-4">
        <div className="col-md-4 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">🧾</div>
            <div className="font-brand text-chocolate fs-3">{pedidosConDescuento}</div>
            <div className="text-uppercase small text-muted fw-bold">Pedidos con descuento</div>
          </div>
        </div>
        <div className="col-md-4 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">📉</div>
            <div className="font-brand text-chocolate fs-3">{unidadesConDescuento}</div>
            <div className="text-uppercase small text-muted fw-bold">Unidades vendidas en oferta</div>
          </div>
        </div>
        <div className="col-md-4 col-6">
          <div className="card stat-card border-0 shadow-sm p-3">
            <div className="fs-3">💸</div>
            <div className="font-brand text-chocolate fs-4">{formatPrice(ahorroGenerado)}</div>
            <div className="text-uppercase small text-muted fw-bold">Ahorro generado a clientes</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-3 h-100">
            <h6 className="font-brand text-chocolate">🏆 Productos más vendidos</h6>
            {productosMasVendidos.length === 0 ? (
              <p className="text-muted small mb-0">Aún no hay ventas registradas.</p>
            ) : (
              <ol className="mb-0">
                {productosMasVendidos.map((p) => (
                  <li key={p.id} className="small mb-1 d-flex justify-content-between">
                    <span>{p.name}</span><span className="fw-bold">{p.qty} unid.</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-3 h-100">
            <h6 className="font-brand text-chocolate">🏷️ Ventas por categoría</h6>
            {ventasPorCategoria.length === 0 ? (
              <p className="text-muted small mb-0">Aún no hay ventas registradas.</p>
            ) : (
              <ul className="list-unstyled mb-0">
                {ventasPorCategoria.map(([cat, total]) => (
                  <li key={cat} className="small mb-1 d-flex justify-content-between">
                    <span>{cat}</span><span className="fw-bold">{formatPrice(total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-3 h-100">
            <h6 className="font-brand text-chocolate">🔥 Más vendidos en oferta</h6>
            {masVendidosEnOferta.length === 0 ? (
              <p className="text-muted small mb-0">Aún no se han vendido productos con descuento.</p>
            ) : (
              <ol className="mb-0">
                {masVendidosEnOferta.map((p) => (
                  <li key={p.id} className="small mb-1 d-flex justify-content-between">
                    <span>{p.name}</span><span className="fw-bold">{p.qty} unid.</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-3 h-100">
            <h6 className="font-brand text-chocolate">⚠️ Productos con stock crítico</h6>
            {stockCritico.length === 0 ? (
              <p className="text-muted small mb-0">✅ Todos los productos tienen stock saludable.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {stockCritico.map((p) => (
                  <li key={p.id} className="list-group-item d-flex justify-content-between px-0 small">
                    <span>{p.name} <span className="text-muted">({p.id})</span></span>
                    <span className="text-danger fw-bold">{p.stock} unidades (mín. {p.stockCritico})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
