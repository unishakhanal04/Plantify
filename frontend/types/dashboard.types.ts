export type CareKind = "water" | "mist" | "rotate";

export interface CareActivity {
  _id: string;
  plant: string;
  kind: CareKind;
  completedAt: string;
  waterMl?: number;
}

export interface CareTask {
  kind: CareKind;
  everyDays: number;
  lastDoneAt?: string;
}

export interface Plant {
  _id: string;
  productSlug?: string;
  nickname?: string;
  name: string;
  image?: string;
  room: string;
  light: string;
  waterMl: number;
  tasks: CareTask[];
}

export interface NewPlant {
  productSlug?: string;
  nickname?: string;
  name: string;
  room: string;
  light: string;
  waterMl: number;
  waterEveryDays: number;
  lastWateredAt: string;
  mist: boolean;
  rotate: boolean;
}

export type OrderStatus = "processing" | "in-transit" | "delivered" | "cancelled";

export type PaymentMethod = "cash-on-delivery";

export interface DeliveryAddress {
  fullName: string;
  /** Missing on orders placed before checkout asked for it, like `location`. */
  email?: string;
  phone: string;
  city: string;
  location?: string;
  street: string;
  note?: string;
}

export interface NewOrder {
  requestId: string;
  expectedTotal: number;
  items: { productId: string; quantity: number }[];
  address: DeliveryAddress;
}

export interface Order {
  _id: string;
  number: string;
  items: { name: string; image: string; price: number; quantity: number; productSlug?: string }[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  address: DeliveryAddress;
  status: OrderStatus;
  estimatedDelivery?: string;
  placedAt: string;
}
