import { CategoryRepository } from "../repositories/category.repository";

export const CategoryService = {
  async getCategories() {
    return await CategoryRepository.findAll();
  },
};
