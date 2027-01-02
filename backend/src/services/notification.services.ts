import { isValidObjectId } from "mongoose";
import { HttpException } from "../exceptions/http-exception";
import { NotificationRepository } from "../repositories/notification.repository";
import { OrderRepository } from "../repositories/order.repository";
import { PlantRepository } from "../repositories/plant.repository";
import { UserRepository } from "../repositories/user.repository";
import { CareKind } from "../types/plant.type";
import { NotificationCategory, NotificationRelatedType } from "../types/notification.type";
import { isValidTimeZone } from "../utils/timezone.util";

const careLabels: Record<CareKind, string> = { water: "watering", mist: "misting", rotate: "rotation" };
const formatter = (timezone: string) => new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" });
const key = (date: Date, timezone: string) => {
  const parts = Object.fromEntries(formatter(timezone).formatToParts(date).filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const addDays = (date: string, days: number) => { const result = new Date(`${date}T12:00:00Z`); result.setUTCDate(result.getUTCDate() + days); return result.toISOString().slice(0, 10); };

const notification = (category: NotificationCategory, title: string, message: string, dedupeKey: string, relatedType?: NotificationRelatedType, relatedId?: string) => ({ category, title, message, dedupeKey, ...(relatedType && { relatedType }), ...(relatedId && { relatedId }) });

async function sync(userId: string, timezone: string) {
  const user = await UserRepository.findById(userId);
  if (!user) throw new HttpException(401, "This account no longer exists.");
  const [plants, orders] = await Promise.all([PlantRepository.findByUser(userId), OrderRepository.findByUser(userId)]);
  const today = key(new Date(), timezone);
  const pending: ReturnType<typeof notification>[] = [];
  await NotificationRepository.removeCareForUserPlants(userId, plants.map((plant) => plant._id.toString()));

  if (user.careReminders) {
    for (const plant of plants) {
      for (const task of plant.tasks) {
        const due = task.lastDoneAt ? addDays(key(task.lastDoneAt, timezone), task.everyDays) : today;
        if (due <= today) {
          const name = plant.nickname?.trim() || plant.name;
          pending.push(notification("care", `${name} is due for ${careLabels[task.kind]}`, `Your ${name} is due for ${careLabels[task.kind]} today.`, `care:${plant._id}:${task.kind}:${due}`, "plant", plant._id.toString()));
        }
      }
    }
  } else {
    await NotificationRepository.removeCareForUserPlants(userId, []);
  }

  if (user.orderNotifications !== false) {
    const orderLabels = { processing: "has been confirmed", "in-transit": "is on its way", delivered: "has been delivered", cancelled: "was cancelled" } as const;
    for (const order of orders) pending.push(notification("order", `Order ${order.number} ${orderLabels[order.status]}`, `Order ${order.number} is ${order.status === "in-transit" ? "on its way" : order.status}.`, `order:${order._id}:${order.status}`, "order", order._id.toString()));
  }
  await NotificationRepository.insertMany(pending, userId);
  return NotificationRepository.list(userId, { page: 1, limit: 1 });
}

export const NotificationService = {
  async list(userId: string, page: number, limit: number, timezone: string) {
    if (!isValidTimeZone(timezone)) throw new HttpException(400, "Use a valid IANA timezone.");
    await sync(userId, timezone);
    const result = await NotificationRepository.list(userId, { page, limit });
    return { items: result.items, meta: { page, limit, total: result.total, totalPages: Math.max(1, Math.ceil(result.total / limit)) } };
  },
  unreadCount: async (userId: string, timezone: string) => { await NotificationService.list(userId, 1, 1, timezone); return NotificationRepository.unreadCount(userId); },
  async markRead(userId: string, id: string) { const item = await NotificationRepository.markRead(userId, id); if (!item) throw new HttpException(404, "Notification not found"); return item; },
  async markAllRead(userId: string) { await NotificationRepository.markAllRead(userId); },
  async dismiss(userId: string, id: string) { const item = await NotificationRepository.dismiss(userId, id); if (!item) throw new HttpException(404, "Notification not found"); return item; },
  removeCareReminder: (userId: string, plantId: string, kind: CareKind) => NotificationRepository.removeCareReminder(userId, plantId, kind),
};
