import { Router } from "express";
import { addPlant, getCareHistory, getPlant, getPlants, markCareDone, removePlant, updatePlant } from "../controllers/plant.controllers";
import { authorize } from "../middlewares/authorized.middleware";
import { validateCare, validatePlant } from "../middlewares/validation.middleware";

const router = Router();

router.use(authorize);
router.get("/", getPlants);
router.get("/:id", getPlant);
router.post("/", validatePlant, addPlant);
router.put("/:id", validatePlant, updatePlant);
router.post("/:id/care", validateCare, markCareDone);
router.get("/:id/care-history", getCareHistory);
router.delete("/:id", removePlant);

export default router;
