// ====================================
// AddressService — capa de abstracción para autocompletado de direcciones.
//
// Estrategia de proveedor:
//   1. Si existe VITE_GOOGLE_MAPS_API_KEY -> usa Google Places (Maps JS API).
//   2. Si no existe la key (o falla) -> usa Nominatim (OpenStreetMap), que es
//      gratuito y no requiere API Key ni configuración.
//   3. Si ambos fallan (sin internet, servicio caído, etc.) -> se lanza un
//      error controlado; el formulario SIEMPRE puede seguir usándose
//      escribiendo la dirección a mano (ver AddressAutocomplete.jsx).
//
// Cambiar de proveedor en el futuro (ej. Mapbox, HERE, etc.) solo requiere
// tocar este archivo — los componentes consumen siempre la misma interfaz:
//   searchAddresses(query) -> Promise<Suggestion[]>
//   getAddressDetails(suggestion) -> Promise<AddressDetails>
// ====================================

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export function hasGoogleProvider() {
  return !!GOOGLE_KEY;
}

// ---------- Google Places (Maps JavaScript API) ----------
let googleLoadPromise = null;

function loadGoogleMaps() {
  if (googleLoadPromise) return googleLoadPromise;

  googleLoadPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return reject(new Error('No hay window disponible'));
    if (window.google?.maps?.places) return resolve(window.google);

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&libraries=places&language=es&region=CL`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.maps?.places) resolve(window.google);
      else reject(new Error('Google Maps no se pudo inicializar'));
    };
    script.onerror = () => reject(new Error('No se pudo cargar el script de Google Maps'));
    document.head.appendChild(script);
  });

  return googleLoadPromise;
}

async function searchGoogle(query) {
  const google = await loadGoogleMaps();
  return new Promise((resolve, reject) => {
    const service = new google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      { input: query, componentRestrictions: { country: 'cl' } },
      (predictions, status) => {
        const OK = google.maps.places.PlacesServiceStatus.OK;
        const ZERO = google.maps.places.PlacesServiceStatus.ZERO_RESULTS;
        if (status === ZERO) return resolve([]);
        if (status !== OK || !predictions) return reject(new Error('Google Places no respondió correctamente'));
        resolve(predictions.map((p) => ({
          id: p.place_id,
          label: p.description,
          provider: 'google',
        })));
      }
    );
  });
}

function parseGoogleComponents(place) {
  const comps = place.address_components || [];
  const find = (type) => comps.find((c) => c.types.includes(type))?.long_name || '';

  const streetNumber = find('street_number');
  const route = find('route');
  const calle = [route, streetNumber].filter(Boolean).join(' ') || place.formatted_address || '';

  return {
    address: calle,
    comuna: find('locality') || find('administrative_area_level_3') || find('sublocality'),
    region: find('administrative_area_level_1'),
    postalCode: find('postal_code'),
    lat: place.geometry?.location ? place.geometry.location.lat() : null,
    lng: place.geometry?.location ? place.geometry.location.lng() : null,
    label: place.formatted_address || calle,
  };
}

async function detailsGoogle(suggestion) {
  const google = await loadGoogleMaps();
  return new Promise((resolve, reject) => {
    const dummyDiv = document.createElement('div');
    const service = new google.maps.places.PlacesService(dummyDiv);
    service.getDetails(
      { placeId: suggestion.id, fields: ['address_components', 'geometry', 'formatted_address'] },
      (place, status) => {
        const OK = google.maps.places.PlacesServiceStatus.OK;
        if (status !== OK || !place) return reject(new Error('No se pudo obtener el detalle de la dirección'));
        resolve(parseGoogleComponents(place));
      }
    );
  });
}

// ---------- Nominatim (OpenStreetMap) — gratuito, sin API Key ----------
async function searchNominatim(query, signal) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=cl&limit=6&accept-language=es&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('El servicio de direcciones no respondió correctamente');
  const data = await res.json();

  return data.map((item) => {
    const addr = item.address || {};
    const calle = addr.road ? `${addr.road}${addr.house_number ? ' ' + addr.house_number : ''}` : item.display_name;
    return {
      id: String(item.place_id),
      label: item.display_name,
      provider: 'nominatim',
      address: calle,
      comuna: addr.city || addr.town || addr.municipality || addr.suburb || addr.city_district || '',
      region: addr.state || '',
      postalCode: addr.postcode || '',
      lat: item.lat ? parseFloat(item.lat) : null,
      lng: item.lon ? parseFloat(item.lon) : null,
    };
  });
}

// ---------- API pública ----------

/**
 * Busca direcciones que coincidan con `query`, restringidas a Chile.
 * Devuelve un arreglo de sugerencias (puede venir vacío).
 * Lanza un Error si el servicio no está disponible — el llamador
 * (AddressAutocomplete) debe capturarlo y permitir seguir escribiendo a mano.
 */
export async function searchAddresses(query, { signal } = {}) {
  const trimmed = (query || '').trim();
  if (trimmed.length < 3) return [];

  if (GOOGLE_KEY) {
    try {
      return await searchGoogle(trimmed);
    } catch (err) {
      console.warn('AddressService: Google Places falló, intentando con Nominatim.', err);
      // sigue abajo con el fallback gratuito
    }
  }

  return searchNominatim(trimmed, signal);
}

/**
 * Obtiene el detalle completo (dirección, comuna, región, código postal,
 * latitud/longitud) a partir de una sugerencia elegida por el usuario.
 */
export async function getAddressDetails(suggestion) {
  if (!suggestion) return null;
  if (suggestion.provider === 'google') return detailsGoogle(suggestion);
  // Nominatim ya trae el detalle completo en la búsqueda
  return suggestion;
}
