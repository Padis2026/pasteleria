import { useMemo } from 'react';
import { readJSON } from '../data/storage';

export default function Mensajes() {
  const messages = useMemo(() => readJSON('ms_contact_messages', []), []);

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">Mensajes de contacto</h1>

      {messages.length === 0 ? (
        <p className="text-muted text-center py-4">Aún no se han recibido mensajes desde el formulario de Contacto.</p>
      ) : (
        messages.map((m) => (
          <div key={m.id} className="card border-0 shadow-sm p-3 mb-3">
            <div className="d-flex justify-content-between flex-wrap">
              <strong className="text-chocolate">{m.name}</strong>
              <span className="text-muted small">{new Date(m.createdAt).toLocaleString('es-CL')}</span>
            </div>
            {m.email && <div className="text-muted small">✉️ {m.email}</div>}
            <p className="mb-0 mt-2 small">{m.comment}</p>
          </div>
        ))
      )}
    </div>
  );
}
