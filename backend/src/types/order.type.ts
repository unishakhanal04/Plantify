import { Types } from "mongoose";
import { CartLine } from "./cart.type";

export const ORDER_STATUSES = ["processing", "in-transit", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["cash-on-delivery"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Name, image and price are copied, so old orders stay correct when a product changes. */
export interface IOrderItem {
  product?: Types.ObjectId;
  productSlug?: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface IDeliveryAddress {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  /** Area or landmark that helps the rider find the address. */
  location: string;
  street: string;
  note?: string;
}

export interface IOrder {
  user: Types.ObjectId;
  number: string;
  /** Sent by the browser, so a repeated request cannot create a second order. */
  requestId: string;
  items: IOrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  address: IDeliveryAddress;
  status: OrderStatus;
  estimatedDelivery?: Date;
  placedAt: Date;
}

export interface AdminOrderQuery {
  page: number;
  limit: number;
  status?: OrderStatus;
  /** Matches the order number, customer name or phone. */
  search?: string;
}

export interface PlaceOrderDTO {
  requestId: string;
  items: CartLine[];
  address: IDeliveryAddress;
  /** The total the customer agreed to. */
  expectedTotal: number;
}
