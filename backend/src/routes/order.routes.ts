import { Router } from "express";
import { getOrder, getOrders, placeOrder } from "../controllers/order.controllers";
import { authorize } from "../middlewares/authorized.middleware";
import { validateOrder } from "../middlewares/validation.middleware";

const router = Router();

router.use(authorize);
router.get("/", getOrders);
router.post("/", validateOrder, placeOrder);
router.get("/:id", getOrder);

export default router;
