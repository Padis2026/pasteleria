import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_REGEX, DOMINIOS_LOGIN_REGISTRO, emailConDominioPermitido } from '../data/validaciones';
import { matchRegionByName, matchComunaByName } from '../data/regiones';
import AddressAutocomplete from '../components/AddressAutocomplete';

export default function Registro() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', birthdate: '', codigo: '',
    address: '', region: '', comuna: '', codigoPostal: '', lat: null, lng: null,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const isINACAP = form.email.endsWith('@inacapmail.cl') || form.email.endsWith('@inacap.cl');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleAddressSelect(details) {
    setForm((f) => {
      const regionId = matchRegionByName(details.region) || f.region;
      const comuna = matchComunaByName(regionId, details.comuna) || f.comuna;
      return {
        ...f,
        address: details.address || f.address,
        region: regionId,
        comuna,
        codigoPostal: details.postalCode || f.codigoPostal,
        lat: details.lat ?? f.lat,
        lng: details.lng ?? f.lng,
      };
    });
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'El nombre es obligatorio';
    if (!form.email || form.email.length > 100 || !EMAIL_REGEX.test(form.email) || !emailConDominioPermitido(form.email, DOMINIOS_LOGIN_REGISTRO)) {
      e.email = 'Usa un correo @inacap.cl, @inacapmail.cl o @gmail.com';
    }
    if (form.password.length < 4 || form.password.length > 10) e.password = 'Entre 4 y 10 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;

    const birthYear = form.birthdate ? new Date(form.birthdate).getFullYear() : null;
    try {
      const user = register({
        name: form.name,
        email: form.email,
        password: form.password,
        birthdate: form.birthdate,
        birthYear,
        codigoFelices50: form.codigo.trim().toUpperCase() === 'FELICES50',
        emailINACAP: isINACAP,
        address: form.address,
        region: form.region,
        comuna: form.comuna,
        codigoPostal: form.codigoPostal,
        lat: form.lat,
        lng: form.lng,
      });
      showToast(`🎉 ¡Bienvenido/a, ${user.name.split(' ')[0]}!`);
      navigate('/perfil');
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div className="container py-5">
      <div className="bg-white rounded shadow-sm p-4 mx-auto" style={{ maxWidth: 520 }}>
        <h2 className="font-brand text-chocolate text-center mb-1">Crear Cuenta</h2>
        <p className="text-muted text-center small mb-4">Únete a la familia Mil Sabores</p>

        {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="regName">Nombre completo*</label>
            <input id="regName" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="regEmail">Correo electrónico*</label>
            <input id="regEmail" type="email" maxLength={100} className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => update('email', e.target.value)} />
            <div className="form-text">Solo @inacap.cl, @inacapmail.cl o @gmail.com</div>
            {isINACAP && <div className="text-success small fw-bold">✅ Correo institucional INACAP detectado — ¡torta gratis en tu cumpleaños!</div>}
            {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="regPassword">Contraseña*</label>
            <input id="regPassword" type="password" maxLength={10} className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={form.password} onChange={(e) => update('password', e.target.value)} />
            <div className="form-text">Entre 4 y 10 caracteres</div>
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="regBirthdate">Fecha de nacimiento (opcional)</label>
            <input id="regBirthdate" type="date" className="form-control" value={form.birthdate} onChange={(e) => update('birthdate', e.target.value)} />
            <div className="form-text">50 años o más: 50% de descuento automático en toda compra</div>
          </div>

          <div className="mb-3">
            <AddressAutocomplete
              id="regAddress" label="Dirección (opcional)"
              value={form.address}
              onChange={(v) => update('address', v)}
              onSelect={handleAddressSelect}
              placeholder="Ej: Avenida La Florida 1234"
            />
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="regCodigo">Código promocional (opcional)</label>
            <input id="regCodigo" className="form-control" placeholder="Ej: FELICES50" value={form.codigo} onChange={(e) => update('codigo', e.target.value)} />
            <div className="form-text">FELICES50 = 10% de descuento de por vida</div>
          </div>

          <button type="submit" className="btn btn-chocolate w-100">Crear cuenta</button>
        </form>

        <p className="text-center small mt-3 mb-0">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </div>
    </div>
  );
}
