import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5 text-center">
      <div className="fs-1">🍰</div>
      <h1 className="font-brand text-chocolate">404</h1>
      <p className="text-muted">La página que buscas no existe.</p>
      <Link to="/" className="btn btn-chocolate">Volver al inicio</Link>
    </div>
  );
}
