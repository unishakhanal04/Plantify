import { HttpException } from "../exceptions/http-exception";
import { ProductRepository } from "../repositories/product.repository";
import { ProductListQuery } from "../types/product.type";

export const ProductService = {
  async getProducts(query: ProductListQuery) {
    const [{ items, total }, hasSales] = await Promise.all([ProductRepository.findProducts(query), ProductRepository.hasSales()]);
    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
        // The shop only offers "Most popular" once something has been sold.
        hasSales,
      },
    };
  },

  async getProductBySlug(slug: string) {
    const product = await ProductRepository.findBySlug(slug);
    if (!product) {
      throw new HttpException(404, "Product not found");
    }
    return product;
  },
};
