import { createContext, useCallback, useContext, useState } from 'react';
import {
  getProducts as fetchProducts,
  getCategories as fetchCategories,
  createProduct as persistCreateProduct,
  updateProduct as persistUpdateProduct,
  deleteProduct as persistDeleteProduct,
  descontarStock as persistDescontarStock,
  createCategory as persistCreateCategory,
  updateCategory as persistUpdateCategory,
  deleteCategory as persistDeleteCategory,
} from '../data/products';

// ====================================
// ProductsContext
// Fuente única de verdad en memoria para productos y categorías,
// sincronizada con localStorage. Cualquier componente que lea
// productos/categorías debe hacerlo desde este Context (useProducts())
// en vez de llamar a getProducts()/getCategories() directamente,
// para que TODAS las vistas se actualicen de inmediato después de
// crear/editar/eliminar, sin necesidad de recargar la página.
// ====================================

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => fetchProducts());
  const [categories, setCategories] = useState(() => fetchCategories());

  const refreshProducts = useCallback(() => setProducts(fetchProducts()), []);
  const refreshCategories = useCallback(() => setCategories(fetchCategories()), []);

  const addProduct = useCallback((product) => {
    const created = persistCreateProduct(product);
    refreshProducts();
    return created;
  }, [refreshProducts]);

  const editProduct = useCallback((id, data) => {
    const ok = persistUpdateProduct(id, data);
    refreshProducts();
    return ok;
  }, [refreshProducts]);

  const removeProduct = useCallback((id) => {
    persistDeleteProduct(id);
    refreshProducts();
  }, [refreshProducts]);

  const decreaseStock = useCallback((id, qty) => {
    const ok = persistDescontarStock(id, qty);
    refreshProducts();
    return ok;
  }, [refreshProducts]);

  const addCategory = useCallback((category) => {
    const created = persistCreateCategory(category);
    refreshCategories();
    return created;
  }, [refreshCategories]);

  const editCategory = useCallback((id, data) => {
    const ok = persistUpdateCategory(id, data);
    refreshCategories();
    refreshProducts(); // catLabel de productos puede haber cambiado
    return ok;
  }, [refreshCategories, refreshProducts]);

  const removeCategory = useCallback((id) => {
    persistDeleteCategory(id); // lanza si hay productos asociados
    refreshCategories();
  }, [refreshCategories]);

  const getProductById = useCallback(
    (id) => products.find((p) => p.id === id) || null,
    [products]
  );

  const value = {
    products, categories,
    refreshProducts, refreshCategories,
    addProduct, editProduct, removeProduct, decreaseStock,
    addCategory, editCategory, removeCategory,
    getProductById,
  };

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts debe usarse dentro de <ProductsProvider>');
  return ctx;
}
