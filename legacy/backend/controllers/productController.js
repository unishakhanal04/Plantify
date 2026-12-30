import Product from '../models/Product.js';

export async function getProducts(request, response, next) {
  try {
    const query = {};
    if (request.query.category) query.category = request.query.category.toLowerCase();
    if (request.query.search) query.name = { $regex: request.query.search.trim(), $options: 'i' };
    const products = await Product.find(query).sort({ featured: -1, createdAt: -1 });
    response.json({ success: true, data: products });
  } catch (error) { next(error); }
}

export async function getProductById(request, response, next) {
  try {
    const product = await Product.findById(request.params.id);
    if (!product) return response.status(404).json({ success: false, message: 'Product not found.' });
    response.json({ success: true, data: product });
  } catch (error) { next(error); }
}

export async function getProductsByCategory(request, response, next) {
  try {
    const products = await Product.find({ category: request.params.category.toLowerCase() });
    response.json({ success: true, data: products });
  } catch (error) { next(error); }
}
