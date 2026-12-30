import { Category, ProductList, ProductQuery } from "../types/product.types";
import { apiFetch } from "./api-client";

export const productService = {
  getProducts({ category, search, sort, limit, minPrice, maxPrice }: ProductQuery, signal?: AbortSignal) {
    const params = new URLSearchParams({ sort, limit: String(limit) });
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    if (minPrice !== undefined) params.set("minPrice", String(minPrice));
    if (maxPrice !== undefined) params.set("maxPrice", String(maxPrice));
    return apiFetch<ProductList>(`/api/v1/products?${params}`, { signal });
  },

  getCategories(signal?: AbortSignal) {
    return apiFetch<Category[]>("/api/v1/categories", { signal });
  },
};
