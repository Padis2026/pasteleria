import { useEffect, useRef, useState } from 'react';
import { searchAddresses, getAddressDetails } from '../services/AddressService';

const DEBOUNCE_MS = 350;
const MIN_CHARS = 3;

/**
 * Input de dirección con autocompletado de direcciones reales (Chile).
 *
 * Props:
 *  - id, label, placeholder, required
 *  - value / onChange(text): igual que un <input> controlado normal —
 *    el usuario SIEMPRE puede seguir escribiendo manualmente.
 *  - onSelect(details): se dispara cuando el usuario elige una sugerencia.
 *    `details` = { address, comuna, region, postalCode, lat, lng, label }
 *  - error: mensaje de validación externo (opcional)
 */
export default function AddressAutocomplete({ id, label, value, onChange, onSelect, placeholder, required, error }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState('');
  const [highlighted, setHighlighted] = useState(-1);

  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();
  }, []);

  function handleInputChange(e) {
    const newValue = e.target.value;
    onChange(newValue);
    setHighlighted(-1);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    if (newValue.trim().length < MIN_CHARS) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      setServiceError('');
      return;
    }

    setLoading(true);
    setServiceError('');
    setOpen(true);

    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const results = await searchAddresses(newValue, { signal: controller.signal });
        setSuggestions(results);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setServiceError('No se pudo buscar direcciones ahora mismo. Puedes escribir tu dirección manualmente.');
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);
  }

  async function handleSelect(suggestion) {
    setOpen(false);
    setSuggestions([]);
    try {
      const details = await getAddressDetails(suggestion);
      onChange(details.address || suggestion.label);
      if (onSelect) onSelect(details);
    } catch {
      setServiceError('No se pudo obtener el detalle de esa dirección. Puedes completarla manualmente.');
    }
  }

  function handleKeyDown(e) {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && highlighted >= 0) {
      e.preventDefault();
      handleSelect(suggestions[highlighted]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const showDropdown = open && (loading || serviceError || suggestions.length > 0 || value.trim().length >= MIN_CHARS);

  return (
    <div className="position-relative" ref={containerRef}>
      {label && <label className="form-label" htmlFor={id}>{label}{required ? '*' : ''}</label>}
      <input
        id={id}
        type="text"
        className={`form-control ${error ? 'is-invalid' : ''}`}
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (suggestions.length) setOpen(true); }}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      {error && <div className="invalid-feedback d-block">{error}</div>}
      {loading && <div className="form-text">🔎 Buscando direcciones...</div>}

      {showDropdown && !loading && (
        <ul className="list-group position-absolute w-100 shadow-sm" style={{ zIndex: 1050, maxHeight: 240, overflowY: 'auto' }}>
          {serviceError && <li className="list-group-item small text-danger">⚠️ {serviceError}</li>}
          {!serviceError && suggestions.length === 0 && (
            <li className="list-group-item small text-muted">Sin resultados. Puedes escribir la dirección manualmente.</li>
          )}
          {suggestions.map((s, i) => (
            <li
              key={s.id}
              className={`list-group-item list-group-item-action small ${i === highlighted ? 'active' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); handleSelect(s); }}
              onMouseEnter={() => setHighlighted(i)}
            >
              📍 {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
