import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (!existing) return [...prev, { product, count: 1 }];

      return prev.map((item) =>
        item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
      );
    });
  };

  const decrementQuantity = (productId: string) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId ? { ...item, count: item.count - 1 } : item,
        )
        .filter((item) => item.count > 0),
    );
  };

  const getProductCount = (productId: string) =>
    cartItems.find((item) => item.product.id === productId)?.count ?? 0;

  return (
    <CartContext.Provider value={{ cartItems, addToCart, decrementQuantity, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
}
