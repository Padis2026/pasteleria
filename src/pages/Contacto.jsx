import { useState } from 'react';
import { readJSON, writeJSON } from '../data/storage';
import { EMAIL_REGEX, DOMINIOS_CONTACTO_USUARIO, emailConDominioPermitido } from '../data/validaciones';

export default function Contacto() {
  const [form, setForm] = useState({ name: '', email: '', comment: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim() || form.name.length > 100) e.name = 'El nombre es obligatorio (máx. 100 caracteres)';
    if (form.email) {
      if (form.email.length > 100 || !EMAIL_REGEX.test(form.email) || !emailConDominioPermitido(form.email, DOMINIOS_CONTACTO_USUARIO)) {
        e.email = 'Correo inválido. Usa @inacap.cl, @profesor.inacap.cl o @gmail.com';
      }
    }
    if (!form.comment.trim() || form.comment.length > 500) e.comment = 'El comentario es obligatorio (máx. 500 caracteres)';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setSuccess('');
    if (!validate()) return;

    const messages = readJSON('ms_contact_messages', []);
    messages.unshift({ id: Date.now(), ...form, createdAt: new Date().toISOString() });
    writeJSON('ms_contact_messages', messages);

    setSuccess(`✅ ¡Gracias ${form.name.split(' ')[0]}! Recibimos tu mensaje y te responderemos pronto.`);
    setForm({ name: '', email: '', comment: '' });
  }

  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-4">✉️ Contáctanos</h1>

      <div className="row g-4">
        <div className="col-md-5">
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="font-brand text-chocolate mb-3">Información de contacto</h5>
            <p className="small mb-2">📍 Av. Siempre Dulce 1000, Santiago, Chile</p>
            <p className="small mb-2">📞 +56 2 2345 6789</p>
            <p className="small mb-2">✉️ hola@milsabores.cl</p>
            <p className="small mb-2">🕒 Lunes a sábado, 9:00 a 20:00 hrs</p>
            <p className="small mb-0">🎓 Alianza INACAP — práctica para estudiantes de gastronomía</p>
          </div>
        </div>

        <div className="col-md-7">
          <div className="bg-white rounded shadow-sm p-4">
            {success && <div className="alert alert-success small">{success}</div>}
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="ctName">Nombre*</label>
                <input id="ctName" maxLength={100} className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="ctEmail">Correo (opcional)</label>
                <input id="ctEmail" type="email" maxLength={100} className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => update('email', e.target.value)} />
                <div className="form-text">Si lo ingresas, debe ser @inacap.cl, @profesor.inacap.cl o @gmail.com</div>
                {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="ctComment">Comentario*</label>
                <textarea id="ctComment" rows={5} maxLength={500} className={`form-control ${errors.comment ? 'is-invalid' : ''}`} value={form.comment} onChange={(e) => update('comment', e.target.value)} />
                <div className="form-text">{form.comment.length}/500 caracteres</div>
                {errors.comment && <div className="invalid-feedback d-block">{errors.comment}</div>}
              </div>
              <button className="btn btn-chocolate" type="submit">📨 Enviar mensaje</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
