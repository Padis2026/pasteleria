import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../AppRoutes';

const seedUsers = [
  {
    id: 1, run: '190110221', name: 'Admin Demo', apellidos: 'Sistema', email: 'admin@inacap.cl',
    password: 'admin123', tipo: 'Administrador', birthYear: 1990, region: 'metropolitana', comuna: 'Santiago',
    address: 'Av. Siempre Viva 123',
    orders: [{ id: 'ORD-1', numero: '20260709', status: 'preparando', total: 15000, createdAt: new Date().toISOString(), items: [{ id: 'TC001', name: 'Torta Choc', qty: 1, price: 15000 }] }],
  },
  {
    id: 2, run: '181245670', name: 'Vendedor Demo', apellidos: 'Ventas', email: 'vendedor@inacap.cl',
    password: 'vendedor123', tipo: 'Vendedor', birthYear: 1995, region: 'metropolitana', comuna: 'Providencia',
    address: 'Calle Comercio 456', orders: [],
  },
];

function renderAt(path, { user } = {}) {
  localStorage.clear();
  localStorage.setItem('ms_users', JSON.stringify(seedUsers));
  if (user) localStorage.setItem('ms_user', JSON.stringify(user));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

const publicRoutes = [
  '/', '/catalogo', '/categorias', '/ofertas', '/producto/TC001',
  '/nosotros', '/contacto', '/blog', '/blog/historia-torta-mas-grande',
  '/registro', '/login', '/carrito', '/seguimiento', '/ruta-inexistente',
];

describe('Rutas públicas (sin sesión)', () => {
  publicRoutes.forEach((path) => {
    it(`renderiza ${path} sin lanzar errores`, () => {
      const { container } = renderAt(path);
      expect(container.textContent.length).toBeGreaterThan(0);
    });
  });
});

describe('Panel admin como Administrador', () => {
  const adminRoutes = [
    '/admin', '/admin/productos', '/admin/productos/TC001', '/admin/productos/nuevo',
    '/admin/categorias', '/admin/categorias/nuevo', '/admin/categorias/tradicional',
    '/admin/usuarios', '/admin/usuarios/nuevo', '/admin/ordenes', '/admin/reportes',
    '/admin/mensajes', '/admin/perfil', '/perfil',
  ];
  adminRoutes.forEach((path) => {
    it(`renderiza ${path} sin lanzar errores`, () => {
      const { container } = renderAt(path, { user: seedUsers[0] });
      expect(container.textContent.length).toBeGreaterThan(0);
    });
  });
});

describe('Panel admin como Vendedor', () => {
  it('puede ver el dashboard y productos (solo lectura)', () => {
    const { container } = renderAt('/admin/productos', { user: seedUsers[1] });
    expect(container.textContent.length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/Nuevo producto/);
  });

  it('NO puede ver usuarios (debe redirigir al dashboard)', () => {
    renderAt('/admin/usuarios', { user: seedUsers[1] });
    expect(screen.queryByText(/Nuevo usuario/i)).toBeNull();
  });
});

describe('Cliente autenticado', () => {
  const clienteUser = {
    id: 3, name: 'Cliente Demo', email: 'cliente@gmail.com', password: '1234',
    tipo: 'Cliente', birthYear: 2000, orders: [],
  };

  it('no puede ver el panel admin y es redirigido al inicio (sin loop, sin pantalla en blanco)', () => {
    const { container } = renderAt('/admin', { user: clienteUser });
    expect(screen.queryByText(/Panel Administrador|Dashboard/i)).toBeNull();
    // Debe caer en una página real (Home), no quedar en blanco por un loop de redirección
    expect(container.textContent.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Mil Sabores/i).length).toBeGreaterThan(0);
  });

  it('puede ver su perfil', () => {
    localStorage.clear();
    localStorage.setItem('ms_users', JSON.stringify([...seedUsers, clienteUser]));
    localStorage.setItem('ms_user', JSON.stringify(clienteUser));
    render(<MemoryRouter initialEntries={['/perfil']}><AppRoutes /></MemoryRouter>);
    expect(screen.getAllByText(/Mi Perfil/i).length).toBeGreaterThan(0);
  });
});
