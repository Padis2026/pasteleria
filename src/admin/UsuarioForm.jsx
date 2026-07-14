import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUserByEmail, createUser, updateUser } from '../data/users';
import { regiones, getComunas, matchRegionByName, matchComunaByName } from '../data/regiones';
import { validarRUT, EMAIL_REGEX, DOMINIOS_CONTACTO_USUARIO, emailConDominioPermitido } from '../data/validaciones';
import { useToast } from '../context/ToastContext';
import AddressAutocomplete from '../components/AddressAutocomplete';

const emptyForm = { run: '', nombre: '', apellidos: '', email: '', password: '', birthdate: '', tipo: 'Cliente', region: '', comuna: '', address: '', codigoPostal: '', lat: null, lng: null };

export default function UsuarioForm() {
  const { email } = useParams();
  const isEditing = !!email;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (email) {
      const u = getUserByEmail(decodeURIComponent(email));
      if (u) {
        setForm({
          run: u.run || '', nombre: u.name ? u.name.split(' ')[0] : '',
          apellidos: u.apellidos || (u.name ? u.name.split(' ').slice(1).join(' ') : ''),
          email: u.email, password: u.password || '', birthdate: u.birthdate || '',
          tipo: u.tipo || 'Cliente', region: u.region || '', comuna: u.comuna || '', address: u.address || '',
          codigoPostal: u.codigoPostal || '', lat: u.lat ?? null, lng: u.lng ?? null,
        });
      }
    }
  }, [email]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value, ...(field === 'region' ? { comuna: '' } : {}) }));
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
    if (!validarRUT(form.run)) e.run = 'RUN inválido (verifica el dígito verificador, 7 a 9 caracteres sin puntos ni guion)';
    if (!form.nombre || form.nombre.length > 50) e.nombre = 'El nombre es obligatorio (máx. 50 caracteres)';
    if (!form.apellidos || form.apellidos.length > 100) e.apellidos = 'Los apellidos son obligatorios (máx. 100 caracteres)';
    if (!emailConDominioPermitidoWrap(form.email)) e.email = 'Correo inválido. Usa @inacap.cl, @profesor.inacap.cl o @gmail.com';
    if (!form.password || form.password.length < 4 || form.password.length > 10) e.password = 'Entre 4 y 10 caracteres';
    if (!form.region) e.region = 'Selecciona una región';
    if (!form.comuna) e.comuna = 'Selecciona una comuna';
    if (!form.address || form.address.length > 300) e.address = 'La dirección es obligatoria (máx. 300 caracteres)';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function emailConDominioPermitidoWrap(email) {
    return email && email.length <= 100 && EMAIL_REGEX.test(email) && emailConDominioPermitido(email, DOMINIOS_CONTACTO_USUARIO);
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;

    const birthYear = form.birthdate ? new Date(form.birthdate).getFullYear() : null;
    const fullName = form.nombre + ' ' + form.apellidos;
    const isINACAP = form.email.endsWith('@inacapmail.cl') || form.email.endsWith('@inacap.cl');

    try {
      if (isEditing) {
        updateUser(form.email, {
          run: form.run, name: fullName, apellidos: form.apellidos, password: form.password,
          birthdate: form.birthdate, birthYear, tipo: form.tipo, region: form.region,
          comuna: form.comuna, address: form.address, emailINACAP: isINACAP,
          codigoPostal: form.codigoPostal, lat: form.lat, lng: form.lng,
        });
      } else {
        createUser({
          run: form.run, name: fullName, apellidos: form.apellidos, email: form.email, password: form.password,
          tipo: form.tipo, birthdate: form.birthdate, birthYear, region: form.region,
          comuna: form.comuna, address: form.address, emailINACAP: isINACAP,
          codigoPostal: form.codigoPostal, lat: form.lat, lng: form.lng,
        });
      }
      showToast('✅ Usuario guardado correctamente.');
      navigate('/admin/usuarios');
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">{isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}</h1>

      <div className="card border-0 shadow-sm p-4" style={{ maxWidth: 700 }}>
        {formError && <div className="alert alert-danger small">{formError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="ufRun">RUN*</label>
            <input id="ufRun" maxLength={9} className={`form-control ${errors.run ? 'is-invalid' : ''}`} value={form.run} onChange={(e) => update('run', e.target.value)} />
            <div className="form-text">Sin puntos ni guion. Ej: 19011022K</div>
            {errors.run && <div className="invalid-feedback d-block">{errors.run}</div>}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="ufNombre">Nombre*</label>
              <input id="ufNombre" maxLength={50} className={`form-control ${errors.nombre ? 'is-invalid' : ''}`} value={form.nombre} onChange={(e) => update('nombre', e.target.value)} />
              {errors.nombre && <div className="invalid-feedback">{errors.nombre}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="ufApellidos">Apellidos*</label>
              <input id="ufApellidos" maxLength={100} className={`form-control ${errors.apellidos ? 'is-invalid' : ''}`} value={form.apellidos} onChange={(e) => update('apellidos', e.target.value)} />
              {errors.apellidos && <div className="invalid-feedback">{errors.apellidos}</div>}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="ufEmail">Correo*</label>
            <input id="ufEmail" type="email" maxLength={100} disabled={isEditing} className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => update('email', e.target.value)} />
            <div className="form-text">Solo @inacap.cl, @profesor.inacap.cl o @gmail.com</div>
            {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="ufPassword">Contraseña*</label>
            <input id="ufPassword" type="password" maxLength={10} className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={form.password} onChange={(e) => update('password', e.target.value)} />
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="ufBirthdate">Fecha de nacimiento (opcional)</label>
            <input id="ufBirthdate" type="date" className="form-control" value={form.birthdate} onChange={(e) => update('birthdate', e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="ufTipo">Tipo de usuario*</label>
            <select id="ufTipo" className="form-select" value={form.tipo} onChange={(e) => update('tipo', e.target.value)}>
              <option value="Cliente">Cliente</option>
              <option value="Vendedor">Vendedor</option>
              <option value="Administrador">Administrador</option>
            </select>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="ufRegion">Región*</label>
              <select id="ufRegion" className={`form-select ${errors.region ? 'is-invalid' : ''}`} value={form.region} onChange={(e) => update('region', e.target.value)}>
                <option value="">-- Selecciona --</option>
                {regiones.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
              {errors.region && <div className="invalid-feedback d-block">{errors.region}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="ufComuna">Comuna*</label>
              <select id="ufComuna" className={`form-select ${errors.comuna ? 'is-invalid' : ''}`} value={form.comuna} disabled={!form.region} onChange={(e) => update('comuna', e.target.value)}>
                <option value="">-- Selecciona --</option>
                {getComunas(form.region).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.comuna && <div className="invalid-feedback d-block">{errors.comuna}</div>}
            </div>
          </div>

          <div className="mb-4">
            <AddressAutocomplete
              id="ufAddress" label="Dirección" required
              value={form.address}
              onChange={(v) => update('address', v)}
              onSelect={handleAddressSelect}
              error={errors.address}
            />
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-chocolate">💾 Guardar usuario</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/admin/usuarios')}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
