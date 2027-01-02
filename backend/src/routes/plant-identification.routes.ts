import { Router } from "express";
import { identifyPlant } from "../controllers/plant-identification.controllers";
import { authorize } from "../middlewares/authorized.middleware";

const router = Router();
router.use(authorize);
router.post("/", identifyPlant);
export default router;
