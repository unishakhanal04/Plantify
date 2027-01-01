import { Types } from "mongoose";
import { OrderModel } from "../models/order.model";
import { AdminOrderQuery, IOrder, OrderStatus } from "../types/order.type";
import { escapeRegex } from "../utils/mongo.util";

export const OrderRepository = {
  async findByUser(user: string) {
    return await OrderModel.find({ user }).sort({ placedAt: -1, _id: -1 }).lean();
  },

  async findById(id: string) {
    return await OrderModel.findById(id).lean();
  },

  async findAll({ page, limit, status, search }: AdminOrderQuery) {
    const query: Record<string, unknown> = {};
    if (status) query.status = status;
    if (search) {
      const pattern = { $regex: escapeRegex(search), $options: "i" };
      query.$or = [{ number: pattern }, { "address.fullName": pattern }, { "address.phone": pattern }];
    }
    const [items, total] = await Promise.all([
      OrderModel.find(query).sort({ placedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      OrderModel.countDocuments(query),
    ]);
    return { items, total };
  },

  async totalsByStatus() {
    return await OrderModel.aggregate<{ _id: OrderStatus; count: number; sales: number }>([
      { $group: { _id: "$status", count: { $sum: 1 }, sales: { $sum: "$total" } } },
    ]);
  },

  /** Units sold per product. Cancelled orders do not count, and neither do sample orders, which have no product link. */
  async unitsSold() {
    const rows = await OrderModel.aggregate<{ _id: Types.ObjectId; units: number }>([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      { $match: { "items.product": { $exists: true, $ne: null } } },
      { $group: { _id: "$items.product", units: { $sum: "$items.quantity" } } },
    ]);
    return new Map(rows.map((row) => [row._id.toString(), row.units]));
  },

  /** Returns null when the order is no longer in the `from` status. */
  async changeStatus(id: string, from: OrderStatus, to: OrderStatus, estimatedDelivery?: Date) {
    return await OrderModel.findOneAndUpdate(
      { _id: id, status: from },
      { $set: { status: to, ...(estimatedDelivery && { estimatedDelivery }) } },
      { returnDocument: "after" }
    ).lean();
  },

  async findOne(user: string, id: string) {
    return await OrderModel.findOne({ _id: id, user }).lean();
  },

  async findByRequestId(user: string, requestId: string) {
    return await OrderModel.findOne({ user, requestId }).lean();
  },

  async create(user: string, data: Omit<IOrder, "user" | "status" | "placedAt">) {
    return await OrderModel.create({ ...data, user });
  },
};
