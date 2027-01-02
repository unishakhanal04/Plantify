import { Order, OrderStatus } from "./dashboard.types";
import { Product } from "./product.types";

export interface AdminOverviewData {
  processing: number;
  inTransit: number;
  delivered: number;
  deliveredSales: number;
  customers: number;
  lowStock: Product[];
}

export interface AdminOrderList {
  items: Order[];
  meta: { page: number; limit: number; total: number };
}

export interface AdminOrderQuery {
  status: OrderStatus | "";
  search: string;
  page: number;
}

export interface Subscriber {
  _id: string;
  email: string;
  createdAt: string;
}

export interface SubscriberList {
  items: Subscriber[];
  meta: { page: number; limit: number; total: number };
}

export interface Customer {
  _id: string;
  fullName: string;
  email: string;
  role: "user" | "admin";
  careNotes: boolean;
  createdAt?: string;
}

export interface CustomerList {
  items: Customer[];
  meta: { page: number; limit: number; total: number };
}

export type ProductInput = Pick<Product, "name" | "description" | "price" | "category" | "image" | "stock" | "featured" | "light" | "water">;
