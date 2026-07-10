export default function Nosotros() {
  return (
    <div>
      <div className="hero-section text-center">
        <div className="container">
          <h1 className="font-brand text-chocolate display-5">🎂 Nosotros</h1>
          <p className="lead">50 años endulzando la vida de las familias chilenas</p>
        </div>
      </div>

      <section className="container py-5">
        <div className="row g-5 align-items-center">
          <div className="col-md-6">
            <h2 className="text-chocolate mb-3">Nuestra historia</h2>
            <p>Pastelería Mil Sabores nació en 1974 como un pequeño local de barrio con una misión simple: llevar dulzura auténtica a las familias chilenas.</p>
            <p>En 1995 fuimos parte de la historia al colaborar en la creación de <strong>la torta más grande del mundo</strong>, un hito reconocido por el Récord Guinness que hasta hoy nos llena de orgullo.</p>
            <p>Hoy, medio siglo después, mantenemos intactas nuestras recetas tradicionales mientras incorporamos nuevas propuestas: sin azúcar, sin gluten y veganas.</p>
          </div>
          <div className="col-md-6">
            {[
              { year: '1974', text: 'Apertura de nuestra primera tienda en Santiago' },
              { year: '1995', text: '🏆 Récord Guinness — La torta más grande del mundo', highlight: true },
              { year: '2010', text: 'Alianza con estudiantes de gastronomía de INACAP' },
              { year: '2026', text: 'Migración de la tienda a React + Bootstrap' },
            ].map((m) => (
              <div key={m.year} className={`card mb-2 border-0 shadow-sm ${m.highlight ? 'bg-rosa-suave' : ''}`}>
                <div className="card-body py-2 d-flex gap-3 align-items-center">
                  <span className="font-brand text-chocolate fs-5">{m.year}</span>
                  <span className="small">{m.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-rosa-suave">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-6">
              <div className="card h-100 border-0 shadow-sm p-3">
                <h4 className="font-brand text-chocolate">🎯 Misión</h4>
                <p className="small">Ofrecer una experiencia dulce y memorable, con productos de alta calidad para todas las ocasiones, celebrando nuestras raíces y fomentando la creatividad en la repostería.</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card h-100 border-0 shadow-sm p-3">
                <h4 className="font-brand text-chocolate">🔭 Visión</h4>
                <p className="small">Ser la tienda online líder de repostería en Chile, conocida por su innovación, calidad y su impacto positivo en la formación de nuevos talentos gastronómicos.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
