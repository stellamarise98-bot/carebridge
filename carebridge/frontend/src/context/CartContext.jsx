import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const KEY = "cb-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage blocked */ }
  }, [items]);

  const add = (p, qty = 1) => setItems((cur) => {
    const max = p.stock ?? 99;
    const found = cur.find((i) => i.slug === p.slug);
    if (found) return cur.map((i) => i.slug === p.slug ? { ...i, qty: Math.min(i.qty + qty, max) } : i);
    return [...cur, { slug: p.slug, name: p.name, price_kes: p.price_kes, image: p.image, stock: max, qty: Math.min(qty, max) }];
  });
  const setQty = (slug, qty) => setItems((cur) =>
    cur.map((i) => i.slug === slug ? { ...i, qty: Math.max(1, Math.min(Number(qty) || 1, i.stock)) } : i));
  const remove = (slug) => setItems((cur) => cur.filter((i) => i.slug !== slug));
  const clear = () => setItems([]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.price_kes, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);