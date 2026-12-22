import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { main } from './MainContext';

export const CartContext = createContext();

const CART_KEY = "cfh_cart";

const loadLines = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const { Products } = useContext(main);

  // Only { id, qty, size } is saved, so refreshing the page keeps your cart
  // (product name/price/image always come fresh from the product list).
  const [lines, setLines] = useState(loadLines);
  let [showCart, setShowCart] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable */
    }
  }, [lines]);

  // each cart line: { ...product, qty, size, lineId }
  const cart = useMemo(
    () =>
      lines
        .map((l) => {
          const product = Products.find((p) => p.id === l.id);
          return product ? { ...product, qty: l.qty, size: l.size, lineId: `${l.id}-${l.size || "na"}` } : null;
        })
        .filter(Boolean),
    [lines, Products]
  );

  const sameLine = (l, id, size) => l.id === id && (l.size || null) === (size || null);

  // Same product + same size = same line (quantity goes up instead of a duplicate card)
  const addToCart = (item, qty = 1, size = null) => {
    setLines((prev) =>
      prev.some((l) => sameLine(l, item.id, size))
        ? prev.map((l) => (sameLine(l, item.id, size) ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
        : [...prev, { id: item.id, qty, size }]
    );
    alert("Item added to cart")
  };

  const removeFromCart = (lineId) => {
    if (!window.confirm("Remove this item from your cart?")) return;
    setLines((prev) => prev.filter((l) => `${l.id}-${l.size || "na"}` !== lineId));
  };

  const updateQty = (lineId, qty) => {
    const safe = Math.min(10, Math.max(1, qty));
    setLines((prev) => prev.map((l) => (`${l.id}-${l.size || "na"}` === lineId ? { ...l, qty: safe } : l)));
  };

  const clearCart = () => setLines([]);

  // total number of pieces (not number of lines)
  const cartCount = cart.reduce((n, l) => n + l.qty, 0);

  return (
    <CartContext.Provider value={{ cart, cartCount, addToCart, removeFromCart, updateQty, clearCart, showCart, setShowCart }}>
      {children}
    </CartContext.Provider>
  );
};
