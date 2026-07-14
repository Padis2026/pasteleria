import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProductsProvider } from './context/ProductsContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

import PublicLayout from './components/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Catalogo from './pages/Catalogo';
import Categorias from './pages/Categorias';
import Ofertas from './pages/Ofertas';
import ProductoDetalle from './pages/ProductoDetalle';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import CompraExitosa from './pages/CompraExitosa';
import CompraFallida from './pages/CompraFallida';
import Seguimiento from './pages/Seguimiento';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Perfil from './pages/Perfil';
import Nosotros from './pages/Nosotros';
import Contacto from './pages/Contacto';
import Blog from './pages/Blog';
import BlogDetalle from './pages/BlogDetalle';
import NotFound from './pages/NotFound';

import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import Productos from './admin/Productos';
import ProductoForm from './admin/ProductoForm';
import CategoriasAdmin from './admin/Categorias';
import CategoriaForm from './admin/CategoriaForm';
import Usuarios from './admin/Usuarios';
import UsuarioForm from './admin/UsuarioForm';
import Ordenes from './admin/Ordenes';
import Mensajes from './admin/Mensajes';
import Reportes from './admin/Reportes';
import AdminPerfil from './admin/Perfil';

export default function AppRoutes() {
  return (
    <AuthProvider>
      <ProductsProvider>
        <CartProvider>
          <ToastProvider>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/catalogo" element={<Catalogo />} />
                <Route path="/categorias" element={<Categorias />} />
                <Route path="/ofertas" element={<Ofertas />} />
                <Route path="/producto/:id" element={<ProductoDetalle />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/compra-exitosa" element={<CompraExitosa />} />
                <Route path="/compra-fallida" element={<CompraFallida />} />
                <Route path="/seguimiento" element={<Seguimiento />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/nosotros" element={<Nosotros />} />
                <Route path="/contacto" element={<Contacto />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<BlogDetalle />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route
                path="/admin"
                element={
                  <ProtectedRoute roles={['Administrador', 'Vendedor']} redirectTo="/">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="productos" element={<Productos />} />
                <Route path="productos/nuevo" element={<ProductoForm />} />
                <Route path="productos/:id" element={<ProductoForm />} />
                <Route path="categorias" element={<CategoriasAdmin />} />
                <Route path="categorias/nuevo" element={<CategoriaForm />} />
                <Route path="categorias/:id" element={<CategoriaForm />} />
                <Route path="ordenes" element={<Ordenes />} />
                <Route path="reportes" element={<Reportes />} />
                <Route path="perfil" element={<AdminPerfil />} />
                <Route
                  path="usuarios"
                  element={<ProtectedRoute roles={['Administrador']}><Usuarios /></ProtectedRoute>}
                />
                <Route
                  path="usuarios/nuevo"
                  element={<ProtectedRoute roles={['Administrador']}><UsuarioForm /></ProtectedRoute>}
                />
                <Route
                  path="usuarios/:email"
                  element={<ProtectedRoute roles={['Administrador']}><UsuarioForm /></ProtectedRoute>}
                />
                <Route
                  path="mensajes"
                  element={<ProtectedRoute roles={['Administrador']}><Mensajes /></ProtectedRoute>}
                />
              </Route>
            </Routes>
          </ToastProvider>
        </CartProvider>
      </ProductsProvider>
    </AuthProvider>
  );
}
