import { randomInt } from "crypto";
import { isValidObjectId } from "mongoose";
import { HttpException } from "../exceptions/http-exception";
import { OrderRepository } from "../repositories/order.repository";
import { ProductRepository } from "../repositories/product.repository";
import { CartLine } from "../types/cart.type";
import { PlaceOrderDTO } from "../types/order.type";
import { isDuplicateKeyError } from "../utils/mongo.util";

// Keep these the same as frontend/lib/delivery.ts, which shows them in the cart.
const DELIVERY_CHARGE = 100;
const FREE_DELIVERY_FROM = 2000;

// No 0/O or 1/I, so the number is easy to read out over the phone.
const NUMBER_LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const createOrderNumber = () =>
  `PLT-${Array.from({ length: 8 }, () => NUMBER_LETTERS[randomInt(NUMBER_LETTERS.length)]).join("")}`;

const returnStock = (lines: CartLine[]) =>
  Promise.all(lines.map((line) => ProductRepository.returnStock(line.productId, line.quantity)));

export const OrderService = {
  getOrders: (userId: string) => OrderRepository.findByUser(userId),

  async getOrder(userId: string, id: string) {
    const order = isValidObjectId(id) ? await OrderRepository.findOne(userId, id) : null;
    if (!order) throw new HttpException(404, "Order not found");
    return order;
  },

  async placeOrder(userId: string, { requestId, items: lines, address, expectedTotal }: PlaceOrderDTO) {
    const existing = await OrderRepository.findByRequestId(userId, requestId);
    if (existing) return existing;

    const products = await ProductRepository.findByIds(lines.map((line) => line.productId));
    const byId = new Map(products.map((product) => [product._id.toString(), product]));

    // Names and prices come from the database, never from the browser.
    const items = lines.map(({ productId, quantity }) => {
      const product = byId.get(productId);
      if (!product) throw new HttpException(409, "Something in your cart is no longer sold. Please check your cart.");
      return { product: product._id, productSlug: product.slug, name: product.name, image: product.image, price: product.price, quantity };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryCharge = subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_CHARGE;
    const total = subtotal + deliveryCharge;
    if (total !== expectedTotal) {
      throw new HttpException(409, `Your total has changed to NPR ${total.toLocaleString("en-IN")}. Please check it and try again.`);
    }

    // Each update only succeeds while enough is left, so two customers cannot buy the last plant.
    const taken: CartLine[] = [];
    try {
      for (const [index, line] of lines.entries()) {
        if (!(await ProductRepository.takeStock(line.productId, line.quantity))) {
          throw new HttpException(409, `There is not enough ${items[index].name} left. Please check your cart.`);
        }
        taken.push(line);
      }
      return await OrderRepository.create(userId, {
        number: createOrderNumber(),
        requestId,
        items,
        subtotal,
        deliveryCharge,
        total,
        paymentMethod: "cash-on-delivery",
        address,
      });
    } catch (error) {
      await returnStock(taken);
      // The same request arrived twice at once and the other one won.
      const winner = isDuplicateKeyError(error) ? await OrderRepository.findByRequestId(userId, requestId) : null;
      if (winner) return winner;
      throw error;
    }
  },
};
