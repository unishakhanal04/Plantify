"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { createLocalStore } from "../lib/local-store";
import { cartService } from "../services/cart.service";
import { Product } from "../types/product.types";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  count: number;
  subtotal: number;
  /** False until the saved cart has been read in the browser. */
  ready: boolean;
  /** Updates saved prices and stock from the shop, and says whether the cart can be ordered as it is. */
  checkStock: (signal?: AbortSignal) => Promise<{ valid: boolean; priceChanged: boolean }>;
  /** Returns false when every unit in stock is already in the bag. */
  addItem: (product: Product) => boolean;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const EMPTY: CartItem[] = [];

const isCart = (value: unknown): value is CartItem[] =>
  Array.isArray(value) &&
  value.every((item) => typeof item?.product?._id === "string" && Number.isInteger(item.quantity) && item.quantity > 0);

const cartStore = createLocalStore<CartItem[]>("plantify-bag", EMPTY, isCart);

const setQuantity = (productId: string, quantity: number) =>
  cartStore.set(
    cartStore
      .getSnapshot()
      .map((item) =>
        item.product._id === productId ? { ...item, quantity: Math.min(quantity, item.product.stock) } : item
      )
      .filter((item) => item.quantity > 0)
  );

const removeItem = (productId: string) => setQuantity(productId, 0);

export const clearCart = () => cartStore.set(EMPTY);

const addItem = (product: Product) => {
  const items = cartStore.getSnapshot();
  const quantity = items.find((item) => item.product._id === product._id)?.quantity ?? 0;
  if (quantity >= product.stock) return false;

  cartStore.set(
    quantity === 0
      ? [...items, { product, quantity: 1 }]
      : items.map((item) => (item.product._id === product._id ? { product, quantity: quantity + 1 } : item))
  );
  return true;
};

const checkStock = async (signal?: AbortSignal) => {
  const before = cartStore.getSnapshot();
  if (before.length === 0) return { valid: false, priceChanged: false };

  const { valid, items } = await cartService.check(
    before.map(({ product, quantity }) => ({ productId: product._id, quantity })),
    signal
  );
  const latest = new Map(items.map((item) => [item.productId, item.product]));
  const priceChanged = before.some(({ product }) => {
    const current = latest.get(product._id);
    return current && current.price !== product.price;
  });

  // Read the cart again: it may have changed while the request was running.
  cartStore.set(
    cartStore.getSnapshot().map((item) => {
      const current = latest.get(item.product._id);
      if (current === undefined) return item;
      return { ...item, product: current ?? { ...item.product, stock: 0 } };
    })
  );
  return { valid, priceChanged };
};

const noSubscription = () => () => {};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);

  const value = useMemo<CartContextType>(
    () => ({
      items,
      count: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce((total, item) => total + item.quantity * item.product.price, 0),
      ready,
      checkStock,
      addItem,
      setQuantity,
      removeItem,
      clear: clearCart,
    }),
    [items, ready]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
