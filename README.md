# 🎂 Pastelería Mil Sabores — React + Bootstrap

**Proyecto:** Evaluación Parcial 3 — TI3V31
**Ramo:** Programación Front End
**Institución:** INACAP

Migración completa de la tienda (HTML/CSS/JS de la Evaluación 1) a **React + React Router + Bootstrap**, manteniendo toda la lógica de negocio (roles, descuentos, checkout, panel administrativo) sobre una arquitectura de componentes.

---

## 🚀 Cómo ejecutar el proyecto

Requiere [Node.js](https://nodejs.org/) 18 o superior.

```bash
npm install       # instala dependencias
npm run dev       # servidor de desarrollo (http://localhost:5173)
npm run build     # genera la versión de producción en /dist
npm run preview   # sirve la carpeta /dist para probarla como en producción
npm test          # corre la batería de pruebas automatizadas (Vitest)
npm run lint      # revisa el código (0 warnings / 0 errors)
```

> 💡 Para subir el proyecto a GitHub: crea un repositorio, `git remote add origin <url>`, y `git push -u origin main`. El `.gitignore` ya excluye `node_modules`, `dist` y `.env`.

### Configurar el autocompletado de direcciones (opcional)

El proyecto **funciona sin ninguna configuración adicional**: por defecto usa [Nominatim](https://nominatim.org/) (OpenStreetMap), que es gratuito y no requiere una API Key. Si prefieres usar Google Places (resultados más precisos), sigue estos pasos:

1. Entra a la [Google Cloud Console](https://console.cloud.google.com/) y crea (o usa) un proyecto.
2. Habilita la **Places API** y la **Maps JavaScript API** (menú "APIs y servicios" → "Biblioteca").
3. Crea una API Key en "Credenciales" y, por seguridad, restríngela a tu dominio/localhost y a esas dos APIs.
4. Copia `.env.example` a un archivo nuevo llamado `.env` y pega tu clave:
   ```
   VITE_GOOGLE_MAPS_API_KEY=tu_clave_aqui
   ```
5. Reinicia `npm run dev`. El proyecto detecta la clave automáticamente y empieza a usar Google Places.

**Nunca subas tu `.env` al repositorio** — ya está en `.gitignore`. Si la clave falta, es inválida, o Google Places falla por cualquier motivo, la aplicación cae automáticamente a Nominatim sin romperse, y en el peor de los casos el usuario siempre puede escribir la dirección a mano.

---

## 🗂️ Estructura del proyecto

```
src/
├── main.jsx                 → Punto de entrada, importa Bootstrap
├── App.jsx                  → Envuelve AppRoutes en <BrowserRouter>
├── AppRoutes.jsx            → Árbol completo de rutas (testeable con MemoryRouter)
├── index.css                → Variables de marca sobre Bootstrap
│
├── data/                     → "Base de datos" simulada + lógica pura (sin JSX)
│   ├── products.js           → Catálogo + CRUD de productos y categorías (localStorage)
│   ├── users.js               → Usuarios + roles + CRUD + órdenes (localStorage)
│   ├── offers.js               → Lógica centralizada de ofertas (getEffectivePrice, isOfferActive, etc.)
│   ├── edad.js                  → Cálculo preciso de edad (año/mes/día)
│   ├── orderUtils.js             → Generación de IDs/números de orden únicos
│   ├── regiones.js                → Regiones y comunas de Chile + matching de nombres
│   ├── validaciones.js             → RUT chileno, dominios de correo permitidos
│   ├── blog.js                      → Contenido del blog
│   └── storage.js                    → Wrapper seguro sobre localStorage
│
├── services/
│   └── AddressService.js     → Capa de abstracción de direcciones (Google Places / Nominatim)
│
├── context/                  → Estado global vía React Context
│   ├── AuthContext.jsx        → Sesión, login/registro/logout, roles
│   ├── ProductsContext.jsx     → Fuente única de verdad para productos/categorías (reactivo)
│   ├── CartContext.jsx          → Carrito de compras + descuentos + validación de stock
│   └── ToastContext.jsx          → Notificaciones tipo toast
│
├── components/                → Piezas reutilizables
│   ├── Navbar.jsx / Footer.jsx / PublicLayout.jsx
│   ├── ProductCard.jsx
│   ├── AddressAutocomplete.jsx → Autocompletado de direcciones reutilizable
│   └── ProtectedRoute.jsx      → Protección de rutas por rol
│
├── pages/                      → Vistas de la TIENDA (públicas)
│   ├── Home, Catalogo, Categorias, Ofertas
│   ├── ProductoDetalle, Carrito, Checkout, CompraExitosa, CompraFallida
│   ├── Seguimiento, Login, Registro, Perfil
│   ├── Nosotros, Contacto, Blog, BlogDetalle, NotFound
│
└── admin/                      → Panel ADMINISTRATIVO (privado)
    ├── AdminLayout.jsx          → Sidebar con menú según rol
    ├── Dashboard.jsx
    ├── Productos.jsx / ProductoForm.jsx     → incluye gestión completa de ofertas
    ├── Categorias.jsx / CategoriaForm.jsx    (CRUD completo)
    ├── Usuarios.jsx / UsuarioForm.jsx         (solo Administrador)
    ├── Ordenes.jsx
    ├── Reportes.jsx                             → incluye métricas de ofertas
    ├── Perfil.jsx                                → perfil propio de Administrador/Vendedor
    └── Mensajes.jsx                               (solo Administrador)
```

---

## 🔑 Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@inacap.cl` | `admin123` |
| Vendedor | `vendedor@inacap.cl` | `vende123` |

Cualquier registro desde la tienda pública queda como **Cliente**. Solo un Administrador puede cambiar el rol de un usuario, desde `/admin/usuarios`.

---

## 👥 Roles y permisos

| Funcionalidad | Administrador | Vendedor | Cliente |
|---|:---:|:---:|:---:|
| Comprar, carrito, checkout | ✅ | ✅ | ✅ |
| Ver panel admin (dashboard) | ✅ | ✅ | ❌ |
| Ver / editar productos y ofertas | ✅ | 👁️ solo lectura | ❌ |
| Crear / eliminar productos y categorías | ✅ | ❌ | ❌ |
| Ver y actualizar órdenes | ✅ | ✅ | ❌ |
| Ver reportes | ✅ | ✅ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |
| Ver mensajes de contacto | ✅ | ❌ | ❌ |
| Editar su propio perfil (admin/vendedor) | ✅ | ✅ | — |

`ProtectedRoute` (en `src/components/ProtectedRoute.jsx`) controla esto en cada ruta de `/admin/*`, con un `redirectTo` configurable para evitar loops de redirección (un Cliente que intenta entrar a `/admin` es enviado al inicio, no de vuelta a `/admin`). Como es un proyecto sin backend, esto sigue siendo protección de interfaz, no una barrera de seguridad real.

---

## ✅ Mejoras de esta iteración

### 1. Stock crítico 100% reactivo
Se creó `ProductsContext` (mismo patrón que `AuthContext`/`CartContext`) como fuente única de verdad para productos y categorías. Cualquier vista que muestre productos (`Dashboard`, `Reportes`, `Productos`, `Catálogo`, `Categorías`, `Ofertas`, `Home`, `Detalle de producto`, `Carrito`) consume `useProducts()` en vez de leer `localStorage` directamente o cachear datos con `useMemo`/`useState` de una sola vez. Al editar un producto desde el admin, **todas** las vistas se actualizan de inmediato — sin `window.location.reload()`.

### 2. Autocompletado de direcciones reales
Nuevo componente `AddressAutocomplete.jsx` + capa de servicio `services/AddressService.js`:
- Busca desde 3 caracteres, con debounce de 350ms.
- Selección con mouse o teclado (flechas + Enter), estado de carga, error y "sin resultados".
- Restringido a Chile; al elegir una sugerencia completa dirección, comuna, región, código postal y coordenadas automáticamente (con emparejamiento de nombres contra nuestro propio listado de regiones/comunas).
- El usuario **siempre** puede seguir escribiendo manualmente, con o sin resultados, con o sin conexión.
- Proveedor configurable: usa Google Places si hay `VITE_GOOGLE_MAPS_API_KEY`, si no, usa Nominatim (gratis). Si ambos fallan, el formulario simplemente no se rompe.
- Integrado en **Checkout, Perfil, Registro y el formulario de Usuario del admin**.

### 3. Gestión completa de ofertas
Toda la lógica vive en `src/data/offers.js` (`getEffectivePrice`, `isOfferActive`, `getDiscountPercentage`, `getOfferStatus`) para no duplicar cálculos en cada componente:
- El formulario de producto del admin permite marcar "Producto en oferta" con descuento por **porcentaje** o **precio fijo**, fecha de inicio/término y texto promocional, con las validaciones pedidas (porcentaje 1-99, precio de oferta menor al normal, fecha de término posterior a la de inicio).
- El precio efectivo se usa automáticamente en Home, Catálogo, Categorías, Ofertas, Detalle, Carrito, Checkout, Compra exitosa, Reportes y Órdenes.
- Estados automáticos: **Activa**, **Programada**, **Vencida**, **Sin oferta** — calculados según la fecha de hoy, no hay que cambiarlos a mano.
- El listado de productos del admin tiene columnas de precio normal/oferta, estado y vigencia, más filtros (Todos / Con oferta / Sin oferta / Programadas / Vencidas).
- Reportes ahora muestra pedidos con descuento, ahorro generado a clientes y productos más vendidos en oferta.

---

## 🧪 Pruebas automatizadas

`npm test` corre **84 pruebas** con Vitest + React Testing Library, entre ellas:
- Las 27 rutas de la app (pública, admin Administrador, admin Vendedor).
- Reactividad de stock crítico: aparece/desaparece de inmediato al editar un producto (sin recargar).
- `AddressAutocomplete`: debounce, mínimo de caracteres, selección con mouse/teclado, estado de carga, error y sin resultados (con `AddressService` mockeado, sin depender de red real).
- Ofertas: cálculo de precio efectivo, vigencia por fechas, validaciones del formulario admin (porcentaje, precio de oferta, fechas), filtros del listado.
- Flujos completos: registro, login, carrito con validación de stock, checkout de punta a punta (éxito y fallo controlado), CRUD de productos/categorías/usuarios.

---

## ⚠️ Notas honestas para el equipo

- **Autocompletado de direcciones**: sin configurar `VITE_GOOGLE_MAPS_API_KEY`, se usa Nominatim. Es gratuito pero tiene límites de uso razonables (no hacer spam de peticiones); para una demo en clase funciona perfecto.
- **Pago simulado**: el checkout usa un selector controlado (no `Math.random()`) para poder mostrar compra exitosa y fallida a demanda. Una compra fallida **no genera ninguna orden ni descuenta stock**.
- **Control de versiones**: si el trabajo es en equipo, cada integrante debe hacer sus propios commits desde su cuenta para que el profesor pueda verificar la contribución individual en GitHub.
- **Seguridad de roles**: sigue siendo solo de interfaz (sin backend), como corresponde al alcance de este curso.

---

## 👨‍💻 Autor

Desarrollado como proyecto de evaluación para el ramo **Programación Front End**.
Instituto INACAP — 2026.
