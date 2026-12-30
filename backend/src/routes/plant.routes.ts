import { Router } from "express";
import { addPlant, getPlants, markCareDone, removePlant } from "../controllers/plant.controllers";
import { authorize } from "../middlewares/authorized.middleware";
import { validateCare, validatePlant } from "../middlewares/validation.middleware";

const router = Router();

router.use(authorize);
router.get("/", getPlants);
router.post("/", validatePlant, addPlant);
router.post("/:id/care", validateCare, markCareDone);
router.delete("/:id", removePlant);

export default router;
