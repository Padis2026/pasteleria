import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../data/products';
import { esMayorDe50 } from '../data/edad';
import { matchRegionByName, matchComunaByName } from '../data/regiones';
import AddressAutocomplete from '../components/AddressAutocomplete';

export default function Perfil() {
  const { user, saveProfile } = useAuth();
  const { showToast } = useToast();
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [region, setRegion] = useState(user?.region || '');
  const [comuna, setComuna] = useState(user?.comuna || '');
  const [codigoPostal, setCodigoPostal] = useState(user?.codigoPostal || '');
  const [coords, setCoords] = useState({ lat: user?.lat ?? null, lng: user?.lng ?? null });

  if (!user) return <Navigate to="/login" replace />;

  function handleAddressSelect(details) {
    const regionId = matchRegionByName(details.region) || region;
    setAddress(details.address || address);
    setRegion(regionId);
    setComuna(matchComunaByName(regionId, details.comuna) || comuna);
    setCodigoPostal(details.postalCode || codigoPostal);
    setCoords({ lat: details.lat ?? coords.lat, lng: details.lng ?? coords.lng });
  }

  function handleSave(e) {
    e.preventDefault();
    saveProfile({ address, phone, region, comuna, codigoPostal, lat: coords.lat, lng: coords.lng });
    showToast('✅ Perfil actualizado');
  }

  const orders = user.orders || [];
  let benefit = null;
  if (esMayorDe50(user.birthdate)) benefit = '🎉 50% de descuento en toda compra (mayor de 50 años)';
  else if (user.codigoFelices50) benefit = '🎟️ 10% de descuento de por vida (código FELICES50)';

  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-4">👤 Mi Perfil</h1>

      <div className="row g-4">
        <div className="col-md-5">
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold">{user.name}</h5>
            <p className="text-muted small mb-1">{user.email}</p>
            <span className="badge bg-secondary mb-3">{user.tipo || 'Cliente'}</span>

            {benefit && <div className="alert alert-success small">{benefit}</div>}

            <form onSubmit={handleSave}>
              <div className="mb-3">
                <AddressAutocomplete
                  id="perfilAddress" label="Dirección"
                  value={address}
                  onChange={setAddress}
                  onSelect={handleAddressSelect}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small" htmlFor="perfilPhone">Teléfono</label>
                <input id="perfilPhone" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <button className="btn btn-chocolate btn-sm" type="submit">Guardar cambios</button>
            </form>
          </div>
        </div>

        <div className="col-md-7">
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Historial de pedidos</h5>
            {orders.length === 0 ? (
              <p className="text-muted small">Aún no tienes pedidos. <Link to="/catalogo">Ir al catálogo</Link></p>
            ) : (
              <ul className="list-group list-group-flush">
                {orders.slice().reverse().map((o) => (
                  <li key={o.id} className="list-group-item d-flex justify-content-between align-items-center px-0">
                    <div>
                      <div className="fw-bold small">#{o.numero || o.id}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{new Date(o.createdAt).toLocaleDateString('es-CL')}</div>
                    </div>
                    <span className="fw-bold">{formatPrice(o.total)}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/seguimiento" className="btn btn-outline-chocolate btn-sm mt-3">📦 Ver seguimiento</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
