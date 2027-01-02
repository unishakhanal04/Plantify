import { ProductModel } from "../models/product.model";
import { IProduct, ProductInput, ProductListQuery, ProductSort } from "../types/product.type";
import { escapeRegex } from "../utils/mongo.util";

// _id is the tie-breaker so paging stays stable when the main key is equal.
const SORT_OPTIONS: Record<ProductSort, Record<string, 1 | -1>> = {
  featured: { featured: -1, _id: 1 },
  popular: { sold: -1, featured: -1, _id: 1 },
  newest: { createdAt: -1, _id: -1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
};

export const ProductRepository = {
  async findProducts({ page, limit, category, search, sort, minPrice, maxPrice, light, petSafe }: ProductListQuery) {
    const query: Record<string, unknown> = {};
    if (category) {
      query.category = category;
    }
    if (search) {
      const pattern = { $regex: escapeRegex(search), $options: "i" };
      query.$or = [{ name: pattern }, { category: pattern }];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {
        ...(minPrice !== undefined && { $gte: minPrice }),
        ...(maxPrice !== undefined && { $lte: maxPrice }),
      };
    }
    if (light) query.light = { $regex: escapeRegex(light), $options: "i" };
    if (petSafe !== undefined) query.petSafe = petSafe;

    const [items, total] = await Promise.all([
      ProductModel.find(query)
        .sort(SORT_OPTIONS[sort])
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ProductModel.countDocuments(query),
    ]);

    return { items, total };
  },

  async hasSales() {
    return Boolean(await ProductModel.exists({ sold: { $gt: 0 } }));
  },

  /** Sets every product's sales to the given counts, or 0 when it has none. */
  async replaceSales(counts: Map<string, number>) {
    const products = await ProductModel.find().select("_id").lean();
    await ProductModel.bulkWrite(
      products.map(({ _id }) => ({ updateOne: { filter: { _id }, update: { $set: { sold: counts.get(_id.toString()) ?? 0 } }, timestamps: false } }))
    );
    return products.length;
  },

  async findByIds(ids: string[]) {
    return await ProductModel.find({ _id: { $in: ids } }).lean();
  },

  /** Takes units out of stock, but only if enough are left. Returns whether it worked. */
  async takeStock(id: string, quantity: number) {
    const result = await ProductModel.updateOne({ _id: id, stock: { $gte: quantity } }, { $inc: { stock: -quantity, sold: quantity } });
    return result.modifiedCount === 1;
  },

  /** Puts units back when an order could not be completed. */
  async returnStock(id: string, quantity: number) {
    await ProductModel.updateOne({ _id: id }, { $inc: { stock: quantity, sold: -quantity } });
  },

  async findLowStock(max: number) {
    return await ProductModel.find({ stock: { $lte: max } }).sort({ stock: 1, name: 1 }).limit(20).lean();
  },

  async create(data: IProduct) {
    return await ProductModel.create(data);
  },

  async update(id: string, changes: Partial<ProductInput>) {
    return await ProductModel.findByIdAndUpdate(id, { $set: changes }, { returnDocument: "after", runValidators: true }).lean();
  },

  async remove(id: string) {
    return await ProductModel.findByIdAndDelete(id).lean();
  },

  async findBySlug(slug: string) {
    return await ProductModel.findOne({ slug }).lean();
  },
};
