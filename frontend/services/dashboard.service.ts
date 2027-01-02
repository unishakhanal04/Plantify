import { CareActivity, CareKind, NewOrder, NewPlant, Order, Plant } from "../types/dashboard.types";
import { apiFetch } from "./api-client";

export const plantService = {
  getPlants: (token: string, signal?: AbortSignal) => apiFetch<Plant[]>("/api/v1/plants", { token, signal }),

  getPlant: (token: string, id: string, signal?: AbortSignal) =>
    apiFetch<Plant>(`/api/v1/plants/${encodeURIComponent(id)}`, { token, signal }),

  addPlant: (token: string, plant: NewPlant) =>
    apiFetch<Plant>("/api/v1/plants", { method: "POST", token, body: JSON.stringify(plant) }),

  updatePlant: (token: string, id: string, plant: NewPlant) =>
    apiFetch<Plant>(`/api/v1/plants/${encodeURIComponent(id)}`, { method: "PUT", token, body: JSON.stringify(plant) }),

  markCareDone: (token: string, id: string, kind: CareKind) =>
    apiFetch<Plant>(`/api/v1/plants/${id}/care`, { method: "POST", token, body: JSON.stringify({ kind }) }),

  getCareHistory: (token: string, id: string, signal?: AbortSignal) =>
    apiFetch<CareActivity[]>(`/api/v1/plants/${encodeURIComponent(id)}/care-history`, { token, signal }),

  removePlant: (token: string, id: string) => apiFetch<null>(`/api/v1/plants/${id}`, { method: "DELETE", token }),
};

export const orderService = {
  getOrders: (token: string, signal?: AbortSignal) => apiFetch<Order[]>("/api/v1/orders", { token, signal }),

  getOrder: (token: string, id: string, signal?: AbortSignal) =>
    apiFetch<Order>(`/api/v1/orders/${encodeURIComponent(id)}`, { token, signal }),

  placeOrder: (token: string, order: NewOrder) =>
    apiFetch<Order>("/api/v1/orders", { method: "POST", token, body: JSON.stringify(order) }),
};
