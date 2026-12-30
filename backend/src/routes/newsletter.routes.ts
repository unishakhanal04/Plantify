import { Router } from "express";
import { subscribe } from "../controllers/newsletter.controllers";
import { validateNewsletter } from "../middlewares/validation.middleware";

const router = Router();

router.post("/subscribe", validateNewsletter, subscribe);

export default router;
