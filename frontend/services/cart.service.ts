import { Product } from "../types/product.types";
import { apiFetch } from "./api-client";

export interface CartCheck {
  valid: boolean;
  items: {
    productId: string;
    /** Null when the shop no longer sells it. */
    product: Product | null;
    problem: "unavailable" | "out-of-stock" | "not-enough-stock" | null;
  }[];
}

export const cartService = {
  check: (items: { productId: string; quantity: number }[], signal?: AbortSignal) =>
    apiFetch<CartCheck>("/api/v1/cart/check", { method: "POST", body: JSON.stringify({ items }), signal }),
};
