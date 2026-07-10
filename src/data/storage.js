// ====================================
// Wrapper seguro sobre localStorage.
// Si el navegador bloquea el acceso (ej. algunos modos privados
// o restricciones de origen), la app sigue funcionando en memoria
// en vez de romperse por completo.
// ====================================

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.warn(`No se pudo leer "${key}" de localStorage:`, e.message);
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`No se pudo guardar "${key}" en localStorage:`, e.message);
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    /* noop */
  }
}
