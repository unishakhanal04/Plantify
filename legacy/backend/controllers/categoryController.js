import Category from '../models/Category.js';

export async function getCategories(_request, response, next) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    response.json({ success: true, data: categories });
  } catch (error) { next(error); }
}
