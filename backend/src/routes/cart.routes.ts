import { Router } from "express";
import { checkCart } from "../controllers/cart.controllers";
import { validateCart } from "../middlewares/validation.middleware";

const router = Router();

router.post("/check", validateCart, checkCart);

export default router;
