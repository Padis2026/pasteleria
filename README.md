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
```

> 💡 Para subir el proyecto a GitHub: crea un repositorio, `git remote add origin <url>`, y `git push -u origin main`. El `.gitignore` ya excluye `node_modules` y `dist`.

---

## 🗂️ Estructura del proyecto

```
src/
├── main.jsx                → Punto de entrada, importa Bootstrap
├── App.jsx                 → Envuelve AppRoutes en <BrowserRouter>
├── AppRoutes.jsx           → Árbol completo de rutas (testeable con MemoryRouter)
├── index.css               → Variables de marca sobre Bootstrap
│
├── data/                   → "Base de datos" simulada + lógica pura (sin JSX)
│   ├── products.js         → Catálogo + CRUD de productos (localStorage)
│   ├── users.js            → Usuarios + roles + CRUD + órdenes (localStorage)
│   ├── regiones.js         → Regiones y comunas de Chile
│   ├── validaciones.js     → RUT chileno, dominios de correo permitidos
│   ├── blog.js             → Contenido del blog
│   └── storage.js          → Wrapper seguro sobre localStorage
│
├── context/                 → Estado global vía React Context
│   ├── AuthContext.jsx      → Sesión, login/registro/logout, roles
│   ├── CartContext.jsx      → Carrito de compras + descuentos
│   └── ToastContext.jsx     → Notificaciones tipo toast
│
├── components/              → Piezas reutilizables
│   ├── Navbar.jsx / Footer.jsx / PublicLayout.jsx
│   ├── ProductCard.jsx
│   └── ProtectedRoute.jsx    → Protección de rutas por rol
│
├── pages/                    → Vistas de la TIENDA (públicas)
│   ├── Home, Catalogo, Categorias, Ofertas
│   ├── ProductoDetalle, Carrito, Checkout, CompraExitosa, CompraFallida
│   ├── Seguimiento, Login, Registro, Perfil
│   ├── Nosotros, Contacto, Blog, BlogDetalle, NotFound
│
└── admin/                    → Panel ADMINISTRATIVO (privado)
    ├── AdminLayout.jsx        → Sidebar con menú según rol
    ├── Dashboard.jsx
    ├── Productos.jsx / ProductoForm.jsx
    ├── Usuarios.jsx / UsuarioForm.jsx     (solo Administrador)
    ├── Ordenes.jsx
    └── Mensajes.jsx                       (solo Administrador)
```

---

## 🔑 Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@inacap.cl` | `admin123` |
| Vendedor | `vendedor@inacap.cl` | `vendedor123` |

Cualquier registro desde la tienda pública queda como **Cliente**. Solo un Administrador puede cambiar el rol de un usuario, desde `/admin/usuarios`.

---

## 👥 Roles y permisos

| Funcionalidad | Administrador | Vendedor | Cliente |
|---|:---:|:---:|:---:|
| Comprar, carrito, checkout | ✅ | ✅ | ✅ |
| Ver panel admin (dashboard) | ✅ | ✅ | ❌ |
| Ver / editar productos | ✅ | 👁️ solo lectura | ❌ |
| Crear / eliminar productos | ✅ | ❌ | ❌ |
| Ver y actualizar órdenes | ✅ | ✅ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |
| Ver mensajes de contacto | ✅ | ❌ | ❌ |

`ProtectedRoute` (en `src/components/ProtectedRoute.jsx`) hace este control en cada ruta de `/admin/*`. Como en la Evaluación 1, esto sigue siendo protección **de interfaz**, no de un backend real — no hay servidor que valide permisos.

---

## ✅ Qué se migró desde la Evaluación 1 (HTML/CSS/JS)

- Todas las vistas de la tienda y el panel admin ahora son componentes de React con enrutamiento vía `react-router-dom` (antes, archivos `.html` sueltos).
- Bootstrap reemplaza el CSS hecho a mano para grillas, formularios, tablas, botones y modales; se conservan los colores/tipografías de marca como una capa fina en `index.css`.
- La lógica de productos/usuarios se separó en `src/data/*.js`: son funciones puras (sin JSX) fáciles de testear, que simulan una base de datos real con operaciones CRUD sobre `localStorage`.
- El carrito, la sesión y las notificaciones pasaron de variables globales / `localStorage` disperso a **React Context** (`CartContext`, `AuthContext`, `ToastContext`).

## 🆕 Qué se agregó respecto a la Evaluación 1

- **Vista de Categorías** dedicada (antes solo existía un filtro dentro del catálogo).
- **Vista de Ofertas** con productos marcados `onSale`.
- **Checkout completo** con formulario de despacho (región/comuna en cascada) y **simulación de pago** con dos resultados posibles: `/compra-exitosa` y `/compra-fallida` (con reintento), tal como piden los mockups del anexo.
- **Seguimiento de pedidos** con línea de tiempo de 4 estados, consultable por correo sin necesidad de sesión.
- Filtros de catálogo más avanzados: precio máximo, solo personalizables, solo "opciones saludables", múltiples criterios de orden.

---

## 🧪 Pruebas automatizadas

El proyecto incluye **36 pruebas automatizadas** con Vitest + React Testing Library (`npm test`), que cubren:
- Que las 27 rutas de la aplicación renderizan sin errores (pública, admin como Administrador, admin como Vendedor).
- Que el control de roles funciona (un Vendedor no puede crear productos ni ver Usuarios; un Cliente no puede entrar a `/admin`).
- Flujos de negocio reales: registro con validación de dominio de correo, login con credenciales demo, agregar al carrito (incluida la fusión de cantidades), un checkout de punta a punta que genera una orden real, y la creación de un producto desde el panel admin.

Estas pruebas no reemplazan una revisión manual en el navegador, pero dieron una capa real de verificación durante el desarrollo — de hecho, detectaron y permitieron corregir un bug real de accesibilidad (labels sin `htmlFor`/`id`) en todos los formularios del proyecto.

---

## ⚠️ Notas honestas para el equipo

- **Pago simulado**: no hay pasarela de pago real; el checkout aprueba el pago con ~85% de probabilidad para poder mostrar ambos flujos (`compra-exitosa` / `compra-fallida`) pedidos en el anexo.
- **Checkout como invitado**: se puede pagar sin iniciar sesión (como muestra el mockup); el pedido se asocia a un registro liviano por correo para que aparezca en el panel admin y en Seguimiento.
- **Control de versiones**: recuerden hacer commits reales desde la cuenta de cada integrante si el trabajo es en equipo, para que el profesor pueda verificar la contribución individual en GitHub.
- **Seguridad de roles**: sigue siendo solo de interfaz (sin backend), como corresponde al alcance de este curso.

---

## 👨‍💻 Autor

Desarrollado como proyecto de evaluación para el ramo **Programación Front End**.
Instituto INACAP — 2026.
