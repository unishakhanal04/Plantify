import { Types } from "mongoose";

export const NOTIFICATION_CATEGORIES = ["care", "order", "marketing"] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export const NOTIFICATION_RELATED_TYPES = ["plant", "order", "product"] as const;
export type NotificationRelatedType = (typeof NOTIFICATION_RELATED_TYPES)[number];

export interface INotification {
  user: Types.ObjectId;
  category: NotificationCategory;
  title: string;
  message: string;
  relatedType?: NotificationRelatedType;
  relatedId?: string;
  dedupeKey: string;
  readAt?: Date;
  dismissedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NotificationListQuery { page: number; limit: number; }
