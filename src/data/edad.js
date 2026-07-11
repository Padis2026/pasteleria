// ====================================
// CÁLCULO DE EDAD
// Función reutilizable que calcula la edad exacta considerando
// año, mes y día (no solo el año de nacimiento).
// ====================================

/**
 * Calcula la edad en años cumplidos a partir de una fecha de nacimiento.
 * @param {string|Date} birthdate - Fecha de nacimiento (string 'YYYY-MM-DD' o Date)
 * @param {Date} [referenceDate] - Fecha de referencia (por defecto: hoy)
 * @returns {number|null} Edad en años cumplidos, o null si la fecha no es válida
 */
export function calcularEdad(birthdate, referenceDate = new Date()) {
  if (!birthdate) return null;

  const birth = birthdate instanceof Date ? birthdate : new Date(birthdate);
  if (isNaN(birth.getTime())) return null;

  let edad = referenceDate.getFullYear() - birth.getFullYear();
  const mesDiff = referenceDate.getMonth() - birth.getMonth();
  const diaDiff = referenceDate.getDate() - birth.getDate();

  // Si aún no ha llegado el mes/día de cumpleaños este año, restar 1
  if (mesDiff < 0 || (mesDiff === 0 && diaDiff < 0)) {
    edad -= 1;
  }

  return edad;
}

/** Devuelve true si la persona tiene 50 años o más, según su fecha de nacimiento. */
export function esMayorDe50(birthdate) {
  const edad = calcularEdad(birthdate);
  return edad !== null && edad >= 50;
}
