"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { createLocalStore } from "../lib/local-store";
import { Product } from "../types/product.types";

interface WishlistContextType {
  items: Product[];
  isSaved: (productId: string) => boolean;
  toggle: (product: Product) => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const EMPTY: Product[] = [];

const isWishlist = (value: unknown): value is Product[] =>
  Array.isArray(value) && value.every((item) => typeof item?._id === "string");

const wishlistStore = createLocalStore<Product[]>("plantify-wishlist", EMPTY, isWishlist);

export const clearWishlist = () => wishlistStore.set(EMPTY);

const toggle = (product: Product) => {
  const items = wishlistStore.getSnapshot();
  const rest = items.filter((item) => item._id !== product._id);
  wishlistStore.set(rest.length === items.length ? [...items, product] : rest);
};

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    wishlistStore.subscribe,
    wishlistStore.getSnapshot,
    wishlistStore.getServerSnapshot
  );

  const value = useMemo<WishlistContextType>(
    () => ({ items, isSaved: (productId) => items.some((item) => item._id === productId), toggle }),
    [items]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within a WishlistProvider");
  return context;
}
