import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../AppRoutes';
import { getUserByEmail } from '../data/users';
import { getProductById, getCategoryById, deleteCategory } from '../data/products';

beforeEach(() => {
  localStorage.clear();
});

describe('Registro de usuario', () => {
  it('rechaza un correo con dominio no permitido', async () => {
    render(<MemoryRouter initialEntries={['/registro']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/Nombre completo/i), { target: { value: 'Ana Torres' } });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'ana@hotmail.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear cuenta/i }));

    expect(await screen.findByText(/^Usa un correo/i)).toBeTruthy();
    expect(getUserByEmail('ana@hotmail.com')).toBeNull();
  });

  it('crea la cuenta con datos válidos y aplica el rol Cliente', async () => {
    render(<MemoryRouter initialEntries={['/registro']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/Nombre completo/i), { target: { value: 'Ana Torres' } });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'ana@gmail.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear cuenta/i }));

    await waitFor(() => {
      const created = getUserByEmail('ana@gmail.com');
      expect(created).toBeTruthy();
      expect(created.tipo).toBe('Cliente');
    });
  });

  it('detecta correo INACAP y marca el beneficio de cumpleaños', () => {
    render(<MemoryRouter initialEntries={['/registro']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'ana@inacapmail.cl' } });
    expect(screen.getByText(/torta gratis en tu cumpleaños/i)).toBeTruthy();
  });
});

describe('Login', () => {
  it('permite iniciar sesión con la cuenta demo de Administrador', async () => {
    render(<MemoryRouter initialEntries={['/login']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'admin@inacap.cl' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'admin123' } });
    fireEvent.click(screen.getByRole('button', { name: /Iniciar Sesión/i }));

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('ms_user')).tipo).toBe('Administrador');
    });
  });

  it('rechaza credenciales incorrectas con mensaje de error', async () => {
    render(<MemoryRouter initialEntries={['/login']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'admin@inacap.cl' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'wrong1' } });
    fireEvent.click(screen.getByRole('button', { name: /Iniciar Sesión/i }));

    expect(await screen.findByText(/incorrectos/i)).toBeTruthy();
  });
});

describe('Carrito', () => {
  it('agregar un producto desde el catálogo actualiza el badge del carrito', async () => {
    render(<MemoryRouter initialEntries={['/catalogo']}><AppRoutes /></MemoryRouter>);
    const addButtons = await screen.findAllByRole('button', { name: /Agregar/i });
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const cart = JSON.parse(localStorage.getItem('ms_cart'));
      expect(cart.length).toBe(1);
      expect(cart[0].qty).toBe(1);
    });
  });

  it('agregar el mismo producto dos veces suma cantidades en vez de duplicar filas', async () => {
    render(<MemoryRouter initialEntries={['/catalogo']}><AppRoutes /></MemoryRouter>);
    const addButtons = await screen.findAllByRole('button', { name: /Agregar/i });
    fireEvent.click(addButtons[0]);
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      const cart = JSON.parse(localStorage.getItem('ms_cart'));
      expect(cart.length).toBe(1);
      expect(cart[0].qty).toBe(2);
    });
  });
});

describe('Checkout end-to-end', () => {
  it('completa una compra y genera una orden asociada al correo', async () => {
    localStorage.setItem('ms_cart', JSON.stringify([
      { id: 'TC001', name: 'Torta Cuadrada de Chocolate', price: 36000, image: '/assets/x.jpg', qty: 1, message: '' },
    ]));

    render(<MemoryRouter initialEntries={['/checkout']}><AppRoutes /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText(/^Nombre\*/i), { target: { value: 'Pedro' } });
    fireEvent.change(screen.getByLabelText(/Apellidos\*/i), { target: { value: 'Pérez' } });
    fireEvent.change(screen.getByLabelText(/^Correo\*/i), { target: { value: 'pedro@gmail.com' } });
    fireEvent.change(screen.getByLabelText(/^Calle\*/i), { target: { value: 'Los Aromos 123' } });
    fireEvent.change(screen.getByLabelText(/^Región\*/i), { target: { value: 'metropolitana' } });
    await waitFor(() => expect(screen.getByLabelText(/^Comuna\*/i)).not.toBeDisabled());
    fireEvent.change(screen.getByLabelText(/^Comuna\*/i), { target: { value: 'Santiago' } });

    fireEvent.click(screen.getByRole('button', { name: /Pagar ahora/i }));

    await waitFor(() => {
      const user = getUserByEmail('pedro@gmail.com');
      expect(user).toBeTruthy();
      expect(user.orders.length).toBe(1);
      expect(user.orders[0].total).toBe(36000);
      expect(user.orders[0].numero).toMatch(/^\d{8}-\d{6}$/);
    });
  });

  it('una compra exitosa descuenta el stock del producto', async () => {
    const before = getProductById('TC001').stock;
    localStorage.setItem('ms_cart', JSON.stringify([
      { id: 'TC001', name: 'Torta Cuadrada de Chocolate', price: 36000, image: '/assets/x.jpg', qty: 2, message: '' },
    ]));

    render(<MemoryRouter initialEntries={['/checkout']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/^Nombre\*/i), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText(/Apellidos\*/i), { target: { value: 'Soto' } });
    fireEvent.change(screen.getByLabelText(/^Correo\*/i), { target: { value: 'ana2@gmail.com' } });
    fireEvent.change(screen.getByLabelText(/^Calle\*/i), { target: { value: 'Calle 1' } });
    fireEvent.change(screen.getByLabelText(/^Región\*/i), { target: { value: 'metropolitana' } });
    await waitFor(() => expect(screen.getByLabelText(/^Comuna\*/i)).not.toBeDisabled());
    fireEvent.change(screen.getByLabelText(/^Comuna\*/i), { target: { value: 'Santiago' } });
    fireEvent.click(screen.getByRole('button', { name: /Pagar ahora/i }));

    await waitFor(() => {
      const after = getProductById('TC001').stock;
      expect(after).toBe(before - 2);
    });
  });

  it('una compra fallida (simulación controlada) NO genera ninguna orden ni descuenta stock', async () => {
    const before = getProductById('TC002').stock;
    localStorage.setItem('ms_cart', JSON.stringify([
      { id: 'TC002', name: 'Torta Cuadrada de Frutas', price: 50000, image: '/assets/x.jpg', qty: 1, message: '' },
    ]));

    render(<MemoryRouter initialEntries={['/checkout']}><AppRoutes /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/^Nombre\*/i), { target: { value: 'Pedro' } });
    fireEvent.change(screen.getByLabelText(/Apellidos\*/i), { target: { value: 'Hacker' } });
    fireEvent.change(screen.getByLabelText(/^Correo\*/i), { target: { value: 'pedro.fallido@gmail.com' } });
    fireEvent.change(screen.getByLabelText(/^Calle\*/i), { target: { value: 'Calle 1' } });
    fireEvent.change(screen.getByLabelText(/^Región\*/i), { target: { value: 'metropolitana' } });
    await waitFor(() => expect(screen.getByLabelText(/^Comuna\*/i)).not.toBeDisabled());
    fireEvent.change(screen.getByLabelText(/^Comuna\*/i), { target: { value: 'Santiago' } });

    // Simulación controlada: forzar el resultado "fallido" (sin depender de Math.random)
    fireEvent.click(screen.getByLabelText(/Simular pago fallido/i));
    fireEvent.click(screen.getByRole('button', { name: /Pagar ahora/i }));

    await waitFor(() => {
      expect(screen.getByText(/No se pudo realizar el pago/i)).toBeTruthy();
    });

    const user = getUserByEmail('pedro.fallido@gmail.com');
    expect(user).toBeNull(); // no se creó ninguna cuenta ni orden
    expect(getProductById('TC002').stock).toBe(before); // stock intacto

    const cart = JSON.parse(localStorage.getItem('ms_cart'));
    expect(cart.length).toBe(1); // el carrito sigue intacto para reintentar
  });
});

describe('Validación de stock al agregar al carrito', () => {
  it('el input de cantidad no permite superar el stock disponible', async () => {
    // PG002 (Pan Sin Gluten) tiene stock = 2 en los datos semilla
    render(<MemoryRouter initialEntries={['/producto/PG002']}><AppRoutes /></MemoryRouter>);

    const qtyInput = await screen.findByLabelText(/Cantidad/i);
    fireEvent.change(qtyInput, { target: { value: '10' } });

    await waitFor(() => expect(qtyInput.value).toBe('2'));
  });

  it('impide agregar más unidades que el stock disponible y muestra mensaje amigable', async () => {
    // PG002 (Pan Sin Gluten) tiene stock = 2: el 1er y 2do clic caben, el 3ro debe rechazarse
    render(<MemoryRouter initialEntries={['/producto/PG002']}><AppRoutes /></MemoryRouter>);

    const addBtn = await screen.findByRole('button', { name: /Agregar al carrito/i });
    fireEvent.click(addBtn); // 1/2
    await screen.findByText(/agregado al carrito/i);
    fireEvent.click(addBtn); // 2/2
    await screen.findByText(/agregado al carrito/i);
    fireEvent.click(addBtn); // excede el stock

    expect(await screen.findByText(/ya tienes en el carrito todas las unidades disponibles/i)).toBeTruthy();

    const cart = JSON.parse(localStorage.getItem('ms_cart') || '[]');
    expect(cart.find((i) => i.id === 'PG002').qty).toBe(2); // no se agregó una 3ra unidad
  });
});



describe('CRUD de productos (admin)', () => {
  const admin = { id: 1, name: 'Admin Demo', email: 'admin@inacap.cl', password: 'admin123', tipo: 'Administrador' };

  beforeEach(() => {
    localStorage.setItem('ms_users', JSON.stringify([admin]));
    localStorage.setItem('ms_user', JSON.stringify(admin));
  });

  it('crea un nuevo producto desde el formulario admin', async () => {
    render(<MemoryRouter initialEntries={['/admin/productos/nuevo']}><AppRoutes /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText(/Código producto/i), { target: { value: 'TEST01' } });
    fireEvent.change(screen.getByLabelText(/^Nombre/i), { target: { value: 'Producto de Prueba' } });
    fireEvent.change(screen.getByLabelText(/Precio/i), { target: { value: '1000' } });
    fireEvent.change(screen.getByLabelText(/^Stock\*/i), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/Categoría/i), { target: { value: 'tradicional' } });

    fireEvent.click(screen.getByRole('button', { name: /Guardar producto/i }));

    await waitFor(() => {
      const p = getProductById('TEST01');
      expect(p).toBeTruthy();
      expect(p.name).toBe('Producto de Prueba');
      expect(p.catLabel).toBe('Pastelería Tradicional');
    });
  });

  it('crea una nueva categoría desde el panel admin', async () => {
    render(<MemoryRouter initialEntries={['/admin/categorias/nuevo']}><AppRoutes /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText(/Identificador/i), { target: { value: 'nueva-cat' } });
    fireEvent.change(screen.getByLabelText(/^Nombre/i), { target: { value: 'Nueva Categoría' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar categoría/i }));

    await waitFor(() => {
      const cat = getCategoryById('nueva-cat');
      expect(cat).toBeTruthy();
      expect(cat.label).toBe('Nueva Categoría');
    });
  });

  it('no permite eliminar una categoría que tiene productos asociados', () => {
    expect(() => deleteCategory('tradicional')).toThrow(/No se puede eliminar/i);
  });
});
