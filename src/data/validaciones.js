// ====================================
// VALIDACIONES REUTILIZABLES
// RUT chileno, dominios de correo permitidos, etc.
// ====================================

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const DOMINIOS_LOGIN_REGISTRO = ['@inacap.cl', '@inacapmail.cl', '@gmail.com'];
export const DOMINIOS_CONTACTO_USUARIO = ['@inacap.cl', '@profesor.inacap.cl', '@gmail.com'];

export function emailConDominioPermitido(email, dominios) {
  const value = (email || '').toLowerCase().trim();
  return dominios.some((d) => value.endsWith(d.toLowerCase()));
}

export function emailValido(email, dominios, maxLen = 100) {
  if (!email || email.length > maxLen) return false;
  if (!EMAIL_REGEX.test(email)) return false;
  return emailConDominioPermitido(email, dominios);
}

// Valida el dígito verificador de un RUT chileno.
// Formato esperado: SIN puntos ni guion. Ej: 190110221 o 19011022K
export function validarRUT(rutSucio) {
  if (!rutSucio) return false;
  const rut = rutSucio.replace(/[^0-9kK]/g, '').toUpperCase();
  if (rut.length < 7 || rut.length > 9) return false;

  const cuerpo = rut.slice(0, -1);
  const dv = rut.slice(-1);
  if (!/^\d+$/.test(cuerpo)) return false;

  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }
  const resto = 11 - (suma % 11);
  let dvEsperado;
  if (resto === 11) dvEsperado = '0';
  else if (resto === 10) dvEsperado = 'K';
  else dvEsperado = String(resto);

  return dv === dvEsperado;
}
