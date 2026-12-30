import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { isValidObjectId } from "mongoose";
import { CONSTANTS } from "../config/constant";
import { HttpException } from "../exceptions/http-exception";
import { CategoryRepository } from "../repositories/category.repository";
import { OrderRepository } from "../repositories/order.repository";
import { ProductRepository } from "../repositories/product.repository";
import { UserRepository } from "../repositories/user.repository";
import { AdminOrderQuery, OrderStatus } from "../types/order.type";
import { ProductInput } from "../types/product.type";
import { isDuplicateKeyError } from "../utils/mongo.util";

const LOW_STOCK = 5;

const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  processing: ["in-transit", "cancelled"],
  "in-transit": ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const toSlug = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";

/** Looks at the first bytes, because a file name or type can be wrong. */
const imageExtension = (data: Buffer) => {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
};

const assertCategory = async (slug?: string) => {
  if (slug !== undefined && !(await CategoryRepository.exists(slug))) {
    throw new HttpException(400, "Choose a category from the list.", { category: "Choose a category from the list." });
  }
};

export const AdminService = {
  async getOverview() {
    const [totals, customers, lowStock] = await Promise.all([
      OrderRepository.totalsByStatus(),
      UserRepository.countCustomers(),
      ProductRepository.findLowStock(LOW_STOCK),
    ]);
    const count = (status: OrderStatus) => totals.find((item) => item._id === status)?.count ?? 0;
    return {
      processing: count("processing"),
      inTransit: count("in-transit"),
      delivered: count("delivered"),
      deliveredSales: totals.find((item) => item._id === "delivered")?.sales ?? 0,
      customers,
      lowStock,
    };
  },

  async getOrders(query: AdminOrderQuery) {
    const { items, total } = await OrderRepository.findAll(query);
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async changeOrderStatus(id: string, status: OrderStatus, estimatedDelivery?: Date) {
    const order = isValidObjectId(id) ? await OrderRepository.findById(id) : null;
    if (!order) throw new HttpException(404, "Order not found");
    if (!NEXT_STATUSES[order.status].includes(status)) {
      throw new HttpException(409, "This order cannot be changed to that status. Please refresh the page.");
    }
    // Only works while the status is still the one just read, so stock is never returned twice.
    const updated = await OrderRepository.changeStatus(id, order.status, status, estimatedDelivery);
    if (!updated) throw new HttpException(409, "Someone else just changed this order. Please refresh the page.");

    if (status === "cancelled") {
      await Promise.all(
        order.items.map((item) => item.product && ProductRepository.returnStock(item.product.toString(), item.quantity))
      );
    }
    return updated;
  },

  async createProduct(data: ProductInput) {
    await assertCategory(data.category);
    const slug = toSlug(data.name);
    try {
      return await ProductRepository.create({ ...data, slug, sold: 0 });
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      return await ProductRepository.create({ ...data, slug: `${slug}-${randomBytes(3).toString("hex")}`, sold: 0 });
    }
  },

  async updateProduct(id: string, changes: Partial<ProductInput>) {
    await assertCategory(changes.category);
    const product = isValidObjectId(id) ? await ProductRepository.update(id, changes) : null;
    if (!product) throw new HttpException(404, "Product not found");
    return product;
  },

  async deleteProduct(id: string) {
    const product = isValidObjectId(id) ? await ProductRepository.remove(id) : null;
    if (!product) throw new HttpException(404, "Product not found");
  },

  async saveImage(data: unknown) {
    const extension = Buffer.isBuffer(data) ? imageExtension(data) : null;
    if (!extension) throw new HttpException(400, "Choose a JPG, PNG or WebP photo.");
    const file = `${randomBytes(12).toString("hex")}.${extension}`;
    await mkdir(CONSTANTS.UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(CONSTANTS.UPLOAD_DIR, file), data as Buffer);
    return { image: `/api/v1/images/${file}` };
  },
};
