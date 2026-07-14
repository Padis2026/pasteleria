import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useState } from 'react';
import AddressAutocomplete from '../components/AddressAutocomplete';
import * as AddressService from '../services/AddressService';

function Wrapper(props) {
  const [value, setValue] = useState('');
  return (
    <AddressAutocomplete
      id="testAddr"
      label="Dirección"
      value={value}
      onChange={setValue}
      {...props}
    />
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('AddressAutocomplete', () => {
  it('no busca direcciones con menos de 3 caracteres', async () => {
    const searchSpy = vi.spyOn(AddressService, 'searchAddresses');
    render(<Wrapper />);

    fireEvent.change(screen.getByLabelText(/Dirección/i), { target: { value: 'Av' } });
    await new Promise((r) => setTimeout(r, 450));

    expect(searchSpy).not.toHaveBeenCalled();
  });

  it('busca (con debounce) a partir de 3 caracteres y muestra resultados', async () => {
    vi.spyOn(AddressService, 'searchAddresses').mockResolvedValue([
      { id: '1', label: 'Avenida La Florida 1234, La Florida, Región Metropolitana', provider: 'nominatim', address: 'Avenida La Florida 1234', comuna: 'La Florida', region: 'Región Metropolitana', postalCode: '8240000', lat: -33.5, lng: -70.6 },
    ]);

    render(<Wrapper />);
    fireEvent.change(screen.getByLabelText(/Dirección/i), { target: { value: 'Avenida La Florida' } });

    expect(screen.getByText(/Buscando direcciones/i)).toBeTruthy();

    expect(await screen.findByText(/Avenida La Florida 1234, La Florida/i)).toBeTruthy();
  });

  it('permite seleccionar una sugerencia con el mouse y completa los campos', async () => {
    vi.spyOn(AddressService, 'searchAddresses').mockResolvedValue([
      { id: '1', label: 'Avenida La Florida 1234, La Florida', provider: 'nominatim', address: 'Avenida La Florida 1234', comuna: 'La Florida', region: 'Región Metropolitana', postalCode: '8240000', lat: -33.5, lng: -70.6 },
    ]);
    vi.spyOn(AddressService, 'getAddressDetails').mockImplementation(async (s) => s);

    const onSelect = vi.fn();
    render(<Wrapper onSelect={onSelect} />);
    fireEvent.change(screen.getByLabelText(/Dirección/i), { target: { value: 'Avenida La Florida' } });

    const option = await screen.findByText(/Avenida La Florida 1234, La Florida/i);
    fireEvent.mouseDown(option);

    await waitFor(() => {
      expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ comuna: 'La Florida', postalCode: '8240000' }));
    });
    expect(screen.getByLabelText(/Dirección/i).value).toBe('Avenida La Florida 1234');
  });

  it('permite seleccionar una sugerencia con el teclado (flechas + Enter)', async () => {
    vi.spyOn(AddressService, 'searchAddresses').mockResolvedValue([
      { id: '1', label: 'Dirección A', provider: 'nominatim', address: 'Dirección A', comuna: 'X', region: 'Y', postalCode: '', lat: 1, lng: 1 },
      { id: '2', label: 'Dirección B', provider: 'nominatim', address: 'Dirección B', comuna: 'X', region: 'Y', postalCode: '', lat: 2, lng: 2 },
    ]);
    vi.spyOn(AddressService, 'getAddressDetails').mockImplementation(async (s) => s);

    render(<Wrapper />);
    const input = screen.getByLabelText(/Dirección/i);
    fireEvent.change(input, { target: { value: 'Direccion' } });

    await screen.findByText(/Dirección A/);

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => {
      expect(input.value).toBe('Dirección B');
    });
  });

  it('muestra "sin resultados" cuando la búsqueda no encuentra nada', async () => {
    vi.spyOn(AddressService, 'searchAddresses').mockResolvedValue([]);
    render(<Wrapper />);
    fireEvent.change(screen.getByLabelText(/Dirección/i), { target: { value: 'xyzxyzxyz' } });

    expect(await screen.findByText(/Sin resultados/i)).toBeTruthy();
  });

  it('muestra un error amigable si el servicio falla, y permite seguir escribiendo manualmente', async () => {
    vi.spyOn(AddressService, 'searchAddresses').mockRejectedValue(new Error('network down'));
    render(<Wrapper />);
    const input = screen.getByLabelText(/Dirección/i);
    fireEvent.change(input, { target: { value: 'Calle Falsa 123' } });

    expect(await screen.findByText(/No se pudo buscar direcciones/i)).toBeTruthy();

    // El usuario debe poder seguir escribiendo con normalidad pese al error
    fireEvent.change(input, { target: { value: 'Calle Falsa 123, depto 4' } });
    expect(input.value).toBe('Calle Falsa 123, depto 4');
  });
});
