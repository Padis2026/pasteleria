// ====================================
// UTILIDADES DE ÓRDENES
// Generación de identificadores únicos por orden.
// ====================================

/**
 * Genera un número de orden único, con formato AAAAMMDD-XXXXXX
 * (fecha + sufijo derivado del timestamp, para evitar colisiones
 * entre compras realizadas el mismo día).
 * Ej: 20260710-483192
 */
export function generarNumeroOrden() {
  const now = new Date();
  const fecha = now.toISOString().slice(0, 10).replace(/-/g, '');
  const sufijo = String(Date.now()).slice(-6);
  return `${fecha}-${sufijo}`;
}

/** Genera un identificador interno único para la orden (clave primaria). */
export function generarIdOrden() {
  return 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
}
