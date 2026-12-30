import { CategoryModel } from "../models/category.model";

export const CategoryRepository = {
  async findAll() {
    return await CategoryModel.find().sort({ order: 1, name: 1 }).lean();
  },

  async exists(slug: string) {
    return (await CategoryModel.exists({ slug })) !== null;
  },
};
