import { Router } from 'express';
import { getProductById, getProducts, getProductsByCategory } from '../controllers/productController.js';

const router = Router();
router.get('/', getProducts);
router.get('/category/:category', getProductsByCategory);
router.get('/:id', getProductById);
export default router;
