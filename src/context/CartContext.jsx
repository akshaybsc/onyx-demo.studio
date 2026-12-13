import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'onyx_coffee_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const addToCart = (product, grind = 'Whole Bean', quantity = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.slug === product.slug && i.grind === grind);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
        return next;
      }
      return [
        ...prev,
        {
          slug: product.slug,
          name: product.name,
          subtitle: product.subtitle,
          price_cents: product.price_cents,
          weight_grams: product.weight_grams,
          bag_color: product.bag_color,
          bag_hex: product.bag_hex,
          grind,
          quantity,
        },
      ];
    });
    setIsDrawerOpen(true);
  };

  const updateQuantity = (slug, grind, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.slug === slug && item.grind === grind
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (slug, grind) => {
    setItems((prev) => prev.filter((item) => !(item.slug === slug && item.grind === grind)));
  };

  const clearCart = () => setItems([]);

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalCents = items.reduce((sum, item) => sum + item.price_cents * item.quantity, 0);
    return {
      items,
      itemCount,
      subtotalCents,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    };
  }, [items, isDrawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
