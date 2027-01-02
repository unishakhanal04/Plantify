import { apiFetch } from "./api-client";
import { NotificationList } from "../types/notification.types";

const base = "/api/v1/notifications";
const timezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export const notificationService = {
  list: (token: string, page = 1, signal?: AbortSignal) => apiFetch<NotificationList>(`${base}?page=${page}&timezone=${encodeURIComponent(timezone())}`, { token, signal }),
  unreadCount: (token: string, signal?: AbortSignal) => apiFetch<{ count: number }>(`${base}/unread-count?timezone=${encodeURIComponent(timezone())}`, { token, signal }),
  markRead: (token: string, id: string) => apiFetch<Notification>(`${base}/${encodeURIComponent(id)}/read`, { method: "PATCH", token }),
  markAllRead: (token: string) => apiFetch<null>(`${base}/read-all`, { method: "POST", token }),
  dismiss: (token: string, id: string) => apiFetch<Notification>(`${base}/${encodeURIComponent(id)}`, { method: "DELETE", token }),
};
