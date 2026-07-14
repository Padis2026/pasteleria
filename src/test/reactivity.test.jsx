import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProductsProvider, useProducts } from '../context/ProductsContext';
import Dashboard from '../admin/Dashboard';

// Botón de prueba: simula "guardar producto" desde ProductoForm usando el mismo
// Context que usa Dashboard, SIN desmontar ni recargar nada.
function EditStockButton({ id, data, label }) {
  const { editProduct } = useProducts();
  return <button onClick={() => editProduct(id, data)}>{label}</button>;
}

beforeEach(() => {
  localStorage.clear();
});

describe('Reactividad de stock crítico (Dashboard)', () => {
  it('el producto aparece en la alerta de stock crítico inmediatamente al editarlo, sin recargar', async () => {
    render(
      <ProductsProvider>
        <Dashboard />
        <EditStockButton id="TC001" data={{ stock: 2, stockCritico: 5 }} label="Bajar stock" />
      </ProductsProvider>
    );

    // TC001 (Torta Cuadrada de Chocolate) arranca con stock=18 > stockCritico=5: no crítico
    expect(screen.queryByText('Torta Cuadrada de Chocolate')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Bajar stock' }));

    // Debe aparecer de inmediato, sin ningún reload ni remount manual
    await waitFor(() => {
      expect(screen.getByText('Torta Cuadrada de Chocolate')).toBeTruthy();
    });
  });

  it('el aviso desaparece automáticamente cuando el stock vuelve a ser saludable', async () => {
    render(
      <ProductsProvider>
        <Dashboard />
        <EditStockButton id="PSA002" data={{ stock: 2, stockCritico: 5 }} label="Forzar critico" />
        <EditStockButton id="PSA002" data={{ stock: 50, stockCritico: 5 }} label="Reponer stock" />
      </ProductsProvider>
    );

    // PSA002 (Cheesecake Sin Azúcar) ya viene crítico en la semilla (stock=3, critico=5)
    expect(screen.getByText('Cheesecake Sin Azúcar')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reponer stock' }));

    await waitFor(() => {
      expect(screen.queryByText('Cheesecake Sin Azúcar')).toBeNull();
    });
  });

  it('el contador de "Con stock crítico" del dashboard se actualiza en vivo', async () => {
    render(
      <ProductsProvider>
        <Dashboard />
        <EditStockButton id="TC002" data={{ stock: 1, stockCritico: 5 }} label="Bajar TC002" />
      </ProductsProvider>
    );

    const getContador = () => {
      const label = screen.getByText('Stock crítico');
      const card = label.closest('.stat-card');
      return Number(card.querySelector('.font-brand').textContent);
    };

    const antes = getContador();
    fireEvent.click(screen.getByRole('button', { name: 'Bajar TC002' }));

    await waitFor(() => {
      expect(getContador()).toBe(antes + 1);
    });
  });
});
