import mongoose, { Schema } from "mongoose";
import { IDeliveryAddress, IOrder, IOrderItem, ORDER_STATUSES, PAYMENT_METHODS } from "../types/order.type";

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    productSlug: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const addressSchema = new Schema<IDeliveryAddress>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    street: { type: String, required: true, trim: true, maxlength: 160 },
    note: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    number: { type: String, required: true, unique: true },
    requestId: { type: String, required: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    address: { type: addressSchema, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: "processing", required: true },
    estimatedDelivery: { type: Date },
    placedAt: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true }
);

// Partial, so orders saved before requestId existed do not block the index.
orderSchema.index({ user: 1, requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $exists: true } } });

export const OrderModel = mongoose.model<IOrder>("Order", orderSchema);
