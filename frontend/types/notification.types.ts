export type NotificationCategory = "care" | "order" | "marketing";
export type NotificationRelatedType = "plant" | "order" | "product";

export interface Notification {
  _id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  relatedType?: NotificationRelatedType;
  relatedId?: string;
  readAt?: string;
  createdAt?: string;
}

export interface NotificationList {
  items: Notification[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
