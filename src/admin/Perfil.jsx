import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_REGEX, DOMINIOS_CONTACTO_USUARIO, emailConDominioPermitido } from '../data/validaciones';

export default function Perfil() {
  const { user, saveProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    password: user?.password || '',
  });
  const [errors, setErrors] = useState({});

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'El nombre es obligatorio';
    if (!emailConDominioPermitido(form.email, DOMINIOS_CONTACTO_USUARIO) || !EMAIL_REGEX.test(form.email)) {
      e.email = 'Correo inválido (usa @inacap.cl, @profesor.inacap.cl o @gmail.com)';
    }
    if (!form.password || form.password.length < 4 || form.password.length > 10) {
      e.password = 'La contraseña debe tener entre 4 y 10 caracteres';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    saveProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      password: form.password,
    });
    showToast('✅ Perfil actualizado correctamente.');
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">🙍 Mi Perfil</h1>

      <div className="card border-0 shadow-sm p-4" style={{ maxWidth: 520 }}>
        <span className="badge bg-secondary mb-3 align-self-start">{user?.tipo}</span>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="apNombre">Nombre*</label>
            <input id="apNombre" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="apEmail">Correo*</label>
            <input id="apEmail" type="email" maxLength={100} className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => update('email', e.target.value)} />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="apPhone">Teléfono</label>
            <input id="apPhone" className="form-control" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="apAddress">Dirección</label>
            <input id="apAddress" className="form-control" value={form.address} onChange={(e) => update('address', e.target.value)} />
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="apPassword">Contraseña*</label>
            <input id="apPassword" type="password" maxLength={10} className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={form.password} onChange={(e) => update('password', e.target.value)} />
            <div className="form-text">Entre 4 y 10 caracteres (simulada — no hay backend real)</div>
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>

          <button type="submit" className="btn btn-chocolate">💾 Guardar cambios</button>
        </form>
      </div>
    </div>
  );
}
