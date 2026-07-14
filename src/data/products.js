// ====================================
// "BASE DE DATOS" SIMULADA DE PRODUCTOS
// Fuente de datos + funciones CRUD.
// Los componentes de React nunca tocan localStorage directamente:
// siempre pasan por estas funciones.
// ====================================

import { readJSON, writeJSON } from './storage';

const STORAGE_KEY = 'ms_products';
const CATEGORIES_KEY = 'ms_categories';

// Categorías por defecto (semilla). "all" es un pseudo-filtro de UI,
// no se puede editar ni eliminar desde el CRUD de categorías.
export const categories = [
  { id: 'all', label: 'Todos' },
  { id: 'tortas-cuadradas', label: 'Tortas Cuadradas' },
  { id: 'tortas-circulares', label: 'Tortas Circulares' },
  { id: 'postres-individuales', label: 'Postres Individuales' },
  { id: 'sin-azucar', label: 'Productos Sin Azúcar' },
  { id: 'tradicional', label: 'Pastelería Tradicional' },
  { id: 'sin-gluten', label: 'Productos Sin Gluten' },
  { id: 'vegana', label: 'Productos Vegana' },
  { id: 'especiales', label: 'Tortas Especiales' },
];

// ---- CATEGORÍAS: CRUD con persistencia (usado por el panel admin) ----
export function getCategories() {
  const stored = readJSON(CATEGORIES_KEY, null);
  if (Array.isArray(stored) && stored.length) return stored;
  const seeded = JSON.parse(JSON.stringify(categories));
  writeJSON(CATEGORIES_KEY, seeded);
  return seeded;
}

export function getCategoryById(id) {
  return getCategories().find((c) => c.id === id) || null;
}

export function createCategory(category) {
  const list = getCategories();
  if (!category.id || category.id === 'all') {
    throw new Error('El identificador de la categoría no es válido.');
  }
  if (list.find((c) => c.id === category.id)) {
    throw new Error('Ya existe una categoría con ese identificador.');
  }
  const updated = [...list, category];
  writeJSON(CATEGORIES_KEY, updated);
  return category;
}

export function updateCategory(id, data) {
  const list = getCategories();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  list[idx] = { ...list[idx], ...data, id }; // el id no se cambia
  writeJSON(CATEGORIES_KEY, list);
  // Si cambió el label, sincronizar catLabel en los productos que la usan
  if (data.label) {
    const products = getProducts();
    let changed = false;
    products.forEach((p) => {
      if (p.category === id && p.catLabel !== data.label) {
        p.catLabel = data.label;
        changed = true;
      }
    });
    if (changed) writeJSON(STORAGE_KEY, products);
  }
  return true;
}

export function deleteCategory(id) {
  if (id === 'all') throw new Error('No se puede eliminar la categoría "Todos".');
  const productsUsingIt = getProducts().filter((p) => p.category === id);
  if (productsUsingIt.length > 0) {
    throw new Error(`No se puede eliminar: hay ${productsUsingIt.length} producto(s) usando esta categoría.`);
  }
  const list = getCategories().filter((c) => c.id !== id);
  writeJSON(CATEGORIES_KEY, list);
}

const defaultProducts = [
  { id: 'TC001', category: 'tortas-cuadradas', catLabel: 'Tortas Cuadradas', name: 'Torta Cuadrada de Chocolate', desc: 'Deliciosa torta de chocolate con capas de ganache y un toque de avellanas. Personalizable con mensajes especiales.', price: 45000, emoji: '🍫', image: '/assets/torta-cuadrada-chocolate.jpg', customizable: true, stock: 18, stockCritico: 5, onSale: true, discountType: 'percentage', discountValue: 20, salePrice: 36000, saleStart: '', saleEnd: '', offerLabel: 'Oferta permanente' },
  { id: 'TC002', category: 'tortas-cuadradas', catLabel: 'Tortas Cuadradas', name: 'Torta Cuadrada de Frutas', desc: 'Una mezcla de frutas frescas y crema chantilly sobre un suave bizcocho de vainilla, ideal para celebraciones.', price: 50000, emoji: '🍓', image: '/assets/torta-cuadrada-frutas.jpg', customizable: true, stock: 12, stockCritico: 5, onSale: false, discountType: 'percentage', discountValue: null, salePrice: null, saleStart: '', saleEnd: '', offerLabel: '' },
  { id: 'TT001', category: 'tortas-circulares', catLabel: 'Tortas Circulares', name: 'Torta Circular de Vainilla', desc: 'Bizcocho de vainilla clásico relleno con crema pastelera y cubierto con un glaseado dulce, perfecto para cualquier ocasión.', price: 40000, emoji: '🎂', image: '/assets/torta-circular-vainilla.jpg', customizable: true, stock: 25, stockCritico: 8, onSale: false, salePrice: null },
  { id: 'TT002', category: 'tortas-circulares', catLabel: 'Tortas Circulares', name: 'Torta Circular de Manjar', desc: 'Torta tradicional chilena con manjar y nueces, un deleite para los amantes de los sabores dulces y clásicos.', price: 42000, emoji: '🍮', image: '/assets/torta-circular-manjar.jpg', customizable: true, stock: 20, stockCritico: 8, onSale: true, discountType: 'percentage', discountValue: 20, salePrice: 33600, saleStart: '2026-01-01', saleEnd: '2026-12-31', offerLabel: 'Oferta de temporada' },
  { id: 'PI001', category: 'postres-individuales', catLabel: 'Postres Individuales', name: 'Mousse de Chocolate', desc: 'Postre individual cremoso y suave, hecho con chocolate de alta calidad, ideal para los amantes del chocolate.', price: 5000, emoji: '🍫', image: '/assets/mousse-chocolate.jpg', customizable: false, stock: 40, stockCritico: 10, onSale: false, salePrice: null },
  { id: 'PI002', category: 'postres-individuales', catLabel: 'Postres Individuales', name: 'Tiramisú Clásico', desc: 'Un postre italiano individual con capas de café, mascarpone y cacao, perfecto para finalizar cualquier comida.', price: 5500, emoji: '☕', image: '/assets/tiramisu-clasico.jpg', customizable: false, stock: 35, stockCritico: 10, onSale: false, salePrice: null },
  { id: 'PSA001', category: 'sin-azucar', catLabel: 'Productos Sin Azúcar', name: 'Torta Sin Azúcar de Naranja', desc: 'Torta ligera y deliciosa, endulzada naturalmente, ideal para quienes buscan opciones más saludables.', price: 48000, emoji: '🍊', image: '/assets/torta-naranja-sin-azucar.jpg', customizable: true, stock: 14, stockCritico: 5, onSale: false, salePrice: null },
  { id: 'PSA002', category: 'sin-azucar', catLabel: 'Productos Sin Azúcar', name: 'Cheesecake Sin Azúcar', desc: 'Suave y cremoso, este cheesecake es una opción perfecta para disfrutar sin culpa.', price: 47000, emoji: '🧀', image: '/assets/cheesecake-sin-azucar.jpg', customizable: false, stock: 3, stockCritico: 5, onSale: true, discountType: 'percentage', discountValue: 17, salePrice: 39000, saleStart: '2026-09-01', saleEnd: '2026-09-30', offerLabel: 'Oferta de septiembre (programada)' },
  { id: 'PT001', category: 'tradicional', catLabel: 'Pastelería Tradicional', name: 'Empanada de Manzana', desc: 'Pastelería tradicional rellena de manzanas especiadas, perfecta para un dulce desayuno o merienda.', price: 3000, emoji: '🍎', image: '/assets/empanada-manzana.jpg', customizable: false, stock: 60, stockCritico: 15, onSale: false, salePrice: null },
  { id: 'PT002', category: 'tradicional', catLabel: 'Pastelería Tradicional', name: 'Tarta de Santiago', desc: 'Tradicional tarta española hecha con almendras, azúcar, y huevos, una delicia para los amantes de los postres clásicos.', price: 6000, emoji: '🏛️', image: '/assets/tarta-santiago.jpg', customizable: false, stock: 50, stockCritico: 15, onSale: false, salePrice: null },
  { id: 'PG001', category: 'sin-gluten', catLabel: 'Productos Sin Gluten', name: 'Brownie Sin Gluten', desc: 'Rico y denso, este brownie es perfecto para quienes necesitan evitar el gluten sin sacrificar el sabor.', price: 4000, emoji: '🟫', image: '/assets/brownie-sin-gluten.jpg', customizable: false, stock: 22, stockCritico: 6, onSale: false, salePrice: null },
  { id: 'PG002', category: 'sin-gluten', catLabel: 'Productos Sin Gluten', name: 'Pan Sin Gluten', desc: 'Suave y esponjoso, ideal para sándwiches o para acompañar cualquier comida.', price: 3500, emoji: '🍞', image: '/assets/pan-sin-gluten.jpg', customizable: false, stock: 2, stockCritico: 6, onSale: false, salePrice: null },
  { id: 'PV001', category: 'vegana', catLabel: 'Productos Vegana', name: 'Torta Vegana de Chocolate', desc: 'Torta de chocolate húmeda y deliciosa, hecha sin productos de origen animal, perfecta para veganos.', price: 50000, emoji: '🌱', image: '/assets/torta-vegana-chocolate.jpg', customizable: true, stock: 16, stockCritico: 5, onSale: true, discountType: 'fixed', discountValue: 42500, salePrice: 42500, saleStart: '2026-01-01', saleEnd: '2026-03-31', offerLabel: 'Oferta de verano (vencida)' },
  { id: 'PV002', category: 'vegana', catLabel: 'Productos Vegana', name: 'Galletas Veganas de Avena', desc: 'Crujientes y sabrosas, estas galletas son una excelente opción para un snack saludable y vegano.', price: 4500, emoji: '🌾', image: '/assets/galletas-veganas-avena.jpg', customizable: false, stock: 30, stockCritico: 8, onSale: false, salePrice: null },
  { id: 'TE001', category: 'especiales', catLabel: 'Tortas Especiales', name: 'Torta Especial de Cumpleaños', desc: 'Diseñada especialmente para celebraciones, personalizable con decoraciones y mensajes únicos.', price: 55000, emoji: '🎉', image: '/assets/torta-cumpleanos.jpg', customizable: true, stock: 10, stockCritico: 4, onSale: false, salePrice: null },
  { id: 'TE002', category: 'especiales', catLabel: 'Tortas Especiales', name: 'Torta Especial de Boda', desc: 'Elegante y deliciosa, esta torta está diseñada para ser el centro de atención en cualquier boda.', price: 60000, emoji: '💍', image: '/assets/torta-boda.jpg', customizable: true, stock: 4, stockCritico: 4, onSale: false, salePrice: null },
];

// ---- READ ----
export function getProducts() {
  const stored = readJSON(STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length) return stored;
  const seeded = JSON.parse(JSON.stringify(defaultProducts));
  writeJSON(STORAGE_KEY, seeded);
  return seeded;
}

export function getProductById(id) {
  return getProducts().find((p) => p.id === id) || null;
}

export function getCategoryLabel(catId) {
  const c = getCategories().find((c) => c.id === catId);
  return c ? c.label : catId;
}

// ---- STOCK ----
/** Devuelve true si hay stock suficiente para la cantidad solicitada. */
export function hayStockSuficiente(id, cantidadSolicitada) {
  const product = getProductById(id);
  if (!product) return false;
  if (product.stock == null) return true; // producto sin control de stock
  return product.stock >= cantidadSolicitada;
}

/** Descuenta stock de un producto (se usa al confirmar una compra exitosa). */
export function descontarStock(id, cantidad) {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  if (products[idx].stock != null) {
    products[idx] = { ...products[idx], stock: Math.max(0, products[idx].stock - cantidad) };
    writeJSON(STORAGE_KEY, products);
  }
  return true;
}

// ---- CREATE ----
export function createProduct(product) {
  const products = getProducts();
  if (products.find((p) => p.id === product.id)) {
    throw new Error('Ya existe un producto con ese código.');
  }
  const catObj = getCategories().find((c) => c.id === product.category);
  const withLabel = { ...product, catLabel: catObj ? catObj.label : product.category };
  const updated = [...products, withLabel];
  writeJSON(STORAGE_KEY, updated);
  return withLabel;
}

// ---- UPDATE ----
export function updateProduct(id, data) {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  const catObj = getCategories().find((c) => c.id === (data.category || products[idx].category));
  products[idx] = { ...products[idx], ...data, catLabel: catObj ? catObj.label : products[idx].catLabel };
  writeJSON(STORAGE_KEY, products);
  return true;
}

// ---- DELETE ----
export function deleteProduct(id) {
  const products = getProducts().filter((p) => p.id !== id);
  writeJSON(STORAGE_KEY, products);
}

export function resetProductsToDefault() {
  const seeded = JSON.parse(JSON.stringify(defaultProducts));
  writeJSON(STORAGE_KEY, seeded);
  return seeded;
}

export function formatPrice(n) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n || 0);
}
