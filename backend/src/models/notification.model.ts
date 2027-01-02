import mongoose, { HydratedDocument, Schema } from "mongoose";
import { INotification, NOTIFICATION_CATEGORIES, NOTIFICATION_RELATED_TYPES } from "../types/notification.type";

export type INotificationDocument = HydratedDocument<INotification>;

const notificationSchema = new Schema<INotification>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  category: { type: String, enum: NOTIFICATION_CATEGORIES, required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 300 },
  relatedType: { type: String, enum: NOTIFICATION_RELATED_TYPES },
  relatedId: { type: String, trim: true, maxlength: 80 },
  dedupeKey: { type: String, required: true, trim: true, maxlength: 180 },
  readAt: { type: Date },
  dismissedAt: { type: Date },
}, { timestamps: true });

notificationSchema.index({ user: 1, dedupeKey: 1 }, { unique: true });
notificationSchema.index({ user: 1, dismissedAt: 1, createdAt: -1 });

export const NotificationModel = mongoose.model<INotification>("Notification", notificationSchema);
