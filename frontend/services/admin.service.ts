import { AdminOrderList, AdminOrderQuery, AdminOverviewData, CustomerList, ProductInput, SubscriberList } from "../types/admin.types";
import { Order, OrderStatus } from "../types/dashboard.types";
import { Product } from "../types/product.types";
import { apiFetch } from "./api-client";

const BASE = "/api/v1/admin";

export const adminService = {
  getOverview: (token: string, signal?: AbortSignal) => apiFetch<AdminOverviewData>(`${BASE}/overview`, { token, signal }),

  getOrders(token: string, { status, search, page }: AdminOrderQuery, signal?: AbortSignal) {
    const params = new URLSearchParams({ page: String(page) });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    return apiFetch<AdminOrderList>(`${BASE}/orders?${params}`, { token, signal });
  },

  changeOrderStatus: (token: string, id: string, status: OrderStatus, estimatedDelivery?: string) =>
    apiFetch<Order>(`${BASE}/orders/${id}`, { method: "PATCH", token, body: JSON.stringify({ status, estimatedDelivery }) }),

  getSubscribers(token: string, { search, page }: { search: string; page: number }, signal?: AbortSignal) {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    return apiFetch<SubscriberList>(`${BASE}/subscribers?${params}`, { token, signal });
  },

  getCustomers(token: string, { search, page }: { search: string; page: number }, signal?: AbortSignal) {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    return apiFetch<CustomerList>(`${BASE}/customers?${params}`, { token, signal });
  },

  createProduct: (token: string, product: ProductInput) =>
    apiFetch<Product>(`${BASE}/products`, { method: "POST", token, body: JSON.stringify(product) }),

  updateProduct: (token: string, id: string, changes: Partial<ProductInput>) =>
    apiFetch<Product>(`${BASE}/products/${id}`, { method: "PATCH", token, body: JSON.stringify(changes) }),

  deleteProduct: (token: string, id: string) => apiFetch<null>(`${BASE}/products/${id}`, { method: "DELETE", token }),

  uploadImage: (token: string, file: File) => apiFetch<{ image: string }>(`${BASE}/images`, { method: "POST", token, body: file }),
};
