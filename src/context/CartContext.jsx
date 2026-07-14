import { createContext, useContext, useEffect, useState } from 'react';
import { readJSON, writeJSON } from '../data/storage';
import { esMayorDe50 } from '../data/edad';
import { getEffectivePrice } from '../data/offers';
import { useAuth } from './AuthContext';
import { useProducts } from './ProductsContext';

const CartContext = createContext(null);
const CART_KEY = 'ms_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readJSON(CART_KEY, []));
  const { user } = useAuth();
  const { getProductById } = useProducts();

  useEffect(() => {
    writeJSON(CART_KEY, items);
  }, [items]);

  /**
   * Intenta agregar un producto al carrito, validando stock disponible.
   * Devuelve { success, message } para que la UI pueda mostrar feedback amigable.
   */
  function addItem(productId, qty = 1, message = '') {
    const product = getProductById(productId);
    if (!product) return { success: false, message: 'El producto ya no está disponible.' };

    if (!Number.isInteger(qty) || qty <= 0) {
      return { success: false, message: 'La cantidad debe ser un número entero mayor a 0.' };
    }

    if (product.stock != null) {
      const yaEnCarrito = items
        .filter((i) => i.id === productId)
        .reduce((acc, i) => acc + i.qty, 0);

      if (product.stock <= 0) {
        return { success: false, message: `"${product.name}" no tiene stock disponible.` };
      }
      if (yaEnCarrito + qty > product.stock) {
        const disponible = Math.max(0, product.stock - yaEnCarrito);
        return {
          success: false,
          message: disponible > 0
            ? `Solo quedan ${disponible} unidad(es) disponibles de "${product.name}".`
            : `Ya tienes en el carrito todas las unidades disponibles de "${product.name}".`,
        };
      }
    }

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === productId && i.message === message);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, {
        id: product.id,
        name: product.name,
        price: getEffectivePrice(product),
        originalPrice: product.price,
        image: product.image,
        qty,
        message,
      }];
    });

    return { success: true, message: `"${product.name}" agregado al carrito.` };
  }

  /**
   * Cambia la cantidad de un ítem ya en el carrito, respetando el stock disponible.
   */
  function updateQty(index, qty) {
    setItems((prev) => {
      const item = prev[index];
      if (!item) return prev;
      let nextQty = Math.max(1, Math.floor(qty) || 1);

      const product = getProductById(item.id);
      if (product && product.stock != null && nextQty > product.stock) {
        nextQty = product.stock > 0 ? product.stock : 1;
      }

      return prev.map((it, i) => (i === index ? { ...it, qty: nextQty } : it));
    });
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function clearCart() {
    setItems([]);
  }

  // Descuentos por reglas de negocio del cliente logueado
  function getDiscountPct() {
    if (!user) return 0;
    if (esMayorDe50(user.birthdate)) return 50;
    if (user.codigoFelices50) return 10;
    return 0;
  }

  const discountPct = getDiscountPct();
  const subtotal = items.reduce((acc, it) => acc + it.price * it.qty, 0);
  const discountAmount = Math.round(subtotal * (discountPct / 100));
  const total = subtotal - discountAmount;
  const totalItems = items.reduce((acc, it) => acc + it.qty, 0);

  const value = { items, addItem, updateQty, removeItem, clearCart, subtotal, discountPct, discountAmount, total, totalItems };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
