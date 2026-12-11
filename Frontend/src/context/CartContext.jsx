import React, { createContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'bahirdar-cart';

export const CartContext = createContext(null);

const readCart = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1) => {
    const max = Number(product.stock_quantity) || 1;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      const nextQuantity = Math.min((existing?.quantity ?? 0) + quantity, max);

      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQuantity } : item
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.effective_price ?? product.price,
          original_price: product.price,
          image_url: product.image_url,
          stock_quantity: max,
          shop_name: product.shop?.name ?? null,
          quantity: Math.min(quantity, max),
        },
      ];
    });
  };

  const updateQuantity = (id, quantity) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = Math.max(1, Math.min(Number(quantity) || 1, item.stock_quantity));
        return { ...item, quantity: next };
      })
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setItems([]);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return {
      items,
      count,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
