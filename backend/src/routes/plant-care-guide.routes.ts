import { Router } from "express";
import { getPublishedCareGuide } from "../controllers/plant-care-guide.controllers";

const router = Router();
router.get("/:productSlug", getPublishedCareGuide);
export default router;
