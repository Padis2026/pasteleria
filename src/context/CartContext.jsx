import { createContext, useContext, useEffect, useState } from 'react';
import { readJSON, writeJSON } from '../data/storage';
import { getProductById } from '../data/products';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const CART_KEY = 'ms_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readJSON(CART_KEY, []));
  const { user } = useAuth();

  useEffect(() => {
    writeJSON(CART_KEY, items);
  }, [items]);

  function addItem(productId, qty = 1, message = '') {
    const product = getProductById(productId);
    if (!product) return;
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
        price: product.onSale && product.salePrice ? product.salePrice : product.price,
        image: product.image,
        qty,
        message,
      }];
    });
  }

  function updateQty(index, qty) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, qty: Math.max(1, qty) } : it)));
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
    if (user.birthYear && new Date().getFullYear() - user.birthYear >= 50) return 50;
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
