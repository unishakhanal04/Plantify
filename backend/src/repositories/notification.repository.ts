import { isValidObjectId, Types } from "mongoose";
import { NotificationModel } from "../models/notification.model";
import { INotification, NotificationListQuery } from "../types/notification.type";

export const NotificationRepository = {
  async list(user: string, { page, limit }: NotificationListQuery) {
    const query = { user, dismissedAt: { $exists: false } };
    const [items, total] = await Promise.all([
      NotificationModel.find(query).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      NotificationModel.countDocuments(query),
    ]);
    return { items, total };
  },

  unreadCount(user: string) { return NotificationModel.countDocuments({ user, dismissedAt: { $exists: false }, readAt: { $exists: false } }); },

  async insertMany(items: Omit<INotification, "user">[], user: string) {
    if (items.length === 0) return;
    const userId = new Types.ObjectId(user);
    await NotificationModel.bulkWrite(items.map((item) => ({ updateOne: { filter: { user: userId, dedupeKey: item.dedupeKey }, update: { $setOnInsert: { ...item, user: userId } }, upsert: true } })));
  },

  async markRead(user: string, id: string) {
    if (!isValidObjectId(id)) return null;
    return NotificationModel.findOneAndUpdate({ _id: id, user, dismissedAt: { $exists: false } }, { $set: { readAt: new Date() } }, { returnDocument: "after" }).lean();
  },

  async markAllRead(user: string) {
    return NotificationModel.updateMany({ user, dismissedAt: { $exists: false }, readAt: { $exists: false } }, { $set: { readAt: new Date() } });
  },

  async dismiss(user: string, id: string) {
    if (!isValidObjectId(id)) return null;
    return NotificationModel.findOneAndUpdate({ _id: id, user }, { $set: { dismissedAt: new Date() } }, { returnDocument: "after" }).lean();
  },

  async removeCareReminder(user: string, plantId: string, kind: string) {
    await NotificationModel.deleteMany({ user, category: "care", relatedType: "plant", relatedId: plantId, dedupeKey: { $regex: `^care:${plantId}:${kind}:` } });
  },
  async removeCareForUserPlants(user: string, plantIds: string[]) {
    await NotificationModel.deleteMany({ user, category: "care", relatedType: "plant", ...(plantIds.length ? { relatedId: { $nin: plantIds } } : {}) });
  },
};
