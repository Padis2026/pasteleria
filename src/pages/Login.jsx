import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_REGEX, DOMINIOS_LOGIN_REGISTRO, emailConDominioPermitido } from '../data/validaciones';
import { isStaff } from '../data/users';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  function validate() {
    const e = {};
    if (!email || email.length > 100 || !EMAIL_REGEX.test(email) || !emailConDominioPermitido(email, DOMINIOS_LOGIN_REGISTRO)) {
      e.email = 'Usa un correo @inacap.cl, @inacapmail.cl o @gmail.com';
    }
    if (!password || password.length < 4 || password.length > 10) {
      e.password = 'La contraseña debe tener entre 4 y 10 caracteres';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;
    try {
      const user = login(email, password);
      showToast(`✅ ¡Bienvenido/a de vuelta, ${user.name.split(' ')[0]}!`);
      navigate(isStaff(user) ? '/admin' : '/perfil');
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div className="container py-5">
      <div className="bg-white rounded shadow-sm p-4 mx-auto" style={{ maxWidth: 480 }}>
        <h2 className="font-brand text-chocolate text-center mb-1">Iniciar Sesión</h2>
        <p className="text-muted text-center small mb-4">Ingresa a tu cuenta de Mil Sabores</p>

        {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="loginEmail">Correo electrónico</label>
            <input id="loginEmail" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={email} onChange={(e) => setEmail(e.target.value)} />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="loginPassword">Contraseña</label>
            <input id="loginPassword" type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={password} onChange={(e) => setPassword(e.target.value)} />
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>
          <button type="submit" className="btn btn-chocolate w-100">Iniciar Sesión</button>
        </form>

        <p className="text-center small mt-3 mb-0">
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>

        <div className="bg-crema rounded p-3 small mt-3">
          <strong className="text-chocolate d-block">💡 Cuentas demo</strong>
          🔑 Admin: admin@inacap.cl / admin123<br />
          🔑 Vendedor: vendedor@inacap.cl / vendedor123
        </div>
      </div>
    </div>
  );
}
