import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { regiones, getComunas } from '../data/regiones';
import { EMAIL_REGEX } from '../data/validaciones';
import { getUserByEmail, createUser, addOrderToUser } from '../data/users';

export default function Checkout() {
  const { items, subtotal, discountPct, discountAmount, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: user?.name?.split(' ')[0] || '',
    apellidos: user?.apellidos || (user?.name ? user.name.split(' ').slice(1).join(' ') : ''),
    correo: user?.email || '',
    calle: user?.address || '',
    depto: '',
    region: user?.region || '',
    comuna: user?.comuna || '',
    indicaciones: '',
  });
  const [errors, setErrors] = useState({});

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div className="fs-1">🛒</div>
        <p className="text-muted">No hay productos en tu carrito para pagar.</p>
        <button className="btn btn-chocolate" onClick={() => navigate('/catalogo')}>Ir al catálogo</button>
      </div>
    );
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value, ...(field === 'region' ? { comuna: '' } : {}) }));
  }

  function validate() {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!form.apellidos.trim()) e.apellidos = 'Los apellidos son obligatorios';
    if (!form.correo.trim() || !EMAIL_REGEX.test(form.correo)) e.correo = 'Correo inválido';
    if (!form.calle.trim()) e.calle = 'La calle es obligatoria';
    if (!form.region) e.region = 'Selecciona una región';
    if (!form.comuna) e.comuna = 'Selecciona una comuna';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;

    const orderId = 'ORD-' + Date.now();
    const orderNumber = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    // Simulación de pago: 85% de probabilidad de éxito
    const success = Math.random() > 0.15;

    const order = {
      id: orderId,
      numero: orderNumber,
      status: 'preparando',
      items,
      subtotal, discountPct, discountAmount, total,
      cliente: { ...form },
      createdAt: new Date().toISOString(),
      paymentSuccess: success,
    };

    // Asociar la orden a un usuario (logueado o invitado)
    let ownerEmail = form.correo;
    if (!getUserByEmail(ownerEmail)) {
      try {
        createUser({
          name: form.nombre + ' ' + form.apellidos,
          apellidos: form.apellidos,
          email: form.correo,
          password: null,
          tipo: 'Cliente',
          address: form.calle,
          region: form.region,
          comuna: form.comuna,
        });
      } catch (e) { /* ya existe, seguimos */ }
    }
    addOrderToUser(ownerEmail, order);

    if (success) {
      clearCart();
      navigate('/compra-exitosa', { state: { order } });
    } else {
      navigate('/compra-fallida', { state: { order } });
    }
  }

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="bg-white rounded shadow-sm p-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h4 className="font-brand text-chocolate mb-0">Carrito de compra</h4>
                <p className="text-muted small mb-0">Completa la siguiente información</p>
              </div>
              <span className="badge bg-primary fs-6">Total: {formatPrice(total)}</span>
            </div>

            <div className="table-responsive mb-4">
              <table className="table table-sm">
                <thead><tr><th>Nombre</th><th>Cantidad</th><th>Subtotal</th></tr></thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={i}><td>{it.name}</td><td>{it.qty}</td><td>{formatPrice(it.price * it.qty)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <h6 className="fw-bold">Información del cliente</h6>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="coNombre">Nombre*</label>
                  <input id="coNombre" className={`form-control ${errors.nombre ? 'is-invalid' : ''}`} value={form.nombre} onChange={(e) => update('nombre', e.target.value)} />
                  {errors.nombre && <div className="invalid-feedback">{errors.nombre}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="coApellidos">Apellidos*</label>
                  <input id="coApellidos" className={`form-control ${errors.apellidos ? 'is-invalid' : ''}`} value={form.apellidos} onChange={(e) => update('apellidos', e.target.value)} />
                  {errors.apellidos && <div className="invalid-feedback">{errors.apellidos}</div>}
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="coCorreo">Correo*</label>
                  <input id="coCorreo" type="email" className={`form-control ${errors.correo ? 'is-invalid' : ''}`} value={form.correo} onChange={(e) => update('correo', e.target.value)} />
                  {errors.correo && <div className="invalid-feedback">{errors.correo}</div>}
                </div>
              </div>

              <h6 className="fw-bold">Dirección de entrega</h6>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="coCalle">Calle*</label>
                  <input id="coCalle" className={`form-control ${errors.calle ? 'is-invalid' : ''}`} value={form.calle} onChange={(e) => update('calle', e.target.value)} />
                  {errors.calle && <div className="invalid-feedback">{errors.calle}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="coDepto">Departamento (opcional)</label>
                  <input id="coDepto" className="form-control" placeholder="Ej: 603" value={form.depto} onChange={(e) => update('depto', e.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="coRegion">Región*</label>
                  <select id="coRegion" className={`form-select ${errors.region ? 'is-invalid' : ''}`} value={form.region} onChange={(e) => update('region', e.target.value)}>
                    <option value="">-- Selecciona --</option>
                    {regiones.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                  </select>
                  {errors.region && <div className="invalid-feedback">{errors.region}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="coComuna">Comuna*</label>
                  <select id="coComuna" className={`form-select ${errors.comuna ? 'is-invalid' : ''}`} value={form.comuna} onChange={(e) => update('comuna', e.target.value)} disabled={!form.region}>
                    <option value="">-- Selecciona --</option>
                    {getComunas(form.region).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.comuna && <div className="invalid-feedback">{errors.comuna}</div>}
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="coIndicaciones">Indicaciones para la entrega (opcional)</label>
                  <textarea id="coIndicaciones" className="form-control" rows={2} placeholder="Ej: Entre calles, color del edificio, no tiene timbre." value={form.indicaciones} onChange={(e) => update('indicaciones', e.target.value)} />
                </div>
              </div>

              <button type="submit" className="btn btn-chocolate btn-lg w-100">Pagar ahora {formatPrice(total)}</button>
              <p className="text-muted small text-center mt-2 mb-0">💡 Simulación educativa: el pago se aprueba automáticamente el ~85% de las veces.</p>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="font-brand text-chocolate">Resumen del pedido</h5>
            <div className="d-flex justify-content-between small mb-2"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            {discountPct > 0 && (
              <div className="d-flex justify-content-between small mb-2 text-success">
                <span>Descuento ({discountPct}%)</span><span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <hr />
            <div className="d-flex justify-content-between fw-bold fs-5"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
