import { isValidObjectId } from "mongoose";
import { ProductRepository } from "../repositories/product.repository";
import { CartLine, CartProblem } from "../types/cart.type";

export const CartService = {
  /** Compares a cart with the current stock. Nothing is reserved or changed. */
  async checkCart(lines: CartLine[]) {
    const products = await ProductRepository.findByIds(lines.map((line) => line.productId).filter((id) => isValidObjectId(id)));
    const byId = new Map(products.map((product) => [product._id.toString(), product]));

    const items = lines.map(({ productId, quantity }) => {
      const product = byId.get(productId) ?? null;
      let problem: CartProblem | null = null;
      if (!product) problem = "unavailable";
      else if (product.stock === 0) problem = "out-of-stock";
      else if (quantity > product.stock) problem = "not-enough-stock";
      return { productId, product, problem };
    });

    return { valid: items.every((item) => item.problem === null), items };
  },
};
