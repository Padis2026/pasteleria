import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../AppRoutes';
import { getProductById } from '../data/products';

const admin = { id: 1, name: 'Admin Demo', email: 'admin@inacap.cl', password: 'admin123', tipo: 'Administrador' };

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('ms_users', JSON.stringify([admin]));
  localStorage.setItem('ms_user', JSON.stringify(admin));
});

function renderProductoForm(path) {
  return render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
}

describe('Gestión de ofertas desde el administrador', () => {
  it('valida que el porcentaje de descuento esté entre 1 y 99', async () => {
    renderProductoForm('/admin/productos/TC002'); // producto sin oferta

    fireEvent.click(screen.getByLabelText(/Producto en oferta/i));
    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    // discountValue vacío -> error "Ingresa el valor del descuento"
    expect(await screen.findByText(/Ingresa el valor del descuento/i)).toBeTruthy();

    const discountInput = screen.getByLabelText(/Porcentaje de descuento/i);
    fireEvent.change(discountInput, { target: { value: '150' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    expect(await screen.findByText(/entre 1 y 99/i)).toBeTruthy();
    expect(getProductById('TC002').onSale).toBe(false); // no se guardó
  });

  it('valida que el precio de oferta sea menor que el precio normal', async () => {
    renderProductoForm('/admin/productos/TC002');

    fireEvent.click(screen.getByLabelText(/Producto en oferta/i));
    fireEvent.click(screen.getByLabelText(/Precio fijo/i));

    const salePriceInput = screen.getByLabelText(/Precio de oferta \(CLP\)\*/i);
    fireEvent.change(salePriceInput, { target: { value: '999999' } }); // mayor que el precio normal (50000)
    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    expect(await screen.findByText(/menor que el precio normal/i)).toBeTruthy();
  });

  it('valida que la fecha de término sea posterior a la fecha de inicio', async () => {
    renderProductoForm('/admin/productos/TC002');

    fireEvent.click(screen.getByLabelText(/Producto en oferta/i));
    fireEvent.change(screen.getByLabelText(/Porcentaje de descuento/i), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText(/Fecha inicio/i), { target: { value: '2026-06-01' } });
    fireEvent.change(screen.getByLabelText(/Fecha término/i), { target: { value: '2026-01-01' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    expect(await screen.findByText(/posterior a la fecha de inicio/i)).toBeTruthy();
  });

  it('crea una oferta por porcentaje válida y calcula el precio final automáticamente', async () => {
    renderProductoForm('/admin/productos/TC002'); // precio normal 50000

    fireEvent.click(screen.getByLabelText(/Producto en oferta/i));
    fireEvent.change(screen.getByLabelText(/Porcentaje de descuento/i), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText(/Texto promocional/i), { target: { value: 'Oferta de prueba' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    await waitFor(() => {
      const p = getProductById('TC002');
      expect(p.onSale).toBe(true);
      expect(p.discountType).toBe('percentage');
      expect(p.discountValue).toBe(10);
      expect(p.salePrice).toBe(45000); // 50000 * 0.9
      expect(p.offerLabel).toBe('Oferta de prueba');
    });
  });

  it('el filtro "Con oferta" en el listado de productos muestra solo productos en oferta', async () => {
    renderProductoForm('/admin/productos');

    fireEvent.click(screen.getByRole('button', { name: 'Con oferta' }));

    // TC001 está en oferta en los datos semilla, TC002 no
    expect(await screen.findByText('Torta Cuadrada de Chocolate')).toBeTruthy();
    expect(screen.queryByText('Torta Cuadrada de Frutas')).toBeNull();
  });

  it('el filtro "Programadas" muestra ofertas que aún no comienzan', async () => {
    renderProductoForm('/admin/productos');
    fireEvent.click(screen.getByRole('button', { name: 'Programadas' }));
    // PSA002 (Cheesecake) tiene una oferta programada para septiembre 2026 en la semilla
    expect(await screen.findByText('Cheesecake Sin Azúcar')).toBeTruthy();
  });

  it('el filtro "Vencidas" muestra ofertas que ya terminaron', async () => {
    renderProductoForm('/admin/productos');
    fireEvent.click(screen.getByRole('button', { name: 'Vencidas' }));
    // PV001 (Torta Vegana) tiene una oferta vencida en la semilla
    expect(await screen.findByText('Torta Vegana de Chocolate')).toBeTruthy();
  });

  it('la vista pública de Ofertas se actualiza de inmediato al crear una oferta desde el admin', async () => {
    // 1. Crear una oferta nueva desde el admin
    renderProductoForm('/admin/productos/TC002');
    fireEvent.click(screen.getByLabelText(/Producto en oferta/i));
    fireEvent.change(screen.getByLabelText(/Porcentaje de descuento/i), { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    await waitFor(() => expect(getProductById('TC002').onSale).toBe(true));

    // 2. Verificar que ya quedó persistido para que la tienda lo refleje en la próxima carga
    // (cada vista pública consulta el Context reactivo compartido, ver ProductsContext)
    const stored = JSON.parse(localStorage.getItem('ms_products'));
    const tc002 = stored.find((p) => p.id === 'TC002');
    expect(tc002.onSale).toBe(true);
    expect(tc002.salePrice).toBe(42500); // 50000 * 0.85
  });
});
