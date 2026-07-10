import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer-custom mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-3">
            <h5 className="font-brand text-rosa" style={{ color: '#ffc0cb' }}>🎂 Mil Sabores</h5>
            <p className="small">Celebrando 50 años de dulzura artesanal.</p>
          </div>
          <div className="col-md-3">
            <h6>Navegar</h6>
            <ul className="list-unstyled small">
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/catalogo">Catálogo</Link></li>
              <li><Link to="/categorias">Categorías</Link></li>
              <li><Link to="/ofertas">Ofertas</Link></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
            </ul>
          </div>
          <div className="col-md-3">
            <h6>Mi Cuenta</h6>
            <ul className="list-unstyled small">
              <li><Link to="/login">Iniciar Sesión</Link></li>
              <li><Link to="/registro">Registrarse</Link></li>
              <li><Link to="/perfil">Mi Perfil</Link></li>
              <li><Link to="/seguimiento">Seguimiento</Link></li>
            </ul>
          </div>
          <div className="col-md-3">
            <h6>Contacto</h6>
            <p className="small mb-1">📍 Santiago, Chile</p>
            <p className="small mb-1">📞 +56 2 2345 6789</p>
            <p className="small mb-1">✉️ hola@milsabores.cl</p>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="small text-center mb-0">© 2024 Pastelería Mil Sabores. Proyecto académico INACAP.</p>
      </div>
    </footer>
  );
}
