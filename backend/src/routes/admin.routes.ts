import express, { Router } from "express";
import {
  changeOrderStatus,
  createProduct,
  deleteProduct,
  getAllOrders,
  getOverview,
  getSubscribers,
  getCustomers,
  updateProduct,
  uploadImage,
} from "../controllers/admin.controllers";
import { adminOnly } from "../middlewares/admin.middleware";
import { validateNewProduct, validateOrderStatus, validateProductChanges } from "../middlewares/admin-validation.middleware";
import { authorize } from "../middlewares/authorized.middleware";

const router = Router();

router.use(authorize, adminOnly);
router.get("/overview", getOverview);
router.get("/orders", getAllOrders);
router.patch("/orders/:id", validateOrderStatus, changeOrderStatus);
router.get("/subscribers", getSubscribers);
router.get("/customers", getCustomers);
router.post("/products", validateNewProduct, createProduct);
router.patch("/products/:id", validateProductChanges, updateProduct);
router.delete("/products/:id", deleteProduct);
router.post("/images", express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "5mb" }), uploadImage);

export default router;
